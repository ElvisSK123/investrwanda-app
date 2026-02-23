
export enum Sector {
    Agriculture = 'Agriculture',
    Education = 'Education',
    Energy = 'Energy',
    FinancialServices = 'Financial Services',
    GBS = 'Global Business Services (GBS)',
    GreenEconomy = 'Green Economy',
    HealthServices = 'Health Services',
    ICT = 'ICT',
    Infrastructure = 'Infrastructure',
    Manufacturing = 'Manufacturing',
    Mining = 'Mining',
    RealEstate = 'Real Estate & Construction',
    Tourism = 'Tourism'
}

export enum InvestmentType {
    Startup = 'Startup',
    ExistingBusiness = 'Existing Business',
    RealEstate = 'Real Estate Property',
    ProjectDevelopment = 'Project/Development',
    Government = 'Government'
}

export interface Document {
    name: string;
    type: string;
    size: string;
    url: string;
}

export interface TeamMember {
    name: string;
    role: string;
    experience: string;
    image: string;
    skills: string[];
}

export interface Opportunity {
    id: string;
    title: string;
    coverImage: string;
    sector: Sector;
    type: InvestmentType;
    location: {
        province: string;
        district: string;
        sector: string;
        cell: string;
        village: string;
        landmark?: string;
        coords?: { lat: number; lng: number };
    };
    fundingNeeded: string;
    totalCapitalRequired?: string;
    valuation: string;
    minimumInvestment?: string;
    pitch: string;
    thumbnail: string;
    fullDescription: string;
    problem: string;
    solution: string;
    problemSolution: string;
    productDescription: string;
    executiveSummary?: string;
    whyThis?: string;
    valueProposition: string;
    competitiveAdvantage: string;
    marketOpportunity: string;
    expansionVision: string;
    riskLevel: RiskLevel;
    duration: string;
    gallery: string[];
    landPhotos: string[];
    media?: {
        gallery: string[];
        videoUrl: string;
    };
    financials: {
        revenue: string;
        revenueYear1?: string;
        revenueYear2?: string;
        revenueYear3?: string;
        growth: string;
        margin: string;
        forecast: string;
        performanceSummary: string;
        structure?: string;
        frequency?: string;
        breakeven?: string;
        projections?: { year: string; revenue: number; profit: number }[];
        expectedGrowth?: number;
        profitMargin?: number;
        useOfFunds?: { label: string; percentage: number }[];
    };
    roi: string;
    expectedROI?: string;
    structureType?: string;
    breakEvenTimeline?: string;
    useOfFunds?: string;
    reportingFrequency?: string;
    walkthroughVideoUrl?: string;
    founderVideoUrl?: string;
    pitchVideoUrl?: string;
    team: TeamMember[];
    organization: {
        name: string;
        type: string;
        founded: string;
        trackRecord: string;
    };
    documents: Document[];
    isVerified: boolean;
    verified?: boolean;
    status?: string;
    founderEmail?: string;
    founderId?: number;
    founderName?: string;
    founderBio?: string;
}

export enum RiskLevel {
    Low = 'Low',
    Medium = 'Medium',
    High = 'High'
}

export interface FilterState {
    search: string;
    sectors: Sector[];
    type: InvestmentType | 'All';
    location: string | 'All';
}
