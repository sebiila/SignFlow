import logger from '../config/logger.js';

export const getProfile = async (req, res) => {
  try {
    // req.user is set by requireAuth middleware
    const userProfile = {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt,
      updatedAt: req.user.updatedAt,
    };

    logger.info({
      msg: 'User profile retrieved successfully',
      userId: req.user._id,
      userEmail: req.user.email,
    });

    res.json({
      user: userProfile,
    });
  } catch (error) {
    logger.error({
      msg: 'Failed to get user profile',
      error: error.message,
      userId: req.user?.id,
      userEmail: req.user?.email,
    });
    return res.status(500).json({
      ok: false,
      message: 'Failed to get user profile',
      code: 500,
    });
  }
};
