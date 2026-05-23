"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizeRoles = exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const http_status_codes_1 = require("http-status-codes");
const response_1 = require("../utils/response");
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        // According to instructions: Client attaches token to Authorization: <token> header or Bearer <token>. Let's support both or just Authorization: <token> or Authorization: Bearer <token>.
        // Let's check format. The spec says `Authorization: <token>`
    }
    // Let's be flexible and support both `Bearer <token>` and just `<token>`
    const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;
    if (!token) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.UNAUTHORIZED, false, 'Missing authentication token');
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch (error) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.UNAUTHORIZED, false, 'Invalid or expired token');
    }
};
exports.authenticate = authenticate;
const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.FORBIDDEN, false, 'Insufficient permissions to access this resource');
        }
        next();
    };
};
exports.authorizeRoles = authorizeRoles;
