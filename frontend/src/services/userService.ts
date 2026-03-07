import apiClient from './api';
import { User } from '../types';

export const userService = {
    /**
     * Update user profile information
     */
    updateProfile: async (data: any): Promise<User> => {
        // Map 'name' to 'full_name' for backend compatibility if needed
        const payload = { ...data };
        if (payload.name && !payload.full_name) {
            payload.full_name = payload.name;
        }

        const response = await apiClient.put('/auth/me', payload) as any;
        const updatedUser = response.user || response;

        // Sync with local storage
        const currentStored = localStorage.getItem('invest_rwanda_user') || localStorage.getItem('user');
        if (currentStored) {
            const parsed = JSON.parse(currentStored);
            const synced = { ...parsed, ...updatedUser };
            localStorage.setItem('invest_rwanda_user', JSON.stringify(synced));
            localStorage.setItem('user', JSON.stringify(synced));
        }

        return updatedUser;
    },

    /**
     * Change user password
     */
    changePassword: async (currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
        return await apiClient.post('/auth/change-password', {
            currentPassword,
            newPassword
        }) as any;
    },

    /**
     * Delete user account
     */
    deleteAccount: async (): Promise<{ success: boolean }> => {
        return await apiClient.delete('/auth/me') as any;
    },

    /**
     * Sign out the user
     */
    signOut: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('invest_rwanda_token');
        localStorage.removeItem('invest_rwanda_user');
        window.location.href = '/auth'; // Redirect to auth page as per current app structure
    },

    /**
     * Upload user avatar
     */
    uploadAvatar: async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append('images', file); // Backend expects "images" field

        const response = await fetch(`${apiClient.defaults.baseURL?.replace('/api', '')}/api/upload/images`, {
            method: 'POST',
            body: formData,
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token') || localStorage.getItem('invest_rwanda_token')}`
            }
        });

        const result = await response.json();
        if (result.success && result.files && result.files.length > 0) {
            return result.files[0].url;
        }
        throw new Error(result.message || 'Failed to upload avatar');
    }
};
