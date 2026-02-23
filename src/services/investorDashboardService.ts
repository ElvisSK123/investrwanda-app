import apiClient from './api';

export interface DashboardStats {
    saved_listings: number;
    upcoming_meetings: number;
    unread_messages: number;
}

export interface RecentActivity {
    type: 'saved_listing' | 'meeting' | 'message';
    created_at: string;
    title: string;
    related_id: number;
}

export interface RecommendedListing {
    id: number;
    title: string;
    company_name: string;
    description: string;
    category: string;
    price: number;
    location: string;
    image_url?: string;
    status: string;
    view_count: number;
    saved_count?: number;
    owner_name?: string;
    owner_avatar?: string;
    is_saved?: boolean;
}

export interface UpcomingMeeting {
    id: number;
    title: string;
    scheduled_at: string;
    duration_minutes: number;
    meeting_type: string;
    status: string;
    listing_title?: string;
    host_name?: string;
    host_avatar?: string;
    guest_name?: string;
    guest_avatar?: string;
}

export interface InvestorDashboardData {
    stats: DashboardStats;
    recent_activity: RecentActivity[];
    recommended_listings: RecommendedListing[];
    upcoming_meetings: UpcomingMeeting[];
}

export interface InvestorProfile {
    id: number;
    full_name: string;
    email: string;
    phone?: string;
    location?: string;
    bio?: string;
    avatar_url?: string;
    email_verified: boolean;
    created_at: string;
    last_login_at?: string;
    profile?: {
        investment_interests?: string[];
        min_investment?: number;
        max_investment?: number;
        preferred_sectors?: string[];
    };
    stats: {
        saved_listings: number;
        total_meetings: number;
        conversations: number;
    };
}

export interface UpdateInvestorProfileData {
    full_name?: string;
    phone?: string;
    location?: string;
    bio?: string;
    avatar_url?: string;
    investment_interests?: string[];
    min_investment?: number;
    max_investment?: number;
    preferred_sectors?: string[];
}

export const investorDashboardService = {
    /**
     * Get comprehensive dashboard data
     */
    getDashboard: async (): Promise<InvestorDashboardData> => {
        return apiClient.get('/investor/dashboard') as Promise<InvestorDashboardData>;
    },

    /**
     * Get investor profile with stats
     */
    getProfile: async (): Promise<InvestorProfile> => {
        return apiClient.get('/investor/profile') as Promise<InvestorProfile>;
    },

    /**
     * Update investor profile
     */
    updateProfile: async (data: UpdateInvestorProfileData): Promise<InvestorProfile> => {
        return apiClient.put('/investor/profile', data) as Promise<InvestorProfile>;
    },

    /**
     * Get personalized recommendations
     */
    getRecommendations: async (params?: {
        limit?: number;
        page?: number;
    }): Promise<{ listings: RecommendedListing[]; pagination: { page: number; limit: number } }> => {
        const queryParams = new URLSearchParams();
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.page) queryParams.append('page', params.page.toString());
        
        const query = queryParams.toString();
        return apiClient.get(`/investor/recommended${query ? `?${query}` : ''}`) as Promise<{ listings: RecommendedListing[]; pagination: { page: number; limit: number } }>;
    },

    /**
     * Track a listing view for analytics
     */
    trackView: async (listingId: number, source?: string): Promise<{ success: boolean }> => {
        return apiClient.post('/investor/track-view', { 
            listing_id: listingId, 
            source 
        }) as Promise<{ success: boolean }>;
    }
};
