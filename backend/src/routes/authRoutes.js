const express = require('express');
const router = express.Router();
const {
  login, changePassword, register, forgotPassword, resetPassword, verifyResetToken
} = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Public Route: User Login
router.post('/login', login);

// Public Route: User Registration (creates teacher account + password-creation link)
router.post('/register', register);

// Public Route: Forgot Password
router.post('/forgot-password', forgotPassword);

// Public Route: Verify a reset/password-creation token
router.get('/verify-reset-token', verifyResetToken);

// Public Route: Reset / create password with a token
router.post('/reset-password', resetPassword);

// Protected Route: Change Password (requires valid JWT token)
router.post('/change-password', authMiddleware, changePassword);

module.exports = router;
