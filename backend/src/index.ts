/**
 * Main application entry point for ChronoLeap Backend
 * Sets up Express server with middleware, routes, and WebSocket support
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import 'express-async-errors';

import { logger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { authenticateToken } from './middleware/auth';

// Import routes
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import projectRoutes from './routes/projects';
import dataRoutes from './routes/data';
import versionRoutes from './routes/versions';
import collaborationRoutes from './routes/collaboration';
import healthRoutes from './routes/health';

// Import services
import { initializeDatabase } from './database/connection';
import { initializeRedis } from './config/redis';
import { initializeS3 } from './config/s3';
import { setupWebSocket } from './services/websocket';

// Load environment variables
dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

const PORT = process.env.PORT || 3001;

/**
 * Configure middleware
 */
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

app.use(compression());

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: {
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);
app.use(requestLogger);

/**
 * Routes
 */
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);

// Development mode: Skip authentication for testing
if (process.env.NODE_ENV === 'development') {
  logger.info('🔓 Development mode: API authentication disabled');
  app.use('/api/users', userRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/datasets', dataRoutes); // Dataset management
  app.use('/api/data', dataRoutes); // Legacy data routes 
  app.use('/api/versions', versionRoutes);
  app.use('/api/collaboration', collaborationRoutes);
} else {
  // Production mode: Require authentication
  app.use('/api/users', authenticateToken, userRoutes);
  app.use('/api/projects', authenticateToken, projectRoutes);
  app.use('/api/datasets', authenticateToken, dataRoutes); // Dataset management
  app.use('/api/data', authenticateToken, dataRoutes); // Legacy data routes
  app.use('/api/versions', authenticateToken, versionRoutes);
  app.use('/api/collaboration', authenticateToken, collaborationRoutes);
}

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
  });
});

// Error handling middleware
app.use(errorHandler);

/**
 * Initialize services and start server
 */
async function startServer() {
  try {
    logger.info('Starting ChronoLeap Backend Server...');

    // Skip database and external services in development mode for now
    if (process.env.NODE_ENV !== 'development') {
      // Initialize database
      await initializeDatabase();
      logger.info('Database connected successfully');

      // Initialize Redis
      await initializeRedis();
      logger.info('Redis connected successfully');

      // Initialize S3
      await initializeS3();
      logger.info('S3 configured successfully');
    } else {
      logger.info('Running in development mode - skipping external services');
    }

    // Setup WebSocket
    setupWebSocket(io);
    logger.info('WebSocket server initialized');

    // Start server
    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
      logger.info(`Frontend URL: ${process.env.FRONTEND_URL}`);
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

/**
 * Graceful shutdown
 */
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

startServer();

