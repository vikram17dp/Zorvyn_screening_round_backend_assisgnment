// Mock authentication middleware
// In production, use JWT tokens or session management

const authenticate = (req, res, next) => {
  const userId = req.headers['x-user-id'];
  const userRole = req.headers['x-user-role'];

  if (!userId || !userRole) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please provide x-user-id and x-user-role headers.',
      code: 'AUTH_REQUIRED'
    });
  }

  // Validate role
  const validRoles = ['viewer', 'analyst', 'admin'];
  if (!validRoles.includes(userRole)) {
    return res.status(401).json({
      success: false,
      message: 'Invalid user role',
      code: 'INVALID_ROLE'
    });
  }

  req.user = {
    id: parseInt(userId),
    role: userRole
  };

  next();
};

// Role-based access control middleware
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
        code: 'AUTH_REQUIRED'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${allowedRoles.join(', ')}`,
        code: 'PERMISSION_DENIED',
        userRole: req.user.role
      });
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize
};
