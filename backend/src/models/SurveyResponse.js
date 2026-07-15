const db = require('../config/db');

class SurveyResponse {
  /**
   * Create a new survey response
   * @param {Object} responseData
   * @param {string} responseData.userId
   * @param {string} responseData.surveyPhase - 'PRE' or 'POST'
   * @param {Object} responseData.payloadJson - JSON object/array
   * @returns {Promise<Object>} Created survey response record
   */
  static async create({ userId, surveyPhase, payloadJson }) {
    const query = `
      INSERT INTO survey_responses (user_id, survey_phase, payload_json)
      VALUES ($1, $2, $3)
      RETURNING id, user_id, survey_phase, payload_json, submitted_at;
    `;
    const result = await db.query(query, [
      userId,
      surveyPhase,
      JSON.stringify(payloadJson)
    ]);
    return result.rows[0];
  }

  /**
   * Retrieve survey responses for a user
   * @param {string} userId
   * @returns {Promise<Array>} List of survey responses
   */
  static async findByUserId(userId) {
    const query = `
      SELECT id, user_id, survey_phase, payload_json, submitted_at
      FROM survey_responses
      WHERE user_id = $1
      ORDER BY submitted_at DESC;
    `;
    const result = await db.query(query, [userId]);
    return result.rows;
  }
}

module.exports = SurveyResponse;
