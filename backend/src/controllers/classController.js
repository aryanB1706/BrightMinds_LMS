const db = require('../config/db');
const { logFromReq } = require('../services/activityService');

const getClasses = async (req, res) => {
  try {
    const schoolId = req.query.schoolId || req.user?.school_id;
    let query = `
      SELECT c.id, c.grade, c.section, c.academic_year, c.teacher_id,
             u.first_name AS teacher_first_name, u.last_name AS teacher_last_name
      FROM classes c
      LEFT JOIN users u ON c.teacher_id = u.id
    `;
    const params = [];
    if (schoolId) {
      query += ` WHERE c.school_id = $1`;
      params.push(schoolId);
    }
    query += ` ORDER BY c.grade, c.section`;
    const result = await db.query(query, params);
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching classes:', error.message);
    return res.status(500).json({ error: 'Failed to fetch classes.' });
  }
};

const getGrades = async (req, res) => {
  try {
    const schoolId = req.query.schoolId || req.user?.school_id;
    let query = `SELECT DISTINCT grade FROM classes`;
    const params = [];
    if (schoolId) {
      query += ` WHERE school_id = $1`;
      params.push(schoolId);
    }
    query += ` ORDER BY grade`;
    const result = await db.query(query, params);
    const grades = result.rows.map(r => r.grade);
    if (grades.length === 0) {
      return res.status(200).json(['Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12']);
    }
    return res.status(200).json(grades);
  } catch (error) {
    console.error('Error fetching grades:', error.message);
    return res.status(500).json({ error: 'Failed to fetch grades.' });
  }
};

const getSections = async (req, res) => {
  try {
    const { grade } = req.query;
    const schoolId = req.query.schoolId || req.user?.school_id;
    let query = `SELECT DISTINCT section FROM classes`;
    const conditions = [];
    const params = [];
    if (schoolId) {
      params.push(schoolId);
      conditions.push(`school_id = $${params.length}`);
    }
    if (grade) {
      params.push(grade);
      conditions.push(`grade = $${params.length}`);
    }
    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }
    query += ` ORDER BY section`;
    const result = await db.query(query, params);
    const sections = result.rows.map(r => r.section);
    if (sections.length === 0) {
      return res.status(200).json(['Section A', 'Section B', 'Section C']);
    }
    return res.status(200).json(sections);
  } catch (error) {
    console.error('Error fetching sections:', error.message);
    return res.status(500).json({ error: 'Failed to fetch sections.' });
  }
};

const createClass = async (req, res) => {
  const { grade, section, teacherId, academicYear } = req.body;
  const schoolId = req.body.schoolId || req.user?.school_id;
  if (!grade || !section) {
    return res.status(400).json({ error: 'Grade and section are required.' });
  }
  try {
    const result = await db.query(
      `INSERT INTO classes (school_id, grade, section, teacher_id, academic_year)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [schoolId, grade, section, teacherId || null, academicYear || null]
    );
    const created = result.rows[0];
    logFromReq(req, {
      action: 'created',
      entityType: 'class',
      entityId: created.id,
      entityName: `${created.grade} - ${created.section}`,
      description: `Class ${created.grade} ${created.section} was created${created.academic_year ? ' for ' + created.academic_year : ''}`,
      metadata: { grade: created.grade, section: created.section, academicYear },
    });
    return res.status(201).json(created);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Class already exists for this school/grade/section/year.' });
    }
    console.error('Error creating class:', error.message);
    return res.status(500).json({ error: 'Failed to create class.' });
  }
};

const deleteClass = async (req, res) => {
  const { id } = req.params;
  try {
    const delInfo = await db.query('SELECT grade, section FROM classes WHERE id = $1', [id]);
    const result = await db.query('DELETE FROM classes WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Class not found.' });
    }
    if (delInfo.rows[0]) {
      logFromReq(req, {
        action: 'deleted',
        entityType: 'class',
        entityId: id,
        entityName: `${delInfo.rows[0].grade} - ${delInfo.rows[0].section}`,
        description: `Class ${delInfo.rows[0].grade} ${delInfo.rows[0].section} was deleted`,
        metadata: { grade: delInfo.rows[0].grade, section: delInfo.rows[0].section },
      });
    }
    return res.status(200).json({ success: true, message: 'Class deleted.' });
  } catch (error) {
    console.error('Error deleting class:', error.message);
    return res.status(500).json({ error: 'Failed to delete class.' });
  }
};

module.exports = {
  getClasses,
  getGrades,
  getSections,
  createClass,
  deleteClass,
};