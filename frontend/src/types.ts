
import type { ReactNode } from 'react';

export interface Feature {
    id: string;
    title: string;
    description: string;
    icon: ReactNode;
}

export interface Step {
    title: string;
    description: string;
}

export enum UserRole {
    INVESTOR = 'INVESTOR',
    ENTREPRENEUR = 'ENTREPRENEUR',
    ADMIN = 'ADMIN'
}

export enum AppView {
    LANDING = 'LANDING',
    MARKETPLACE = 'MARKETPLACE',
    DASHBOARD = 'DASHBOARD',
    CREATE_LISTING = 'CREATE_LISTING',
    DETAIL_VIEW = 'DETAIL_VIEW',
    ABOUT = 'ABOUT',
    HOW_IT_WORKS = 'HOW_IT_WORKS',
    WHY_RWANDA = 'WHY_RWANDA',
    PRIVACY_POLICY = 'PRIVACY_POLICY',
    TERMS_AND_CONDITIONS = 'TERMS_AND_CONDITIONS',
    FAQ = 'FAQ'
}

export interface GalleryItem {
    type: 'image' | 'video';
    url: string;
    thumbnail?: string;
    label?: string;
}

export interface FinancialProjection {
    year: string;
    revenue: number;
    ebitda?: number;
}

export interface TeamMember {
    name: string;
    role: string;
    avatar: string;
    bio: string;
    experience?: string;
    skills?: string[];
}

export interface FinancialDocument {
    name: string;
    size: string;
    date: string;
    url: string;
}

export interface LoginCredentials {
    email: string;
    password?: string;
}

export interface Listing {
    id: string;
    title: string;
    category: string;
    investmentType: string;
    sector?: string;
    type?: string;
    location: {
        province: string;
        district: string;
        sector: string;
        cell: string;
        village: string;
        latitude?: number;
        longitude?: number;
    };
    asking: string;
    roi: string;
    status: 'Published' | 'Draft' | 'Approved' | string;
    image: string;
    gallery?: GalleryItem[];
    revenue: string;
    description: string;
    founder: string;
    established: string;
    employees: string | number;
    riskLevel: 'Low' | 'Medium' | 'High' | string;
    developmentAnalysis: string;
    marketInsight?: string;
    projections?: FinancialProjection[];
    pitchContent?: string;
    pitchDescription?: string;
    pitchVideoUrl?: string;
    coverImageUrl?: string;
    businessPlanUrl?: string;
    fundingNeeded?: string;
    expectedRoi?: string;
    bankStatementsUrl?: string;
    financialStatementsUrl?: string;
    founderName?: string;
    founderEmail?: string;
    founderPhone?: string;
    founderBio?: string;
    cityArea?: string;
    financialDocuments?: FinancialDocument[];
    founderId?: string | number;
    teamContent?: TeamMember[];

    // High-Fidelity Sync Fields
    structureType?: string;
    timelineMilestone?: string;
    revenueModel?: string;
    revenueYear1?: string;
    revenueYear2?: string;
    revenueYear3?: string;
    breakEvenTimeline?: string;
    useOfFunds?: string;
    reportingFrequency?: string;

    walkthroughVideoUrl?: string;
    founderVideoUrl?: string;

    // Extended fields for Investor Dashboard
    problem?: string;
    solution?: string;
    problemSolution?: string;
    valueProposition?: string;
    competitiveAdvantage?: string;
    productDescription?: string;
    marketOpportunity?: string;
    expansionVision?: string;
    valuation?: string;
    minimumInvestment?: string;
    duration?: string;
    trackRecord?: string;
    verified?: boolean;

    financials?: {
        revenue?: string;
        revenueYear1?: string;
        revenueYear2?: string;
        revenueYear3?: string;
        growth?: string;
        margin?: string;
        forecast?: string;
        performanceSummary?: string;
    };

    organization?: {
        name?: string;
        type?: string;
        founded?: string;
        trackRecord?: string;
    };

    team?: TeamMember[];
    documents?: {
        name: string;
        type: string;
        size: string;
        url?: string;
    }[];
}

export interface Testimonial {
    id: string;
    name: string;
    role: string;
    content: string;
    avatar: string;
}

export interface User {
    id: string;
    fullName: string;
    full_name?: string; // API often returns this
    email: string;
    role: UserRole;
    location?: string;
    businessName?: string;
    sector?: string;
    phone?: string;
    bio?: string; // Added bio
    photoUrl?: string;
    avatar_url?: string;
    avatar?: string;
}
