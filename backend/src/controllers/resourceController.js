const db = require('../config/db');
const { logFromReq } = require('../services/activityService');

const getResources = async (req, res) => {
  const { type, grade, skillArea } = req.query;
  try {
    let query = `SELECT * FROM resources WHERE is_active = true`;
    const params = [];
    const conditions = [];

    if (type) {
      params.push(type);
      conditions.push(`type = $${params.length}`);
    }
    if (grade) {
      params.push(grade);
      conditions.push(`grade = $${params.length}`);
    }
    if (skillArea) {
      params.push(skillArea);
      conditions.push(`skill_area = $${params.length}`);
    }

    if (conditions.length > 0) {
      query += ` AND ${conditions.join(' AND ')}`;
    }
    query += ` ORDER BY created_at DESC`;

    const result = await db.query(query, params);
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching resources:', error.message);
    return res.status(500).json({ error: 'Failed to fetch resources.' });
  }
};

const createResource = async (req, res) => {
  const { title, type, description, grade, skillArea, pdfUrl } = req.body;
  if (!title || !type) {
    return res.status(400).json({ error: 'Title and type are required.' });
  }
  if (!['role_play', 'game', 'simulation', 'quiz'].includes(type)) {
    return res.status(400).json({ error: 'Invalid type. Must be role_play, game, simulation, or quiz.' });
  }
  try {
    const userId = req.user?.id || null;
    const result = await db.query(
      `INSERT INTO resources (title, type, description, grade, skill_area, pdf_url, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [title, type, description || null, grade || null, skillArea || null, pdfUrl || null, userId]
    );
    const created = result.rows[0];
    logFromReq(req, {
      action: 'created',
      entityType: 'resource',
      entityId: created.id,
      entityName: created.title,
      description: `${type.replace('_',' ')} resource "${created.title}" was added`,
      metadata: { type, grade, skillArea },
    });
    return res.status(201).json(created);
  } catch (error) {
    console.error('Error creating resource:', error.message);
    return res.status(500).json({ error: 'Failed to create resource.' });
  }
};

const updateResource = async (req, res) => {
  const { id } = req.params;
  const { title, type, description, grade, skillArea, pdfUrl, isActive } = req.body;
  try {
    const result = await db.query(
      `UPDATE resources
       SET title = COALESCE($1, title),
           type = COALESCE($2, type),
           description = COALESCE($3, description),
           grade = COALESCE($4, grade),
           skill_area = COALESCE($5, skill_area),
           pdf_url = COALESCE($6, pdf_url),
           is_active = COALESCE($7, is_active)
       WHERE id = $8
       RETURNING *`,
      [title || null, type || null, description || null, grade || null, skillArea || null, pdfUrl || null, isActive ?? null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Resource not found.' });
    }
    const updated = result.rows[0];
    logFromReq(req, {
      action: 'updated',
      entityType: 'resource',
      entityId: id,
      entityName: updated.title,
      description: `Resource "${updated.title}" was updated`,
      metadata: { type: updated.type },
    });
    return res.status(200).json(updated);
  } catch (error) {
    console.error('Error updating resource:', error.message);
    return res.status(500).json({ error: 'Failed to update resource.' });
  }
};

const deleteResource = async (req, res) => {
  const { id } = req.params;
  try {
    const delCheck = await db.query('SELECT title, type FROM resources WHERE id = $1', [id]);
    const result = await db.query('DELETE FROM resources WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Resource not found.' });
    }
    if (delCheck.rows[0]) {
      logFromReq(req, {
        action: 'deleted',
        entityType: 'resource',
        entityId: id,
        entityName: delCheck.rows[0].title,
        description: `Resource "${delCheck.rows[0].title}" was deleted`,
        metadata: { type: delCheck.rows[0].type },
      });
    }
    return res.status(200).json({ success: true, message: 'Resource deleted.' });
  } catch (error) {
    console.error('Error deleting resource:', error.message);
    return res.status(500).json({ error: 'Failed to delete resource.' });
  }
};

module.exports = { getResources, createResource, updateResource, deleteResource };