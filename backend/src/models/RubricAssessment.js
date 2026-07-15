const db = require('../config/db');

class RubricAssessment {
  /**
   * Create a new rubric assessment
   * @param {Object} assessmentData
   * @param {string} assessmentData.studentId
   * @param {string} assessmentData.teacherId
   * @param {number} assessmentData.skill1Score
   * @param {number} assessmentData.skill2Score
   * @param {number} assessmentData.skill3Score
   * @param {number} assessmentData.skill4Score
   * @param {boolean} [assessmentData.isLocked=false]
   * @returns {Promise<Object>} Created assessment record
   */
  static async create({ studentId, teacherId, skill1Score, skill2Score, skill3Score, skill4Score, isLocked = false }) {
    const query = `
      INSERT INTO rubric_assessments (student_id, teacher_id, skill_1_score, skill_2_score, skill_3_score, skill_4_score, is_locked)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, student_id, teacher_id, skill_1_score, skill_2_score, skill_3_score, skill_4_score, is_locked, created_at, updated_at;
    `;
    const result = await db.query(query, [
      studentId,
      teacherId,
      skill1Score,
      skill2Score,
      skill3Score,
      skill4Score,
      isLocked
    ]);
    return result.rows[0];
  }

  /**
   * Find rubric assessment by student ID
   * @param {string} studentId
   * @returns {Promise<Array>} List of rubric assessments for the student
   */
  static async findByStudentId(studentId) {
    const query = `
      SELECT id, student_id, teacher_id, skill_1_score, skill_2_score, skill_3_score, skill_4_score, is_locked, created_at, updated_at
      FROM rubric_assessments
      WHERE student_id = $1
      ORDER BY updated_at DESC;
    `;
    const result = await db.query(query, [studentId]);
    return result.rows;
  }

  /**
   * Update a rubric assessment
   * @param {string} id
   * @param {Object} updates
   * @returns {Promise<Object|null>} Updated assessment record or null if not found
   */
  static async update(id, { skill1Score, skill2Score, skill3Score, skill4Score, isLocked }) {
    const query = `
      UPDATE rubric_assessments
      SET skill_1_score = COALESCE($1, skill_1_score),
          skill_2_score = COALESCE($2, skill_2_score),
          skill_3_score = COALESCE($3, skill_3_score),
          skill_4_score = COALESCE($4, skill_4_score),
          is_locked = COALESCE($5, is_locked),
          updated_at = NOW()
      WHERE id = $6
      RETURNING id, student_id, teacher_id, skill_1_score, skill_2_score, skill_3_score, skill_4_score, is_locked, created_at, updated_at;
    `;
    const result = await db.query(query, [
      skill1Score !== undefined ? skill1Score : null,
      skill2Score !== undefined ? skill2Score : null,
      skill3Score !== undefined ? skill3Score : null,
      skill4Score !== undefined ? skill4Score : null,
      isLocked !== undefined ? isLocked : null,
      id
    ]);
    return result.rows[0] || null;
  }
}

module.exports = RubricAssessment;
