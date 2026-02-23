
import React, { useState, useEffect } from 'react';
import { Building, Plus } from 'lucide-react';
import { listingService } from '../../../services/listingService';

const OrganisationsView: React.FC = () => {
    const [organizations, setOrganizations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrganizations();
    }, []);

    const fetchOrganizations = async () => {
        try {
            setLoading(true);
            const storedUser = localStorage.getItem('invest_rwanda_user');
            const user = storedUser ? JSON.parse(storedUser) : null;

            if (!user?.id) return;

            const response = await listingService.getFounderListings(user.id);

            if (response.success && Array.isArray(response.listings)) {
                // Aggregate unique organizations
                const uniqueOrgs = new Map();

                response.listings.forEach((listing: any) => {
                    const orgName = listing.organization_name || listing.organization?.name;
                    if (orgName && !uniqueOrgs.has(orgName)) {
                        uniqueOrgs.set(orgName, {
                            id: listing.id, // Just using listing ID as key reference
                            name: orgName,
                            type: listing.organization_type || listing.organization?.type || 'Startup',
                            founded: listing.year_established || listing.organization?.founded || '2024',
                            location: listing.location?.district || 'Kigali', // Approximate
                            listingsCount: 1
                        });
                    } else if (orgName) {
                        const org = uniqueOrgs.get(orgName);
                        org.listingsCount += 1;
                    }
                });

                setOrganizations(Array.from(uniqueOrgs.values()));
            }
        } catch (error) {
            console.error('Failed to fetch organizations:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">My Organisations</h1>
                    <p className="text-slate-500">Manage your connected businesses</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium text-sm">
                    <Plus size={16} />
                    <span>Add Organisation</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {loading ? (
                    <div className="col-span-2 text-center py-10 text-slate-500">Loading organizations...</div>
                ) : organizations.length === 0 ? (
                    <div className="col-span-2 text-center py-10 text-slate-500 italic bg-slate-50 rounded-2xl border border-slate-100">
                        No organizations found. Your organizations will appear here once you create a listing.
                    </div>
                ) : (
                    organizations.map((org, index) => (
                        <div key={index} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group">
                            <div className="flex items-start justify-between mb-4">
                                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                    <Building size={24} />
                                </div>
                                <span className="px-2 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded-full uppercase">Active</span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-1">{org.name}</h3>
                            <p className="text-sm text-slate-500 mb-4">{org.type} • {org.location}</p>
                            <div className="text-xs text-slate-400 pt-4 border-t border-slate-100 flex items-center justify-between">
                                <span>{org.listingsCount} Active Listing{org.listingsCount !== 1 ? 's' : ''}</span>
                                <span>Est. {org.founded}</span>
                            </div>
                        </div>
                    ))
                )}

                {/* Empty State / Add New */}
                <button className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-slate-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/50 transition-all group min-h-[180px]">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3 group-hover:bg-blue-100 transition-colors">
                        <Plus size={24} />
                    </div>
                    <span className="font-bold">Register New Organisation</span>
                </button>
            </div>
        </div>
    );
};

export default OrganisationsView;
