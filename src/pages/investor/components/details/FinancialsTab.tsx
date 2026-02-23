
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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Investment Structure', value: data.financials.structure || data.structureType || 'N/A' },
                    { label: 'Reporting', value: data.financials.frequency || data.reportingFrequency || 'N/A' },
                    { label: 'Break-even', value: data.financials.breakeven || data.breakEvenTimeline || 'N/A' },
                    { label: 'Profit Margin', value: data.financials.margin ? `${data.financials.margin}%` : 'N/A' }
                ].map((item, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm text-center">
                        <div className="text-xs text-gray-500 mb-1">{item.label}</div>
                        <div className="text-lg font-bold text-gray-800">{item.value}</div>
                    </div>
                ))}
            </div>

            {/* Chart Section */}
            {data.financials.projections && data.financials.projections.length > 0 && (
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-bold mb-6 text-gray-800">Revenue & Profit Projections</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.financials.projections}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                <YAxis hide />
                                <Tooltip
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                                <Bar dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
                        <p className="text-sm text-blue-800 leading-relaxed">
                            <span className="font-bold">Performance Summary:</span> {data.financials.performanceSummary}
                        </p>
                    </div>
                </div>
            )}

            {/* Use of Funds Section */}
            {data.financials.useOfFunds && data.financials.useOfFunds.length > 0 && (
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
            )}
        </div>
    );
};
