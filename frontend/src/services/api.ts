import axios from 'axios';

const BACKEND_BASE_URL = 'https://investrwanda-app-blue.vercel.app/api';
const envApiUrl = import.meta.env.VITE_API_URL;
const host = typeof window !== 'undefined' ? window.location.hostname : '';
const runningOnFrontendVercel = host === 'investrwanda.vercel.app' || host.endsWith('.vercel.app');

// Guard against bad deploy env where VITE_API_URL is "/api" on frontend domain.
const API_BASE_URL = runningOnFrontendVercel
    ? BACKEND_BASE_URL
    : (envApiUrl || BACKEND_BASE_URL);

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
    },
    timeout: 10000, // 10 seconds
});

// Request interceptor
apiClient.interceptors.request.use(
    (config) => {
        // Add auth token if available - try both key names for compatibility
        const token = localStorage.getItem('invest_rwanda_token') || localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
apiClient.interceptors.response.use(
    (response) => {
        return response.data;
    },
    (error) => {
        const status = error.response?.status;
        const message = error.response?.data?.error || error.response?.data?.message || error.message || 'An error occurred';
        console.error('API Error:', message);

        // Auto-redirect to login on expired/invalid token (but not for auth endpoints themselves)
        if ((status === 401 || status === 403) && !error.config?.url?.includes('/auth/')) {
            const tokenMsg = (message || '').toLowerCase();
            if (tokenMsg.includes('token') || tokenMsg.includes('access denied')) {
                localStorage.removeItem('token');
                localStorage.removeItem('invest_rwanda_token');
                localStorage.removeItem('user');
                localStorage.removeItem('invest_rwanda_user');
                localStorage.removeItem('refresh_token');
                window.location.href = '/auth';
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;
export { API_BASE_URL };
