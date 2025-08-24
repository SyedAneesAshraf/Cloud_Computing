import { Request, Response, NextFunction } from 'express';
export interface ErrorResponse {
    success: false;
    message: string;
    errors?: any[];
    stack?: string;
}
export declare const errorHandler: (error: any, req: Request, res: Response, next: NextFunction) => void;
