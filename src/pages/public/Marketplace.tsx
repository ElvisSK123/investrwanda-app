
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { listingService } from '../../services/listingService';
import { Listing, GalleryItem } from '../../types';
import { MapPin, Lock } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

const Marketplace: React.FC = () => {
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await listingService.getAllListings();
      if (response && Array.isArray(response.listings)) {
        setListings(response.listings.filter((l: Listing) => l.status !== 'Deal Closed'));
      } else {
        setError('Failed to load listings');
      }
    } catch (err) {
      console.error('Failed to fetch listings', err);
      setError('Unable to connect to server. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectListing = (listing: Listing) => {
    navigate('/auth?role=investor&mode=signup');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-600 font-medium">Loading opportunities...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md mx-auto px-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-900">{error}</h3>
          <button
            onClick={fetchListings}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Refined Header for Public Marketplace - Unified Background */}
      <div className="pt-28 sm:pt-36 md:pt-52 pb-10 sm:pb-16 bg-white px-4 sm:px-6">
        <div className="max-w-5xl mx-auto text-center space-y-4 sm:space-y-6">
          <div className="inline-block">
            <div className="h-1.5 w-16 bg-blue-600 rounded-full mx-auto mb-6 sm:mb-8"></div>
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-8xl font-black text-slate-950 tracking-tighter uppercase leading-[0.9] sm:leading-[0.85]">
            Discover Opportunities <br />
            <span className="text-blue-600 italic">in Rwanda</span>
          </h1>
          <p className="text-slate-500 font-medium text-base sm:text-xl md:text-2xl max-w-2xl mx-auto leading-relaxed pt-2 sm:pt-4">
            Explore and invest in startups, projects, and businesses that drive growth.
          </p>
        </div>
      </div>

      <main className="max-w-[1440px] mx-auto py-8 sm:py-12 px-4 sm:px-8 md:px-24 bg-white">
        {listings.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {listings.slice(0, 4).map((listing) => (
              <div
                key={listing.id}
                onClick={() => handleSelectListing(listing)}
                className="group relative bg-white rounded-[1rem] p-1 transition-all duration-300 cursor-pointer max-w-[340px] mx-auto w-full sm:max-w-none"
              >
                <div className="relative rounded-[1rem] overflow-hidden flex flex-col h-full transition-all duration-300 shadow-sm hover:shadow-xl aspect-[3/3.5] sm:aspect-[3/4.2]">
                  <img src={listing.image || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800'} alt={listing.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  {/* Main background overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 via-slate-900/10 to-transparent z-10"></div>
                  {/* Targeted bottom shadow for text clarity */}
                  <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-15 pointer-events-none"></div>

                  <div className="relative z-20 flex flex-col h-full">
                    {listing.status === 'Deal Closed' && (
                      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] z-30 flex flex-col items-center justify-center rounded-[1rem]">
                        <span className="text-white font-black tracking-[0.2em] uppercase text-sm drop-shadow-md">Deal Closed</span>
                      </div>
                    )}
                    <div className="pt-6 px-6 flex justify-between items-start">
                      <span className="bg-blue-600/90 backdrop-blur-md text-[9px] font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-xl text-white border border-blue-400/30">
                        {listing.category}
                      </span>
                    </div>

                    <div className="mt-auto p-6 space-y-4">
                      <div>
                        <div className="text-[10px] font-extrabold text-blue-400 uppercase tracking-[0.2em] mb-1 flex items-center">
                          <MapPin className="w-3.5 h-3.5 mr-1.5" /> {listing.location?.district || '-'}
                        </div>
                        <h3 className="font-extrabold text-[1.1rem] leading-tight tracking-tight text-white line-clamp-1 group-hover:text-blue-200 transition-colors">
                          {listing.title}
                        </h3>
                      </div>

                      <p className="text-slate-200 text-xs font-medium leading-relaxed line-clamp-2 italic opacity-90">
                        "{listing.description || '-'}"
                      </p>

                      <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Target</span>
                          <span className="text-[1.1rem] font-extrabold text-white tracking-tighter">{formatCurrency(listing.asking || 0)}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">ROI</span>
                          <span className="text-[1.1rem] font-extrabold text-emerald-400 tracking-tighter">{listing.roi ? listing.roi.toString().split(' ')[0] : '-'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-40 text-center bg-slate-50/50 rounded-[4rem] border-2 border-dashed border-slate-100">
            <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
              <svg className="w-10 h-10 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" strokeWidth={2} />
              </svg>
            </div>
            <h4 className="text-2xl font-black text-slate-950 mb-3 tracking-tighter ">No opportunities found</h4>
            <p className="text-slate-500 font-medium max-w-xs mx-auto leading-relaxed">Please check back later for new public listings.</p>
          </div>
        )}

        {listings.length > 0 && (
          <div className="mt-20 text-center">
            <button onClick={() => navigate('/auth?role=investor&mode=signup')} className="px-8 py-4 bg-slate-950 text-white font-black rounded-2xl hover:bg-blue-600 transition-all duration-500 shadow-xl shadow-slate-900/5 active:scale-95 group">
              <span className="flex items-center justify-center space-x-3 text-sm  tracking-widest">
                <span>Browse More Opportunities!</span>
                <svg className="w-5 h-5 transform transition-transform group-hover:translate-x-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M17 8l4 4m0 0l-4 4m4-4H3" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Marketplace;
