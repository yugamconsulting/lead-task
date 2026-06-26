import { useState } from 'react';
import { Lead, PipelineStage } from '../types';
import { calculateLeadScore } from '../utils/leadScoring';

interface PipelineViewProps {
  leads: Lead[];
  onViewLead: (lead: Lead) => void;
  onEditLead: (lead: Lead) => void;
}

const PIPELINE_STAGES: { stage: PipelineStage; label: string; color: string; icon: string }[] = [
  { stage: 'NEW', label: 'New Leads', color: 'bg-blue-500', icon: '🆕' },
  { stage: 'CONTACTED', label: 'Contacted', color: 'bg-yellow-500', icon: '📞' },
  { stage: 'QUALIFIED', label: 'Qualified', color: 'bg-purple-500', icon: '✅' },
  { stage: 'PROPOSAL', label: 'Proposal', color: 'bg-orange-500', icon: '📋' },
  { stage: 'NEGOTIATION', label: 'Negotiation', color: 'bg-pink-500', icon: '🤝' },
  { stage: 'WON', label: 'Won', color: 'bg-green-500', icon: '🎉' },
  { stage: 'LOST', label: 'Lost', color: 'bg-red-500', icon: '😞' },
];

type PipelineViewMode = 'kanban' | 'funnel' | 'matrix' | 'map';

export default function PipelineView({ leads, onViewLead, onEditLead }: PipelineViewProps) {
  const [viewMode, setViewMode] = useState<PipelineViewMode>('kanban');

  const getLeadsByStage = (stage: PipelineStage) => {
    return leads.filter(lead => {
      const statusMap: Record<string, PipelineStage> = {
        'new': 'NEW',
        'contacted': 'CONTACTED',
        'qualified': 'QUALIFIED',
        'proposal': 'PROPOSAL',
        'negotiation': 'NEGOTIATION',
        'won': 'WON',
        'lost': 'LOST',
      };
      return statusMap[lead.status] === stage;
    });
  };

  const getTotalValue = (stageLeads: Lead[]) => {
    return stageLeads.reduce((sum, lead) => sum + lead.value, 0);
  };

  // Funnel data
  const funnelData = PIPELINE_STAGES.map(stage => ({
    ...stage,
    count: getLeadsByStage(stage.stage).length,
    value: getTotalValue(getLeadsByStage(stage.stage)),
  }));

  const maxCount = Math.max(...funnelData.map(d => d.count), 1);

  return (
    <div className="space-y-4">
      {/* View Mode Selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-text">🎯 Sales Pipeline</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('kanban')}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              viewMode === 'kanban'
                ? 'bg-brand text-white shadow-brand'
                : 'bg-surface text-muted hover:text-text border border-border'
            }`}
          >
            📋 Kanban
          </button>
          <button
            onClick={() => setViewMode('funnel')}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              viewMode === 'funnel'
                ? 'bg-brand text-white shadow-brand'
                : 'bg-surface text-muted hover:text-text border border-border'
            }`}
          >
            📊 Funnel
          </button>
          <button
            onClick={() => setViewMode('matrix')}
            className={`px-4 py-2 rounded-lg font-semibold transition-all ${
              viewMode === 'matrix'
                ? 'bg-brand text-white shadow-brand'
                : 'bg-surface text-muted hover:text-text border border-border'
            }`}
          >
            🎯 Matrix
          </button>
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === 'kanban' && (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-max">
            {PIPELINE_STAGES.map((stageConfig) => {
              const stageLeads = getLeadsByStage(stageConfig.stage);
              const totalValue = getTotalValue(stageLeads);
              
              return (
                <div key={stageConfig.stage} className="w-80 flex-shrink-0">
                  {/* Stage Header */}
                  <div className={`${stageConfig.color} rounded-t-lg p-3 text-white`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{stageConfig.icon}</span>
                        <h3 className="font-bold text-sm">{stageConfig.label}</h3>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">{stageLeads.length}</p>
                        <p className="text-xs opacity-80">₹{(totalValue/1000).toFixed(1)}K</p>
                      </div>
                    </div>
                  </div>

                  {/* Stage Cards */}
                  <div className="bg-surface border border-t-0 border-border rounded-b-lg p-3 space-y-3 min-h-[400px]">
                    {stageLeads.length === 0 ? (
                      <div className="text-center py-8 text-muted text-sm">
                        <p>No leads in this stage</p>
                      </div>
                    ) : (
                      stageLeads.map((lead) => {
                        const score = calculateLeadScore(lead);
                        return (
                          <div
                            key={lead.id}
                            className="bg-surface-elevated border border-border rounded-lg p-3 card-hover-lift cursor-pointer"
                            onClick={() => onViewLead(lead)}
                          >
                            {/* Lead Score */}
                            <div className="flex justify-between items-start mb-2">
                              <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                score.tier === 'HOT' ? 'bg-red-100 text-red-800' :
                                score.tier === 'WARM' ? 'bg-orange-100 text-orange-800' :
                                'bg-blue-100 text-blue-800'
                              }`}>
                                {score.score} {score.tier === 'HOT' ? '🔥' : score.tier === 'WARM' ? '⚡' : '❄️'}
                              </span>
                              {lead.priority && (
                                <span className={`text-xs px-2 py-1 rounded ${
                                  lead.priority === 'High' ? 'bg-red-100 text-red-800' :
                                  lead.priority === 'Medium' ? 'bg-orange-100 text-orange-800' :
                                  'bg-blue-100 text-blue-800'
                                }`}>
                                  {lead.priority}
                                </span>
                              )}
                            </div>

                            {/* Lead Info */}
                            <h4 className="font-semibold text-text text-sm mb-1">{lead.name}</h4>
                            <p className="text-xs text-muted mb-2">{lead.company}</p>

                            {/* Value */}
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono font-bold text-success">₹{lead.value.toLocaleString('en-IN')}</span>
                              <span className="text-muted">{lead.location}</span>
                            </div>

                            {/* Outreach Type */}
                            {lead.outreachType && (
                              <div className="mt-2 pt-2 border-t border-border-light">
                                <span className="text-xs text-muted">{lead.outreachType}</span>
                              </div>
                            )}

                            {/* Actions */}
                            <div className="mt-2 flex gap-1">
                              <button
                                onClick={(e) => { e.stopPropagation(); onEditLead(lead); }}
                                className="flex-1 py-1 text-xs bg-brand text-white rounded hover:bg-brand-hover transition-colors"
                              >
                                Edit
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Funnel View */}
      {viewMode === 'funnel' && (
        <div className="card-elevated p-6">
          <h3 className="text-lg font-bold text-text mb-6 flex items-center gap-2">
            📊 Conversion Funnel
          </h3>
          <div className="space-y-4">
            {funnelData.map((stage, index) => {
              const width = (stage.count / maxCount) * 100;
              const conversionRate = index > 0 ? ((stage.count / funnelData[index - 1].count) * 100).toFixed(1) : '100';
              
              return (
                <div key={stage.stage} className="relative">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="w-32 text-sm font-semibold text-text">{stage.label}</div>
                    <div 
                      className={`h-12 ${stage.color} rounded-r-lg flex items-center justify-between px-4 transition-all duration-500`}
                      style={{ width: `${Math.max(width, 10)}%` }}
                    >
                      <span className="text-white font-bold text-lg">{stage.count} leads</span>
                      <span className="text-white/80 text-sm">₹{(stage.value/1000).toFixed(1)}K</span>
                    </div>
                  </div>
                  {index > 0 && (
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-32"></div>
                      <div className="text-xs text-muted">
                        📈 {conversionRate}% conversion from previous stage
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Funnel Stats */}
          <div className="mt-8 grid grid-cols-3 gap-4">
            <div className="bg-surface rounded-lg p-4 border border-border">
              <p className="text-sm text-muted mb-1">Overall Conversion Rate</p>
              <p className="text-2xl font-bold text-brand">
                {funnelData[funnelData.length - 2].count > 0 
                  ? ((funnelData[funnelData.length - 2].count / funnelData[0].count) * 100).toFixed(1)
                  : 0}%
              </p>
            </div>
            <div className="bg-surface rounded-lg p-4 border border-border">
              <p className="text-sm text-muted mb-1">Total Pipeline Value</p>
              <p className="text-2xl font-bold text-success">
                ₹{(funnelData.reduce((sum, s) => sum + s.value, 0) / 1000).toFixed(1)}K
              </p>
            </div>
            <div className="bg-surface rounded-lg p-4 border border-border">
              <p className="text-sm text-muted mb-1">Won Revenue</p>
              <p className="text-2xl font-bold text-success">
                ₹{(funnelData[funnelData.length - 2].value / 1000).toFixed(1)}K
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Matrix View */}
      {viewMode === 'matrix' && (
        <div className="card-elevated p-6">
          <h3 className="text-lg font-bold text-text mb-6 flex items-center gap-2">
            🎯 Priority-Value Matrix
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {/* High Priority, High Value */}
            <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
              <h4 className="font-bold text-red-800 mb-3 flex items-center gap-2">
                🔥 Hot Leads (High Priority, High Value)
              </h4>
              <div className="space-y-2">
                {leads.filter(l => l.priority === 'High' && l.value >= 7000).map(lead => (
                  <div
                    key={lead.id}
                    className="bg-white p-3 rounded border border-red-100 cursor-pointer hover:shadow-md transition-all"
                    onClick={() => onViewLead(lead)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-sm">{lead.name}</p>
                        <p className="text-xs text-muted">{lead.company}</p>
                      </div>
                      <span className="font-mono font-bold text-success text-sm">₹{lead.value.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
                {leads.filter(l => l.priority === 'High' && l.value >= 7000).length === 0 && (
                  <p className="text-sm text-muted text-center py-4">No hot leads</p>
                )}
              </div>
            </div>

            {/* High Priority, Low Value */}
            <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4">
              <h4 className="font-bold text-orange-800 mb-3 flex items-center gap-2">
                ⚡ Quick Wins (High Priority, Low Value)
              </h4>
              <div className="space-y-2">
                {leads.filter(l => l.priority === 'High' && l.value < 7000).map(lead => (
                  <div
                    key={lead.id}
                    className="bg-white p-3 rounded border border-orange-100 cursor-pointer hover:shadow-md transition-all"
                    onClick={() => onViewLead(lead)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-sm">{lead.name}</p>
                        <p className="text-xs text-muted">{lead.company}</p>
                      </div>
                      <span className="font-mono font-bold text-success text-sm">₹{lead.value.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
                {leads.filter(l => l.priority === 'High' && l.value < 7000).length === 0 && (
                  <p className="text-sm text-muted text-center py-4">No quick wins</p>
                )}
              </div>
            </div>

            {/* Low Priority, High Value */}
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
              <h4 className="font-bold text-blue-800 mb-3 flex items-center gap-2">
                💎 Long-term (Low Priority, High Value)
              </h4>
              <div className="space-y-2">
                {leads.filter(l => l.priority !== 'High' && l.value >= 7000).map(lead => (
                  <div
                    key={lead.id}
                    className="bg-white p-3 rounded border border-blue-100 cursor-pointer hover:shadow-md transition-all"
                    onClick={() => onViewLead(lead)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-sm">{lead.name}</p>
                        <p className="text-xs text-muted">{lead.company}</p>
                      </div>
                      <span className="font-mono font-bold text-success text-sm">₹{lead.value.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
                {leads.filter(l => l.priority !== 'High' && l.value >= 7000).length === 0 && (
                  <p className="text-sm text-muted text-center py-4">No long-term leads</p>
                )}
              </div>
            </div>

            {/* Low Priority, Low Value */}
            <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
              <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                💤 Nurture (Low Priority, Low Value)
              </h4>
              <div className="space-y-2">
                {leads.filter(l => l.priority !== 'High' && l.value < 7000).map(lead => (
                  <div
                    key={lead.id}
                    className="bg-white p-3 rounded border border-gray-100 cursor-pointer hover:shadow-md transition-all"
                    onClick={() => onViewLead(lead)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-sm">{lead.name}</p>
                        <p className="text-xs text-muted">{lead.company}</p>
                      </div>
                      <span className="font-mono font-bold text-success text-sm">₹{lead.value.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
                {leads.filter(l => l.priority !== 'High' && l.value < 7000).length === 0 && (
                  <p className="text-sm text-muted text-center py-4">No nurture leads</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
