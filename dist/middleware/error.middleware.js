"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMiddleware = void 0;
const http_status_codes_1 = require("http-status-codes");
const response_1 = require("../utils/response");
const errorMiddleware = (err, req, res, next) => {
    console.error(err);
    // Assert as Error to access common properties safely
    const error = err;
    const statusCode = error.statusCode || http_status_codes_1.StatusCodes.INTERNAL_SERVER_ERROR;
    const message = error.message || 'Internal Server Error';
    // Handle Postgres Unique Constraint Error (e.g. unique email)
    if (error.code === '23505') {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.CONFLICT, false, 'Duplicate field value entered', undefined, error.detail);
    }
    (0, response_1.sendResponse)(res, statusCode, false, message, undefined, error.stack);
};
exports.errorMiddleware = errorMiddleware;
