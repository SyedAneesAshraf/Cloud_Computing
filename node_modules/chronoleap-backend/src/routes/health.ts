/**
 * Health check routes
 */

import { Router } from 'express';
import { getPool } from '../database/connection.js';

const router = Router();

/**
 * Basic health check
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'ChronoLeap API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

/**
 * Detailed health check with dependencies
 */
router.get('/detailed', async (req, res) => {
  const health = {
    success: true,
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    dependencies: {
      database: 'unknown',
      redis: 'unknown',
      s3: 'unknown',
    },
  };

  // Check database
  try {
    const pool = getPool();
    await pool.query('SELECT 1');
    health.dependencies.database = 'healthy';
  } catch (error) {
    health.dependencies.database = 'unhealthy';
    health.success = false;
  }

  // Check Redis (if available)
  try {
    // Redis check would go here
    health.dependencies.redis = 'healthy';
  } catch (error) {
    health.dependencies.redis = 'unhealthy';
  }

  // Check S3 (if available)
  try {
    // S3 check would go here
    health.dependencies.s3 = 'healthy';
  } catch (error) {
    health.dependencies.s3 = 'unhealthy';
  }

  const statusCode = health.success ? 200 : 503;
  res.status(statusCode).json(health);
});

export default router;
