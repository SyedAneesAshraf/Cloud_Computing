import { Pool } from 'pg';
import { logger } from '../utils/logger.js';
let pool;
export async function initializeDatabase() {
    const config = {
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
    };
    pool = new Pool(config);
    try {
        const client = await pool.connect();
        await client.query('SELECT NOW()');
        client.release();
        logger.info('Database connection established successfully');
    }
    catch (error) {
        logger.error('Failed to connect to database:', error);
        throw error;
    }
    pool.on('error', (err) => {
        logger.error('Unexpected error on idle client:', err);
    });
}
export function getPool() {
    if (!pool) {
        throw new Error('Database not initialized. Call initializeDatabase() first.');
    }
    return pool;
}
export async function query(text, params) {
    const client = await pool.connect();
    try {
        const result = await client.query(text, params);
        return result.rows;
    }
    finally {
        client.release();
    }
}
export async function queryOne(text, params) {
    const rows = await query(text, params);
    return rows.length > 0 ? rows[0] : null;
}
export async function transaction(callback) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const result = await callback(client);
        await client.query('COMMIT');
        return result;
    }
    catch (error) {
        await client.query('ROLLBACK');
        throw error;
    }
    finally {
        client.release();
    }
}
export async function closeDatabase() {
    if (pool) {
        await pool.end();
        logger.info('Database connection closed');
    }
}
//# sourceMappingURL=connection.js.map