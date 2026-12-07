import express from 'express';
import db from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

const DEFAULT_SUBJECT_PRESETS = [
  { name: 'Data Structures', color: '#8b5cf6', icon: 'GitBranch', description: 'Trees, graphs, stacks, queues & algorithms' },
  { name: 'Java Programming', color: '#ec4899', icon: 'Code2', description: 'OOP, collections, streams & concurrency' },
  { name: 'Mathematics', color: '#6366f1', icon: 'Calculator', description: 'Calculus, linear algebra & discrete math' },
  { name: 'Digital Design', color: '#14b8a6', icon: 'Cpu', description: 'Logic gates, flip-flops & sequential circuits' },
  { name: 'Operating Systems', color: '#f59e0b', icon: 'Terminal', description: 'Processes, scheduling, memory & file systems' },
  { name: 'Computer Networks', color: '#0ea5e9', icon: 'Network', description: 'TCP/IP, routing, HTTP & network security' }
];

router.get('/', (req, res) => {
  const subjects = db
    .prepare(
      `SELECT s.*,
        (SELECT COUNT(*) FROM notes n WHERE n.subject_id = s.id AND n.user_id = s.user_id AND n.is_trashed = 0 AND n.is_archived = 0) AS note_count,
        (SELECT COUNT(*) FROM notes n WHERE n.subject_id = s.id AND n.user_id = s.user_id AND n.is_trashed = 0) AS total_note_count
       FROM subjects s
       WHERE s.user_id = ?
       ORDER BY s.name COLLATE NOCASE ASC`
    )
    .all(req.user.id);

  res.json({ subjects, presets: DEFAULT_SUBJECT_PRESETS });
});

router.post('/seed-presets', (req, res) => {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO subjects (user_id, name, color, icon, description) VALUES (?, ?, ?, ?, ?)'
  );
  db.transaction(() => {
    for (const preset of DEFAULT_SUBJECT_PRESETS) {
      insert.run(req.user.id, preset.name, preset.color, preset.icon, preset.description);
    }
  })();

  const subjects = db
    .prepare(
      `SELECT s.*,
        (SELECT COUNT(*) FROM notes n WHERE n.subject_id = s.id AND n.user_id = s.user_id AND n.is_trashed = 0 AND n.is_archived = 0) AS note_count
       FROM subjects s WHERE s.user_id = ? ORDER BY s.name COLLATE NOCASE ASC`
    )
    .all(req.user.id);

  res.status(201).json({ subjects, message: 'Sample academic subjects added.' });
});

router.get('/:id', (req, res) => {
  const subject = db
    .prepare('SELECT * FROM subjects WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);

  if (!subject) {
    return res.status(404).json({ error: 'Subject not found.' });
  }

  const notes = db
    .prepare(
      `SELECT n.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon
       FROM notes n
       LEFT JOIN subjects s ON n.subject_id = s.id
       WHERE n.user_id = ? AND n.subject_id = ? AND n.is_trashed = 0
       ORDER BY n.is_pinned DESC, n.updated_at DESC`
    )
    .all(req.user.id, subject.id);

  const getTags = db.prepare(
    'SELECT t.id, t.name, t.color FROM tags t INNER JOIN note_tags nt ON nt.tag_id = t.id WHERE nt.note_id = ?'
  );

  const enrichedNotes = notes.map((note) => ({
    ...note,
    is_favorite: Boolean(note.is_favorite),
    is_pinned: Boolean(note.is_pinned),
    is_archived: Boolean(note.is_archived),
    is_trashed: Boolean(note.is_trashed),
    tags: getTags.all(note.id)
  }));

  res.json({ subject, notes: enrichedNotes });
});

router.post('/', (req, res) => {
  const { name, color, icon, description } = req.body || {};
  const cleanName = String(name || '').trim();

  if (!cleanName) {
    return res.status(400).json({ error: 'Subject name is required.' });
  }

  const existing = db
    .prepare('SELECT id FROM subjects WHERE user_id = ? AND lower(name) = lower(?)')
    .get(req.user.id, cleanName);

  if (existing) {
    return res.status(409).json({ error: 'A subject with this name already exists.' });
  }

  const result = db
    .prepare('INSERT INTO subjects (user_id, name, color, icon, description) VALUES (?, ?, ?, ?, ?)')
    .run(
      req.user.id,
      cleanName,
      color || '#8b5cf6',
      icon || 'BookOpen',
      String(description || '').trim()
    );

  const subject = db
    .prepare('SELECT *, 0 AS note_count FROM subjects WHERE id = ?')
    .get(result.lastInsertRowid);

  res.status(201).json({ subject });
});

router.put('/:id', (req, res) => {
  const existing = db
    .prepare('SELECT * FROM subjects WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);

  if (!existing) {
    return res.status(404).json({ error: 'Subject not found.' });
  }

  const cleanName = req.body?.name !== undefined ? String(req.body.name).trim() : existing.name;
  if (!cleanName) {
    return res.status(400).json({ error: 'Subject name cannot be empty.' });
  }

  const duplicate = db
    .prepare('SELECT id FROM subjects WHERE user_id = ? AND lower(name) = lower(?) AND id != ?')
    .get(req.user.id, cleanName, existing.id);

  if (duplicate) {
    return res.status(409).json({ error: 'Another subject already has this name.' });
  }

  db.prepare(
    `UPDATE subjects
     SET name = ?, color = ?, icon = ?, description = ?, updated_at = datetime('now')
     WHERE id = ? AND user_id = ?`
  ).run(
    cleanName,
    req.body?.color || existing.color,
    req.body?.icon || existing.icon,
    req.body?.description !== undefined ? String(req.body.description).trim() : existing.description,
    existing.id,
    req.user.id
  );

  const subject = db
    .prepare(
      `SELECT s.*,
        (SELECT COUNT(*) FROM notes n WHERE n.subject_id = s.id AND n.user_id = s.user_id AND n.is_trashed = 0 AND n.is_archived = 0) AS note_count
       FROM subjects s WHERE s.id = ?`
    )
    .get(existing.id);

  res.json({ subject });
});

router.delete('/:id', (req, res) => {
  const existing = db
    .prepare('SELECT id FROM subjects WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);

  if (!existing) {
    return res.status(404).json({ error: 'Subject not found.' });
  }

  db.prepare('DELETE FROM subjects WHERE id = ? AND user_id = ?').run(existing.id, req.user.id);
  res.json({ message: 'Subject deleted. Any linked notes were kept without a subject.' });
});

export default router;
