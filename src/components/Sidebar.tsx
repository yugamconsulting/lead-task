import { User } from '../types';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  user: User | null;
}

export default function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'leads', label: 'Leads', icon: '📋' },
    { id: 'tasks', label: 'Tasks', icon: '✅' },
    { id: 'pipeline', label: 'Pipeline', icon: '🎯' },
  ];

  const settingsItems = [
    { id: 'settings-org', label: 'Organization', icon: '🏢' },
    { id: 'settings-team', label: 'Team', icon: '👥' },
    { id: 'settings-billing', label: 'Billing & License', icon: '💳' },
  ];

  return (
    <aside className="h-full bg-surface-elevated border-r border-border w-64 flex-shrink-0">
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="flex items-center px-4 py-4 border-b border-border">
          <div className="w-10 h-10 bg-gradient-to-br from-brand to-brand-hover rounded-lg flex items-center justify-center shadow-brand">
            <span className="text-white font-mono font-bold text-lg">Y</span>
          </div>
          <div className="ml-3">
            <h1 className="text-text font-bold text-base">YUGAM PULSE</h1>
            <p className="text-muted text-xs uppercase tracking-wider">Lead Management</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`
                w-full flex items-center px-3 py-3 text-left transition-all
                rounded-lg
                ${currentView === item.id 
                  ? 'bg-brand-subtle text-brand-dark' 
                  : 'text-muted hover:text-text hover:bg-surface'}
              `}
            >
              <span className="text-xl mr-3">{item.icon}</span>
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Settings */}
        <div className="px-3 py-4 border-t border-border">
          <p className="section-label px-3 mb-2">Settings</p>
          {settingsItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`
                w-full flex items-center px-3 py-3 text-left transition-all
                rounded-lg
                ${currentView === item.id 
                  ? 'bg-brand-subtle text-brand-dark' 
                  : 'text-muted hover:text-text hover:bg-surface'}
              `}
            >
              <span className="text-xl mr-3">{item.icon}</span>
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </div>

        {/* User Info */}
        <div className="px-3 py-4 border-t border-border">
          <div className="flex items-center px-3 py-2">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-subtle-2 to-brand-subtle rounded-full flex items-center justify-center border-2 border-brand">
              <span className="text-brand-dark font-bold text-sm">A</span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-text">Admin</p>
              <p className="text-xs text-muted">Administrator</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
