
import apiClient from './api';

export interface FounderStats {
    summary: {
        views: number;
        saves: number;
        inquiries: number;
        deals: number;
        conversionRate: string;
    };
    chartData: Array<{
        name: string;
        views: number;
        saves: number;
    }>;
    geoData: Array<{
        name: string;
        value: number;
    }>;
}

export const analyticsService = {
    getFounderStats: async (): Promise<FounderStats> => {
        return await apiClient.get(`/analytics/founder?t=${Date.now()}`);
    },
    trackDealConfirmation: async (listingId: string, amount: number): Promise<any> => {
        return await apiClient.post('/analytics/track-deal', { listingId, amount });
    }
};
