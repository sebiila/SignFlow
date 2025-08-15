import logger from '../../config/logger.js';

const requireRole = allowedRoles => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          ok: false,
          message: 'Authentication required',
          code: 401,
        });
      }

      // Convert single role to array for consistency
      const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

      if (!roles.includes(req.user.role)) {
        logger.warn({
          msg: 'Access denied - Insufficient permissions',
          userId: req.user._id,
          userRole: req.user.role,
          requiredRoles: roles,
          path: req.path,
          method: req.method,
        });

        return res.status(403).json({
          ok: false,
          message: 'Insufficient permissions',
          code: 403,
        });
      }

      next();
    } catch (error) {
      logger.error({ msg: 'Role check error', error: error.message });
      return res.status(500).json({
        ok: false,
        message: 'Internal server error',
        code: 500,
      });
    }
  };
};

// Convenience middleware for specific roles
export const requireUploader = requireRole('UPLOADER');
export const requireSigner = requireRole('SIGNER');
export const requireAnyRole = requireRole(['UPLOADER', 'SIGNER']);

export default requireRole;
