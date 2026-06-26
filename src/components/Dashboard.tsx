import { useState } from 'react';
import { Lead, LeadStats, User } from '../types';
import { calculateLeadScore } from '../utils/leadScoring';
import { calculateDashboardMetrics } from '../utils/dashboard';
import DashboardAnalytics from './DashboardAnalytics';
import AdvancedAnalytics from './AdvancedAnalytics';

interface DashboardProps {
  stats: LeadStats;
  leads: Lead[];
  user?: User;
}

export default function Dashboard({ leads, user }: DashboardProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const metrics = calculateDashboardMetrics(leads, user?.id);
  const recentLeads = [...leads]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <>
      <div className="space-y-6">
      {/* Analytics Dashboard */}
      <DashboardAnalytics metrics={metrics} onOpenAdvanced={() => setShowAdvanced(true)} />

      {/* Recent Leads */}
      <div className="card-elevated">
        <div className="px-6 py-4 border-b border-border-light">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-text flex items-center gap-2">
              <span className="text-xl">🕐</span>
              Recent Leads
            </h3>
            <span className="text-xs text-muted font-mono">{recentLeads.length} leads</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Name</th>
                <th>Company</th>
                <th>Score</th>
                <th>Status</th>
                <th className="text-right">Value</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mb-4">
                        <span className="text-4xl">🎯</span>
                      </div>
                      <p className="text-muted text-lg">No leads yet</p>
                      <p className="text-muted text-sm mt-1">Add your first lead to get started</p>
                    </div>
                  </td>
                </tr>
              ) : (
                recentLeads.map((lead) => {
                  const score = calculateLeadScore(lead);
                  return (
                    <tr key={lead.id} className="group hover:bg-brand-subtle/30 transition-colors">
                      <td className="font-semibold text-text">{lead.name}</td>
                      <td className="text-muted">{lead.company}</td>
                      <td>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          score.tier === 'HOT' ? 'bg-red-100 text-red-800' :
                          score.tier === 'WARM' ? 'bg-orange-100 text-orange-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {score.score} {score.tier === 'HOT' ? '🔥' : score.tier === 'WARM' ? '⚡' : '❄️'}
                        </span>
                      </td>
                      <td>
                        <span className={`status-pill ${
                          lead.status === 'new' ? 'status-new' :
                          lead.status === 'contacted' ? 'status-contacted' :
                          lead.status === 'qualified' ? 'status-qualified' :
                          lead.status === 'proposal' ? 'status-proposal' :
                          lead.status === 'negotiation' ? 'status-negotiation' :
                          lead.status === 'won' ? 'status-won' :
                          'status-lost'
                        }`}>
                          <span className={`status-dot dot-${lead.status}`}></span>
                          {lead.status}
                        </span>
                      </td>
                      <td className="text-right font-mono font-semibold text-success">₹{lead.value.toLocaleString('en-IN')}</td>
                      <td className="text-muted font-mono text-sm">
                        {new Date(lead.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    
    {/* Advanced Analytics Modal */}
    {showAdvanced && (
      <AdvancedAnalytics leads={leads} onClose={() => setShowAdvanced(false)} />
    )}
    </>
  );
}
