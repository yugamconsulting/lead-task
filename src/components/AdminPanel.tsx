import { useState, useEffect } from 'react';
import { User, ActivityLog } from '../types';
import { getUsers, createUser, updateUser, deleteUser, getActivityLogs, validateUser, saveUsers } from '../utils/auth';
import CustomFieldsManager from './CustomFieldsManager';
import SecurityDashboard from './SecurityDashboard';
import { CustomField } from './CustomFieldsManager';

interface AdminPanelProps {
  onClose: () => void;
  currentUser?: User;
  onImport?: () => void;
}

export default function AdminPanel({ onClose, currentUser, onImport }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'logs' | 'password' | 'import' | 'backup' | 'automation' | 'security' | 'fields'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    password: '',
    role: 'intern' as 'admin' | 'intern',
    isActive: true,
  });
  const [passwordData, setPasswordData] = useState({
    userId: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showSecurityDashboard, setShowSecurityDashboard] = useState(false);
  const [showCustomFields, setShowCustomFields] = useState(false);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);

  useEffect(() => {
    loadData();
    if (currentUser) {
      setPasswordData(prev => ({ ...prev, userId: currentUser.id }));
    }
  }, []);

  const loadData = () => {
    setUsers(getUsers());
    setLogs(getActivityLogs());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.mobile || !formData.password) {
      setError('All fields are required');
      return;
    }

    if (formData.mobile.length !== 10) {
      setError('Mobile number must be 10 digits');
      return;
    }

    try {
      if (editingUser) {
        updateUser(editingUser.id, {
          name: formData.name,
          mobile: formData.mobile,
          password: formData.password,
          role: formData.role,
          isActive: formData.isActive,
        });
      } else {
        createUser({
          name: formData.name,
          mobile: formData.mobile,
          password: formData.password,
          role: formData.role,
          isActive: formData.isActive,
        });
      }
      
      loadData();
      setShowCreateForm(false);
      setEditingUser(null);
      setFormData({ name: '', mobile: '', password: '', role: 'intern', isActive: true });
      setSuccess(editingUser ? 'User updated successfully!' : 'User created successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!passwordData.newPassword) {
      setError('New password is required');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    // If changing own password, verify current password
    if (currentUser && passwordData.userId === currentUser.id) {
      const validUser = validateUser(currentUser.mobile, passwordData.currentPassword);
      if (!validUser) {
        setError('Current password is incorrect');
        return;
      }
    }

    try {
      const allUsers = getUsers();
      const userIndex = allUsers.findIndex(u => u.id === passwordData.userId);
      
      if (userIndex === -1) {
        setError('User not found');
        return;
      }

      allUsers[userIndex].password = passwordData.newPassword;
      saveUsers(allUsers);
      
      setPasswordData({
        userId: currentUser?.id || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setSuccess('Password changed successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      mobile: user.mobile,
      password: user.password,
      role: user.role,
      isActive: user.isActive,
    });
    setShowCreateForm(true);
  };

  const handleDelete = (user: User) => {
    if (user.role === 'admin') {
      setError('Cannot delete admin users');
      return;
    }
    
    if (confirm(`Delete user ${user.name}?`)) {
      deleteUser(user.id);
      loadData();
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'CREATE': return 'text-success';
      case 'UPDATE': return 'text-warning';
      case 'DELETE': return 'text-danger';
      case 'LOGIN': return 'text-brand';
      case 'LOGOUT': return 'text-muted';
      default: return 'text-text';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-surface-elevated border border-border w-full max-w-5xl max-h-[90vh] overflow-auto rounded-lg shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
            <div>
              <h2 className="text-2xl font-bold text-text">⚙️ Admin Panel</h2>
              <p className="text-muted text-sm mt-1">Manage users, passwords, and view activity</p>
            </div>
            <button onClick={onClose} className="text-muted hover:text-text transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b border-border">
            <button
              onClick={() => setActiveTab('users')}
              className={`py-3 px-4 font-semibold transition-colors border-b-2 ${
                activeTab === 'users'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-text'
              }`}
            >
              👥 Users
            </button>
            <button
              onClick={() => setActiveTab('password')}
              className={`py-3 px-4 font-semibold transition-colors border-b-2 ${
                activeTab === 'password'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-text'
              }`}
            >
              🔐 Change Password
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`py-3 px-4 font-semibold transition-colors border-b-2 ${
                activeTab === 'logs'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-text'
              }`}
            >
              📰 Activity Logs
            </button>
            <button
              onClick={() => setActiveTab('import')}
              className={`py-3 px-4 font-semibold transition-colors border-b-2 ${
                activeTab === 'import'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-text'
              }`}
            >
              📥 Import Leads
            </button>
            <button
              onClick={() => setActiveTab('backup')}
              className={`py-3 px-4 font-semibold transition-colors border-b-2 ${
                activeTab === 'backup'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-text'
              }`}
            >
              💾 Backup/Restore
            </button>
            <button
              onClick={() => setActiveTab('automation')}
              className={`py-3 px-4 font-semibold transition-colors border-b-2 ${
                activeTab === 'automation'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-text'
              }`}
            >
              ⚙️ Automation
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`py-3 px-4 font-semibold transition-colors border-b-2 ${
                activeTab === 'security'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-text'
              }`}
            >
              🔒 Security
            </button>
            <button
              onClick={() => setActiveTab('fields')}
              className={`py-3 px-4 font-semibold transition-colors border-b-2 ${
                activeTab === 'fields'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-text'
              }`}
            >
              ⚙️ Custom Fields
            </button>
          </div>

          {/* Success/Error Messages */}
          {success && (
            <div className="mb-6 p-4 bg-success-bg border border-success rounded-lg text-success flex items-center gap-3 animate-slide-in-bottom">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {success}
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-danger-bg border border-danger rounded-lg text-danger flex items-center gap-3 animate-slide-in-bottom">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-text">User Accounts</h3>
                <button
                  onClick={() => {
                    setShowCreateForm(true);
                    setEditingUser(null);
                    setFormData({ name: '', mobile: '', password: '', role: 'intern', isActive: true });
                  }}
                  className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold flex items-center gap-2 card-hover-lift"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add User
                </button>
              </div>

              {/* Create/Edit Form */}
              {showCreateForm && (
                <form onSubmit={handleSubmit} className="mb-6 p-5 bg-surface border border-border rounded-lg">
                  <h4 className="font-bold text-text mb-4 flex items-center gap-2">
                    <span className="text-xl">{editingUser ? '✏️' : '➕'}</span>
                    {editingUser ? 'Edit User' : 'Create New User'}
                  </h4>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="section-label block mb-2">Name</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                        placeholder="Intern Name"
                      />
                    </div>
                    <div>
                      <label className="section-label block mb-2">Mobile Number</label>
                      <input
                        type="tel"
                        value={formData.mobile}
                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, '') })}
                        className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                        placeholder="9876543210"
                        maxLength={10}
                      />
                    </div>
                    <div>
                      <label className="section-label block mb-2">Password</label>
                      <input
                        type="text"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                        placeholder="Password"
                      />
                    </div>
                    <div>
                      <label className="section-label block mb-2">Role</label>
                      <select
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'intern' })}
                        className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                      >
                        <option value="intern">👤 Intern</option>
                        <option value="admin">⚙️ Admin</option>
                      </select>
                    </div>
                    <div className="col-span-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="isActive"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="w-5 h-5 rounded border-border text-brand focus:ring-brand"
                      />
                      <label htmlFor="isActive" className="text-sm text-text cursor-pointer select-none">
                        Active Account (can login)
                      </label>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="flex-1 py-2.5 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold">
                      {editingUser ? 'Update User' : 'Create User'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateForm(false);
                        setEditingUser(null);
                        setError('');
                      }}
                      className="flex-1 py-2.5 border-2 border-border rounded-lg hover:bg-surface transition-all font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Users Table */}
              <div className="overflow-x-auto">
                <table className="w-full table-base">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Mobile</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td className="font-medium">{user.name}</td>
                        <td className="font-mono">{user.mobile}</td>
                        <td>
                          <span className={`px-2 py-1 rounded text-xs font-mono ${
                            user.role === 'admin' ? 'bg-brand-subtle text-brand-dark' : 'bg-surface text-muted'
                          }`}>
                            {user.role === 'admin' ? '⚙️ Admin' : '👤 Intern'}
                          </span>
                        </td>
                        <td>
                          <span className={`px-2 py-1 rounded text-xs font-mono ${
                            user.isActive ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'
                          }`}>
                            {user.isActive ? '✅ Active' : '❌ Inactive'}
                          </span>
                        </td>
                        <td className="text-muted text-sm">{formatTimestamp(user.createdAt)}</td>
                        <td>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(user)}
                              className="p-2 text-muted hover:text-brand transition-colors"
                              title="Edit"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            {user.role !== 'admin' && (
                              <button
                                onClick={() => handleDelete(user)}
                                className="p-2 text-muted hover:text-danger transition-colors"
                                title="Delete"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Password Tab */}
          {activeTab === 'password' && (
            <div>
              <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
                🔐 Change Password
              </h3>
              
              <form onSubmit={handlePasswordChange} className="max-w-md">
                {currentUser && (
                  <div className="mb-4">
                    <label className="section-label block mb-2">Changing Password For</label>
                    <select
                      value={passwordData.userId}
                      onChange={(e) => setPasswordData({ ...passwordData, userId: e.target.value })}
                      className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                    >
                      {users.map(user => (
                        <option key={user.id} value={user.id}>
                          {user.name} ({user.role === 'admin' ? 'Admin' : 'Intern'})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {currentUser && passwordData.userId === currentUser.id && (
                  <div className="mb-4">
                    <label className="section-label block mb-2">Current Password</label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                      placeholder="Enter current password"
                    />
                  </div>
                )}

                <div className="mb-4">
                  <label className="section-label block mb-2">New Password</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                    placeholder="Enter new password"
                  />
                </div>

                <div className="mb-6">
                  <label className="section-label block mb-2">Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                    placeholder="Confirm new password"
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-blue-800">
                    <span className="font-bold">🔒 Password Requirements:</span>
                    <ul className="mt-2 space-y-1 text-xs">
                      <li>• Minimum 6 characters</li>
                      <li>• Use letters, numbers, and special characters</li>
                      <li>• Don't use easily guessable information</li>
                    </ul>
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-bold flex items-center justify-center gap-2 card-hover-lift"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Change Password
                </button>
              </form>
            </div>
          )}

          {/* Import Tab */}
          {activeTab === 'import' && (
            <div>
              <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
                📥 Import Leads
              </h3>
              <div className="card-elevated p-6">
                <p className="text-muted mb-4">Import leads from JSON or CSV files. Multiple files can be selected at once.</p>
                <button
                  onClick={onImport}
                  className="px-6 py-3 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-bold flex items-center gap-2 card-hover-lift"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Open Import Dialog
                </button>
              </div>
            </div>
          )}

          {/* Backup/Restore Tab */}
          {activeTab === 'backup' && (
            <div>
              <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
                💾 Backup & Restore
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card-elevated p-6">
                  <h4 className="font-bold text-text mb-4">📤 Create Backup</h4>
                  <p className="text-muted text-sm mb-4">Save all your leads, notes, and documents to a backup file.</p>
                  <button
                    onClick={() => {
                      const { exportAllData } = require('../utils/backup');
                      exportAllData();
                    }}
                    className="w-full px-4 py-3 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold"
                  >
                    Download Full Backup
                  </button>
                </div>
                <div className="card-elevated p-6">
                  <h4 className="font-bold text-text mb-4">📥 Restore Backup</h4>
                  <p className="text-muted text-sm mb-4">Restore from a previously saved backup file.</p>
                  <input
                    type="file"
                    accept=".json"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        import('../utils/backup').then(({ importBackup, restoreBackup }) => {
                          importBackup(file).then((backup: any) => {
                            if (confirm(`Restore backup "${backup.name}" with ${backup.data.leads.length} leads?`)) {
                              restoreBackup(backup);
                              alert('Backup restored successfully!');
                              window.location.reload();
                            }
                          }).catch((err: Error) => alert('Failed to import backup: ' + err.message));
                        });
                      }
                    }}
                    className="w-full px-4 py-3 border-2 border-border rounded-lg"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Automation Tab */}
          {activeTab === 'automation' && (
            <div>
              <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
                ⚙️ Automation Rules
              </h3>
              <div className="card-elevated p-6">
                <h4 className="font-bold text-text mb-4">Follow-up Automation</h4>
                <div className="space-y-4">
                  <div className="p-4 bg-surface rounded-lg border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-semibold text-text">🔔 New Lead - Auto Remind in 24hrs</h5>
                      <span className="px-2 py-1 bg-success-bg text-success text-xs rounded font-medium">✅ Active</span>
                    </div>
                    <p className="text-sm text-muted">Automatically creates a reminder to follow up with new leads within 24 hours.</p>
                  </div>
                  <div className="p-4 bg-surface rounded-lg border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-semibold text-text">📋 Proposal Sent - Remind in 3 days</h5>
                      <span className="px-2 py-1 bg-success-bg text-success text-xs rounded font-medium">✅ Active</span>
                    </div>
                    <p className="text-sm text-muted">Creates a follow-up reminder 3 days after proposal is sent.</p>
                  </div>
                  <div className="p-4 bg-surface rounded-lg border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-semibold text-text">⚠️ Stale Lead - Notify Admin</h5>
                      <span className="px-2 py-1 bg-warning-bg text-warning text-xs rounded font-medium">⏸️ Disabled</span>
                    </div>
                    <p className="text-sm text-muted">Notifies admin when a lead hasn't been contacted in 3+ days.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Activity Logs Tab */}
          {activeTab === 'logs' && (
            <div>
              <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
                📰 System Activity Logs
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full table-base">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>User</th>
                      <th>Action</th>
                      <th>Lead</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.slice(0, 100).map((log) => (
                      <tr key={log.id}>
                        <td className="text-muted text-sm font-mono">{formatTimestamp(log.timestamp)}</td>
                        <td className="font-medium">{log.userName}</td>
                        <td>
                          <span className={`px-2 py-1 rounded text-xs font-mono ${getActionColor(log.action)} bg-surface`}>
                            {log.action}
                          </span>
                        </td>
                        <td>{log.leadName || '—'}</td>
                        <td className="text-muted text-sm">
                          {log.changes ? JSON.stringify(log.changes).slice(0, 50) + '...' : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-text flex items-center gap-2">
                  🔒 Security Dashboard
                </h3>
                <button
                  onClick={() => setShowSecurityDashboard(true)}
                  className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold"
                >
                  View Security Audit
                </button>
              </div>
              <div className="card-elevated p-6">
                <p className="text-muted mb-4">Monitor security events and run security audits</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-surface rounded-lg border border-border">
                    <p className="text-sm text-muted mb-1">Security Events</p>
                    <p className="text-2xl font-bold text-text">
                      {JSON.parse(localStorage.getItem('chnleads_security_events') || '[]').length}
                    </p>
                  </div>
                  <div className="p-4 bg-surface rounded-lg border border-border">
                    <p className="text-sm text-muted mb-1">Active Sessions</p>
                    <p className="text-2xl font-bold text-text">1</p>
                  </div>
                  <div className="p-4 bg-surface rounded-lg border border-border">
                    <p className="text-sm text-muted mb-1">Last Audit</p>
                    <p className="text-2xl font-bold text-text">Just now</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Custom Fields Tab */}
          {activeTab === 'fields' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-text flex items-center gap-2">
                  ⚙️ Custom Fields
                </h3>
                <button
                  onClick={() => setShowCustomFields(true)}
                  className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold"
                >
                  Manage Fields
                </button>
              </div>
              <div className="card-elevated p-6">
                <p className="text-muted mb-4">Add custom fields to leads for sector-specific data</p>
                <div className="p-4 bg-surface rounded-lg border border-border">
                  <p className="text-sm text-muted">
                    Custom fields allow you to add additional data fields to leads.
                    Fields can be specific to certain sectors or apply to all leads.
                  </p>
                  <div className="mt-4 flex gap-2">
                    <span className="px-3 py-1 bg-surface-elevated border border-border rounded-full text-xs text-muted">
                      {customFields.length} custom fields configured
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Security Dashboard Modal */}
      {showSecurityDashboard && (
        <SecurityDashboard onClose={() => setShowSecurityDashboard(false)} />
      )}

      {/* Custom Fields Manager Modal */}
      {showCustomFields && (
        <CustomFieldsManager
          fields={customFields}
          onSave={setCustomFields}
          onClose={() => setShowCustomFields(false)}
        />
      )}
    </div>
  );
}
