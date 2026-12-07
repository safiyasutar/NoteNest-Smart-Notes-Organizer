import express from 'express';
import db from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { normalizeTagName } from '../utils/helpers.js';

const router = express.Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const tags = db
    .prepare(
      `SELECT t.*,
        (SELECT COUNT(*) FROM note_tags nt
         INNER JOIN notes n ON n.id = nt.note_id
         WHERE nt.tag_id = t.id AND n.user_id = t.user_id AND n.is_trashed = 0) AS note_count
       FROM tags t
       WHERE t.user_id = ?
       ORDER BY t.name ASC`
    )
    .all(req.user.id);

  res.json({ tags });
});

router.post('/', (req, res) => {
  const name = normalizeTagName(req.body?.name);
  if (!name) {
    return res.status(400).json({ error: 'Tag name is required.' });
  }

  let tag = db.prepare('SELECT * FROM tags WHERE user_id = ? AND name = ?').get(req.user.id, name);
  if (!tag) {
    const info = db
      .prepare('INSERT INTO tags (user_id, name, color) VALUES (?, ?, ?)')
      .run(req.user.id, name, req.body?.color || '#a78bfa');
    tag = db.prepare('SELECT * FROM tags WHERE id = ?').get(info.lastInsertRowid);
  }

  res.status(201).json({ tag });
});

router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT id FROM tags WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!existing) {
    return res.status(404).json({ error: 'Tag not found.' });
  }
  db.prepare('DELETE FROM tags WHERE id = ? AND user_id = ?').run(existing.id, req.user.id);
  res.json({ message: 'Tag deleted.' });
});

export default router;
