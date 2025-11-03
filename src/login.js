import express from 'express';
import multer from 'multer';
import {
    validate_user,
    update_user as db_update_user,
    fetch_user,
    username_exist,
} from './userdb.js';

const route = express.Router();
const form = multer();

route.use(express.urlencoded({ extended: true }));

// POST /auth/login
route.post('/login', form.none(), async (req, res) => {
    try {
        // Reset login status if already logged in
        if (req.session.logged) {
            req.session.logged = false;
        }

        const { username = '', password = '' } = req.body || {};

        if (!username || !password) {
            return res.status(400).json({
                status: 'failed',
                message: 'Username and password are required',
            });
        }

        const user = await validate_user(username, password);

        if (!user) {
            return res.status(401).json({
                status: 'failed',
                message: 'Incorrect username and password',
            });
        }

        if (!user.enabled) {
            return res.status(401).json({
                status: 'failed',
                message: `User \`${username}\` is currently disabled`,
            });
        }

        // Valid user - set session data
        req.session.logged = true;
        req.session.username = user.username;
        req.session.role = user.role;
        req.session.timestamp = new Date().toISOString();

        return res.json({
            status: 'success',
            user: {
                username: user.username,
                role: user.role,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({
            status: 'failed',
            message: 'Server error during login',
        });
    }
});

// POST /auth/logout
route.post('/logout', (req, res) => {
    if (req.session.logged) {
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({
                    status: 'failed',
                    message: 'Error logging out',
                });
            }
            res.end();
        });
    } else {
        res.status(401).json({
            status: 'failed',
            message: 'Unauthorized',
        });
    }
});

// GET /auth/me
route.get('/me', async (req, res) => {
    try {
        if (req.session.logged && req.session.username) {
            const user = await fetch_user(req.session.username);
            if (user) {
                return res.json({
                    status: 'success',
                    user: {
                        username: user.username,
                        role: user.role,
                    },
                });
            }
        }
        return res.status(401).json({
            status: 'failed',
            message: 'Unauthorized',
        });
    } catch (err) {
        console.error('Me error:', err);
        return res.status(500).json({
            status: 'failed',
            message: 'Server error',
        });
    }
});

// POST /auth/register
route.post('/register', form.none(), async (req, res) => {
    try {
        const { username, password, role } = req.body || {};

        if (!username || !password) {
            return res.status(400).json({
                status: 'failed',
                message: 'Missing fields',
            });
        }

        if (String(username).length < 3) {
            return res.status(400).json({
                status: 'failed',
                message: 'Username must be at least 3 characters',
            });
        }

        // Use DB-backed existence check
        const exists = await username_exist(username);
        if (exists) {
            return res.status(400).json({
                status: 'failed',
                message: `Username ${username} already exists`,
            });
        }

        if (String(password).length < 8) {
            return res.status(400).json({
                status: 'failed',
                message: 'Password must be at least 8 characters',
            });
        }

        if (role !== 'student' && role !== 'user') {
            return res.status(400).json({
                status: 'failed',
                message: 'Role can only be either `student` or `user`',
            });
        }

        // enabled defaults to true for new users
        const ok = await db_update_user(username, password, role, true);
        if (!ok) {
            return res.status(500).json({
                status: 'failed',
                message: 'Account created but unable to save into the database',
            });
        }

        return res.json({
            status: 'success',
            user: { username, role },
        });
    } catch (error) {
        console.error('Register error:', error);
        return res.status(500).json({
            status: 'failed',
            message: 'Internal server error',
        });
    }
});

export default route;