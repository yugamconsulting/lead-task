import { DashboardMetrics } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface DashboardAnalyticsProps {
  metrics: DashboardMetrics;
  onOpenAdvanced?: () => void;
}

const COLORS = ['#788023', '#4a90d9', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981', '#ec4899'];

export default function DashboardAnalytics({ metrics, onOpenAdvanced }: DashboardAnalyticsProps) {
  return (
    <div className="space-y-6">
      {/* Advanced Analytics Button */}
      <div className="flex justify-end">
        <button
          onClick={onOpenAdvanced}
          className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold flex items-center gap-2"
        >
          📊 Advanced Analytics
        </button>
      </div>
      
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-elevated p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="section-label">Total Leads</p>
              <p className="font-mono text-3xl font-bold text-text">{metrics.totalLeads}</p>
            </div>
            <span className="text-3xl">📊</span>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="text-muted">Today:</span>
            <span className="font-semibold text-brand">+{metrics.newLeadsToday}</span>
          </div>
        </div>

        <div className="card-elevated p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="section-label">Pipeline Value</p>
              <p className="font-mono text-2xl font-bold text-success">₹{(metrics.totalPipelineValue / 1000).toFixed(1)}K</p>
            </div>
            <span className="text-3xl">💰</span>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="text-muted">Won:</span>
            <span className="font-semibold text-success">₹{(metrics.wonRevenue / 1000).toFixed(1)}K</span>
          </div>
        </div>

        <div className="card-elevated p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="section-label">Conversion Rate</p>
              <p className="font-mono text-3xl font-bold text-brand">{metrics.conversionRate}%</p>
            </div>
            <span className="text-3xl">📈</span>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="text-muted">Avg Deal:</span>
            <span className="font-semibold text-text">₹{(metrics.avgDealValue / 1000).toFixed(1)}K</span>
          </div>
        </div>

        <div className="card-elevated p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="section-label">This Week</p>
              <p className="font-mono text-3xl font-bold text-text">{metrics.newLeadsThisWeek}</p>
            </div>
            <span className="text-3xl">📅</span>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="text-muted">This Month:</span>
            <span className="font-semibold text-brand">{metrics.newLeadsThisMonth}</span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Chart */}
        <div className="card-elevated p-6">
          <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
            <span className="text-xl">📊</span>
            Weekly Activity
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.activityByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5dc" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: '1px solid #e5e5dc',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="calls" fill="#788023" name="Calls" radius={[4, 4, 0, 0]} />
                <Bar dataKey="visits" fill="#4a90d9" name="Visits" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Leads by Source */}
        <div className="card-elevated p-6">
          <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
            <span className="text-xl">🎯</span>
            Leads by Source
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.leadsBySource.slice(0, 6)}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="count"
                  label={({ source, count }) => `${source} (${count})`}
                  labelLine={false}
                >
                  {metrics.leadsBySource.slice(0, 6).map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performers */}
        <div className="card-elevated p-6">
          <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
            <span className="text-xl">🏆</span>
            Top Performers
          </h3>
          <div className="space-y-3">
            {metrics.topPerformers.length === 0 ? (
              <p className="text-muted text-sm text-center py-4">No won deals yet</p>
            ) : (
              metrics.topPerformers.map((performer, index) => (
                <div key={performer.userId} className="flex items-center gap-3 p-3 bg-surface rounded-lg border border-border">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                    index === 0 ? 'bg-yellow-500' :
                    index === 1 ? 'bg-gray-400' :
                    index === 2 ? 'bg-orange-500' :
                    'bg-blue-500'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{performer.userName}</p>
                    <p className="text-xs text-muted">{performer.wonCount} deals won</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-success">₹{(performer.wonValue / 1000).toFixed(1)}K</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Leads by Sector */}
        <div className="card-elevated p-6">
          <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
            <span className="text-xl">🏢</span>
            Leads by Sector
          </h3>
          <div className="space-y-3">
            {metrics.leadsBySector.slice(0, 8).map((sector) => (
              <div key={sector.sector} className="flex items-center gap-3">
                <div className="w-32 text-sm text-text truncate">{sector.sector}</div>
                <div className="flex-1 h-3 bg-border-light rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-brand to-brand-hover rounded-full transition-all duration-500"
                    style={{ width: `${(sector.count / metrics.totalLeads) * 100}%` }}
                  />
                </div>
                <div className="w-12 text-right text-sm font-mono text-muted">{sector.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
