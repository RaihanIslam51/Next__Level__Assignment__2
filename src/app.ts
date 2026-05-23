import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { errorMiddleware } from './middleware/error.middleware';
import authRoutes from './modules/auth/auth.routes';
import issuesRoutes from './modules/issues/issues.routes';
import { sendResponse } from './utils/response';
import { StatusCodes } from 'http-status-codes';

const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/issues', issuesRoutes);

// Root Route
app.get('/', (req: Request, res: Response) => {
    sendResponse(res, StatusCodes.OK, true, 'Welcome to the DevPulse API!');
});

// 404 Handler
app.use((req: Request, res: Response) => {
    sendResponse(res, StatusCodes.NOT_FOUND, false, 'Route not found');
});

// Global Error Handler
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    errorMiddleware(err, req, res, next);
});

export default app;
