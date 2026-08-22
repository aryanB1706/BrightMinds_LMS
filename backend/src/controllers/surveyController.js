const db = require('../config/db');
const SurveyResponse = require('../models/SurveyResponse');
const { logFromReq } = require('../services/activityService');

/**
 * Resolve the user ID from req.user or fall back to the first user for development testing.
 */
const resolveUserId = async (req) => {
  if (req.user && req.user.id) {
    return req.user.id;
  }
  const userResult = await db.query("SELECT id FROM users LIMIT 1");
  if (userResult.rows.length > 0) {
    return userResult.rows[0].id;
  }
  throw new Error('No users found in database to associate with survey response.');
};

/**
 * POST /api/surveys/submit
 * Create and insert a survey response.
 */
const submitSurvey = async (req, res) => {
  const { surveyPhase, payloadJson } = req.body;

  if (!surveyPhase || !payloadJson) {
    return res.status(400).json({ error: 'surveyPhase (PRE or POST) and payloadJson are required.' });
  }

  if (surveyPhase !== 'PRE' && surveyPhase !== 'POST') {
    return res.status(400).json({ error: "surveyPhase must be either 'PRE' or 'POST'." });
  }

  try {
    const userId = await resolveUserId(req);

    const newResponse = await SurveyResponse.create({
      userId,
      surveyPhase,
      payloadJson
    });

    logFromReq(req, {
      action: 'submitted',
      entityType: 'survey',
      entityId: newResponse.id,
      entityName: `${surveyPhase} Survey`,
      description: `${surveyPhase} survey was submitted`,
      metadata: { surveyPhase },
    });

    return res.status(201).json({
      success: true,
      message: 'Survey responses submitted and recorded successfully.',
      data: newResponse
    });
  } catch (error) {
    console.error('Error in submitSurvey:', error.message);
    return res.status(500).json({
      success: false,
      error: 'Internal server error submitting survey.',
      details: error.message
    });
  }
};

module.exports = {
  submitSurvey
};
