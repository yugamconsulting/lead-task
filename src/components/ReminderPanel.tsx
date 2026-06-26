import { useState, useEffect } from 'react';
import { Reminder, Lead } from '../types';
import { getUserReminders, createReminder, completeReminder, deleteReminder, getOverdueReminders } from '../utils/reminders';

interface ReminderPanelProps {
  userId: string;
  userName: string;
  leads: Lead[];
  onClose: () => void;
}

export default function ReminderPanel({ userId, userName, leads, onClose }: ReminderPanelProps) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    leadId: '',
    leadName: '',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '10:00',
    type: 'FOLLOWUP' as Reminder['type'],
    notes: '',
  });

  useEffect(() => {
    loadReminders();
  }, [userId]);

  const loadReminders = () => {
    setReminders(getUserReminders(userId));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createReminder({
      ...formData,
      userId,
      userName: userName || 'Unknown',
      isCompleted: false,
    });
    loadReminders();
    setShowCreateForm(false);
    setFormData({
      leadId: '',
      leadName: '',
      dueDate: new Date().toISOString().split('T')[0],
      dueTime: '10:00',
      type: 'FOLLOWUP',
      notes: '',
    });
  };

  const handleComplete = (reminderId: string) => {
    completeReminder(reminderId);
    loadReminders();
  };

  const handleDelete = (reminderId: string) => {
    if (confirm('Delete this reminder?')) {
      deleteReminder(reminderId);
      loadReminders();
    }
  };

  const overdueCount = getOverdueReminders(userId).length;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-surface-elevated border border-border w-full max-w-2xl max-h-[90vh] overflow-auto rounded-lg shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
            <div>
              <h2 className="text-2xl font-bold text-text">Follow-up Reminders</h2>
              <p className="text-muted text-sm">Never let a lead fall through the cracks</p>
            </div>
            <button onClick={onClose} className="text-muted hover:text-text transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Overdue Alert */}
          {overdueCount > 0 && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-300 rounded-lg animate-pulse-urgent">
              <div className="flex items-center gap-3">
                <span className="text-3xl">⚠️</span>
                <div>
                  <p className="font-bold text-red-800">{overdueCount} Overdue Reminder{overdueCount > 1 ? 's' : ''}</p>
                  <p className="text-sm text-red-600">Take action now!</p>
                </div>
              </div>
            </div>
          )}

          {/* Create Reminder Button */}
          <div className="mb-6">
            <button
              onClick={() => setShowCreateForm(true)}
              className="w-full py-3 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-medium flex items-center justify-center gap-2 card-hover-lift"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add New Reminder
            </button>
          </div>

          {/* Create Form */}
          {showCreateForm && (
            <form onSubmit={handleCreate} className="mb-6 p-4 bg-surface border border-border rounded-lg">
              <h3 className="font-semibold text-text mb-3">Create Reminder</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="col-span-2">
                  <label className="section-label block mb-1">Lead</label>
                  <select
                    value={formData.leadId}
                    onChange={(e) => {
                      const lead = leads.find(l => l.id === e.target.value);
                      setFormData({ ...formData, leadId: e.target.value, leadName: lead?.name || '' });
                    }}
                    className="w-full px-3 py-2 border border-border rounded-md"
                    required
                  >
                    <option value="">Select Lead</option>
                    {leads.map(lead => (
                      <option key={lead.id} value={lead.id}>{lead.name} - {lead.company}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="section-label block mb-1">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as Reminder['type'] })}
                    className="w-full px-3 py-2 border border-border rounded-md"
                  >
                    <option value="CALL">📞 Call</option>
                    <option value="VISIT">🚶 Visit</option>
                    <option value="EMAIL">✉️ Email</option>
                    <option value="WHATSAPP">💬 WhatsApp</option>
                    <option value="FOLLOWUP">📋 Follow-up</option>
                  </select>
                </div>
                <div>
                  <label className="section-label block mb-1">Assigned To</label>
                  <input
                    type="text"
                    value={userName}
                    disabled
                    className="w-full px-3 py-2 border border-border rounded-md bg-surface-elevated text-muted"
                  />
                </div>
                <div>
                  <label className="section-label block mb-1">Due Date</label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="section-label block mb-1">Time</label>
                  <input
                    type="time"
                    value={formData.dueTime}
                    onChange={(e) => setFormData({ ...formData, dueTime: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-md"
                    required
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="section-label block mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-border rounded-md"
                  placeholder="What to discuss..."
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="flex-1 py-2 bg-brand text-white rounded-md hover:bg-brand-hover transition-colors">
                  Create Reminder
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false);
                    setFormData({
                      leadId: '',
                      leadName: '',
                      dueDate: new Date().toISOString().split('T')[0],
                      dueTime: '10:00',
                      type: 'FOLLOWUP',
                      notes: '',
                    });
                  }}
                  className="flex-1 py-2 border border-border rounded-md hover:bg-surface transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Reminders List */}
          <div>
            <h3 className="font-semibold text-text mb-3">Your Reminders ({reminders.length})</h3>
            {reminders.length === 0 ? (
              <div className="text-center py-12 text-muted">
                <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">📝</span>
                </div>
                <p>No reminders yet</p>
                <p className="text-sm">Click "Add New Reminder" to create one</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reminders.map((reminder) => {
                  const isOverdue = new Date(`${reminder.dueDate}T${reminder.dueTime}`) < new Date();
                  return (
                    <div
                      key={reminder.id}
                      className={`p-4 rounded-lg border-2 transition-all card-hover-lift ${
                        isOverdue ? 'bg-red-50 border-red-300' : 'bg-surface border-border'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-2xl">
                              {reminder.type === 'CALL' && '📞'}
                              {reminder.type === 'VISIT' && '🚶'}
                              {reminder.type === 'EMAIL' && '✉️'}
                              {reminder.type === 'WHATSAPP' && '💬'}
                              {reminder.type === 'FOLLOWUP' && '📋'}
                            </span>
                            <div>
                              <p className="font-semibold text-text">{reminder.leadName}</p>
                              <p className="text-sm text-muted">{reminder.notes}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-sm">
                            <span className={`font-mono ${isOverdue ? 'text-red-600 font-bold' : 'text-muted'}`}>
                              📅 {new Date(reminder.dueDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} at {reminder.dueTime}
                            </span>
                            {isOverdue && (
                              <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-bold animate-pulse-urgent">
                                OVERDUE
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {!reminder.isCompleted && (
                            <button
                              onClick={() => handleComplete(reminder.id)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded transition-colors"
                              title="Mark Complete"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(reminder.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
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
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
