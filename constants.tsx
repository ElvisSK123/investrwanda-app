
import * as React from 'react';
import { Feature, Step, Testimonial, Listing } from './src/types';

export const CATEGORIES = [
  "Agriculture", "Education", "Energy", "Financial Services",
  "Global Business Services (GBS)", "Green Economy", "Health Services",
  "ICT", "Infrastructure", "Manufacturing", "Mining",
  "Real Estate & Construction", "Tourism"
];

export const INVESTMENT_TYPES = [
  "Startup", "Existing Business", "Real Estate Property", "Project/Development", "Government"
];



export const FEATURES: Feature[] = [
  {
    id: 'verified',
    title: 'Verified Listings',
    description: 'Every project undergoes rigorous financial and legal due diligence before listing.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    )
  },
  {
    id: 'secure-comms',
    title: 'Secure Communication',
    description: 'End-to-end encrypted messaging between investors and project founders.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    )
  },
  {
    id: 'gov-review',
    title: 'Institutional Review',
    description: 'Integration with RDB (Rwanda Development Board) for regulatory compliance.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    )
  }
];

export const INVESTOR_STEPS: Step[] = [
  { title: 'Browse Opportunities', description: 'Explore verified projects across tourism, tech, and energy.' },
  { title: 'Detailed Analysis', description: 'Review verification badges, ROI data, and financial audits.' },
  { title: 'Secure Contact', description: 'Initiate encrypted communication with founders directly.' },
  { title: 'Invest & Monitor', description: 'Finalize contracts and monitor progress via your dashboard.' }
];

export const ENTREPRENEUR_STEPS: Step[] = [
  { title: 'Draft Proposal', description: 'List your project details, funding needs, and business plan.' },
  { title: 'Verification Check', description: 'Submit documents for institutional and financial vetting.' },
  { title: 'Go Live', description: 'Appear on the marketplace to verified global investors.' },
  { title: 'Close Funding', description: 'Negotiate deals and secure investment for your venture.' }
];
