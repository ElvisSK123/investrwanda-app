import React, { useState, useEffect } from 'react';
import {
    Search,
    MoreHorizontal,
    Filter,
    Calendar,
    Phone
} from 'lucide-react';
import DataTable from './DataTable';
import { User } from './types';
import { adminService } from '../../services/adminService';
import { messageService } from '../../services/messageService';
import { ConfirmModal } from '../../components/ConfirmModal';
import { websocketService } from '../../services/websocketService';

interface UsersViewProps {
    globalSearchTerm?: string;
}

const UsersView: React.FC<UsersViewProps> = ({ globalSearchTerm }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    const [confirmModalConfig, setConfirmModalConfig] = useState<{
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
        positionRect: null,
        onConfirm: () => { }
    });

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setLoading(true);
                const response = await adminService.getUsers() as any;
                const userList = Array.isArray(response) ? response : (response.users || []);

                const mappedUsers: User[] = userList.map((u: any) => ({
                    id: u.id.toString(),
                    name: u.full_name || u.name || 'Unknown',
                    email: u.email,
                    role: (u.role as any) || 'Reviewer',
                    status: (u.is_logged_in === true) ? 'Online' : 'Offline',
                    location: u.location || 'N/A',
                    phone: u.phone_number || u.phone || 'Not provided',
                    joinedDate: new Date(u.created_at || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                    badge: u.role === 'admin' ? 'Official' : undefined
                }));
                setUsers(mappedUsers);
            } catch (error) {
                console.error('Failed to fetch users:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();

        // WebSocket logic (outside fetchUsers but inside useEffect)
        if (websocketService.isConnected()) {
            console.log('[UsersView] WebSocket already connected, fetching online users');
            websocketService.getOnlineUsers();
        }

        const handleConnect = () => {
            console.log('[UsersView] WebSocket connected, fetching online users');
            websocketService.getOnlineUsers();
        };

        const handleUserOnline = (data: { userId: number; full_name: string }) => {
            console.log('[UsersView] User online:', data.userId);
            setUsers((prev: User[]) => prev.map(u =>
                u.id === String(data.userId) ? { ...u, status: 'Online' } : u
            ));
        };

        const handleUserOffline = (data: { userId: number }) => {
            console.log('[UsersView] User offline:', data.userId);
            setUsers((prev: User[]) => prev.map(u =>
                u.id === String(data.userId) ? { ...u, status: 'Offline' } : u
            ));
        };

        const handleOnlineUsers = (userIds: number[]) => {
            console.log('[UsersView] Received online users list:', userIds);
            setUsers((prev: User[]) => prev.map(u =>
                userIds.includes(Number(u.id)) ? { ...u, status: 'Online' } : { ...u, status: 'Offline' }
            ));
        };

        websocketService.on('connect', handleConnect);
        websocketService.onUserOnline(handleUserOnline);
        websocketService.onUserOffline(handleUserOffline);
        websocketService.on('online_users', handleOnlineUsers);

        return () => {
            websocketService.off('connect', handleConnect);
            websocketService.off('user_online', handleUserOnline);
            websocketService.off('user_offline', handleUserOffline);
            websocketService.off('online_users', handleOnlineUsers);
        };
    }, []);

    const columns = [
        {
            header: 'User Profile',
            accessor: (u: any) => (
                <div className="flex items-center gap-1.5">
                    <div className="w-8 h-8 rounded-lg blue-gradient-vibrant flex items-center justify-center text-[10px] text-white font-bold shrink-0">
                        {u.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                        <p className="font-bold text-slate-800 text-sm leading-tight">{u.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{u.email}</p>
                    </div>
                </div>
            )
        },
        {
            header: 'Role',
            accessor: (u: User) => (
                <div className="flex items-center">
                    <span className="text-xs font-bold text-slate-600 px-2 py-1 bg-slate-100 rounded">
                        {u.role}
                    </span>
                </div>
            )
        },
        {
            header: 'Status',
            accessor: (u: User) => {
                const isOnline = u.status === 'Online' || u.status === 'Active';
                return (
                    <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
                        <span className={`text-xs font-bold ${isOnline ? 'text-emerald-600' : 'text-slate-500'}`}>
                            {isOnline ? 'Online' : 'Offline'}
                        </span>
                    </div>
                );
            }
        },
        {
            header: 'Country',
            accessor: (u: any) => (
                <div className="flex items-center gap-1 text-slate-600 font-medium text-sm">
                    <span>{u.location}</span>
                </div>
            )
        },
        {
            header: 'Joined Date',
            accessor: (u: User) => (
                <div className="flex items-center gap-1 text-slate-500 text-sm">
                    <Calendar size={14} className="text-slate-400" />
                    <span>{u.joinedDate}</span>
                </div>
            )
        },
        {
            header: 'Actions',
            accessor: (u: User) => (
                <div className="flex items-center gap-1">
                    <button
                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"
                        title="View Mobile Number"
                        onClick={(e) => {
                            const mobile = (u as any).phone || 'Not provided';
                            setConfirmModalConfig({
                                isOpen: true,
                                title: "Mobile Number",
                                message: `Mobile Number for ${u.name}: ${mobile}`,
                                type: "info",
                                confirmText: "Close",
                                cancelText: "Back",
                                positionRect: e.currentTarget.getBoundingClientRect(),
                                onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
                            });
                        }}
                    >
                        <Phone size={16} />
                    </button>
                    <button
                        className="p-2 hover:bg-red-50 rounded-lg text-red-500"
                        title="Delete User"
                        onClick={(e) => {
                            setConfirmModalConfig({
                                isOpen: true,
                                title: "Delete User",
                                message: "Are you sure you want to permanently delete this user? This cannot be undone.",
                                type: "danger",
                                confirmText: "Delete",
                                positionRect: e.currentTarget.getBoundingClientRect(),
                                onConfirm: async () => {
                                    await adminService.deleteUser(u.id);
                                    setUsers(prevUsers => prevUsers.filter(user => user.id !== u.id));
                                    setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }));
                                }
                            });
                        }}
                    >
                        <MoreHorizontal size={16} className="rotate-90" />
                    </button>
                </div>
            ),
            className: 'text-right'
        }
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">User Oversight</h1>
                    <p className="text-slate-500 font-medium">Control institutional access and monitor stakeholder credibility</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-xl border-gov overflow-hidden">
                <div className="p-3 sm:p-4 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 blue-gradient-soft">
                    <div className="flex gap-2 w-full sm:w-auto">
                        <div className="relative flex-1 sm:flex-none">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all w-full sm:min-w-[320px] shadow-sm"
                            />
                        </div>
                        <button className="p-3 bg-white border border-slate-200 text-slate-400 rounded-2xl hover:text-blue-600 transition-all shadow-sm">
                            <Filter size={18} />
                        </button>
                    </div>
                    <div className="flex gap-8 text-xs font-bold mr-4">
                        <div className="text-center">
                            <p className="text-slate-400 mb-1">Total Users</p>
                            <p className="text-slate-900 text-lg">{users.length.toLocaleString()}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-slate-400 mb-1">Active Now</p>
                            <p className="text-emerald-600 text-lg">{users.filter(u => u.status === 'Active').length.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <DataTable
                    data={users.filter(u => {
                        const search = (searchTerm || globalSearchTerm || '').toLowerCase();
                        if (!search) return true;
                        return u.name.toLowerCase().includes(search) ||
                            u.email.toLowerCase().includes(search) ||
                            (u.location && u.location.toLowerCase().includes(search));
                    })}
                    columns={columns}
                />
            </div>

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

export default UsersView;
