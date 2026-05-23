import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { registerUser, authenticateUser } from './auth.service';
import { sendResponse } from '../../utils/response';

export const signup = async (req: Request, res: Response) => {
    // Basic validation
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
        return sendResponse(res, StatusCodes.BAD_REQUEST, false, 'Name, email and password are required');
    }

    if (role && !['contributor', 'maintainer'].includes(role)) {
        return sendResponse(res, StatusCodes.BAD_REQUEST, false, 'Invalid role');
    }

    const newUser = await registerUser(req.body);
    sendResponse(res, StatusCodes.CREATED, true, 'User registered successfully', newUser);
};

export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return sendResponse(res, StatusCodes.BAD_REQUEST, false, 'Email and password are required');
    }

    const result = await authenticateUser(req.body);

    if (!result) {
        return sendResponse(res, StatusCodes.UNAUTHORIZED, false, 'Invalid credentials');
    }

    sendResponse(res, StatusCodes.OK, true, 'Login successful', result);
};
