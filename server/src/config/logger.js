import pino from 'pino';
import config from './env.js';

const logger = pino({
  level: config.logging.level,
  base: undefined,
});

export default logger;
