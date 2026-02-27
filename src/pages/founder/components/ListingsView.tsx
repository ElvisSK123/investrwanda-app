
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
import { dealService } from '../../../services/dealService';
import { notificationService } from '../../../services/notificationService';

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
  const [showDealModal, setShowDealModal] = useState(false);
  const [dealFormData, setDealFormData] = useState({
    investor_name: '',
    investor_email: '',
    amount: 0,
    deal_type: 'Equity' as 'Equity' | 'Profit Share' | 'Asset Purchase',
    confirmed_at: new Date().toISOString().split('T')[0],
    notes: ''
  });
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
      // Get the currently logged-in user
      const userStr = localStorage.getItem('invest_rwanda_user') || localStorage.getItem('user');
      const currentUser = userStr ? JSON.parse(userStr) : null;

      if (!currentUser?.id) {
        console.error('No founder ID found');
        setLoading(false);
        return;
      }

      const response = await listingService.getFounderListings(currentUser.id);
      const mappedListings: Listing[] = (response && Array.isArray(response.listings)) ? response.listings.map((item: any) => ({
        ...item,
        fundingGoal: parseFloat(item.asking_price || item.asking || item.funding_needed || '0') || 0,
        roi: parseFloat(item.roi || item.expected_roi || '0') || 0,
        createdAt: new Date(item.created_at || Date.now()).toLocaleDateString(),
        views: item.views || 0,
        saves: 0,
        clicks: 0,
        requests: 0
      })) : [];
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

  const handleConfirmDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListing) return;

    setUpdatingId(selectedListing.id);
    try {
      // 1. Confirm Deal via Service
      await dealService.confirmDeal({
        ...dealFormData,
        listing_id: selectedListing.id
      });

      // 2. Update Listing Status
      await listingService.updateStatus(selectedListing.id, 'Deal Closed');

      // 3. Update Local State
      setListings(prev => prev.map(l => l.id === selectedListing.id ? { ...l, status: 'Deal Closed' } : l));
      setSelectedListing(prev => prev ? { ...prev, status: 'Deal Closed' } : null);

      // 4. Optimistic Stat Update (Immediate UI response)
      setStats(prev => ({
        ...prev,
        deals: prev.deals + 1,
        dealsTrend: `+${prev.deals + 1}`
      }));

      // 5. Analytics Tracking
      try {
        await analyticsService.trackDealConfirmation(selectedListing.id, dealFormData.amount);
      } catch (trackErr) {
        console.warn('Analytics tracking failed:', trackErr);
      }

      setShowDealModal(false);
      alert('Deal successfully confirmed! Investor has been notified.');

      // 6. Background Sync
      fetchStats();
    } catch (err) {
      console.error('Failed to confirm deal:', err);
      alert('Failed to confirm deal. Please check the investor details and try again.');
    } finally {
      setUpdatingId(null);
    }
  };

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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <StatCard icon={<Eye className="text-blue-500" size={20} />} label="Total Views" value={stats.views.toLocaleString()} trend={stats.viewsTrend} />
        <StatCard icon={<Bookmark className="text-purple-500" size={20} />} label="Total Saves" value={stats.saves.toLocaleString()} trend={stats.savesTrend} />
        <StatCard icon={<TrendingUp className="text-green-600" size={20} />} label="Total Deals" value={stats.deals.toLocaleString()} trend={stats.dealsTrend} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Listings Table */}
        <div className={`${selectedListing ? 'xl:col-span-2' : 'xl:col-span-3'} bg-white rounded-2xl border border-slate-200 overflow-visible shadow-sm transition-all duration-300`}>
          {loading ? (
            <div className="flex items-center justify-center py-20 gap-3 text-slate-400">
              <Loader2 className="animate-spin" size={20} />
              Loading listings...
            </div>
          ) : (
            <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[640px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 tracking-wider">Listing Title</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 tracking-wider text-right">Goal</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 tracking-wider text-right">ROI</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 tracking-wider text-center">Actions</th>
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
                        <p className="text-xs text-slate-500">{item.category} • {item.locationString || 'Rwanda'}</p>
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
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border tracking-wide transition-all hover:shadow-sm ${statusOpt.style} ${isUpdating ? 'opacity-60 cursor-wait' : 'cursor-pointer hover:opacity-80'}`}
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
            </div>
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
                <p className="text-[10px] font-bold text-slate-400 tracking-widest mb-2">Status</p>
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
                  <span className="text-sm font-medium text-slate-700">{selectedListing.locationString || 'Rwanda'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Created</span>
                  <span className="text-sm font-medium text-slate-700">{selectedListing.createdAt}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                {selectedListing.status === 'Published' && (
                  <button
                    onClick={() => {
                      setDealFormData({
                        ...dealFormData,
                        amount: selectedListing.fundingGoal || 0
                      });
                      setShowDealModal(true);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 mb-4"
                  >
                    <CheckCircle2 size={16} /> Mark Deal as Confirmed
                  </button>
                )}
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

      {/* Deal Confirmation Modal */}
      {showDealModal && selectedListing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Confirm Closed Deal</h2>
                <p className="text-[10px] text-slate-500 font-medium">Official investment record for {selectedListing.title}</p>
              </div>
              <button onClick={() => setShowDealModal(false)} className="p-2 hover:bg-white rounded-full text-slate-400 transition-colors shadow-sm">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleConfirmDeal} className="p-5 space-y-4">
              <div className="bg-slate-50/80 rounded-[1.5rem] p-5 border border-slate-100/50 space-y-4 shadow-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-[10px] font-black text-slate-400 tracking-widest mb-1.5 px-0.5">Investor Name</label>
                    <input
                      type="text"
                      required
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all shadow-sm"
                      placeholder="e.g. John Smith"
                      value={dealFormData.investor_name}
                      onChange={e => setDealFormData({ ...dealFormData, investor_name: e.target.value })}
                    />
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-[10px] font-black text-slate-400 tracking-widest mb-1.5 px-0.5">Investor Email</label>
                    <input
                      type="email"
                      required
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all shadow-sm"
                      placeholder="investor@example.com"
                      value={dealFormData.investor_email}
                      onChange={e => setDealFormData({ ...dealFormData, investor_email: e.target.value })}
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-[10px] font-black text-slate-400 tracking-widest mb-1.5 px-0.5">Deal Amount ($)</label>
                    <input
                      type="number"
                      required
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all shadow-sm"
                      value={dealFormData.amount || ''}
                      onChange={e => setDealFormData({ ...dealFormData, amount: parseFloat(e.target.value) || 0 })}
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-[10px] font-black text-slate-400 tracking-widest mb-1.5 px-0.5">Investment Type</label>
                    <div className="relative">
                      <select
                        className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all shadow-sm appearance-none cursor-pointer"
                        value={dealFormData.deal_type}
                        onChange={e => setDealFormData({ ...dealFormData, deal_type: e.target.value as any })}
                      >
                        <option value="Equity">Equity</option>
                        <option value="Profit Share">Profit Share</option>
                        <option value="Asset Purchase">Asset Purchase</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                    </div>
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-[10px] font-black text-slate-400 tracking-widest mb-1.5 px-0.5">Confirmation Date</label>
                    <input
                      type="date"
                      required
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all shadow-sm"
                      value={dealFormData.confirmed_at}
                      onChange={e => setDealFormData({ ...dealFormData, confirmed_at: e.target.value })}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-black text-slate-400 tracking-widest mb-1.5 px-0.5">Investment Notes</label>
                    <textarea
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none transition-all shadow-sm min-h-[80px] resize-none"
                      placeholder="Details about the deal terms..."
                      value={dealFormData.notes}
                      onChange={e => setDealFormData({ ...dealFormData, notes: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowDealModal(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all border border-slate-200/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingId === selectedListing.id}
                  className="flex-[2] py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {updatingId === selectedListing.id ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  Confirm Official Deal
                </button>
              </div>

              <p className="text-[10px] text-center text-slate-400 font-medium px-4">
                This project will be marked as closed and the investor will be notified.
              </p>
            </form>
          </div>
        </div>
      )}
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
