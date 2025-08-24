import { logger } from '../utils/logger.js';
export function setupWebSocket(io) {
    try {
        io.on('connection', (socket) => {
            logger.info(`User connected: ${socket.id}`);
            socket.on('disconnect', () => {
                logger.info(`User disconnected: ${socket.id}`);
            });
        });
        logger.info('WebSocket server setup complete');
    }
    catch (error) {
        logger.error('Failed to setup WebSocket:', error);
        throw error;
    }
}
//# sourceMappingURL=websocket.js.map