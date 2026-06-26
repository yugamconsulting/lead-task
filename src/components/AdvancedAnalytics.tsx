import { useMemo } from 'react';
import { Lead } from '../types';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface AdvancedAnalyticsProps {
  leads: Lead[];
  onClose: () => void;
}

const COLORS = ['#788023', '#4a90d9', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981', '#ec4899', '#6366f1'];

export default function AdvancedAnalytics({ leads, onClose }: AdvancedAnalyticsProps) {
  // Calculate metrics
  const metrics = useMemo(() => {
    const total = leads.length;
    const won = leads.filter(l => l.status === 'won').length;
    const lost = leads.filter(l => l.status === 'lost').length;
    const active = total - won - lost;
    
    const conversionRate = total > 0 ? ((won / total) * 100).toFixed(1) : '0';
    const totalValue = leads.reduce((sum, l) => sum + l.value, 0);
    const wonValue = leads.filter(l => l.status === 'won').reduce((sum, l) => sum + l.value, 0);
    const avgDealSize = won > 0 ? Math.round(wonValue / won) : 0;

    // By Source
    const bySource = Object.entries(
      leads.reduce((acc, lead) => {
        acc[lead.source] = (acc[lead.source] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    ).map(([name, value]) => ({ name, value }));

    // By Sector
    const bySector = Object.entries(
      leads.reduce((acc, lead) => {
        const sector = lead.sector || 'Unknown';
        acc[sector] = (acc[sector] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    ).map(([name, value]) => ({ name, value }));

    // By Status
    const byStatus = [
      { name: 'New', value: leads.filter(l => l.status === 'new').length },
      { name: 'Contacted', value: leads.filter(l => l.status === 'contacted').length },
      { name: 'Qualified', value: leads.filter(l => l.status === 'qualified').length },
      { name: 'Proposal', value: leads.filter(l => l.status === 'proposal').length },
      { name: 'Negotiation', value: leads.filter(l => l.status === 'negotiation').length },
      { name: 'Won', value: won },
      { name: 'Lost', value: lost },
    ];

    // Trend (last 7 days)
    const trend = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dateStr = date.toISOString().split('T')[0];
      
      return {
        date: date.toLocaleDateString('en-IN', { weekday: 'short' }),
        leads: leads.filter(l => l.createdAt.startsWith(dateStr)).length,
        won: leads.filter(l => l.status === 'won' && l.updatedAt.startsWith(dateStr)).length,
      };
    });

    return {
      total,
      won,
      lost,
      active,
      conversionRate,
      totalValue,
      wonValue,
      avgDealSize,
      bySource,
      bySector,
      byStatus,
      trend,
    };
  }, [leads]);

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-surface-elevated border border-border w-full max-w-6xl max-h-[90vh] overflow-auto rounded-lg shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
            <div>
              <h2 className="text-2xl font-bold text-text flex items-center gap-2">
                📊 Advanced Analytics
              </h2>
              <p className="text-muted text-sm mt-1">Comprehensive lead analytics and insights</p>
            </div>
            <button onClick={onClose} className="text-muted hover:text-text transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="card-elevated p-6">
              <p className="text-sm text-muted mb-2">Total Leads</p>
              <p className="text-4xl font-bold text-text">{metrics.total}</p>
              <div className="mt-2 text-xs text-muted">
                <span className="text-success">●</span> {metrics.won} won • {metrics.active} active
              </div>
            </div>
            <div className="card-elevated p-6">
              <p className="text-sm text-muted mb-2">Conversion Rate</p>
              <p className="text-4xl font-bold text-brand">{metrics.conversionRate}%</p>
              <div className="mt-2 text-xs text-muted">
                Target: 20% • {metrics.conversionRate >= '20' ? '✅' : '⚠️'}
              </div>
            </div>
            <div className="card-elevated p-6">
              <p className="text-sm text-muted mb-2">Total Value</p>
              <p className="text-3xl font-bold text-success">₹{(metrics.totalValue / 1000).toFixed(1)}K</p>
              <div className="mt-2 text-xs text-muted">
                Won: ₹{(metrics.wonValue / 1000).toFixed(1)}K
              </div>
            </div>
            <div className="card-elevated p-6">
              <p className="text-sm text-muted mb-2">Avg Deal Size</p>
              <p className="text-3xl font-bold text-text">₹{(metrics.avgDealSize / 1000).toFixed(1)}K</p>
              <div className="mt-2 text-xs text-muted">
                {metrics.won} deals closed
              </div>
            </div>
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Lead Source Distribution */}
            <div className="card-elevated p-6">
              <h3 className="text-lg font-bold text-text mb-4">Lead Source Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={metrics.bySource}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {metrics.bySource.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Sector Distribution */}
            <div className="card-elevated p-6">
              <h3 className="text-lg font-bold text-text mb-4">Sector Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.bySector}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e5dc" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={80} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#788023" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Pipeline Status */}
            <div className="card-elevated p-6">
              <h3 className="text-lg font-bold text-text mb-4">Pipeline Status</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics.byStatus}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e5dc" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#4a90d9" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 7-Day Trend */}
            <div className="card-elevated p-6">
              <h3 className="text-lg font-bold text-text mb-4">7-Day Trend</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics.trend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e5dc" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="leads" stroke="#788023" fill="#788023" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="won" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Insights */}
          <div className="card-elevated p-6 bg-gradient-to-r from-brand-subtle to-brand-subtle-2">
            <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
              💡 AI Insights
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-surface-elevated rounded-lg border border-border">
                <p className="text-sm text-muted mb-2">Best Performing Source</p>
                <p className="text-xl font-bold text-text">
                  {metrics.bySource.length > 0 
                    ? metrics.bySource.reduce((a, b) => a.value > b.value ? a : b).name 
                    : 'N/A'}
                </p>
              </div>
              <div className="p-4 bg-surface-elevated rounded-lg border border-border">
                <p className="text-sm text-muted mb-2">Top Sector</p>
                <p className="text-xl font-bold text-text">
                  {metrics.bySector.length > 0 
                    ? metrics.bySector.reduce((a, b) => a.value > b.value ? a : b).name 
                    : 'N/A'}
                </p>
              </div>
              <div className="p-4 bg-surface-elevated rounded-lg border border-border">
                <p className="text-sm text-muted mb-2">Trend</p>
                <p className="text-xl font-bold text-text">
                  {metrics.trend[6].leads >= metrics.trend[0].leads ? '📈 Growing' : '📉 Declining'}
                </p>
              </div>
            </div>
          </div>

          {/* Close Button */}
          <div className="mt-6 pt-6 border-t border-border">
            <button
              onClick={onClose}
              className="w-full py-3 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
