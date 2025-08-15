import rateLimit from 'express-rate-limit';
import config from '../../config/env.js';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs for auth routes
  message: {
    ok: false,
    message: 'Too many authentication attempts, please try again later',
    code: 429,
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit each IP to 10 uploads per hour
  message: {
    ok: false,
    message: 'Too many upload attempts, please try again later',
    code: 429,
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: {
    ok: false,
    message: 'Too many requests, please try again later',
    code: 429,
  },
  standardHeaders: true,
  legacyHeaders: false,
});
