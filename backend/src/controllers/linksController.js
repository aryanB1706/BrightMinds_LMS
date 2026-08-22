const db = require('../config/db');
const { logFromReq } = require('../services/activityService');

// Important links: curated external resources
const getLinks = async (req, res) => {
  try {
    const { category, gradeTag, skillTag } = req.query;
    let query = `
      SELECT l.*, u.first_name || ' ' || u.last_name AS added_by_name
      FROM important_links l
      LEFT JOIN users u ON u.id = l.added_by
    `;
    const conditions = ['l.is_active = TRUE'];
    const params = [];

    if (category && category !== '') {
      params.push(category);
      conditions.push(`l.category = $${params.length}`);
    }
    if (gradeTag && gradeTag !== '') {
      params.push(gradeTag);
      conditions.push(`l.grade_tag = $${params.length}`);
    }
    if (skillTag && skillTag !== '') {
      params.push(skillTag);
      conditions.push(`l.skill_tag = $${params.length}`);
    }

    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY l.category ASC, l.added_at DESC';

    const result = await db.query(query, params);
    return res.status(200).json(result.rows);
  } catch (err) {
    console.error('getLinks error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch links.' });
  }
};

const createLink = async (req, res) => {
  const { title, url, category, gradeTag, skillTag } = req.body;
  if (!title || !url) {
    return res.status(400).json({ error: 'Title and URL are required.' });
  }
  try {
    const result = await db.query(
      `INSERT INTO important_links (title, url, category, grade_tag, skill_tag, added_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title.trim(), url.trim(), category || 'General', gradeTag || null, skillTag || null, req.user.id]
    );
    const created = result.rows[0];
    logFromReq(req, {
      action: 'created',
      entityType: 'link',
      entityId: created.id,
      entityName: created.title,
      description: `Important link "${created.title}" was added`,
      metadata: { category: created.category, url: created.url },
    });
    return res.status(201).json(created);
  } catch (err) {
    console.error('createLink error:', err.message);
    return res.status(500).json({ error: 'Failed to add link.' });
  }
};

const updateLink = async (req, res) => {
  const { id } = req.params;
  const { title, url, category, gradeTag, skillTag, isActive } = req.body;
  try {
    const result = await db.query(
      `UPDATE important_links
       SET title = COALESCE($1, title),
           url = COALESCE($2, url),
           category = COALESCE($3, category),
           grade_tag = COALESCE($4, grade_tag),
           skill_tag = COALESCE($5, skill_tag),
           is_active = COALESCE($6, is_active)
       WHERE id = $7
       RETURNING *`,
      [title || null, url || null, category || null, gradeTag || null, skillTag || null, isActive ?? null, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Link not found.' });
    const updated = result.rows[0];
    logFromReq(req, {
      action: 'updated',
      entityType: 'link',
      entityId: id,
      entityName: updated.title,
      description: `Important link "${updated.title}" was updated`,
      metadata: { category: updated.category },
    });
    return res.status(200).json(updated);
  } catch (err) {
    console.error('updateLink error:', err.message);
    return res.status(500).json({ error: 'Failed to update link.' });
  }
};

const deleteLink = async (req, res) => {
  const { id } = req.params;
  try {
    const delInfo = await db.query('SELECT title FROM important_links WHERE id = $1', [id]);
    const result = await db.query('DELETE FROM important_links WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Link not found.' });
    if (delInfo.rows[0]) {
      logFromReq(req, {
        action: 'deleted',
        entityType: 'link',
        entityId: id,
        entityName: delInfo.rows[0].title,
        description: `Important link "${delInfo.rows[0].title}" was deleted`,
        metadata: {},
      });
    }
    return res.status(200).json({ message: 'Link deleted.' });
  } catch (err) {
    console.error('deleteLink error:', err.message);
    return res.status(500).json({ error: 'Failed to delete link.' });
  }
};

module.exports = { getLinks, createLink, updateLink, deleteLink };