"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteIssue = exports.updateIssue = exports.getIssue = exports.getIssues = exports.createIssue = void 0;
const http_status_codes_1 = require("http-status-codes");
const response_1 = require("../../utils/response");
const issues_service_1 = require("./issues.service");
const createIssue = async (req, res) => {
    const { title, description, type } = req.body;
    if (!title || !description || !type) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.BAD_REQUEST, false, 'Title, description, and type are required');
    }
    if (description.length < 20) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.BAD_REQUEST, false, 'Description must be at least 20 characters');
    }
    if (!['bug', 'feature_request'].includes(type)) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.BAD_REQUEST, false, 'Type must be bug or feature_request');
    }
    const reporterId = req.user?.id;
    if (!reporterId) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.UNAUTHORIZED, false, 'User not authenticated properly');
    }
    const newIssue = await (0, issues_service_1.createIssueService)(req.body, reporterId);
    (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.CREATED, true, 'Issue created successfully', newIssue);
};
exports.createIssue = createIssue;
const getIssues = async (req, res) => {
    const { sort, type, status } = req.query;
    const filters = {
        sort: sort,
        type: type,
        status: status
    };
    const issues = await (0, issues_service_1.getIssuesService)(filters);
    (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.OK, true, 'Issues retrived successfully', issues);
};
exports.getIssues = getIssues;
const getIssue = async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.BAD_REQUEST, false, 'Invalid issue ID');
    }
    const issue = await (0, issues_service_1.getIssueByIdService)(id);
    if (!issue) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.NOT_FOUND, false, 'Issue not found');
    }
    (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.OK, true, 'Issue retrived successfully', issue);
};
exports.getIssue = getIssue;
const updateIssue = async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.BAD_REQUEST, false, 'Invalid issue ID');
    }
    const issue = await (0, issues_service_1.getRawIssueByIdService)(id);
    if (!issue) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.NOT_FOUND, false, 'Issue not found');
    }
    const user = req.user;
    // Authorization logic
    if (user?.role === 'contributor') {
        if (issue.reporter_id !== user.id) {
            return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.FORBIDDEN, false, 'Contributors can only update their own issues');
        }
        if (issue.status !== 'open') {
            return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.CONFLICT, false, 'Contributors can only update open issues');
        }
        if (req.body.status && req.body.status !== issue.status) {
            return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.FORBIDDEN, false, 'Contributors cannot change issue status independently');
        }
    }
    // Maintainers can update any issue and change workflow status independently.
    // Validation for status change if provided
    if (req.body.status && !['open', 'in_progress', 'resolved'].includes(req.body.status)) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.BAD_REQUEST, false, 'Invalid status');
    }
    if (req.body.type && !['bug', 'feature_request'].includes(req.body.type)) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.BAD_REQUEST, false, 'Invalid type');
    }
    if (req.body.description && req.body.description.length < 20) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.BAD_REQUEST, false, 'Description must be at least 20 characters');
    }
    const updatedIssue = await (0, issues_service_1.updateIssueService)(id, req.body);
    (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.OK, true, 'Issue updated successfully', updatedIssue);
};
exports.updateIssue = updateIssue;
const deleteIssue = async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.BAD_REQUEST, false, 'Invalid issue ID');
    }
    // Role check is already done by middleware (maintainer only)
    const deleted = await (0, issues_service_1.deleteIssueService)(id);
    if (!deleted) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.NOT_FOUND, false, 'Issue not found');
    }
    (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.OK, true, 'Issue deleted successfully');
};
exports.deleteIssue = deleteIssue;
