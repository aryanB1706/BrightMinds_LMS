const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  console.log(`\n--- [JWT DEBUG] Request Path: ${req.path} ---`);
  console.log('Authorization Header:', authHeader);

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('Result: 401 Unauthorized - Missing or malformed header');
    return res.status(401).json({ error: 'Access denied. No authentication token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'brightminds_super_secret_session_key_2026');
    console.log('Result: 200 Success - Decoded role:', decoded.role);
    req.user = decoded; // Attach user details (id, email, role, school_id) to request object
    next();
  } catch (error) {
    console.log('Result: 401 Unauthorized - Verification failed:', error.message);
    return res.status(401).json({ error: 'Invalid, malformed or expired token.' });
  }
};

module.exports = authMiddleware;
