"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateUser = exports.registerUser = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = require("../../config/db");
const saltRounds = 10;
const registerUser = async (userData) => {
    const { name, email, password, role } = userData;
    const hashedPassword = await bcrypt_1.default.hash(password, saltRounds);
    const query = `
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, email, role, created_at, updated_at
    `;
    const values = [name, email, hashedPassword, role || 'contributor'];
    const result = await db_1.pool.query(query, values);
    return result.rows[0];
};
exports.registerUser = registerUser;
const authenticateUser = async (credentials) => {
    const { email, password } = credentials;
    const query = `SELECT * FROM users WHERE email = $1`;
    const result = await db_1.pool.query(query, [email]);
    if (result.rows.length === 0) {
        return null;
    }
    const user = result.rows[0];
    const isPasswordValid = await bcrypt_1.default.compare(password, user.password);
    if (!isPasswordValid) {
        return null;
    }
    const tokenPayload = {
        id: user.id,
        name: user.name,
        role: user.role
    };
    const token = jsonwebtoken_1.default.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: '1d' });
    // Exclude password from the returned user object
    const { password: _, ...userWithoutPassword } = user;
    return { token, user: userWithoutPassword };
};
exports.authenticateUser = authenticateUser;
