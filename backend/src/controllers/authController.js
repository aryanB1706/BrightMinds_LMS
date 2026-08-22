const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../config/db');
const { logActivity } = require('../services/activityService');

const RESET_TOKEN_TTL_HOURS = 24;
const FALLBACK_SECRET = 'brightminds_super_secret_session_key_2026';

// Local-dev email pattern: logs a real link so flows can be tested end-to-end
// without a (paid) SMTP provider. Replace with a real email service in production.
const sendLocalEmail = (to, subject, body, link = null) => {
  console.log(`\n======================================================`);
  console.log(`[LOCAL EMAIL - mock dispatch] To: ${to}`);
  console.log(`Subject: ${subject}`);
  console.log(body.split('\n').map((l) => `   ${l}`).join('\n'));
  if (link) console.log(`   >>> ${link}`);
  console.log(`======================================================\n`);
};

const generateClientLink = (rawToken) => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const authBlob = Buffer.from(rawToken).toString('base64');
  return `${frontendUrl}/?resetToken=${authBlob}`;
};

const parseAuthLink = (authBlob) => {
  try {
    return Buffer.from(authBlob, 'base64').toString('utf8');
  } catch {
    return null;
  }
};

const createResetToken = async (userId) => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_HOURS * 60 * 60 * 1000);

  await db.query(
    `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)`,
    [userId, tokenHash, expiresAt]
  );
  // Keep only the 5 most recent tokens per user
  await db.query(
    `DELETE FROM password_reset_tokens WHERE user_id = $1 AND id NOT IN (
       SELECT id FROM password_reset_tokens WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5
     )`,
    [userId]
  );
  return rawToken;
};

const scheduleCleanup = () => {
  // Delete tokens older than 24h whenever a token is created — cheap safety net
  return db.query(`DELETE FROM password_reset_tokens WHERE expires_at < NOW()`);
};

const resolveToken = async (rawToken) => {
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const result = await db.query(
    `SELECT t.user_id, t.expires_at, t.id AS token_id, u.email, u.first_name
     FROM password_reset_tokens t
     JOIN users u ON u.id = t.user_id
     WHERE t.token_hash = $1 AND t.used_at IS NULL
     ORDER BY t.created_at DESC
     LIMIT 1`,
    [tokenHash]
  );
  const row = result.rows[0];
  if (!row) return { error: 'Invalid or already-used link.' };
  if (new Date(row.expires_at) < new Date()) {
    return { error: 'This link has expired. Please request a new one.' };
  }
  return { row };
};

const issueToken = (user) => {
  const tokenPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
    school_id: user.school_id,
    assigned_grade: user.assigned_grade,
    firstName: user.first_name,
    lastName: user.last_name
  };
  const expiresIn = process.env.JWT_EXPIRES_IN || '8h';
  return jwt.sign(tokenPayload, process.env.JWT_SECRET || FALLBACK_SECRET, { expiresIn });
};

const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*(){}[\]\.]).{8,}$/;

/**
 * Handle Login endpoint
 */
const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username (firstname.surname) and password are required.' });
  }

  try {
    const userQuery = `
      SELECT u.*, s.school_name
      FROM users u
      LEFT JOIN schools s ON u.school_id = s.id
      WHERE LOWER(CONCAT(u.first_name, '.', u.last_name)) = LOWER($1)
      LIMIT 1;
    `;
    const result = await db.query(userQuery, [username.trim()]);
    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: 'This account has been deactivated. Please contact the administrator.' });
    }

    if (user.account_locked_until) {
      const lockTime = new Date(user.account_locked_until);
      if (lockTime > new Date()) {
        const remainingMinutes = Math.ceil((lockTime - new Date()) / (1000 * 60));
        return res.status(403).json({
          error: `This account is temporarily locked due to security policy. Please try again in ${remainingMinutes} minutes.`
        });
      }
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      const failedAttempts = (user.failed_login_attempts || 0) + 1;

      if (failedAttempts >= 5) {
        await db.query(
          `UPDATE users SET failed_login_attempts = $1, account_locked_until = NOW() + INTERVAL '15 minutes' WHERE id = $2`,
          [failedAttempts, user.id]
        );
        sendLocalEmail(
          user.email,
          'Account Security Lockout',
          `Hello ${user.first_name}, your account has been locked due to 5 consecutive failed login attempts.\nIt will be unlocked automatically in 15 minutes.`
        );
        return res.status(403).json({ error: 'Account locked due to 5 failed login attempts.' });
      }

      await db.query(
        `UPDATE users SET failed_login_attempts = $1 WHERE id = $2`,
        [failedAttempts, user.id]
      );
      return res.status(401).json({ error: 'Invalid username or password.', attemptsRemaining: 5 - failedAttempts });
    }

    await db.query(
      `UPDATE users SET failed_login_attempts = 0, account_locked_until = NULL WHERE id = $1`,
      [user.id]
    );

    const isFirstTimeLogin = user.must_change_password;
    await db.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

    const token = issueToken(user);

    // Fire-and-forget activity log for successful login (no need to await blocking)
    logActivity({
      actorId: user.id,
      actorName: `${user.first_name} ${user.last_name}`,
      actorRole: user.role,
      action: 'login',
      entityType: 'auth',
      entityId: user.id,
      entityName: `${user.first_name} ${user.last_name}`,
      description: `${user.first_name} ${user.last_name} (${user.role}) logged in`,
      metadata: { email: user.email },
    });

    return res.status(200).json({
      message: 'Login successful',
      token,
      requirePasswordChange: isFirstTimeLogin,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.first_name,
        lastName: user.last_name,
        schoolId: user.school_id,
        schoolName: user.school_name,
        assignedGrade: user.assigned_grade,
        assigned_grade: user.assigned_grade,
        designation: user.designation,
        phoneNumber: user.phone
      }
    });
  } catch (error) {
    console.error('Error during login operation:', error.message);
    return res.status(500).json({ error: 'Internal server error during login.' });
  }
};

/**
 * Handle password changes securely (logged-in)
 */
const changePassword = async (req, res) => {
  const { newPassword } = req.body;
  const userId = req.user.id;

  if (!newPassword) return res.status(400).json({ error: 'New password is required.' });
  if (!PASSWORD_REGEX.test(newPassword)) {
    return res.status(400).json({
      error: 'Password must be at least 8 characters and contain one uppercase letter, one number, and one special character (!@#$%^&*(){}[].).'
    });
  }

  try {
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await db.query(
      `UPDATE users SET password_hash = $1, must_change_password = FALSE WHERE id = $2`,
      [passwordHash, userId]
    );

    const user = await db.query(
      `SELECT u.*, s.school_name FROM users u LEFT JOIN schools s ON u.school_id = s.id WHERE u.id = $1`,
      [userId]
    );
    const freshUser = user.rows[0];
    const token = freshUser ? issueToken(freshUser) : null;

    if (freshUser) {
      logActivity({
        actorId: freshUser.id,
        actorName: `${freshUser.first_name} ${freshUser.last_name}`,
        actorRole: freshUser.role,
        action: 'updated',
        entityType: 'auth',
        entityId: freshUser.id,
        entityName: `${freshUser.first_name} ${freshUser.last_name}`,
        description: `${freshUser.first_name} ${freshUser.last_name} changed their password`,
        metadata: {},
      });
    }

    return res.status(200).json({ message: 'Password changed successfully.', token });
  } catch (error) {
    console.error('Error during password modification:', error.message);
    return res.status(500).json({ error: 'Internal server error during password change.' });
  }
};

/**
 * Handle user registration — creates a real teacher account + sends password-creation link
 */
const register = async (req, res) => {
  const { fullName, phoneNumber, emailID, nameOfSchool, designation, yearsOfExperience } = req.body;

  if (
    !fullName || !phoneNumber || !emailID || !nameOfSchool || !designation ||
    yearsOfExperience === undefined || yearsOfExperience === null || yearsOfExperience === ''
  ) {
    return res.status(400).json({ error: 'All 6 registration fields are required.' });
  }

  const parts = fullName.trim().split(/\s+/);
  const first_name = parts[0] || 'Unknown';
  const last_name = parts.slice(1).join(' ') || first_name;

  try {
    const existing = await db.query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [emailID]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists. Please log in or use Forgot Password.' });
    }

    let schoolId = null;
    const schoolResult = await db.query('SELECT id FROM schools WHERE LOWER(school_name) = LOWER($1) LIMIT 1', [nameOfSchool.trim()]);
    if (schoolResult.rows.length > 0) {
      schoolId = schoolResult.rows[0].id;
    } else {
      const newSchool = await db.query(
        'INSERT INTO schools (school_name, country, state, district) VALUES ($1, NULL, NULL, NULL) RETURNING id',
        [nameOfSchool.trim()]
      );
      schoolId = newSchool.rows[0].id;
    }

    const tempPassword = crypto.randomBytes(12).toString('hex');
    const passwordHash = await bcrypt.hash(tempPassword, 12);

    const userResult = await db.query(
      `INSERT INTO users
        (first_name, last_name, email, phone, school_id, designation, years_experience, role, password_hash, must_change_password)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'teacher', $8, TRUE)
       RETURNING id, first_name, last_name, email`,
      [first_name, last_name, emailID, phoneNumber, schoolId, designation, parseInt(yearsOfExperience, 10) || 0, passwordHash]
    );
    const user = userResult.rows[0];

    const rawToken = await createResetToken(user.id);
    await scheduleCleanup();
    const link = generateClientLink(rawToken);
    sendLocalEmail(
      user.email,
      'Create your BRIGHTMINDS password',
      `Hello ${user.first_name},\n\nAn account has been created for you on BrightMinds LMS.\nClick the link below to set your own password, then log in with:\nusername: ${user.first_name.toLowerCase()}.${user.last_name.toLowerCase()}\nNote: the link is valid for 24 hours.`,
      link
    );

    logActivity({
      actorId: user.id,
      actorName: `${user.first_name} ${user.last_name}`,
      actorRole: 'teacher',
      action: 'registered',
      entityType: 'teacher',
      entityId: user.id,
      entityName: `${user.first_name} ${user.last_name}`,
      description: `New teacher "${user.first_name} ${user.last_name}" registered via public form`,
      metadata: { email: user.email, schoolId, designation },
    });

    // Dev-only convenience: expose the working link so local testing works without an email client
    return res.status(201).json({
      success: true,
      message: 'A link has been sent to your email ID with your Login and Password.',
      username: `${user.first_name}.${user.last_name}`,
      devResetLink: process.env.NODE_ENV !== 'production' ? link : undefined
    });
  } catch (error) {
    console.error('Error during registration:', error.message);
    return res.status(500).json({ error: 'Internal server error during registration.' });
  }
};

/**
 * Forgot password — request a reset link valid for 24 hours
 */
const forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required.' });

  const result = await db.query('SELECT id, first_name, email FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1', [email]);
  const user = result.rows[0];

  // Always respond the same way regardless of whether the user exists (anti-enumeration)
  if (user) {
    const rawToken = await createResetToken(user.id);
    await scheduleCleanup();
    const link = generateClientLink(rawToken);
    sendLocalEmail(
      user.email,
      'BrightMinds password reset',
      `Hello ${user.first_name},\n\nWe received a request to reset your password.\nClick the link below to choose a new one.\nThe link is valid for 24 hours.`,
      link
    );
  }

  return res.status(200).json({ message: 'If an account exists for this email, a reset link has been sent.' });
};

/**
 * Reset / create a password using a token
 */
const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) return res.status(400).json({ error: 'Token and new password are required.' });
  if (!PASSWORD_REGEX.test(newPassword)) {
    return res.status(400).json({
      error: 'Password must be at least 8 characters and contain one uppercase letter, one number, and one special character (!@#$%^&*(){}[].).'
    });
  }

  const rawToken = parseAuthLink(token);
  if (!rawToken) return res.status(400).json({ error: 'Invalid link.' });

  const { row, error } = await resolveToken(rawToken);
  if (error) return res.status(400).json({ error });
  if (!row) return res.status(400).json({ error: 'Invalid or already-used link.' });

  try {
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await db.query(
      `UPDATE users SET password_hash = $1, must_change_password = FALSE, failed_login_attempts = 0, account_locked_until = NULL WHERE id = $2`,
      [passwordHash, row.user_id]
    );
    await db.query(`UPDATE password_reset_tokens SET used_at = NOW() WHERE id = $1`, [row.token_id]);

    // log password reset completion
    const uInfo = await db.query('SELECT first_name, last_name, role FROM users WHERE id = $1', [row.user_id]);
    if (uInfo.rows[0]) {
      logActivity({
        actorId: row.user_id,
        actorName: `${uInfo.rows[0].first_name} ${uInfo.rows[0].last_name}`,
        actorRole: uInfo.rows[0].role,
        action: 'updated',
        entityType: 'auth',
        entityId: row.user_id,
        entityName: `${uInfo.rows[0].first_name} ${uInfo.rows[0].last_name}`,
        description: `${uInfo.rows[0].first_name} ${uInfo.rows[0].last_name} reset their password via email link`,
        metadata: {},
      });
    }

    return res.status(200).json({ success: true, message: 'Password has been updated successfully. You can now log in.' });
  } catch (err) {
    console.error('Error during password reset:', err.message);
    return res.status(500).json({ error: 'Internal server error during password reset.' });
  }
};

/**
 * Validate a reset link (used before rendering the password form)
 */
const verifyResetToken = async (req, res) => {
  const { token } = req.query;
  if (!token) return res.status(400).json({ error: 'Token is required.' });

  const rawToken = parseAuthLink(token);
  if (!rawToken) return res.status(400).json({ error: 'Invalid link.' });

  const { row, error } = await resolveToken(rawToken);
  if (error) return res.status(400).json({ error });
  if (!row) return res.status(400).json({ error: 'Invalid or already-used link.' });

  return res.status(200).json({ success: true, email: row.email, token });
};

module.exports = {
  login,
  changePassword,
  register,
  forgotPassword,
  resetPassword,
  verifyResetToken
};