import { useState, useEffect } from 'react';
import { 
  getCurrentOrganization,
  getUsersInOrganization,
  updateUser,
  deleteUser,
  createInvitation,
  getInvitationsForOrganization,
  cancelInvitation,
} from '../../utils/organization';
import { getCurrentUser } from '../../utils/auth';
import type { User, Invitation } from '../../types/saas';

const ROLES = [
  { value: 'owner', label: 'Owner', description: 'Full access to everything' },
  { value: 'admin', label: 'Admin', description: 'Manage users and settings' },
  { value: 'user', label: 'User', description: 'Manage leads and view analytics' },
  { value: 'viewer', label: 'Viewer', description: 'View-only access' },
];

export default function TeamManagement() {
  const [members, setMembers] = useState<User[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'user' as User['role'] });
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const currentUser = getCurrentUser();
  const currentOrg = getCurrentOrganization();

  useEffect(() => {
    if (currentOrg) {
      setMembers(getUsersInOrganization(currentOrg.id));
      setInvitations(getInvitationsForOrganization(currentOrg.id));
    }
  }, [currentOrg]);

  const handleInvite = () => {
    if (!currentOrg || !currentUser) return;

    const invitation = createInvitation(
      currentOrg.id,
      inviteForm.email,
      inviteForm.role,
      currentUser.id
    );

    if (invitation) {
      setInvitations([...invitations, invitation]);
      setShowInviteModal(false);
      setInviteForm({ email: '', role: 'user' });
      setMessage({ type: 'success', text: 'Invitation sent successfully!' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleCancelInvitation = (invitationId: string) => {
    cancelInvitation(invitationId);
    setInvitations(invitations.filter(i => i.id !== invitationId));
    setMessage({ type: 'success', text: 'Invitation cancelled' });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleRemoveMember = (userId: string) => {
    if (confirm('Remove this team member?')) {
      deleteUser(userId);
      setMembers(members.filter(m => m.id !== userId));
      setMessage({ type: 'success', text: 'Member removed' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleRoleChange = (userId: string, newRole: 'owner' | 'admin' | 'user' | 'viewer') => {
    updateUser(userId, { role: newRole });
    setMembers(members.map(m => m.id === userId ? { ...m, role: newRole } : m));
    setMessage({ type: 'success', text: 'Role updated' });
    setTimeout(() => setMessage(null), 3000);
  };

  const canManageTeam = currentUser && ['owner', 'admin', 'intern'].includes(currentUser.role);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-text">Team Management</h1>
            <p className="text-muted mt-1">Manage your team members and invitations</p>
          </div>
          {canManageTeam && (
            <button
              onClick={() => setShowInviteModal(true)}
              className="btn-primary"
            >
              Invite Member
            </button>
          )}
        </div>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.type === 'success' ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'
        }`}>
          {message.text}
        </div>
      )}

      {/* Pending Invitations */}
      {invitations.length > 0 && (
        <div className="card-elevated p-6 mb-6">
          <h2 className="text-lg font-semibold text-text mb-4">Pending Invitations</h2>
          <div className="space-y-3">
            {invitations.map((invitation) => (
              <div key={invitation.id} className="flex items-center justify-between p-4 bg-surface rounded-lg border border-border">
                <div>
                  <p className="font-medium text-text">{invitation.email}</p>
                  <p className="text-sm text-muted">
                    Invited as {ROLES.find(r => r.value === invitation.role)?.label} • 
                    Expires {new Date(invitation.expiresAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
                {canManageTeam && (
                  <button
                    onClick={() => handleCancelInvitation(invitation.id)}
                    className="text-danger hover:text-danger/80 text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Team Members */}
      <div className="card-elevated p-6">
        <h2 className="text-lg font-semibold text-text mb-4">Team Members</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 text-sm font-medium text-muted">Member</th>
                <th className="text-left py-3 text-sm font-medium text-muted">Role</th>
                <th className="text-left py-3 text-sm font-medium text-muted">Status</th>
                <th className="text-left py-3 text-sm font-medium text-muted">Joined</th>
                <th className="text-right py-3 text-sm font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-b border-border last:border-0">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-brand-subtle-2 to-brand-subtle rounded-full flex items-center justify-center">
                        <span className="text-brand-dark font-bold">
                          {member.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-text">{member.name}</p>
                        <p className="text-sm text-muted">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    {canManageTeam && member.role !== 'owner' ? (
                      <select
                        value={member.role}
                        onChange={(e) => handleRoleChange(member.id, e.target.value as User['role'])}
                        className="text-sm border border-border rounded px-2 py-1 bg-surface-elevated"
                      >
                        {ROLES.map((role) => (
                          <option key={role.value} value={role.value}>
                            {role.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-sm text-text capitalize">{member.role}</span>
                    )}
                  </td>
                  <td className="py-4">
                    <span className={`text-sm ${member.isActive ? 'text-success' : 'text-muted'}`}>
                      {member.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-muted">
                    {new Date(member.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="py-4 text-right">
                    {canManageTeam && member.role !== 'owner' && (
                      <button
                        onClick={() => handleRemoveMember(member.id)}
                        className="text-danger hover:text-danger/80 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-elevated border border-border max-w-md w-full rounded-lg p-6">
            <h3 className="text-lg font-bold text-text mb-4">Invite Team Member</h3>
            
            <div className="space-y-4">
              <div>
                <label className="section-label block mb-2">Email Address</label>
                <input
                  type="email"
                  value={inviteForm.email}
                  onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                  className="input-field w-full"
                  placeholder="colleague@company.com"
                />
              </div>

              <div>
                <label className="section-label block mb-2">Role</label>
                <select
                  value={inviteForm.role}
                  onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value as User['role'] })}
                  className="input-field w-full"
                >
                  {ROLES.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted mt-1">
                  {ROLES.find(r => r.value === inviteForm.role)?.description}
                </p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowInviteModal(false)}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleInvite}
                className="flex-1 btn-primary"
              >
                Send Invitation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
