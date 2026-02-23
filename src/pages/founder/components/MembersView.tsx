
import React, { useState, useEffect } from 'react';
import {
  Search,
  Shield,
  Clock,
  UserPlus,
  Mail,
  MoreHorizontal
} from 'lucide-react';
import { adminService } from '../../../services/adminService';

interface InvestorUser {
  id: string;
  full_name: string;
  email: string;
  role: string;
  status: string;
  last_active_at: string | null;
  created_at: string;
}

const MembersView: React.FC = () => {
  const [members, setMembers] = useState<InvestorUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'investor' | 'entrepreneur'>('all');

  useEffect(() => {
    fetchMembers();
  }, [roleFilter]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      // Fetch real users from the backend, filtered by role
      const role = roleFilter === 'all' ? undefined : roleFilter;
      const response = await adminService.getUsers(role);
      if (response.success && Array.isArray(response.users)) {
        setMembers(response.users);
      } else {
        setMembers([]);
      }
    } catch (error) {
      console.error('Failed to fetch members:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMembers = members.filter(m =>
    m.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    m.email?.toLowerCase().includes(search.toLowerCase())
  );

  const getRoleBadge = (role: string) => {
    switch (role?.toLowerCase()) {
      case 'investor': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'entrepreneur':
      case 'founder': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'admin': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getStatusDot = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'bg-emerald-500';
      case 'invited': return 'bg-amber-400 animate-pulse';
      case 'banned': return 'bg-red-500';
      default: return 'bg-slate-300';
    }
  };

  const formatLastActive = (date: string | null) => {
    if (!date) return 'Never';
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Platform Users</h1>
          <p className="text-slate-500 mt-1">
            {loading ? 'Loading...' : `${filteredMembers.length} users registered`}
          </p>
        </div>
        <button className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-bold hover:opacity-90 shadow-lg shadow-blue-200 transition-all">
          <UserPlus size={18} />
          Invite User
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between gap-4 flex-wrap">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'investor', 'entrepreneur'] as const).map(r => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${roleFilter === r ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                {r === 'all' ? 'All Users' : r === 'investor' ? 'Investors' : 'Entrepreneurs'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider">User</th>
                <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider">Role</th>
                <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider">Status</th>
                <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider">Joined</th>
                <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider text-right">Last Active</th>
                <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-8 py-12 text-center">
                    <div className="flex items-center justify-center gap-3 text-slate-400">
                      <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                      Loading users...
                    </div>
                  </td>
                </tr>
              ) : filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-12 text-center text-slate-500 italic">
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-blue-50/20 transition-colors">
                    <td className="px-8 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-blue-700 font-bold text-sm border border-blue-100">
                          {(member.full_name?.[0] || member.email?.[0] || 'U').toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{member.full_name || 'Unknown'}</p>
                          <p className="text-xs text-slate-400 flex items-center gap-1">
                            <Mail size={11} /> {member.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-4">
                      <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded border ${getRoleBadge(member.role)}`}>
                        {member.role}
                      </span>
                    </td>
                    <td className="px-8 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${getStatusDot(member.status)}`}></div>
                        <span className="text-xs font-medium text-slate-700">{member.status || 'Active'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-4">
                      <span className="text-xs text-slate-500">
                        {new Date(member.created_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-8 py-4 text-right">
                      <span className="text-xs text-slate-500">{formatLastActive(member.last_active_at)}</span>
                    </td>
                    <td className="px-8 py-4 text-right">
                      <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer summary */}
        {!loading && filteredMembers.length > 0 && (
          <div className="px-8 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">
              Showing {filteredMembers.length} of {members.length} users
            </span>
            <div className="flex gap-4 text-xs font-bold">
              <span className="text-blue-600">{members.filter(m => m.role === 'investor').length} Investors</span>
              <span className="text-indigo-600">{members.filter(m => ['entrepreneur', 'founder'].includes(m.role)).length} Entrepreneurs</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MembersView;
