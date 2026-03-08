import apiClient from './api';

export interface Meeting {
    id: string;
    listing_id: string | null;
    host_id: string;
    guest_id: string;
    title: string;
    description: string | null;
    scheduled_at: string;
    duration_minutes: number;
    meeting_type: string;
    location: string | null;
    meeting_link: string | null;
    status: 'Requested' | 'Approved' | 'Completed' | 'Cancelled' | 'cancelled' | 'pending' | 'confirmed';
    listing_title?: string;
    host_name?: string;
    guest_name?: string;
}

export const meetingService = {
    /**
     * Get all meetings for the current user
     */
    getMeetings: async (params: { upcoming?: boolean; status?: string } = {}): Promise<{ meetings: Meeting[] }> => {
        const response = await apiClient.get('/meetings', { params: { ...params, t: Date.now() } }) as any;
        return response;
    },

    /**
     * Create a new meeting
     */
    createMeeting: async (data: {
        title: string;
        scheduled_at: string;
        description?: string;
        meeting_type?: string;
        host_id?: string | number;
        guest_id?: string | number;
        guest_email?: string;
        guest_name?: string;
        listing_id?: string | number;
        duration_minutes?: number;
        location?: string;
        meeting_link?: string;
        status?: string;
    }): Promise<Meeting> => {
        const response = await apiClient.post('/meetings', data) as any;
        return response;
    },

    /**
     * Update an existing meeting (e.g. reschedule)
     */
    updateMeeting: async (id: string | number, data: Partial<Meeting>): Promise<Meeting> => {
        const response = await apiClient.patch(`/meetings/${id}`, data) as any;
        return response;
    },

    /**
     * Get meeting by ID
     */
    getMeetingById: async (id: string): Promise<Meeting> => {
        const response = await apiClient.get(`/meetings/${id}?t=${Date.now()}`) as any;
        return response;
    },

    /**
     * Update meeting status (accept/decline)
     */
    respondToMeeting: async (id: string, response: 'accepted' | 'declined'): Promise<Meeting> => {
        const res = await apiClient.post(`/meetings/${id}/respond`, { response }) as any;
        return res;
    },

    /**
     * Cancel a meeting
     */
    cancelMeeting: async (id: string, reason?: string): Promise<Meeting> => {
        const res = await apiClient.post(`/meetings/${id}/cancel`, { reason }) as any;
        return res;
    },

    /**
     * Get available meeting slots for a founder
     */
    getAvailableMeetings: async (founderId: string | number): Promise<{ meetings: Meeting[] }> => {
        const response = await apiClient.get(`/meetings/available/${founderId}?t=${Date.now()}`) as any;
        return response;
    },

    /**
     * Book an available meeting slot
     */
    bookMeetingSlot: async (meetingId: string | number): Promise<Meeting> => {
        const response = await apiClient.post(`/meetings/${meetingId}/book`, {}) as any;
        return response;
    }
};
