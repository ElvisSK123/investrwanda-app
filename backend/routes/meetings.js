const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole, optionalAuth } = require('../middleware/auth');

/**
 * GET /api/meetings
 * Get meetings for the current user
 */
router.get('/', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { status, page = 1, limit = 10, upcoming } = req.query;
        const offset = (page - 1) * limit;

        let query = `
            SELECT m.*, 
                   l.title as listing_title,
                   host.full_name as host_name, host.email as host_email, host.avatar_url as host_avatar,
                   guest.full_name as guest_name, guest.email as guest_email, guest.avatar_url as guest_avatar
            FROM meetings m
            LEFT JOIN listings l ON m.listing_id = l.id
            LEFT JOIN users host ON m.host_id = host.id
            LEFT JOIN users guest ON m.guest_id = guest.id
            WHERE (m.host_id = $1 OR m.guest_id = $1)
        `;
        const values = [req.user.id];
        let paramCount = 1;

        if (status) {
            paramCount++;
            query += ` AND m.status = $${paramCount}`;
            values.push(status);
        }

        if (upcoming === 'true') {
            query += ` AND m.scheduled_at > NOW() AND m.status != 'cancelled'`;
        }

        query += ` ORDER BY m.scheduled_at ASC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
        values.push(parseInt(limit), parseInt(offset));

        const result = await pool.query(query, values);

        // Get total count
        const countResult = await pool.query(
            `SELECT COUNT(*) FROM meetings WHERE (host_id = $1 OR guest_id = $1)`,
            [req.user.id]
        );

        res.json({
            meetings: result.rows,
            pagination: {
                total: parseInt(countResult.rows[0].count),
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(countResult.rows[0].count / limit)
            }
        });
    } catch (error) {
        console.error('Get meetings error:', error);
        res.status(500).json({ error: 'Failed to fetch meetings' });
    }
});

/**
 * GET /api/meetings/available/:userId
 * Get available meeting slots for a user (founder)
 */
router.get('/available/:userId', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { userId } = req.params;

        // As a mock/placeholder, we'll just return an empty array for available slots
        // Real implementation would look up the founder's calendar availability
        res.json({ meetings: [] });
    } catch (error) {
        console.error('Get available meetings error:', error);
        res.status(500).json({ error: 'Failed to fetch available meetings' });
    }
});

/**
 * GET /api/meetings/:id
 * Get a specific meeting
 */
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;

        const result = await pool.query(`
            SELECT m.*, 
                   l.title as listing_title, l.cover_image_url as listing_image,
                   host.full_name as host_name, host.email as host_email, host.avatar_url as host_avatar,
                   guest.full_name as guest_name, guest.email as guest_email, guest.avatar_url as guest_avatar
            FROM meetings m
            LEFT JOIN listings l ON m.listing_id = l.id
            LEFT JOIN users host ON m.host_id = host.id
            LEFT JOIN users guest ON m.guest_id = guest.id
            WHERE m.id = $1
        `, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Meeting not found' });
        }

        const meeting = result.rows[0];

        // Check access
        if (meeting.host_id !== req.user.id && meeting.guest_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Get participants
        const participants = await pool.query(`
            SELECT mp.*, u.full_name, u.email, u.avatar_url
            FROM meeting_participants mp
            JOIN users u ON mp.user_id = u.id
            WHERE mp.meeting_id = $1
        `, [id]);

        meeting.participants = participants.rows;

        res.json(meeting);
    } catch (error) {
        console.error('Get meeting error:', error);
        res.status(500).json({ error: 'Failed to fetch meeting' });
    }
});

/**
 * POST /api/meetings
 * Create a new meeting request
 */
router.post('/', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const {
            listing_id,
            host_id,
            guest_id: provided_guest_id,
            guest_email,
            guest_name,
            title,
            description,
            scheduled_at,
            duration_minutes = 30,
            meeting_type = 'video',
            location,
            meeting_link
        } = req.body;

        // Validation
        if (!title || !scheduled_at) {
            return res.status(400).json({ error: 'Title and scheduled time are required' });
        }

        // If no host specified and listing provided, resolve from listing owner
        let actualHostId = host_id;
        if (!actualHostId && listing_id) {
            const listingResult = await pool.query(
                `SELECT COALESCE(founder_id, (SELECT id FROM users WHERE email = founder_email LIMIT 1), (SELECT id FROM users WHERE email = 'investrwanda@gmail.com' LIMIT 1)) as founder_id FROM listings WHERE id = $1`,
                [listing_id]
            );
            if (listingResult.rows.length > 0) {
                actualHostId = listingResult.rows[0].founder_id;
            }
        }

        if (!actualHostId) {
            return res.status(400).json({ error: 'Host is required' });
        }

        // Determine if this is an availability slot (founder creating for themselves without a guest)
        const isAvailabilitySlot = String(actualHostId) === String(req.user.id) && !provided_guest_id && !guest_email;

        // Resolve guest_id if email is provided
        let actualGuestId = isAvailabilitySlot ? null : (provided_guest_id || req.user.id);

        // If the founder is creating the meeting for an investor
        if (String(actualHostId) === String(req.user.id) && guest_email) {
            const guestResult = await pool.query(
                `SELECT id FROM users WHERE email = $1 LIMIT 1`,
                [guest_email]
            );
            if (guestResult.rows.length > 0) {
                actualGuestId = guestResult.rows[0].id;
            } else {
                // Return an error if guest not found or handle gracefully
                // For now, if we cannot find the user, let's just leave actualGuestId as null 
                // but the schema might allow it. Actually, we should probably require the user to exist
                return res.status(404).json({ error: 'Investor with this email not found. Please ensure they are registered.' });
            }
        }

        // Verify scheduled time is in the future
        const scheduledDate = new Date(scheduled_at);
        if (scheduledDate <= new Date()) {
            return res.status(400).json({ error: 'Meeting must be scheduled in the future' });
        }

        const result = await pool.query(`
            INSERT INTO meetings (listing_id, host_id, guest_id, title, description, 
                                  scheduled_at, duration_minutes, meeting_type, location, meeting_link, status)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            RETURNING *
        `, [listing_id || null, actualHostId, actualGuestId, title, description || null,
            scheduled_at, duration_minutes, meeting_type, location || null, meeting_link || null,
        isAvailabilitySlot ? 'available' : 'pending']);

        const meeting = result.rows[0];

        // Add participants
        if (isAvailabilitySlot) {
            // Availability slot - only host is a participant
            await pool.query(`
                INSERT INTO meeting_participants (meeting_id, user_id, response_status)
                VALUES ($1, $2, 'accepted')
            `, [meeting.id, actualHostId]);
        } else {
            // Meeting request - both host and guest are participants
            await pool.query(`
                INSERT INTO meeting_participants (meeting_id, user_id, response_status)
                VALUES ($1, $2, 'pending'), ($1, $3, 'accepted')
            `, [meeting.id, actualHostId, actualGuestId]);
        }

        // Create notification for host (only for real meeting requests, not availability slots)
        if (!isAvailabilitySlot) {
            // Assuming req.user is creating it, if actualHostId == req.user.id, notify guest. Else notify host.
            const userToNotify = (String(actualHostId) === String(req.user.id)) ? actualGuestId : actualHostId;

            try {
                await pool.query(`
                    INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
                    VALUES ($1, 'meeting_request', 'New Meeting Scheduled', $2, $3, 'meeting')
                `, [userToNotify, `${req.user.full_name || 'A user'} scheduled a meeting: ${title}`, meeting.id]);
            } catch (notifErr) {
                console.error('Failed to create meeting notification:', notifErr.message);
            }

            // Emit WebSocket event (if socket available)
            const io = req.app.get('io');
            if (io) {
                io.to(`user_${actualHostId}`).emit('new_meeting_request', meeting);
            }
        }

        res.status(201).json(meeting);
    } catch (error) {
        console.error('Create meeting error:', error);
        res.status(500).json({ error: 'Failed to create meeting' });
    }
});

/**
 * PATCH /api/meetings/:id
 * Update a meeting (reschedule, update details)
 */
router.patch('/:id', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;
        const { title, description, scheduled_at, duration_minutes, meeting_type, location, meeting_link, status } = req.body;

        // Check ownership
        const existingResult = await pool.query(
            'SELECT * FROM meetings WHERE id = $1',
            [id]
        );

        if (existingResult.rows.length === 0) {
            return res.status(404).json({ error: 'Meeting not found' });
        }

        const meeting = existingResult.rows[0];

        // Only host or guest can update
        if (meeting.host_id !== req.user.id && meeting.guest_id !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized to update this meeting' });
        }

        // Build update query
        const updates = [];
        const values = [];
        let paramCount = 0;

        if (title !== undefined) { paramCount++; updates.push(`title = $${paramCount}`); values.push(title); }
        if (description !== undefined) { paramCount++; updates.push(`description = $${paramCount}`); values.push(description); }
        if (scheduled_at !== undefined) { paramCount++; updates.push(`scheduled_at = $${paramCount}`); values.push(scheduled_at); }
        if (duration_minutes !== undefined) { paramCount++; updates.push(`duration_minutes = $${paramCount}`); values.push(duration_minutes); }
        if (meeting_type !== undefined) { paramCount++; updates.push(`meeting_type = $${paramCount}`); values.push(meeting_type); }
        if (location !== undefined) { paramCount++; updates.push(`location = $${paramCount}`); values.push(location); }
        if (meeting_link !== undefined) { paramCount++; updates.push(`meeting_link = $${paramCount}`); values.push(meeting_link); }
        if (status !== undefined) { paramCount++; updates.push(`status = $${paramCount}`); values.push(status); }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        paramCount++;
        values.push(id);

        const result = await pool.query(`
            UPDATE meetings SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
            WHERE id = $${paramCount}
            RETURNING *
        `, values);

        // Notify the other party
        const otherUserId = meeting.host_id === req.user.id ? meeting.guest_id : meeting.host_id;
        try {
            await pool.query(`
                INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
                VALUES ($1, 'meeting_updated', 'Meeting Updated', $2, $3, 'meeting')
            `, [otherUserId, `Meeting "${meeting.title}" has been updated`, meeting.id]);
        } catch (notifErr) {
            console.error('Failed to create update notification:', notifErr.message);
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Update meeting error:', error);
        res.status(500).json({ error: 'Failed to update meeting' });
    }
});

/**
 * POST /api/meetings/:id/respond
 * Accept or decline a meeting request
 */
router.post('/:id/respond', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;
        const { response } = req.body; // 'accepted' or 'declined'

        if (!['accepted', 'declined'].includes(response)) {
            return res.status(400).json({ error: 'Response must be "accepted" or "declined"' });
        }

        // Check if user is the host
        const meetingResult = await pool.query('SELECT * FROM meetings WHERE id = $1', [id]);

        if (meetingResult.rows.length === 0) {
            return res.status(404).json({ error: 'Meeting not found' });
        }

        const meeting = meetingResult.rows[0];

        if (meeting.host_id !== req.user.id) {
            return res.status(403).json({ error: 'Only the host can accept or decline meetings' });
        }

        const newStatus = response === 'accepted' ? 'confirmed' : 'cancelled';

        const result = await pool.query(`
            UPDATE meetings 
            SET status = $1, updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `, [newStatus, id]);

        // Update participant response
        await pool.query(`
            UPDATE meeting_participants 
            SET response_status = $1 
            WHERE meeting_id = $2 AND user_id = $3
        `, [response, id, req.user.id]);

        // Notify the guest
        const notificationTitle = response === 'accepted' ? 'Meeting Confirmed' : 'Meeting Declined';
        const notificationMessage = response === 'accepted'
            ? `Your meeting "${meeting.title}" has been confirmed`
            : `Your meeting "${meeting.title}" has been declined`;

        try {
            await pool.query(`
                INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
                VALUES ($1, 'meeting_response', $2, $3, $4, 'meeting')
            `, [meeting.guest_id, notificationTitle, notificationMessage, id]);
        } catch (notifErr) {
            console.error('Failed to create response notification:', notifErr.message);
        }

        // Emit WebSocket event
        const io = req.app.get('io');
        if (io) {
            io.to(`user_${meeting.guest_id}`).emit('meeting_response', { meeting: result.rows[0], response });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Meeting response error:', error);
        res.status(500).json({ error: 'Failed to respond to meeting' });
    }
});

/**
 * POST /api/meetings/:id/cancel
 * Cancel a meeting
 */
router.post('/:id/cancel', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;
        const { reason } = req.body;

        // Check ownership
        const meetingResult = await pool.query('SELECT * FROM meetings WHERE id = $1', [id]);

        if (meetingResult.rows.length === 0) {
            return res.status(404).json({ error: 'Meeting not found' });
        }

        const meeting = meetingResult.rows[0];

        // Either party can cancel
        if (meeting.host_id !== req.user.id && meeting.guest_id !== req.user.id) {
            return res.status(403).json({ error: 'Not authorized to cancel this meeting' });
        }

        const result = await pool.query(`
            UPDATE meetings 
            SET status = 'cancelled', cancellation_reason = $1, cancelled_by = $2, updated_at = CURRENT_TIMESTAMP
            WHERE id = $3
            RETURNING *
        `, [reason || null, req.user.id, id]);

        // Notify the other party
        const otherUserId = meeting.host_id === req.user.id ? meeting.guest_id : meeting.host_id;
        try {
            await pool.query(`
                INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
                VALUES ($1, 'meeting_cancelled', 'Meeting Cancelled', $2, $3, 'meeting')
            `, [otherUserId, `Meeting "${meeting.title}" has been cancelled`, id]);
        } catch (notifErr) {
            console.error('Failed to create cancel notification:', notifErr.message);
        }

        // Emit WebSocket event
        const io = req.app.get('io');
        if (io) {
            io.to(`user_${otherUserId}`).emit('meeting_cancelled', result.rows[0]);
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Cancel meeting error:', error);
        res.status(500).json({ error: 'Failed to cancel meeting' });
    }
});

/**
 * DELETE /api/meetings/:id
 * Delete a meeting (only if pending or cancelled)
 */
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;

        const meetingResult = await pool.query('SELECT * FROM meetings WHERE id = $1', [id]);

        if (meetingResult.rows.length === 0) {
            return res.status(404).json({ error: 'Meeting not found' });
        }

        const meeting = meetingResult.rows[0];

        // Only creator can delete
        if (meeting.guest_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Not authorized to delete this meeting' });
        }

        // Can only delete pending or cancelled meetings
        if (!['pending', 'cancelled'].includes(meeting.status)) {
            return res.status(400).json({ error: 'Can only delete pending or cancelled meetings' });
        }

        // Delete participants first
        await pool.query('DELETE FROM meeting_participants WHERE meeting_id = $1', [id]);

        // Delete the meeting
        await pool.query('DELETE FROM meetings WHERE id = $1', [id]);

        res.json({ success: true, message: 'Meeting deleted successfully' });
    } catch (error) {
        console.error('Delete meeting error:', error);
        res.status(500).json({ error: 'Failed to delete meeting' });
    }
});

/**
 * GET /api/meetings/upcoming/count
 * Get count of upcoming meetings
 */
router.get('/upcoming/count', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');

        const result = await pool.query(`
            SELECT COUNT(*) as count
            FROM meetings 
            WHERE (host_id = $1 OR guest_id = $1) 
            AND scheduled_at > NOW() 
            AND status IN ('pending', 'confirmed')
        `, [req.user.id]);

        res.json({ count: parseInt(result.rows[0].count) });
    } catch (error) {
        console.error('Get meeting count error:', error);
        res.status(500).json({ error: 'Failed to get meeting count' });
    }
});

/**
 * GET /api/meetings/available/:founderId
 * Get available meeting slots posted by a founder
 */
router.get('/available/:founderId', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { founderId } = req.params;

        const result = await pool.query(`
            SELECT m.*, 
                   host.full_name as host_name, host.email as host_email
            FROM meetings m
            LEFT JOIN users host ON m.host_id = host.id
            WHERE m.host_id = $1 
            AND m.status = 'available' 
            AND m.guest_id IS NULL
            AND m.scheduled_at > NOW()
            ORDER BY m.scheduled_at ASC
        `, [founderId]);

        res.json({ meetings: result.rows });
    } catch (error) {
        console.error('Get available meetings error:', error);
        res.status(500).json({ error: 'Failed to fetch available meetings' });
    }
});

/**
 * POST /api/meetings/:id/book
 * Book an available meeting slot (investor books a founder's availability)
 */
router.post('/:id/book', authenticateToken, async (req, res) => {
    try {
        const pool = req.app.get('db');
        const { id } = req.params;

        // Get the meeting
        const meetingResult = await pool.query('SELECT * FROM meetings WHERE id = $1', [id]);
        if (meetingResult.rows.length === 0) {
            return res.status(404).json({ error: 'Meeting not found' });
        }

        const meeting = meetingResult.rows[0];

        // Must be an available slot
        if (meeting.status !== 'available') {
            return res.status(400).json({ error: 'This meeting slot is no longer available' });
        }

        // Can't book your own slot
        if (parseInt(meeting.host_id) === parseInt(req.user.id)) {
            return res.status(400).json({ error: 'Cannot book your own meeting slot' });
        }

        // Book the slot
        const result = await pool.query(`
            UPDATE meetings 
            SET guest_id = $1, status = 'pending', updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
        `, [req.user.id, id]);

        // Add guest as participant
        await pool.query(`
            INSERT INTO meeting_participants (meeting_id, user_id, response_status)
            VALUES ($1, $2, 'accepted')
            ON CONFLICT (meeting_id, user_id) DO NOTHING
        `, [id, req.user.id]);

        // Notify the host
        try {
            await pool.query(`
                INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
                VALUES ($1, 'meeting_booked', 'Meeting Booked', $2, $3, 'meeting')
            `, [meeting.host_id, `${req.user.full_name || 'An investor'} booked your meeting: ${meeting.title}`, id]);
        } catch (notifErr) {
            console.error('Failed to create booking notification:', notifErr.message);
        }

        // Emit WebSocket event
        const io = req.app.get('io');
        if (io) {
            io.to(`user_${meeting.host_id}`).emit('meeting_booked', result.rows[0]);
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Book meeting error:', error);
        res.status(500).json({ error: 'Failed to book meeting' });
    }
});

module.exports = router;
