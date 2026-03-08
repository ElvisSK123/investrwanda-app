import { io, Socket } from 'socket.io-client';

type EventCallback = (...args: any[]) => void;
const BACKEND_WS_URL = process.env.REACT_APP_BACKEND_URL || 'https://investrwanda-app-production.up.railway.app';

class WebSocketService {
    private socket: Socket | null = null;
    private listeners: Map<string, Set<EventCallback>> = new Map();
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;

    /**
     * Connect to WebSocket server
     */
    connect(token: string): Promise<void> {
        return new Promise((resolve, reject) => {
            if (this.socket?.connected) {
                resolve();
                return;
            }

            const envWsUrl = process.env.REACT_APP_BACKEND_URL || import.meta.env.VITE_WS_URL;
            const host = typeof window !== 'undefined' ? window.location.hostname : '';

            // Always use the absolute backend WebSocket URL in production to avoid proxy issues.
            const isLocalhost = host === 'localhost' || host === '127.0.0.1';
            const serverUrl = (!isLocalhost || !envWsUrl || envWsUrl === '/')
                ? BACKEND_WS_URL
                : envWsUrl;

            this.socket = io(serverUrl, {
                auth: { token },
                transports: ['websocket', 'polling'],
                reconnection: true,
                reconnectionAttempts: this.maxReconnectAttempts,
                reconnectionDelay: 1000,
            });

            this.socket.on('connect', () => {
                console.log('WebSocket connected');
                this.reconnectAttempts = 0;
                resolve();
            });

            this.socket.on('connect_error', (error) => {
                console.error('WebSocket connection error:', error.message);
                this.reconnectAttempts++;
                if (this.reconnectAttempts >= this.maxReconnectAttempts) {
                    reject(error);
                }
            });

            this.socket.on('disconnect', (reason) => {
                console.log('WebSocket disconnected:', reason);
            });

            // Re-attach stored listeners
            this.listeners.forEach((callbacks, event) => {
                callbacks.forEach((callback) => {
                    this.socket?.on(event, callback);
                });
            });
        });
    }

    /**
     * Disconnect from WebSocket server
     */
    disconnect(): void {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    /**
     * Check if connected
     */
    isConnected(): boolean {
        return this.socket?.connected ?? false;
    }

    /**
     * Subscribe to an event
     */
    on(event: string, callback: EventCallback): void {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event)!.add(callback);
        this.socket?.on(event, callback);
    }

    /**
     * Unsubscribe from an event
     */
    off(event: string, callback?: EventCallback): void {
        if (callback) {
            this.listeners.get(event)?.delete(callback);
            this.socket?.off(event, callback);
        } else {
            this.listeners.delete(event);
            this.socket?.off(event);
        }
    }

    /**
     * Emit an event
     */
    emit(event: string, ...args: any[]): void {
        this.socket?.emit(event, ...args);
    }

    // ==================== CONVERSATION METHODS ====================

    /**
     * Join a conversation room
     */
    joinConversation(conversationId: number): void {
        this.emit('join_conversation', conversationId);
    }

    /**
     * Leave a conversation room
     */
    leaveConversation(conversationId: number): void {
        this.emit('leave_conversation', conversationId);
    }

    /**
     * Send a message via WebSocket
     */
    sendMessage(conversationId: number, content: string, attachment?: { url: string; type: string }): void {
        this.emit('send_message', {
            conversation_id: conversationId,
            content,
            attachment_url: attachment?.url,
            attachment_type: attachment?.type
        });
    }

    /**
     * Start typing indicator
     */
    startTyping(conversationId: number): void {
        this.emit('typing_start', conversationId);
    }

    /**
     * Stop typing indicator
     */
    stopTyping(conversationId: number): void {
        this.emit('typing_stop', conversationId);
    }

    /**
     * Mark messages as read
     */
    markRead(conversationId: number): void {
        this.emit('mark_read', conversationId);
    }

    // ==================== MEETING METHODS ====================

    /**
     * Subscribe to meeting updates
     */
    subscribeMeeting(meetingId: number): void {
        this.emit('subscribe_meeting', meetingId);
    }

    /**
     * Unsubscribe from meeting updates
     */
    unsubscribeMeeting(meetingId: number): void {
        this.emit('unsubscribe_meeting', meetingId);
    }

    // ==================== NOTIFICATION METHODS ====================

    /**
     * Mark notification as read
     */
    markNotificationRead(notificationId: number): void {
        this.emit('mark_notification_read', notificationId);
    }

    /**
     * Mark all notifications as read
     */
    markAllNotificationsRead(): void {
        this.emit('mark_all_notifications_read');
    }

    // ==================== PRESENCE METHODS ====================

    /**
     * Check if a user is online
     */
    checkOnline(userId: number): void {
        this.emit('check_online', userId);
    }

    /**
     * Get all online users
     */
    getOnlineUsers(): void {
        this.emit('get_online_users');
    }

    // ==================== EVENT LISTENERS ====================

    /**
     * Listen for new messages
     */
    onNewMessage(callback: (data: { conversation_id: number; message: any }) => void): void {
        this.on('new_message', callback);
    }

    /**
     * Listen for typing indicators
     */
    onUserTyping(callback: (data: { conversation_id: number; user_id: number; user_name: string }) => void): void {
        this.on('user_typing', callback);
    }

    /**
     * Listen for stopped typing
     */
    onUserStoppedTyping(callback: (data: { conversation_id: number; user_id: number }) => void): void {
        this.on('user_stopped_typing', callback);
    }

    /**
     * Listen for messages read
     */
    onMessagesRead(callback: (data: { conversation_id: number; read_by: number }) => void): void {
        this.on('messages_read', callback);
    }

    /**
     * Listen for notifications
     */
    onNotification(callback: (data: any) => void): void {
        this.on('notification', callback);
    }

    /**
     * Listen for meeting requests
     */
    onMeetingRequest(callback: (meeting: any) => void): void {
        this.on('new_meeting_request', callback);
    }

    /**
     * Listen for meeting responses
     */
    onMeetingResponse(callback: (data: { meeting: any; response: string }) => void): void {
        this.on('meeting_response', callback);
    }

    /**
     * Listen for meeting cancellations
     */
    onMeetingCancelled(callback: (meeting: any) => void): void {
        this.on('meeting_cancelled', callback);
    }

    /**
     * Listen for user online status
     */
    onUserOnline(callback: (data: { userId: number; full_name: string }) => void): void {
        this.on('user_online', callback);
    }

    /**
     * Listen for user offline status
     */
    onUserOffline(callback: (data: { userId: number }) => void): void {
        this.on('user_offline', callback);
    }

    /**
     * Listen for user status response
     */
    onUserStatus(callback: (data: { userId: number; isOnline: boolean }) => void): void {
        this.on('user_status', callback);
    }
}

// Export singleton instance
export const websocketService = new WebSocketService();
export default websocketService;
