import React from 'react';
import { InvestmentFormData } from '../types';
import { formatCurrency } from '../../../utils/formatCurrency';

interface FinancialsFormProps {
    formData: InvestmentFormData;
    updateFormData: (data: Partial<InvestmentFormData>) => void;
}

const FinancialsForm: React.FC<FinancialsFormProps> = ({ formData, updateFormData }) => {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="border-b border-slate-100 pb-6 mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Financial & Investment Structure</h2>
                <p className="text-slate-500">Detail your business performance and how you plan to use the funds</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Investment Structure */}
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                            Investment Structure Type <span className="text-red-500">*</span>
                        </label>
                        <select
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none"
                            value={formData.structureType}
                            onChange={(e) => updateFormData({ structureType: e.target.value })}
                        >
                            <option value="">Select Structure</option>
                            <option value="Equity">Equity</option>
                            <option value="Profit Share">Profit Share</option>
                            <option value="Fixed Return">Fixed Return</option>
                            <option value="Convertible Note">Convertible Note</option>
                            <option value="Debt">Debt/Loan</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                            Reporting Frequency <span className="text-red-500">*</span>
                        </label>
                        <select
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none"
                            value={formData.reportingFrequency}
                            onChange={(e) => updateFormData({ reportingFrequency: e.target.value })}
                        >
                            <option value="">Select Frequency</option>
                            <option value="Monthly">Monthly</option>
                            <option value="Quarterly">Quarterly</option>
                            <option value="Semi-Annually">Semi-Annually</option>
                            <option value="Annually">Annually</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                            Estimated Break-even Timeline <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none"
                            placeholder="e.g. 18 Months"
                            value={formData.breakEvenTimeline}
                            onChange={(e) => updateFormData({ breakEvenTimeline: e.target.value })}
                        />
                    </div>
                </div>

                {/* Revenue Projections */}
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 space-y-4">
                    <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-2">Revenue Projections (USD $)</h3>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Year 1 Projections</label>
                        <input
                            type="text"
                            className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 font-mono font-bold"
                            placeholder="e.g. 50,000,000"
                            value={formData.revenueYear1}
                            onChange={(e) => updateFormData({ revenueYear1: formatCurrency(e.target.value) })}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Year 2 Projections</label>
                        <input
                            type="text"
                            className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 font-mono font-bold"
                            placeholder="e.g. 85,000,000"
                            value={formData.revenueYear2}
                            onChange={(e) => updateFormData({ revenueYear2: formatCurrency(e.target.value) })}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Year 3 Projections</label>
                        <input
                            type="text"
                            className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 font-mono font-bold"
                            placeholder="e.g. 140,000,000"
                            value={formData.revenueYear3}
                            onChange={(e) => updateFormData({ revenueYear3: formatCurrency(e.target.value) })}
                        />
                    </div>
                </div>

                <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100 space-y-4">
                    <h3 className="text-sm font-extrabold text-blue-900 uppercase tracking-wider mb-2">Growth & Margins</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-blue-500 uppercase mb-1">Expected Growth %</label>
                            <input
                                type="text"
                                className="w-full p-3 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-100 font-mono font-bold"
                                placeholder="e.g. 25%"
                                value={formData.growth}
                                onChange={(e) => updateFormData({ growth: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-blue-500 uppercase mb-1">Net Profit Margin %</label>
                            <input
                                type="text"
                                className="w-full p-3 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-100 font-mono font-bold"
                                placeholder="e.g. 15%"
                                value={formData.margin}
                                onChange={(e) => updateFormData({ margin: e.target.value })}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-blue-500 uppercase mb-1">5-Year Growth Forecast</label>
                        <input
                            type="text"
                            className="w-full p-3 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-100"
                            placeholder="Briefly describe long-term growth potential..."
                            value={formData.forecast}
                            onChange={(e) => updateFormData({ forecast: e.target.value })}
                        />
                    </div>
                </div>

                <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                        Performance Summary <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[80px]"
                        placeholder="A high-level overview of your historical and projected financial health..."
                        value={formData.performanceSummary}
                        onChange={(e) => updateFormData({ performanceSummary: e.target.value })}
                    />
                </div>

                <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                        Use of Funds <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[100px]"
                        placeholder="List how the investment will be allocated (e.g., 40% Equipment, 30% Marketing, 30% Personnel)..."
                        value={formData.useOfFunds}
                        onChange={(e) => updateFormData({ useOfFunds: e.target.value })}
                    />
                </div>
            </div>
        </div>
    );
};

export default FinancialsForm;
