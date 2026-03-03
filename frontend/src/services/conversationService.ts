import apiClient from './api';

export interface ConversationMessage {
    id: number;
    conversation_id: number;
    sender_id: number;
    content: string;
    attachment_url?: string;
    attachment_type?: string;
    read_at?: string;
    created_at: string;
    sender_name?: string;
    sender_avatar?: string;
}

export interface Conversation {
    id: number;
    listing_id?: number;
    created_at: string;
    updated_at: string;
    // Joined fields
    other_user_id: number;
    other_user_name: string;
    other_user_avatar?: string;
    other_user_email?: string;
    listing_title?: string;
    listing_company?: string;
    unread_count: number;
    last_message?: string;
    last_message_at?: string;
    is_new?: boolean;
    messages?: ConversationMessage[];
    participants?: ConversationParticipant[];
    message_count?: number;
    pagination?: {
        total: number;
        page: number;
        limit: number;
        pages: number;
    };
}

export interface ConversationParticipant {
    id: number;
    conversation_id: number;
    user_id: number;
    full_name: string;
    email: string;
    avatar_url?: string;
    joined_at: string;
    left_at?: string;
}

export interface ConversationsResponse {
    conversations: Conversation[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        pages: number;
    };
}

export interface MessagesResponse {
    messages: ConversationMessage[];
    pagination: {
        page: number;
        limit: number;
    };
}

export const conversationService = {
    /**
     * Get all conversations for the current user
     */
    getConversations: async (params?: {
        page?: number;
        limit?: number;
        unread_only?: boolean;
    }): Promise<ConversationsResponse> => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.unread_only) queryParams.append('unread_only', 'true');
        
        const query = queryParams.toString();
        return apiClient.get(`/conversations${query ? `?${query}` : ''}`) as Promise<ConversationsResponse>;
    },

    /**
     * Get a specific conversation with messages
     */
    getConversation: async (id: number, params?: { 
        page?: number; 
        limit?: number 
    }): Promise<Conversation> => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        
        const query = queryParams.toString();
        return apiClient.get(`/conversations/${id}${query ? `?${query}` : ''}`) as Promise<Conversation>;
    },

    /**
     * Create a new conversation or get existing one
     */
    createConversation: async (data: {
        participant_id?: number;
        listing_id?: number;
        initial_message?: string;
    }): Promise<Conversation> => {
        return apiClient.post('/conversations', data) as Promise<Conversation>;
    },

    /**
     * Get messages for a conversation (paginated)
     */
    getMessages: async (conversationId: number, params?: {
        page?: number;
        limit?: number;
        before?: string;
    }): Promise<MessagesResponse> => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.before) queryParams.append('before', params.before);
        
        const query = queryParams.toString();
        return apiClient.get(`/conversations/${conversationId}/messages${query ? `?${query}` : ''}`) as Promise<MessagesResponse>;
    },

    /**
     * Send a message in a conversation
     */
    sendMessage: async (conversationId: number, data: {
        content?: string;
        attachment_url?: string;
        attachment_type?: string;
    }): Promise<ConversationMessage> => {
        return apiClient.post(`/conversations/${conversationId}/messages`, data) as Promise<ConversationMessage>;
    },

    /**
     * Mark all messages in a conversation as read
     */
    markAsRead: async (conversationId: number): Promise<{ success: boolean; messages_read: number }> => {
        return apiClient.patch(`/conversations/${conversationId}/read`, {}) as Promise<{ success: boolean; messages_read: number }>;
    },

    /**
     * Leave a conversation
     */
    leaveConversation: async (conversationId: number): Promise<{ success: boolean; message: string }> => {
        return apiClient.post(`/conversations/${conversationId}/leave`, {}) as Promise<{ success: boolean; message: string }>;
    },

    /**
     * Get total unread message count
     */
    getUnreadCount: async (): Promise<{ count: number }> => {
        return apiClient.get('/conversations/unread/count') as Promise<{ count: number }>;
    }
};
