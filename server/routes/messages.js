const express = require('express');
const router = express.Router();
const pool = require('../database');

// Send a message
router.post('/', async (req, res) => {
    try {
        const { receiver_id, listing_id, subject, content } = req.body;
        const sender_id = req.user.id;

        if (!receiver_id || !content) {
            return res.status(400).json({ error: 'Receiver and content are required. (Sender ID: ' + sender_id + ')' });
        }

        const result = await pool.query(
            `INSERT INTO messages (sender_id, receiver_id, listing_id, subject, content, is_read)
             VALUES ($1, $2, $3, $4, $5, FALSE) RETURNING *`,
            [sender_id, receiver_id, listing_id, subject, content]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ error: 'Failed to send message' });
    }
});

// Get messages for current user (Inbox/Sent)
router.get('/', async (req, res) => {
    try {
        const userId = req.user.id;
        const { type } = req.query; // 'sent' or 'received' (default)

        let query = '';
        let params = [userId];

        if (type === 'sent') {
            query = `
                SELECT m.*, u.full_name as receiver_name, u.email as receiver_email 
                FROM messages m
                JOIN users u ON m.receiver_id = u.id
                WHERE m.sender_id = $1
                ORDER BY m.created_at DESC`;
        } else {
            // Default to received messages (Inbox)
            query = `
                SELECT m.*, u.full_name as sender_name, u.email as sender_email 
                FROM messages m
                JOIN users u ON m.sender_id = u.id
                WHERE m.receiver_id = $1
                ORDER BY m.created_at DESC`;
        }

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
});

// Mark message as read
router.put('/:id/read', async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Ensure the user is the receiver to mark as read
        const result = await pool.query(
            'UPDATE messages SET is_read = TRUE WHERE id = $1 AND receiver_id = $2 RETURNING *',
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Message not found or not authorized' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Mark read error:', error);
        res.status(500).json({ error: 'Failed to update message' });
    }
});

module.exports = router;
