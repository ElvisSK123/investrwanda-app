
import React, { useState, useEffect } from 'react';
import {
    Search,
    MoreHorizontal,
    UserX,
    Key,
    Mail,
    Filter,
    Calendar
} from 'lucide-react';
import DataTable from './DataTable';
import { User } from '../types';
import { adminService } from '../../../services/adminService';
import { messageService } from '../../../services/messageService';

const UsersView: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setLoading(true);
                const response = await adminService.getUsers() as any;
                // Handle response structure
                const userList = Array.isArray(response) ? response : (response.users || []);

                const mappedUsers: User[] = userList.map((u: any) => ({
                    id: u.id.toString(),
                    name: u.full_name || u.name || 'Unknown',
                    email: u.email,
                    role: (u.role as any) || 'Reviewer',
                    status: u.status || 'Active',
                    joinedDate: new Date(u.created_at || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
                    lastActive: new Date(u.last_active_at || u.created_at || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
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
    }, []);

    const columns = [
        {
            header: 'User Profile',
            accessor: (u: any) => (
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg blue-gradient-vibrant flex items-center justify-center text-[10px] text-white font-bold">
                        {u.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                        <p className="font-bold text-slate-800">{u.name}</p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                    </div>
                </div>
            )
        },
        {
            header: 'Role',
            accessor: (u: User) => (
                <span className="text-xs font-semibold text-slate-600 px-2 py-1 bg-slate-100 rounded-md">
                    {u.role}
                </span>
            )
        },
        {
            header: 'Status',
            accessor: (u: User) => (
                <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${u.status === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
                    <span className={`text-xs font-semibold ${u.status === 'Active' ? 'text-emerald-600' : 'text-slate-500'}`}>
                        {u.status}
                    </span>
                </div>
            )
        },
        {
            header: 'Joined Date',
            accessor: (u: User) => (
                <div className="flex items-center gap-2 text-slate-500">
                    <Calendar size={12} className="text-slate-400" />
                    <span>{u.joinedDate}</span>
                </div>
            )
        },
        { header: 'Last Activity', accessor: 'lastActive' as keyof User },
        {
            header: 'Actions',
            accessor: (u: User) => (
                <div className="flex items-center gap-1">
                    <button
                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"
                        title="Reset Password"
                        onClick={async () => {
                            if (confirm(`Send a password reset link to ${u.email}?`)) {
                                const res = await adminService.resetPassword(u.id);
                                if (res.success !== false) alert('Reset link sent successfully!');
                                else alert('Failed to send reset link: ' + (res.message || 'Unknown error'));
                            }
                        }}
                    >
                        <Key size={14} />
                    </button>
                    <button
                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"
                        title="Send Email"
                        onClick={async () => {
                            const content = prompt(`Enter message for ${u.name}:`);
                            if (content) {
                                try {
                                    await messageService.sendMessage({
                                        receiver_id: parseInt(u.id),
                                        subject: 'Institutional Message from InvestRwanda',
                                        content: content
                                    });
                                    alert('Email sent successfully!');
                                } catch (e) {
                                    alert('Failed to send email.');
                                }
                            }
                        }}
                    >
                        <Mail size={14} />
                    </button>
                    <button
                        className="p-2 hover:bg-rose-50 rounded-lg text-rose-400"
                        title={u.status === 'Active' ? "Suspend Account" : "Activate Account"}
                        onClick={async () => {
                            if (confirm(`Are you sure you want to ${u.status === 'Active' ? 'suspend' : 'activate'} this user?`)) {
                                const newStatus = u.status === 'Active' ? 'Suspended' : 'Active';
                                await adminService.updateUserStatus(u.id, newStatus);
                                setUsers(users.map(user => user.id === u.id ? { ...user, status: newStatus as any } : user));
                            }
                        }}
                    >
                        <UserX size={14} />
                    </button>
                    <button
                        className="p-2 hover:bg-red-50 rounded-lg text-red-500"
                        title="Delete User"
                        onClick={async () => {
                            if (confirm('Are you sure you want to permanently delete this user?')) {
                                await adminService.deleteUser(u.id);
                                setUsers(users.filter(user => user.id !== u.id));
                            }
                        }}
                    >
                        <MoreHorizontal size={14} className="rotate-90" />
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
                <div className="p-4 sm:p-8 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 blue-gradient-soft">
                    <div className="flex gap-4 w-full sm:w-auto">
                        <div className="relative flex-1 sm:flex-none">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                className="pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all w-full sm:min-w-[320px] shadow-sm"
                            />
                        </div>
                        <button className="p-3 bg-white border border-slate-200 text-slate-400 rounded-2xl hover:text-blue-600 transition-all shadow-sm">
                            <Filter size={18} />
                        </button>
                    </div>
                    <div className="flex gap-8 text-xs font-bold">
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
                <DataTable data={users} columns={columns} />
            </div>
        </div>
    );
};

export default UsersView;
