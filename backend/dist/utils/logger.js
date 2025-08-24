import winston from 'winston';
const logLevel = process.env.LOG_LEVEL || 'info';
const isDevelopment = process.env.NODE_ENV === 'development';
const logFormat = winston.format.combine(winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
}), winston.format.errors({ stack: true }), winston.format.json(), winston.format.prettyPrint());
const consoleFormat = winston.format.combine(winston.format.colorize(), winston.format.timestamp({
    format: 'HH:mm:ss'
}), winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
        msg += ` ${JSON.stringify(meta, null, 2)}`;
    }
    return msg;
}));
export const logger = winston.createLogger({
    level: logLevel,
    format: logFormat,
    defaultMeta: { service: 'chronoleap-backend' },
    transports: [
        new winston.transports.File({
            filename: 'logs/error.log',
            level: 'error',
            maxsize: 5242880,
            maxFiles: 5,
        }),
        new winston.transports.File({
            filename: 'logs/combined.log',
            maxsize: 5242880,
            maxFiles: 5,
        }),
    ],
});
if (isDevelopment) {
    logger.add(new winston.transports.Console({
        format: consoleFormat
    }));
}
if (!isDevelopment) {
    logger.add(new winston.transports.Console({
        format: winston.format.json()
    }));
}
export const logRequest = (req, res, next) => {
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
export const logQuery = (query, params) => {
    if (isDevelopment && logLevel === 'debug') {
        logger.debug('Database Query', {
            query,
            params,
        });
    }
};
export default logger;
//# sourceMappingURL=logger.js.map