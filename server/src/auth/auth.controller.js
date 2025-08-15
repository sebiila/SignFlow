import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import User from '../users/user.model.js';
import logger from '../config/logger.js';

const issueAccessToken = user => {
  const payload = {
    sub: user._id.toString(),
    email: user.email,
    role: user.role,
  };
  return jwt.sign(
    payload,
    process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'dev_secret',
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES || '15m',
    }
  );
};

const issueRefreshToken = user => {
  const payload = {
    sub: user._id.toString(),
    email: user.email,
    role: user.role,
    type: 'refresh',
  };
  return jwt.sign(
    payload,
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'dev_secret',
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES || '7d',
    }
  );
};

export const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      ok: false,
      message: 'Validation failed',
      errors: errors.array(),
      code: 400,
    });
  }
  try {
    const { name, email, password, role = 'SIGNER' } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res
        .status(409)
        .json({ ok: false, message: 'Email already in use', code: 409 });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, role });
    logger.info({ msg: 'User created', userId: user._id, email: user.email });
    return res.status(201).json({
      ok: true,
      message: 'User registered successfully',
      data: { id: user._id },
    });
  } catch (err) {
    logger.error({ msg: 'Register error', err });
    return res
      .status(500)
      .json({ ok: false, message: 'Internal server error', code: 500 });
  }
};

export const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      ok: false,
      message: 'Validation failed',
      errors: errors.array(),
      code: 400,
    });
  }
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(401)
        .json({ ok: false, message: 'Invalid credentials', code: 401 });
    }
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res
        .status(401)
        .json({ ok: false, message: 'Invalid credentials', code: 401 });
    }
    const accessToken = issueAccessToken(user);
    return res.status(200).json({
      ok: true,
      message: 'Login successful',
      data: {
        accessToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (err) {
    logger.error({ msg: 'Login error', err });
    return res
      .status(500)
      .json({ ok: false, message: 'Internal server error', code: 500 });
  }
};
