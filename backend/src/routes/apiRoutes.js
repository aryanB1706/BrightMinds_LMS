const express = require('express');
const router = express.Router();

const { seedStudents } = require('../controllers/seedController');
const { getRosterByGrade, getAllStudents } = require('../controllers/studentController');
const { getRubricsData, saveDraft, submitFinal } = require('../controllers/rubricController');
const authMiddleware = require('../middleware/authMiddleware');

// Development-only seed route
router.post('/dev/seed-students', seedStudents);

// Student roster retrieval routes
router.get('/students/roster/:grade', getRosterByGrade);
router.get('/students', authMiddleware, getAllStudents);

// Rubric management routes
router.get('/rubrics/data', authMiddleware, getRubricsData);
router.post('/rubrics/save', authMiddleware, saveDraft);
router.post('/rubrics/submit', authMiddleware, submitFinal);

// Survey routes
const { submitSurvey } = require('../controllers/surveyController');
router.post('/surveys/submit', authMiddleware, submitSurvey);

// Temporary seed routes
const seedAdmin = require('../config/seedAdmin');
router.post('/seed/admin', async (req, res) => {
  try {
    await seedAdmin();
    res.json({ message: 'Admin user seeded successfully' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const seedUser = require('../config/seedUser');
router.post('/seed/teacher', async (req, res) => {
  try {
    await seedUser();
    res.json({ message: 'Teacher user seeded successfully' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
