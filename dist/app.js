"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const error_middleware_1 = require("./middleware/error.middleware");
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const issues_routes_1 = __importDefault(require("./modules/issues/issues.routes"));
const response_1 = require("./utils/response");
const http_status_codes_1 = require("http-status-codes");
const app = (0, express_1.default)();
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Routes
app.use('/api/auth', auth_routes_1.default);
app.use('/api/issues', issues_routes_1.default);
// 404 Handler
app.use((req, res) => {
    (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.NOT_FOUND, false, 'Route not found');
});
// Global Error Handler
app.use((err, req, res, next) => {
    (0, error_middleware_1.errorMiddleware)(err, req, res, next);
});
exports.default = app;
