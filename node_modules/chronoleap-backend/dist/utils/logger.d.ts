import winston from 'winston';
export declare const logger: winston.Logger;
export declare const logRequest: (req: any, res: any, next: any) => void;
export declare const logQuery: (query: string, params?: any[]) => void;
export default logger;
