
import React from 'react';
import { Opportunity } from '../../types';
import { Accordion } from './Accordion';

interface Props {
    data: Opportunity;
}

export const OverviewTab: React.FC<Props> = ({ data }) => {
    return (
        <div className="animate-slide">
            {/* Basic Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                    <div className="flex justify-between items-center">
                        <span className="text-gray-500 text-sm">Investment Type</span>
                        <span className="font-medium text-gray-900">{data.type}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-500 text-sm">Category</span>
                        <span className="font-medium text-gray-900">{data.sector}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-500 text-sm">Risk Level</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${data.riskLevel === 'Low' ? 'bg-green-100 text-green-700' :
                            data.riskLevel === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                            }`}>{data.riskLevel}</span>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                    <div className="flex justify-between items-center">
                        <span className="text-gray-500 text-sm">Total Capital Required</span>
                        <span className="font-medium text-blue-600">{data.totalCapitalRequired || data.fundingNeeded}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-500 text-sm">Expected ROI</span>
                        <span className="font-medium text-blue-600">{data.expectedROI || data.roi}</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-gray-500 text-sm">Investment Duration</span>
                        <span className="font-medium text-gray-900">{data.duration}</span>
                    </div>
                </div>
            </div>

            {/* Accordion Sections */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-2">
                <Accordion title="Executive Summary" defaultOpen={true}>
                    {data.executiveSummary || data.pitch || data.fullDescription}
                </Accordion>
                <Accordion title="Product / Service Description">
                    {data.productDescription || data.fullDescription}
                </Accordion>
                <Accordion title="The Problem">
                    {data.problem}
                </Accordion>
                <Accordion title="The Solution">
                    {data.solution}
                </Accordion>
                <Accordion title="Why This Opportunity">
                    {data.whyThis || data.valueProposition}
                </Accordion>
                <Accordion title="Competitive Advantage">
                    {data.competitiveAdvantage}
                </Accordion>
                <Accordion title="Market Opportunity">
                    {data.marketOpportunity}
                </Accordion>
                <Accordion title="Expansion Vision">
                    {data.expansionVision}
                </Accordion>
            </div>
        </div>
    );
};
