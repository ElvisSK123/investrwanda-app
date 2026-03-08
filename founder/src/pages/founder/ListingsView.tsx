
import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Listing, ListingStatus } from './types';
import { listingService } from '../../services/listingService';
import { analyticsService } from '../../services/analyticsService';
import { API_BASE_URL } from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { dealService } from '../../services/dealService';
import { notificationService } from '../../services/notificationService';
import { ConfirmModal } from '../../components/ConfirmModal';

interface ListingsViewProps {
  onNavigate?: (tab: string, data?: any) => void;
  searchTerm?: string;
}

const STATUS_OPTIONS: { value: ListingStatus; label: string; style: string }[] = [
  { value: 'Published', label: 'Published', style: 'text-blue-700 bg-blue-50 border-blue-200' },
  { value: 'Deal Closed', label: 'Deal Closed', style: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
];

const ListingsView: React.FC<ListingsViewProps> = ({ onNavigate, searchTerm }) => {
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
  const [dealConfirmedData, setDealConfirmedData] = useState<any>(null);
  const [dealFormData, setDealFormData] = useState({
    investor_name: '',
    investor_email: '',
    amount: 0,
    deal_type: 'Equity' as 'Equity' | 'Profit Share' | 'Asset Purchase',
    confirmed_at: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const statusMenuRef = useRef<HTMLDivElement>(null);

  // Confirmation Modals State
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
    onConfirm: () => { }
  });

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
      const userStr = localStorage.getItem('invest_rwanda_user') || localStorage.getItem('user');
      const currentUser = userStr ? JSON.parse(userStr) : null;

      if (!currentUser?.id) {
        console.error('No founder ID found');
        setLoading(false);
        return;
      }

      const response = await listingService.getFounderListings(currentUser.id);
      const parseAmount = (val: any) => {
        if (typeof val === 'number') return val;
        if (!val || val === 'N/A') return 0;
        const cleaned = String(val).replace(/[^0-9.]/g, '');
        return parseFloat(cleaned) || 0;
      };

      const mappedListings: Listing[] = (response && Array.isArray(response.listings)) ? response.listings.map((item: any) => ({
        ...item,
        fundingGoal: parseAmount(item.asking_price || item.asking || item.funding_needed),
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

  const handleStatusChange = async (id: string, newStatus: ListingStatus, e: React.MouseEvent) => {
    e.stopPropagation();
    setStatusMenuId(null);
    setUpdatingId(id);
    try {
      await listingService.updateStatus(id, newStatus);
      setListings((prev: Listing[]) => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
      if (selectedListing?.id === id) setSelectedListing((prev: Listing | null) => prev ? { ...prev, status: newStatus } : null);
    } catch (err) {
      console.error('Failed to update status:', err);
      setConfirmModalConfig({
        isOpen: true,
        title: "Update Failed",
        message: "Failed to update listing status. Please check your connection and try again.",
        type: "danger",
        confirmText: "Close",
        positionRect: e.currentTarget.getBoundingClientRect(),
        onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteListing = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();

    setConfirmModalConfig({
      isOpen: true,
      title: "Delete Listing",
      message: "Are you sure you want to permanently delete this listing? This action cannot be undone and will remove all associated data.",
      type: "danger",
      confirmText: "Delete Listing",
      positionRect: rect,
      onConfirm: async () => {
        setDeletingId(id);
        try {
          await listingService.deleteListing(id);
          setListings((prev: Listing[]) => prev.filter(l => l.id !== id));
          if (selectedListing?.id === id) setSelectedListing(null);
        } catch (error) {
          console.error('Error deleting listing:', error);
          setConfirmModalConfig({
            isOpen: true,
            title: "Delete Failed",
            message: "An error occurred while trying to delete this listing.",
            type: "danger",
            confirmText: "Close",
            positionRect: rect,
            onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
          });
        } finally {
          setDeletingId(null);
          setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }));
        }
      }
    });
  };

  const handleViewPublic = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    window.open(`http://localhost:30020/listing/${id}`, '_blank');
  };

  const handleEdit = (listing: Listing, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onNavigate) {
      onNavigate('create', { editListing: listing });
    }
  };

  const handleViewDealDetails = async (listingId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setUpdatingId(listingId);
    try {
      const deals = await dealService.getClosedDeals(listingId);
      if (deals && deals.length > 0) {
        const listing = listings.find(l => l.id === listingId);
        if (listing && !selectedListing) setSelectedListing(listing);

        setDealConfirmedData({
          ...deals[0],
          listing_title: deals[0].listing_title || listing?.title || 'Investment Deal'
        });
        setShowDealModal(true);
      } else {
        setConfirmModalConfig({
          isOpen: true,
          title: "No Details",
          message: "No deal details found for this listing.",
          type: "info",
          confirmText: "Understood",
          positionRect: e?.currentTarget?.getBoundingClientRect(),
          onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
        });
      }
    } catch (err) {
      console.error('Failed to fetch deal details:', err);
      setConfirmModalConfig({
        isOpen: true,
        title: "Load Error",
        message: "Failed to load deal details. Please try again.",
        type: "danger",
        confirmText: "Close",
        positionRect: e?.currentTarget?.getBoundingClientRect(),
        onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusOption = (status: ListingStatus) =>
    STATUS_OPTIONS.find(s => s.value === status) || STATUS_OPTIONS[0];

  const handleConfirmDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedListing) return;

    setUpdatingId(selectedListing.id);
    try {
      await dealService.confirmDeal({
        ...dealFormData,
        listing_id: selectedListing.id
      });
      await listingService.updateStatus(selectedListing.id, 'Deal Closed');
      setListings((prev: Listing[]) => prev.map(l => l.id === selectedListing.id ? { ...l, status: 'Deal Closed' } : l));
      setSelectedListing((prev: Listing | null) => prev ? { ...prev, status: 'Deal Closed' } : null);
      setStats((prev: any) => ({
        ...prev,
        deals: prev.deals + 1,
        dealsTrend: `+${prev.deals + 1}`
      }));
      try {
        await analyticsService.trackDealConfirmation(selectedListing.id, dealFormData.amount);
      } catch (trackErr) {
        console.warn('Analytics tracking failed:', trackErr);
      }
      setDealConfirmedData({ ...dealFormData, listing_title: selectedListing.title });
      fetchStats();
    } catch (err) {
      console.error('Failed to confirm deal:', err);
      setConfirmModalConfig({
        isOpen: true,
        title: "Confirmation Failed",
        message: "Failed to confirm deal. Please check the investor details and try again.",
        type: "danger",
        confirmText: "Try Again",
        onConfirm: () => setConfirmModalConfig((prev: any) => ({ ...prev, isOpen: false }))
      });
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
        <StatCard label="Total Views" value={stats.views.toLocaleString()} />
        <StatCard label="Total Saves" value={stats.saves.toLocaleString()} />
        <StatCard label="Total Deals" value={stats.deals.toLocaleString()} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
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
                  {listings.filter(item => !searchTerm || item.title.toLowerCase().includes(searchTerm.toLowerCase())).map((item) => {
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
                          <p className="text-xs text-slate-500">{item.category}</p>
                        </td>

                        <td className="px-6 py-4">
                          <div className="relative inline-block" ref={statusMenuId === item.id ? statusMenuRef : null}>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setStatusMenuId(statusMenuId === item.id ? null : item.id);
                              }}
                              disabled={isUpdating}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border tracking-wide transition-all ${statusOpt.style} ${isUpdating ? 'opacity-60 cursor-wait' : 'cursor-pointer hover:opacity-80'}`}
                            >
                              {isUpdating && <Loader2 size={11} className="animate-spin" />}
                              {item.status}
                            </button>

                            {statusMenuId === item.id && (
                              <div className="absolute top-full left-0 mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                                {STATUS_OPTIONS.map(opt => (
                                  <button
                                    key={opt.value}
                                    onClick={(e) => handleStatusChange(item.id, opt.value, e)}
                                    className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs font-bold transition-colors hover:bg-slate-50 ${item.status === opt.value ? 'text-blue-600 bg-blue-50/50' : 'text-slate-700'}`}
                                  >
                                    <span className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border ${opt.style}`}>
                                      {opt.label}
                                    </span>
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

                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2 opacity-0 group-hover/row:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => handleEdit(item, e)}
                              className="text-xs font-bold text-blue-600 hover:underline"
                            >
                              Edit
                            </button>
                            <button
                              onClick={(e) => handleViewPublic(item.id, e)}
                              className="text-xs font-bold text-slate-500 hover:underline"
                            >
                              View
                            </button>
                            <button
                              onClick={(e) => handleDeleteListing(item.id, e)}
                              disabled={isDeleting}
                              className="text-xs font-bold text-red-500 hover:underline disabled:opacity-50"
                            >
                              {isDeleting ? '...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {listings.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-16 text-center text-slate-400">
                        No listings found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedListing && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit">
            <div className="flex justify-between items-start mb-5">
              <div>
                <h3 className="font-bold text-slate-800 text-sm leading-tight">{selectedListing.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{selectedListing.category}</p>
              </div>
              <button onClick={() => setSelectedListing(null)} className="text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold text-slate-400 tracking-widest mb-2">Status</p>
                <div className="grid grid-cols-1 gap-2">
                  {STATUS_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={(e) => handleStatusChange(selectedListing.id, opt.value, e)}
                      disabled={updatingId === selectedListing.id}
                      className={`px-3 py-2 rounded-xl text-[11px] font-bold border transition-all ${selectedListing.status === opt.value ? opt.style : 'text-slate-500 bg-slate-50 border-slate-200'}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2">
                {selectedListing.status === 'Published' && (
                  <button
                    onClick={() => setShowDealModal(true)}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700"
                  >
                    Confirm Deal
                  </button>
                )}
                {selectedListing.status === 'Deal Closed' && (
                  <button
                    onClick={(e) => handleViewDealDetails(selectedListing.id, e)}
                    className="w-full py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold"
                  >
                    View Details
                  </button>
                )}
                <button
                  onClick={(e) => handleViewPublic(selectedListing.id, e)}
                  className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 text-[11px] font-bold"
                >
                  View Public
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {showDealModal && selectedListing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800">{dealConfirmedData ? 'Deal Details' : 'Confirm Deal'}</h2>
              <button onClick={() => setShowDealModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            {dealConfirmedData ? (
              <div className="p-6 text-center space-y-6">
                <div>
                  <CheckCircle2 size={48} className="mx-auto text-emerald-500 mb-4" />
                  <h3 className="text-xl font-bold text-slate-900">Deal Finalized</h3>
                  <p className="text-sm text-slate-500 mt-1">The investment deal for <span className="font-semibold text-slate-800">{dealConfirmedData.listing_title}</span> has been confirmed.</p>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-left space-y-3">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                    <span className="text-xs font-bold text-slate-400 tracking-widest">Investor Name</span>
                    <span className="text-sm font-semibold text-slate-800">{dealConfirmedData.investor_name}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                    <span className="text-xs font-bold text-slate-400 tracking-widest">Contact Email</span>
                    <span className="text-sm text-slate-600">{dealConfirmedData.investor_email}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 pt-3 border-t border-slate-200">
                    <span className="text-xs font-bold text-slate-400 tracking-widest">Type</span>
                    <span className="text-sm font-semibold text-slate-800">{dealConfirmedData.deal_type || dealConfirmedData.payment_method || 'Equity'}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                    <span className="text-xs font-bold text-slate-400 tracking-widest">Date</span>
                    <span className="text-sm font-semibold text-slate-800">{new Date(dealConfirmedData.confirmed_at || dealConfirmedData.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 pt-3 border-t border-slate-200">
                    <span className="text-xs font-bold text-slate-400 tracking-widest">Investment</span>
                    <span className="text-lg font-black text-emerald-600">{formatCurrency(dealConfirmedData.amount)}</span>
                  </div>
                </div>

                <button onClick={() => { setShowDealModal(false); setDealConfirmedData(null); }} className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 transition-colors text-white rounded-xl font-bold text-sm">
                  Close Details
                </button>
              </div>
            ) : (
              <form onSubmit={handleConfirmDeal} className="p-5 space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Investor Name"
                    className="w-full p-3 border border-slate-200 rounded-xl text-sm"
                    value={dealFormData.investor_name}
                    onChange={e => setDealFormData({ ...dealFormData, investor_name: e.target.value })}
                  />
                  <input
                    type="email"
                    required
                    placeholder="Investor Email"
                    className="w-full p-3 border border-slate-200 rounded-xl text-sm"
                    value={dealFormData.investor_email}
                    onChange={e => setDealFormData({ ...dealFormData, investor_email: e.target.value })}
                  />
                  <input
                    type="number"
                    required
                    placeholder="Amount"
                    className="w-full p-3 border border-slate-200 rounded-xl text-sm"
                    value={dealFormData.amount || ''}
                    onChange={e => setDealFormData({ ...dealFormData, amount: parseFloat(e.target.value) || 0 })}
                  />
                  <select
                    className="w-full p-3 border border-slate-200 rounded-xl text-sm bg-white"
                    value={dealFormData.deal_type}
                    onChange={e => setDealFormData({ ...dealFormData, deal_type: e.target.value as any })}
                  >
                    <option value="Equity">Equity</option>
                    <option value="Profit Share">Profit Share</option>
                    <option value="Asset Purchase">Asset Purchase</option>
                    <option value="Debt">Debt (Loan)</option>
                    <option value="Convertible Note">Convertible Note</option>
                  </select>
                  <input
                    type="date"
                    required
                    className="w-full p-3 border border-slate-200 rounded-xl text-sm bg-white"
                    value={dealFormData.confirmed_at}
                    onChange={e => setDealFormData({ ...dealFormData, confirmed_at: e.target.value })}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowDealModal(false)} className="flex-1 py-3 bg-slate-100 rounded-xl font-bold text-slate-600">Cancel</button>
                  <button type="submit" className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold">Confirm Deal</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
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

const StatCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col shadow-sm">
    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{label}</span>
    <p className="text-2xl font-black text-slate-800">{value}</p>
  </div>
);

export default ListingsView;
