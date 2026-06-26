import { ActivityLog } from '../types';

interface ActivityFeedProps {
  logs: ActivityLog[];
  limit?: number;
}

export default function ActivityFeed({ logs, limit = 10 }: ActivityFeedProps) {
  const getActionIcon = (action: string) => {
    switch (action) {
      case 'CREATE': return '➕';
      case 'UPDATE': return '✏️';
      case 'DELETE': return '🗑️';
      case 'ASSIGN': return '👤';
      case 'UNASSIGN': return '👤';
      case 'LOGIN': return '🔓';
      case 'LOGOUT': return '🔒';
      default: return '•';
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'CREATE': return 'bg-success-bg text-success';
      case 'UPDATE': return 'bg-warning-bg text-warning';
      case 'DELETE': return 'bg-danger-bg text-danger';
      case 'ASSIGN':
      case 'UNASSIGN': return 'bg-brand-subtle text-brand-dark';
      case 'LOGIN': return 'bg-blue-50 text-blue-600';
      case 'LOGOUT': return 'bg-surface text-muted';
      default: return 'bg-surface text-muted';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  };

  const recentLogs = logs.slice(0, limit);

  return (
    <div className="card-elevated p-6 card-hover-lift">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-text flex items-center gap-2">
          <span className="text-2xl">📰</span>
          Activity Feed
        </h3>
        <span className="text-xs text-muted font-mono">{logs.length} activities</span>
      </div>
      
      {recentLogs.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">📝</span>
          </div>
          <p className="text-muted text-sm">No activity yet</p>
          <p className="text-muted text-xs mt-1">Actions will appear here</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-auto pr-2">
          {recentLogs.map((log) => (
            <div
              key={log.id}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-surface transition-colors card-hover-lift group"
            >
              {/* Icon */}
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-surface-elevated border border-border flex items-center justify-center text-lg shadow-sm">
                {getActionIcon(log.action)}
              </div>
              
              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${getActionColor(log.action)}`}>
                    {log.action}
                  </span>
                  <span className="text-xs text-muted font-mono">{formatTime(log.timestamp)}</span>
                </div>
                <p className="text-sm text-text">
                  <span className="font-semibold">{log.userName}</span>
                  {log.leadName && (
                    <>
                      {' '}
                      <span className="text-muted">
                        {log.action === 'CREATE' ? 'created' :
                         log.action === 'UPDATE' ? 'updated' :
                         log.action === 'DELETE' ? 'deleted' :
                         log.action === 'ASSIGN' ? 'assigned' :
                         log.action === 'UNASSIGN' ? 'unassigned' :
                         log.action === 'LOGIN' ? 'logged in' :
                         'logged out'}
                      </span>
                      {' '}
                      <span className="font-medium text-brand-dark">{log.leadName}</span>
                    </>
                  )}
                  {log.changes && Object.keys(log.changes).length > 0 && (
                    <div className="mt-2 text-xs text-muted bg-surface-elevated p-2 rounded border border-border">
                      {Object.entries(log.changes).slice(0, 3).map(([key, value]: [string, any]) => (
                        <div key={key} className="flex items-center gap-2">
                          <span className="font-mono">{key}:</span>
                          <span className="text-danger line-through">{String(value.old)}</span>
                          <span>→</span>
                          <span className="text-success font-semibold">{String(value.new)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </p>
              </div>
              
              {/* Hover Action */}
              <button className="opacity-0 group-hover:opacity-100 p-1.5 text-muted hover:text-text transition-all card-hover-lift rounded">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
      
      {logs.length > limit && (
        <div className="mt-4 pt-4 border-t border-border text-center">
          <button className="text-sm font-semibold text-brand hover:text-brand-hover transition-colors flex items-center justify-center gap-2 mx-auto">
            View All Activity
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
