import { verifyAccessToken, getTokenFromHeader } from '../jwt.js';
import User from '../../users/user.model.js';
import logger from '../../config/logger.js';

const requireAuth = async (req, res, next) => {
  try {
    const token = getTokenFromHeader(req);

    if (!token) {
      logger.warn({ msg: 'Access denied - No token provided', ip: req.ip });
      return res.status(401).json({
        ok: false,
        message: 'Access token required',
        code: 401,
      });
    }

    const decoded = verifyAccessToken(token);

    // Check if user still exists
    const user = await User.findById(decoded.sub).select('-passwordHash');

    if (!user) {
      logger.warn({
        msg: 'Access denied - User not found',
        userId: decoded.sub,
      });
      return res.status(401).json({
        ok: false,
        message: 'User not found',
        code: 401,
      });
    }

    // Attach user to request
    req.user = user;
    req.userId = user._id;
    req.userEmail = user.email;
    req.userRole = user.role;

    next();
  } catch (error) {
    logger.warn({ msg: 'Access denied - Invalid token', error: error.message });
    return res.status(401).json({
      ok: false,
      message: 'Invalid token',
      code: 401,
    });
  }
};

export default requireAuth;
