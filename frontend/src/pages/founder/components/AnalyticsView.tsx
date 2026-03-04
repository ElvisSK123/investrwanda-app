
import React from 'react';
import { } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import StatsCard from './StatsCard';
import { adminService } from '../../../services/adminService';
import { API_BASE_URL } from '../../../services/api';
import { formatCurrency } from '../../../utils/formatCurrency';

const AnalyticsView: React.FC = () => {
  const [chartData, setChartData] = React.useState<any[]>([]);
  const [sectorData, setSectorData] = React.useState<any[]>([]);
  const [stats, setStats] = React.useState<any>({});
  const [founderAnalytics, setFounderAnalytics] = React.useState<any>({});
  const [loading, setLoading] = React.useState(true);

  const [filterYear, setFilterYear] = React.useState(new Date().getFullYear().toString());
  const [filterMonth, setFilterMonth] = React.useState('All');

  React.useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Fetch platform-wide stats (investors count, meetings, users, sector pie, regional impact)
        const adminStats = await adminService.getStats();
        if (adminStats && adminStats.success !== false) {
          setStats(adminStats);
          setChartData(adminStats.growthChart || []);
          setSectorData(adminStats.sectorPie || []);
        }

        // 2. Fetch founder-specific analytics (views, saves, inquiries, chart data)
        const token = localStorage.getItem('invest_rwanda_token');
        if (token) {
          const res = await fetch(`${API_BASE_URL}/analytics/founder?year=${filterYear}&month=${filterMonth}&t=${Date.now()}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            setFounderAnalytics(data);
            // Use founder-specific chart data if available
            if (data.chartData && data.chartData.length > 0) {
              setChartData(data.chartData);
            }
          }
        }
      } catch (err) {
        console.error('Analytics fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [filterYear, filterMonth]);

  const COLORS = ['#2563eb', '#6366f1', '#8b5cf6', '#a855f7', '#ec4899'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Reports & Analytics</h1>
          <p className="text-slate-500 font-medium">Monitoring investment performance and market trends</p>
        </div>
      </div>

      {/* Top Stats from real API */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Investors"
          value={stats.investorsCount?.toLocaleString() || '0'}
          color="bg-blue-600"
        />
        <StatsCard
          title="Meeting Queue"
          value={stats.meetingsCount?.toLocaleString() || '0'}
          color="bg-amber-600"
        />
        <StatsCard
          title="Deals Made"
          value={founderAnalytics.summary?.deals?.toLocaleString() || '0'}
          color="bg-emerald-600"
        />
        <StatsCard
          title="Listing Views"
          value={founderAnalytics.summary?.views?.toLocaleString() || stats.totalListings?.toLocaleString() || '0'}
          color="bg-indigo-600"
        />
      </div>

      {/* Ecosystem Growth + Conversion Pipelines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Activity Overviews</h3>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
              <div className="flex gap-2">
                <select
                  className="bg-slate-50 border border-slate-200 text-xs sm:text-sm rounded-lg px-2 py-1 outline-none font-bold text-slate-600 cursor-pointer"
                  value={filterYear}
                  onChange={e => setFilterYear(e.target.value)}
                >
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                </select>
              </div>
              <div className="flex gap-4">
                <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                  <div className="w-2 h-2 rounded-full bg-blue-600"></div> Views
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                  <div className="w-2 h-2 rounded-full bg-slate-300"></div> Saves
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Deals
                </div>
              </div>
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="views" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="saves" fill="#cbd5e1" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="deals" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight mb-6">Conversion Pipelines</h3>

            {/* Founder Funnel */}
            <div className="mb-8">
              <div className="flex justify-between items-end mb-2">
                <span className="text-xs font-bold text-slate-500 tracking-widest">Founder Pipeline</span>
                <span className="text-xs font-bold text-indigo-600">
                  {stats.verifiedListings && stats.totalListings
                    ? Math.round((stats.verifiedListings / stats.totalListings) * 100)
                    : 0}% Verified
                </span>
              </div>
              <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden mb-2">
                <div className="absolute top-0 bottom-0 left-0 bg-indigo-200" style={{ width: '100%' }}></div>
                <div className="absolute top-0 bottom-0 left-0 bg-indigo-600" style={{ width: `${stats.totalListings ? (stats.verifiedListings / stats.totalListings) * 100 : 0}%` }}></div>
              </div>
              <div className="flex justify-between text-[10px] font-bold text-slate-400">
                <span>Total ({stats.totalListings || 0})</span>
                <span>Verified ({stats.verifiedListings || 0})</span>
              </div>
            </div>

            {/* Investor Funnel */}
            <div>
              <div className="flex justify-between items-end mb-2">
                <span className="text-xs font-bold text-slate-500 tracking-widest">Investor Pipeline</span>
                <span className="text-xs font-bold text-blue-600">
                  {founderAnalytics.summary?.deals && founderAnalytics.summary?.views
                    ? Math.round((founderAnalytics.summary.deals / founderAnalytics.summary.views) * 100)
                    : 0}% Activation
                </span>
              </div>
              <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden mb-2">
                <div className="absolute top-0 bottom-0 left-0 bg-blue-200" style={{ width: '100%' }}></div>
                <div className="absolute top-0 bottom-0 left-0 bg-blue-400" style={{ width: `${founderAnalytics.summary?.views ? (founderAnalytics.summary.saves / founderAnalytics.summary.views) * 100 : 0}%` }}></div>
                <div className="absolute top-0 bottom-0 left-0 bg-blue-600" style={{ width: `${founderAnalytics.summary?.views ? (founderAnalytics.summary.deals / founderAnalytics.summary.views) * 100 : 0}%` }}></div>
              </div>
              <div className="flex justify-between text-[10px] font-bold text-slate-400">
                <span>Views ({founderAnalytics.summary?.views || stats.investorsCount || 0})</span>
                <span>Saves ({founderAnalytics.summary?.saves || 0})</span>
                <span>Deals ({founderAnalytics.summary?.deals || 0})</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sector Concentration + Regional Impact */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl">
          <h3 className="text-lg font-black text-slate-900 tracking-tight mb-8">Sector Concentration</h3>
          {sectorData.length > 0 ? (
            <>
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sectorData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={8}
                      dataKey="value"
                    >
                      {sectorData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                {sectorData.map((item, idx) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                    <span className="text-[10px] font-black text-slate-500 tracking-widest">{item.name} ({item.value}%)</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[240px] flex items-center justify-center text-slate-400 text-sm">No sector data available</div>
          )}
        </div>

        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className={`p-1.5 rounded-lg ${stats.investorsCount > 0 ? 'bg-blue-600' : 'bg-slate-200'} w-2 h-8`} />
            <h3 className="text-lg font-black text-slate-900 tracking-tight">Regional Impact</h3>
          </div>
          <div className="space-y-5 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
            {/* Prefer founder-specific geoData, fall back to admin regionalImpact */}
            {(founderAnalytics.geoData && founderAnalytics.geoData.length > 0
              ? founderAnalytics.geoData.map((r: any) => (
                <div key={r.name}>
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span className="text-slate-800">{r.name}</span>
                    <span className="text-blue-600">{r.value} investors <span className="text-[10px] opacity-60">({r.percentageOfTotal}%)</span></span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${r.percentage || 0}%` }} />
                  </div>
                </div>
              ))
              : (stats.regionalImpact || []).map((r: any) => (
                <div key={r.region}>
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span className="text-slate-800">{r.region}</span>
                    <span className="text-blue-600">{r.value} <span className="text-[10px] opacity-60">({r.growth})</span></span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${r.percentage || 0}%` }} />
                  </div>
                </div>
              ))
            )}
            {(!founderAnalytics.geoData || founderAnalytics.geoData.length === 0) &&
              (!stats.regionalImpact || stats.regionalImpact.length === 0) && (
                <p className="text-slate-400 text-sm text-center py-8">No regional data available</p>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsView;
