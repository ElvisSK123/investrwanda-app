
import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
    title: string;
    value: string | number;
    trend?: number;
    icon: React.ReactNode;
    color: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, trend, icon, color }) => {
    return (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 group blue-gradient-card">
            <div className="flex justify-between items-start mb-6">
                <div className={`p-4 rounded-2xl ${color.includes('blue') ? 'blue-gradient-vibrant' : color} text-white shadow-lg shadow-blue-500/10 group-hover:scale-110 transition-transform duration-300`}>
                    {icon}
                </div>
                {trend !== undefined && (
                    <div className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${trend >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'} border border-current opacity-80 shadow-sm`}>
                        {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {Math.abs(trend)}%
                    </div>
                )}
            </div>
            <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1.5">{title}</p>
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">{value}</h3>
            </div>
        </div>
    );
};

export default StatsCard;
