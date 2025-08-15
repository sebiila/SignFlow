import mongoose from 'mongoose';
import config from './env.js';
import logger from './logger.js';

const connectDB = async () => {
  try {
    await mongoose.connect(config.mongodb.uri);
    logger.info('MongoDB connected');

    mongoose.connection.on('error', err => {
      logger.error('MongoDB connection error:', err);
    });
  } catch (error) {
    logger.error('Error connecting to MongoDB:', error);
    throw error;
  }
};

export default connectDB;
