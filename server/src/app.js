import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import hpp from 'hpp';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import corsLib from 'cors';

import logger from './config/logger.js';
import { generalLimiter } from './core/security/rateLimit.js';
import errorHandler from './core/errors/errorHandler.js';

import authRoutes from './auth/auth.routes.js';
import documentRoutes from './documents/document.routes.js';
import userRoutes from './users/user.routes.js';
import swaggerSetup from './docs/swagger-ui.js';

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
  })
);

app.use(
  corsLib({
    origin: 'http://localhost:3000',
    credentials: true,
  })
);

app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(hpp());
app.use(pinoHttp({ logger }));

app.use('/api/v1', generalLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    version: process.env.npm_package_version || '1.0.0',
  });
});

// Setup Swagger documentation
swaggerSetup(app);

// Mount API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/documents', documentRoutes);
app.use('/api/v1/users', userRoutes);

// 404 after mounted routes
app.use('*', (req, res) => {
  res.status(404).json({ ok: false, message: 'Route not found', code: 404 });
});

app.use(errorHandler);

export default app;
