import { useState, useMemo, useEffect } from 'react';
import { Lead, LeadStatus, LeadSource, LeadStats, FilterState, User, ActivityLog, CallLog } from './types';
import type { Task } from './types/task';
import Dashboard from './components/Dashboard';
import LeadList from './components/LeadList';
import LeadModal from './components/LeadModal';
import ImportModal from './components/ImportModal';
import ReminderPanel from './components/ReminderPanel';
import CallLogModal from './components/CallLogModal';
import CallHistoryPanel from './components/CallHistoryPanel';
import PipelineView from './components/PipelineView';
import TaskBoard from './components/TaskBoard';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AdminPanel from './components/AdminPanel';
import MobileNav from './components/MobileNav';
import OrganizationSettings from './components/settings/OrganizationSettings';
import TeamManagement from './components/settings/TeamManagement';
import BillingSettings from './components/settings/BillingSettings';
import QuickAddLeadModal from './components/QuickAddLeadModal';
import NotesPanel from './components/NotesPanel';
import DocumentsPanel from './components/DocumentsPanel';
import LandingPage from './pages/LandingPage';
import Login from './components/Login';
import { getLeadNotes } from './utils/notes';
import { getLeadDocuments } from './utils/documents';
import { downloadJSON } from './utils/importExport';
import { getCurrentUser, initializeAuth, logActivity, updateSessionActivity, getLeadActivityLog } from './utils/auth';
import { calculateLeadScore } from './utils/leadScoring';
import { getLeadCallLogs } from './utils/callLogs';
import { startAutomationRunner, checkAutomationRules } from './utils/automation';
import { getTasks } from './utils/tasks';
import { useOffline } from './hooks/useOffline';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ToastManager } from './components/Toast';
import { useToast } from './hooks/useToast';

const STATUS_STYLES: Record<LeadStatus, string> = {
  new: 'status-new',
  contacted: 'status-contacted',
  qualified: 'status-qualified',
  proposal: 'status-proposal',
  negotiation: 'status-negotiation',
  won: 'status-won',
  lost: 'status-lost',
};

const SOURCE_LABELS: Record<LeadSource, string> = {
  website: 'Website',
  referral: 'Referral',
  social: 'Social',
  event: 'Event',
  cold_call: 'Cold Call',
  email_campaign: 'Email',
  other: 'Other',
};

function calculateStats(leads: Lead[]): LeadStats {
  return {
    total: leads.length,
    new: leads.filter(l => l.status === 'new').length,
    contacted: leads.filter(l => l.status === 'contacted').length,
    qualified: leads.filter(l => l.status === 'qualified').length,
    proposal: leads.filter(l => l.status === 'proposal').length,
    negotiation: leads.filter(l => l.status === 'negotiation').length,
    won: leads.filter(l => l.status === 'won').length,
    lost: leads.filter(l => l.status === 'lost').length,
    totalValue: leads.reduce((sum, l) => sum + l.value, 0),
    wonValue: leads.filter(l => l.status === 'won').reduce((sum, l) => sum + l.value, 0),
  };
}

export default function App() {
  const { toasts, removeToast, success, error, warning } = useToast();
  useOffline();
  
  // Check if user is logged in (from localStorage)
  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === 'undefined') return null;
    const savedUser = localStorage.getItem('chn_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  // Show login modal
  const [showLogin, setShowLogin] = useState(false);
  
  const [leads, setLeads] = useState<Lead[]>([]);
  
  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem('chn_user');
    localStorage.removeItem('chnleads_trial');
    localStorage.removeItem('chnleads_subscription');
    setUser(null);
    window.location.reload();
  };
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [leadActivityLogs, setLeadActivityLogs] = useState<ActivityLog[]>([]);
  const [leadCallLogs, setLeadCallLogs] = useState<CallLog[]>([]);
  const [leadNotes, setLeadNotes] = useState<any[]>([]);
  const [leadDocuments, setLeadDocuments] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [showCallLogModal, setShowCallLogModal] = useState(false);
  const [showQuickAddModal, setShowQuickAddModal] = useState(false);
  const [currentView, setCurrentView] = useState<'dashboard' | 'leads' | 'pipeline' | 'trash' | 'tasks' | 'settings-org' | 'settings-team' | 'settings-billing'>('dashboard');
  const [filters, setFilters] = useState<FilterState>({
    status: 'all',
    source: 'all',
    search: '',
    sector: '',
    location: '',
  });
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showReminders, setShowReminders] = useState(false);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<'assign' | 'status' | 'delete' | 'export' | null>(null);
  
  // Task Board State
  const [tasks, setTasks] = useState<Task[]>([]);

  // Initialize auth and load data
  useEffect(() => {
    initializeAuth();
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      loadLeads();
      // Load tasks
      setTasks(getTasks());
    }
  }, []);

  // Handle task changes
  const handleTasksChange = () => {
    setTasks(getTasks());
  };

  // Session activity tracking
  useEffect(() => {
    if (user) {
      const interval = setInterval(() => {
        updateSessionActivity();
      }, 60000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Automation runner
  useEffect(() => {
    if (user) {
      const cleanup = startAutomationRunner(
        () => leads,
        setLeads,
        (reminders) => {
          console.log(`Created ${reminders.length} automated reminders`);
          // Could show notification here
        }
      );
      return cleanup;
    }
  }, [user, leads]);

  const loadLeads = () => {
    const savedLeads = localStorage.getItem('chnleads');
    if (savedLeads) {
      setLeads(JSON.parse(savedLeads));
    }
  };

  useEffect(() => {
    if (leads.length > 0) {
      localStorage.setItem('chnleads', JSON.stringify(leads));
    }
  }, [leads]);

  useEffect(() => {
    if (selectedLead) {
      setLeadActivityLogs(getLeadActivityLog(selectedLead.id));
      setLeadCallLogs(getLeadCallLogs(selectedLead.id));
      setLeadNotes(getLeadNotes(selectedLead.id));
      setLeadDocuments(getLeadDocuments(selectedLead.id));
    }
  }, [selectedLead]);

  const stats = useMemo(() => calculateStats(leads), [leads]);

  // Separate active and deleted leads
  const activeLeads = useMemo(() => leads.filter(l => !l.deletedAt), [leads]);
  const deletedLeads = useMemo(() => leads.filter(l => l.deletedAt), [leads]);

  const filteredLeads = useMemo(() => {
    return activeLeads.filter(lead => {
      const matchesStatus = filters.status === 'all' || lead.status === filters.status;
      const matchesSource = filters.source === 'all' || lead.source === filters.source;
      const matchesSector = !filters.sector || lead.sector === filters.sector;
      const matchesLocation = !filters.location || lead.location === filters.location;
      const matchesSearch = filters.search === '' || 
        lead.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        lead.company.toLowerCase().includes(filters.search.toLowerCase()) ||
        lead.email.toLowerCase().includes(filters.search.toLowerCase());
      
      if (user?.role === 'intern') {
        return matchesStatus && matchesSource && matchesSector && matchesLocation && matchesSearch && 
          (!lead.assignedTo || lead.assignedTo === user.id);
      }
      
      return matchesStatus && matchesSource && matchesSector && matchesLocation && matchesSearch;
    });
  }, [activeLeads, filters, user]);

  const handleAddLead = () => {
    setShowQuickAddModal(true);
  };

  const handleEditLead = (lead: Lead) => {
    setEditingLead(lead);
    setIsModalOpen(true);
  };

  const handleViewLead = (lead: Lead) => {
    setSelectedLead(lead);
  };

  const handleSaveLead = (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!user) return;
    
    if (editingLead) {
      const oldLead = leads.find(l => l.id === editingLead.id);
      const changes: Record<string, { old: any; new: any }> = {};
      
      if (oldLead) {
        ['name', 'company', 'email', 'phone', 'status', 'source', 'value', 'location', 'notes', 'assignedTo', 'priority', 'outreachType'].forEach(field => {
          const key = field as keyof Lead;
          if (oldLead[key] !== leadData[key as keyof typeof leadData]) {
            changes[field] = {
              old: oldLead[key],
              new: leadData[key as keyof typeof leadData],
            };
          }
        });
      }
      
      setLeads(prev => prev.map(l => 
        l.id === editingLead.id 
          ? { ...l, ...leadData, updatedAt: new Date().toISOString() }
          : l
      ));
      
      if (Object.keys(changes).length > 0) {
        logActivity(user.id, user.name, 'UPDATE', editingLead.id, editingLead.name, changes);
      }
    } else {
      const newLead: Lead = {
        ...leadData,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setLeads(prev => [newLead, ...prev]);
      logActivity(user.id, user.name, 'CREATE', newLead.id, newLead.name);
      
      // Trigger automation for new lead
      const reminders = checkAutomationRules(newLead);
      if (reminders.length > 0) {
        console.log(`Automation created ${reminders.length} reminders for new lead`);
      }
    }
    setIsModalOpen(false);
    setEditingLead(null);
  };

  const handleDeleteLead = (id: string) => {
    if (!user) return;
    
    const lead = leads.find(l => l.id === id);
    if (!lead) return;
    
    if (confirm('Move this lead to Trash? It can be recovered within 30 days.')) {
      // Soft delete - mark as deleted instead of removing
      setLeads(prev => prev.map(l => 
        l.id === id 
          ? { ...l, deletedAt: new Date().toISOString(), deletedBy: user.name }
          : l
      ));
      setSelectedLead(null);
      logActivity(user.id, user.name, 'DELETE', lead.id, lead.name);
      warning('Lead moved to trash');
    }
  };

  const handleRestoreLead = (id: string) => {
    if (!user) return;
    
    setLeads(prev => prev.map(l => 
      l.id === id 
        ? { ...l, deletedAt: undefined, deletedBy: undefined }
        : l
    ));
    logActivity(user.id, user.name, 'UPDATE', id, 'Restored from trash');
    success('Lead restored successfully');
  };

  const handlePermanentDelete = (id: string) => {
    if (!user) return;
    
    if (confirm('Permanently delete this lead? This cannot be undone.')) {
      const lead = leads.find(l => l.id === id);
      setLeads(prev => prev.filter(l => l.id !== id));
      if (lead) {
        logActivity(user.id, user.name, 'DELETE', lead.id, lead.name, { permanent: true });
        error('Lead permanently deleted');
      }
    }
  };

  const handleStatusChange = (id: string, status: LeadStatus) => {
    if (!user) return;
    
    const lead = leads.find(l => l.id === id);
    setLeads(prev => prev.map(l => 
      l.id === id ? { ...l, status, updatedAt: new Date().toISOString() } : l
    ));
    
    if (lead && lead.status !== status) {
      logActivity(user.id, user.name, 'UPDATE', lead.id, lead.name, { status: { old: lead.status, new: status } });
      
      // Trigger automation for status change
      const updatedLead = { ...lead, status };
      const reminders = checkAutomationRules(updatedLead);
      if (reminders.length > 0) {
        console.log(`Automation created ${reminders.length} reminders for status change`);
      }
    }
    
    if (selectedLead?.id === id) {
      setSelectedLead(prev => prev ? { ...prev, status, updatedAt: new Date().toISOString() } : null);
    }
  };

  const handleAssignLead = (leadId: string, userId: string | null) => {
    if (!user) return;
    
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return;
    
    setLeads(prev => prev.map(l => 
      l.id === leadId 
        ? { ...l, assignedTo: userId || undefined, updatedAt: new Date().toISOString() }
        : l
    ));
    
    const action = userId ? 'ASSIGN' : 'UNASSIGN';
    logActivity(user.id, user.name, action, leadId, lead.name, {
      assignedTo: { old: lead.assignedTo, new: userId },
    });
  };

  const handleSelfAssign = (leadId: string) => {
    if (user) {
      handleAssignLead(leadId, user.id);
    }
  };

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleImportLeads = (newLeads: Lead[]) => {
    if (!user) return;
    
    setLeads(prev => [...newLeads, ...prev]);
    setIsImportModalOpen(false);
    logActivity(user.id, user.name, 'CREATE', undefined, undefined, {
      bulkImport: `${newLeads.length} leads imported`,
    });
  };

  const handleExportLeads = () => {
    if (!user) return;
    
    downloadJSON(leads, `chnleads-export-${new Date().toISOString().split('T')[0]}.json`);
    logActivity(user.id, user.name, 'UPDATE', undefined, undefined, {
      action: 'Exported all leads',
    });
  };

  const handleExportPDF = () => {
    if (!user) return;
    
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(18);
    doc.text('YUGAM PULSE - Lead Report', 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 14, 30);
    doc.text(`Total Leads: ${leads.length}`, 14, 36);
    
    // Table
    const tableData = leads.map(lead => [
      lead.name || 'N/A',
      lead.company || 'N/A',
      lead.location || 'N/A',
      lead.phone || 'N/A',
      `₹${lead.value.toLocaleString('en-IN')}`,
      lead.status,
      lead.priority || 'N/A',
    ]);
    
    autoTable(doc, {
      head: [['Name', 'Company', 'Location', 'Phone', 'Value', 'Status', 'Priority']],
      body: tableData,
      startY: 45,
      theme: 'striped',
      headStyles: { fillColor: [120, 128, 35] },
    });
    
    doc.save(`chnleads-report-${new Date().toISOString().split('T')[0]}.pdf`);
    logActivity(user.id, user.name, 'UPDATE', undefined, undefined, { action: 'Exported PDF report' });
  };

  const handleBulkAction = () => {
    if (!user || selectedLeadIds.length === 0 || !bulkAction) return;
    
    if (bulkAction === 'delete') {
      if (confirm(`Delete ${selectedLeadIds.length} leads? This cannot be undone.`)) {
        setLeads(prev => prev.filter(l => !selectedLeadIds.includes(l.id)));
        logActivity(user.id, user.name, 'DELETE', undefined, undefined, { bulkDelete: `${selectedLeadIds.length} leads` });
      }
    } else if (bulkAction === 'assign') {
      setLeads(prev => prev.map(l => 
        selectedLeadIds.includes(l.id) 
          ? { ...l, assignedTo: user.id, updatedAt: new Date().toISOString() }
          : l
      ));
      logActivity(user.id, user.name, 'ASSIGN', undefined, undefined, { bulkAssign: `${selectedLeadIds.length} leads to ${user.name}` });
    } else if (bulkAction === 'export') {
      const selectedLeads = leads.filter(l => selectedLeadIds.includes(l.id));
      downloadJSON(selectedLeads, `chnleads-selected-${new Date().toISOString().split('T')[0]}.json`);
    }
    
    setSelectedLeadIds([]);
    setBulkAction(null);
  };

  const toggleLeadSelection = (leadId: string) => {
    setSelectedLeadIds(prev => 
      prev.includes(leadId) 
        ? prev.filter(id => id !== leadId)
        : [...prev, leadId]
    );
  };

  const selectAllLeads = () => {
    if (selectedLeadIds.length === filteredLeads.length) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(filteredLeads.map(l => l.id));
    }
  };

  const handleOpenCallLog = () => {
    if (selectedLead) {
      setShowCallLogModal(true);
    }
  };

  const handleCallLogSaved = () => {
    if (selectedLead) {
      setLeadCallLogs(getLeadCallLogs(selectedLead.id));
    }
  };

  // Show Login modal (check this FIRST before checking if user exists)
  if (showLogin) {
    return <Login onCancel={() => setShowLogin(false)} />;
  }

  // Show Landing Page if not logged in
  if (!user) {
    return <LandingPage onLoginClick={() => setShowLogin(true)} onSignupClick={() => setShowLogin(true)} />;
  }

  // Show App when logged in
  return (
    <div className="flex h-screen bg-surface">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar 
          currentView={currentView}
          onViewChange={(view) => setCurrentView(view as any)}
          user={user}
        />
      </div>
      
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <Header 
          title={currentView === 'dashboard' ? 'Dashboard' : currentView === 'pipeline' ? 'Pipeline' : currentView === 'trash' ? 'Trash' : currentView === 'tasks' ? 'Tasks' : 'Leads'}
          stats={stats}
          onAddLead={handleAddLead}
          onImport={() => setIsImportModalOpen(true)}
          onExport={handleExportLeads}
          onExportPDF={handleExportPDF}
          hasLeads={leads.length > 0}
          user={user}
          onOpenAdmin={() => setShowAdminPanel(true)}
          onOpenReminders={() => setShowReminders(true)}
          onLogout={handleLogout}
        />
        
        <main className="flex-1 overflow-y-auto bg-surface">
          <div className="p-3 sm:p-4 md:p-6 pb-20 lg:pb-0">
            {currentView === 'dashboard' && <Dashboard stats={stats} leads={leads} user={user || undefined} />}
            {currentView === 'tasks' && <TaskBoard tasks={tasks} onTasksChange={handleTasksChange} currentUserId={user?.id || ''} currentUserName={user?.name || ''} />}
            {currentView === 'pipeline' && <PipelineView leads={leads} onViewLead={handleViewLead} onEditLead={handleEditLead} />}
            {currentView === 'trash' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-text flex items-center gap-2">
                    <span className="text-3xl">🗑️</span> Trash
                  </h2>
                  <p className="text-muted text-sm mt-1">Deleted leads can be recovered within 30 days</p>
                </div>
              </div>
              {deletedLeads.length === 0 ? (
                <div className="card-elevated p-12 text-center">
                  <div className="w-24 h-24 bg-surface rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-5xl">♻️</span>
                  </div>
                  <h3 className="text-lg font-bold text-text mb-2">Trash is Empty</h3>
                  <p className="text-muted">No deleted leads to recover</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {deletedLeads.map(lead => {
                    const daysUntilPermanentDelete = Math.max(0, 30 - Math.floor((Date.now() - new Date(lead.deletedAt!).getTime()) / (24 * 60 * 60 * 1000)));
                    return (
                      <div key={lead.id} className="card-elevated p-4 border-l-4 border-l-danger">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-text">{lead.name}</h4>
                            <p className="text-sm text-muted">{lead.company}</p>
                          </div>
                          <span className="text-xs text-muted bg-surface px-2 py-1 rounded">
                            Deleted {daysUntilPermanentDelete}d ago
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleRestoreLead(lead.id)}
                            className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-success/80 text-sm font-semibold"
                          >
                            ♻️ Restore
                          </button>
                          <button
                            onClick={() => handlePermanentDelete(lead.id)}
                            className="px-3 py-2 border border-danger text-danger rounded-lg hover:bg-danger-bg text-sm"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
          
            {currentView === 'settings-org' && <OrganizationSettings />}
            {currentView === 'settings-team' && <TeamManagement />}
            {currentView === 'settings-billing' && <BillingSettings />}
          
          {currentView === 'leads' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-text flex items-center gap-2">
                    <span className="text-3xl">🗑️</span> Trash
                  </h2>
                  <p className="text-muted text-sm mt-1">Deleted leads can be recovered within 30 days</p>
                </div>
              </div>
              {deletedLeads.length === 0 ? (
                <div className="card-elevated p-12 text-center">
                  <div className="w-24 h-24 bg-surface rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-5xl">♻️</span>
                  </div>
                  <h3 className="text-lg font-bold text-text mb-2">Trash is Empty</h3>
                  <p className="text-muted">No deleted leads to recover</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {deletedLeads.map(lead => {
                    const daysUntilPermanentDelete = Math.max(0, 30 - Math.floor((Date.now() - new Date(lead.deletedAt!).getTime()) / (24 * 60 * 60 * 1000)));
                    return (
                      <div key={lead.id} className="card-elevated p-4 border-l-4 border-l-danger">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-text">{lead.name}</h4>
                            <p className="text-sm text-muted">{lead.company}</p>
                          </div>
                          <span className="text-xs text-muted bg-surface px-2 py-1 rounded">
                            Deleted {daysUntilPermanentDelete}d ago
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleRestoreLead(lead.id)}
                            className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-success/80 text-sm font-semibold"
                          >
                            ♻️ Restore
                          </button>
                          <button
                            onClick={() => handlePermanentDelete(lead.id)}
                            className="px-3 py-2 border border-danger text-danger rounded-lg hover:bg-danger-bg text-sm"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
          {currentView === 'leads' && (
            <>
              {/* Bulk Actions Toolbar */}
              {selectedLeadIds.length > 0 && (
                <div className="mb-4 p-4 bg-brand-subtle border-2 border-brand rounded-lg flex items-center justify-between animate-slide-in-bottom">
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-brand-dark">{selectedLeadIds.length} lead(s) selected</span>
                    <select
                      value={bulkAction || ''}
                      onChange={(e) => setBulkAction(e.target.value as any)}
                      className="px-4 py-2 border border-brand rounded-md bg-white"
                    >
                      <option value="">Select Action...</option>
                      <option value="assign">Assign to Me</option>
                      <option value="export">Export Selected</option>
                      <option value="delete">Delete Selected</option>
                    </select>
                    <button
                      onClick={handleBulkAction}
                      disabled={!bulkAction}
                      className="px-4 py-2 bg-brand text-white rounded-md hover:bg-brand-hover disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Apply
                    </button>
                  </div>
                  <button
                    onClick={() => { setSelectedLeadIds([]); setBulkAction(null); }}
                    className="text-brand-dark hover:underline"
                  >
                    Clear Selection
                  </button>
                </div>
              )}
              
              <LeadList
                leads={filteredLeads}
                filters={filters}
                onFilterChange={handleFilterChange}
                onEdit={handleEditLead}
                onView={handleViewLead}
                onStatusChange={handleStatusChange}
                onAssign={handleAssignLead}
                onSelfAssign={handleSelfAssign}
                statusStyles={STATUS_STYLES}
                sourceLabels={SOURCE_LABELS}
                currentUserId={user.id}
                userRole={user.role}
                selectedLeadIds={selectedLeadIds}
                onToggleSelection={toggleLeadSelection}
                onSelectAll={selectAllLeads}
              />
            </>
          )}
          </div>
        </main>
      </div>

      {/* Lead Detail Modal */}
      {selectedLead && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedLead(null)}>
          <div className="bg-surface-elevated border border-border max-w-5xl w-full max-h-[90vh] overflow-auto rounded-lg shadow-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex justify-between items-start mb-6 pb-4 border-b border-border">
                <div>
                  <h2 className="text-2xl font-bold text-text">{selectedLead.name}</h2>
                  <p className="text-muted">{selectedLead.company}</p>
                  <div className="flex items-center gap-2 mt-2">
                    {(() => {
                      const score = calculateLeadScore(selectedLead);
                      return (
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          score.tier === 'HOT' ? 'bg-red-100 text-red-800' :
                          score.tier === 'WARM' ? 'bg-orange-100 text-orange-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {score.score}/100 {score.tier === 'HOT' ? '🔥' : score.tier === 'WARM' ? '⚡' : '❄️'}
                        </span>
                      );
                    })()}
                    {selectedLead.priority && (
                      <span className={`px-3 py-1 rounded-full text-xs font-mono ${
                        selectedLead.priority === 'High' ? 'bg-red-100 text-red-800' :
                        selectedLead.priority === 'Medium' ? 'bg-orange-100 text-orange-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {selectedLead.priority} Priority
                      </span>
                    )}
                  </div>
                </div>
                <button onClick={() => setSelectedLead(null)} className="text-muted hover:text-text transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* ACTION BANNER */}
              {(selectedLead.outreachType || selectedLead.priority) && (
                <div className={`mb-6 p-5 rounded-lg border-2 card-hover-lift ${
                  selectedLead.outreachType === 'CALL-TODAY' ? 'bg-red-50 border-red-300 animate-pulse-urgent' :
                  selectedLead.outreachType === 'FIRST-VISIT' ? 'bg-orange-50 border-orange-300' :
                  selectedLead.outreachType === 'WALK-IN' ? 'bg-green-50 border-green-300' :
                  'bg-blue-50 border-blue-300'
                }`}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="text-6xl">
                      {selectedLead.outreachType === 'CALL-TODAY' && '📞'}
                      {selectedLead.outreachType === 'FIRST-VISIT' && '🎯'}
                      {selectedLead.outreachType === 'WALK-IN' && '🚶'}
                      {selectedLead.outreachType === 'CALL-VISIT' && '📱'}
                      {selectedLead.outreachType === 'EMAIL' && '✉️'}
                      {!selectedLead.outreachType && '⚠️'}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-xl mb-2">
                        {selectedLead.outreachType === 'CALL-TODAY' && '📞 CALL TODAY - URGENT'}
                        {selectedLead.outreachType === 'FIRST-VISIT' && '🎯 FIRST VISIT PRIORITY'}
                        {selectedLead.outreachType === 'WALK-IN' && '🚶 WALK-IN RECOMMENDED'}
                        {selectedLead.outreachType === 'CALL-VISIT' && '📱 CALL or VISIT'}
                        {selectedLead.outreachType === 'EMAIL' && '✉️ EMAIL OUTREACH'}
                        {!selectedLead.outreachType && '⚠️ ACTION REQUIRED'}
                      </h3>
                      <div className="grid md:grid-cols-3 gap-4 text-sm">
                        {selectedLead.bestTimeToContact && (
                          <div>
                            <span className="font-semibold">⏰ Best Time:</span>
                            <span className="ml-2 text-muted">{selectedLead.bestTimeToContact}</span>
                          </div>
                        )}
                        {selectedLead.verifiedNumbers && (
                          <div>
                            <span className="font-semibold">✓ Verified:</span>
                            <span className="ml-2 font-mono">{selectedLead.verifiedNumbers}</span>
                          </div>
                        )}
                        {selectedLead.assignedTo && (
                          <div>
                            <span className="font-semibold">👤 Assigned:</span>
                            <span className="ml-2">{selectedLead.assignedTo}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Quick Action Buttons */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                <button
                  onClick={handleOpenCallLog}
                  className="flex items-center justify-center gap-2 py-3 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all card-hover-lift font-medium"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Log Call
                </button>
                <a
                  href={`https://wa.me/91${selectedLead.phone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all card-hover-lift font-medium"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                  WhatsApp
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedLead.address || `${selectedLead.name} ${selectedLead.location}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all card-hover-lift font-medium"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Maps
                </a>
                <a
                  href={`tel:${selectedLead.phone}`}
                  className="flex items-center justify-center gap-2 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all card-hover-lift font-medium"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  Call
                </a>
                <a
                  href={`mailto:${selectedLead.email}`}
                  className="flex items-center justify-center gap-2 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all card-hover-lift font-medium"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Email
                </a>
              </div>

              {/* Self-Assign Button */}
              {user.role === 'intern' && !selectedLead.assignedTo && (
                <div className="mb-6">
                  <button
                    onClick={() => handleSelfAssign(selectedLead.id)}
                    className="w-full py-4 bg-gradient-to-r from-brand to-brand-hover text-white rounded-lg hover:shadow-lg transition-all font-bold text-lg flex items-center justify-center gap-3 card-hover-lift"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                    🎯 Assign This Lead to Me
                  </button>
                </div>
              )}

              {/* Contact Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <div className="p-3 bg-surface rounded-md border border-border">
                  <label className="section-label">Email</label>
                  <p className="mt-1 text-sm">{selectedLead.email}</p>
                </div>
                <div className="p-3 bg-surface rounded-md border border-border">
                  <label className="section-label">Phone</label>
                  <p className="mt-1 font-mono text-sm">{selectedLead.phone}</p>
                </div>
                <div className="p-3 bg-surface rounded-md border border-border">
                  <label className="section-label">PIN Code</label>
                  <p className="mt-1 font-mono text-sm">{selectedLead.pinCode || '—'}</p>
                </div>
                <div className="p-3 bg-surface rounded-md border border-border">
                  <label className="section-label">Sector</label>
                  <p className="mt-1 text-sm">{selectedLead.sector || '—'}</p>
                </div>
                <div className="p-3 bg-surface rounded-md border border-border">
                  <label className="section-label">Location</label>
                  <p className="mt-1 text-sm">{selectedLead.location || '—'}</p>
                </div>
                <div className="p-3 bg-surface rounded-md border border-border">
                  <label className="section-label">Value</label>
                  <p className="mt-1 font-mono text-sm">₹{selectedLead.value.toLocaleString('en-IN')}</p>
                </div>
              </div>

              {selectedLead.address && (
                <div className="mb-6 p-3 bg-surface rounded-md border border-border">
                  <label className="section-label">Full Address</label>
                  <p className="mt-1 text-sm">{selectedLead.address}</p>
                </div>
              )}

              {selectedLead.script && (
                <div className="mb-6 p-4 bg-blue-50 rounded-md border border-blue-200">
                  <label className="section-label flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    Sales Script / Pitch
                  </label>
                  <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap italic">{selectedLead.script}</p>
                </div>
              )}

              {selectedLead.auditNotes && (
                <div className="mb-6 p-4 bg-amber-50 rounded-md border border-amber-200">
                  <label className="section-label flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Why They Need Yugam (Audit Notes)
                  </label>
                  <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{selectedLead.auditNotes}</p>
                </div>
              )}

              {/* Call History */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-text flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    Call History
                  </h3>
                  <button
                    onClick={handleOpenCallLog}
                    className="text-sm text-brand hover:text-brand-hover font-semibold flex items-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Log Call
                  </button>
                </div>
                <CallHistoryPanel logs={leadCallLogs} />
              </div>

              {/* Notes & Documents */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <NotesPanel
                  leadId={selectedLead.id}
                  notes={leadNotes}
                  user={user}
                  onNoteAdded={() => setLeadNotes(getLeadNotes(selectedLead.id))}
                />
                <DocumentsPanel
                  leadId={selectedLead.id}
                  documents={leadDocuments}
                  user={user}
                  onDocumentAdded={() => setLeadDocuments(getLeadDocuments(selectedLead.id))}
                />
              </div>

              {/* Activity Log */}
              {leadActivityLogs.length > 0 && (
                <div className="mb-6 p-4 bg-surface rounded-md border border-border">
                  <label className="section-label flex items-center gap-2 mb-3">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Activity Log
                  </label>
                  <div className="space-y-2 max-h-40 overflow-auto">
                    {leadActivityLogs.slice(0, 10).map((log) => (
                      <div key={log.id} className="text-xs flex items-center gap-2">
                        <span className="text-muted font-mono">
                          {new Date(log.timestamp).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className={`px-2 py-0.5 rounded font-mono ${
                          log.action === 'CREATE' ? 'bg-success-bg text-success' :
                          log.action === 'UPDATE' ? 'bg-warning-bg text-warning' :
                          log.action === 'DELETE' ? 'bg-danger-bg text-danger' :
                          'bg-surface text-muted'
                        }`}>
                          {log.action}
                        </span>
                        <span className="text-muted">by {log.userName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-6">
                <label className="section-label">Additional Notes</label>
                <p className="mt-1 text-muted text-sm whitespace-pre-wrap">{selectedLead.notes || 'No notes'}</p>
              </div>

              <div className="flex gap-3 pt-4 border-t border-border">
                <button onClick={() => handleEditLead(selectedLead)} className="flex-1 px-4 py-3 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all">
                  Edit Lead
                </button>
                <button onClick={() => handleDeleteLead(selectedLead.id)} className="px-4 py-3 border border-danger text-danger rounded-lg hover:bg-red-50 transition-all">
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <LeadModal
          lead={editingLead}
          onSave={handleSaveLead}
          onClose={() => {
            setIsModalOpen(false);
            setEditingLead(null);
          }}
        />
      )}

      {showQuickAddModal && (
        <QuickAddLeadModal
          allLeads={leads}
          onSave={(leadData) => {
            handleSaveLead(leadData);
            setShowQuickAddModal(false);
          }}
          onClose={() => setShowQuickAddModal(false)}
        />
      )}

      {isImportModalOpen && (
        <ImportModal
          onImport={handleImportLeads}
          onClose={() => setIsImportModalOpen(false)}
        />
      )}

      {showReminders && user && (
        <ReminderPanel
          userId={user.id}
          userName={user.name}
          leads={leads}
          onClose={() => setShowReminders(false)}
        />
      )}

      {showCallLogModal && selectedLead && user && (
        <CallLogModal
          lead={selectedLead}
          userId={user.id}
          userName={user.name}
          onClose={() => setShowCallLogModal(false)}
          onLogSaved={handleCallLogSaved}
        />
      )}

      {showAdminPanel && user.role === 'admin' && (
        <AdminPanel
          onClose={() => setShowAdminPanel(false)}
          currentUser={user}
          onImport={() => {
            setIsImportModalOpen(true);
            setShowAdminPanel(false);
          }}
        />
      )}

      {/* Mobile Bottom Navigation */}
      {user && <MobileNav currentView={currentView} onViewChange={(view) => setCurrentView(view as any)} />}

      {/* Toast Notifications */}
      <ToastManager toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
