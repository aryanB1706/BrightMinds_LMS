const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Mock email function for account unlock instructions
const sendUnlockEmailMock = (email, username) => {
  console.log(`\n======================================================`);
  console.log(`[SMTP MOCK EMAIL] sending unlock instructions...`);
  console.log(`To: ${email}`);
  console.log(`Subject: BRIGHTMINDS LMS Account Security Lockout`);
  console.log(`Body: Hello ${username}, your account has been locked due to 5 consecutive failed login attempts.`);
  console.log(`Please click the link below or wait 15 minutes to unlock your account.`);
  console.log(`======================================================\n`);
};

/**
 * Handle Login endpoint
 */
const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username (firstname.surname) and password are required.' });
  }

  try {
    // 1. Retrieve the user by concatenating first_name and last_name in lowercase format (firstname.surname)
    const userQuery = `
      SELECT * FROM users 
      WHERE LOWER(CONCAT(first_name, '.', last_name)) = LOWER($1) 
      LIMIT 1;
    `;
    const result = await db.query(userQuery, [username.trim()]);
    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    // 2. Check if the account is currently locked
    if (user.account_locked_until) {
      const lockTime = new Date(user.account_locked_until);
      const currentTime = new Date();

      if (lockTime > currentTime) {
        const remainingMinutes = Math.ceil((lockTime - currentTime) / (1000 * 60));
        return res.status(403).json({ 
          error: `This account is temporarily locked due to security policy. Please try again in ${remainingMinutes} minutes.` 
        });
      }
    }

    // 3. Verify password hash using bcrypt
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      // 4. Failed login attempt logic
      const failedAttempts = (user.failed_login_attempts || 0) + 1;
      
      if (failedAttempts >= 5) {
        // Lock account for 15 minutes
        const lockDuration = "15 minutes";
        const lockQuery = `
          UPDATE users 
          SET failed_login_attempts = $1, account_locked_until = NOW() + INTERVAL '15 minutes'
          WHERE id = $2;
        `;
        await db.query(lockQuery, [failedAttempts, user.id]);
        
        // Trigger SMTP mock logs
        sendUnlockEmailMock(user.email, username);

        return res.status(403).json({ 
          error: 'Account locked due to 5 failed login attempts. An unlock link has been emailed to you.' 
        });
      } else {
        // Increment attempts count
        const updateAttemptsQuery = `
          UPDATE users 
          SET failed_login_attempts = $1 
          WHERE id = $2;
        `;
        await db.query(updateAttemptsQuery, [failedAttempts, user.id]);

        return res.status(401).json({ 
          error: 'Invalid username or password.',
          attemptsRemaining: 5 - failedAttempts
        });
      }
    }

    // 5. Success Logic - Reset lockout indicators
    const resetLockoutQuery = `
      UPDATE users 
      SET failed_login_attempts = 0, account_locked_until = NULL 
      WHERE id = $1;
    `;
    await db.query(resetLockoutQuery, [user.id]);

    // Check if it is a first-time login (forced password change)
    const isFirstTimeLogin = user.must_change_password;

    // Update last_login to current timestamp
    await db.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

    // 6. Generate JWT (Expires in 8 hours)
    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      school_id: user.school_id,
      firstName: user.first_name,
      lastName: user.last_name
    };

    const token = jwt.sign(
      tokenPayload, 
      process.env.JWT_SECRET || 'brightminds_super_secret_session_key_2026',
      { expiresIn: '8h' }
    );

    return res.status(200).json({
      message: 'Login successful',
      token,
      requirePasswordChange: isFirstTimeLogin,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.first_name,
        lastName: user.last_name
      }
    });

  } catch (error) {
    console.error('Error during login operation:', error.message);
    return res.status(500).json({ error: 'Internal server error during login.' });
  }
};

/**
 * Handle password changes securely
 */
const changePassword = async (req, res) => {
  const { newPassword } = req.body;
  const userId = req.user.id;

  if (!newPassword) {
    return res.status(400).json({ error: 'New password is required.' });
  }

  // Regex requirements:
  // - Minimum 8 characters
  // - At least one uppercase letter (A-Z)
  // - At least one digit (0-9)
  // - At least one special character from: !@#$%^&*(){}[].
  const passwordRegex = /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*(){}[\]\.]).{8,}$/;

  if (!passwordRegex.test(newPassword)) {
    return res.status(400).json({ 
      error: 'Password does not meet the complexity requirements. It must be at least 8 characters long and contain at least one uppercase letter, one number, and one special character (!@#$%^&*(){}[].).' 
    });
  }

  try {
    // Hash password with bcrypt cost factor of 12
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(newPassword, saltRounds);

    // Update database, clear must_change_password flag
    const updatePasswordQuery = `
      UPDATE users 
      SET password_hash = $1, must_change_password = FALSE 
      WHERE id = $2;
    `;
    await db.query(updatePasswordQuery, [passwordHash, userId]);

    return res.status(200).json({ message: 'Password changed successfully.' });

  } catch (error) {
    console.error('Error during password modification:', error.message);
    return res.status(500).json({ error: 'Internal server error during password reset.' });
  }
};

/**
 * Handle user registration (mock API)
 */
const register = async (req, res) => {
  const { fullName, phoneNumber, emailID, nameOfSchool, designation, yearsOfExperience } = req.body;

  if (
    !fullName ||
    !phoneNumber ||
    !emailID ||
    !nameOfSchool ||
    !designation ||
    yearsOfExperience === undefined ||
    yearsOfExperience === null ||
    yearsOfExperience === ''
  ) {
    return res.status(400).json({ error: 'All 6 registration fields are required.' });
  }

  // Mock Action: Log the captured teacher registration payload to the server console
  console.log(`\n======================================================`);
  console.log(`[MOCK EMAIL DISPATCH]: Generating password link for ${emailID}`);
  console.log(`Teacher Registration Payload:`);
  console.log(`- Full Name: ${fullName}`);
  console.log(`- Phone Number: ${phoneNumber}`);
  console.log(`- Email ID: ${emailID}`);
  console.log(`- School Name: ${nameOfSchool}`);
  console.log(`- Designation: ${designation}`);
  console.log(`- Years of Experience: ${yearsOfExperience}`);
  console.log(`======================================================\n`);

  return res.status(200).json({ success: true, message: "Registration logged successfully" });
};

module.exports = {
  login,
  changePassword,
  register
};
