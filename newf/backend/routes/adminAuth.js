// backend/middleware/adminAuth.js

/**
 * Admin-only access middleware
 * Ensures the user is authenticated and has the "admin" role
 */
const adminAuth = (req, res, next) => {
  // Check if user is authenticated (populate req.user in protect middleware)
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  // Check if the user role is admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied: Admins only' });
  }

  next();
};

module.exports = adminAuth;