import express from 'express';
import db from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const reminders = db
    .prepare(
      `SELECT r.*, s.name AS subject_name, s.color AS subject_color
       FROM reminders r
       LEFT JOIN subjects s ON r.subject_id = s.id
       WHERE r.user_id = ?
       ORDER BY r.is_completed ASC, r.due_date ASC, r.due_time ASC`
    )
    .all(req.user.id);

  res.json({
    reminders: reminders.map((r) => ({ ...r, is_completed: Boolean(r.is_completed) }))
  });
});

router.post('/', (req, res) => {
  const { title, description = '', due_date, due_time = '09:00', subject_id = null } = req.body || {};
  const cleanTitle = String(title || '').trim();

  if (!cleanTitle) {
    return res.status(400).json({ error: 'Reminder title is required.' });
  }
  if (!due_date) {
    return res.status(400).json({ error: 'Due date is required.' });
  }

  let validSubjectId = null;
  if (subject_id) {
    const subj = db.prepare('SELECT id FROM subjects WHERE id = ? AND user_id = ?').get(Number(subject_id), req.user.id);
    if (subj) validSubjectId = subj.id;
  }

  const info = db
    .prepare(
      'INSERT INTO reminders (user_id, subject_id, title, description, due_date, due_time) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(req.user.id, validSubjectId, cleanTitle, String(description || '').trim(), due_date, due_time || '09:00');

  const created = db
    .prepare(
      `SELECT r.*, s.name AS subject_name, s.color AS subject_color
       FROM reminders r LEFT JOIN subjects s ON r.subject_id = s.id
       WHERE r.id = ?`
    )
    .get(info.lastInsertRowid);

  res.status(201).json({ reminder: { ...created, is_completed: Boolean(created.is_completed) } });
});

router.patch('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM reminders WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!existing) {
    return res.status(404).json({ error: 'Reminder not found.' });
  }

  const nextCompleted =
    req.body?.is_completed !== undefined ? (req.body.is_completed ? 1 : 0) : existing.is_completed;
  const nextTitle = req.body?.title !== undefined ? String(req.body.title).trim() || existing.title : existing.title;
  const nextDate = req.body?.due_date !== undefined ? req.body.due_date : existing.due_date;
  const nextTime = req.body?.due_time !== undefined ? req.body.due_time : existing.due_time;

  db.prepare(
    'UPDATE reminders SET title = ?, due_date = ?, due_time = ?, is_completed = ? WHERE id = ? AND user_id = ?'
  ).run(nextTitle, nextDate, nextTime, nextCompleted, existing.id, req.user.id);

  const updated = db
    .prepare(
      `SELECT r.*, s.name AS subject_name, s.color AS subject_color
       FROM reminders r LEFT JOIN subjects s ON r.subject_id = s.id
       WHERE r.id = ?`
    )
    .get(existing.id);

  res.json({ reminder: { ...updated, is_completed: Boolean(updated.is_completed) } });
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT id FROM reminders WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!existing) {
    return res.status(404).json({ error: 'Reminder not found.' });
  }
  db.prepare('DELETE FROM reminders WHERE id = ? AND user_id = ?').run(existing.id, req.user.id);
  res.json({ message: 'Reminder deleted.' });
});

export default router;
