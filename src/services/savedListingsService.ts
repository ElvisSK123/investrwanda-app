import apiClient from './api';

export interface SavedListing {
    saved_id: number;
    saved_at: string;
    notes?: string;
    // Listing fields
    id: number;
    title: string;
    company_name: string;
    description: string;
    category: string;
    price: number;
    location: string;
    image_url?: string;
    status: string;
    owner_name?: string;
    owner_avatar?: string;
    // Additional listing fields
    revenue?: number;
    employees?: number;
    founded_year?: number;
    view_count?: number;
    saved_count?: number;
}

export interface SavedListingsResponse {
    saved_listings: SavedListing[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        pages: number;
    };
}

export const savedListingsService = {
    /**
     * Get all saved listings for the current user
     */
    getSavedListings: async (params?: {
        page?: number;
        limit?: number;
        category?: string;
        sort?: 'newest' | 'oldest' | 'price_low' | 'price_high';
    }): Promise<SavedListingsResponse> => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.category) queryParams.append('category', params.category);
        if (params?.sort) queryParams.append('sort', params.sort);
        
        const query = queryParams.toString();
        return apiClient.get(`/saved-listings${query ? `?${query}` : ''}`) as Promise<SavedListingsResponse>;
    },

    /**
     * Check if a listing is saved
     */
    checkSaved: async (listingId: number): Promise<{ is_saved: boolean }> => {
        return apiClient.get(`/saved-listings/check/${listingId}`) as Promise<{ is_saved: boolean }>;
    },

    /**
     * Save a listing
     */
    saveListing: async (listingId: number, notes?: string): Promise<{ id: number; listing_id: number; created_at: string }> => {
        return apiClient.post('/saved-listings', { listing_id: listingId, notes }) as Promise<{ id: number; listing_id: number; created_at: string }>;
    },

    /**
     * Update notes for a saved listing
     */
    updateNotes: async (savedId: number, notes: string): Promise<{ id: number; notes: string }> => {
        return apiClient.put(`/saved-listings/${savedId}`, { notes }) as Promise<{ id: number; notes: string }>;
    },

    /**
     * Unsave a listing
     */
    unsaveListing: async (listingId: number): Promise<{ success: boolean; message: string }> => {
        return apiClient.delete(`/saved-listings/${listingId}`) as Promise<{ success: boolean; message: string }>;
    },

    /**
     * Get count of saved listings
     */
    getSavedCount: async (): Promise<{ count: number }> => {
        return apiClient.get('/saved-listings/count') as Promise<{ count: number }>;
    },

    /**
     * Toggle saved status
     */
    toggleSaved: async (listingId: number): Promise<{ is_saved: boolean; message: string }> => {
        return apiClient.post('/saved-listings/toggle', { listing_id: listingId }) as Promise<{ is_saved: boolean; message: string }>;
    }
};
