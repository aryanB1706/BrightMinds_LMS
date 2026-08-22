const fs = require('fs');
const path = require('path');
const db = require('../config/db');
const { logFromReq } = require('../services/activityService');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads', 'workbooks');

const ensureUploadDir = () => {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
};

// Content library: grade-wise workbook PDFs
const getContent = async (req, res) => {
  try {
    const { grade } = req.query;
    let query = `
      SELECT c.*, u.first_name || ' ' || u.last_name AS uploaded_by_name
      FROM content_library c
      LEFT JOIN users u ON u.id = c.uploaded_by
    `;
    const params = [];
    const conditions = ['c.is_active = TRUE'];

    if (grade && grade !== '') {
      params.push(parseInt(grade, 10));
      conditions.push(`c.grade = $${params.length}`);
    }

    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY c.grade ASC, c.module_number ASC, c.uploaded_at DESC';

    const result = await db.query(query, params);
    return res.status(200).json(result.rows);
  } catch (err) {
    console.error('getContent error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch content library.' });
  }
};

const createContent = async (req, res) => {
  const { grade, title, term, module_number, description, fileBase64, fileName } = req.body;

  if (!grade || !title) {
    return res.status(400).json({ error: 'Grade and title are required.' });
  }

  try {
    ensureUploadDir();

    let pdfUrl = null;
    let storedFileName = null;

    if (fileBase64 && fileName) {
      const safeName = `${Date.now()}-${path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const fullPath = path.join(UPLOAD_DIR, safeName);
      fs.writeFileSync(fullPath, Buffer.from(fileBase64, 'base64'));
      pdfUrl = `/api/public/file/${safeName}`;
      storedFileName = fileName;
    }

    const result = await db.query(
      `INSERT INTO content_library (grade, title, term, module_number, description, pdf_url, file_name, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        parseInt(grade, 10),
        title.trim(),
        term || null,
        module_number || null,
        description || null,
        pdfUrl,
        storedFileName,
        req.user.id
      ]
    );

    const created = result.rows[0];
    logFromReq(req, {
      action: 'created',
      entityType: 'content',
      entityId: created.id,
      entityName: created.title,
      description: `Workbook "${created.title}" for Grade ${created.grade} was uploaded` + (pdfUrl ? ' with PDF' : ''),
      metadata: { grade: created.grade, term: created.term, module: created.module_number, fileName: storedFileName },
    });

    return res.status(201).json(created);
  } catch (err) {
    console.error('createContent error:', err.message);
    return res.status(500).json({ error: 'Failed to add workbook.' });
  }
};

const updateContent = async (req, res) => {
  const { id } = req.params;
  const { grade, title, term, module_number, description, fileBase64, fileName, isActive } = req.body;

  try {
    ensureUploadDir();
    const existing = await db.query('SELECT * FROM content_library WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Workbook not found.' });
    }
    const current = existing.rows[0];

    let pdfUrl = current.pdf_url;
    let storedFileName = current.file_name;

    if (fileBase64 && fileName) {
      const safeName = `${Date.now()}-${path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '_')}.pdf`;
      const fullPath = path.join(UPLOAD_DIR, safeName);
      fs.writeFileSync(fullPath, Buffer.from(fileBase64, 'base64'));
      pdfUrl = `/api/public/file/${safeName}`;
      storedFileName = fileName;
    }

    const result = await db.query(
      `UPDATE content_library
       SET grade = COALESCE($1, grade),
           title = COALESCE($2, title),
           term = COALESCE($3, term),
           module_number = COALESCE($4, module_number),
           description = COALESCE($5, description),
           pdf_url = COALESCE($6, pdf_url),
           file_name = COALESCE($7, file_name),
           is_active = COALESCE($8, is_active)
       WHERE id = $9
       RETURNING *`,
      [
        grade !== undefined ? parseInt(grade, 10) : null,
        title || null,
        term !== undefined ? (term || null) : null,
        module_number !== undefined ? (module_number || null) : null,
        description !== undefined ? (description || null) : null,
        pdfUrl,
        storedFileName,
        isActive !== undefined ? isActive : null,
        id
      ]
    );
    const updated = result.rows[0];
    logFromReq(req, {
      action: 'updated',
      entityType: 'content',
      entityId: id,
      entityName: updated.title,
      description: `Workbook "${updated.title}" was updated` + (fileBase64 ? ' (PDF replaced)' : ''),
      metadata: { grade: updated.grade, fileName: updated.file_name },
    });
    return res.status(200).json(updated);
  } catch (err) {
    console.error('updateContent error:', err.message);
    return res.status(500).json({ error: 'Failed to update workbook.' });
  }
};

const deleteContent = async (req, res) => {
  const { id } = req.params;
  try {
    const existing = await db.query('SELECT * FROM content_library WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Workbook not found.' });
    }
    const delInfo = existing.rows[0];
    await db.query('DELETE FROM content_library WHERE id = $1', [id]);
    logFromReq(req, {
      action: 'deleted',
      entityType: 'content',
      entityId: id,
      entityName: delInfo.title,
      description: `Workbook "${delInfo.title}" (Grade ${delInfo.grade}) was deleted`,
      metadata: { grade: delInfo.grade },
    });
    return res.status(200).json({ message: 'Workbook deleted.' });
  } catch (err) {
    console.error('deleteContent error:', err.message);
    return res.status(500).json({ error: 'Failed to delete workbook.' });
  }
};

// Serve the file. Auth via Bearer header OR ?token= query param (for <object>/<iframe> embeds)
const getContentFile = async (req, res) => {
  const { fileName } = req.params;
  const safeName = path.basename(fileName).replace(/[/\\]/g, '');
  const fullPath = path.join(UPLOAD_DIR, safeName);

  if (!safeName || !fs.existsSync(fullPath)) {
    return res.status(404).json({ error: 'File not found.' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
  return res.sendFile(fullPath);
};

module.exports = { getContent, createContent, updateContent, deleteContent, getContentFile };