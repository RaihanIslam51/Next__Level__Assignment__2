"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = exports.signup = void 0;
const http_status_codes_1 = require("http-status-codes");
const auth_service_1 = require("./auth.service");
const response_1 = require("../../utils/response");
const signup = async (req, res) => {
    // Basic validation
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.BAD_REQUEST, false, 'Name, email and password are required');
    }
    if (role && !['contributor', 'maintainer'].includes(role)) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.BAD_REQUEST, false, 'Invalid role');
    }
    const newUser = await (0, auth_service_1.registerUser)(req.body);
    (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.CREATED, true, 'User registered successfully', newUser);
};
exports.signup = signup;
const login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.BAD_REQUEST, false, 'Email and password are required');
    }
    const result = await (0, auth_service_1.authenticateUser)(req.body);
    if (!result) {
        return (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.UNAUTHORIZED, false, 'Invalid credentials');
    }
    (0, response_1.sendResponse)(res, http_status_codes_1.StatusCodes.OK, true, 'Login successful', result);
};
exports.login = login;
