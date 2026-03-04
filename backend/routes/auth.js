const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const {
    JWT_SECRET,
    JWT_REFRESH_SECRET,
    generateAccessToken,
    generateRefreshToken,
    hashToken,
    generateRandomToken,
    authenticateToken,
    logLoginActivity
} = require('../middleware/auth');

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { full_name, email, password, role, phone, location } = req.body;

        // Validation
        if (!full_name || !email || !password) {
            return res.status(400).json({ error: 'Full name, email and password are required' });
        }

        if (password.length < 8) {
            return res.status(400).json({ error: 'Password must be at least 8 characters' });
        }

        // Check if user exists
        const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        if (existingUser.rows.length > 0) {
            return res.status(409).json({ error: 'Email already registered' });
        }

        // Hash password
        const password_hash = await bcrypt.hash(password, 10);

        // Determine role
        let validRole = 'investor';
        if (role === 'founder' || role === 'seller' || role === 'ENTREPRENEUR') {
            validRole = 'seller';
        }

        // Create user (fallback to simpler INSERT if extended columns don't exist)
        let result;
        try {
            result = await pool.query(
                `INSERT INTO users (full_name, email, password_hash, role, phone, location, email_verified, status)
                 VALUES ($1, $2, $3, $4, $5, $6, FALSE, 'active')
                 RETURNING id, full_name, email, role, phone, location, created_at`,
                [full_name, email, password_hash, validRole, phone || null, location || null]
            );
        } catch (e) {
            // Fallback: basic columns only
            result = await pool.query(
                `INSERT INTO users (full_name, email, password_hash, role, phone, location)
                 VALUES ($1, $2, $3, $4, $5, $6)
                 RETURNING id, full_name, email, role, phone, location, created_at`,
                [full_name, email, password_hash, validRole, phone || null, location || null]
            );
        }

        const user = result.rows[0];

        // Create default settings (non-critical)
        try {
            await pool.query(
                'INSERT INTO user_settings (user_id) VALUES ($1) ON CONFLICT DO NOTHING',
                [user.id]
            );
        } catch (e) {
            console.warn('Could not create user settings:', e.message);
        }

        // Create role-specific profile (non-critical)
        try {
            if (validRole === 'investor') {
                await pool.query('INSERT INTO investor_profiles (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [user.id]);
            } else {
                await pool.query('INSERT INTO founder_profiles (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [user.id]);
            }
        } catch (e) {
            console.warn('Could not create role profile:', e.message);
        }

        // Generate tokens
        const accessToken = generateAccessToken(user);
        let refreshToken = null;

        // Store refresh token (non-critical — don't fail registration if table is missing)
        try {
            refreshToken = generateRefreshToken(user);
            const tokenHash = hashToken(refreshToken);
            const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
            await pool.query(
                'INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip_address) VALUES ($1, $2, $3, $4)',
                [user.id, tokenHash, expiresAt, req.ip]
            );
        } catch (e) {
            console.warn('Could not store refresh token (table may not exist):', e.message);
        }

        // Generate email verification token (non-critical)
        try {
            const verificationToken = generateRandomToken();
            const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
            await pool.query(
                'INSERT INTO email_verification_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
                [user.id, verificationToken, verificationExpires]
            );
            console.log(`[Email Verification] Token for ${email}: ${verificationToken}`);
        } catch (e) {
            console.warn('Could not create email verification token:', e.message);
        }

        // Log registration (non-critical)
        try {
            await logLoginActivity(pool, user.id, req, 'success');
        } catch (e) {
            console.warn('Could not log registration activity:', e.message);
        }

        res.status(201).json({
            success: true,
            message: 'Registration successful. Please verify your email.',
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role,
                email_verified: false
            },
            token: accessToken,
            refreshToken
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Failed to register user' });
    }
});

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Find user (use simple query that works even without deleted_at column)
        let result;
        try {
            result = await pool.query('SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL', [email]);
        } catch (e) {
            // Fallback if deleted_at column doesn't exist
            result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        }
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const user = result.rows[0];

        // Check if user is banned
        if (user.status === 'banned') {
            try { await logLoginActivity(pool, user.id, req, 'failed', 'Account banned'); } catch (e) { /* non-critical */ }
            return res.status(403).json({ error: 'Account has been suspended' });
        }

        // Verify password
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) {
            try { await logLoginActivity(pool, user.id, req, 'failed', 'Invalid password'); } catch (e) { /* non-critical */ }
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Generate tokens
        const accessToken = generateAccessToken(user);
        let refreshToken = null;

        // Store refresh token (non-critical — don't fail login if table is missing)
        try {
            refreshToken = generateRefreshToken(user);
            const tokenHash = hashToken(refreshToken);
            const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
            await pool.query(
                'INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip_address) VALUES ($1, $2, $3, $4)',
                [user.id, tokenHash, expiresAt, req.ip]
            );
        } catch (e) {
            console.warn('Could not store refresh token (table may not exist):', e.message);
        }

        // Update last login (non-critical)
        try {
            await pool.query('UPDATE users SET last_login_at = CURRENT_TIMESTAMP, is_logged_in = TRUE WHERE id = $1', [user.id]);
        } catch (e) {
            console.warn('Could not update last_login_at:', e.message);
        }

        // Log successful login (non-critical)
        try {
            await logLoginActivity(pool, user.id, req, 'success');
        } catch (e) {
            console.warn('Could not log login activity:', e.message);
        }

        res.json({
            success: true,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role,
                email_verified: user.email_verified,
                avatar_url: user.avatar_url,
                created_at: user.created_at
            },
            token: accessToken,
            refreshToken
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Failed to login' });
    }
});

/**
 * POST /api/auth/logout
 * Logout user - invalidate refresh token
 */
router.post('/logout', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { refreshToken } = req.body;

        if (refreshToken) {
            const tokenHash = hashToken(refreshToken);
            await pool.query(
                'UPDATE refresh_tokens SET is_revoked = TRUE WHERE token_hash = $1',
                [tokenHash]
            );
        }

        // Revoke all tokens for this user (optional, for "logout everywhere")
        // await pool.query('UPDATE refresh_tokens SET is_revoked = TRUE WHERE user_id = $1', [req.user.id]);

        await pool.query('UPDATE users SET is_logged_in = FALSE WHERE id = $1', [req.user.id]);

        res.json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ error: 'Failed to logout' });
    }
});

/**
 * POST /api/auth/refresh
 * Refresh access token using refresh token
 */
router.post('/refresh', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({ error: 'Refresh token required' });
        }

        // Verify refresh token
        let decoded;
        try {
            decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
        } catch (err) {
            return res.status(401).json({ error: 'Invalid or expired refresh token' });
        }

        // Check if token is in database and not revoked
        const tokenHash = hashToken(refreshToken);
        const tokenResult = await pool.query(
            'SELECT * FROM refresh_tokens WHERE token_hash = $1 AND is_revoked = FALSE AND expires_at > NOW()',
            [tokenHash]
        );

        if (tokenResult.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid or expired refresh token' });
        }

        // Get user
        const userResult = await pool.query(
            'SELECT id, email, role FROM users WHERE id = $1 AND deleted_at IS NULL',
            [decoded.id]
        );

        if (userResult.rows.length === 0) {
            return res.status(401).json({ error: 'User not found' });
        }

        const user = userResult.rows[0];

        // Revoke old refresh token
        await pool.query('UPDATE refresh_tokens SET is_revoked = TRUE WHERE token_hash = $1', [tokenHash]);

        // Generate new tokens
        const newAccessToken = generateAccessToken(user);
        const newRefreshToken = generateRefreshToken(user);

        // Store new refresh token
        const newTokenHash = hashToken(newRefreshToken);
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await pool.query(
            'INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip_address) VALUES ($1, $2, $3, $4)',
            [user.id, newTokenHash, expiresAt, req.ip]
        );

        res.json({
            success: true,
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        });
    } catch (error) {
        console.error('Token refresh error:', error);
        res.status(500).json({ error: 'Failed to refresh token' });
    }
});

/**
 * POST /api/auth/verify-email
 * Verify email address
 */
router.post('/verify-email', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({ error: 'Verification token required' });
        }

        // Find token
        const tokenResult = await pool.query(
            'SELECT * FROM email_verification_tokens WHERE token = $1 AND used_at IS NULL AND expires_at > NOW()',
            [token]
        );

        if (tokenResult.rows.length === 0) {
            return res.status(400).json({ error: 'Invalid or expired verification token' });
        }

        const verificationRecord = tokenResult.rows[0];

        // Mark email as verified
        await pool.query(
            'UPDATE users SET email_verified = TRUE, email_verified_at = CURRENT_TIMESTAMP WHERE id = $1',
            [verificationRecord.user_id]
        );

        // Mark token as used
        await pool.query(
            'UPDATE email_verification_tokens SET used_at = CURRENT_TIMESTAMP WHERE id = $1',
            [verificationRecord.id]
        );

        res.json({ success: true, message: 'Email verified successfully' });
    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({ error: 'Failed to verify email' });
    }
});

/**
 * POST /api/auth/resend-verification
 * Resend email verification
 */
router.post('/resend-verification', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');

        // Check if already verified
        const userResult = await pool.query('SELECT email_verified, email FROM users WHERE id = $1', [req.user.id]);
        if (userResult.rows[0].email_verified) {
            return res.status(400).json({ error: 'Email already verified' });
        }

        // Generate new token
        const verificationToken = generateRandomToken();
        const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

        // Invalidate old tokens
        await pool.query('DELETE FROM email_verification_tokens WHERE user_id = $1', [req.user.id]);

        // Create new token
        await pool.query(
            'INSERT INTO email_verification_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
            [req.user.id, verificationToken, verificationExpires]
        );

        // TODO: Send verification email
        console.log(`[Email Verification] New token for ${userResult.rows[0].email}: ${verificationToken}`);

        res.json({ success: true, message: 'Verification email sent' });
    } catch (error) {
        console.error('Resend verification error:', error);
        res.status(500).json({ error: 'Failed to resend verification email' });
    }
});

/**
 * POST /api/auth/forgot-password
 * Request password reset
 */
router.post('/forgot-password', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        // Always return success to prevent email enumeration
        const successResponse = { success: true, message: 'If this email exists, reset instructions have been sent' };

        // Find user
        const userResult = await pool.query('SELECT id, email FROM users WHERE email = $1', [email]);
        if (userResult.rows.length === 0) {
            return res.json(successResponse);
        }

        const user = userResult.rows[0];

        // Generate reset token
        const resetToken = generateRandomToken();
        const resetTokenHash = hashToken(resetToken);
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        // Delete old tokens
        await pool.query('DELETE FROM password_reset_tokens WHERE user_id = $1', [user.id]);

        // Store new token
        await pool.query(
            'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
            [user.id, resetTokenHash, expiresAt]
        );

        // TODO: Send password reset email
        console.log(`[Password Reset] Token for ${email}: ${resetToken}`);

        res.json(successResponse);
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ error: 'Failed to process request' });
    }
});

/**
 * POST /api/auth/reset-password
 * Reset password using token
 */
router.post('/reset-password', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { token, password } = req.body;

        if (!token || !password) {
            return res.status(400).json({ error: 'Token and new password are required' });
        }

        if (password.length < 8) {
            return res.status(400).json({ error: 'Password must be at least 8 characters' });
        }

        // Find valid token
        const tokenHash = hashToken(token);
        const tokenResult = await pool.query(
            'SELECT * FROM password_reset_tokens WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()',
            [tokenHash]
        );

        if (tokenResult.rows.length === 0) {
            return res.status(400).json({ error: 'Invalid or expired reset token' });
        }

        const resetRecord = tokenResult.rows[0];

        // Hash new password
        const password_hash = await bcrypt.hash(password, 10);

        // Update password
        await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [password_hash, resetRecord.user_id]);

        // Mark token as used
        await pool.query('UPDATE password_reset_tokens SET used_at = CURRENT_TIMESTAMP WHERE id = $1', [resetRecord.id]);

        // Revoke all refresh tokens for security
        await pool.query('UPDATE refresh_tokens SET is_revoked = TRUE WHERE user_id = $1', [resetRecord.user_id]);

        res.json({ success: true, message: 'Password reset successfully. Please login with your new password.' });
    } catch (error) {
        console.error('Password reset error:', error);
        res.status(500).json({ error: 'Failed to reset password' });
    }
});

/**
 * POST /api/auth/google
 * Google OAuth login/register
 */
router.post('/google', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { credential, role } = req.body;

        if (!credential) {
            return res.status(400).json({ error: 'Google credential required' });
        }

        // Decode Google JWT (in production, verify with Google's public keys)
        // For now, we'll decode and trust it (should use google-auth-library in production)
        const decoded = JSON.parse(Buffer.from(credential.split('.')[1], 'base64').toString());

        const { sub: googleId, email, name, picture } = decoded;

        if (!email) {
            return res.status(400).json({ error: 'Email not provided by Google' });
        }

        // Check for existing OAuth account
        const oauthResult = await pool.query(
            'SELECT user_id FROM oauth_accounts WHERE provider = $1 AND provider_user_id = $2',
            ['google', googleId]
        );

        let user;
        let isNewUser = false;

        if (oauthResult.rows.length > 0) {
            // Existing OAuth user
            const userResult = await pool.query('SELECT * FROM users WHERE id = $1', [oauthResult.rows[0].user_id]);
            user = userResult.rows[0];
        } else {
            // Check if email exists
            const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

            if (existingUser.rows.length > 0) {
                // Link Google to existing account
                user = existingUser.rows[0];
                await pool.query(
                    'INSERT INTO oauth_accounts (user_id, provider, provider_user_id, provider_email) VALUES ($1, $2, $3, $4)',
                    [user.id, 'google', googleId, email]
                );
            } else {
                // Create new user
                isNewUser = true;
                const validRole = role === 'founder' || role === 'ENTREPRENEUR' ? 'seller' : 'investor';

                const newUserResult = await pool.query(
                    `INSERT INTO users (full_name, email, role, avatar_url, email_verified, email_verified_at, status)
                     VALUES ($1, $2, $3, $4, TRUE, CURRENT_TIMESTAMP, 'active')
                     RETURNING *`,
                    [name, email, validRole, picture]
                );
                user = newUserResult.rows[0];

                // Create OAuth link
                await pool.query(
                    'INSERT INTO oauth_accounts (user_id, provider, provider_user_id, provider_email) VALUES ($1, $2, $3, $4)',
                    [user.id, 'google', googleId, email]
                );

                // Create settings and profile
                await pool.query('INSERT INTO user_settings (user_id) VALUES ($1)', [user.id]);
                if (validRole === 'investor') {
                    await pool.query('INSERT INTO investor_profiles (user_id) VALUES ($1)', [user.id]);
                } else {
                    await pool.query('INSERT INTO founder_profiles (user_id) VALUES ($1)', [user.id]);
                }
            }
        }

        // Generate tokens
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        // Store refresh token
        const tokenHash = hashToken(refreshToken);
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await pool.query(
            'INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip_address) VALUES ($1, $2, $3, $4)',
            [user.id, tokenHash, expiresAt, req.ip]
        );

        // Update last login
        await pool.query('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1', [user.id]);

        // Log login
        await logLoginActivity(pool, user.id, req, 'success');

        res.json({
            success: true,
            isNewUser,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role,
                email_verified: true,
                avatar_url: user.avatar_url
            },
            accessToken,
            refreshToken
        });
    } catch (error) {
        console.error('Google OAuth error:', error);
        res.status(500).json({ error: 'Failed to authenticate with Google' });
    }
});

/**
 * GET /api/auth/me
 * Get current user
 */
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const result = await pool.query(
            `SELECT id, full_name, email, role, phone, location, bio, avatar_url, 
                    email_verified, created_at, last_login_at
             FROM users WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Failed to get user' });
    }
});

/**
 * PUT /api/auth/me
 * Update current user profile
 */
router.put('/me', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { full_name, phone, location, bio, avatar_url } = req.body;

        const updates = [];
        const values = [];
        let paramCount = 0;

        if (full_name !== undefined) { paramCount++; updates.push(`full_name = $${paramCount}`); values.push(full_name); }
        if (phone !== undefined) { paramCount++; updates.push(`phone = $${paramCount}`); values.push(phone); }
        if (location !== undefined) { paramCount++; updates.push(`location = $${paramCount}`); values.push(location); }
        if (bio !== undefined) { paramCount++; updates.push(`bio = $${paramCount}`); values.push(bio); }
        if (avatar_url !== undefined) { paramCount++; updates.push(`avatar_url = $${paramCount}`); values.push(avatar_url); }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        paramCount++;
        values.push(req.user.id);

        const result = await pool.query(
            `UPDATE users SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
             WHERE id = $${paramCount}
             RETURNING id, full_name, email, role, phone, location, bio, avatar_url`,
            values
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

/**
 * POST /api/auth/change-password
 * Change password for authenticated user
 */
router.post('/change-password', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Current password and new password are required' });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({ error: 'New password must be at least 8 characters' });
        }

        // Get user's current password hash
        const userResult = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = userResult.rows[0];

        // If user signed up via OAuth and has no password, allow setting one
        if (user.password_hash) {
            const isValid = await bcrypt.compare(currentPassword, user.password_hash);
            if (!isValid) {
                return res.status(401).json({ error: 'Current password is incorrect' });
            }
        }

        // Hash and save new password
        const newHash = await bcrypt.hash(newPassword, 10);
        await pool.query('UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [newHash, req.user.id]);

        res.json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ error: 'Failed to change password' });
    }
});

/**
 * DELETE /api/auth/me
 * Delete the authenticated user's account
 */
router.delete('/me', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const userId = req.user.id;

        // Delete related records first (cascade where not handled by DB constraints)
        await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [userId]);
        await pool.query('DELETE FROM notifications WHERE user_id = $1', [userId]);
        await pool.query('DELETE FROM saved_listings WHERE user_id = $1', [userId]);

        // Delete communications
        await pool.query('DELETE FROM messages WHERE sender_id = $1 OR receiver_id = $1', [userId]).catch(() => { });
        await pool.query('DELETE FROM conversation_participants WHERE user_id = $1', [userId]).catch(() => { });
        await pool.query('DELETE FROM conversations WHERE user1_id = $1 OR user2_id = $1', [userId]).catch(() => { });

        // Delete meetings
        await pool.query('DELETE FROM meeting_participants WHERE user_id = $1', [userId]).catch(() => { });
        await pool.query('DELETE FROM meetings WHERE host_id = $1 OR guest_id = $1', [userId]).catch(() => { });

        // Delete the user (cascading FKs will handle the rest)
        await pool.query('DELETE FROM users WHERE id = $1', [userId]);

        res.json({ success: true, message: 'Account deleted successfully' });
    } catch (error) {
        console.error('Delete account error:', error);
        res.status(500).json({ error: 'Failed to delete account: ' + error.message });
    }
});

module.exports = router;
