/**
 * GET /api/students/roster/:grade
 * Retrieves all students for a specific grade, sorted alphabetically by first name.
 */
const getRosterByGrade = async (req, res) => {
  const { grade } = req.params;
  const parsedGrade = parseInt(grade, 10);

  if (isNaN(parsedGrade)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid grade. Grade must be an integer.'
    });
  }

  try {
    const db = require('../config/db');
    const params = [parsedGrade];
    let query = `
      SELECT id, first_name, last_name, roll_no, section, assigned_grade, school_id
      FROM students
      WHERE assigned_grade = $1
    `;
    // Teachers only see students from their own school
    if (req.user && req.user.role !== 'admin' && req.user.school_id) {
      params.push(req.user.school_id);
      query += ` AND school_id = $${params.length}`;
    }
    query += ` ORDER BY first_name ASC, last_name ASC;`;

    const result = await db.query(query, params);
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error(`Error in getRosterByGrade for grade ${grade}:`, error.message);
    return res.status(500).json({
      success: false,
      error: 'Internal server error retrieving student roster.',
      details: error.message
    });
  }
};

/**
 * GET /api/students
 * Retrieves all students with school name (for teachers/admins)
 * Teachers are scoped to their own school and assigned grade.
 */
const getAllStudents = async (req, res) => {
  try {
    const db = require('../config/db');
    const role = req.user?.role;
    const schoolId = req.user?.school_id;
    const assignedGrade = req.user?.assigned_grade;

    let query = `
      SELECT s.id, s.first_name, s.last_name, s.roll_no, s.assigned_grade, s.section, s.school_id,
             sc.school_name
      FROM students s
      LEFT JOIN schools sc ON s.school_id = sc.id
    `;
    const params = [];
    const conditions = [];

    if (role !== 'admin') {
      if (schoolId) {
        params.push(schoolId);
        conditions.push(`s.school_id = $${params.length}`);
      }
      if (assignedGrade) {
        params.push(assignedGrade);
        conditions.push(`s.assigned_grade = $${params.length}`);
      }
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }
    query += ` ORDER BY s.first_name ASC, s.last_name ASC;`;

    const result = await db.query(query, params);
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error in getAllStudents:', error.message);
    return res.status(500).json({ error: 'Internal server error retrieving students.' });
  }
};

module.exports = {
  getRosterByGrade,
  getAllStudents
};
