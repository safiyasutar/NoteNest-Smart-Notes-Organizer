import express from 'express';
import bcrypt from 'bcryptjs';
import db from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { isValidEmail } from '../utils/helpers.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const preferences = db
    .prepare('SELECT theme, auto_save_interval, default_view, daily_study_goal, email_reminders FROM user_preferences WHERE user_id = ?')
    .get(req.user.id);

  res.json({ user: req.user, preferences });
});

router.put('/', (req, res) => {
  const { name, email, bio, study_major, avatar_url } = req.body || {};
  const cleanName = name !== undefined ? String(name).trim() : req.user.name;
  const cleanEmail = email !== undefined ? String(email).trim().toLowerCase() : req.user.email;

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters.' });
  }
  if (!isValidEmail(cleanEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  if (cleanEmail !== req.user.email) {
    const taken = db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').get(cleanEmail, req.user.id);
    if (taken) {
      return res.status(409).json({ error: 'That email address is already in use.' });
    }
  }

  const nextAvatar = avatar_url !== undefined ? String(avatar_url) : req.user.avatar_url;
  if (nextAvatar.length > 2_500_000) {
    return res.status(400).json({ error: 'Profile image is too large. Please use an image under 1.5 MB.' });
  }

  db.prepare(
    `UPDATE users
     SET name = ?, email = ?, bio = ?, study_major = ?, avatar_url = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    cleanName,
    cleanEmail,
    bio !== undefined ? String(bio).trim().slice(0, 300) : req.user.bio,
    study_major !== undefined ? String(study_major).trim().slice(0, 120) : req.user.study_major,
    nextAvatar,
    req.user.id
  );

  const updatedUser = db
    .prepare('SELECT id, name, email, avatar_url, bio, study_major, created_at FROM users WHERE id = ?')
    .get(req.user.id);

  res.json({ user: updatedUser, message: 'Profile updated successfully.' });
});

router.put('/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body || {};

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required.' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }
    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'New passwords do not match.' });
    }

    const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
    const valid = await bcrypt.compare(String(currentPassword), row.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(String(newPassword), 10);
    db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
      newHash,
      req.user.id
    );

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
});

router.put('/preferences', (req, res) => {
  const current = db
    .prepare('SELECT * FROM user_preferences WHERE user_id = ?')
    .get(req.user.id);

  const {
    theme = current?.theme || 'light',
    auto_save_interval = current?.auto_save_interval || 1500,
    default_view = current?.default_view || 'grid',
    daily_study_goal = current?.daily_study_goal || 60,
    email_reminders = current?.email_reminders ?? 1
  } = req.body || {};

  const safeTheme = theme === 'dark' ? 'dark' : 'light';
  const safeView = default_view === 'list' ? 'list' : 'grid';
  const safeInterval = Math.min(10000, Math.max(800, Number(auto_save_interval) || 1500));
  const safeGoal = Math.min(720, Math.max(10, Number(daily_study_goal) || 60));

  db.prepare(
    `INSERT INTO user_preferences (user_id, theme, auto_save_interval, default_view, daily_study_goal, email_reminders, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id) DO UPDATE SET
       theme = excluded.theme,
       auto_save_interval = excluded.auto_save_interval,
       default_view = excluded.default_view,
       daily_study_goal = excluded.daily_study_goal,
       email_reminders = excluded.email_reminders,
       updated_at = datetime('now')`
  ).run(req.user.id, safeTheme, safeInterval, safeView, safeGoal, email_reminders ? 1 : 0);

  const preferences = db
    .prepare('SELECT theme, auto_save_interval, default_view, daily_study_goal, email_reminders FROM user_preferences WHERE user_id = ?')
    .get(req.user.id);

  res.json({ preferences, message: 'Preferences saved.' });
});

export default router;
