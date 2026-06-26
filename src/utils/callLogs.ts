import { CallLog } from '../types';

const CALL_LOGS_KEY = 'chnleads_call_logs';

export function getCallLogs(): CallLog[] {
  const logs = localStorage.getItem(CALL_LOGS_KEY);
  return logs ? JSON.parse(logs) : [];
}

export function saveCallLogs(logs: CallLog[]): void {
  localStorage.setItem(CALL_LOGS_KEY, JSON.stringify(logs));
}

export function createCallLog(callLog: Omit<CallLog, 'id' | 'createdAt'>): CallLog {
  const logs = getCallLogs();
  const newCallLog: CallLog = {
    ...callLog,
    id: `call-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  logs.push(newCallLog);
  saveCallLogs(logs);
  return newCallLog;
}

export function getLeadCallLogs(leadId: string): CallLog[] {
  const logs = getCallLogs();
  return logs.filter(log => log.leadId === leadId).sort((a, b) => 
    new Date(b.callDate).getTime() - new Date(a.callDate).getTime()
  );
}

export function getUserCallLogs(userId: string): CallLog[] {
  const logs = getCallLogs();
  return logs.filter(log => log.userId === userId);
}

export function getCallStats(userId?: string) {
  const logs = getCallLogs();
  const filteredLogs = userId ? logs.filter(log => log.userId === userId) : logs;
  
  return {
    total: filteredLogs.length,
    today: filteredLogs.filter(log => log.callDate === new Date().toISOString().split('T')[0]).length,
    thisWeek: filteredLogs.filter(log => {
      const callDate = new Date(log.callDate);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return callDate >= weekAgo;
    }).length,
    interested: filteredLogs.filter(log => log.callOutcome === 'INTERESTED').length,
    callback: filteredLogs.filter(log => log.callOutcome === 'CALL_BACK').length,
    proposal: filteredLogs.filter(log => log.callOutcome === 'PROPOSAL_REQUESTED').length,
    meeting: filteredLogs.filter(log => log.callOutcome === 'MEETING_SCHEDULED').length,
    won: filteredLogs.filter(log => log.callOutcome === 'WON').length,
    lost: filteredLogs.filter(log => log.callOutcome === 'LOST').length,
  };
}
