import app from './app.js';
import connectDB from './config/db.js';
import logger from './config/logger.js';
import config from './config/env.js';

const startServer = async () => {
  try {
    await connectDB();
    const server = app.listen(config.server.port, () => {
      logger.info('🚀 Server started successfully');
      logger.info(`🌐 Server running on port ${config.server.port}`);
      logger.info(`🌍 Environment: ${config.server.nodeEnv}`);
      logger.info(
        `🏥 Health Check: http://localhost:${config.server.port}/health`
      );
      logger.info(
        `📚 API Documentation: http://localhost:${config.server.port}/api/v1/docs`
      );
      logger.info(
        `📁 API Base URL: http://localhost:${config.server.port}/api/v1`
      );
      logger.info('✅ Ready to handle requests');
    });

    const shutdown = signal => {
      logger.info(`🛑 Received ${signal}. Shutting down gracefully...`);
      server.close(() => {
        logger.info('👋 Server shutdown complete');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    logger.error('💥 Failed to start server', error);
    process.exit(1);
  }
};

startServer();
