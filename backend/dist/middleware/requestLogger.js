import { logger } from '../utils/logger';
export const requestLogger = (req, res, next) => {
    const start = Date.now();
    logger.info(`${req.method} ${req.url}`, {
        method: req.method,
        url: req.url,
        userAgent: req.get('User-Agent'),
        ip: req.ip,
    });
    const originalEnd = res.end;
    res.end = function (chunk, encoding, cb) {
        const duration = Date.now() - start;
        logger.info(`${req.method} ${req.url} - ${res.statusCode}`, {
            method: req.method,
            url: req.url,
            statusCode: res.statusCode,
            duration: `${duration}ms`,
            contentLength: res.get('Content-Length'),
        });
        return originalEnd.call(this, chunk, encoding, cb);
    };
    next();
};
//# sourceMappingURL=requestLogger.js.map