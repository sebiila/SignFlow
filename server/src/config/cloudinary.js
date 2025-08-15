import { v2 as cloudinary } from 'cloudinary';
import config from './env.js';
import logger from './logger.js';

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
});

// Test the connection
cloudinary.api.ping()
  .then(() => {
    logger.info('Cloudinary connection successful');
  })
  .catch((error) => {
    logger.error('Cloudinary connection failed:', error);
  });

export default cloudinary;
