const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const { seedStudents } = require('../controllers/seedController');
const { getRosterByGrade, getAllStudents } = require('../controllers/studentController');
const {
  saveDraft, submitFinal, getAssessment,
  getStudentSessions, getDraftSession, deleteDraft,
  getPreviousSessionScores, generatePdf,
  updateObservations, finaliseReport
} = require('../controllers/rubricController');

const {
  getClasses, getGrades, getSections, createClass, deleteClass
} = require('../controllers/classController');

const {
  getResources, createResource, updateResource, deleteResource
} = require('../controllers/resourceController');

const {
  getContent, createContent, updateContent, deleteContent, getContentFile
} = require('../controllers/contentController');

const { getLinks, createLink, updateLink, deleteLink } = require('../controllers/linksController');
const { submitQuery, getQueries, updateQueryStatus } = require('../controllers/queriesController');
const { getContacts, createContact, updateContact, deleteContact } = require('../controllers/contactsController');
const { getSurveyConfig, updateSurveyConfig } = require('../controllers/settingsController');
const { getStats } = require('../controllers/dashboardController');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Development-only seed route
router.post('/dev/seed-students', seedStudents);

// Student routes
router.get('/students/roster/:grade', authMiddleware, getRosterByGrade);
router.get('/students', authMiddleware, getAllStudents);

// Class routes
router.get('/classes', authMiddleware, getClasses);
router.get('/classes/grades', authMiddleware, getGrades);
router.get('/classes/sections', authMiddleware, getSections);
router.post('/classes', authMiddleware, createClass);
router.delete('/classes/:id', authMiddleware, deleteClass);

// Resource routes (Role Plays, Games, Simulations, Quizzes)
router.get('/resources', authMiddleware, getResources);
router.post('/resources', authMiddleware, createResource);
router.put('/resources/:id', authMiddleware, updateResource);
router.delete('/resources/:id', authMiddleware, deleteResource);

// Content library routes (grade-wise workbooks)
router.get('/content', authMiddleware, getContent);
router.post('/content', authMiddleware, roleMiddleware.isAdmin, createContent);
router.put('/content/:id', authMiddleware, roleMiddleware.isAdmin, updateContent);
router.delete('/content/:id', authMiddleware, roleMiddleware.isAdmin, deleteContent);

// Public file serving — requires a valid token (query param for <object>/<iframe> embeds)
router.get('/public/file/:fileName', (req, res, next) => {
  const token = req.query.token || (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token provided.' });
  try {
    jwt.verify(token, process.env.JWT_SECRET || 'brightminds_super_secret_session_key_2026');
    req.user = req.user || {};
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}, getContentFile);

// Important links routes
router.get('/links', authMiddleware, getLinks);
router.post('/links', authMiddleware, roleMiddleware.isAdmin, createLink);
router.put('/links/:id', authMiddleware, roleMiddleware.isAdmin, updateLink);
router.delete('/links/:id', authMiddleware, roleMiddleware.isAdmin, deleteLink);

// Reach Out (queries)
router.post('/queries', authMiddleware, submitQuery);
router.get('/queries', authMiddleware, roleMiddleware.isAdmin, getQueries);
router.patch('/queries/:id/status', authMiddleware, roleMiddleware.isAdmin, updateQueryStatus);

// Reach Out contacts
router.get('/contacts', authMiddleware, getContacts);
router.post('/contacts', authMiddleware, roleMiddleware.isAdmin, createContact);
router.put('/contacts/:id', authMiddleware, roleMiddleware.isAdmin, updateContact);
router.delete('/contacts/:id', authMiddleware, roleMiddleware.isAdmin, deleteContact);

// Survey config
router.get('/settings/survey', authMiddleware, getSurveyConfig);
router.put('/settings/survey', authMiddleware, roleMiddleware.isAdmin, updateSurveyConfig);

// Assessment Engine routes (new 35-indicator system)
// Static/action routes must come BEFORE param routes to avoid Express matching conflicts
router.get('/assessment/previous-scores', authMiddleware, getPreviousSessionScores);
router.get('/assessment/draft/find', authMiddleware, getDraftSession);
router.post('/assessment/save', authMiddleware, saveDraft);
router.post('/assessment/submit', authMiddleware, submitFinal);
router.get('/assessment/sessions/:studentId', authMiddleware, getStudentSessions);
router.get('/assessment/:sessionId/pdf', authMiddleware, generatePdf);
router.put('/assessment/:sessionId/observations', authMiddleware, updateObservations);
router.patch('/assessment/:sessionId/finalise', authMiddleware, finaliseReport);
router.get('/assessment/:sessionId', authMiddleware, getAssessment);
router.delete('/assessment/draft/:sessionId', authMiddleware, deleteDraft);

// Survey routes
const { submitSurvey } = require('../controllers/surveyController');
router.post('/surveys/submit', authMiddleware, submitSurvey);

// Dashboard stats (real KPIs)
router.get('/dashboard/stats', authMiddleware, getStats);

// Seed routes (leave for admin dev convenience; deprecated — created or keep guarded)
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
