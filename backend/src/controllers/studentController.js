const Student = require('../models/Student');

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
    const students = await Student.findByGrade(parsedGrade);
    
    return res.status(200).json(students);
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
 */
const getAllStudents = async (req, res) => {
  try {
    const db = require('../config/db');
    const query = `
      SELECT s.id, s.first_name, s.last_name, s.roll_no, s.assigned_grade, s.section, s.school_id,
             sc.school_name
      FROM students s
      LEFT JOIN schools sc ON s.school_id = sc.id
      ORDER BY s.first_name ASC, s.last_name ASC;
    `;
    const result = await db.query(query);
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
