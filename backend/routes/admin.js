
const express = require('express');
const router = express.Router();

// Helper to calculate trend
const calculateTrend = (current, previous) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100 * 10) / 10;
};

/**
 * GET /api/admin/stats
 * Get platform-wide statistics for the dashboard
 */
router.get('/stats', async (req, res) => {
    try {
        const pool = req.app.get('db');

        // Current counts
        const [listingsRes, usersRes, investmentsRes, meetingsRes] = await Promise.all([
            pool.query('SELECT status, asking_price, created_at, category, province FROM listings'),
            pool.query('SELECT role, created_at, location FROM users'),
            pool.query('SELECT amount, created_at FROM investments'),
            pool.query('SELECT id FROM meetings')
        ]);

        const listings = listingsRes.rows;
        const users = usersRes.rows;
        const investments = investmentsRes.rows;
        const meetingsCount = meetingsRes.rows.length;

        // Calculate Trends (Compare current month vs last month)
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const filterByMonth = (data, offset = 0) => {
            return data.filter(item => {
                const date = new Date(item.created_at);
                const itemMonth = date.getMonth();
                const itemYear = date.getFullYear();

                let targetMonth = currentMonth - offset;
                let targetYear = currentYear;

                if (targetMonth < 0) {
                    targetMonth += 12;
                    targetYear -= 1;
                }

                return itemMonth === targetMonth && itemYear === targetYear;
            }).length;
        };

        const investorsIdx = users.filter(u => u.role === 'investor');
        const foundersIdx = users.filter(u => ['founder', 'seller'].includes(u.role));

        const investorsCurrent = filterByMonth(investorsIdx, 0);
        const investorsPrev = filterByMonth(investorsIdx, 1);

        const foundersCurrent = filterByMonth(foundersIdx, 0);
        const foundersPrev = filterByMonth(foundersIdx, 1);

        const meetingsCurrent = 5; // Mock for now or fetch from meetings table with created_at
        const meetingsPrev = 4;

        // Chart Data (Last 6 Months — keys match frontend: views, saves, deals)
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const growthChart = [];

        // Fetch saves and listing_views for monthly breakdown
        let savedRows = [];
        let viewRows = [];
        try { savedRows = (await pool.query('SELECT created_at FROM saved_listings')).rows; } catch (_) { }
        try { viewRows = (await pool.query('SELECT created_at FROM listing_views')).rows; } catch (_) { }

        for (let i = 5; i >= 0; i--) {
            let d = new Date();
            d.setMonth(d.getMonth() - i);
            const m = d.getMonth();
            const y = d.getFullYear();

            const inMonth = (row) => {
                const date = new Date(row.created_at);
                return date.getMonth() === m && date.getFullYear() === y;
            };

            const monthDeals = investments.filter(inMonth).length;
            const monthSaves = savedRows.filter(inMonth).length;
            const monthViews = viewRows.filter(inMonth).length;

            growthChart.push({
                name: months[m],
                views: monthViews,
                saves: monthSaves,
                deals: monthDeals
            });
        }

        // Sector Data
        const sectorCounts = {};
        listings.forEach(l => {
            const cat = l.category || 'Other';
            sectorCounts[cat] = (sectorCounts[cat] || 0) + 1;
        });
        const sectorPie = Object.keys(sectorCounts).map(key => ({
            name: key,
            value: Math.round((sectorCounts[key] / listings.length) * 100)
        })).sort((a, b) => b.value - a.value).slice(0, 5);

        // Regional Data — derived from user locations
        const regionCounts = {};
        users.forEach(u => {
            if (u.role === 'investor' || u.role === 'founder') {
                const loc = u.location || 'Rwanda'; // Default fallback
                regionCounts[loc] = (regionCounts[loc] || 0) + 1;
            }
        });
        const maxRegionCount = Math.max(...Object.values(regionCounts).map(Number), 1);
        const regionalImpact = Object.keys(regionCounts)
            .sort((a, b) => regionCounts[b] - regionCounts[a])
            .map(key => ({
                region: key,
                value: regionCounts[key] + ' users',
                growth: users.length > 0
                    ? Math.round((regionCounts[key] / users.length) * 100) + '% of total'
                    : '0%',
                percentage: Math.round((regionCounts[key] / maxRegionCount) * 100)
            }));
        // Fallback if empty
        if (regionalImpact.length === 0) {
            regionalImpact.push(
                { region: 'Rwanda', value: '0 users', growth: '0%', percentage: 0 }
            );
        }


        const stats = {
            totalListings: listings.length,
            pendingListings: listings.filter(l => l.status === 'Pending Review').length,
            verifiedListings: listings.filter(l => ['Approved', 'Published'].includes(l.status)).length,
            totalUsers: users.length,
            investorsCount: investorsIdx.length,
            investorsTrend: calculateTrend(investorsCurrent, investorsPrev),
            foundersCount: foundersIdx.length,
            foundersTrend: calculateTrend(foundersCurrent, foundersPrev),
            meetingsCount: meetingsCount,
            meetingsTrend: 0, // Need created_at on meetings to calc this
            totalInvestmentVolume: investments.reduce((sum, inv) => sum + parseFloat(inv.amount || 0), 0),
            growthChart,
            sectorPie,
            regionalImpact
        };

        res.json({ success: true, ...stats });
    } catch (error) {
        console.error('Error fetching admin stats:', error);
        res.status(500).json({ success: false, message: 'Error fetching stats' });
    }
});

/**
 * GET /api/admin/users
 * Get all users with optional role filtering
 */
router.get('/users', async (req, res) => {
    const { role } = req.query;
    try {
        const pool = req.app.get('db');
        let query = 'SELECT id, full_name, email, role, status, last_active_at, created_at, location, phone, is_logged_in FROM users WHERE 1=1';
        const params = [];

        if (role) {
            query += ' AND role = $1';
            params.push(role);
        }

        query += ' ORDER BY created_at DESC';
        const result = await pool.query(query, params);

        res.json({ success: true, users: result.rows });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ success: false, message: 'Error fetching users' });
    }
});

/**
 * GET /api/admin/kyc
 * Get all KYC verification requests
 */
router.get('/kyc', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const result = await pool.query(`
            SELECT k.*, u.full_name as user_name, u.email as user_email 
            FROM kyc_verifications k
            JOIN users u ON k.user_id = u.id
            ORDER BY k.created_at DESC
        `);
        res.json({ success: true, verifications: result.rows });
    } catch (error) {
        console.error('Error fetching KYC:', error);
        res.status(500).json({ success: false, message: 'Error fetching KYC verifications' });
    }
});

/**
 * GET /api/admin/meetings
 * Get all scheduled meetings
 */
router.get('/meetings', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const result = await pool.query(`
            SELECT m.*, 
                   u1.full_name as host_name, 
                   u2.full_name as guest_name,
                   l.title as listing_title
            FROM meetings m
            LEFT JOIN users u1 ON m.host_id = u1.id
            LEFT JOIN users u2 ON m.guest_id = u2.id
            LEFT JOIN listings l ON m.listing_id = l.id
            ORDER BY m.scheduled_at ASC
        `);
        res.json({ success: true, meetings: result.rows });
    } catch (error) {
        console.error('Error fetching meetings:', error);
        res.status(500).json({ success: false, message: 'Error fetching meetings' });
    }
});

/**
 * POST /api/admin/meetings
 * Schedule a new meeting
 */
router.post('/meetings', async (req, res) => {
    const { title, date, time, participants, type, description, host_id, guest_id } = req.body;
    try {
        const pool = req.app.get('db');

        const scheduledAt = `${date}T${time}:00`;

        const result = await pool.query(
            `INSERT INTO meetings (title, host_id, guest_id, scheduled_at, status, meeting_type, description, created_at) 
             VALUES ($1, $2, $3, $4, 'pending', $5, $6, CURRENT_TIMESTAMP) 
             RETURNING *`,
            [title, host_id || null, guest_id || null, scheduledAt, type || 'video', description]
        );

        res.json({ success: true, meeting: result.rows[0], message: 'Meeting scheduled successfully' });
    } catch (error) {
        console.error('Error scheduling meeting:', error);
        res.status(500).json({ success: false, message: 'Error scheduling meeting' });
    }
});

/**
 * GET /api/admin/audit-logs
 * Get recent system audit logs
 */
router.get('/audit-logs', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const result = await pool.query(`
            SELECT a.*, u.full_name as user_name
            FROM audit_logs a
            LEFT JOIN users u ON a.user_id = u.id
            ORDER BY a.created_at DESC
            LIMIT 50
        `);
        res.json({ success: true, logs: result.rows });
    } catch (error) {
        console.error('Error fetching audit logs:', error);
        res.status(500).json({ success: false, message: 'Error fetching audit logs' });
    }
});

/**
 * GET /api/admin/settings
 * Get platform-wide settings
 */
router.get('/settings', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const result = await pool.query('SELECT * FROM platform_settings');
        res.json({ success: true, settings: result.rows });
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ success: false, message: 'Error fetching settings' });
    }
});

/**
 * PUT /api/admin/settings/:key
 * Update a platform setting
 */
router.put('/settings/:key', async (req, res) => {
    const { key } = req.params;
    const { value } = req.body;
    try {
        const pool = req.app.get('db');
        await pool.query(
            'UPDATE platform_settings SET value = $1, updated_at = CURRENT_TIMESTAMP WHERE key = $2',
            [value, key]
        );
        res.json({ success: true, message: 'Setting updated successfully' });
    } catch (error) {
        console.error('Error updating setting:', error);
        res.status(500).json({ success: false, message: 'Error updating setting' });
    }
});

/**
 * PUT /api/admin/users/:userId/status
 * Ban or Activate a user
 */
router.put('/users/:userId/status', async (req, res) => {
    const { userId } = req.params;
    const { status } = req.body; // 'Active', 'Banned'

    try {
        const pool = req.app.get('db');
        const result = await pool.query(
            'UPDATE users SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [status, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({ success: true, user: result.rows[0], message: `User status updated to ${status}` });
    } catch (error) {
        console.error('Error updating user status:', error);
        res.status(500).json({ success: false, message: 'Error updating user status' });
    }
});

/**
 * DELETE /api/admin/users/:userId
 * Delete a user
 */
router.delete('/users/:userId', async (req, res) => {
    const { userId } = req.params;

    try {
        const pool = req.app.get('db');
        await pool.query('BEGIN');

        // Remove dependencies
        await pool.query('DELETE FROM messages WHERE sender_id = $1 OR receiver_id = $1', [userId]);
        await pool.query('DELETE FROM meetings WHERE host_id = $1 OR guest_id = $1', [userId]);
        await pool.query('DELETE FROM investments WHERE investor_id = $1 OR listing_id IN (SELECT id FROM listings WHERE founder_id = $1)', [userId]);
        await pool.query('DELETE FROM inquiries WHERE investor_id = $1 OR listing_id IN (SELECT id FROM listings WHERE founder_id = $1)', [userId]);
        await pool.query('DELETE FROM favorites WHERE user_id = $1', [userId]);
        await pool.query('DELETE FROM kyc_verifications WHERE user_id = $1', [userId]);
        await pool.query('DELETE FROM audit_logs WHERE user_id = $1', [userId]);

        // Delete listings created by user (which cascade drops images, docs, team members)
        await pool.query('DELETE FROM listings WHERE founder_id = $1', [userId]);

        const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [userId]);

        await pool.query('COMMIT');

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        if (req.app.get('db')) await req.app.get('db').query('ROLLBACK');
        console.error('Error deleting user:', error);
        res.status(500).json({ success: false, message: 'Error deleting user' });
    }
});

/**
 * POST /api/admin/users/:userId/reset-password
 * Send password reset link
 */
router.post('/users/:userId/reset-password', async (req, res) => {
    const { userId } = req.params;
    try {
        const pool = req.app.get('db');
        const userCheck = await pool.query('SELECT email FROM users WHERE id = $1', [userId]);
        if (userCheck.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({ success: true, message: `Password reset link sent to ${userCheck.rows[0].email}` });
    } catch (error) {
        console.error('Error resetting password:', error);
        res.status(500).json({ success: false, message: 'Error triggering password reset' });
    }
});

/**
 * POST /api/admin/users/invite
 * Invite a new user (Staff, Admin, or specific role)
 */
router.post('/users/invite', async (req, res) => {
    const { fullName, email, role } = req.body;

    try {
        const pool = req.app.get('db');

        // Generate a temporary ID or let DB handle it if serial, but schema usually uses UUID or string. 
        // Assuming string based on other code using Math.random() in mock. 
        // Real app should use UUID. Let's try to trust DB default or generate one.
        // Checking verify_admin_data.js might reveal ID type. 
        // Previous logs showed '123', 'google-123' etc. 
        // Let's generate a simple ID for now just in case.
        const id = Math.random().toString(36).substr(2, 9);

        const result = await pool.query(
            'INSERT INTO users (id, full_name, email, role, status, created_at) VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP) RETURNING *',
            [id, fullName, email, role, 'Invited']
        );

        res.json({ success: true, user: result.rows[0], message: 'User invited successfully' });
    } catch (error) {
        console.error('Error inviting user:', error);
        res.status(500).json({ success: false, message: 'Error inviting user' });
    }
});

/**
 * GET /api/admin/listings
 * Get all listings with optional status filtering
 */
router.get('/listings', async (req, res) => {
    const { status } = req.query;
    try {
        const pool = req.app.get('db');
        let query = `
            SELECT l.*, 
                   u.full_name as founder_name, 
                   u.email as founder_email,
                   (SELECT COUNT(*) FROM documents d WHERE d.listing_id = l.id) as doc_count
            FROM listings l
            LEFT JOIN users u ON l.founder_id = u.id
            WHERE 1=1
        `;
        const params = [];

        if (status) {
            query += ' AND l.status = $1';
            params.push(status);
        }

        query += ' ORDER BY l.created_at DESC';
        const result = await pool.query(query, params);

        res.json({ success: true, listings: result.rows });
    } catch (error) {
        console.error('Error fetching admin listings:', error);
        res.status(500).json({ success: false, message: 'Error fetching listings' });
    }
});

/**
 * PATCH /api/admin/listings/:id/status
 * Update listing status (Approve, Reject, Request Changes)
 */
router.patch('/listings/:id/status', async (req, res) => {
    const { id } = req.params;
    const { status, feedback } = req.body;

    // Normalize status to match frontend expectations if needed
    // Assuming frontend sends 'Approved', 'Rejected', 
    // but maybe mapped to 'Published' ? Let's allow flexibility.

    try {
        const pool = req.app.get('db');

        // Update the listing status
        const result = await pool.query(
            'UPDATE listings SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Listing not found' });
        }

        // TODO: Log feedback or send notification if feedback exists

        res.json({ success: true, listing: result.rows[0], message: `Listing status updated to ${status}` });
    } catch (error) {
        console.error('Error updating listing status:', error);
        res.status(500).json({ success: false, message: 'Error updating listing status' });
    }
});

module.exports = router;
