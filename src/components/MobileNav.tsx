interface MobileNavProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

export default function MobileNav({ currentView, onViewChange }: MobileNavProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Home', icon: '📊' },
    { id: 'leads', label: 'Leads', icon: '📋' },
    { id: 'tasks', label: 'Tasks', icon: '✅' },
    { id: 'pipeline', label: 'Pipeline', icon: '🎯' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-surface-elevated border-t border-border lg:hidden z-50 pb-safe">
      <div className="grid grid-cols-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`flex flex-col items-center justify-center py-3 transition-colors ${
              currentView === item.id
                ? 'text-brand'
                : 'text-muted'
            }`}
          >
            <span className="text-2xl mb-1">{item.icon}</span>
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
