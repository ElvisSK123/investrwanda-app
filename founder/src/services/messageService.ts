import apiClient from './api';

export interface Message {
    id: number;
    sender_id: number;
    receiver_id: number;
    listing_id?: number;
    subject: string;
    content: string;
    is_read: boolean;
    created_at: string;
    sender_name?: string;
    sender_email?: string;
    receiver_name?: string;
    receiver_email?: string;
}

export const messageService = {
    /**
     * Send a message to a user
     */
    sendMessage: async (data: { receiver_id: number, listing_id?: string, subject: string, content: string }): Promise<Message> => {
        const response: any = await apiClient.post('/messages', data);
        return response;
    },

    /**
     * Get messages (Inbox or Sent)
     */
    getMessages: async (type: 'received' | 'sent' = 'received'): Promise<Message[]> => {
        const response: any = await apiClient.get(`/messages?type=${type}`);
        // Ensure response is an array, handling potential wrapper objects
        if (Array.isArray(response)) return response;
        if (response.messages && Array.isArray(response.messages)) return response.messages;
        return [];
    },

    /**
     * Mark a message as read
     */
    markAsRead: async (id: number): Promise<Message> => {
        const response: any = await apiClient.put(`/messages/${id}/read`, {});
        return response;
    }
};
