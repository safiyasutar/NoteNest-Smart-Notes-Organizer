import express from 'express';
import db from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { getDailyQuote, normalizeTagName, sanitizeHtml, stripHtml } from '../utils/helpers.js';

const router = express.Router();
router.use(requireAuth);

const getTagsForNoteStmt = db.prepare(
  `SELECT t.id, t.name, t.color
   FROM tags t
   INNER JOIN note_tags nt ON nt.tag_id = t.id
   WHERE nt.note_id = ?
   ORDER BY t.name ASC`
);

function formatNote(row) {
  if (!row) return null;
  const plainText = row.plain_text || stripHtml(row.content);
  const words = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;
  return {
    ...row,
    is_favorite: Boolean(row.is_favorite),
    is_pinned: Boolean(row.is_pinned),
    is_archived: Boolean(row.is_archived),
    is_trashed: Boolean(row.is_trashed),
    word_count: words,
    reading_time_minutes: Math.max(1, Math.ceil(words / 200)),
    tags: getTagsForNoteStmt.all(row.id)
  };
}

function syncNoteTags(userId, noteId, rawTags = []) {
  if (!Array.isArray(rawTags)) return;

  db.prepare('DELETE FROM note_tags WHERE note_id = ?').run(noteId);

  const findTag = db.prepare('SELECT id FROM tags WHERE user_id = ? AND name = ?');
  const createTag = db.prepare('INSERT INTO tags (user_id, name) VALUES (?, ?)');
  const linkTag = db.prepare('INSERT OR IGNORE INTO note_tags (note_id, tag_id) VALUES (?, ?)');

  const seen = new Set();
  for (const raw of rawTags) {
    const tagName = normalizeTagName(typeof raw === 'string' ? raw : raw?.name);
    if (!tagName || seen.has(tagName)) continue;
    seen.add(tagName);

    let tag = findTag.get(userId, tagName);
    if (!tag) {
      const info = createTag.run(userId, tagName);
      tag = { id: info.lastInsertRowid };
    }
    linkTag.run(noteId, tag.id);
  }
}

router.get('/dashboard/summary', (req, res) => {
  const userId = req.user.id;

  const stats = db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM notes WHERE user_id = ? AND is_trashed = 0 AND is_archived = 0) AS totalNotes,
        (SELECT COUNT(*) FROM subjects WHERE user_id = ?) AS totalSubjects,
        (SELECT COUNT(*) FROM notes WHERE user_id = ? AND is_favorite = 1 AND is_trashed = 0) AS favoriteNotes,
        (SELECT COUNT(*) FROM notes WHERE user_id = ? AND is_trashed = 0 AND datetime(updated_at) >= datetime('now', '-7 days')) AS recentlyUpdated,
        (SELECT COUNT(*) FROM notes WHERE user_id = ? AND is_archived = 1 AND is_trashed = 0) AS archivedNotes,
        (SELECT COUNT(*) FROM notes WHERE user_id = ? AND is_trashed = 1) AS trashedNotes`
    )
    .get(userId, userId, userId, userId, userId, userId);

  const recentNotes = db
    .prepare(
      `SELECT n.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon
       FROM notes n
       LEFT JOIN subjects s ON n.subject_id = s.id
       WHERE n.user_id = ? AND n.is_trashed = 0 AND n.is_archived = 0
       ORDER BY n.is_pinned DESC, n.updated_at DESC
       LIMIT 6`
    )
    .all(userId)
    .map(formatNote);

  const recentlyViewed = db
    .prepare(
      `SELECT n.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon
       FROM notes n
       LEFT JOIN subjects s ON n.subject_id = s.id
       WHERE n.user_id = ? AND n.is_trashed = 0 AND n.last_viewed_at IS NOT NULL
       ORDER BY n.last_viewed_at DESC
       LIMIT 4`
    )
    .all(userId)
    .map(formatNote);

  const subjects = db
    .prepare(
      `SELECT s.*,
        (SELECT COUNT(*) FROM notes n WHERE n.subject_id = s.id AND n.user_id = s.user_id AND n.is_trashed = 0 AND n.is_archived = 0) AS note_count
       FROM subjects s
       WHERE s.user_id = ?
       ORDER BY note_count DESC, s.name ASC
       LIMIT 6`
    )
    .all(userId);

  const upcomingReminders = db
    .prepare(
      `SELECT r.*, s.name AS subject_name, s.color AS subject_color
       FROM reminders r
       LEFT JOIN subjects s ON r.subject_id = s.id
       WHERE r.user_id = ? AND r.is_completed = 0
       ORDER BY r.due_date ASC, r.due_time ASC
       LIMIT 5`
    )
    .all(userId);

  res.json({
    stats,
    recentNotes,
    recentlyViewed,
    subjects,
    upcomingReminders,
    dailyQuote: getDailyQuote()
  });
});

router.get('/export/all', (req, res) => {
  const notes = db
    .prepare(
      `SELECT n.*, s.name AS subject_name, s.color AS subject_color
       FROM notes n
       LEFT JOIN subjects s ON n.subject_id = s.id
       WHERE n.user_id = ? AND n.is_trashed = 0
       ORDER BY n.updated_at DESC`
    )
    .all(req.user.id)
    .map(formatNote);

  const subjects = db
    .prepare('SELECT id, name, color, icon, description FROM subjects WHERE user_id = ?')
    .all(req.user.id);

  res.json({
    exportedAt: new Date().toISOString(),
    user: { name: req.user.name, email: req.user.email },
    subjects,
    notes
  });
});

router.get('/', (req, res) => {
  const {
    search = '',
    subjectId = '',
    tag = '',
    favorite = '',
    pinned = '',
    archived = 'false',
    trashed = 'false',
    sort = 'updated_desc',
    recent = ''
  } = req.query;

  const conditions = ['n.user_id = ?'];
  const params = [req.user.id];

  if (trashed === 'true') {
    conditions.push('n.is_trashed = 1');
  } else {
    conditions.push('n.is_trashed = 0');
    if (archived === 'true') {
      conditions.push('n.is_archived = 1');
    } else if (archived === 'false') {
      conditions.push('n.is_archived = 0');
    }
  }

  if (favorite === 'true') conditions.push('n.is_favorite = 1');
  if (pinned === 'true') conditions.push('n.is_pinned = 1');

  if (subjectId) {
    if (subjectId === 'uncategorized') {
      conditions.push('n.subject_id IS NULL');
    } else {
      conditions.push('n.subject_id = ?');
      params.push(Number(subjectId));
    }
  }

  if (recent === 'true') {
    conditions.push("datetime(n.created_at) >= datetime('now', '-14 days')");
  }

  if (tag) {
    conditions.push(
      `EXISTS (
        SELECT 1 FROM note_tags nt
        INNER JOIN tags t ON t.id = nt.tag_id
        WHERE nt.note_id = n.id AND lower(t.name) = lower(?)
      )`
    );
    params.push(String(tag).trim());
  }

  const trimmedSearch = String(search).trim();
  if (trimmedSearch) {
    const like = `%${trimmedSearch}%`;
    conditions.push(
      `(
        n.title LIKE ? OR
        n.plain_text LIKE ? OR
        s.name LIKE ? OR
        EXISTS (
          SELECT 1 FROM note_tags nt
          INNER JOIN tags t ON t.id = nt.tag_id
          WHERE nt.note_id = n.id AND t.name LIKE ?
        )
      )`
    );
    params.push(like, like, like, like);
  }

  let orderBy = 'n.is_pinned DESC, n.updated_at DESC';
  if (sort === 'created_desc') orderBy = 'n.is_pinned DESC, n.created_at DESC';
  else if (sort === 'created_asc') orderBy = 'n.created_at ASC';
  else if (sort === 'title_asc') orderBy = 'n.title COLLATE NOCASE ASC';
  else if (sort === 'updated_asc') orderBy = 'n.updated_at ASC';

  const sql = `
    SELECT n.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon
    FROM notes n
    LEFT JOIN subjects s ON n.subject_id = s.id
    WHERE ${conditions.join(' AND ')}
    ORDER BY ${orderBy}
  `;

  const rows = db.prepare(sql).all(...params);
  res.json({ notes: rows.map(formatNote) });
});

router.get('/:id', (req, res) => {
  const note = db
    .prepare(
      `SELECT n.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon
       FROM notes n
       LEFT JOIN subjects s ON n.subject_id = s.id
       WHERE n.id = ? AND n.user_id = ?`
    )
    .get(req.params.id, req.user.id);

  if (!note) {
    return res.status(404).json({ error: 'Note not found.' });
  }

  if (req.query.trackView !== 'false') {
    db.prepare("UPDATE notes SET last_viewed_at = datetime('now') WHERE id = ? AND user_id = ?").run(
      note.id,
      req.user.id
    );
  }

  res.json({ note: formatNote(note) });
});

router.post('/', (req, res) => {
  const { title, content = '', subject_id = null, tags = [], is_favorite = false, is_pinned = false } = req.body || {};

  const cleanTitle = String(title || '').trim() || 'Untitled Note';
  const cleanHtml = sanitizeHtml(content);
  const plainText = stripHtml(cleanHtml);

  let validSubjectId = null;
  if (subject_id !== null && subject_id !== '' && subject_id !== undefined) {
    const subj = db
      .prepare('SELECT id FROM subjects WHERE id = ? AND user_id = ?')
      .get(Number(subject_id), req.user.id);
    if (!subj) {
      return res.status(400).json({ error: 'Selected subject does not exist.' });
    }
    validSubjectId = subj.id;
  }

  const noteId = db.transaction(() => {
    const info = db
      .prepare(
        `INSERT INTO notes (user_id, subject_id, title, content, plain_text, is_favorite, is_pinned, last_viewed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))`
      )
      .run(
        req.user.id,
        validSubjectId,
        cleanTitle,
        cleanHtml,
        plainText,
        is_favorite ? 1 : 0,
        is_pinned ? 1 : 0
      );

    syncNoteTags(req.user.id, info.lastInsertRowid, tags);
    return info.lastInsertRowid;
  })();

  const created = db
    .prepare(
      `SELECT n.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon
       FROM notes n LEFT JOIN subjects s ON n.subject_id = s.id
       WHERE n.id = ?`
    )
    .get(noteId);

  res.status(201).json({ note: formatNote(created) });
});

router.put('/:id', (req, res) => {
  const existing = db
    .prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);

  if (!existing) {
    return res.status(404).json({ error: 'Note not found.' });
  }

  const {
    title,
    content,
    subject_id,
    tags,
    is_favorite,
    is_pinned,
    is_archived
  } = req.body || {};

  const nextTitle = title !== undefined ? (String(title).trim() || 'Untitled Note') : existing.title;
  const nextContent = content !== undefined ? sanitizeHtml(content) : existing.content;
  const nextPlain = content !== undefined ? stripHtml(nextContent) : existing.plain_text;

  let nextSubjectId = existing.subject_id;
  if (subject_id !== undefined) {
    if (subject_id === null || subject_id === '') {
      nextSubjectId = null;
    } else {
      const subj = db
        .prepare('SELECT id FROM subjects WHERE id = ? AND user_id = ?')
        .get(Number(subject_id), req.user.id);
      if (!subj) {
        return res.status(400).json({ error: 'Selected subject does not exist.' });
      }
      nextSubjectId = subj.id;
    }
  }

  db.transaction(() => {
    db.prepare(
      `UPDATE notes
       SET title = ?, content = ?, plain_text = ?, subject_id = ?,
           is_favorite = ?, is_pinned = ?, is_archived = ?,
           updated_at = datetime('now')
       WHERE id = ? AND user_id = ?`
    ).run(
      nextTitle,
      nextContent,
      nextPlain,
      nextSubjectId,
      is_favorite !== undefined ? (is_favorite ? 1 : 0) : existing.is_favorite,
      is_pinned !== undefined ? (is_pinned ? 1 : 0) : existing.is_pinned,
      is_archived !== undefined ? (is_archived ? 1 : 0) : existing.is_archived,
      existing.id,
      req.user.id
    );

    if (tags !== undefined) {
      syncNoteTags(req.user.id, existing.id, tags);
    }
  })();

  const updated = db
    .prepare(
      `SELECT n.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon
       FROM notes n LEFT JOIN subjects s ON n.subject_id = s.id
       WHERE n.id = ?`
    )
    .get(existing.id);

  res.json({ note: formatNote(updated) });
});

router.patch('/:id/toggle', (req, res) => {
  const existing = db
    .prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);

  if (!existing) {
    return res.status(404).json({ error: 'Note not found.' });
  }

  const { field } = req.body || {};
  const allowed = {
    favorite: 'is_favorite',
    pinned: 'is_pinned',
    archived: 'is_archived'
  };

  const column = allowed[field];
  if (!column) {
    return res.status(400).json({ error: 'Invalid toggle field.' });
  }

  const nextValue = existing[column] ? 0 : 1;
  db.prepare(`UPDATE notes SET ${column} = ?, updated_at = datetime('now') WHERE id = ? AND user_id = ?`).run(
    nextValue,
    existing.id,
    req.user.id
  );

  const updated = db
    .prepare(
      `SELECT n.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon
       FROM notes n LEFT JOIN subjects s ON n.subject_id = s.id
       WHERE n.id = ?`
    )
    .get(existing.id);

  res.json({ note: formatNote(updated) });
});

router.delete('/:id', (req, res) => {
  const existing = db
    .prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);

  if (!existing) {
    return res.status(404).json({ error: 'Note not found.' });
  }

  const permanent = req.query.permanent === 'true';

  if (permanent || existing.is_trashed) {
    db.prepare('DELETE FROM notes WHERE id = ? AND user_id = ?').run(existing.id, req.user.id);
    return res.json({ message: 'Note permanently deleted.' });
  }

  db.prepare(
    "UPDATE notes SET is_trashed = 1, is_pinned = 0, trashed_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND user_id = ?"
  ).run(existing.id, req.user.id);

  res.json({ message: 'Note moved to Trash.' });
});

router.post('/:id/restore', (req, res) => {
  const existing = db
    .prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);

  if (!existing) {
    return res.status(404).json({ error: 'Note not found.' });
  }

  db.prepare(
    "UPDATE notes SET is_trashed = 0, trashed_at = NULL, updated_at = datetime('now') WHERE id = ? AND user_id = ?"
  ).run(existing.id, req.user.id);

  const restored = db
    .prepare(
      `SELECT n.*, s.name AS subject_name, s.color AS subject_color, s.icon AS subject_icon
       FROM notes n LEFT JOIN subjects s ON n.subject_id = s.id
       WHERE n.id = ?`
    )
    .get(existing.id);

  res.json({ note: formatNote(restored), message: 'Note restored from Trash.' });
});

router.delete('/trash/empty', (req, res) => {
  const info = db.prepare('DELETE FROM notes WHERE user_id = ? AND is_trashed = 1').run(req.user.id);
  res.json({ deletedCount: info.changes, message: 'Trash emptied.' });
});

export default router;
