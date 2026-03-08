
import React from 'react';
import { Meeting } from './types';
import {
    Plus,
    Calendar as CalendarIcon,
    Video,
    MapPin,
    ChevronLeft,
    ChevronRight,
    MoreVertical,
    Clock,
    Mail,
    CheckCircle2
} from 'lucide-react';
import { meetingService } from '../../services/meetingService';
import { websocketService } from '../../services/websocketService';
import { ConfirmModal } from '../../components/ConfirmModal';

interface MeetingsViewProps {
    searchTerm?: string;
}

const MeetingsView: React.FC<MeetingsViewProps> = ({ searchTerm }) => {
    const [meetings, setMeetings] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [activeMeetingTab, setActiveMeetingTab] = React.useState<'active' | 'past'>('active');

    // Confirmation Modals State
    const [confirmModalConfig, setConfirmModalConfig] = React.useState<{
        isOpen: boolean;
        title: string;
        message: React.ReactNode;
        type: 'danger' | 'warning' | 'info' | 'success';
        confirmText?: string;
        cancelText?: string;
        positionRect?: DOMRect | null;
        onConfirm: () => void;
    }>({
        isOpen: false,
        title: '',
        message: '',
        type: 'info',
        onConfirm: () => { }
    });

    React.useEffect(() => {
        const fetchMeetings = async () => {
            setLoading(true);
            try {
                const data = await meetingService.getMeetings();
                if (data && Array.isArray(data.meetings)) {
                    setMeetings(data.meetings);
                } else {
                    setMeetings([]);
                }
            } catch (error) {
                console.error('Failed to fetch meetings:', error);
                setMeetings([]);
            }
            setLoading(false);
        };
        fetchMeetings();

        const handleNewMeeting = () => fetchMeetings();
        websocketService.on('new_meeting_request', handleNewMeeting);

        return () => {
            websocketService.off('new_meeting_request', handleNewMeeting);
        };
    }, []);
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dates = Array.from({ length: 31 }, (_, i) => i + 1);

    const [selectedMeeting, setSelectedMeeting] = React.useState<any>(null);
    const [showDetailsModal, setShowDetailsModal] = React.useState(false);
    const [isEditing, setIsEditing] = React.useState(false);
    const [editFormData, setEditFormData] = React.useState({
        title: '',
        date: '',
        time: '',
        description: '',
        type: 'online'
    });

    const handleMeetingClick = (meeting: any) => {
        setSelectedMeeting(meeting);
        const scheduledDate = new Date(meeting.scheduled_at || meeting.date);
        setEditFormData({
            title: meeting.title || '',
            date: scheduledDate.toISOString().split('T')[0],
            time: scheduledDate.toTimeString().slice(0, 5),
            description: meeting.description || '',
            type: meeting.meeting_type || meeting.type || 'online'
        });
        setIsEditing(false);
        setShowDetailsModal(true);
    };

    const [showModal, setShowModal] = React.useState(false);
    const [formData, setFormData] = React.useState({
        guestName: '',
        guestEmail: '',
        title: '',
        date: '',
        time: '',
        duration: '30',
        description: '',
        type: 'online'
    });

    const handleSchedule = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title || !formData.date || !formData.time || !formData.guestEmail) return;

        try {
            const scheduledAt = `${formData.date}T${formData.time}:00`;
            const user = JSON.parse(localStorage.getItem('invest_rwanda_user') || localStorage.getItem('user') || '{}');
            const newMeeting = await meetingService.createMeeting({
                title: formData.title,
                scheduled_at: scheduledAt,
                description: formData.description,
                meeting_type: formData.type.toLowerCase(),
                host_id: user.id,
                duration_minutes: parseInt(formData.duration) || 30,
                guest_name: formData.guestName,
                guest_email: formData.guestEmail
            });
            setMeetings([...meetings, newMeeting]);
            setShowModal(false);
            setFormData({ guestName: '', guestEmail: '', title: '', date: '', time: '', duration: '30', description: '', type: 'online' });
            setConfirmModalConfig({
                isOpen: true,
                title: "Scheduled",
                message: "Meeting scheduled successfully! Your guest has been notified.",
                type: "success",
                confirmText: "Great",
                onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
            });
        } catch (err) {
            console.error(err);
            setConfirmModalConfig({
                isOpen: true,
                title: "Failed",
                message: "Failed to schedule meeting. Please try again.",
                type: "danger",
                confirmText: "Close",
                onConfirm: () => setConfirmModalConfig(prev => ({ ...prev, isOpen: false }))
            });
        }
    };

    const handleCancelMeeting = async (id: string, reason: string) => {
        try {
            await meetingService.cancelMeeting(id, reason);
            setMeetings(meetings.map(m => m.id === id ? { ...m, status: 'cancelled' } : m));
            setShowDetailsModal(false);
            setConfirmModalConfig({
                isOpen: true,
                title: "Cancelled",
                message: "Meeting cancelled successfully.",
                type: "success",
                confirmText: "Done",
                onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
            });
        } catch (err) {
            console.error(err);
            setConfirmModalConfig({
                isOpen: true,
                title: "Error",
                message: "Failed to cancel meeting.",
                type: "danger",
                confirmText: "Close",
                onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
            });
        }
    };

    const handleUpdateMeeting = async (id: string, updates: Partial<Meeting>) => {
        try {
            const updated = await meetingService.updateMeeting(id, updates);
            setMeetings(meetings.map(m => m.id === id ? { ...m, ...updated } : m));
            setShowDetailsModal(false);
            setConfirmModalConfig({
                isOpen: true,
                title: "Success",
                message: updates.status === 'Completed' ? 'Meeting marked as completed and moved to Past Meetings.' : 'Meeting updated successfully.',
                type: "success",
                confirmText: "Great",
                onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
            });
        } catch (err) {
            console.error(err);
            setConfirmModalConfig({
                isOpen: true,
                title: "Failed",
                message: "Failed to update meeting. Please try again.",
                type: "danger",
                confirmText: "Close",
                onConfirm: () => setConfirmModalConfig(prev => ({ ...prev, isOpen: false }))
            });
        }
    };

    const filterBySearch = (m: any) => {
        if (!searchTerm) return true;
        const search = searchTerm.toLowerCase();
        return (
            (m.title && m.title.toLowerCase().includes(search)) ||
            (m.guest_name && m.guest_name.toLowerCase().includes(search)) ||
            (m.guest_email && m.guest_email.toLowerCase().includes(search)) ||
            (m.listing_title && m.listing_title.toLowerCase().includes(search))
        );
    };

    const activeMeetings = meetings.filter(m =>
        m.status !== 'Completed' && m.status !== 'cancelled' && m.status !== 'Cancelled' && filterBySearch(m)
    );

    const pastMeetings = meetings.filter(m =>
        (m.status === 'Completed' || m.status === 'cancelled' || m.status === 'Cancelled') && filterBySearch(m)
    );

    const displayMeetings = activeMeetingTab === 'active' ? activeMeetings : pastMeetings;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Meeting Scheduler</h1>
                    <p className="text-slate-500">Manage high-level institutional match-making</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                >
                    <Plus size={18} />
                    Create Meeting
                </button>
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-slate-800">Schedule New Meeting</h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                                <ChevronLeft size={20} className="rotate-180" /> {/* Simulating close icon with existing import or add X */}
                            </button>
                        </div>
                        <form onSubmit={handleSchedule} className="p-6 space-y-4 max-h-[85vh] overflow-y-auto">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">Investor Name</label>
                                    <input
                                        type="text"
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700"
                                        placeholder="John Doe"
                                        value={formData.guestName}
                                        onChange={e => setFormData({ ...formData, guestName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">Investor Email</label>
                                    <input
                                        type="email"
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700"
                                        placeholder="john@example.com"
                                        value={formData.guestEmail}
                                        onChange={e => setFormData({ ...formData, guestEmail: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">Project / Meeting Title</label>
                                <input
                                    type="text"
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700"
                                    placeholder="e.g. Initial Vetting for Tech Hub"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">Date</label>
                                    <input
                                        type="date"
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700"
                                        value={formData.date}
                                        onChange={e => setFormData({ ...formData, date: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">Time</label>
                                    <input
                                        type="time"
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700"
                                        value={formData.time}
                                        onChange={e => setFormData({ ...formData, time: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">Duration (mins)</label>
                                    <input
                                        type="number"
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700"
                                        value={formData.duration}
                                        onChange={e => setFormData({ ...formData, duration: e.target.value })}
                                        min="15"
                                        step="15"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">Type</label>
                                    <select
                                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 font-bold text-slate-700 disabled:opacity-50"
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                                        disabled
                                    >
                                        <option value="online">Online</option>
                                    </select>
                                </div>
                            </div>
                            <div className="pt-2">
                                <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all">
                                    Confirm Schedule
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showDetailsModal && selectedMeeting && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-slate-800">Meeting Details</h2>
                            <button onClick={() => setShowDetailsModal(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                                <ChevronLeft size={20} className="rotate-180" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            {isEditing ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1">Title</label>
                                        <input
                                            type="text"
                                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700"
                                            value={editFormData.title}
                                            onChange={e => setEditFormData({ ...editFormData, title: e.target.value })}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 mb-1">Date</label>
                                            <input
                                                type="date"
                                                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700"
                                                value={editFormData.date}
                                                onChange={e => setEditFormData({ ...editFormData, date: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 mb-1">Time</label>
                                            <input
                                                type="time"
                                                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700"
                                                value={editFormData.time}
                                                onChange={e => setEditFormData({ ...editFormData, time: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 mb-1">Description</label>
                                        <textarea
                                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 min-h-[60px]"
                                            value={editFormData.description}
                                            onChange={e => setEditFormData({ ...editFormData, description: e.target.value })}
                                        />
                                    </div>
                                    <div className="flex gap-3 pt-2 border-t border-slate-100">
                                        <button
                                            onClick={() => setIsEditing(false)}
                                            className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                                        >
                                            Cancel Edit
                                        </button>
                                        <button
                                            onClick={() => {
                                                handleUpdateMeeting(selectedMeeting.id, {
                                                    title: editFormData.title,
                                                    scheduled_at: `${editFormData.date}T${editFormData.time}:00`,
                                                    description: editFormData.description,
                                                    type: editFormData.type.toLowerCase() as any,
                                                    status: selectedMeeting.status === 'Requested' ? 'pending' : selectedMeeting.status
                                                });
                                            }}
                                            className="flex-1 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all"
                                        >
                                            Save Changes
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-800">{selectedMeeting.title}</h3>
                                        {selectedMeeting.listing_title && (
                                            <p className="text-sm font-medium text-blue-600 mt-1">Project: {selectedMeeting.listing_title}</p>
                                        )}
                                        <div className="grid grid-cols-2 gap-y-5 gap-x-6 mt-5 bg-slate-50 p-5 rounded-xl border border-slate-100">
                                            <div>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Date</p>
                                                <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                                                    <CalendarIcon size={14} className="text-blue-500" />
                                                    {new Date(selectedMeeting.scheduled_at || selectedMeeting.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Time</p>
                                                <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                                                    <Clock size={14} className="text-blue-500" />
                                                    {new Date(selectedMeeting.scheduled_at || selectedMeeting.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Duration (mins)</p>
                                                <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                                                    <Clock size={14} className="text-blue-500" />
                                                    {selectedMeeting.duration_minutes || 30}
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Type</p>
                                                <div className="flex items-center gap-2 text-sm font-bold text-slate-700 capitalize">
                                                    <Video size={14} className="text-blue-500" />
                                                    {selectedMeeting.meeting_type || selectedMeeting.type || 'Online'}
                                                </div>
                                            </div>
                                        </div>
                                        <div className={`mt-4 inline-block px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm ${selectedMeeting.status === 'Requested' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                                            Status: <span className="uppercase tracking-wider ml-1">{selectedMeeting.status === 'Requested' ? 'New Request' : selectedMeeting.status === 'pending' ? 'Scheduled' : selectedMeeting.status}</span>
                                        </div>

                                        {/* External Guest Contact Info */}
                                        <div className="mt-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                                            <h4 className="text-xs font-bold text-blue-800 tracking-wider mb-2">Investor Contact</h4>
                                            {selectedMeeting.guest_name ? (
                                                <div>
                                                    <p className="text-sm font-bold text-slate-800">{selectedMeeting.guest_name}</p>
                                                    <p className="text-sm font-medium text-slate-600 flex items-center gap-2 mt-1">
                                                        <Mail size={14} className="text-slate-400" />
                                                        <a href={`mailto:${selectedMeeting.guest_email}`} className="hover:text-blue-600 hover:underline">{selectedMeeting.guest_email}</a>
                                                    </p>
                                                </div>
                                            ) : (
                                                <p className="text-sm text-slate-500 font-medium italic">Self-Scheduled or No Guest Data</p>
                                            )}
                                        </div>
                                    </div>

                                    {selectedMeeting.description && (
                                        <div className="pt-4 border-t border-slate-100">
                                            <label className="block text-xs font-bold text-slate-500 mb-1">Description</label>
                                            <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                                                {selectedMeeting.description}
                                            </p>
                                        </div>
                                    )}

                                    {selectedMeeting.status === 'Requested' && (
                                        <div className="pt-4 border-t border-slate-100">
                                            <button
                                                onClick={() => setIsEditing(true)}
                                                className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 mb-3"
                                            >
                                                <CalendarIcon size={18} />
                                                Set Date & Confirm
                                            </button>
                                            <p className="text-[10px] text-center text-slate-400 font-bold uppercase tracking-wider">Investor has requested a meeting. Set a time to confirm.</p>
                                        </div>
                                    )}

                                    {selectedMeeting.status !== 'cancelled' && selectedMeeting.status !== 'Cancelled' && selectedMeeting.status !== 'Completed' && selectedMeeting.status !== 'Requested' && (
                                        <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
                                            <button
                                                onClick={() => handleUpdateMeeting(selectedMeeting.id, { status: 'Completed' })}
                                                className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
                                            >
                                                <CheckCircle2 size={18} />
                                                Confirm Meeting Done
                                            </button>
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => setIsEditing(true)}
                                                    className="flex-1 py-3 bg-blue-50 text-blue-600 rounded-xl font-bold hover:bg-blue-100 transition-all border border-blue-100"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        const rect = e.currentTarget.getBoundingClientRect();
                                                        setConfirmModalConfig({
                                                            isOpen: true,
                                                            title: "Cancel Meeting",
                                                            message: "Are you sure you want to cancel this meeting? A notification will be sent to the investor.",
                                                            type: "danger",
                                                            confirmText: "Yes, Cancel",
                                                            cancelText: "Keep it",
                                                            positionRect: rect,
                                                            onConfirm: () => {
                                                                handleCancelMeeting(selectedMeeting.id, "Cancelled by founder");
                                                            }
                                                        });
                                                    }}
                                                    className="flex-1 py-3 bg-red-50 text-red-600 rounded-xl font-bold hover:bg-red-100 transition-all border border-red-100"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6">
                {/* Meetings List Section */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                            <button
                                onClick={() => setActiveMeetingTab('active')}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeMeetingTab === 'active' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                Active Meetings ({activeMeetings.length})
                            </button>
                            <button
                                onClick={() => setActiveMeetingTab('past')}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeMeetingTab === 'past' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                            >
                                Past Meetings ({pastMeetings.length})
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="p-4 text-xs font-bold text-slate-500 tracking-wider">Investor</th>
                                    <th className="p-4 text-xs font-bold text-slate-500 tracking-wider">Project / Meeting Title</th>
                                    <th className="p-4 text-xs font-bold text-slate-500 tracking-wider">Date</th>
                                    <th className="p-4 text-xs font-bold text-slate-500 tracking-wider text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {displayMeetings.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="p-12 text-center">
                                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <CalendarIcon className="w-8 h-8 text-slate-300" />
                                            </div>
                                            <p className="text-slate-500 font-bold">No {activeMeetingTab} meetings found.</p>
                                            <p className="text-slate-400 text-sm mt-1">Meetings you schedule or complete will appears here.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    displayMeetings.map((meeting, idx) => {
                                        const scheduledDate = new Date(meeting.scheduled_at || meeting.date);
                                        const isPast = activeMeetingTab === 'past';

                                        return (
                                            <tr key={idx} className="hover:bg-slate-50 transition-colors group cursor-pointer border-b border-slate-50" onClick={() => handleMeetingClick(meeting)}>
                                                <td className="p-4">
                                                    {meeting.guest_name ? (
                                                        <div>
                                                            <div className="font-bold text-slate-800 text-sm">{meeting.guest_name}</div>
                                                            <div className="text-xs text-slate-500 font-medium">{meeting.guest_email}</div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-md">Self-Scheduled</span>
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    <div className="font-bold text-slate-800 text-sm truncate max-w-[200px]">{meeting.listing_title || meeting.title || 'General Meeting'}</div>
                                                    <div className="text-xs text-slate-500 font-medium truncate max-w-[200px]">{meeting.description || 'No additional details'}</div>
                                                </td>
                                                <td className="p-4 whitespace-nowrap">
                                                    <div className="font-bold text-slate-800 text-sm">{scheduledDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                                                    <div className="text-xs text-slate-500 font-medium">{scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                                </td>
                                                <td className="p-4 text-center">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider ${meeting.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                                                        meeting.status === 'cancelled' || meeting.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                                            'bg-blue-100 text-blue-700'
                                                        }`}>
                                                        {meeting.status === 'pending' ? 'Scheduled' :
                                                            meeting.status === 'Requested' ? 'New Request' : meeting.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            {/* Confirmation Modal Overlay */}
            <ConfirmModal
                isOpen={confirmModalConfig.isOpen}
                onClose={() => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))}
                onConfirm={confirmModalConfig.onConfirm}
                title={confirmModalConfig.title}
                message={confirmModalConfig.message}
                type={confirmModalConfig.type}
                confirmText={confirmModalConfig.confirmText}
                cancelText={confirmModalConfig.cancelText}
                positionRect={confirmModalConfig.positionRect}
            />
        </div>
    );
};

export default MeetingsView;
