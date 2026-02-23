
import React, { useState, useEffect, useRef } from 'react';
import {
  Eye,
  Bookmark,
  MessageSquare,
  Edit,
  Trash2,
  ExternalLink,
  TrendingUp,
  X,
  ChevronDown,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileEdit,
  XCircle,
  Loader2
} from 'lucide-react';
import { Listing, ListingStatus } from '../types';
import { listingService } from '../../../services/listingService';
import { analyticsService } from '../../../services/analyticsService';
import { API_BASE_URL } from '../../../services/api';
import { formatCurrency } from '../../../utils/formatCurrency';

interface ListingsViewProps {
  onNavigate?: (tab: string, data?: any) => void;
}

const STATUS_OPTIONS: { value: ListingStatus; label: string; icon: React.ReactNode; style: string }[] = [
  { value: 'Published', label: 'Published', icon: <CheckCircle2 size={13} />, style: 'text-blue-700 bg-blue-50 border-blue-200' },
  { value: 'Deal Closed', label: 'Deal Closed', icon: <CheckCircle2 size={13} />, style: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
];

const ListingsView: React.FC<ListingsViewProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState({
    views: 0, saves: 0, deals: 0, inquiries: 0,
    viewsTrend: '0', savesTrend: '0', dealsTrend: '0', inquiriesTrend: '0'
  });
  const [listings, setListings] = useState<Listing[]>([]);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMenuId, setStatusMenuId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const statusMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchListings();
    fetchStats();
  }, []);

  // Close status dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (statusMenuRef.current && !statusMenuRef.current.contains(e.target as Node)) {
        setStatusMenuId(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchStats = async () => {
    try {
      const data = await analyticsService.getFounderStats();
      if (data && data.summary) {
        setStats({
          views: data.summary.views || 0,
          saves: data.summary.saves || 0,
          deals: data.summary.deals || 0,
          inquiries: data.summary.inquiries || 0,
          viewsTrend: data.summary.views > 0 ? `+${data.summary.views}` : '0',
          savesTrend: data.summary.saves > 0 ? `+${data.summary.saves}` : '0',
          dealsTrend: data.summary.deals > 0 ? `+${data.summary.deals}` : '0',
          inquiriesTrend: data.summary.inquiries > 0 ? `+${data.summary.inquiries}` : '0'
        });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchListings = async () => {
    try {
      setLoading(true);
      const response = await listingService.getAllListings();
      const rawListings = (response && Array.isArray(response.listings)) ? response.listings : [];
      const mappedListings: Listing[] = rawListings.map((item: any) => ({
        id: item.id?.toString() || Math.random().toString(),
        title: item.title || 'Untitled Opportunity',
        category: item.category || 'Uncategorized',
        fundingGoal: parseFloat(item.asking?.toString().replace(/[^0-9.]/g, '') || '0'),
        roi: parseFloat(item.roi?.toString().replace(/[^0-9.]/g, '') || '0'),
        location: item.location ? `${item.location.province || ''}, ${item.location.district || ''}` : 'Rwanda',
        province: item.location?.province || '',
        district: item.location?.district || '',
        sector: item.location?.sector || '',
        cell: item.location?.cell || '',
        village: item.location?.village || '',
        status: (item.status === 'Approved' ? 'Published' : (item.status === 'Pending Review' ? 'Published' : (item.status || 'Draft'))) as ListingStatus,
        createdAt: new Date(item.created_at || Date.now()).toLocaleDateString(),
        views: item.views || 0,
        saves: 0,
        clicks: 0,
        requests: 0
      }));
      setListings(mappedListings);
    } catch (error) {
      console.error('Failed to fetch listings:', error);
    } finally {
      setLoading(false);
    }
  };

  // ── Status Change ──────────────────────────────────────────────────────────
  const handleStatusChange = async (id: string, newStatus: ListingStatus, e: React.MouseEvent) => {
    e.stopPropagation();
    setStatusMenuId(null);
    setUpdatingId(id);
    try {
      await listingService.updateStatus(id, newStatus);
      setListings(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
      if (selectedListing?.id === id) setSelectedListing(prev => prev ? { ...prev, status: newStatus } : null);
    } catch (err) {
      console.error('Failed to update status:', err);
      alert('Failed to update status. Please try again.');
    } finally {
      setUpdatingId(null);
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDeleteListing = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to permanently delete this listing? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await listingService.deleteListing(id);
      setListings(prev => prev.filter(l => l.id !== id));
      if (selectedListing?.id === id) setSelectedListing(null);
    } catch (error) {
      console.error('Error deleting listing:', error);
      alert('Failed to delete listing. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  // ── View Public Listing ────────────────────────────────────────────────────
  const handleViewPublic = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    // Open the public listing detail page in the main app (port 30020)
    window.open(`http://localhost:30020/listing/${id}`, '_blank');
  };

  // ── Edit ──────────────────────────────────────────────────────────────────
  const handleEdit = (listing: Listing, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onNavigate) {
      onNavigate('create', { editListing: listing });
    }
  };

  const getStatusOption = (status: ListingStatus) =>
    STATUS_OPTIONS.find(s => s.value === status) || STATUS_OPTIONS[0];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Platform Opportunity Management</h1>
          <p className="text-slate-500 mt-1">Manage, track, and optimize your investment listings.</p>
        </div>
        <span className="text-xs text-slate-400 font-medium">{listings.length} listings total</span>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={<Eye className="text-blue-500" size={20} />} label="Total Views" value={stats.views.toLocaleString()} trend={stats.viewsTrend} />
        <StatCard icon={<Bookmark className="text-purple-500" size={20} />} label="Total Saves" value={stats.saves.toLocaleString()} trend={stats.savesTrend} />
        <StatCard icon={<TrendingUp className="text-green-600" size={20} />} label="Total Deals" value={stats.deals.toLocaleString()} trend={stats.dealsTrend} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Listings Table */}
        <div className={`${selectedListing ? 'xl:col-span-2' : 'xl:col-span-3'} bg-white rounded-2xl border border-slate-200 overflow-visible shadow-sm transition-all duration-300`}>
          {loading ? (
            <div className="flex items-center justify-center py-20 gap-3 text-slate-400">
              <Loader2 className="animate-spin" size={20} />
              Loading listings...
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Listing Title</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Goal</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">ROI</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {listings.map((item) => {
                  const statusOpt = getStatusOption(item.status);
                  const isDeleting = deletingId === item.id;
                  const isUpdating = updatingId === item.id;
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-blue-50/20 transition-colors cursor-pointer group/row ${selectedListing?.id === item.id ? 'bg-blue-50/40' : ''} ${isDeleting ? 'opacity-40 pointer-events-none' : ''}`}
                      onClick={() => setSelectedListing(selectedListing?.id === item.id ? null : item)}
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800 text-sm">{item.title}</p>
                        <p className="text-xs text-slate-500">{item.category} • {item.location}</p>
                      </td>

                      {/* Clickable Status Badge */}
                      <td className="px-6 py-4">
                        <div className="relative inline-block" ref={statusMenuId === item.id ? statusMenuRef : null}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setStatusMenuId(statusMenuId === item.id ? null : item.id);
                            }}
                            disabled={isUpdating}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase tracking-wide transition-all hover:shadow-sm ${statusOpt.style} ${isUpdating ? 'opacity-60 cursor-wait' : 'cursor-pointer hover:opacity-80'}`}
                          >
                            {isUpdating ? <Loader2 size={11} className="animate-spin" /> : statusOpt.icon}
                            {item.status}
                            <ChevronDown size={10} className={`transition-transform ${statusMenuId === item.id ? 'rotate-180' : ''}`} />
                          </button>

                          {statusMenuId === item.id && (
                            <div className="absolute top-full left-0 mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                              {STATUS_OPTIONS.map(opt => (
                                <button
                                  key={opt.value}
                                  onClick={(e) => handleStatusChange(item.id, opt.value, e)}
                                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs font-bold transition-colors hover:bg-slate-50 ${item.status === opt.value ? 'text-blue-600 bg-blue-50/50' : 'text-slate-700'}`}
                                >
                                  <span className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border ${opt.style}`}>
                                    {opt.icon} {opt.label}
                                  </span>
                                  {item.status === opt.value && <CheckCircle2 size={12} className="ml-auto text-blue-600" />}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-semibold text-slate-700">{formatCurrency(item.fundingGoal)}</p>
                        <p className="text-xs text-slate-400">{item.createdAt}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="text-sm font-bold text-blue-600">{item.roi}%</p>
                      </td>

                      {/* Action Buttons */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-1.5 opacity-0 group-hover/row:opacity-100 transition-opacity">
                          {/* Edit */}
                          <button
                            title="Edit Listing"
                            className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                            onClick={(e) => handleEdit(item, e)}
                          >
                            <Edit size={15} />
                          </button>
                          {/* View Public */}
                          <button
                            title="View Public Listing"
                            className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600 rounded-lg transition-colors"
                            onClick={(e) => handleViewPublic(item.id, e)}
                          >
                            <ExternalLink size={15} />
                          </button>
                          {/* Delete */}
                          <button
                            title="Delete Listing"
                            className="p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors"
                            onClick={(e) => handleDeleteListing(item.id, e)}
                            disabled={isDeleting}
                          >
                            {isDeleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {listings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <AlertCircle className="mx-auto mb-3 text-slate-300" size={32} />
                      <p className="text-slate-500 font-medium">No listings found.</p>
                      <p className="text-slate-400 text-sm mt-1">Create your first opportunity to get started.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Side Panel: Selected Listing Details */}
        {selectedListing && (
          <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex justify-between items-start mb-5">
                <div>
                  <h3 className="font-bold text-slate-800 text-sm leading-tight">{selectedListing.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{selectedListing.category}</p>
                </div>
                <button onClick={() => setSelectedListing(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors">
                  <X size={15} />
                </button>
              </div>

              {/* Status Changer in Side Panel */}
              <div className="mb-5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Status</p>
                <div className="grid grid-cols-2 gap-2">
                  {STATUS_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={(e) => handleStatusChange(selectedListing.id, opt.value, e)}
                      disabled={updatingId === selectedListing.id}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold border transition-all ${selectedListing.status === opt.value ? opt.style + ' shadow-sm' : 'text-slate-500 bg-slate-50 border-slate-200 hover:bg-slate-100'}`}
                    >
                      {opt.icon} {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stats */}
              <div className="space-y-3 mb-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Funding Goal</span>
                  <span className="text-sm font-bold text-slate-800">{formatCurrency(selectedListing.fundingGoal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Expected ROI</span>
                  <span className="text-sm font-bold text-blue-600">{selectedListing.roi}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Location</span>
                  <span className="text-sm font-medium text-slate-700">{selectedListing.location}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Created</span>
                  <span className="text-sm font-medium text-slate-700">{selectedListing.createdAt}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <button
                  onClick={(e) => handleViewPublic(selectedListing.id, e)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 text-sm font-bold hover:bg-blue-100 transition-colors"
                >
                  <ExternalLink size={15} /> View Public Listing
                </button>
                <button
                  onClick={(e) => handleEdit(selectedListing, e)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm font-bold hover:bg-slate-100 transition-colors"
                >
                  <Edit size={15} /> Edit Listing
                </button>
                <button
                  onClick={(e) => handleDeleteListing(selectedListing.id, e)}
                  disabled={deletingId === selectedListing.id}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-100 bg-red-50 text-red-600 text-sm font-bold hover:bg-red-100 transition-colors disabled:opacity-50"
                >
                  {deletingId === selectedListing.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                  Delete Listing
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string; trend: string }> = ({ icon, label, value, trend }) => (
  <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-start justify-between shadow-sm">
    <div>
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 bg-slate-50 rounded-lg">{icon}</div>
        <span className="text-sm font-medium text-slate-500">{label}</span>
      </div>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
    </div>
    <div className="flex items-center gap-1 text-blue-600 text-xs font-bold bg-blue-50 px-1.5 py-0.5 rounded">
      <TrendingUp size={12} />
      {trend}
    </div>
  </div>
);

export default ListingsView;
