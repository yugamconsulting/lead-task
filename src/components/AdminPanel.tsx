import { useState, useEffect } from 'react';
import { User, ActivityLog } from '../types';
import { getUsers, createUser, updateUser, deleteUser, getActivityLogs, validateUser, saveUsers } from '../utils/auth';
import BillingSettings from './settings/BillingSettings';

interface AdminPanelProps {
  onClose: () => void;
  currentUser?: User;
  onImport?: () => void;
}

export default function AdminPanel({ onClose, currentUser, onImport }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'subscription'>('users');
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
              onClick={() => setActiveTab('subscription')}
              className={`py-3 px-4 font-semibold transition-colors border-b-2 ${
                activeTab === 'subscription'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-text'
              }`}
            >
              💳 Subscription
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

          {/* Subscription Tab */}
          {activeTab === 'subscription' && (
            <div>
              <BillingSettings />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
