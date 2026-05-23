import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { sendResponse } from '../../utils/response';
import { 
    createIssueService, 
    getIssuesService, 
    getIssueByIdService, 
    getRawIssueByIdService, 
    updateIssueService, 
    deleteIssueService 
} from './issues.service';

export const createIssue = async (req: Request, res: Response) => {
    const { title, description, type } = req.body;
    
    if (!title || !description || !type) {
        return sendResponse(res, StatusCodes.BAD_REQUEST, false, 'Title, description, and type are required');
    }

    if (description.length < 20) {
        return sendResponse(res, StatusCodes.BAD_REQUEST, false, 'Description must be at least 20 characters');
    }

    if (!['bug', 'feature_request'].includes(type)) {
        return sendResponse(res, StatusCodes.BAD_REQUEST, false, 'Type must be bug or feature_request');
    }

    const reporterId = req.user?.id;
    if (!reporterId) {
        return sendResponse(res, StatusCodes.UNAUTHORIZED, false, 'User not authenticated properly');
    }

    const newIssue = await createIssueService(req.body, reporterId);
    sendResponse(res, StatusCodes.CREATED, true, 'Issue created successfully', newIssue);
};

export const getIssues = async (req: Request, res: Response) => {
    const { sort, type, status } = req.query;

    const filters = {
        sort: sort as string,
        type: type as string,
        status: status as string
    };

    const issues = await getIssuesService(filters);
    sendResponse(res, StatusCodes.OK, true, 'Issues retrived successfully', issues);
};

export const getIssue = async (req: Request, res: Response) => {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
        return sendResponse(res, StatusCodes.BAD_REQUEST, false, 'Invalid issue ID');
    }

    const issue = await getIssueByIdService(id);
    if (!issue) {
        return sendResponse(res, StatusCodes.NOT_FOUND, false, 'Issue not found');
    }

    sendResponse(res, StatusCodes.OK, true, 'Issue retrived successfully', issue);
};

export const updateIssue = async (req: Request, res: Response) => {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
        return sendResponse(res, StatusCodes.BAD_REQUEST, false, 'Invalid issue ID');
    }

    const issue = await getRawIssueByIdService(id);
    if (!issue) {
        return sendResponse(res, StatusCodes.NOT_FOUND, false, 'Issue not found');
    }

    const user = req.user;
    
    // Authorization logic
    if (user?.role === 'contributor') {
        if (issue.reporter_id !== user.id) {
            return sendResponse(res, StatusCodes.FORBIDDEN, false, 'Contributors can only update their own issues');
        }
        if (issue.status !== 'open') {
            return sendResponse(res, StatusCodes.CONFLICT, false, 'Contributors can only update open issues');
        }
        if (req.body.status && req.body.status !== issue.status) {
             return sendResponse(res, StatusCodes.FORBIDDEN, false, 'Contributors cannot change issue status independently');
        }
    }

    // Maintainers can update any issue and change workflow status independently.
    
    // Validation for status change if provided
    if (req.body.status && !['open', 'in_progress', 'resolved'].includes(req.body.status)) {
         return sendResponse(res, StatusCodes.BAD_REQUEST, false, 'Invalid status');
    }
    
    if (req.body.type && !['bug', 'feature_request'].includes(req.body.type)) {
         return sendResponse(res, StatusCodes.BAD_REQUEST, false, 'Invalid type');
    }

    if (req.body.description && req.body.description.length < 20) {
        return sendResponse(res, StatusCodes.BAD_REQUEST, false, 'Description must be at least 20 characters');
    }

    const updatedIssue = await updateIssueService(id, req.body);
    sendResponse(res, StatusCodes.OK, true, 'Issue updated successfully', updatedIssue);
};

export const deleteIssue = async (req: Request, res: Response) => {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
        return sendResponse(res, StatusCodes.BAD_REQUEST, false, 'Invalid issue ID');
    }

    // Role check is already done by middleware (maintainer only)
    const deleted = await deleteIssueService(id);
    
    if (!deleted) {
         return sendResponse(res, StatusCodes.NOT_FOUND, false, 'Issue not found');
    }

    res.status(StatusCodes.NO_CONTENT).send();
};
