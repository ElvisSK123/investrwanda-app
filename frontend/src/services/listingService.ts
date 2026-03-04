import apiClient, { API_BASE_URL as BASE_URL } from './api';
import { Listing } from '../types';

export interface ListingFilters {
    category?: string;
    investmentType?: string;
    status?: string;
    search?: string;
}

export interface CreateListingData {
    today?: string; // dummy to allow easy extension
    status?: string; // Added for status updates
    title: string;
    description: string;
    organizationName?: string;
    organizationType?: string;
    foundedDate?: string;
    trackRecord?: string;
    category: string;
    investmentType: string;
    riskLevel?: string;
    pitchDescription?: string;
    problemSolution?: string;
    valueProposition?: string;
    competitiveAdvantage?: string;
    productDescription?: string;
    marketOpportunity?: string;
    expansionVision?: string;
    province?: string;
    district?: string;
    sector?: string;
    cell?: string;
    village?: string;
    cityArea?: string;
    yearEstablished?: string;
    employees?: string;
    askingPrice?: string;
    valuation?: string;
    minimumInvestment?: string;
    roi?: string;
    annualRevenue?: string;
    projectAnalysis?: string;
    fundingNeeded?: string;
    expectedRoi?: string;
    growth?: string;
    margin?: string;
    forecast?: string;
    performanceSummary?: string;
    structureType?: string;
    breakEvenTimeline?: string;
    useOfFunds?: string;
    reportingFrequency?: string;
    timelineMilestone?: string;
    revenueModel?: string;
    founderName?: string;
    founderEmail?: string;
    founderPhone?: string;
    founderBio?: string;
    pitchVideoUrl?: string;
    coverImageUrl?: string;
    businessPlanUrl?: string;
    bankStatementsUrl?: string;
    financialStatementsUrl?: string;
    founderId?: number;
    images?: { url: string; fileName?: string; size?: number; isPrimary?: boolean }[];
    documents?: { url: string; fileName?: string; size?: number; type?: string }[];
}

// Use a base URL for images that points to the backend (no /api suffix)
const API_BASE_URL = BASE_URL.replace('/api', '');

export const getFullImageUrl = (url: string | null | undefined) => {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    // Remove leading slash if present to avoid double slashes
    const cleanUrl = url.startsWith('/') ? url.slice(1) : url;
    return `${API_BASE_URL}/${cleanUrl}`;
};

const normalizeListing = (listing: any): Listing => {
    const images = Array.isArray(listing.images) ? listing.images : [];
    const documents = Array.isArray(listing.documents) ? listing.documents : [];
    const team = Array.isArray(listing.team) ? listing.team : [];

    const coverImage = listing.cover_image_url || listing.coverImageUrl || listing.image;
    const primaryImage = images.find((img: any) => img.isPrimary || img.is_primary);
    const rawImageUrl = coverImage || primaryImage?.url || primaryImage?.image_url || images[0]?.url || images[0]?.image_url || '';

    const imageUrl = getFullImageUrl(rawImageUrl);

    const normalizedListing = {
        ...listing,
        id: String(listing.id),
        title: listing.title || '',
        category: listing.category || '',
        investmentType: listing.investment_type || listing.investmentType || '',
        location: {
            province: listing.province || '',
            district: listing.district || '',
            sector: listing.sector || '',
            cell: listing.cell || '',
            village: listing.village || '',
            latitude: listing.latitude ? parseFloat(listing.latitude) : undefined,
            longitude: listing.longitude ? parseFloat(listing.longitude) : undefined
        },
        locationString: listing.province && listing.district ? `${listing.province}, ${listing.district}` : (listing.location || 'Rwanda'),
        asking: listing.asking_price || listing.asking || listing.funding_needed || '',
        roi: listing.roi || listing.expected_roi || '',
        status: listing.status || 'Published',
        image: imageUrl,
        gallery: images.map((img: any) => getFullImageUrl(img.url || img.image_url)),
        revenue: listing.annual_revenue || listing.annualRevenue || listing.revenue || '',
        description: listing.description || '',
        founder: listing.founder_name || listing.founderName || listing.founder || '',
        established: listing.year_established || listing.yearEstablished || listing.established || '',
        employees: listing.employees || '',
        riskLevel: listing.risk_level || listing.riskLevel || 'Medium',
        developmentAnalysis: listing.project_analysis || listing.projectAnalysis || listing.developmentAnalysis || '',
        pitchContent: listing.pitch_description || listing.pitchDescription || listing.pitchContent || '',
        marketOpportunity: listing.market_opportunity || listing.marketOpportunity || listing.marketInsight || '',
        problem: listing.problem || listing.problem_solution || '',
        solution: listing.solution || '',
        problemSolution: listing.problem_solution || listing.problemSolution || '',
        valueProposition: listing.value_proposition || listing.valueProposition || '',
        competitiveAdvantage: listing.competitive_advantage || listing.competitiveAdvantage || '',
        productDescription: listing.product_description || listing.productDescription || '',
        expansionVision: listing.expansion_vision || listing.expansionVision || '',
        valuation: listing.valuation || '',
        minimumInvestment: listing.minimum_investment || listing.minimumInvestment || '',
        duration: listing.investment_duration || listing.duration || '',
        fundingNeeded: listing.funding_needed || listing.fundingNeeded || '',
        expectedRoi: listing.expected_roi || listing.expectedRoi || '',

        // High-Fidelity Sync Mapping
        structureType: listing.structure_type || listing.structureType || '',
        revenueYear1: listing.revenue_year1 || listing.revenueYear1 || '',
        revenueYear2: listing.revenue_year2 || listing.revenueYear2 || '',
        revenueYear3: listing.revenue_year3 || listing.revenueYear3 || '',
        breakEvenTimeline: listing.break_even_timeline || listing.breakEvenTimeline || '',
        useOfFunds: listing.use_of_funds || listing.useOfFunds || '',
        reportingFrequency: listing.reporting_frequency || listing.reportingFrequency || '',
        timelineMilestone: listing.timeline_milestone || listing.timelineMilestone || '',
        revenueModel: listing.revenue_model || listing.revenueModel || '',

        financials: {
            revenue: listing.annual_revenue || listing.annualRevenue || listing.revenue || '',
            revenueYear1: listing.revenue_year1 || listing.revenueYear1 || '',
            revenueYear2: listing.revenue_year2 || listing.revenueYear2 || '',
            revenueYear3: listing.revenue_year3 || listing.revenueYear3 || '',
            growth: listing.growth || listing.financials_growth || '',
            margin: listing.margin || listing.financials_margin || '',
            forecast: listing.forecast || listing.financials_forecast || '',
            performanceSummary: listing.performance_summary || listing.financials_summary || '',
        },

        pitchVideoUrl: getFullImageUrl(listing.pitch_video_url || listing.pitchVideoUrl),
        walkthroughVideoUrl: getFullImageUrl(listing.walkthrough_video_url || listing.walkthroughVideoUrl),
        founderVideoUrl: getFullImageUrl(listing.founder_video_url || listing.founderVideoUrl),

        founderName: listing.founder_name || listing.founderName || '',
        founderEmail: listing.founder_email || listing.founderEmail || '',
        founderPhone: listing.founder_phone || listing.founderPhone || '',
        founderBio: listing.founder_bio || listing.founderBio || '',
        founderId: listing.founder_id || listing.founderId || null,
        financialDocuments: [
            ...documents.map((doc: any) => ({
                name: doc.file_name || doc.fileName || doc.name || 'Document',
                type: doc.document_type || doc.type || 'PDF',
                size: doc.file_size || doc.size || 'N/A',
                date: doc.created_at || new Date().toISOString(),
                url: getFullImageUrl(doc.url || doc.file_url)
            })),
            // Fallback for individual URLs if not already in documents array
            ...(listing.business_plan_url && !documents.some((d: any) => (d.url || d.document_url) === listing.business_plan_url) ? [{
                name: 'Business Plan',
                size: 'N/A',
                date: listing.created_at || new Date().toISOString(),
                url: getFullImageUrl(listing.business_plan_url)
            }] : []),
            ...(listing.financial_model_url && !documents.some((d: any) => (d.url || d.document_url) === listing.financial_model_url) ? [{
                name: 'Financial Model',
                size: 'N/A',
                date: listing.created_at || new Date().toISOString(),
                url: getFullImageUrl(listing.financial_model_url)
            }] : []),
            ...(listing.permits_url && !documents.some((d: any) => (d.url || d.document_url) === listing.permits_url) ? [{
                name: 'Permits & Licenses',
                size: 'N/A',
                date: listing.created_at || new Date().toISOString(),
                url: getFullImageUrl(listing.permits_url)
            }] : [])
        ],
        teamContent: team.map((member: any) => ({
            name: member.name || '',
            role: member.role || '',
            avatar: getFullImageUrl(member.avatar_url || member.avatar || member.image),
            bio: member.bio || '',
            experience: member.experience || '',
            skills: Array.isArray(member.skills) ? member.skills : (member.skills ? member.skills.split(',') : [])
        }))
    };

    // Debug log to check if internal fields are present
    if (normalizedListing.timelineMilestone || normalizedListing.revenueModel) {
        console.log('Normalized listing with new fields:', {
            id: normalizedListing.id,
            timelineMilestone: normalizedListing.timelineMilestone,
            revenueModel: normalizedListing.revenueModel
        });
    }

    return normalizedListing;
};

export const listingService = {
    getAllListings: async (filters: ListingFilters = {}): Promise<{ listings: Listing[] }> => {
        const response = await apiClient.get('/listings', { params: { ...filters, t: Date.now() } }) as any;
        return {
            listings: (response.listings || []).map(normalizeListing)
        };
    },

    getFounderListings: async (founderId: number | string): Promise<{ success: boolean; listings: Listing[] }> => {
        const response = await apiClient.get(`/listings/founder/${founderId}?t=${Date.now()}`) as any;
        return {
            success: true,
            listings: (response.listings || []).map(normalizeListing)
        };
    },

    getListingById: async (id: string): Promise<Listing> => {
        const response = await apiClient.get(`/listings/${id}?t=${Date.now()}`) as any;
        return normalizeListing(response.listing || response);
    },

    createListing: async (data: CreateListingData): Promise<Listing> => {
        const response = await apiClient.post('/listings', data) as any;
        return normalizeListing(response.listing || response);
    },

    updateListing: async (id: string, data: Partial<CreateListingData>): Promise<Listing> => {
        const response = await apiClient.put(`/listings/${id}`, data) as any;
        return normalizeListing(response.listing || response);
    },

    deleteListing: async (id: string): Promise<void> => {
        await apiClient.delete(`/listings/${id}`);
    },

    updateStatus: async (id: string, status: string): Promise<Listing> => {
        const response = await apiClient.patch(`/listings/${id}/status`, { status }) as any;
        return normalizeListing(response.listing || response);
    },

    /**
     * Toggle save/bookmark for a listing
     */
    toggleSaveListing: async (listingId: string): Promise<{ is_saved: boolean }> => {
        const response = await apiClient.post('/saved-listings/toggle', { listing_id: listingId }) as any;
        return response;
    },

    /**
     * Get all saved listings for the current user
     */
    getSavedListings: async (): Promise<{ saved_listings: any[] }> => {
        const response = await apiClient.get('/saved-listings', { params: { t: Date.now() } }) as any;
        return response;
    },

    /**
     * Save a listing as a draft
     */
    saveDraft: async (data: Partial<CreateListingData>): Promise<Listing> => {
        const response = await apiClient.post('/listings/draft', data) as any;
        return normalizeListing(response.listing || response);
    },

    /**
     * Increment view count for a listing
     */
    recordView: async (id: string): Promise<void> => {
        await apiClient.post(`/listings/${id}/view`);
    }
};
