import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { StatusCodes } from 'http-status-codes';
import { sendResponse } from '../utils/response';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        // According to instructions: Client attaches token to Authorization: <token> header or Bearer <token>. Let's support both or just Authorization: <token> or Authorization: Bearer <token>.
        // Let's check format. The spec says `Authorization: <token>`
    }

    // Let's be flexible and support both `Bearer <token>` and just `<token>`
    const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

    if (!token) {
        return sendResponse(res, StatusCodes.UNAUTHORIZED, false, 'Missing authentication token');
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: number, name: string, role: string };
        req.user = decoded;
        next();
    } catch (error) {
        return sendResponse(res, StatusCodes.UNAUTHORIZED, false, 'Invalid or expired token');
    }
};

export const authorizeRoles = (...roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return sendResponse(res, StatusCodes.FORBIDDEN, false, 'Insufficient permissions to access this resource');
        }
        next();
    };
};
