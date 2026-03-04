import apiClient from './api';

export interface Notification {
    id: number;
    user_id: number;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    link?: string;
    time: string;
}

export const notificationService = {
    /**
     * Get all notifications for the current user
     */
    getNotifications: async (): Promise<Notification[]> => {
        const response: any = await apiClient.get(`/notifications?t=${Date.now()}`);
        // Handle both array and object responses
        if (Array.isArray(response)) return response;
        if (response.notifications && Array.isArray(response.notifications)) return response.notifications;
        return [];
    },

    /**
     * Mark a single notification as read
     */
    markAsRead: async (id: number): Promise<{ success: boolean }> => {
        return await apiClient.put(`/notifications/${id}/read`, {}) as any;
    },

    /**
     * Mark all notifications as read (if the backend supports it, otherwise loop)
     * For now, we'll assume a loop if no bulk endpoint is identified
     */
    markAllAsRead: async (notifications: Notification[]): Promise<void> => {
        const unread = notifications.filter(n => !n.isRead);
        await Promise.all(unread.map(n => apiClient.put(`/notifications/${n.id}/read`, {})));
    }
};
