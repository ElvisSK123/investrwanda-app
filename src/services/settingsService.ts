import apiClient from './api';

export interface UserSettings {
    user_id: number;
    email_notifications: boolean;
    push_notifications: boolean;
    marketing_emails: boolean;
    meeting_reminders: boolean;
    message_notifications: boolean;
    listing_updates: boolean;
    language: string;
    timezone: string;
    currency: string;
    // User profile fields
    full_name: string;
    email: string;
    phone?: string;
    location?: string;
    bio?: string;
    avatar_url?: string;
    email_verified: boolean;
    created_at: string;
}

export interface Session {
    id: number;
    ip_address: string;
    user_agent?: string;
    created_at: string;
    expires_at: string;
    is_active: boolean;
}

export interface LoginActivity {
    id: number;
    user_id: number;
    ip_address: string;
    user_agent?: string;
    status: 'success' | 'failed';
    failure_reason?: string;
    created_at: string;
}

export interface UpdateSettingsData {
    // Profile fields
    full_name?: string;
    phone?: string;
    location?: string;
    bio?: string;
    avatar_url?: string;
    // Notification settings
    email_notifications?: boolean;
    push_notifications?: boolean;
    marketing_emails?: boolean;
    meeting_reminders?: boolean;
    message_notifications?: boolean;
    listing_updates?: boolean;
    // Preferences
    language?: string;
    timezone?: string;
    currency?: string;
}

export const settingsService = {
    /**
     * Get user settings
     */
    getSettings: async (): Promise<UserSettings> => {
        return apiClient.get('/settings') as Promise<UserSettings>;
    },

    /**
     * Update user settings
     */
    updateSettings: async (data: UpdateSettingsData): Promise<UserSettings> => {
        return apiClient.put('/settings', data) as Promise<UserSettings>;
    },

    /**
     * Change password
     */
    changePassword: async (currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
        return apiClient.put('/settings/password', {
            current_password: currentPassword,
            new_password: newPassword
        }) as Promise<{ success: boolean; message: string }>;
    },

    /**
     * Change email (requires password verification)
     */
    changeEmail: async (newEmail: string, password: string): Promise<{ success: boolean; message: string }> => {
        return apiClient.put('/settings/email', {
            new_email: newEmail,
            password
        }) as Promise<{ success: boolean; message: string }>;
    },

    /**
     * Get active sessions
     */
    getSessions: async (): Promise<{ sessions: Session[] }> => {
        return apiClient.get('/settings/sessions') as Promise<{ sessions: Session[] }>;
    },

    /**
     * Revoke a specific session
     */
    revokeSession: async (sessionId: number): Promise<{ success: boolean; message: string }> => {
        return apiClient.delete(`/settings/sessions/${sessionId}`) as Promise<{ success: boolean; message: string }>;
    },

    /**
     * Revoke all sessions except current
     */
    revokeAllSessions: async (currentToken?: string): Promise<{ success: boolean; message: string }> => {
        return apiClient.delete('/settings/sessions', { 
            data: { current_token: currentToken } 
        }) as Promise<{ success: boolean; message: string }>;
    },

    /**
     * Get login activity history
     */
    getLoginActivity: async (limit: number = 20): Promise<{ activity: LoginActivity[] }> => {
        return apiClient.get(`/account/login-activity?limit=${limit}`) as Promise<{ activity: LoginActivity[] }>;
    },

    /**
     * Delete account
     */
    deleteAccount: async (password: string, confirmation: string): Promise<{ success: boolean; message: string }> => {
        return apiClient.delete('/settings/account', {
            data: { password, confirmation }
        }) as Promise<{ success: boolean; message: string }>;
    },

    /**
     * Export user data (GDPR)
     */
    exportData: async (): Promise<{ success: boolean; data: any }> => {
        return apiClient.post('/settings/export-data', {}) as Promise<{ success: boolean; data: any }>;
    }
};
