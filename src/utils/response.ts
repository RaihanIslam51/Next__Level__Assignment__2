import { Response } from 'express';

export const sendResponse = <T = unknown, E = unknown>(
    res: Response,
    statusCode: number,
    success: boolean,
    message: string,
    data?: T,
    errors?: E
) => {
    const payload: Record<string, unknown> = {
        success,
        message,
    };

    if (success && data !== undefined) {
        payload.data = data;
    }

    if (!success && errors !== undefined) {
        payload.errors = errors;
    }

    return res.status(statusCode).json(payload);
};
