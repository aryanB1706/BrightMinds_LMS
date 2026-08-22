const db = require('../config/db');
const { logFromReq } = require('../services/activityService');

// App settings (survey configuration, etc.)
const getSetting = async (key) => {
  const result = await db.query('SELECT value FROM app_settings WHERE key = $1', [key]);
  return result.rows[0] ? result.rows[0].value : null;
};

const setSetting = async (key, value, userId = null) => {
  const result = await db.query(
    `INSERT INTO app_settings (key, value, updated_by, updated_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = NOW()
     RETURNING value`,
    [key, value, userId]
  );
  return result.rows[0].value;
};

const getSurveyConfig = async (req, res) => {
  try {
    const value = await getSetting('survey_google_form_url');
    return res.status(200).json({ googleFormUrl: value || '' });
  } catch (err) {
    console.error('getSurveyConfig error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch survey config.' });
  }
};

const updateSurveyConfig = async (req, res) => {
  const { googleFormUrl } = req.body;
  try {
    const value = await setSetting('survey_google_form_url', googleFormUrl || '', req.user.id);
    logFromReq(req, {
      action: 'updated',
      entityType: 'settings',
      entityId: 'survey_google_form_url',
      entityName: 'Survey Google Form URL',
      description: `Survey configuration was updated`,
      metadata: { googleFormUrl: value },
    });
    return res.status(200).json({ googleFormUrl: value });
  } catch (err) {
    console.error('updateSurveyConfig error:', err.message);
    return res.status(500).json({ error: 'Failed to update survey config.' });
  }
};

module.exports = { getSetting, setSetting, getSurveyConfig, updateSurveyConfig };