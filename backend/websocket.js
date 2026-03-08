const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('./middleware/auth');

/**
 * Initialize WebSocket server with Socket.io
 * @param {Server} httpServer - HTTP server instance
 * @param {Pool} pool - PostgreSQL pool instance
 * @returns {SocketIOServer} Socket.io server instance
 */
function initializeWebSocket(httpServer, pool) {
    const { Server } = require('socket.io');

    const io = new Server(httpServer, {
        cors: {
            origin: [
                'http://localhost:20003',
                'http://localhost:30020',
                process.env.FRONTEND_URL
            ].filter(Boolean),
            methods: ["GET", "POST"],
            credentials: true
        },
        pingTimeout: 60000,
        pingInterval: 25000
    });

    // Track online users
    const onlineUsers = new Map();

    // Authentication middleware
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');

            if (!token) {
                return next(new Error('Authentication required'));
            }

            const decoded = jwt.verify(token, JWT_SECRET);

            // Verify user exists
            const result = await pool.query(
                'SELECT id, email, role, full_name FROM users WHERE id = $1 AND deleted_at IS NULL',
                [decoded.id]
            );

            if (result.rows.length === 0) {
                return next(new Error('User not found'));
            }

            socket.user = result.rows[0];
            next();
        } catch (err) {
            console.error('WebSocket auth error:', err.message);
            next(new Error('Invalid token'));
        }
    });

    io.on('connection', (socket) => {
        const userId = socket.user.id;
        console.log(`User connected: ${userId} (${socket.user.full_name})`);

        // Join user's personal room
        socket.join(`user_${userId}`);

        // Track online status
        onlineUsers.set(userId, {
            socketId: socket.id,
            user: socket.user,
            connectedAt: new Date()
        });

        // Broadcast online status
        io.emit('user_online', { userId, full_name: socket.user.full_name });

        // Update last active
        updateUserActivity(pool, userId);

        // ==================== MESSAGE EVENTS ====================

        // Join conversation room
        socket.on('join_conversation', async (conversationId) => {
            try {
                // Verify user is participant
                const result = await pool.query(
                    'SELECT * FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2 AND left_at IS NULL',
                    [conversationId, userId]
                );

                if (result.rows.length > 0) {
                    socket.join(`conversation_${conversationId}`);
                    console.log(`User ${userId} joined conversation ${conversationId}`);
                }
            } catch (error) {
                console.error('Join conversation error:', error);
            }
        });

        // Leave conversation room
        socket.on('leave_conversation', (conversationId) => {
            socket.leave(`conversation_${conversationId}`);
            console.log(`User ${userId} left conversation ${conversationId}`);
        });

        // Send message
        socket.on('send_message', async (data) => {
            try {
                const { conversation_id, content, attachment_url, attachment_type } = data;

                // Verify user is participant
                const participantCheck = await pool.query(
                    'SELECT * FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2 AND left_at IS NULL',
                    [conversation_id, userId]
                );

                if (participantCheck.rows.length === 0) {
                    return socket.emit('error', { message: 'Not a participant in this conversation' });
                }

                // Insert message
                const messageResult = await pool.query(`
                    INSERT INTO messages (conversation_id, sender_id, content, attachment_url, attachment_type)
                    VALUES ($1, $2, $3, $4, $5)
                    RETURNING *
                `, [conversation_id, userId, content, attachment_url || null, attachment_type || null]);

                const message = messageResult.rows[0];
                message.sender_name = socket.user.full_name;

                // Update conversation timestamp
                await pool.query('UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = $1', [conversation_id]);

                // Broadcast to all participants in the conversation
                io.to(`conversation_${conversation_id}`).emit('new_message', {
                    conversation_id: parseInt(conversation_id),
                    message
                });

                // Get other participants to send push notification
                const otherParticipants = await pool.query(
                    'SELECT user_id FROM conversation_participants WHERE conversation_id = $1 AND user_id != $2 AND left_at IS NULL',
                    [conversation_id, userId]
                );

                // Send notification to offline users
                for (const participant of otherParticipants.rows) {
                    if (!onlineUsers.has(participant.user_id)) {
                        // User is offline - create notification
                        await pool.query(`
                            INSERT INTO notifications (user_id, type, title, message, related_id, related_type)
                            VALUES ($1, 'new_message', 'New Message', $2, $3, 'conversation')
                        `, [participant.user_id, `${socket.user.full_name}: ${content?.substring(0, 50)}...`, conversation_id]);
                    } else {
                        // Send real-time notification
                        io.to(`user_${participant.user_id}`).emit('notification', {
                            type: 'new_message',
                            title: 'New Message',
                            message: `${socket.user.full_name}: ${content?.substring(0, 50)}...`,
                            related_id: conversation_id,
                            related_type: 'conversation'
                        });
                    }
                }
            } catch (error) {
                console.error('Send message error:', error);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        // Typing indicator
        socket.on('typing_start', (conversationId) => {
            socket.to(`conversation_${conversationId}`).emit('user_typing', {
                conversation_id: conversationId,
                user_id: userId,
                user_name: socket.user.full_name
            });
        });

        socket.on('typing_stop', (conversationId) => {
            socket.to(`conversation_${conversationId}`).emit('user_stopped_typing', {
                conversation_id: conversationId,
                user_id: userId
            });
        });

        // Mark messages as read
        socket.on('mark_read', async (conversationId) => {
            try {
                await pool.query(`
                    UPDATE messages 
                    SET read_at = CURRENT_TIMESTAMP 
                    WHERE conversation_id = $1 AND sender_id != $2 AND read_at IS NULL
                `, [conversationId, userId]);

                // Notify other participants that messages were read
                socket.to(`conversation_${conversationId}`).emit('messages_read', {
                    conversation_id: conversationId,
                    read_by: userId
                });
            } catch (error) {
                console.error('Mark read error:', error);
            }
        });

        // ==================== MEETING EVENTS ====================

        // Subscribe to meeting updates
        socket.on('subscribe_meeting', (meetingId) => {
            socket.join(`meeting_${meetingId}`);
        });

        socket.on('unsubscribe_meeting', (meetingId) => {
            socket.leave(`meeting_${meetingId}`);
        });

        // ==================== NOTIFICATION EVENTS ====================

        // Mark notification as read
        socket.on('mark_notification_read', async (notificationId) => {
            try {
                await pool.query(
                    'UPDATE notifications SET read_at = CURRENT_TIMESTAMP WHERE id = $1 AND user_id = $2',
                    [notificationId, userId]
                );
                socket.emit('notification_marked_read', { id: notificationId });
            } catch (error) {
                console.error('Mark notification read error:', error);
            }
        });

        // Mark all notifications as read
        socket.on('mark_all_notifications_read', async () => {
            try {
                await pool.query(
                    'UPDATE notifications SET read_at = CURRENT_TIMESTAMP WHERE user_id = $1 AND read_at IS NULL',
                    [userId]
                );
                socket.emit('all_notifications_marked_read');
            } catch (error) {
                console.error('Mark all notifications read error:', error);
            }
        });

        // ==================== PRESENCE EVENTS ====================

        // Check if user is online
        socket.on('check_online', (targetUserId) => {
            const isOnline = onlineUsers.has(parseInt(targetUserId));
            socket.emit('user_status', { userId: targetUserId, isOnline });
        });

        // Get all online users
        socket.on('get_online_users', () => {
            const onlineUserIds = Array.from(onlineUsers.keys());
            socket.emit('online_users', onlineUserIds);
        });

        // ==================== DISCONNECT ====================

        socket.on('disconnect', () => {
            console.log(`User disconnected: ${userId}`);
            onlineUsers.delete(userId);
            io.emit('user_offline', { userId });
        });

        // Error handling
        socket.on('error', (error) => {
            console.error('Socket error:', error);
        });
    });

    // Helper function to update user activity
    async function updateUserActivity(pool, userId) {
        try {
            await pool.query(
                'UPDATE users SET last_active_at = CURRENT_TIMESTAMP WHERE id = $1',
                [userId]
            );
        } catch (error) {
            console.error('Update user activity error:', error);
        }
    }

    // Utility functions for use in routes
    io.sendToUser = (userId, event, data) => {
        io.to(`user_${userId}`).emit(event, data);
    };

    io.sendToConversation = (conversationId, event, data) => {
        io.to(`conversation_${conversationId}`).emit(event, data);
    };

    io.sendToMeeting = (meetingId, event, data) => {
        io.to(`meeting_${meetingId}`).emit(event, data);
    };

    io.isUserOnline = (userId) => {
        return onlineUsers.has(userId);
    };

    io.getOnlineUsers = () => {
        return Array.from(onlineUsers.keys());
    };

    console.log('WebSocket server initialized');
    return io;
}

module.exports = { initializeWebSocket };
