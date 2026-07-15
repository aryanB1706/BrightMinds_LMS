const express = require('express');
const router = express.Router();
const { login, changePassword, register } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Public Route: User Login
router.post('/login', login);

// Public Route: User Registration (mock API)
router.post('/register', register);

// Protected Route: Change Password (requires valid JWT token)
router.post('/change-password', authMiddleware, changePassword);

module.exports = router;
