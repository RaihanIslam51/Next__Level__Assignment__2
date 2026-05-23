import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { sendResponse } from '../utils/response';

export const errorMiddleware = (err: unknown, req: Request, res: Response, next: NextFunction) => {
    console.error(err);

    // Assert as Error to access common properties safely
    const error = err as Error & { statusCode?: number; code?: string; detail?: string };

    const statusCode = error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
    const message = error.message || 'Internal Server Error';

    // Handle Postgres Unique Constraint Error (e.g. unique email)
    if (error.code === '23505') {
        return sendResponse(res, StatusCodes.CONFLICT, false, 'Duplicate field value entered', undefined, error.detail);
    }

    sendResponse(res, statusCode, false, message, undefined, error.stack);
};
