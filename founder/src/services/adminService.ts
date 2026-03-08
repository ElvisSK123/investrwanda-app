
import apiClient from './api';

// Helper for auth token (can be enhanced with real auth context later)
const getUserInfo = () => JSON.parse(localStorage.getItem('user') || '{}');

export const adminService = {
    getCurrentUser: async () => {
        try {
            const response = await apiClient.get('/auth/me') as any;
            return response.user || response;
        } catch (error) {
            console.warn('Failed to fetch current user, falling back to local storage');
            return getUserInfo();
        }
    },
    getStats: async () => {
        try {
            const response = await apiClient.get('/admin/stats', { params: { t: Date.now() } }) as any;
            return response;
        } catch (error: any) {
            return { success: false, message: error.response?.data?.message || 'Failed to fetch stats' };
        }
    },

    getUsers: async (role?: string) => {
        try {
            const response = await apiClient.get('/admin/users', { params: { role, t: Date.now() } }) as any;
            return response;
        } catch (error: any) {
            return { success: false, message: error.response?.data?.message || 'Failed to fetch users' };
        }
    },

    getKYCVerifications: async () => {
        try {
            const response = await apiClient.get('/admin/kyc', { params: { t: Date.now() } }) as any;
            return response;
        } catch (error: any) {
            return { success: false, message: error.response?.data?.message || 'Failed to fetch KYC' };
        }
    },

    getMeetings: async () => {
        try {
            const response = await apiClient.get('/admin/meetings', { params: { t: Date.now() } }) as any;
            return response;
        } catch (error: any) {
            return { success: false, message: error.response?.data?.message || 'Failed to fetch meetings' };
        }
    },

    scheduleMeeting: async (meetingData: any) => {
        try {
            const response = await apiClient.post('/meetings', meetingData) as any;
            return response;
        } catch (error: any) {
            return { success: false, message: error.response?.data?.message || 'Failed to schedule meeting' };
        }
    },

    // Audit Logs removed per cleanup task

    // User Management
    updateUserStatus: async (userId: string, status: string, role?: string) => {
        try {
            const response = await apiClient.put(`/admin/users/${userId}/status`, { status, role }) as any;
            return response;
        } catch (error: any) {
            return { success: false, message: error.response?.data?.message || 'Failed to update user status' };
        }
    },

    deleteUser: async (userId: string) => {
        try {
            const response = await apiClient.delete(`/admin/users/${userId}`) as any;
            return response;
        } catch (error: any) {
            return { success: false, message: error.response?.data?.message || 'Failed to delete user' };
        }
    },

    inviteUser: async (email: string, role: string) => {
        try {
            const response = await apiClient.post('/admin/users/invite', { email, role });
            return response;
        } catch (error: any) {
            return { success: false, message: error.response?.data?.message || 'Failed to invite user' };
        }
    },
    resetPassword: async (userId: string) => {
        try {
            const response = await apiClient.post(`/admin/users/${userId}/reset-password`) as any;
            return response;
        } catch (error: any) {
            return { success: false, message: error.response?.data?.message || 'Failed to reset password' };
        }
    }
};
