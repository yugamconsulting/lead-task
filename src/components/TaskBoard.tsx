import { useState, useMemo } from 'react';
import { Task, TaskStatus, TaskPriority } from '../types/task';
import { updateTask, deleteTask, getTaskStats } from '../utils/tasks';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';

interface TaskBoardProps {
  tasks: Task[];
  onTasksChange: () => void;
  currentUserId: string;
  currentUserName: string;
}

const STATUS_CONFIG: { id: TaskStatus; label: string; color: string; icon: string }[] = [
  { id: 'pending', label: 'Pending', color: 'bg-gray-100 border-gray-300', icon: '⏳' },
  { id: 'in-progress', label: 'In Progress', color: 'bg-blue-50 border-blue-300', icon: '🔄' },
  { id: 'completed', label: 'Completed', color: 'bg-green-50 border-green-300', icon: '✅' },
  { id: 'blocked', label: 'Blocked', color: 'bg-red-50 border-red-300', icon: '🚫' },
];

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  urgent: 'text-red-600 bg-red-50',
  high: 'text-orange-600 bg-orange-50',
  medium: 'text-yellow-600 bg-yellow-50',
  low: 'text-green-600 bg-green-50',
};

export default function TaskBoard({ tasks, onTasksChange, currentUserId, currentUserName }: TaskBoardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filterPriority, setFilterPriority] = useState<TaskPriority | 'all'>('all');
  const [filterAssignee, setFilterAssignee] = useState<string>('all');

  const stats = getTaskStats();

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (filterPriority !== 'all' && task.priority !== filterPriority) return false;
      if (filterAssignee !== 'all' && task.assigneeId !== filterAssignee) return false;
      return true;
    });
  }, [tasks, filterPriority, filterAssignee]);

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    updateTask(taskId, { status: newStatus, completedAt: newStatus === 'completed' ? new Date().toISOString() : undefined });
    onTasksChange();
  };

  const handleDeleteTask = (taskId: string) => {
    if (confirm('Delete this task?')) {
      deleteTask(taskId);
      onTasksChange();
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCreateTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleSaveTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editingTask) {
      updateTask(editingTask.id, taskData);
    }
    setIsModalOpen(false);
    onTasksChange();
  };

  // Get unique assignees for filter
  const assignees = useMemo(() => {
    const unique = new Map<string, string>();
    tasks.forEach(task => {
      if (task.assigneeId && task.assigneeName) {
        unique.set(task.assigneeId, task.assigneeName);
      }
    });
    return Array.from(unique.entries());
  }, [tasks]);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-text flex items-center gap-2">
            📋 Task Board
          </h2>
          <p className="text-muted text-sm mt-1">
            {filteredTasks.length} tasks • {stats.completed} completed • {stats.overdue} overdue
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Filters */}
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value as TaskPriority | 'all')}
            className="px-3 py-2 border border-border rounded-lg text-sm"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">🔴 Urgent</option>
            <option value="high">🟠 High</option>
            <option value="medium">🟡 Medium</option>
            <option value="low">🟢 Low</option>
          </select>
          
          <select
            value={filterAssignee}
            onChange={(e) => setFilterAssignee(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg text-sm"
          >
            <option value="all">All Assignees</option>
            {assignees.map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>

          <button
            onClick={handleCreateTask}
            className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Task
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex lg:grid lg:grid-cols-4 gap-4 overflow-x-auto pb-4 lg:overflow-visible lg:pb-0">
        {STATUS_CONFIG.map((status) => {
          const statusTasks = filteredTasks.filter(t => t.status === status.id);
          
          return (
            <div key={status.id} className={`rounded-lg border-2 ${status.color} p-3 flex-shrink-0 w-72 lg:w-auto`}>
              {/* Column Header */}
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{status.icon}</span>
                  <h3 className="font-bold text-text">{status.label}</h3>
                  <span className="px-2 py-0.5 bg-white rounded-full text-xs font-bold text-gray-600">
                    {statusTasks.length}
                  </span>
                </div>
              </div>

              {/* Tasks */}
              <div className="space-y-2 min-h-[200px]">
                {statusTasks.length === 0 ? (
                  <div className="text-center py-8 text-muted text-sm">
                    No tasks
                  </div>
                ) : (
                  statusTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onStatusChange={handleStatusChange}
                      onEdit={() => handleEditTask(task)}
                      onDelete={() => handleDeleteTask(task.id)}
                      priorityColors={PRIORITY_COLORS}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Modal */}
      {isModalOpen && (
        <TaskModal
          task={editingTask}
          onSave={handleSaveTask}
          onClose={() => setIsModalOpen(false)}
          currentUserId={currentUserId}
          currentUserName={currentUserName}
        />
      )}
    </div>
  );
}
