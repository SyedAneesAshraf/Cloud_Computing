import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../types/index';
import { logger } from '../utils/logger';
export const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];
        if (!token) {
            throw new UnauthorizedError('Access token required');
        }
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            logger.error('JWT_SECRET environment variable not set');
            throw new Error('Server configuration error');
        }
        const decoded = jwt.verify(token, jwtSecret);
        req.user = {
            userId: decoded.userId,
            email: decoded.email,
            role: decoded.role,
        };
        next();
    }
    catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            throw new UnauthorizedError('Invalid access token');
        }
        if (error instanceof jwt.TokenExpiredError) {
            throw new UnauthorizedError('Access token expired');
        }
        throw error;
    }
};
export const requireRole = (requiredRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            throw new UnauthorizedError('Authentication required');
        }
        const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
        if (!roles.includes(req.user.role)) {
            throw new UnauthorizedError('Insufficient permissions');
        }
        next();
    };
};
export const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];
        if (token) {
            const jwtSecret = process.env.JWT_SECRET;
            if (jwtSecret) {
                const decoded = jwt.verify(token, jwtSecret);
                req.user = {
                    userId: decoded.userId,
                    email: decoded.email,
                    role: decoded.role,
                };
            }
        }
        next();
    }
    catch (error) {
        next();
    }
};
//# sourceMappingURL=auth.js.map