import { DashboardMetrics } from '../types';

interface DashboardAnalyticsProps {
  metrics: DashboardMetrics;
  onOpenAdvanced?: () => void;
}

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
      
      {/* Key Metrics Cards - Simplified to 4 metrics */}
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
              <p className="section-label">Reminders Today</p>
              <p className="font-mono text-3xl font-bold text-brand">{metrics.remindersToday || 0}</p>
            </div>
            <span className="text-3xl">⏰</span>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="text-muted">Pending:</span>
            <span className="font-semibold text-warning">{metrics.pendingReminders || 0}</span>
          </div>
        </div>

        <div className="card-elevated p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="section-label">Won This Month</p>
              <p className="font-mono text-2xl font-bold text-success">{metrics.wonThisMonth || 0}</p>
            </div>
            <span className="text-3xl">🎉</span>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="text-muted">Revenue:</span>
            <span className="font-semibold text-success">₹{(metrics.wonRevenueThisMonth || 0) / 1000}K</span>
          </div>
        </div>

        <div className="card-elevated p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="section-label">Lost This Month</p>
              <p className="font-mono text-3xl font-bold text-danger">{metrics.lostThisMonth || 0}</p>
            </div>
            <span className="text-3xl">😞</span>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="text-muted">Rate:</span>
            <span className="font-semibold text-muted">{metrics.lossRate || 0}%</span>
          </div>
        </div>
      </div>

      {/* Charts and additional analytics are available in Advanced Analytics */}
    </div>
  );
}
