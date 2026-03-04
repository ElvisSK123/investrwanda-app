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

                </div>

                <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                        Revenue Model <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[100px]"
                        placeholder="How does your business make money? Describe your pricing, sales channels, and customer segments..."
                        value={formData.revenueModel}
                        onChange={(e) => updateFormData({ revenueModel: e.target.value })}
                    />
                </div>

                <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                        Use of Funds <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all min-h-[100px]"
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
