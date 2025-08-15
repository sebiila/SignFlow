import express from 'express';
import asyncHandler from '../core/utils/asyncHandler.js';

const router = express.Router();

// Placeholder routes - will be implemented later
router.get('/', asyncHandler(async (req, res) => {
  res.json({ ok: true, message: 'List signatures - to be implemented' });
}));

export default router;
