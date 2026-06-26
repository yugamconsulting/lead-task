import { LeadStats, User } from '../types';

interface HeaderProps {
  title: string;
  stats: LeadStats;
  onAddLead: () => void;
  onImport: () => void;
  onExport: () => void;
  onExportPDF?: () => void;
  hasLeads: boolean;
  user: User | null;
  onOpenAdmin: () => void;
  onOpenReminders: () => void;
  onLogout: () => void;
}

export default function Header({ title, stats, onAddLead, onImport, onExport, onExportPDF, hasLeads, user, onOpenAdmin, onOpenReminders, onLogout }: HeaderProps) {
  // Calculate notification counts
  const overdueCount = 0; // Would calculate from reminders
  const newLeadsCount = stats.new;

  return (
    <header className="bg-surface-elevated border-b border-border sticky top-0 z-40 h-[60px] flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-gradient-to-br from-brand to-brand-hover rounded-lg flex items-center justify-center shadow-brand flex-shrink-0">
          <span className="text-white font-mono font-bold text-sm">Y</span>
        </div>
        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-bold tracking-tight text-text truncate">{title}</h1>
          <p className="text-[9px] sm:text-[10px] text-muted uppercase tracking-wider -mt-0.5 hidden sm:block">Lead Management</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Add Lead Button - PROMINENT */}
        <button
          onClick={onAddLead}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-brand to-brand-hover text-white rounded-lg hover:shadow-lg transition-all card-hover-lift font-bold shadow-brand"
          aria-label="Add Lead"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="hidden sm:inline">Add Lead</span>
        </button>

        {/* Export Only - Import moved to Settings */}
        <div className="hidden sm:flex items-center gap-2">
          <button
            onClick={onExport}
            disabled={!hasLeads}
            className={`flex items-center gap-2 px-3 py-2 text-xs btn-secondary ${
              !hasLeads ? 'opacity-50 cursor-not-allowed' : ''
            } card-hover-lift`}
            aria-label="Export leads"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l4 4m0 0l4-4m-4 4V4" />
            </svg>
            <span className="hidden lg:inline">Export</span>
          </button>
          {onExportPDF && (
            <button
              onClick={onExportPDF}
              disabled={!hasLeads}
              className={`flex items-center gap-2 px-3 py-2 text-xs btn-secondary ${
                !hasLeads ? 'opacity-50 cursor-not-allowed' : ''
              } card-hover-lift`}
              aria-label="Export PDF"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <span className="hidden lg:inline">PDF</span>
            </button>
          )}
        </div>

        {/* Mobile Import/Export Icons */}
        <div className="flex sm:hidden items-center gap-1">
          <button
            onClick={onImport}
            className="p-2 text-muted hover:text-text card-hover-lift rounded-lg"
            aria-label="Import"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </button>
          <button
            onClick={onExport}
            disabled={!hasLeads}
            className={`p-2 ${!hasLeads ? 'text-border cursor-not-allowed' : 'text-muted hover:text-text'} card-hover-lift rounded-lg`}
            aria-label="Export"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l4 4m0 0l4-4m-4 4V4" />
            </svg>
          </button>
        </div>

        {/* Notification Bell with Badge */}
        <button
          onClick={onOpenReminders}
          className="relative p-2 text-muted hover:text-text card-hover-lift rounded-lg transition-colors"
          aria-label="View reminders"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          {overdueCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-danger text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse-urgent">
              {overdueCount > 9 ? '9+' : overdueCount}
            </span>
          )}
        </button>

        {/* Admin Button (Admin only) */}
        {user?.role === 'admin' && (
          <button
            onClick={onOpenAdmin}
            className="group relative hidden sm:flex p-2 text-muted hover:text-brand card-hover-lift rounded-lg transition-colors"
            aria-label="Admin panel"
            title="Manage Interns & Settings"
          >
            <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-text text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">Admin Panel</span>
          </button>
        )}

        {/* User Menu */}
        <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-3 border-l border-border">
          {/* New Leads Counter */}
          {newLeadsCount > 0 && (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-brand-subtle rounded-full card-hover-lift">
              <span className="w-2 h-2 bg-brand rounded-full animate-pulse"></span>
              <span className="text-xs font-mono font-semibold text-brand-dark">{newLeadsCount} new</span>
            </div>
          )}
          
          {/* User Avatar with Dropdown */}
          <div className="relative group">
            <button className="flex items-center gap-2 hover:bg-surface-elevated rounded-lg p-1.5 transition-colors">
              <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-br from-brand-subtle-2 to-brand-subtle rounded-full flex items-center justify-center border-2 border-brand">
                <span className="text-brand-dark font-bold text-sm">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="hidden lg:block min-w-0 text-left">
                <p className="text-sm font-semibold text-text truncate">{user?.name}</p>
                <p className="text-[10px] text-muted uppercase">{user?.role}</p>
              </div>
              <svg className="w-4 h-4 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {/* Dropdown Menu */}
            <div className="absolute right-0 mt-2 w-48 bg-surface-elevated border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
              <div className="py-2">
                <div className="px-4 py-2 border-b border-border">
                  <p className="text-sm font-semibold text-text">{user?.name}</p>
                  <p className="text-xs text-muted">{user?.mobile}</p>
                </div>
                {user?.role === 'admin' && (
                  <button
                    onClick={onOpenAdmin}
                    className="w-full px-4 py-2 text-left text-sm text-text hover:bg-surface flex items-center gap-2"
                  >
                    <span>⚙️</span> Admin Panel
                  </button>
                )}
                <button
                  onClick={onOpenReminders}
                  className="w-full px-4 py-2 text-left text-sm text-text hover:bg-surface flex items-center gap-2"
                >
                  <span>🔔</span> Reminders
                </button>
                <button
                  onClick={onLogout}
                  className="w-full px-4 py-2 text-left text-sm text-danger hover:bg-danger-bg flex items-center gap-2 border-t border-border mt-2 pt-2"
                >
                  <span>🚪</span> Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
