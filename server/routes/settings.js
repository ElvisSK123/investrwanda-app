const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { authenticateToken, hashToken } = require('../middleware/auth');

/**
 * GET /api/settings
 * Get user settings
 */
router.get('/', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');

        const result = await pool.query(`
            SELECT us.*, u.full_name, u.email, u.phone, u.location, u.bio, 
                   u.avatar_url, u.email_verified, u.created_at
            FROM user_settings us
            RIGHT JOIN users u ON us.user_id = u.id
            WHERE u.id = $1
        `, [req.user.id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Get settings error:', error);
        res.status(500).json({ error: 'Failed to fetch settings' });
    }
});

/**
 * PUT /api/settings
 * Update user settings
 */
router.put('/', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const {
            // User profile fields
            full_name, phone, location, bio, avatar_url,
            // Settings fields
            email_notifications, push_notifications, marketing_emails,
            meeting_reminders, message_notifications, listing_updates,
            language, timezone, currency
        } = req.body;

        // Update user profile
        const userUpdates = [];
        const userValues = [];
        let paramCount = 0;

        if (full_name !== undefined) { paramCount++; userUpdates.push(`full_name = $${paramCount}`); userValues.push(full_name); }
        if (phone !== undefined) { paramCount++; userUpdates.push(`phone = $${paramCount}`); userValues.push(phone); }
        if (location !== undefined) { paramCount++; userUpdates.push(`location = $${paramCount}`); userValues.push(location); }
        if (bio !== undefined) { paramCount++; userUpdates.push(`bio = $${paramCount}`); userValues.push(bio); }
        if (avatar_url !== undefined) { paramCount++; userUpdates.push(`avatar_url = $${paramCount}`); userValues.push(avatar_url); }

        if (userUpdates.length > 0) {
            paramCount++;
            userValues.push(req.user.id);
            await pool.query(
                `UPDATE users SET ${userUpdates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${paramCount}`,
                userValues
            );
        }

        // Update settings
        const settingsUpdates = [];
        const settingsValues = [];
        paramCount = 0;

        if (email_notifications !== undefined) { paramCount++; settingsUpdates.push(`email_notifications = $${paramCount}`); settingsValues.push(email_notifications); }
        if (push_notifications !== undefined) { paramCount++; settingsUpdates.push(`push_notifications = $${paramCount}`); settingsValues.push(push_notifications); }
        if (marketing_emails !== undefined) { paramCount++; settingsUpdates.push(`marketing_emails = $${paramCount}`); settingsValues.push(marketing_emails); }
        if (meeting_reminders !== undefined) { paramCount++; settingsUpdates.push(`meeting_reminders = $${paramCount}`); settingsValues.push(meeting_reminders); }
        if (message_notifications !== undefined) { paramCount++; settingsUpdates.push(`message_notifications = $${paramCount}`); settingsValues.push(message_notifications); }
        if (listing_updates !== undefined) { paramCount++; settingsUpdates.push(`listing_updates = $${paramCount}`); settingsValues.push(listing_updates); }
        if (language !== undefined) { paramCount++; settingsUpdates.push(`language = $${paramCount}`); settingsValues.push(language); }
        if (timezone !== undefined) { paramCount++; settingsUpdates.push(`timezone = $${paramCount}`); settingsValues.push(timezone); }
        if (currency !== undefined) { paramCount++; settingsUpdates.push(`currency = $${paramCount}`); settingsValues.push(currency); }

        if (settingsUpdates.length > 0) {
            paramCount++;
            settingsValues.push(req.user.id);

            // Upsert settings
            await pool.query(`
                INSERT INTO user_settings (user_id, email_notifications, push_notifications, marketing_emails, 
                                          meeting_reminders, message_notifications, listing_updates, language, timezone, currency)
                VALUES ($${paramCount}, $1, $2, $3, $4, $5, $6, $7, $8, $9)
                ON CONFLICT (user_id) DO UPDATE SET
                ${settingsUpdates.join(', ')}, updated_at = CURRENT_TIMESTAMP
            `, settingsValues);
        }

        // Return updated settings
        const result = await pool.query(`
            SELECT us.*, u.full_name, u.email, u.phone, u.location, u.bio, u.avatar_url
            FROM user_settings us
            RIGHT JOIN users u ON us.user_id = u.id
            WHERE u.id = $1
        `, [req.user.id]);

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Update settings error:', error);
        res.status(500).json({ error: 'Failed to update settings' });
    }
});

/**
 * PUT /api/settings/password
 * Change user password
 */
router.put('/password', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { current_password, new_password } = req.body;

        if (!current_password || !new_password) {
            return res.status(400).json({ error: 'Current and new passwords are required' });
        }

        if (new_password.length < 8) {
            return res.status(400).json({ error: 'New password must be at least 8 characters' });
        }

        // Get current password hash
        const userResult = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);

        if (!userResult.rows[0].password_hash) {
            return res.status(400).json({ error: 'Password not set. You may have signed up with Google.' });
        }

        // Verify current password
        const validPassword = await bcrypt.compare(current_password, userResult.rows[0].password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Current password is incorrect' });
        }

        // Hash new password
        const newPasswordHash = await bcrypt.hash(new_password, 10);

        // Update password
        await pool.query('UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
            [newPasswordHash, req.user.id]);

        // Revoke all other refresh tokens (optional security measure)
        // await pool.query('UPDATE refresh_tokens SET is_revoked = TRUE WHERE user_id = $1', [req.user.id]);

        res.json({ success: true, message: 'Password updated successfully' });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ error: 'Failed to change password' });
    }
});

/**
 * PUT /api/settings/email
 * Change user email (requires verification)
 */
router.put('/email', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { new_email, password } = req.body;

        if (!new_email || !password) {
            return res.status(400).json({ error: 'New email and password are required' });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(new_email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        // Check if email is already in use
        const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [new_email]);
        if (existingUser.rows.length > 0) {
            return res.status(409).json({ error: 'Email is already in use' });
        }

        // Verify password
        const userResult = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
        const validPassword = await bcrypt.compare(password, userResult.rows[0].password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Incorrect password' });
        }

        // Update email and set as unverified
        await pool.query(`
            UPDATE users 
            SET email = $1, email_verified = FALSE, updated_at = CURRENT_TIMESTAMP 
            WHERE id = $2
        `, [new_email, req.user.id]);

        // Generate new verification token
        const crypto = require('crypto');
        const verificationToken = crypto.randomBytes(32).toString('hex');
        const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

        // Delete old tokens and create new one
        await pool.query('DELETE FROM email_verification_tokens WHERE user_id = $1', [req.user.id]);
        await pool.query(
            'INSERT INTO email_verification_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
            [req.user.id, verificationToken, verificationExpires]
        );

        // TODO: Send verification email
        console.log(`[Email Change Verification] Token for ${new_email}: ${verificationToken}`);

        res.json({ success: true, message: 'Email updated. Please verify your new email address.' });
    } catch (error) {
        console.error('Change email error:', error);
        res.status(500).json({ error: 'Failed to change email' });
    }
});

/**
 * GET /api/settings/sessions
 * Get active sessions (refresh tokens)
 */
router.get('/sessions', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');

        const result = await pool.query(`
            SELECT id, ip_address, user_agent, created_at, expires_at,
                   CASE WHEN expires_at > NOW() AND is_revoked = FALSE THEN true ELSE false END as is_active
            FROM refresh_tokens 
            WHERE user_id = $1 AND is_revoked = FALSE
            ORDER BY created_at DESC
        `, [req.user.id]);

        res.json({ sessions: result.rows });
    } catch (error) {
        console.error('Get sessions error:', error);
        res.status(500).json({ error: 'Failed to fetch sessions' });
    }
});

/**
 * DELETE /api/settings/sessions/:id
 * Revoke a specific session
 */
router.delete('/sessions/:id', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;

        const result = await pool.query(
            'UPDATE refresh_tokens SET is_revoked = TRUE WHERE id = $1 AND user_id = $2 RETURNING id',
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Session not found' });
        }

        res.json({ success: true, message: 'Session revoked' });
    } catch (error) {
        console.error('Revoke session error:', error);
        res.status(500).json({ error: 'Failed to revoke session' });
    }
});

/**
 * DELETE /api/settings/sessions
 * Revoke all sessions except current
 */
router.delete('/sessions', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { current_token } = req.body;

        let query = 'UPDATE refresh_tokens SET is_revoked = TRUE WHERE user_id = $1';
        const values = [req.user.id];

        // Optionally keep current session
        if (current_token) {
            const tokenHash = hashToken(current_token);
            query += ' AND token_hash != $2';
            values.push(tokenHash);
        }

        await pool.query(query, values);

        res.json({ success: true, message: 'All other sessions revoked' });
    } catch (error) {
        console.error('Revoke all sessions error:', error);
        res.status(500).json({ error: 'Failed to revoke sessions' });
    }
});

/**
 * GET /api/account/login-activity
 * Get login activity history
 */
router.get('/login-activity', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { limit = 20 } = req.query;

        const result = await pool.query(`
            SELECT * FROM login_activity 
            WHERE user_id = $1 
            ORDER BY created_at DESC 
            LIMIT $2
        `, [req.user.id, parseInt(limit)]);

        res.json({ activity: result.rows });
    } catch (error) {
        console.error('Get login activity error:', error);
        res.status(500).json({ error: 'Failed to fetch login activity' });
    }
});

/**
 * DELETE /api/users/me
 * Delete user account (soft delete)
 */
router.delete('/account', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { password, confirmation } = req.body;

        // Require confirmation
        if (confirmation !== 'DELETE') {
            return res.status(400).json({ error: 'Please type DELETE to confirm account deletion' });
        }

        // Verify password
        const userResult = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);

        if (userResult.rows[0].password_hash) {
            if (!password) {
                return res.status(400).json({ error: 'Password is required' });
            }
            const validPassword = await bcrypt.compare(password, userResult.rows[0].password_hash);
            if (!validPassword) {
                return res.status(401).json({ error: 'Incorrect password' });
            }
        }

        // Soft delete the user
        await pool.query(`
            UPDATE users 
            SET deleted_at = CURRENT_TIMESTAMP, 
                status = 'deleted',
                email = CONCAT('deleted_', id, '_', email)
            WHERE id = $1
        `, [req.user.id]);

        // Revoke all tokens
        await pool.query('UPDATE refresh_tokens SET is_revoked = TRUE WHERE user_id = $1', [req.user.id]);

        // Mark listings as inactive
        await pool.query("UPDATE listings SET status = 'deleted' WHERE user_id = $1", [req.user.id]);

        res.json({ success: true, message: 'Account deleted successfully' });
    } catch (error) {
        console.error('Delete account error:', error);
        res.status(500).json({ error: 'Failed to delete account' });
    }
});

/**
 * POST /api/settings/export-data
 * Request data export (GDPR compliance)
 */
router.post('/export-data', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');

        // Gather user data
        const [
            userData,
            listings,
            savedListings,
            messages,
            meetings
        ] = await Promise.all([
            pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]),
            pool.query('SELECT * FROM listings WHERE user_id = $1', [req.user.id]),
            pool.query('SELECT * FROM saved_listings WHERE user_id = $1', [req.user.id]),
            pool.query('SELECT * FROM messages WHERE sender_id = $1', [req.user.id]),
            pool.query('SELECT * FROM meetings WHERE host_id = $1 OR guest_id = $1', [req.user.id])
        ]);

        const exportData = {
            user: userData.rows[0],
            listings: listings.rows,
            saved_listings: savedListings.rows,
            messages: messages.rows,
            meetings: meetings.rows,
            exported_at: new Date().toISOString()
        };

        // Remove sensitive data
        delete exportData.user.password_hash;

        res.json({
            success: true,
            data: exportData
        });
    } catch (error) {
        console.error('Export data error:', error);
        res.status(500).json({ error: 'Failed to export data' });
    }
});

module.exports = router;
