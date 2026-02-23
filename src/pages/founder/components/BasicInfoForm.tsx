import React from 'react';
import { InvestmentFormData } from '../types';
import { PROVINCES, getDistricts, getSectors, getCells, getVillages } from '../../../utils/rwandaLocations';
import { formatCurrency } from '../../../utils/formatCurrency';

interface BasicInfoFormProps {
    formData: InvestmentFormData;
    updateFormData: (data: Partial<InvestmentFormData>) => void;
}

const BasicInfoForm: React.FC<BasicInfoFormProps> = ({ formData, updateFormData }) => {
    const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        updateFormData({
            province: e.target.value,
            district: '',
            sector: '',
            cell: '',
            village: ''
        });
    };

    const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        updateFormData({
            district: e.target.value,
            sector: '',
            cell: '',
            village: ''
        });
    };

    const handleSectorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        updateFormData({
            sector: e.target.value,
            cell: '',
            village: ''
        });
    };

    const handleCellChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        updateFormData({
            cell: e.target.value,
            village: ''
        });
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="border-b border-slate-100 pb-6 mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Basic Information</h2>
                <p className="text-slate-500">Key details to potential investors at a glance</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                        Project Title <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-bold text-lg"
                        placeholder="e.g. Kigali Tech Hub Expansion"
                        value={formData.title}
                        onChange={(e) => updateFormData({ title: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                        Investment Type
                    </label>
                    <select
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none"
                        value={formData.investmentType}
                        onChange={(e) => updateFormData({ investmentType: e.target.value })}
                    >
                        <option value="Startup">Startup</option>
                        <option value="Existing Business">Existing Business</option>
                        <option value="Real Estate Property">Real Estate Property</option>
                        <option value="Project/Development">Project/Development</option>
                        <option value="Government">Government</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                        Category
                    </label>
                    <select
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none"
                        value={formData.category}
                        onChange={(e) => updateFormData({ category: e.target.value })}
                    >
                        <option value="">Select Category</option>
                        <option value="Agriculture">Agriculture</option>
                        <option value="Education">Education</option>
                        <option value="Energy">Energy</option>
                        <option value="Financial Services">Financial Services</option>
                        <option value="Global Business Services (GBS)">Global Business Services (GBS)</option>
                        <option value="Green Economy">Green Economy</option>
                        <option value="Health Services">Health Services</option>
                        <option value="ICT">ICT</option>
                        <option value="Infrastructure">Infrastructure</option>
                        <option value="Manufacturing">Manufacturing</option>
                        <option value="Mining">Mining</option>
                        <option value="Real Estate & Construction">Real Estate & Construction</option>
                        <option value="Tourism">Tourism</option>
                    </select>
                </div>

                {/* Location Section */}
                <div className="md:col-span-2 pt-4 border-t border-slate-100">
                    <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-4">Location</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Province */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Province</label>
                            <select
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none"
                                value={formData.province}
                                onChange={handleProvinceChange}
                            >
                                <option value="">Select Province</option>
                                {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>

                        {/* District */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">District</label>
                            <select
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none"
                                value={formData.district}
                                onChange={handleDistrictChange}
                                disabled={!formData.province}
                            >
                                <option value="">Select District</option>
                                {formData.province && getDistricts(formData.province).map(d => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                        </div>

                        {/* Sector */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Sector</label>
                            <select
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none"
                                value={formData.sector}
                                onChange={handleSectorChange}
                                disabled={!formData.district}
                            >
                                <option value="">Select Sector</option>
                                {formData.district && getSectors(formData.province, formData.district).map(s => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                        </div>

                        {/* Cell */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Cell</label>
                            <select
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none"
                                value={formData.cell}
                                onChange={handleCellChange}
                                disabled={!formData.sector}
                            >
                                <option value="">Select Cell</option>
                                {formData.sector && getCells(formData.province, formData.district, formData.sector).map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>

                        {/* Village */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Village</label>
                            <select
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 outline-none"
                                value={formData.village}
                                onChange={(e) => updateFormData({ village: e.target.value })}
                                disabled={!formData.cell}
                            >
                                <option value="">Select Village</option>
                                {formData.cell && getVillages(formData.province, formData.district, formData.sector, formData.cell).map(v => (
                                    <option key={v} value={v}>{v}</option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-1">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Street / Landmark</label>
                            <input
                                type="text"
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100"
                                placeholder="Specific street or landmark..."
                                value={formData.location}
                                onChange={(e) => updateFormData({ location: e.target.value })}
                            />
                        </div>
                    </div>
                </div>

                {/* Financial & Risk Snapshot */}
                <div className="md:col-span-2 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Total Capital Required (USD $)</label>
                        <input
                            type="text"
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 font-mono font-bold"
                            placeholder="e.g. $100,000"
                            value={formData.capitalRequired}
                            onChange={(e) => updateFormData({ capitalRequired: formatCurrency(e.target.value) })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Minimum Investment (USD $)</label>
                        <input
                            type="text"
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 font-mono font-bold"
                            placeholder="e.g. $5,000"
                            value={formData.minimumInvestment}
                            onChange={(e) => updateFormData({ minimumInvestment: formatCurrency(e.target.value) })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Pre-money Valuation (USD $)</label>
                        <input
                            type="text"
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 font-mono font-bold"
                            placeholder="e.g. $500,000"
                            value={formData.valuation || ''}
                            onChange={(e) => updateFormData({ valuation: formatCurrency(e.target.value) })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Expected ROI (%)</label>
                        <input
                            type="text"
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100 font-mono font-bold"
                            placeholder="e.g. 15"
                            value={formData.expectedRoi}
                            onChange={(e) => updateFormData({ expectedRoi: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Investment Duration</label>
                        <input
                            type="text"
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100"
                            placeholder="e.g. 5 Years"
                            value={formData.investmentDuration}
                            onChange={(e) => updateFormData({ investmentDuration: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Risk Level</label>
                        <select
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-100"
                            value={formData.riskLevel}
                            onChange={(e) => updateFormData({ riskLevel: e.target.value as any })}
                        >
                            <option value="">Select Level</option>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default BasicInfoForm;
