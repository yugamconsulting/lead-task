import { Lead } from '../types';

const BACKUP_KEY = 'chnleads_backup_history';

export interface Backup {
  id: string;
  name: string;
  timestamp: string;
  leadsCount: number;
  data: {
    leads: Lead[];
    version: string;
  };
}

export function createBackup(name: string = 'Manual Backup'): Backup {
  const leads = JSON.parse(localStorage.getItem('chnleads') || '[]');
  
  const backup: Backup = {
    id: `backup-${Date.now()}`,
    name,
    timestamp: new Date().toISOString(),
    leadsCount: leads.length,
    data: {
      leads,
      version: '1.0',
    },
  };
  
  // Save to backup history
  const backups = getBackupHistory();
  backups.unshift(backup);
  localStorage.setItem(BACKUP_KEY, JSON.stringify(backups.slice(0, 10))); // Keep last 10
  
  return backup;
}

export function getBackupHistory(): Backup[] {
  const backups = localStorage.getItem(BACKUP_KEY);
  return backups ? JSON.parse(backups) : [];
}

export function restoreBackup(backup: Backup): void {
  localStorage.setItem('chnleads', JSON.stringify(backup.data.leads));
}

export function deleteBackup(backupId: string): void {
  const backups = getBackupHistory();
  localStorage.setItem(BACKUP_KEY, JSON.stringify(backups.filter(b => b.id !== backupId)));
}

export function exportBackup(backup: Backup): void {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `chnleads-backup-${new Date(backup.timestamp).toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function importBackup(file: File): Promise<Backup> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const backup = JSON.parse(event.target?.result as string);
        if (backup.data && backup.data.leads) {
          resolve(backup);
        } else {
          reject(new Error('Invalid backup file'));
        }
      } catch (error) {
        reject(new Error('Failed to parse backup file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

export function exportAllData(): void {
  const allData = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    leads: JSON.parse(localStorage.getItem('chnleads') || '[]'),
    notes: JSON.parse(localStorage.getItem('chnleads_notes') || '[]'),
    documents: JSON.parse(localStorage.getItem('chnleads_documents') || '[]'),
    callLogs: JSON.parse(localStorage.getItem('chnleads_call_logs') || '[]'),
    reminders: JSON.parse(localStorage.getItem('chnleads_reminders') || '[]'),
    users: JSON.parse(localStorage.getItem('chnleads_users') || '[]'),
  };
  
  const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `chnleads-full-export-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
