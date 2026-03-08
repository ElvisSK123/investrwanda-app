const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const isProduction = process.env.NODE_ENV === 'production';
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || (isProduction ? null : 'dev_admin_jwt_secret_change_me');

if (!ADMIN_JWT_SECRET) {
    throw new Error('ADMIN_JWT_SECRET is required in production');
}

/**
 * POST /api/admin-auth/login
 * Authenticate admin and return token
 */
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const pool = req.app.get('db');
        const result = await pool.query('SELECT * FROM admins WHERE email = $1', [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const admin = result.rows[0];
        const match = await bcrypt.compare(password, admin.password_hash);

        if (!match) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Update last login
        await pool.query('UPDATE admins SET last_login = NOW() WHERE id = $1', [admin.id]);

        const token = jwt.sign(
            { id: admin.id, role: admin.role, type: 'admin' },
            ADMIN_JWT_SECRET,
            { expiresIn: '12h' }
        );

        res.json({
            success: true,
            token,
            admin: {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

/**
 * POST /api/admin-auth/signup
 * Create a new admin account
 */
router.post('/signup', async (req, res) => {
    const { name, email, password, secretKey } = req.body;

    // Optional: Add a secret key check to prevent unauthorized admin creation
    // const REGISTRATION_SECRET = process.env.ADMIN_REGISTRATION_SECRET || 'admin_secret';
    // if (secretKey !== REGISTRATION_SECRET) {
    //     return res.status(403).json({ success: false, message: 'Invalid registration secret' });
    // }

    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    try {
        const pool = req.app.get('db');

        // Check if admin exists
        const existing = await pool.query('SELECT * FROM admins WHERE email = $1', [email]);
        if (existing.rows.length > 0) {
            return res.status(409).json({ success: false, message: 'Admin with this email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO admins (name, email, password_hash, role)
             VALUES ($1, $2, $3, 'Admin')
             RETURNING id, name, email, role, created_at`,
            [name, email, hashedPassword]
        );

        const newAdmin = result.rows[0];

        const token = jwt.sign(
            { id: newAdmin.id, role: newAdmin.role, type: 'admin' },
            ADMIN_JWT_SECRET,
            { expiresIn: '12h' }
        );

        res.status(201).json({
            success: true,
            token,
            admin: newAdmin
        });

    } catch (error) {
        console.error('Admin signup error:', error);
        res.status(500).json({ success: false, message: 'Server error during signup' });
    }
});

/**
 * GET /api/admin-auth/me
 * Validate token and return current admin
 */
router.get('/me', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ success: false, message: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, ADMIN_JWT_SECRET);

        if (decoded.type !== 'admin') {
            return res.status(403).json({ success: false, message: 'Invalid token type' });
        }

        const pool = req.app.get('db');
        const result = await pool.query('SELECT id, name, email, role FROM admins WHERE id = $1', [decoded.id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Admin not found' });
        }

        res.json({ success: true, admin: result.rows[0] });

    } catch (error) {
        res.status(401).json({ success: false, message: 'Invalid token' });
    }
});

module.exports = router;
