import React from 'react';
import { InvestmentFormData } from '../types';

interface ProjectDetailsFormProps {
    formData: InvestmentFormData;
    updateFormData: (data: Partial<InvestmentFormData>) => void;
}

const ProjectDetailsForm: React.FC<ProjectDetailsFormProps> = ({ formData, updateFormData }) => {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="border-b border-slate-100 pb-6 mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Project Details</h2>
                <p className="text-slate-500">Describe the core value and impact of your business</p>
            </div>

            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                        Executive Summary <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[120px]"
                        placeholder="A concise overview of your project, target market, and goals..."
                        value={formData.executiveSummary}
                        onChange={(e) => updateFormData({ executiveSummary: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                        Product/Service Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[100px]"
                        placeholder="Detailed breakdown of your products or services..."
                        value={formData.productDescription}
                        onChange={(e) => updateFormData({ productDescription: e.target.value })}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                            The Problem <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[150px]"
                            placeholder="What pain point or market gap are you addressing?"
                            value={formData.problem}
                            onChange={(e) => updateFormData({ problem: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                            The Solution <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[150px]"
                            placeholder="Describe your product/service and how it solves the problem..."
                            value={formData.solution}
                            onChange={(e) => updateFormData({ solution: e.target.value })}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                            Why This Opportunity? (Value Proposition) <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[120px]"
                            placeholder="What makes this a unique investment?"
                            value={formData.whyThisOpportunity}
                            onChange={(e) => updateFormData({ whyThisOpportunity: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                            Competitive Advantage <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[120px]"
                            placeholder="What is your 'moat'? (e.g., patents, network effects, location)..."
                            value={formData.competitiveAdvantage}
                            onChange={(e) => updateFormData({ competitiveAdvantage: e.target.value })}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                            Market Opportunity <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[120px]"
                            placeholder="Market size, target audience, and growth trends..."
                            value={formData.marketOpportunity}
                            onChange={(e) => updateFormData({ marketOpportunity: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                            Expansion Vision <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[120px]"
                            placeholder="Where will this business be in 5-10 years?"
                            value={formData.expansionVision}
                            onChange={(e) => updateFormData({ expansionVision: e.target.value })}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectDetailsForm;
