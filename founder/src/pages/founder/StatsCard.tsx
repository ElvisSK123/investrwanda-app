import React from 'react';

interface StatsCardProps {
    title: string;
    value: string | number;
    color: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, color }) => {
    return (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 group blue-gradient-card flex flex-col justify-between min-h-[140px]">
            <div>
                <p className="text-slate-500 text-[10px] font-black tracking-[0.2em] mb-2 uppercase opacity-60">{title}</p>
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">{value}</h3>
            </div>
            <div className={`h-1.5 w-10 rounded-full ${color.includes('blue') ? 'bg-blue-600' : color.replace('bg-', 'bg-')}`} />
        </div>
    );
};

export default StatsCard;
