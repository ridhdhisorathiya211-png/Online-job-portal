// backend/middleware/roleMiddleware.js

/**
 * Role-based access middleware
 * @param {Array} allowedRoles - Array of roles allowed to access the route
 * Usage: app.use('/route', protect, roleMiddleware(['recruiter', 'admin']))
 */
const roleMiddleware = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied: insufficient role' });
    }

    next();
  };
};

module.exports = roleMiddleware;