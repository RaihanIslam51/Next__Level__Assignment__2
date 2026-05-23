import app from './app';
import dotenv from 'dotenv';
import { pool } from './config/db';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Verify Database connection before starting
pool.query('SELECT NOW()', (err) => {
    if (err) {
        console.error('Database connection failed:', err.message);
        process.exit(1);
    } else {
        console.log('Database connected successfully');
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    }
});
