import axios from 'axios';

const BACKEND_BASE_URL = (process.env.REACT_APP_BACKEND_URL || 'https://investrwanda-app-production.up.railway.app') + '/api';
const envApiUrl = process.env.REACT_APP_BACKEND_URL ? process.env.REACT_APP_BACKEND_URL + '/api' : import.meta.env.VITE_API_URL;
const host = typeof window !== 'undefined' ? window.location.hostname : '';

// Always use the absolute backend URL in production to avoid Vercel proxy 405 errors.
// Only use the env variable if it is a fully qualified URL (e.g. localhost testing with another backend).
const isLocalhost = host === 'localhost' || host === '127.0.0.1';
const API_BASE_URL = (!isLocalhost || !envApiUrl || envApiUrl === '/api')
    ? BACKEND_BASE_URL
    : envApiUrl;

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
