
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
    MoreHorizontal,
    History,
    Video
} from 'lucide-react';
import { Opportunity } from '../types';
import { formatCurrency } from '../../../utils/formatCurrency';
import { API_BASE_URL } from '../../../services/api';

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
    savedListings: any[];
}

type TabType = 'activity' | 'history' | 'saved' | 'meetings';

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
    activities,
    savedListings
}) => {
    const [activeTab, setActiveTab] = useState<TabType>('history');
    const [activeMeetingTab, setActiveMeetingTab] = useState<'active' | 'past' | 'requests'>('active');

    const tabs = [
        { id: 'activity' as TabType, label: 'Activity', icon: Clock },
        { id: 'saved' as TabType, label: 'Saved', icon: Bookmark },
        { id: 'meetings' as TabType, label: 'Meetings', icon: Calendar },
        { id: 'history' as TabType, label: 'Deal History', icon: History },
    ];

    const savedOpportunities = opportunities.filter(opt => savedIds.has(opt.id));

    const getUnifiedActivities = () => {
        const unified: any[] = [];

        // 1. Welcome Activity (Signup)
        if (user?.created_at) {
            unified.push({
                type: 'welcome',
                title: 'Welcome to InvestRwanda',
                message: `Your journey as an investor started on ${new Date(user.created_at).toLocaleDateString()}. Explore opportunities and start your growth.`,
                timestamp: new Date(user.created_at),
                icon: 'Wave'
            });
        }

        // 2. Saved Listings
        savedListings.forEach(item => {
            unified.push({
                type: 'save',
                title: 'Saved Opportunity',
                message: `You bookmarked "${item.title || 'a listing'}".`,
                timestamp: new Date(item.saved_at || item.created_at || Date.now()),
                icon: 'Bookmark',
                listing_id: item.id
            });
        });

        // 3. Meetings
        meetings.forEach(m => {
            const statusLabel = m.status === 'Requested' ? 'requested a meeting for' : 'scheduled a meeting for';
            unified.push({
                type: m.status === 'Requested' ? 'meeting_request' : 'meeting_confirmed',
                title: m.status === 'Requested' ? 'Meeting Request Sent' : 'Meeting Confirmed',
                message: `You ${statusLabel} "${m.listing_title || 'a listing'}" on ${new Date(m.scheduled_at).toLocaleDateString()}.`,
                timestamp: new Date(m.created_at || m.scheduled_at),
                icon: 'Calendar'
            });
        });

        // 4. Investments
        investments.forEach(inv => {
            unified.push({
                type: 'investment',
                title: 'Investment Record',
                message: `You committed to "${inv.listing_title || 'a listing'}" with an amount of ${formatCurrency(inv.amount || 0)}.`,
                timestamp: new Date(inv.confirmed_at || inv.created_at),
                icon: 'TrendingUp'
            });
        });

        // Sort by timestamp newest first
        return unified.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    };

    const unifiedActivities = getUnifiedActivities();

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
                                {(user?.avatar_url || user?.avatar) ? (
                                    <img
                                        src={(() => {
                                            const url = user?.avatar_url || user?.avatar;
                                            if (!url) return '';
                                            if (url.startsWith('http')) return url;
                                            const base = API_BASE_URL.replace('/api', '');
                                            return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
                                        })()}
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
                                            <span className="text-sm font-bold text-slate-900">{user?.location || 'Kigali, Rwanda'}</span>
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
                                {unifiedActivities.length > 0 ? unifiedActivities.map((item, idx) => (
                                    <div key={idx} className="relative">
                                        <div className="absolute -left-[41px] top-0 w-6 h-6 rounded-full bg-white border-2 border-blue-100 flex items-center justify-center">
                                            <div className={`w-2 h-2 rounded-full ${item.type === 'welcome' ? 'bg-emerald-500' :
                                                item.type === 'investment' ? 'bg-blue-600' :
                                                    item.type === 'save' ? 'bg-amber-500' : 'bg-indigo-500'
                                                }`}></div>
                                        </div>
                                        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="font-bold text-slate-800 flex items-center gap-2">
                                                    {item.title}
                                                </h4>
                                                <span className="text-xs font-semibold text-slate-400">{item.timestamp.toLocaleDateString()}</span>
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

                    {activeTab === 'history' && (
                        <div className="animate-slide-up">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">Deal History</h3>
                                <div className="text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1.5 rounded-lg flex items-center gap-2">
                                    <History className="w-3.5 h-3.5" />
                                    Total: {investments.length} Deals
                                </div>
                            </div>

                            {investments.length > 0 ? (
                                <div className="grid gap-3">
                                    {investments.map((deal, i) => {
                                        const opp = opportunities.find(o => String(o.id) === String(deal.listing_id));
                                        return (
                                            <div
                                                key={i}
                                                onClick={() => opp && onViewOpportunity(opp)}
                                                className="group bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6 cursor-pointer"
                                            >
                                                <div className="flex items-center gap-5 w-full md:w-auto">
                                                    <div className="relative">
                                                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center text-blue-600 font-extrabold text-xl shrink-0 group-hover:scale-105 transition-transform overflow-hidden border border-slate-100 shadow-inner text-center leading-[56px]">
                                                            {opp?.thumbnail ? (
                                                                <img src={opp.thumbnail} alt={deal.listing_title} className="w-full h-full object-cover" />
                                                            ) : (
                                                                (deal.listing_title || 'D').charAt(0)
                                                            )}
                                                        </div>

                                                    </div>
                                                    <div>
                                                        <div className="font-extrabold text-slate-900 text-[16px] tracking-tight mb-1 group-hover:text-blue-600 transition-colors">{deal.listing_title || 'Investment Deal'}</div>
                                                        <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-slate-400">
                                                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(deal.confirmed_at || deal.created_at).toLocaleDateString()}</span>
                                                            <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                                                            <span className="text-blue-500 bg-blue-50 px-2 py-0.5 rounded tracking-wider">{deal.deal_type || deal.payment_method || 'Equity'}</span>
                                                            {opp && (
                                                                <>
                                                                    <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                                                                    <span className="text-slate-500">{opp.sector} • {opp.location.district}</span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-10 w-full md:w-auto justify-between md:justify-end">
                                                    <div className="text-right">
                                                        <div className="text-[17px] font-black text-slate-900 mb-0.5 tracking-tight">{formatCurrency(deal.amount)}</div>
                                                        <div className="text-[10px] font-black text-slate-400 tracking-widest leading-none">Invested Amount</div>
                                                    </div>
                                                    <div className="relative w-28 text-center">
                                                        <div className={`px-4 py-2 rounded-xl text-[10px] font-black tracking-widest border ${deal.status?.toLowerCase() === 'completed' || deal.status?.toLowerCase() === 'approved'
                                                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                                            : 'bg-blue-50 text-blue-600 border-blue-100'
                                                            }`}>
                                                            {deal.status || 'Pending'}
                                                        </div>
                                                    </div>
                                                    <button className="p-2 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all group-hover:translate-x-1">
                                                        <ChevronRight className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="bg-white rounded-3xl p-16 text-center border-2 border-dashed border-slate-100">
                                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
                                        <History className="w-10 h-10" />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-3">No deals found in your history</h3>
                                    <p className="text-slate-500 mb-8 max-w-sm mx-auto">Once you start investing in opportunities, your transaction records will appear here.</p>
                                    <button onClick={onBack} className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-black text-sm hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-95">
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
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {savedOpportunities.map((opt) => (
                                        <div
                                            key={opt.id}
                                            onClick={() => onViewOpportunity(opt)}
                                            className="group relative bg-white rounded-[1rem] p-1 transition-all duration-300 cursor-pointer"
                                        >
                                            <div className="relative rounded-[1rem] overflow-hidden flex flex-col h-full border border-slate-200 group-hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-xl aspect-[3/4.5]">
                                                <img src={opt.thumbnail} alt={opt.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 via-slate-900/10 to-transparent z-10"></div>
                                                <div className="relative z-20 flex flex-col h-full">
                                                    <div className="pt-4 px-4 flex justify-between items-start">
                                                        <span className="bg-blue-600/90 backdrop-blur-md text-[8px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg text-white border border-blue-400/30">
                                                            {opt.sector}
                                                        </span>
                                                        <button
                                                            onClick={(e) => toggleSave(opt.id, e)}
                                                            className="w-7 h-7 flex items-center justify-center transition-all duration-300 text-blue-400 scale-100 drop-shadow-[0_0_8px_rgba(96,165,250,0.5)]"
                                                        >
                                                            <Bookmark className="w-3.5 h-3.5 fill-current" />
                                                        </button>
                                                    </div>

                                                    <div className="mt-auto p-4 space-y-3">
                                                        <div>
                                                            <div className="text-[9px] font-extrabold text-blue-400 uppercase tracking-[0.2em] mb-1 flex items-center">
                                                                <MapPin className="w-3 h-3 mr-1" /> {opt.location.district}
                                                            </div>
                                                            <h3 className="font-extrabold text-[0.95rem] leading-tight tracking-tight text-white line-clamp-1 group-hover:text-blue-200 transition-colors">
                                                                {opt.title}
                                                            </h3>
                                                        </div>
                                                        <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-3">
                                                            <div>
                                                                <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest block mb-0.5">Target</span>
                                                                <span className="text-[0.95rem] font-extrabold text-white tracking-tighter">{opt.fundingNeeded}</span>
                                                            </div>
                                                            <div className="text-right">
                                                                <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest block mb-0.5">ROI</span>
                                                                <span className="text-[0.95rem] font-extrabold text-emerald-400 tracking-tighter">{opt.roi.split(' ')[0]}</span>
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
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">Meetings Schedule</h3>
                                <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl w-fit">
                                    <button
                                        onClick={() => setActiveMeetingTab('active')}
                                        className={`px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all ${activeMeetingTab === 'active' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        Active
                                    </button>
                                    <button
                                        onClick={() => setActiveMeetingTab('requests')}
                                        className={`px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all ${activeMeetingTab === 'requests' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        Requests
                                    </button>
                                    <button
                                        onClick={() => setActiveMeetingTab('past')}
                                        className={`px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all ${activeMeetingTab === 'past' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        Past
                                    </button>
                                </div>
                            </div>

                            {(() => {
                                const currentMeetings = activeMeetingTab === 'active'
                                    ? meetings.filter(m => m.status !== 'Completed' && m.status !== 'cancelled' && m.status !== 'Cancelled' && m.status !== 'Requested')
                                    : activeMeetingTab === 'requests'
                                        ? meetings.filter(m => m.status === 'Requested')
                                        : meetings.filter(m => m.status === 'Completed' || m.status === 'cancelled' || m.status === 'Cancelled');

                                return currentMeetings.length > 0 ? (
                                    <div className="space-y-4">
                                        {currentMeetings.map((meeting, i) => (
                                            <div key={i} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all">
                                                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                                    <div className="flex items-center gap-5">
                                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${activeMeetingTab === 'past' ? 'bg-slate-50 text-slate-400' : 'bg-blue-50 text-blue-600'}`}>
                                                            {activeMeetingTab === 'past' ? <History className="w-6 h-6" /> : <Calendar className="w-6 h-6" />}
                                                        </div>
                                                        <div>
                                                            <div className="font-extrabold text-slate-900 text-lg tracking-tight mb-0.5">{meeting.listing_title || meeting.title}</div>
                                                            <div className="flex items-center gap-3 text-xs font-semibold text-slate-500">
                                                                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {new Date(meeting.scheduled_at).toLocaleString()}</span>
                                                                {meeting.location && (
                                                                    <>
                                                                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                                                        <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {meeting.location === 'Virtual Zoom' ? 'Online' : meeting.location}</span>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0">
                                                        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${meeting.status === 'Completed' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                                                            meeting.status === 'cancelled' || meeting.status === 'Cancelled' ? 'bg-red-50 text-red-600 border border-red-100' :
                                                                'bg-blue-50 text-blue-600 border border-blue-100'
                                                            }`}>
                                                            {meeting.status === 'pending' ? 'Scheduled' : meeting.status}
                                                        </div>

                                                        <div className="flex gap-2">
                                                            {meeting.meeting_link && meeting.status !== 'Completed' && (
                                                                <a
                                                                    href={meeting.meeting_link}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
                                                                >
                                                                    <Video size={14} /> Join Now
                                                                </a>
                                                            )}
                                                            {activeMeetingTab === 'past' && (
                                                                <div className="w-[18px]"></div> // Placeholder spacer if needed, or just remove
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {activeMeetingTab === 'past' && meeting.description && (
                                                    <div className="mt-4 pt-4 border-t border-slate-50">
                                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Meeting Outcome / Notes</p>
                                                        <p className="text-sm text-slate-600 italic bg-slate-50 p-4 rounded-xl border border-slate-100">
                                                            "{meeting.description}"
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="bg-white rounded-3xl p-12 text-center border border-slate-100">
                                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                                            <Calendar className="w-8 h-8" />
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-2">No {activeMeetingTab} meetings</h3>
                                        <p className="text-slate-500 mb-6">Your {activeMeetingTab} scheduled sessions will appear here.</p>
                                    </div>
                                );
                            })()}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProfileView;
