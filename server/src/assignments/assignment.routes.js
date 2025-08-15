import express from 'express';
import asyncHandler from '../core/utils/asyncHandler.js';

const router = express.Router();

// Placeholder routes - will be implemented later
router.get(
  '/my',
  asyncHandler(async (req, res) => {
    res.json({ ok: true, message: 'Get my assignments - to be implemented' });
  })
);

router.post(
  '/:id/submit',
  asyncHandler(async (req, res) => {
    res.json({ ok: true, message: 'Submit assignment - to be implemented' });
  })
);

export default router;
