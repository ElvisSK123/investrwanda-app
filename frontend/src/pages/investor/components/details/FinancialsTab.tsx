
import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Opportunity } from '../../types';

interface Props {
    data: Opportunity;
}

export const FinancialsTab: React.FC<Props> = ({ data }) => {
    const [animatedProgress, setAnimatedProgress] = useState<number[]>([]);

    useEffect(() => {
        // Small delay to trigger animation
        if (data.financials.useOfFunds) {
            const timer = setTimeout(() => {
                setAnimatedProgress(data.financials.useOfFunds!.map(f => f.percentage));
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [data]);

    return (
        <div className="animate-slide space-y-8">
            {/* Top Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                    { label: 'Investment Structure', value: data.financials.structure || data.structureType || 'N/A' },
                    { label: 'Reporting', value: data.financials.frequency || data.reportingFrequency || 'N/A' },
                ].map((item, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm text-center">
                        <div className="text-xs text-gray-500 mb-1">{item.label}</div>
                        <div className="text-lg font-bold text-gray-800">{item.value}</div>
                    </div>
                ))}
            </div>

            {/* Revenue Model Section */}
            {data.revenueModel && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold mb-4 text-gray-800">Revenue Model</h3>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                        {data.revenueModel}
                    </p>
                </div>
            )}

            {/* Allocation of Funds Section */}
            {(data.financials.useOfFunds && data.financials.useOfFunds.length > 0) ? (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold mb-6 text-gray-800">Allocation of Funds</h3>
                    <div className="space-y-6">
                        {data.financials.useOfFunds.map((fund, idx) => (
                            <div key={idx}>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-700 font-medium">{fund.label}</span>
                                    <span className="text-blue-600 font-bold">{fund.percentage}%</span>
                                </div>
                                <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                                    <div
                                        className="bg-blue-600 h-full transition-all duration-1000 ease-out"
                                        style={{ width: `${animatedProgress[idx] || 0}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : data.useOfFunds ? (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold mb-4 text-gray-800">Allocation of Funds</h3>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                        {data.useOfFunds}
                    </p>
                </div>
            ) : null}
        </div>
    );
};
