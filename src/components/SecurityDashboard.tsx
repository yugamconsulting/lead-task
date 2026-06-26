import { useState, useEffect } from 'react';
import { runSecurityAudit, type SecurityAuditResult } from '../utils/security';

interface SecurityDashboardProps {
  onClose: () => void;
}

export default function SecurityDashboard({ onClose }: SecurityDashboardProps) {
  const [auditResult, setAuditResult] = useState<SecurityAuditResult | null>(null);
  const [securityEvents, setSecurityEvents] = useState<any[]>([]);

  useEffect(() => {
    const result = runSecurityAudit();
    setAuditResult(result);

    const events = JSON.parse(localStorage.getItem('chnleads_security_events') || '[]');
    setSecurityEvents(events.slice(0, 50));
  }, []);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-danger';
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-surface-elevated border border-border w-full max-w-5xl max-h-[90vh] overflow-auto rounded-lg shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
            <div>
              <h2 className="text-2xl font-bold text-text flex items-center gap-2">
                <span className="text-3xl">🔒</span>
                Security Dashboard
              </h2>
              <p className="text-muted text-sm mt-1">Security audit and monitoring</p>
            </div>
            <button onClick={onClose} className="text-muted hover:text-text transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Security Score */}
          <div className="mb-8 p-6 bg-surface border border-border rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-text mb-2">Security Score</h3>
                <p className="text-muted text-sm">Based on current security configuration</p>
              </div>
              <div className={`text-6xl font-bold ${getScoreColor(auditResult?.score || 0)}`}>
                {auditResult?.score || 0}/100
              </div>
            </div>
          </div>

          {/* Security Recommendations */}
          <div className="mb-8">
            <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
              <span className="text-xl">💡</span>
              Security Recommendations ({auditResult?.recommendations.length || 0})
            </h3>
            
            {auditResult?.recommendations.length === 0 ? (
              <div className="p-6 bg-success-bg border border-success rounded-lg text-center">
                <p className="text-success font-semibold">✅ All security best practices implemented!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {auditResult?.recommendations.map((recommendation, index) => (
                  <div key={index} className="p-4 rounded-lg border border-warning bg-warning-bg">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">💡</span>
                      <span className="text-sm">{recommendation}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Security Events Log */}
          <div>
            <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
              <span className="text-xl">📋</span>
              Security Events Log
            </h3>
            
            {securityEvents.length === 0 ? (
              <div className="p-6 bg-surface border border-border rounded-lg text-center">
                <p className="text-muted">No security events recorded</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-auto">
                {securityEvents.map((event, index) => (
                  <div key={index} className="p-3 bg-surface border border-border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-text">{event.type}</span>
                      <span className="text-xs text-muted">
                        {new Date(event.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-xs text-muted space-y-1">
                      <p>User: {event.userId || 'Unknown'}</p>
                      <p>IP: {event.ip || 'N/A'}</p>
                      {event.details && <p>Details: {JSON.stringify(event.details)}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Security Recommendations */}
          <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-xl">
            <h3 className="text-lg font-bold text-blue-800 mb-4 flex items-center gap-2">
              <span className="text-xl">📖</span>
              Security Recommendations
            </h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li className="flex items-start gap-2">
                <span>🔴</span>
                <span><strong>Critical:</strong> Move authentication to backend before production use</span>
              </li>
              <li className="flex items-start gap-2">
                <span>🟠</span>
                <span><strong>High:</strong> Implement proper session token management</span>
              </li>
              <li className="flex items-start gap-2">
                <span>🟡</span>
                <span><strong>Medium:</strong> Add rate limiting for login attempts</span>
              </li>
              <li className="flex items-start gap-2">
                <span>🟢</span>
                <span><strong>Low:</strong> Add two-factor authentication</span>
              </li>
            </ul>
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
