
import React, { useState } from 'react';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Globe,
    Edit,
    ArrowLeft,
    Clock,
    Briefcase,
    Bookmark,
    Calendar,
    ChevronRight,
    TrendingUp,
    Shield,
    Search,
    ExternalLink,
    MoreHorizontal
} from 'lucide-react';
import { Opportunity } from '../types';
import { formatCurrency } from '../../../utils/formatCurrency';

interface ProfileViewProps {
    user: any;
    savedIds: Set<string>;
    investments: any[];
    opportunities: Opportunity[];
    onBack: () => void;
    onEditProfile: () => void;
    onViewOpportunity: (opportunity: Opportunity) => void;
    toggleSave: (id: string, e: React.MouseEvent) => void;
    meetings: any[];
    activities: any[];
}

type TabType = 'activity' | 'investments' | 'saved' | 'meetings';

const ProfileView: React.FC<ProfileViewProps> = ({
    user,
    savedIds,
    investments,
    opportunities,
    onBack,
    onEditProfile,
    onViewOpportunity,
    toggleSave,
    meetings,
    activities
}) => {
    const [activeTab, setActiveTab] = useState<TabType>('activity');

    const tabs = [
        { id: 'activity' as TabType, label: 'Activity', icon: Clock },
        { id: 'investments' as TabType, label: 'Active Investments', icon: TrendingUp },
        { id: 'saved' as TabType, label: 'Saved Opportunities', icon: Bookmark },
        { id: 'meetings' as TabType, label: 'Meetings Scheduled', icon: Calendar },
    ];

    const savedOpportunities = opportunities.filter(opt => savedIds.has(opt.id));

    return (
        <div className="flex flex-col bg-slate-50/30 min-h-screen animate-slide-up pb-20">
            {/* Top Section — Investor Account Overview */}
            <div className="bg-white border-b border-slate-100 py-12 px-6 md:px-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-50/50 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 opacity-60"></div>
                <div className="max-w-7xl mx-auto relative z-10">
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors mb-6 font-bold text-sm group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Back to Dashboard
                    </button>

                    <div className="flex flex-col lg:flex-row gap-12 items-start">
                        {/* Avatar Container */}
                        <div className="relative group self-center lg:self-start">
                            <div className="w-40 h-40 rounded-full bg-slate-100 border-4 border-white shadow-xl overflow-hidden relative flex items-center justify-center">
                                {user?.avatar ? (
                                    <img
                                        src={user.avatar}
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <span className="text-5xl font-extrabold text-slate-400">
                                        {(user?.email || (user?.name || 'U')).charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Investor Info */}
                        <div className="flex-1 w-full">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 animate-slide-up">
                                <div>
                                    <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-6">{user?.full_name || user?.name || 'Guest Investor'}</h1>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                                        <div className="flex flex-col group">
                                            <span className="text-xs font-bold text-slate-400 tracking-wider mb-1">Email</span>
                                            <span className="text-sm font-bold text-slate-900">{user?.email || 'N/A'}</span>
                                        </div>
                                        <div className="flex flex-col group">
                                            <span className="text-xs font-bold text-slate-400 tracking-wider mb-1">Phone</span>
                                            <span className="text-sm font-bold text-slate-900">{user?.phone || 'N/A'}</span>
                                        </div>
                                        <div className="flex flex-col group">
                                            <span className="text-xs font-bold text-slate-400 tracking-wider mb-1">Location</span>
                                            <span className="text-sm font-bold text-slate-900">{user?.location || 'Kigali, Rwanda (HQ)'}</span>
                                        </div>
                                        <div className="flex flex-col group">
                                            <span className="text-xs font-bold text-slate-400  tracking-wider mb-1">Region</span>
                                            <span className="text-sm font-bold text-slate-900">{user?.region || 'Global / East Africa'}</span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={onEditProfile}
                                    className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-slate-800 transition-all self-center lg:self-start shrink-0 flex items-center gap-2"
                                >
                                    <Edit className="w-4 h-4" /> Edit Profile
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 w-full">
                {/* Tabs */}
                <div className="flex gap-8 mb-10 border-b border-slate-200 overflow-x-auto no-scrollbar">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 pb-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${activeTab === tab.id
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                }`}
                        >
                            <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-blue-600' : 'text-slate-400'}`} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="min-h-[400px]">
                    {activeTab === 'activity' && (
                        <div className="animate-slide-up space-y-8 max-w-4xl">
                            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight mb-6">Recent Activity</h3>
                            <div className="relative border-l-2 border-slate-100 ml-3 space-y-8 pl-8 pb-4">
                                {activities.length > 0 ? activities.slice(0, 5).map((item, idx) => (
                                    <div key={idx} className="relative">
                                        <div className="absolute -left-[41px] top-0 w-6 h-6 rounded-full bg-white border-2 border-blue-100 flex items-center justify-center">
                                            <div className="w-2 h-2 rounded-full bg-blue-600"></div>
                                        </div>
                                        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="font-bold text-slate-800">{item.title}</h4>
                                                <span className="text-xs font-semibold text-slate-400">{item.time || 'Recent'}</span>
                                            </div>
                                            <p className="text-sm text-slate-600">{item.message}</p>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="bg-white rounded-2xl p-8 border border-slate-100 text-center">
                                        <p className="text-slate-500 font-medium">No recent activity found.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'investments' && (
                        <div className="animate-slide-up">
                            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight mb-6">Active Investments</h3>
                            {investments.length > 0 ? (
                                <div className="grid gap-4">
                                    {investments.map((deal, i) => (
                                        <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-center justify-between gap-6">
                                            <div className="flex items-center gap-5 w-full md:w-auto">
                                                <div className={`w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 font-extrabold text-xl shrink-0`}>
                                                    {(deal.listing_title || 'D').charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-extrabold text-slate-900 text-lg tracking-tight mb-1">{deal.listing_title || 'Investment Deal'}</div>
                                                    <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
                                                        <span>{new Date(deal.created_at).toLocaleDateString()}</span>
                                                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                                        <span>Equity Round</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-8 w-full md:w-auto justify-between md:justify-end">
                                                <div className="text-right">
                                                    <div className="text-sm font-extrabold text-slate-900 mb-0.5">{formatCurrency(deal.amount_invested)}</div>
                                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Invested</div>
                                                </div>
                                                <div className={`px-4 py-1.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-extrabold uppercase tracking-widest`}>
                                                    {deal.status || 'Pending'}
                                                </div>
                                                <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors">
                                                    <ChevronRight className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-white rounded-3xl p-12 text-center border border-slate-100">
                                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                                        <Briefcase className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-2">No active investments</h3>
                                    <p className="text-slate-500 mb-6">Start exploring opportunities.</p>
                                    <button onClick={onBack} className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-colors">
                                        Explore Opportunities
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'saved' && (
                        <div className="animate-slide-up">
                            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight mb-6">Saved Opportunities</h3>
                            {savedOpportunities.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {savedOpportunities.map((opt) => (
                                        <div
                                            key={opt.id}
                                            onClick={() => onViewOpportunity(opt)}
                                            className="group relative bg-white rounded-[1rem] p-1 transition-all duration-300 cursor-pointer"
                                        >
                                            <div className="relative rounded-[1rem] overflow-hidden flex flex-col h-full border border-slate-200 group-hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-xl aspect-[3/4.2]">
                                                <img src={opt.thumbnail} alt={opt.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 via-slate-900/10 to-transparent z-10"></div>
                                                <div className="relative z-20 flex flex-col h-full">
                                                    <div className="pt-6 px-6 flex justify-between items-start">
                                                        <span className="bg-blue-600/90 backdrop-blur-md text-[9px] font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-xl text-white border border-blue-400/30">
                                                            {opt.sector}
                                                        </span>
                                                        <button
                                                            onClick={(e) => toggleSave(opt.id, e)}
                                                            className="w-8 h-8 flex items-center justify-center transition-all duration-300 text-blue-400 scale-110 drop-shadow-[0_0_8px_rgba(96,165,250,0.5)]"
                                                        >
                                                            <Bookmark className="w-4 h-4 fill-current" />
                                                        </button>
                                                    </div>

                                                    <div className="mt-auto p-6 space-y-4">
                                                        <div>
                                                            <div className="text-[10px] font-extrabold text-blue-400 uppercase tracking-[0.2em] mb-1 flex items-center">
                                                                <MapPin className="w-3.5 h-3.5 mr-1.5" /> {opt.location.district}
                                                            </div>
                                                            <h3 className="font-extrabold text-[1.1rem] leading-tight tracking-tight text-white line-clamp-1 group-hover:text-blue-200 transition-colors">
                                                                {opt.title}
                                                            </h3>
                                                        </div>
                                                        <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
                                                            <div>
                                                                <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Target</span>
                                                                <span className="text-[1.1rem] font-extrabold text-white tracking-tighter">{opt.fundingNeeded}</span>
                                                            </div>
                                                            <div className="text-right">
                                                                <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">ROI</span>
                                                                <span className="text-[1.1rem] font-extrabold text-emerald-400 tracking-tighter">{opt.roi.split(' ')[0]}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-white rounded-3xl p-12 text-center border border-slate-100">
                                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                                        <Bookmark className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-2">No saved opportunities</h3>
                                    <p className="text-slate-500 mb-6">Save interesting projects to review them later.</p>
                                    <button onClick={onBack} className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-colors">
                                        Browse Projects
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'meetings' && (
                        <div className="animate-slide-up">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">Upcoming Meetings</h3>
                                <button className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors">
                                    Schedule New
                                </button>
                            </div>

                            {meetings.length > 0 ? (
                                <div className="space-y-4">
                                    {meetings.map((meeting, i) => (
                                        <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-center justify-between gap-6">
                                            <div className="flex items-center gap-5 w-full md:w-auto">
                                                <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                                                    <Calendar className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <div className="font-extrabold text-slate-900 text-lg tracking-tight mb-1">{meeting.title}</div>
                                                    <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
                                                        <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {new Date(meeting.scheduled_at).toLocaleString()}</span>
                                                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                                        <span>{meeting.meeting_type || 'Video Meeting'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                                                <div className={`px-4 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest ${meeting.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                                                    meeting.status === 'pending' ? 'bg-blue-100 text-blue-700' :
                                                        'bg-slate-100 text-slate-700'
                                                    }`}>
                                                    {meeting.status}
                                                </div>
                                                {meeting.meeting_link && (
                                                    <a
                                                        href={meeting.meeting_link}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                                                    >
                                                        <ExternalLink className="w-5 h-5" />
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-white rounded-3xl p-12 text-center border border-slate-100">
                                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                                        <Calendar className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 mb-2">No meetings scheduled</h3>
                                    <p className="text-slate-500">You don't have any upcoming meetings.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div >
    );
};

export default ProfileView;
