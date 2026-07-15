const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: '403 Forbidden: Restricted Administrative Scope' });
  }
  next();
};

module.exports = { isAdmin };
