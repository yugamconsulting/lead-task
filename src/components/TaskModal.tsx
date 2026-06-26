import { useState, useEffect } from 'react';
import { Task, TaskPriority, TaskType } from '../types/task';

interface TaskModalProps {
  task: Task | null;
  onSave: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onClose: () => void;
  currentUserId: string;
  currentUserName: string;
}

export default function TaskModal({ task, onSave, onClose, currentUserId, currentUserName }: TaskModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'pending' as Task['status'],
    priority: 'medium' as TaskPriority,
    type: 'custom' as TaskType,
    assigneeId: currentUserId,
    assigneeName: currentUserName,
    leadId: '',
    leadName: '',
    dueDate: '',
    tags: [] as string[],
    estimatedHours: undefined as number | undefined,
  });

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        type: task.type,
        assigneeId: task.assigneeId || currentUserId,
        assigneeName: task.assigneeName || currentUserName,
        leadId: task.leadId || '',
        leadName: task.leadName || '',
        dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
        tags: task.tags || [],
        estimatedHours: task.estimatedHours,
      });
    }
  }, [task, currentUserId, currentUserName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      createdBy: task?.createdBy || currentUserId,
      createdByName: task?.createdByName || currentUserName,
    });
  };

  // Get leads for linking
  const availableLeads = JSON.parse(localStorage.getItem('chnleads') || '[]');

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-end lg:items-center justify-center p-0 lg:p-4" onClick={onClose}>
      <div className="bg-surface-elevated border border-border w-full max-w-2xl max-h-[90vh] lg:max-h-[80vh] overflow-auto rounded-t-lg lg:rounded-lg shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
            <h2 className="text-xl font-bold text-text">
              {task ? '✏️ Edit Task' : '➕ Create Task'}
            </h2>
            <button onClick={onClose} className="text-muted hover:text-text transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div>
              <label className="section-label block mb-2">Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
                placeholder="What needs to be done?"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="section-label block mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand resize-none"
                placeholder="Add details about this task..."
              />
            </div>

            {/* Type & Priority */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="section-label block mb-2">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as TaskType })}
                  className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
                >
                  <option value="lead-followup">🎯 Lead Follow-up</option>
                  <option value="call">📞 Call</option>
                  <option value="email">📧 Email</option>
                  <option value="meeting">🤝 Meeting</option>
                  <option value="proposal">📄 Proposal</option>
                  <option value="training">🎓 Training</option>
                  <option value="admin">📋 Admin</option>
                  <option value="custom">📌 Custom</option>
                </select>
              </div>

              <div>
                <label className="section-label block mb-2">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as TaskPriority })}
                  className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
                >
                  <option value="urgent">🔴 Urgent</option>
                  <option value="high">🟠 High</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="low">🟢 Low</option>
                </select>
              </div>
            </div>

            {/* Assignee & Due Date */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="section-label block mb-2">Assign To</label>
                <select
                  value={formData.assigneeId}
                  onChange={(e) => {
                    const user = JSON.parse(localStorage.getItem('chnleads_users') || '[]').find((u: any) => u.id === e.target.value);
                    setFormData({ 
                      ...formData, 
                      assigneeId: e.target.value,
                      assigneeName: user?.name || currentUserName
                    });
                  }}
                  className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
                >
                  {JSON.parse(localStorage.getItem('chnleads_users') || '[]').map((user: any) => (
                    <option key={user.id} value={user.id}>{user.name} ({user.role})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="section-label block mb-2">Due Date</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
                />
              </div>
            </div>

            {/* Link to Lead */}
            <div>
              <label className="section-label block mb-2">Link to Lead (Optional)</label>
              <select
                value={formData.leadId}
                onChange={(e) => {
                  const lead = availableLeads.find((l: any) => l.id === e.target.value);
                  setFormData({ 
                    ...formData, 
                    leadId: e.target.value,
                    leadName: lead?.name || ''
                  });
                }}
                className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
              >
                <option value="">No lead</option>
                {availableLeads.map((lead: any) => (
                  <option key={lead.id} value={lead.id}>{lead.name} - {lead.company}</option>
                ))}
              </select>
            </div>

            {/* Estimated Hours */}
            <div>
              <label className="section-label block mb-2">Estimated Hours</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={formData.estimatedHours || ''}
                onChange={(e) => setFormData({ ...formData, estimatedHours: parseFloat(e.target.value) || undefined })}
                className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
                placeholder="How many hours will this take?"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-border">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-border rounded-lg hover:bg-surface transition-all font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-3 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold"
              >
                {task ? 'Update Task' : 'Create Task'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
