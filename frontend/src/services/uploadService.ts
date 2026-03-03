import axios from 'axios';
import { API_BASE_URL } from './api';

export interface UploadedFile {
    url: string;
    filename: string;
    size: number;
}

/**
 * Get auth headers for upload requests
 */
const getAuthHeaders = () => {
    const token = localStorage.getItem('invest_rwanda_token') || localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

/**
 * Upload Service
 * Handles file uploads (images and documents)
 */
export const uploadService = {
    /**
     * Upload images
     * @param files - Array of image files
     * @returns Promise with uploaded file URLs
     */
    uploadImages: async (files: File[]): Promise<{ success: boolean; message: string; files: UploadedFile[] }> => {
        const formData = new FormData();
        files.forEach((file) => {
            formData.append('images', file);
        });

        console.log('Uploading images...', files);
        try {
            const response = await axios.post(`${API_BASE_URL}/upload/images`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...getAuthHeaders(),
                },
            });
            console.log('Image upload response:', response.data);
            return response.data;
        } catch (error: any) {
            const errorMsg = error.response?.data?.message || error.message;
            console.error('Image upload failed:', errorMsg, error.response?.data);
            throw error;
        }
    },

    /**
     * Upload documents
     * @param files - Array of document files
     * @returns Promise with uploaded file URLs
     */
    uploadDocuments: async (files: File[]): Promise<{ success: boolean; message: string; files: UploadedFile[] }> => {
        const formData = new FormData();
        files.forEach((file) => {
            formData.append('documents', file);
        });

        const response = await axios.post(`${API_BASE_URL}/upload/documents`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                ...getAuthHeaders(),
            },
        });

        return response.data;
    },

    deleteFile: async (filename: string): Promise<{ success: boolean; message: string }> => {
        const response = await axios.delete(`${API_BASE_URL}/upload/${filename}`, {
            headers: getAuthHeaders(),
        });
        return response.data;
    },

    /**
     * Upload videos
     * @param files - Array of video files
     * @returns Promise with uploaded file URLs
     */
    uploadVideos: async (files: File[]): Promise<{ success: boolean; message: string; files: UploadedFile[] }> => {
        const formData = new FormData();
        files.forEach((file) => {
            formData.append('videos', file);
        });

        console.log('Uploading videos...', files);
        try {
            const response = await axios.post(`${API_BASE_URL}/upload/videos`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...getAuthHeaders(),
                },
            });
            console.log('Video upload response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Video upload failed:', error);
            throw error;
        }
    },
};
