import { useState, useRef } from 'react';
import { Task, TaskStatus } from '../types/task';

interface TaskCardProps {
  task: Task;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onEdit: () => void;
  onDelete: () => void;
  priorityColors: Record<string, string>;
}

const TYPE_ICONS: Record<string, string> = {
  'lead-followup': '🎯',
  'call': '📞',
  'email': '📧',
  'meeting': '🤝',
  'proposal': '📄',
  'training': '🎓',
  'admin': '📋',
  'custom': '📌',
};

export default function TaskCard({ task, onStatusChange, onEdit, onDelete, priorityColors }: TaskCardProps) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed';
  const [swipeX, setSwipeX] = useState(0);
  const startX = useRef(0);

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onStatusChange(task.id, e.target.value as TaskStatus);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const diff = e.touches[0].clientX - startX.current;
    if (Math.abs(diff) < 150) setSwipeX(diff);
  };

  const handleTouchEnd = () => {
    if (swipeX < -100) onDelete();
    else if (swipeX > 100) onStatusChange(task.id, 'completed');
    setSwipeX(0);
  };

  return (
    <div 
      className={`relative bg-white rounded-lg border border-gray-200 p-3 shadow-sm active:scale-[0.98] transition-all touch-manipulation overflow-hidden ${isOverdue ? 'border-red-300 bg-red-50' : ''}`}
      style={{ minHeight: '140px' }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Swipe Actions Background */}
      <div className="absolute inset-0 flex items-center justify-between px-4 pointer-events-none">
        <div className={`text-white text-sm font-bold transition-opacity ${swipeX > 100 ? 'opacity-100' : 'opacity-0'}`}>
          ✅ Complete
        </div>
        <div className={`text-white text-sm font-bold transition-opacity ${swipeX < -100 ? 'opacity-100' : 'opacity-0'}`}>
          🗑️ Delete
        </div>
      </div>
      
      {/* Card Content */}
      <div className="relative z-10" style={{ transform: `translateX(${swipeX}px)`, transition: swipeX !== 0 ? 'none' : 'transform 0.3s' }}>
      {/* Priority & Type */}
      <div className="flex items-center justify-between mb-2">
        <span className={`px-2 py-0.5 rounded text-xs font-bold ${priorityColors[task.priority]}`}>
          {task.priority.toUpperCase()}
        </span>
        <span className="text-lg" title={task.type}>
          {TYPE_ICONS[task.type] || '📌'}
        </span>
      </div>

      {/* Title */}
      <h4 className="font-semibold text-text text-sm mb-2 line-clamp-2">
        {task.title}
      </h4>

      {/* Linked Lead */}
      {task.leadName && (
        <div className="mb-2 text-xs text-muted bg-surface rounded px-2 py-1">
          📎 {task.leadName}
        </div>
      )}

      {/* Assignee */}
      {task.assigneeName && (
        <div className="mb-2 text-xs text-muted flex items-center gap-1">
          👤 {task.assigneeName}
        </div>
      )}

      {/* Due Date */}
      <div className={`mb-3 text-xs flex items-center gap-1 ${isOverdue ? 'text-red-600 font-bold' : 'text-muted'}`}>
        📅 {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) : 'No due date'}
        {isOverdue && ' (OVERDUE)'}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
        {/* Status Dropdown */}
        <select
          value={task.status}
          onChange={handleStatusChange}
          className="flex-1 px-2 py-2 border border-gray-200 rounded text-sm bg-white min-h-[44px]"
        >
          <option value="pending">⏳ Pending</option>
          <option value="in-progress">🔄 In Progress</option>
          <option value="completed">✅ Completed</option>
          <option value="blocked">🚫 Blocked</option>
          <option value="on-hold">⏸️ On Hold</option>
        </select>

        {/* Edit Button */}
        <button
          onClick={onEdit}
          className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-400 hover:text-brand transition-colors"
          title="Edit"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>

        {/* Delete Button */}
        <button
          onClick={onDelete}
          className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-400 hover:text-red-600 transition-colors"
          title="Delete"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
      </div>
    </div>
  );
}
