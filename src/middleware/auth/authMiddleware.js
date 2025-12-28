const jwt = require('jsonwebtoken');
const { createErrorResponse } = require('../../messages/errorMessages');

const authMiddleware = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return createErrorResponse(res, 'AUTH.TOKEN_NOT_PROVIDED', 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return createErrorResponse(res, 'AUTH.INVALID_TOKEN', 401, { 
        originalError: error.message 
      });
    } else if (error.name === 'TokenExpiredError') {
      return createErrorResponse(res, 'AUTH.INVALID_TOKEN', 401, { 
        originalError: 'Token expired' 
      });
    }
    return createErrorResponse(res, 'AUTH.INVALID_TOKEN', 401, { 
      originalError: error.message 
    });
  }
};

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return createErrorResponse(res, 'AUTH.UNAUTHENTICATED', 401);
    }

    if (!roles.includes(req.user.role)) {
      return createErrorResponse(res, 'AUTH.INSUFFICIENT_PERMISSIONS', 403, {
        requiredRoles: roles,
        userRole: req.user.role
      });
    }

    next();
  };
};

module.exports = { authMiddleware, requireRole };
