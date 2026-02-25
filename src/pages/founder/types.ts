
export type ListingStatus = 'Draft' | 'Approved' | 'Published' | 'Rejected' | 'Deal Closed';

export interface Listing {
  id: string;
  title: string;
  category: string;
  fundingGoal: number;
  roi: number;
  location: {
    province: string;
    district: string;
    sector: string;
    cell: string;
    village: string;
    latitude?: number;
    longitude?: number;
  };
  locationString?: string; // For UI display
  status: ListingStatus;
  createdAt: string;
  views: number;
  saves: number;
  clicks: number;
  requests: number;

  // Form Fields for Editing
  investmentType?: string;
  fundingNeeded?: string;
  asking?: string;
  minimumInvestment?: string;
  expectedRoi?: string;
  duration?: string;
  valuation?: string;
  riskLevel?: 'Low' | 'Medium' | 'High';
  description?: string;
  problem?: string;
  solution?: string;
  problemSolution?: string;
  valueProposition?: string;
  competitiveAdvantage?: string;
  productDescription?: string;
  marketOpportunity?: string;
  expansionVision?: string;
  structureType?: string;
  revenueYear1?: string;
  revenueYear2?: string;
  revenueYear3?: string;
  performanceSummary?: string;
  breakEvenTimeline?: string;
  useOfFunds?: string;
  reportingFrequency?: string;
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
}


export type DashboardTab = 'listings' | 'users' | 'meetings' | 'messages' | 'analytics' | 'create' | 'profile' | 'organisations' | 'settings';

export interface InvestmentFormData {
  // Section 1: Basic Information
  title: string;
  investmentType: string; // Project / Development
  category: string;
  location: string; // Province, District, Sector etc.
  province: string;
  district: string;
  sector: string;
  cell: string;
  village: string;
  capitalRequired: string; // Total Capital Required
  minimumInvestment: string;
  expectedRoi: string;
  investmentDuration: string;
  riskLevel: 'Low' | 'Medium' | 'High';

  // Section 2: Project Details
  executiveSummary: string;
  problem: string;
  solution: string;
  whyThisOpportunity: string;
  competitiveAdvantage: string;
  productDescription: string;
  marketOpportunity: string;
  expansionVision: string;

  // Section 3: Financial & Investment Structure
  structureType: string; // Equity / Profit Share / Fixed Return
  revenueYear1: string;
  revenueYear2: string;
  revenueYear3: string;
  growth: string;
  margin: string;
  forecast: string;
  performanceSummary: string;
  breakEvenTimeline: string;
  useOfFunds: string; // Bullet input
  reportingFrequency: string; // Monthly / Quarterly / Annually

  // Section 4: Media & Documents
  coverImage: File | null;
  galleryImages: File[]; // Project Gallery
  landPhotos: File[]; // Land / Asset Photos

  pitchVideo: File | null; // Project Pitch Video
  walkthroughVideo: File | null; // Site Walkthrough Video
  founderVideo: File | null; // Founder Introduction Video

  businessPlan: File | null;
  financialModel: File | null;
  permits: File | null;

  // Legacy/Helper fields (keep if needed for backward compatibility or internal logic)
  pitchSummary?: string;
  problemSolution?: string;
  valueProposition?: string;
  competitors?: string;
  askingPrice?: string;
  valuation?: string;
  annualRevenue?: string;
  projectRoi?: string;
}

export enum Step {
  BasicInfo = 1,
  ProjectDetails = 2,
  Financials = 3,
  MediaDocs = 4
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Reviewer' | 'Compliance Officer' | 'Founder' | 'Investor'; // Updated role types
  status: 'Active' | 'Inactive' | 'Suspended';
  lastActive: string;
  joinedDate: string;
  badge?: string;
}

export interface Meeting {
  id: string;
  title: string;
  investor?: string;
  entrepreneur?: string;
  participants?: string[];
  date: string;
  startTime?: string;
  endTime?: string;
  scheduled_at?: string; // For compatibility if API returns different field
  status: 'Requested' | 'Approved' | 'Completed' | 'Cancelled' | 'cancelled' | 'pending' | 'confirmed';
  type: 'Virtual' | 'In-Person' | 'Hybrid';
  platform?: 'Zoom' | 'Google Meet' | 'MS Teams';
  description?: string;
}

export enum ViewType {
  PENDING_LISTINGS = 'pending-listings',
  VERIFIED_LISTINGS = 'verified-listings',
  USERS_MANAGEMENT = 'users',
  MEETINGS = 'meetings',
  ANALYTICS = 'analytics'
}
