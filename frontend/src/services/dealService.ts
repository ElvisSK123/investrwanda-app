import apiClient from './api';

export interface DealConfirmationData {
    investor_name: string;
    investor_email: string;
    listing_id: string;
    amount: number;
    deal_type: 'Equity' | 'Profit Share' | 'Asset Purchase';
    confirmed_at: string;
    notes?: string;
}

export const dealService = {
    /**
     * Confirm a deal and record the investment
     */
    confirmDeal: async (data: DealConfirmationData): Promise<{ success: boolean; investment_id: string }> => {
        const response = await apiClient.post('/investments/confirm', data) as any;
        return response;
    },

    /**
     * Get all closed deals for a founder/listing
     */
    getClosedDeals: async (listingId?: string): Promise<any[]> => {
        const params = listingId ? { listing_id: listingId } : {};
        const response = await apiClient.get('/investments/closed', { params }) as any;
        return response.deals || [];
    }
};
