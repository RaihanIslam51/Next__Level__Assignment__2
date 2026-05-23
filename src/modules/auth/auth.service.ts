import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../../config/db';

import { RegisterUserDto, LoginUserDto, UserResponse } from './auth.types';

const saltRounds = 10;

export const registerUser = async (userData: RegisterUserDto): Promise<UserResponse> => {
    const { name, email, password, role } = userData;

    const hashedPassword = await bcrypt.hash(password as string, saltRounds);

    const query = `
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, email, role, created_at, updated_at
    `;
    const values = [name, email, hashedPassword, role || 'contributor'];

    const result = await pool.query(query, values);
    return result.rows[0];
};

export const authenticateUser = async (credentials: LoginUserDto) => {
    const { email, password } = credentials;

    const query = `SELECT * FROM users WHERE email = $1`;
    const result = await pool.query(query, [email]);

    if (result.rows.length === 0) {
        return null;
    }

    const user = result.rows[0];
    const isPasswordValid = await bcrypt.compare(password as string, user.password);

    if (!isPasswordValid) {
        return null;
    }

    const tokenPayload = {
        id: user.id,
        name: user.name,
        role: user.role
    };

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET as string, { expiresIn: '1d' });

    // Exclude password from the returned user object
    const { password: _, ...userWithoutPassword } = user;

    return { token, user: userWithoutPassword };
};
