import { CallLog } from '../types';

interface CallHistoryPanelProps {
  logs: CallLog[];
}

export default function CallHistoryPanel({ logs }: CallHistoryPanelProps) {
  const getOutcomeIcon = (outcome: CallLog['callOutcome']) => {
    switch (outcome) {
      case 'INTERESTED': return '✅';
      case 'NOT_INTERESTED': return '❌';
      case 'CALL_BACK': return '📞';
      case 'PROFILE_REQUESTED': return '📄';
      case 'PROPOSAL_REQUESTED': return '📋';
      case 'MEETING_SCHEDULED': return '🤝';
      case 'WON': return '🎉';
      case 'LOST': return '😞';
      default: return '•';
    }
  };

  const getOutcomeColor = (outcome: CallLog['callOutcome']) => {
    switch (outcome) {
      case 'INTERESTED': return 'bg-success-bg text-success';
      case 'NOT_INTERESTED': return 'bg-surface text-muted';
      case 'CALL_BACK': return 'bg-warning-bg text-warning';
      case 'PROFILE_REQUESTED': return 'bg-blue-50 text-blue-600';
      case 'PROPOSAL_REQUESTED': return 'bg-purple-50 text-purple-600';
      case 'MEETING_SCHEDULED': return 'bg-brand-subtle text-brand-dark';
      case 'WON': return 'bg-success-bg text-success';
      case 'LOST': return 'bg-danger-bg text-danger';
      default: return 'bg-surface text-muted';
    }
  };

  if (logs.length === 0) {
    return (
      <div className="text-center py-8 text-muted">
        <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-4xl">📞</span>
        </div>
        <p className="text-sm">No call logs yet</p>
        <p className="text-xs mt-1">Log your first call to track progress</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {logs.map((log) => (
        <div key={log.id} className="border border-border rounded-lg p-4 card-hover-lift bg-surface-elevated">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{getOutcomeIcon(log.callOutcome)}</span>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${getOutcomeColor(log.callOutcome)}`}>
                    {log.callOutcome.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs text-muted font-mono">
                    {log.callType === 'OUTBOUND' ? '📤 Outbound' : '📥 Inbound'}
                  </span>
                </div>
                <p className="font-semibold text-text">
                  {log.contactPerson}
                  {log.designation && <span className="text-muted font-normal"> - {log.designation}</span>}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-mono text-muted">
                {new Date(log.callDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
              <p className="text-xs text-muted">{log.callTime}</p>
            </div>
          </div>

          {/* Feedback */}
          <div className="mb-3">
            <p className="text-sm text-text whitespace-pre-wrap">{log.feedback}</p>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            {log.duration && (
              <div>
                <span className="text-muted">Duration:</span>
                <span className="ml-2 font-mono text-text">{log.duration} min</span>
              </div>
            )}
            {log.nextFollowUpDate && (
              <div>
                <span className="text-muted">Follow-up:</span>
                <span className="ml-2 font-mono text-brand-dark font-semibold">
                  {new Date(log.nextFollowUpDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                  {log.nextFollowUpTime && ` at ${log.nextFollowUpTime}`}
                </span>
              </div>
            )}
            {log.proposalRequired && (
              <div>
                <span className="text-muted">Status:</span>
                <span className="ml-2 text-purple-600 font-semibold">📋 Proposal Required</span>
              </div>
            )}
            {log.profileSent && (
              <div>
                <span className="text-muted">Status:</span>
                <span className="ml-2 text-blue-600 font-semibold">📄 Profile Sent</span>
              </div>
            )}
            {log.meetingDate && (
              <div>
                <span className="text-muted">Meeting:</span>
                <span className="ml-2 text-brand-dark font-semibold">
                  🤝 {new Date(log.meetingDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                  {log.meetingTime && ` at ${log.meetingTime}`}
                </span>
              </div>
            )}
          </div>

          {/* Logged By */}
          <div className="mt-3 pt-3 border-t border-border flex items-center justify-between text-xs text-muted">
            <span>Logged by: <span className="font-semibold text-text">{log.userName}</span></span>
            <span className="font-mono">
              {new Date(log.createdAt).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
