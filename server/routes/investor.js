const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');

/**
 * GET /api/investor/dashboard
 * Get comprehensive dashboard data for an investor
 */
router.get('/dashboard', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');

        // Get various counts in parallel
        const [
            savedCountResult,
            meetingsCountResult,
            unreadMessagesResult,
            recentActivityResult,
            recommendedListingsResult,
            upcomingMeetingsResult
        ] = await Promise.all([
            // Saved listings count
            pool.query('SELECT COUNT(*) FROM saved_listings WHERE user_id = $1', [req.user.id]),
            
            // Upcoming meetings count
            pool.query(`
                SELECT COUNT(*) FROM meetings 
                WHERE (host_id = $1 OR guest_id = $1) 
                AND scheduled_at > NOW() 
                AND status IN ('pending', 'confirmed')
            `, [req.user.id]),
            
            // Unread messages count
            pool.query(`
                SELECT COUNT(*) FROM messages m
                JOIN conversation_participants cp ON m.conversation_id = cp.conversation_id
                WHERE cp.user_id = $1 AND m.sender_id != $1 AND m.read_at IS NULL AND cp.left_at IS NULL
            `, [req.user.id]),
            
            // Recent activity (last 10 items)
            pool.query(`
                SELECT * FROM (
                    SELECT 'saved_listing' as type, sl.created_at, l.title, l.id as related_id
                    FROM saved_listings sl
                    JOIN listings l ON sl.listing_id = l.id
                    WHERE sl.user_id = $1
                    ORDER BY sl.created_at DESC LIMIT 5
                ) saved
                UNION ALL
                SELECT * FROM (
                    SELECT 'meeting' as type, m.created_at, m.title, m.id as related_id
                    FROM meetings m
                    WHERE m.guest_id = $1 OR m.host_id = $1
                    ORDER BY m.created_at DESC LIMIT 5
                ) meetings
                ORDER BY created_at DESC LIMIT 10
            `, [req.user.id]),
            
            // Recommended listings (based on recently viewed categories or random popular ones)
            pool.query(`
                SELECT l.*, u.full_name as owner_name, u.avatar_url as owner_avatar,
                       (SELECT COUNT(*) FROM saved_listings sl WHERE sl.listing_id = l.id) as save_count
                FROM listings l
                LEFT JOIN users u ON l.founder_id = u.id
                WHERE l.status IN ('Published', 'Approved') 
                AND l.founder_id != $1
                AND l.id NOT IN (SELECT listing_id FROM saved_listings WHERE user_id = $1)
                ORDER BY l.views DESC, l.created_at DESC
                LIMIT 6
            `, [req.user.id]),
            
            // Upcoming meetings with details
            pool.query(`
                SELECT m.*, l.title as listing_title,
                       host.full_name as host_name, host.avatar_url as host_avatar,
                       guest.full_name as guest_name, guest.avatar_url as guest_avatar
                FROM meetings m
                LEFT JOIN listings l ON m.listing_id = l.id
                LEFT JOIN users host ON m.host_id = host.id
                LEFT JOIN users guest ON m.guest_id = guest.id
                WHERE (m.host_id = $1 OR m.guest_id = $1)
                AND m.scheduled_at > NOW()
                AND m.status IN ('pending', 'confirmed')
                ORDER BY m.scheduled_at ASC
                LIMIT 5
            `, [req.user.id])
        ]);

        res.json({
            stats: {
                saved_listings: parseInt(savedCountResult.rows[0].count),
                upcoming_meetings: parseInt(meetingsCountResult.rows[0].count),
                unread_messages: parseInt(unreadMessagesResult.rows[0].count)
            },
            recent_activity: recentActivityResult.rows,
            recommended_listings: recommendedListingsResult.rows,
            upcoming_meetings: upcomingMeetingsResult.rows
        });
    } catch (error) {
        console.error('Get investor dashboard error:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard data' });
    }
});

/**
 * GET /api/investor/profile
 * Get investor profile with additional data
 */
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');

        // Get user data
        const userResult = await pool.query(`
            SELECT id, full_name, email, phone, location, bio, avatar_url, 
                   email_verified, created_at, last_login_at
            FROM users WHERE id = $1
        `, [req.user.id]);

        if (userResult.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = userResult.rows[0];

        // Get investor profile
        const profileResult = await pool.query(
            'SELECT * FROM investor_profiles WHERE user_id = $1',
            [req.user.id]
        );

        if (profileResult.rows.length > 0) {
            user.profile = profileResult.rows[0];
        }

        // Get stats
        const [savedCount, meetingsCount, messagesCount] = await Promise.all([
            pool.query('SELECT COUNT(*) FROM saved_listings WHERE user_id = $1', [req.user.id]),
            pool.query('SELECT COUNT(*) FROM meetings WHERE guest_id = $1 OR host_id = $1', [req.user.id]),
            pool.query(`
                SELECT COUNT(*) FROM conversation_participants cp 
                WHERE cp.user_id = $1 AND cp.left_at IS NULL
            `, [req.user.id])
        ]);

        user.stats = {
            saved_listings: parseInt(savedCount.rows[0].count),
            total_meetings: parseInt(meetingsCount.rows[0].count),
            conversations: parseInt(messagesCount.rows[0].count)
        };

        res.json(user);
    } catch (error) {
        console.error('Get investor profile error:', error);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});

/**
 * PUT /api/investor/profile
 * Update investor profile
 */
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { 
            full_name, phone, location, bio, avatar_url,
            investment_interests, min_investment, max_investment, preferred_sectors
        } = req.body;

        // Update user table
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

        // Update investor profile
        const profileUpdates = [];
        const profileValues = [];
        paramCount = 0;

        if (investment_interests !== undefined) { 
            paramCount++; 
            profileUpdates.push(`investment_interests = $${paramCount}`); 
            profileValues.push(Array.isArray(investment_interests) ? investment_interests : [investment_interests]); 
        }
        if (min_investment !== undefined) { paramCount++; profileUpdates.push(`min_investment = $${paramCount}`); profileValues.push(min_investment); }
        if (max_investment !== undefined) { paramCount++; profileUpdates.push(`max_investment = $${paramCount}`); profileValues.push(max_investment); }
        if (preferred_sectors !== undefined) { 
            paramCount++; 
            profileUpdates.push(`preferred_sectors = $${paramCount}`); 
            profileValues.push(Array.isArray(preferred_sectors) ? preferred_sectors : [preferred_sectors]); 
        }

        if (profileUpdates.length > 0) {
            paramCount++;
            profileValues.push(req.user.id);
            
            // Upsert investor profile
            await pool.query(`
                INSERT INTO investor_profiles (user_id, investment_interests, min_investment, max_investment, preferred_sectors)
                VALUES ($${paramCount}, $1, $2, $3, $4)
                ON CONFLICT (user_id) DO UPDATE SET
                ${profileUpdates.join(', ')}, updated_at = CURRENT_TIMESTAMP
            `, profileValues);
        }

        // Return updated profile
        const result = await pool.query(`
            SELECT u.*, ip.investment_interests, ip.min_investment, ip.max_investment, ip.preferred_sectors
            FROM users u
            LEFT JOIN investor_profiles ip ON u.id = ip.user_id
            WHERE u.id = $1
        `, [req.user.id]);

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Update investor profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

/**
 * GET /api/investor/recommended
 * Get personalized listing recommendations
 */
router.get('/recommended', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { limit = 12, page = 1 } = req.query;
        const offset = (page - 1) * limit;

        // Get user's investment profile
        const profileResult = await pool.query(
            'SELECT preferred_sectors, min_investment, max_investment FROM investor_profiles WHERE user_id = $1',
            [req.user.id]
        );

        let query = `
            SELECT l.*, u.full_name as owner_name, u.avatar_url as owner_avatar,
                   CASE WHEN sl.id IS NOT NULL THEN true ELSE false END as is_saved
            FROM listings l
            LEFT JOIN users u ON l.founder_id = u.id
            LEFT JOIN saved_listings sl ON l.id = sl.listing_id AND sl.user_id = $1
            WHERE l.status IN ('Published', 'Approved') AND l.founder_id != $1
        `;
        const values = [req.user.id];
        let paramCount = 1;

        // Add personalization based on profile
        if (profileResult.rows.length > 0) {
            const profile = profileResult.rows[0];
            
            if (profile.preferred_sectors && profile.preferred_sectors.length > 0) {
                paramCount++;
                query += ` AND l.category = ANY($${paramCount})`;
                values.push(profile.preferred_sectors);
            }
            
            if (profile.min_investment) {
                paramCount++;
                query += ` AND l.price >= $${paramCount}`;
                values.push(profile.min_investment);
            }
            
            if (profile.max_investment) {
                paramCount++;
                query += ` AND l.price <= $${paramCount}`;
                values.push(profile.max_investment);
            }
        }

        query += ` ORDER BY l.views DESC, l.created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
        values.push(parseInt(limit), parseInt(offset));

        const result = await pool.query(query, values);

        res.json({
            listings: result.rows,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get recommended listings error:', error);
        res.status(500).json({ error: 'Failed to fetch recommendations' });
    }
});

/**
 * POST /api/investor/track-view
 * Track a listing view for analytics
 */
router.post('/track-view', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { listing_id, source } = req.body;

        if (!listing_id) {
            return res.status(400).json({ error: 'Listing ID is required' });
        }

        // Check if already viewed today
        const existingView = await pool.query(`
            SELECT id FROM listing_views 
            WHERE listing_id = $1 AND user_id = $2 AND created_at > NOW() - INTERVAL '24 hours'
        `, [listing_id, req.user.id]);

        if (existingView.rows.length === 0) {
            // Insert view record
            await pool.query(
                'INSERT INTO listing_views (listing_id, user_id, referrer, ip_address) VALUES ($1, $2, $3, $4)',
                [listing_id, req.user.id, source || 'direct', req.ip]
            );

            // Update listing view count
            await pool.query(
                'UPDATE listings SET views = COALESCE(views, 0) + 1 WHERE id = $1',
                [listing_id]
            );
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Track view error:', error);
        res.status(500).json({ error: 'Failed to track view' });
    }
});

module.exports = router;
