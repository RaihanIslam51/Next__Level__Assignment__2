"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendResponse = void 0;
const sendResponse = (res, statusCode, success, message, data, errors) => {
    const payload = {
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
exports.sendResponse = sendResponse;
