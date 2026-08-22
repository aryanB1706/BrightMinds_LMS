const db = require('../config/db');
const { logFromReq } = require('../services/activityService');

// Reach Out: query submission + admin management
const submitQuery = async (req, res) => {
  const { subject, message } = req.body;
  if (!subject || !message) {
    return res.status(400).json({ error: 'Subject and message are required.' });
  }

  try {
    // Resolve school name for read-friendly admin view
    const user = await db.query(
      `SELECT u.first_name, u.last_name, u.email, u.school_id, s.school_name
       FROM users u LEFT JOIN schools s ON u.school_id = s.id WHERE u.id = $1`,
      [req.user.id]
    );
    const info = user.rows[0] || {};

    const result = await db.query(
      `INSERT INTO queries (user_id, subject, message)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [req.user.id, subject.trim(), message.trim()]
    );

    console.log(`\n[NEW QUERY] from ${info.first_name || ''} ${info.last_name || ''} (${info.email || ''})`);
    console.log(`School: ${info.school_name || 'Unknown'} | Subject: ${subject.trim()}`);
    console.log(`Message: ${message.trim()}\n`);

    const created = result.rows[0];
    logFromReq(req, {
      action: 'created',
      entityType: 'query',
      entityId: created.id,
      entityName: created.subject,
      description: `New query "${created.subject}" was submitted by ${info.first_name || ''} ${info.last_name || ''}`.trim(),
      metadata: { subject: created.subject, school: info.school_name },
    });

    return res.status(201).json({ success: true, message: 'Your query has been submitted. We will get back to you.', query: created });
  } catch (err) {
    console.error('submitQuery error:', err.message);
    return res.status(500).json({ error: 'Failed to submit your query.' });
  }
};

const getQueries = async (req, res) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT q.*, u.first_name, u.last_name, u.email, s.school_name
      FROM queries q
      LEFT JOIN users u ON u.id = q.user_id
      LEFT JOIN schools s ON u.school_id = s.id
    `;
    const params = [];
    if (status && status !== '') {
      params.push(status);
      query += ` WHERE q.status = $${params.length}`;
    }
    query += ' ORDER BY q.created_at DESC';

    const result = await db.query(query, params);
    return res.status(200).json(result.rows);
  } catch (err) {
    console.error('getQueries error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch queries.' });
  }
};

const updateQueryStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!['new', 'in_progress', 'resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status. Use new, in_progress or resolved.' });
  }
  try {
    const result = await db.query(
      `UPDATE queries
       SET status = $1, resolved_at = CASE WHEN $1 = 'resolved' THEN NOW() ELSE NULL END
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Query not found.' });
    const updated = result.rows[0];
    logFromReq(req, {
      action: 'updated',
      entityType: 'query',
      entityId: id,
      entityName: updated.subject,
      description: `Query "${updated.subject}" status changed to ${status}`,
      metadata: { status },
    });
    return res.status(200).json(updated);
  } catch (err) {
    console.error('updateQueryStatus error:', err.message);
    return res.status(500).json({ error: 'Failed to update query.' });
  }
};

module.exports = { submitQuery, getQueries, updateQueryStatus };