const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');
const {
  getTeachers,
  createTeacher,
  updateTeacher,
  toggleTeacherStatus,
  deleteTeacher,
  getSchools,
  createSchool,
  updateSchool,
  deleteSchool,
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent
} = require('../controllers/adminController');

const {
  getActivities,
  getActivityStats,
  getRecentActivity
} = require('../controllers/activityController');

// All routes here require valid login and admin privileges
router.use(authMiddleware);
router.use(isAdmin);

// Activity / Audit logs (must be before param routes if any)
router.get('/activity', getActivities);
router.get('/activity/stats', getActivityStats);
router.get('/activity/recent', getRecentActivity);

// Teacher routes
router.get('/teachers', getTeachers);
router.post('/teachers', createTeacher);
router.put('/teachers/:id', updateTeacher);
router.patch('/teachers/:id/toggle-status', toggleTeacherStatus);
router.delete('/teachers/:id', deleteTeacher);

// School routes
router.get('/schools', getSchools);
router.post('/schools', createSchool);
router.put('/schools/:id', updateSchool);
router.delete('/schools/:id', deleteSchool);

// Student routes
router.get('/students', getStudents);
router.post('/students', createStudent);
router.put('/students/:id', updateStudent);
router.delete('/students/:id', deleteStudent);

module.exports = router;
