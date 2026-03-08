import apiClient from './api';
import { User, LoginCredentials } from '../types';

export interface SignupData {
    fullName: string;
    email: string;
    password?: string;
    role: string;
    location?: string;
    phone?: string;
    businessName?: string;
    sector?: string;
}

export const authService = {
    login: async (credentials: LoginCredentials): Promise<{ user: User; token: string }> => {
        const response = await apiClient.post('/auth/login', credentials) as any;
        if (response.token) {
            // Normalize role for frontend enum
            if (response.user) {
                if (response.user.role === 'seller' || response.user.role === 'founder') {
                    response.user.role = 'ENTREPRENEUR';
                } else if (response.user.role === 'investor') {
                    response.user.role = 'INVESTOR';
                } else {
                    response.user.role = response.user.role.toUpperCase();
                }
            }
            localStorage.setItem('token', response.token);
            localStorage.setItem('invest_rwanda_token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            localStorage.setItem('invest_rwanda_user', JSON.stringify(response.user));
            // Store refresh token if provided
            if (response.refreshToken) {
                localStorage.setItem('refresh_token', response.refreshToken);
            }
        }
        return response;
    },

    signup: async (data: SignupData): Promise<{ user: User; token: string }> => {
        // Map frontend fields to backend expected fields
        const payload = {
            full_name: data.fullName,
            email: data.email,
            password: data.password,
            // Map UserRole enum to backend expected values
            role: data.role === 'ENTREPRENEUR' ? 'seller' : data.role.toLowerCase(),
            location: data.location,
            phone: data.phone,
        };

        const response = await apiClient.post('/auth/register', payload) as any;
        if (response.token) {
            // Normalize role for frontend enum
            if (response.user) {
                if (response.user.role === 'seller' || response.user.role === 'founder') {
                    response.user.role = 'ENTREPRENEUR';
                } else if (response.user.role === 'investor') {
                    response.user.role = 'INVESTOR';
                } else {
                    response.user.role = response.user.role.toUpperCase();
                }
            }
            localStorage.setItem('token', response.token);
            localStorage.setItem('invest_rwanda_token', response.token);
            localStorage.setItem('user', JSON.stringify(response.user));
            localStorage.setItem('invest_rwanda_user', JSON.stringify(response.user));
            // Store refresh token if provided
            if (response.refreshToken) {
                localStorage.setItem('refresh_token', response.refreshToken);
            }
        }
        return response;
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('invest_rwanda_token');
        localStorage.removeItem('user');
        localStorage.removeItem('invest_rwanda_user');
        localStorage.removeItem('refresh_token');
        window.location.href = '/auth';
    },

    getCurrentUser: async (): Promise<User | null> => {
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('invest_rwanda_token');
            if (!token) return null;

            const response = await apiClient.get('/auth/me') as any;
            return response;
        } catch (error) {
            return null;
        }
    },

    isAuthenticated: (): boolean => {
        return !!(localStorage.getItem('token') || localStorage.getItem('invest_rwanda_token'));
    }
};
