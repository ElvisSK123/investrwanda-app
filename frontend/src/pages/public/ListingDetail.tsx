
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Listing, GalleryItem } from '../../types';
import { listingService } from '../../services/listingService';

const ListingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchListing(id);
    }
  }, [id]);

  const fetchListing = async (listingId: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await listingService.getListingById(listingId);
      if (response && response.id) {
        setListing(response);
      } else {
        setError('Listing not found');
      }
    } catch (err) {
      console.error('Failed to fetch listing', err);
      setError('Unable to load listing details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white pt-32 pb-32 px-6 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-600 font-medium">Loading listing details...</p>
        </div>
      </div>
    );
  }

  // If listing not found, show error or redirect
  if (error || !listing) {
    return (
      <div className="min-h-screen bg-white pt-32 pb-32 px-6 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-black text-slate-950 mb-4">Listing Not Found</h1>
          <button
            onClick={() => navigate('/Opportunities')}
            className="px-8 py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700"
          >
            Return to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const [activeTab, setActiveTab] = useState<'pitch' | 'market' | 'financials' | 'team' | 'documents'>('pitch');
  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [isSaved, setIsSaved] = useState(false);

  const gallery: GalleryItem[] = [
    ...(listing.gallery || []),
    ...(listing.pitchVideoUrl ? [{ type: 'video' as const, url: listing.pitchVideoUrl, label: 'Pitch Video' }] : []),
    ...(listing.walkthroughVideoUrl ? [{ type: 'video' as const, url: listing.walkthroughVideoUrl, label: 'Site Walkthrough' }] : []),
    ...(listing.founderVideoUrl ? [{ type: 'video' as const, url: listing.founderVideoUrl, label: 'Founder Introduction' }] : [])
  ];

  if (gallery.length === 0) gallery.push({ type: 'image', url: listing.image });

  const nextMedia = () => setActiveMediaIdx((prev) => (prev + 1) % gallery.length);
  const prevMedia = () => setActiveMediaIdx((prev) => (prev - 1 + gallery.length) % gallery.length);

  // Simple bar chart visualization for financial projections
  const renderROIChart = () => {
    if (!listing.projections) return null;
    const maxRev = Math.max(...listing.projections.map(p => p.revenue));

    return (
      <div className="space-y-8 mt-10">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Projected Revenue Growth</h4>
        <div className="flex items-end justify-between h-48 gap-4 px-4">
          {listing.projections.map((p, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center group/bar">
              <div
                className="w-full bg-blue-600 rounded-t-xl transition-all duration-1000 group-hover/bar:bg-blue-400 relative"
                style={{ height: `${(p.revenue / maxRev) * 100}%` }}
              >
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover/bar:opacity-100 transition-opacity bg-slate-900 text-white text-[9px] font-black px-2 py-1 rounded-md whitespace-nowrap">
                  ${(p.revenue / 1000).toFixed(0)}K
                </div>
              </div>
              <span className="mt-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">{p.year}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white pt-24 sm:pt-32 pb-16 sm:pb-32 px-4 sm:px-6 selection:bg-blue-600 selection:text-white">
      <div className="max-w-[1440px] mx-auto">
        {/* Navigation & Top Actions */}
        <div className="flex items-center justify-between mb-8 sm:mb-12">
          <button
            onClick={() => navigate('/Opportunities')}
            className="flex items-center space-x-2 text-slate-400 hover:text-slate-900 transition-colors group"
          >
            <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth={2.5} /></svg>
            <span className="text-[10px] font-black uppercase tracking-[0.3em]">Return to Market</span>
          </button>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsSaved(!isSaved)}
              className={`flex items-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${isSaved ? 'bg-blue-600 text-white shadow-xl' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
            >
              <svg className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" strokeWidth={2} /></svg>
              <span className="hidden sm:inline">{isSaved ? 'Opportunity Saved' : 'Save Opportunity'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
          <div className="lg:col-span-8 space-y-8 sm:space-y-12">
            {/* Header Content */}
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">{listing.category}</div>
                <div className="px-4 py-1.5 bg-slate-50 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-slate-100">{listing.investmentType}</div>
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest ml-auto">
                  <span>{listing.location.province}</span>
                  <span className="text-slate-200">/</span>
                  <span>{listing.location.district}</span>
                  <span className="text-slate-200">/</span>
                  <span className="text-blue-600">{listing.location.sector}</span>
                </div>
              </div>
              <h1 className="text-2xl sm:text-4xl md:text-7xl font-black text-slate-950 tracking-tighter leading-[1.1]">{listing.title}</h1>

              {/* Summary Stats Row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-8 border-y border-slate-100">
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Structure Type</p>
                  <p className="text-lg font-black text-slate-900">{listing.structureType || 'Private'}</p>
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Break-even</p>
                  <p className="text-lg font-black text-slate-900">{listing.breakEvenTimeline || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Reporting</p>
                  <p className="text-lg font-black text-slate-900">{listing.reportingFrequency || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Risk Rating</p>
                  <p className={`text-lg font-black ${listing.riskLevel === 'Low' ? 'text-green-600' : 'text-amber-600'}`}>{listing.riskLevel}</p>
                </div>
              </div>
            </div>

            {/* Gallery / Slideshow */}
            <div className="relative aspect-video rounded-2xl sm:rounded-[3.5rem] overflow-hidden border border-slate-100 shadow-2xl bg-slate-50 group">
              <div className="w-full h-full relative">
                {gallery[activeMediaIdx].type === 'image' ? (
                  <img
                    src={gallery[activeMediaIdx].url}
                    alt={`${listing.title} view ${activeMediaIdx + 1}`}
                    className="w-full h-full object-cover animate-in fade-in duration-500"
                  />
                ) : (
                  <video
                    src={gallery[activeMediaIdx].url}
                    controls
                    className="w-full h-full object-cover animate-in fade-in duration-500"
                    poster={listing.image}
                  />
                )}
              </div>

              {gallery.length > 1 && (
                <>
                  <button onClick={prevMedia} className="absolute left-6 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/20 backdrop-blur-xl border border-white/30 rounded-full flex items-center justify-center text-white hover:bg-white hover:text-slate-950 transition-all opacity-0 group-hover:opacity-100 scale-90 hover:scale-100">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth={2.5} /></svg>
                  </button>
                  <button onClick={nextMedia} className="absolute right-6 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/20 backdrop-blur-xl border border-white/30 rounded-full flex items-center justify-center text-white hover:bg-white hover:text-slate-950 transition-all opacity-0 group-hover:opacity-100 scale-90 hover:scale-100">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth={2.5} /></svg>
                  </button>
                </>
              )}

              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-2">
                {gallery.map((_, i) => (
                  <button key={i} onClick={() => setActiveMediaIdx(i)} className={`h-1.5 rounded-full transition-all duration-300 ${activeMediaIdx === i ? 'w-10 bg-blue-600' : 'w-2 bg-white/50 hover:bg-white'}`} />
                ))}
              </div>
            </div>

            {/* Content Tabs */}
            <div className="space-y-6 sm:space-y-10">
              <div className="flex items-center space-x-4 sm:space-x-10 border-b border-slate-100 overflow-x-auto custom-scrollbar whitespace-nowrap -mx-4 px-4 sm:mx-0 sm:px-0">
                {[
                  { id: 'pitch', label: 'Executive Pitch' },
                  { id: 'market', label: 'Market & Sector' },
                  { id: 'financials', label: 'Financial Projections' },
                  { id: 'team', label: 'Founder Profile' },
                  { id: 'documents', label: 'Data Room' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`pb-4 text-[11px] font-black uppercase tracking-[0.2em] transition-all relative ${activeTab === tab.id ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                      }`}
                  >
                    {tab.label}
                    {activeTab === tab.id && (
                      <div className="absolute bottom-0 left-0 w-full h-1 bg-blue-600 rounded-full animate-in slide-in-from-left-2" />
                    )}
                  </button>
                ))}
              </div>

              <div className="min-h-[400px] animate-in fade-in duration-700">
                {activeTab === 'pitch' && (
                  <div className="space-y-12">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                      <div className="lg:col-span-2 space-y-8">
                        <div>
                          <h3 className="text-2xl font-black text-slate-950 mb-6 tracking-tight uppercase">Strategic Summary</h3>
                          <p className="text-xl text-slate-600 font-medium leading-relaxed">
                            {listing.pitchContent || listing.description}
                          </p>
                        </div>
                        {(listing.problemSolution || listing.productDescription) && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Problem & Solution</h4>
                              <p className="text-sm text-slate-600 leading-relaxed italic">"{listing.problemSolution}"</p>
                            </div>
                            <div>
                              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Product Edge</h4>
                              <p className="text-sm text-slate-600 leading-relaxed font-semibold">{listing.productDescription}</p>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="space-y-6">
                        <div className="bg-blue-600 rounded-[2.5rem] p-8 text-white flex flex-col justify-center">
                          <p className="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-2">Target Yield</p>
                          <p className="text-4xl font-black tracking-tighter">{listing.roi}</p>
                        </div>
                        {listing.useOfFunds && (
                          <div className="bg-slate-50 border border-slate-100 rounded-[2rem] p-8">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Capital Allocation</p>
                            <p className="text-sm text-slate-700 font-bold leading-relaxed whitespace-pre-line">
                              {listing.useOfFunds}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'market' && (
                  <div className="space-y-10">
                    <div className="bg-white border border-slate-100 rounded-[3rem] p-10 shadow-sm">
                      <h3 className="text-2xl font-black text-slate-950 mb-6 tracking-tight uppercase">Sector Opportunity</h3>
                      <p className="text-lg text-slate-600 font-medium leading-relaxed">
                        {listing.marketInsight || "The sector demonstrates robust year-on-year growth driven by increased digitalization and supportive national infrastructure policy."}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {[
                        { l: 'Market Cap', v: '$14B+' },
                        { l: 'Avg Growth', v: '12%' },
                        { l: 'Dominance', v: '18.4%' }
                      ].map(m => (
                        <div key={m.l} className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">{m.l}</p>
                          <p className="text-2xl font-black text-slate-900">{m.v}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'financials' && (
                  <div className="space-y-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="bg-white border border-slate-100 rounded-[3rem] p-10 shadow-sm flex flex-col justify-center">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Current Revenue Model</p>
                        <p className="text-slate-600 font-medium leading-relaxed">
                          Sustainable recurring revenue through multi-year institutional contracts and direct-to-consumer services. High margins maintained via localized production.
                        </p>
                        <div className="h-[1px] bg-slate-100 my-8" />
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black text-slate-400 uppercase">Current ARR</span>
                          <span className="text-2xl font-black text-slate-950">{listing.revenue}</span>
                        </div>
                      </div>
                      <div className="bg-slate-950 rounded-[3rem] p-10 text-white flex flex-col justify-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/20 blur-[60px] rounded-full"></div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Capital Structure</p>
                        <p className="text-3xl font-black mb-2 tracking-tight">70% Asset Backed</p>
                        <p className="text-slate-500 text-sm font-medium">Majority of investment is secured against real estate and machinery holdings in Kigali.</p>
                      </div>
                    </div>

                    {/* High-Fidelity Revenue Growth Chart */}
                    {(listing.revenueYear1 || listing.revenueYear2 || listing.revenueYear3) && (
                      <div className="bg-slate-50 rounded-[3rem] p-12 border border-slate-100">
                        <div className="flex items-center justify-between mb-10">
                          <div>
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-2">3-Year Revenue Projections</h4>
                            <p className="text-2xl font-black text-slate-950 tracking-tight">Post-Investment Scaling</p>
                          </div>
                          <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center border border-slate-200 shadow-sm">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" strokeWidth={2.5} /></svg>
                          </div>
                        </div>
                        <div className="flex items-end justify-between h-64 gap-8 px-6">
                          {[
                            { label: 'Year 1', val: listing.revenueYear1 },
                            { label: 'Year 2', val: listing.revenueYear2 },
                            { label: 'Year 3', val: listing.revenueYear3 }
                          ].map((y, idx) => {
                            const maxVal = Math.max(
                              Number(listing.revenueYear1 || 0),
                              Number(listing.revenueYear2 || 0),
                              Number(listing.revenueYear3 || 0)
                            ) || 1;
                            const height = (Number(y.val || 0) / maxVal) * 100;

                            return (
                              <div key={idx} className="flex-1 flex flex-col items-center gap-6 group">
                                <span className="text-[10px] font-black text-slate-900 opacity-0 group-hover:opacity-100 transition-opacity">
                                  ${Number(y.val).toLocaleString()}
                                </span>
                                <div className="w-full bg-slate-200 rounded-2xl relative overflow-hidden group-hover:bg-slate-300 transition-all shadow-inner" style={{ height: `${height}%`, minHeight: '40px' }}>
                                  <div className="absolute inset-0 bg-gradient-to-t from-blue-700 to-blue-500 rounded-2xl transform translate-y-full animate-in slide-in-from-bottom duration-1000 fill-mode-forwards" style={{ animationDelay: `${idx * 200}ms` }}></div>
                                </div>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{y.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'team' && (
                  <div className="space-y-12">
                    <h3 className="text-2xl font-black text-slate-950 tracking-tight uppercase">Management Team</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      {(listing.teamContent || []).map((member, i) => (
                        <div key={i} className="flex flex-col space-y-6 bg-slate-50/50 p-10 rounded-[3.5rem] border border-slate-100 hover:bg-white hover:shadow-xl transition-all group">
                          <div className="flex items-center space-x-6">
                            <div className="w-24 h-24 rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-md group-hover:scale-105 transition-transform">
                              <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <p className="font-black text-slate-950 text-xl tracking-tight uppercase">{member.name}</p>
                              <p className="text-blue-600 font-bold uppercase tracking-[0.2em] text-[10px] mt-1 italic">{member.role}</p>
                            </div>
                          </div>
                          <p className="text-sm text-slate-500 leading-relaxed font-medium">
                            {member.bio}
                          </p>
                          <div className="flex space-x-3 pt-4">
                            <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 hover:text-blue-600 transition-colors">
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'documents' && (
                  <div className="space-y-6">
                    <h3 className="text-2xl font-black text-slate-950 tracking-tight uppercase">Confidential Data Room</h3>
                    <div className="grid grid-cols-1 gap-4">
                      {(listing.financialDocuments || []).map((doc, i) => (
                        <div key={i} className="group flex items-center justify-between p-8 bg-white border border-slate-100 rounded-[2rem] hover:border-blue-200 hover:bg-blue-50/20 hover:shadow-lg transition-all cursor-pointer">
                          <div className="flex items-center space-x-6">
                            <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center group-hover:bg-white transition-colors">
                              <svg className="w-7 h-7 text-slate-400 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" strokeWidth={2} /></svg>
                            </div>
                            <div>
                              <p className="font-black text-slate-950 text-base">{doc.name}</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{doc.size} • Security Encrypted • {doc.date}</p>
                            </div>
                          </div>
                          <button className="px-8 py-3 bg-slate-950 text-white text-[10px] font-black rounded-xl uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl group-hover:scale-105">
                            Download
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="bg-slate-50 p-10 rounded-[3rem] border border-dashed border-slate-200 text-center">
                      <p className="text-slate-500 font-medium mb-6">Additional regulatory audits and partnership agreements available under NDA.</p>
                      <button className="text-blue-600 font-black text-xs uppercase tracking-widest hover:underline underline-offset-8">Request Access Key</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Financials & Actions */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 sm:top-32 space-y-6 sm:space-y-10">
              {/* Primary Deal Box */}
              <div className="bg-white border border-slate-100 rounded-2xl sm:rounded-[3rem] lg:rounded-[4rem] p-6 sm:p-8 lg:p-12 shadow-3xl relative overflow-hidden border-t-8 border-t-blue-600">
                <div className="relative z-10 space-y-6 sm:space-y-10">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Required Injection</p>
                    <p className="text-4xl sm:text-5xl lg:text-7xl font-black text-slate-950 tracking-tighter">{listing.asking}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-6 sm:gap-10">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-3">Est. ROI</p>
                      <p className="text-2xl sm:text-3xl font-black text-green-600">{listing.roi}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-3">Status</p>
                      <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-blue-100">Live Deal</span>
                    </div>
                  </div>

                  <div className="pt-6 sm:pt-8 space-y-3 sm:space-y-4">
                    <button className="w-full py-4 sm:py-6 bg-blue-600 text-white font-black rounded-2xl sm:rounded-[2rem] hover:bg-blue-700 shadow-[0_25px_50px_-12px_rgba(37,99,235,0.4)] transition-all active:scale-95 text-base sm:text-lg">
                      Express Interest
                    </button>
                    <button className="w-full py-4 sm:py-5 bg-slate-950 text-white font-black rounded-2xl sm:rounded-[2rem] hover:bg-blue-600 transition-all shadow-xl text-sm flex items-center justify-center space-x-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" strokeWidth={2} /></svg>
                      <span>Request Deal Room</span>
                    </button>
                    <button className="w-full py-4 sm:py-5 bg-slate-50 border border-slate-100 text-slate-900 font-black rounded-2xl sm:rounded-[2rem] hover:bg-slate-100 transition-all text-sm">
                      Book Strategy Call
                    </button>
                  </div>
                </div>
              </div>

              {/* Founder Preview Card */}
              <div className="bg-slate-950 rounded-2xl sm:rounded-[3.5rem] p-6 sm:p-8 lg:p-12 text-white shadow-3xl space-y-6 sm:space-y-8 relative overflow-hidden group/founder">
                <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-blue-600/20 to-transparent pointer-events-none"></div>
                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] relative z-10">Opportunity Principal</h5>
                <div className="flex items-center space-x-6 relative z-10">
                  <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center transition-transform group-hover/founder:rotate-6">
                    <span className="text-3xl font-black text-white">{listing.founder[0]}</span>
                  </div>
                  <div>
                    <p className="text-2xl font-black text-white leading-tight uppercase tracking-tight">{listing.founder}</p>
                    <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mt-1">Institutional Partner</p>
                  </div>
                </div>
                <p className="text-slate-400 text-sm font-medium leading-relaxed relative z-10">
                  Verified organization since {listing.established} with a proven track record in Rwanda's {listing.category} sector.
                </p>
              </div>

              {/* Regional Meta */}
              <div className="bg-slate-50 rounded-2xl sm:rounded-[3rem] p-5 sm:p-8 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeWidth={2} /></svg>
                  <span className="text-[10px] font-black text-slate-950 uppercase tracking-widest">{listing.location.district}, {listing.location.province}</span>
                </div>
                <button className="text-[10px] font-black text-blue-600 uppercase hover:underline">View Map</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingDetail;
