import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import db from '../config/db.js';
import { getJwtSecret, requireAuth } from '../middleware/auth.js';
import { isValidEmail } from '../utils/helpers.js';

const router = express.Router();

function buildAuthResponse(userId, rememberMe = false) {
  const user = db
    .prepare('SELECT id, name, email, avatar_url, bio, study_major, created_at FROM users WHERE id = ?')
    .get(userId);
  const preferences = db
    .prepare('SELECT theme, auto_save_interval, default_view, daily_study_goal, email_reminders FROM user_preferences WHERE user_id = ?')
    .get(userId);

  const token = jwt.sign({ userId: user.id, email: user.email }, getJwtSecret(), {
    expiresIn: rememberMe ? '30d' : '1d'
  });

  return { token, user, preferences };
}

router.get('/providers', (_req, res) => {
  const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  res.json({
    googleEnabled,
    message: googleEnabled
      ? 'Google OAuth is configured.'
      : 'Google OAuth is not configured on this server.'
  });
});

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body || {};

    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    }
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    const insertTx = db.transaction(() => {
      const result = db
        .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
        .run(cleanName, cleanEmail, passwordHash);

      const userId = result.lastInsertRowid;

      db.prepare('INSERT INTO user_preferences (user_id, theme) VALUES (?, ?)').run(userId, 'light');

      return userId;
    });

    const userId = insertTx();
    const payload = buildAuthResponse(userId, true);
    res.status(201).json(payload);
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password, rememberMe } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!isValidEmail(cleanEmail) || !password) {
      return res.status(400).json({ error: 'Please enter both a valid email and password.' });
    }

    const user = db.prepare('SELECT id, password_hash FROM users WHERE email = ?').get(cleanEmail);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(String(password), user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const payload = buildAuthResponse(user.id, Boolean(rememberMe));
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, (req, res) => {
  let preferences = db
    .prepare('SELECT theme, auto_save_interval, default_view, daily_study_goal, email_reminders FROM user_preferences WHERE user_id = ?')
    .get(req.user.id);

  if (!preferences) {
    db.prepare('INSERT INTO user_preferences (user_id, theme) VALUES (?, ?)').run(req.user.id, 'light');
    preferences = db
      .prepare('SELECT theme, auto_save_interval, default_view, daily_study_goal, email_reminders FROM user_preferences WHERE user_id = ?')
      .get(req.user.id);
  }

  res.json({ user: req.user, preferences });
});

router.post('/forgot-password', (req, res, next) => {
  try {
    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const user = db.prepare('SELECT id, email FROM users WHERE email = ?').get(cleanEmail);
    if (!user) {
      return res.json({
        message: 'If an account matches that email, a reset verification code has been generated.',
        devMode: process.env.NODE_ENV !== 'production'
      });
    }

    const rawCode = String(crypto.randomInt(100000, 999999));
    const tokenHash = crypto.createHash('sha256').update(rawCode).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    db.prepare('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0').run(user.id);
    db.prepare('INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)').run(
      user.id,
      tokenHash,
      expiresAt
    );

    const responsePayload = {
      message: 'Verification code generated. Use it within 15 minutes to set a new password.',
      devMode: process.env.NODE_ENV !== 'production'
    };

    if (process.env.NODE_ENV !== 'production') {
      responsePayload.devResetCode = rawCode;
    }

    res.json(responsePayload);
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', async (req, res, next) => {
  try {
    const { email, code, newPassword, confirmPassword } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanCode = String(code || '').trim();

    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!cleanCode) {
      return res.status(400).json({ error: 'Verification code is required.' });
    }
    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }
    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    const user = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (!user) {
      return res.status(400).json({ error: 'Invalid verification code or email.' });
    }

    const tokenHash = crypto.createHash('sha256').update(cleanCode).digest('hex');
    const resetRecord = db
      .prepare(
        'SELECT id, expires_at FROM password_resets WHERE user_id = ? AND token_hash = ? AND used = 0 ORDER BY id DESC LIMIT 1'
      )
      .get(user.id, tokenHash);

    if (!resetRecord || new Date(resetRecord.expires_at).getTime() < Date.now()) {
      return res.status(400).json({ error: 'Verification code is invalid or has expired.' });
    }

    const newHash = await bcrypt.hash(String(newPassword), 10);
    db.transaction(() => {
      db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
        newHash,
        user.id
      );
      db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(resetRecord.id);
    })();

    res.json({ message: 'Your password has been updated. You can now log in.' });
  } catch (err) {
    next(err);
  }
});

export default router;
