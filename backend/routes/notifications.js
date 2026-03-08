const express = require('express');
const router = express.Router();

// Get notifications for the authenticated user
router.get('/', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const userId = req.user.id;

        // Ensure notifications table exists (or use a simple mock if not ready)
        // ideally we join with a notifications table. 
        // For now, let's assume a 'notifications' table exists or return mock data if not.

        // Check if table exists
        const tableCheck = await pool.query(`
            SELECT EXISTS (
                SELECT 1 FROM information_schema.tables
                WHERE table_schema = DATABASE()
                AND table_name = 'notifications'
            ) AS table_exists;
        `);

        if (!tableCheck.rows[0].table_exists) {
            // Create table if it doesn't exist
            await pool.query(`
                CREATE TABLE IF NOT EXISTS notifications (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    user_id INT,
                    title VARCHAR(255) NOT NULL,
                    message TEXT NOT NULL,
                    type VARCHAR(50) DEFAULT 'info',
                    is_read TINYINT(1) DEFAULT 0,
                    link VARCHAR(255),
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `);

            // Seed some data for the user
            await pool.query(`
                INSERT INTO notifications (user_id, title, message, type, created_at)
                VALUES 
                ($1, 'Welcome to InvestRwanda', 'Complete your profile to start investing.', 'welcome', NOW()),
                ($1, 'New Opportunity', 'A new Tech startup in Kigali is looking for funding.', 'opportunity', NOW() - INTERVAL '1 day')
            `, [userId]);
        }

        const result = await pool.query(
            'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20',
            [userId]
        );

        // Format time to be "2 hours ago" etc.
        const notifications = result.rows.map(n => ({
            id: n.id,
            title: n.title,
            message: n.message,
            type: n.type,
            time: new Date(n.created_at).toLocaleDateString(), // Simplify for now
            isRead: n.is_read,
            link: n.link
        }));

        res.json(notifications);
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ error: 'Failed to fetch notifications' });
    }
});

// Mark notification as read
router.put('/:id/read', async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;
        const userId = req.user.id;

        await pool.query(
            'UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2',
            [id, userId]
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Mark read error:', error);
        res.status(500).json({ error: 'Failed to mark notification as read' });
    }
});

module.exports = router;
