/**
 * Centralized logging utility using Winston
 */

import winston from 'winston';

const logLevel = process.env.LOG_LEVEL || 'info';
const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * Custom log format
 */
const logFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.prettyPrint()
);

/**
 * Console format for development
 */
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({
    format: 'HH:mm:ss'
  }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta, null, 2)}`;
    }
    return msg;
  })
);

/**
 * Configure Winston logger
 */
export const logger = winston.createLogger({
  level: logLevel,
  format: logFormat,
  defaultMeta: { service: 'chronoleap-backend' },
  transports: [
    // Write all logs to file
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: 'logs/combined.log',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
});

/**
 * Add console transport for development
 */
if (isDevelopment) {
  logger.add(new winston.transports.Console({
    format: consoleFormat
  }));
}

/**
 * Add console transport for production (with JSON format)
 */
if (!isDevelopment) {
  logger.add(new winston.transports.Console({
    format: winston.format.json()
  }));
}

/**
 * Log HTTP requests in development
 */
export const logRequest = (req: any, res: any, next: any) => {
  if (isDevelopment) {
    logger.info(`${req.method} ${req.url}`, {
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    });
  }
  next();
};

/**
 * Log database queries in development
 */
export const logQuery = (query: string, params?: any[]) => {
  if (isDevelopment && logLevel === 'debug') {
    logger.debug('Database Query', {
      query,
      params,
    });
  }
};

export default logger;
