const db = require('../config/db');
const { logFromReq } = require('../services/activityService');

// Key personnel contact details (Reach Out page)
const getContacts = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, name, designation, email, phone FROM contacts
       WHERE is_active = TRUE ORDER BY sort_order ASC, name ASC`
    );
    return res.status(200).json(result.rows);
  } catch (err) {
    console.error('getContacts error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch contacts.' });
  }
};

const createContact = async (req, res) => {
  const { name, designation, email, phone } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required.' });
  try {
    const result = await db.query(
      `INSERT INTO contacts (name, designation, email, phone) VALUES ($1, $2, $3, $4) RETURNING *`,
      [name.trim(), designation || null, email || null, phone || null]
    );
    const created = result.rows[0];
    logFromReq(req, {
      action: 'created',
      entityType: 'contact',
      entityId: created.id,
      entityName: created.name,
      description: `Contact "${created.name}" was added`,
      metadata: { designation: created.designation },
    });
    return res.status(201).json(created);
  } catch (err) {
    console.error('createContact error:', err.message);
    return res.status(500).json({ error: 'Failed to add contact.' });
  }
};

const updateContact = async (req, res) => {
  const { id } = req.params;
  const { name, designation, email, phone, isActive } = req.body;
  try {
    const result = await db.query(
      `UPDATE contacts
       SET name = COALESCE($1, name),
           designation = COALESCE($2, designation),
           email = COALESCE($3, email),
           phone = COALESCE($4, phone),
           is_active = COALESCE($5, is_active)
       WHERE id = $6
       RETURNING *`,
      [name || null, designation || null, email || null, phone || null, isActive ?? null, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Contact not found.' });
    const updated = result.rows[0];
    logFromReq(req, {
      action: 'updated',
      entityType: 'contact',
      entityId: id,
      entityName: updated.name,
      description: `Contact "${updated.name}" was updated`,
      metadata: { designation: updated.designation },
    });
    return res.status(200).json(updated);
  } catch (err) {
    console.error('updateContact error:', err.message);
    return res.status(500).json({ error: 'Failed to update contact.' });
  }
};

const deleteContact = async (req, res) => {
  const { id } = req.params;
  try {
    const delInfo = await db.query('SELECT name FROM contacts WHERE id = $1', [id]);
    const result = await db.query('DELETE FROM contacts WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Contact not found.' });
    if (delInfo.rows[0]) {
      logFromReq(req, {
        action: 'deleted',
        entityType: 'contact',
        entityId: id,
        entityName: delInfo.rows[0].name,
        description: `Contact "${delInfo.rows[0].name}" was removed`,
        metadata: {},
      });
    }
    return res.status(200).json({ message: 'Contact deleted.' });
  } catch (err) {
    console.error('deleteContact error:', err.message);
    return res.status(500).json({ error: 'Failed to delete contact.' });
  }
};

module.exports = { getContacts, createContact, updateContact, deleteContact };