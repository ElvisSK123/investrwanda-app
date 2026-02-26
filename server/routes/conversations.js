const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

/**
 * GET /api/conversations
 * Get all conversations for the current user
 */
router.get('/', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { page = 1, limit = 20, unread_only } = req.query;
        const offset = (page - 1) * limit;

        let query = `
            SELECT DISTINCT ON (c.id) c.*,
                   u.id as other_user_id,
                   u.full_name as other_user_name,
                   u.avatar_url as other_user_avatar,
                   u.email as other_user_email,
                   l.title as listing_title,
                   (SELECT COUNT(*) FROM messages m 
                    WHERE m.conversation_id = c.id 
                    AND m.sender_id != $1 
                    AND m.read_at IS NULL) as unread_count,
                   (SELECT content FROM messages m 
                    WHERE m.conversation_id = c.id 
                    ORDER BY m.created_at DESC LIMIT 1) as last_message,
                   (SELECT created_at FROM messages m 
                    WHERE m.conversation_id = c.id 
                    ORDER BY m.created_at DESC LIMIT 1) as last_message_at
            FROM conversations c
            JOIN conversation_participants cp ON c.id = cp.conversation_id
            JOIN conversation_participants cp2 ON c.id = cp2.conversation_id AND cp2.user_id != $1
            JOIN users u ON cp2.user_id = u.id
            LEFT JOIN listings l ON c.listing_id = l.id
            WHERE cp.user_id = $1 AND cp.left_at IS NULL
        `;

        const values = [req.user.id];
        let paramCount = 1;

        if (unread_only === 'true') {
            query += ` HAVING (SELECT COUNT(*) FROM messages m 
                       WHERE m.conversation_id = c.id 
                       AND m.sender_id != $1 
                       AND m.read_at IS NULL) > 0`;
        }

        query += ` ORDER BY c.id, (SELECT created_at FROM messages m 
                    WHERE m.conversation_id = c.id 
                    ORDER BY m.created_at DESC LIMIT 1) DESC NULLS LAST
                   LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
        values.push(parseInt(limit), parseInt(offset));

        const result = await pool.query(query, values);

        // Get total count
        const countResult = await pool.query(`
            SELECT COUNT(DISTINCT c.id) 
            FROM conversations c
            JOIN conversation_participants cp ON c.id = cp.conversation_id
            WHERE cp.user_id = $1 AND cp.left_at IS NULL
        `, [req.user.id]);

        res.json({
            conversations: result.rows,
            pagination: {
                total: parseInt(countResult.rows[0].count),
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(countResult.rows[0].count / limit)
            }
        });
    } catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({ error: 'Failed to fetch conversations' });
    }
});

/**
 * GET /api/conversations/:id
 * Get a specific conversation with messages
 */
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;
        const { page = 1, limit = 50 } = req.query;
        const offset = (page - 1) * limit;

        // Verify user is participant
        const participantCheck = await pool.query(
            'SELECT * FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2 AND left_at IS NULL',
            [id, req.user.id]
        );

        if (participantCheck.rows.length === 0) {
            return res.status(403).json({ error: 'You are not a participant in this conversation' });
        }

        // Get conversation details
        const conversationResult = await pool.query(`
            SELECT c.*, l.title as listing_title, l.cover_image_url as listing_image
            FROM conversations c
            LEFT JOIN listings l ON c.listing_id = l.id
            WHERE c.id = $1
        `, [id]);

        if (conversationResult.rows.length === 0) {
            return res.status(404).json({ error: 'Conversation not found' });
        }

        const conversation = conversationResult.rows[0];

        // Get participants
        const participantsResult = await pool.query(`
            SELECT cp.*, u.id as user_id, u.full_name, u.email, u.avatar_url
            FROM conversation_participants cp
            JOIN users u ON cp.user_id = u.id
            WHERE cp.conversation_id = $1
        `, [id]);

        conversation.participants = participantsResult.rows;

        // Get messages (newest first, then reverse for display)
        const messagesResult = await pool.query(`
            SELECT m.*, u.full_name as sender_name, u.avatar_url as sender_avatar
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.conversation_id = $1
            ORDER BY m.created_at DESC
            LIMIT $2 OFFSET $3
        `, [id, parseInt(limit), parseInt(offset)]);

        // Reverse to show oldest first in the batch
        conversation.messages = messagesResult.rows.reverse();

        // Mark messages as read
        await pool.query(`
            UPDATE messages 
            SET read_at = CURRENT_TIMESTAMP 
            WHERE conversation_id = $1 AND sender_id != $2 AND read_at IS NULL
        `, [id, req.user.id]);

        // Get total message count
        const countResult = await pool.query(
            'SELECT COUNT(*) FROM messages WHERE conversation_id = $1',
            [id]
        );

        conversation.message_count = parseInt(countResult.rows[0].count);
        conversation.pagination = {
            total: parseInt(countResult.rows[0].count),
            page: parseInt(page),
            limit: parseInt(limit),
            pages: Math.ceil(countResult.rows[0].count / limit)
        };

        res.json(conversation);
    } catch (error) {
        console.error('Get conversation error:', error);
        res.status(500).json({ error: 'Failed to fetch conversation' });
    }
});

/**
 * POST /api/conversations
 * Create a new conversation or get existing one
 */
router.post('/', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
    let { participant_id, listing_id, initial_message } = req.body;

        // If no participant_id provided, resolve from listing's founder
        if (!participant_id && listing_id) {
            const listingResult = await pool.query(
                `SELECT COALESCE(founder_id, (SELECT id FROM users WHERE email = founder_email LIMIT 1), (SELECT id FROM users WHERE email = 'investrwanda@gmail.com' LIMIT 1)) as founder_id FROM listings WHERE id = $1`,
                [listing_id]
            );
            if (listingResult.rows.length > 0 && listingResult.rows[0].founder_id) {
                participant_id = listingResult.rows[0].founder_id;
            }
        }

        if (!participant_id) {
            return res.status(400).json({ error: 'Participant ID is required' });
        }

        // Can't start conversation with yourself
        if (parseInt(participant_id) === req.user.id) {
            return res.status(400).json({ error: 'Cannot start a conversation with yourself' });
        }

        // Verify the other user exists
        const userCheck = await pool.query('SELECT id, full_name FROM users WHERE id = $1', [participant_id]);
        if (userCheck.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Check if conversation already exists between these users (for the same listing if provided)
        let existingQuery = `
            SELECT c.id FROM conversations c
            JOIN conversation_participants cp1 ON c.id = cp1.conversation_id AND cp1.user_id = $1
            JOIN conversation_participants cp2 ON c.id = cp2.conversation_id AND cp2.user_id = $2
        `;
        const existingValues = [req.user.id, participant_id];

        if (listing_id) {
            existingQuery += ` WHERE c.listing_id = $3`;
            existingValues.push(listing_id);
        } else {
            existingQuery += ` WHERE c.listing_id IS NULL`;
        }

        const existingConv = await pool.query(existingQuery, existingValues);

        let conversationId;
        let isNew = false;

        if (existingConv.rows.length > 0) {
            conversationId = existingConv.rows[0].id;
        } else {
            // Create new conversation
            isNew = true;
            const convResult = await pool.query(
                'INSERT INTO conversations (listing_id) VALUES ($1) RETURNING id',
                [listing_id || null]
            );
            conversationId = convResult.rows[0].id;

            // Add participants
            await pool.query(`
                INSERT INTO conversation_participants (conversation_id, user_id)
                VALUES ($1, $2), ($1, $3)
            `, [conversationId, req.user.id, participant_id]);
        }

        // Send initial message if provided
        if (initial_message) {
            const messageResult = await pool.query(`
                INSERT INTO messages (conversation_id, sender_id, content)
                VALUES ($1, $2, $3)
                RETURNING *
            `, [conversationId, req.user.id, initial_message]);

            // Update conversation timestamp
            await pool.query('UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = $1', [conversationId]);

            // Create notification for recipient (non-fatal)
            try {
                await pool.query(`
                    INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
                    VALUES ($1, 'new_message', 'New Message', $2, $3, 'conversation')
                `, [participant_id, `${req.user.full_name || 'Someone'} sent you a message`, conversationId]);
            } catch (notifErr) {
                console.error('Failed to create message notification:', notifErr.message);
            }

            // Emit WebSocket event
            const io = req.app.get('io');
            if (io) {
                io.to(`user_${participant_id}`).emit('new_message', {
                    conversation_id: conversationId,
                    message: messageResult.rows[0]
                });
            }
        }

        // Fetch and return the conversation
        const result = await pool.query(`
            SELECT c.*, 
                   u.id as other_user_id,
                   u.full_name as other_user_name,
                   u.avatar_url as other_user_avatar,
                   l.title as listing_title
            FROM conversations c
            JOIN conversation_participants cp ON c.id = cp.conversation_id AND cp.user_id != $1
            JOIN users u ON cp.user_id = u.id
            LEFT JOIN listings l ON c.listing_id = l.id
            WHERE c.id = $2
        `, [req.user.id, conversationId]);

        res.status(isNew ? 201 : 200).json({
            ...result.rows[0],
            is_new: isNew
        });
    } catch (error) {
        console.error('Create conversation error:', error);
        res.status(500).json({ error: 'Failed to create conversation' });
    }
});

/**
 * GET /api/conversations/:id/messages
 * Get messages for a conversation
 */
router.get('/:id/messages', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;
        const { page = 1, limit = 50, before } = req.query;
        const offset = (page - 1) * limit;

        // Verify user is participant
        const participantCheck = await pool.query(
            'SELECT * FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2 AND left_at IS NULL',
            [id, req.user.id]
        );

        if (participantCheck.rows.length === 0) {
            return res.status(403).json({ error: 'You are not a participant in this conversation' });
        }

        let query = `
            SELECT m.*, u.full_name as sender_name, u.avatar_url as sender_avatar
            FROM messages m
            JOIN users u ON m.sender_id = u.id
            WHERE m.conversation_id = $1
        `;
        const values = [id];
        let paramCount = 1;

        if (before) {
            paramCount++;
            query += ` AND m.created_at < $${paramCount}`;
            values.push(before);
        }

        query += ` ORDER BY m.created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
        values.push(parseInt(limit), parseInt(offset));

        const result = await pool.query(query, values);

        res.json({
            messages: result.rows.reverse(),
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
});

/**
 * POST /api/conversations/:id/messages
 * Send a message in a conversation
 */
router.post('/:id/messages', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;
        const { content, attachment_url, attachment_type } = req.body;

        if (!content && !attachment_url) {
            return res.status(400).json({ error: 'Message content or attachment is required' });
        }

        // Verify user is participant
        const participantCheck = await pool.query(
            'SELECT * FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2 AND left_at IS NULL',
            [id, req.user.id]
        );

        if (participantCheck.rows.length === 0) {
            return res.status(403).json({ error: 'You are not a participant in this conversation' });
        }

        // Create message
        const result = await pool.query(`
            INSERT INTO messages (conversation_id, sender_id, content, attachment_url, attachment_type)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `, [id, req.user.id, content || null, attachment_url || null, attachment_type || null]);

        const message = result.rows[0];

        // Get sender info
        const senderResult = await pool.query(
            'SELECT full_name, avatar_url FROM users WHERE id = $1',
            [req.user.id]
        );
        message.sender_name = senderResult.rows[0].full_name;
        message.sender_avatar = senderResult.rows[0].avatar_url;

        // Update conversation timestamp
        await pool.query('UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = $1', [id]);

        // Get other participants to notify
        const otherParticipants = await pool.query(
            'SELECT user_id FROM conversation_participants WHERE conversation_id = $1 AND user_id != $2 AND left_at IS NULL',
            [id, req.user.id]
        );

        // Notify other participants
        for (const participant of otherParticipants.rows) {
            try {
                await pool.query(`
                    INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
                    VALUES ($1, 'new_message', 'New Message', $2, $3, 'conversation')
                `, [participant.user_id, `${message.sender_name}: ${content?.substring(0, 50)}...`, id]);
            } catch (notifErr) {
                console.error('Failed to create message notification for participant', participant.user_id, notifErr.message);
            }

            // Emit WebSocket event
            const io = req.app.get('io');
            if (io) {
                io.to(`user_${participant.user_id}`).emit('new_message', {
                    conversation_id: parseInt(id),
                    message
                });
            }
        }

        res.status(201).json(message);
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ error: 'Failed to send message' });
    }
});

/**
 * PATCH /api/conversations/:id/read
 * Mark all messages in conversation as read
 */
router.patch('/:id/read', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;

        // Verify user is participant
        const participantCheck = await pool.query(
            'SELECT * FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2',
            [id, req.user.id]
        );

        if (participantCheck.rows.length === 0) {
            return res.status(403).json({ error: 'You are not a participant in this conversation' });
        }

        // Mark all messages as read
        const result = await pool.query(`
            UPDATE messages 
            SET read_at = CURRENT_TIMESTAMP 
            WHERE conversation_id = $1 AND sender_id != $2 AND read_at IS NULL
            RETURNING id
        `, [id, req.user.id]);

        res.json({ success: true, messages_read: result.rows.length });
    } catch (error) {
        console.error('Mark read error:', error);
        res.status(500).json({ error: 'Failed to mark messages as read' });
    }
});

/**
 * POST /api/conversations/:id/leave
 * Leave a conversation
 */
router.post('/:id/leave', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;

        await pool.query(
            'UPDATE conversation_participants SET left_at = CURRENT_TIMESTAMP WHERE conversation_id = $1 AND user_id = $2',
            [id, req.user.id]
        );

        res.json({ success: true, message: 'Left conversation' });
    } catch (error) {
        console.error('Leave conversation error:', error);
        res.status(500).json({ error: 'Failed to leave conversation' });
    }
});

/**
 * GET /api/conversations/unread/count
 * Get total unread message count
 */
router.get('/unread/count', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');

        const result = await pool.query(`
            SELECT COUNT(*) as count
            FROM messages m
            JOIN conversation_participants cp ON m.conversation_id = cp.conversation_id
            WHERE cp.user_id = $1 
            AND cp.left_at IS NULL
            AND m.sender_id != $1 
            AND m.read_at IS NULL
        `, [req.user.id]);

        res.json({ count: parseInt(result.rows[0].count) });
    } catch (error) {
        console.error('Get unread count error:', error);
        res.status(500).json({ error: 'Failed to get unread count' });
    }
});

module.exports = router;
