const db = require('../config/db');

/**
 * Helper function to resolve the active teacher's user ID.
 * If authentication middleware is active, it uses req.user.id.
 * Otherwise, it falls back to the first registered teacher in the database for ease of development.
 */
const resolveTeacherId = async (req) => {
  if (req.user && req.user.id) {
    return req.user.id;
  }
  const teacherResult = await db.query("SELECT id FROM users WHERE role = 'teacher' LIMIT 1");
  if (teacherResult.rows.length > 0) {
    return teacherResult.rows[0].id;
  }
  throw new Error('No registered teacher user found in the database.');
};

/**
 * GET /api/rubrics/data
 * Retrieve existing rubric assessments for the teacher.
 */
const getRubricsData = async (req, res) => {
  try {
    const teacherId = await resolveTeacherId(req);
    
    const query = `
      SELECT id, student_id, teacher_id, skill_1_score, skill_2_score, skill_3_score, skill_4_score, is_locked, updated_at
      FROM rubric_assessments
      WHERE teacher_id = $1;
    `;
    const result = await db.query(query, [teacherId]);
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error in getRubricsData:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Internal server error fetching rubric data.',
      details: error.message
    });
  }
};

/**
 * Helper to process score updates or insertions (upsert logic).
 * Ensures that if a row is already locked, it cannot be modified.
 */
const saveOrSubmitRubrics = async (req, res, isLocked = false) => {
  const { rubrics } = req.body;

  if (!rubrics || !Array.isArray(rubrics)) {
    return res.status(400).json({ error: 'Payload must contain a "rubrics" array.' });
  }

  try {
    const teacherId = await resolveTeacherId(req);
    const results = [];

    // Run within a database transaction for data safety
    await db.query('BEGIN');

    for (const rubric of rubrics) {
      const { studentId, skill_1_score, skill_2_score, skill_3_score, skill_4_score } = rubric;

      // Validate required fields
      if (!studentId || skill_1_score === undefined || skill_2_score === undefined || skill_3_score === undefined || skill_4_score === undefined) {
        throw new Error(`Missing details for student ID: ${studentId}`);
      }

      // Check if assessment already exists
      const checkQuery = `
        SELECT id, is_locked FROM rubric_assessments
        WHERE student_id = $1 AND teacher_id = $2;
      `;
      const checkResult = await db.query(checkQuery, [studentId, teacherId]);

      if (checkResult.rows.length > 0) {
        const existing = checkResult.rows[0];
        
        // If locked, reject updates to prevent tampering
        if (existing.is_locked) {
          continue; // Skip locked records
        }

        // Update existing record
        const updateQuery = `
          UPDATE rubric_assessments
          SET skill_1_score = $1,
              skill_2_score = $2,
              skill_3_score = $3,
              skill_4_score = $4,
              is_locked = $5,
              updated_at = NOW()
          WHERE id = $6
          RETURNING *;
        `;
        const updateResult = await db.query(updateQuery, [
          skill_1_score,
          skill_2_score,
          skill_3_score,
          skill_4_score,
          isLocked,
          existing.id
        ]);
        results.push(updateResult.rows[0]);
      } else {
        // Insert new record
        const insertQuery = `
          INSERT INTO rubric_assessments (student_id, teacher_id, skill_1_score, skill_2_score, skill_3_score, skill_4_score, is_locked)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING *;
        `;
        const insertResult = await db.query(insertQuery, [
          studentId,
          teacherId,
          skill_1_score,
          skill_2_score,
          skill_3_score,
          skill_4_score,
          isLocked
        ]);
        results.push(insertResult.rows[0]);
      }
    }

    await db.query('COMMIT');
    return res.status(200).json({
      success: true,
      message: isLocked ? 'Rubric submitted and locked successfully.' : 'Rubric draft saved successfully.',
      count: results.length,
      rubrics: results
    });
  } catch (error) {
    await db.query('ROLLBACK');
    console.error('Error in saveOrSubmitRubrics:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Failed to process rubric submissions.',
      details: error.message
    });
  }
};

/**
 * POST /api/rubrics/save
 * Saves the scores as draft (is_locked = false).
 */
const saveDraft = async (req, res) => {
  return saveOrSubmitRubrics(req, res, false);
};

/**
 * POST /api/rubrics/submit
 * Submits the final scores and locks them (is_locked = true).
 */
const submitFinal = async (req, res) => {
  return saveOrSubmitRubrics(req, res, true);
};

module.exports = {
  getRubricsData,
  saveDraft,
  submitFinal
};
