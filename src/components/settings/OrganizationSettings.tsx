import { useState, useEffect } from 'react';
import { 
  getCurrentOrganization, 
  updateOrganization, 
  deleteOrganization,
  getOrganizationLicense,
  generateLicenseKey,
  activateOrganizationLicense,
  isLicenseExpired,
  getDaysUntilExpiry
} from '../../utils/organization';

export default function OrganizationSettings() {
  const [organization, setOrganization] = useState<any>(null);
  const [license, setLicense] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', slug: '' });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'general' | 'license' | 'help'>('general');
  const [selectedPlan, setSelectedPlan] = useState('free');

  useEffect(() => {
    const org = getCurrentOrganization();
    if (org) {
      setOrganization(org);
      setFormData({ name: org.name, slug: org.slug });
    }
  
  // Load license
  const orgLicense = getOrganizationLicense();
  setLicense(orgLicense);
}, []);

const handleSave = () => {
    if (!organization) return;
    
    const updated = updateOrganization(organization.id, {
      name: formData.name,
      slug: formData.slug,
    });
    
    if (updated) {
      setOrganization(updated);
      setIsEditing(false);
      setMessage({ type: 'success', text: 'Organization updated successfully!' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleDelete = () => {
    if (!organization) return;
    
    const success = deleteOrganization(organization.id);
    if (success) {
      setMessage({ type: 'success', text: 'Organization deleted!' });
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    }
  };

  const handleActivateLicense = () => {
    const licenseKey = generateLicenseKey();
    const newLicense = activateOrganizationLicense(selectedPlan as any, licenseKey);
    setLicense(newLicense);
    setMessage({ type: 'success', text: 'License activated successfully!' });
    setTimeout(() => setMessage(null), 3000);
  };

  const daysUntilExpiry = license ? getDaysUntilExpiry() : 0;
  const expired = license ? isLicenseExpired() : false;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text">Organization Settings</h1>
        <p className="text-muted mt-1">Manage your organization, license, and billing</p>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.type === 'success' ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'
        }`}>
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-border">
        <button
          onClick={() => setActiveTab('general')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'general'
              ? 'text-brand border-b-2 border-brand'
              : 'text-muted hover:text-text'
          }`}
        >
          🏢 General
        </button>
        <button
          onClick={() => setActiveTab('license')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'license'
              ? 'text-brand border-b-2 border-brand'
              : 'text-muted hover:text-text'
          }`}
        >
          💳 License & Expiry
        </button>
        <button
          onClick={() => setActiveTab('help')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'help'
              ? 'text-brand border-b-2 border-brand'
              : 'text-muted hover:text-text'
          }`}
        >
          📖 Help & Docs
        </button>
      </div>

      {/* General Tab */}
      {activeTab === 'general' && (
        <div className="space-y-6">
          {/* Organization Details */}
          <div className="card-elevated p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text">Organization Details</h2>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="btn-secondary text-sm"
                >
                  Edit
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="section-label block mb-2">Organization Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field w-full"
                  />
                ) : (
                  <p className="text-text">{organization?.name}</p>
                )}
              </div>

              <div>
                <label className="section-label block mb-2">Organization Slug</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-') })}
                    className="input-field w-full"
                    placeholder="my-organization"
                  />
                ) : (
                  <p className="text-text font-mono">{organization?.slug}</p>
                )}
              </div>

              <div>
                <label className="section-label block mb-2">Created</label>
                <p className="text-text">
                  {organization?.createdAt ? new Date(organization.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  }) : '—'}
                </p>
              </div>
            </div>

            {isEditing && (
              <div className="flex gap-3 mt-6 pt-6 border-t border-border">
                <button onClick={handleSave} className="btn-primary">
                  Save Changes
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    if (organization) {
                      setFormData({ name: organization.name, slug: organization.slug });
                    }
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Danger Zone */}
          <div className="card-elevated p-6 border-l-4 border-l-danger">
            <h2 className="text-lg font-semibold text-danger mb-4">Danger Zone</h2>
            <p className="text-muted text-sm mb-4">
              Once you delete your organization, there is no going back. Please be certain.
            </p>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2 border border-danger text-danger rounded-lg hover:bg-danger-bg transition-colors"
            >
              Delete Organization
            </button>
          </div>

          {/* Delete Confirmation Modal */}
          {showDeleteConfirm && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-surface-elevated border border-border max-w-md w-full rounded-lg p-6">
                <h3 className="text-lg font-bold text-text mb-4">Delete Organization?</h3>
                <p className="text-muted mb-6">
                  This will permanently delete "{organization?.name}" and all associated data. This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex-1 px-4 py-2 bg-danger text-white rounded-lg hover:bg-danger/80"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* License Tab */}
      {activeTab === 'license' && (
        <div className="space-y-6">
          {/* Current License */}
          <div className="card-elevated p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text">Current License</h2>
            </div>

            {license ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="section-label mb-2">License Key</p>
                    <p className="font-mono text-text">{license.licenseKey}</p>
                  </div>
                  <div>
                    <p className="section-label mb-2">Status</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      expired ? 'bg-danger-bg text-danger' :
                      daysUntilExpiry <= 7 ? 'bg-warning-bg text-warning' :
                      'bg-success-bg text-success'
                    }`}>
                      {expired ? 'Expired' : daysUntilExpiry <= 7 ? 'Expiring Soon' : 'Active'}
                    </span>
                  </div>
                  <div>
                    <p className="section-label mb-2">Plan</p>
                    <p className="text-text capitalize">{license.planName}</p>
                  </div>
                  <div>
                    <p className="section-label mb-2">Expires</p>
                    <p className="text-text">
                      {new Date(license.expiresAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="section-label mb-2">Days Remaining</p>
                    <p className={`text-xl font-bold ${
                      daysUntilExpiry <= 7 ? 'text-warning' : 'text-success'
                    }`}>
                      {daysUntilExpiry} days
                    </p>
                  </div>
                  <div>
                    <p className="section-label mb-2">Limits</p>
                    <p className="text-text">
                      {license.maxUsers > 0 ? `${license.maxUsers} users` : 'Unlimited users'} • 
                      {license.maxLeads > 0 ? ` ${license.maxLeads} leads` : ' Unlimited leads'} • 
                      {license.maxStorageGB} GB storage
                    </p>
                  </div>
                </div>

                {(expired || daysUntilExpiry <= 7) && (
                  <div className="p-4 bg-warning-bg border border-warning rounded-lg">
                    <p className="text-warning font-medium">
                      ⚠️ {expired ? 'Your license has expired!' : `Your license expires in ${daysUntilExpiry} days!`}
                    </p>
                    <button className="btn-primary mt-4" onClick={handleActivateLicense}>
                      Renew License
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted mb-4">No active license</p>
                <p className="text-sm text-muted mb-6">Activate a license to unlock more features</p>
              </div>
            )}
          </div>

          {/* Activate License */}
          <div className="card-elevated p-6">
            <h2 className="text-lg font-semibold text-text mb-6">Activate License</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Free Plan */}
              <div className="card-elevated p-6">
                <h3 className="text-lg font-bold text-text mb-2">Free</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-text">₹0</span>
                  <span className="text-muted">/year</span>
                </div>
                <ul className="space-y-2 mb-6">
                  <li className="text-sm text-text flex items-center gap-2">
                    <span className="text-success">✓</span>
                    Up to 3 users
                  </li>
                  <li className="text-sm text-text flex items-center gap-2">
                    <span className="text-success">✓</span>
                    Up to 100 leads
                  </li>
                  <li className="text-sm text-text flex items-center gap-2">
                    <span className="text-success">✓</span>
                    1 GB storage
                  </li>
                  <li className="text-sm text-text flex items-center gap-2">
                    <span className="text-success">✓</span>
                    Email support
                  </li>
                </ul>
                <button 
                  className="w-full btn-secondary"
                  onClick={() => setSelectedPlan('free')}
                  disabled={license?.planName === 'free'}
                >
                  {license?.planName === 'free' ? 'Current Plan' : 'Choose Plan'}
                </button>
              </div>

              {/* Starter Plan */}
              <div className="card-elevated p-6 border-2 border-brand">
                <div className="mb-4">
                  <span className="px-3 py-1 bg-brand text-white text-xs font-bold rounded-full">
                    MOST POPULAR
                  </span>
                </div>
                <h3 className="text-lg font-bold text-text mb-2">Starter</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-text">₹999</span>
                  <span className="text-muted">/month</span>
                </div>
                <ul className="space-y-2 mb-6">
                  <li className="text-sm text-text flex items-center gap-2">
                    <span className="text-success">✓</span>
                    Up to 10 users
                  </li>
                  <li className="text-sm text-text flex items-center gap-2">
                    <span className="text-success">✓</span>
                    Up to 1,000 leads
                  </li>
                  <li className="text-sm text-text flex items-center gap-2">
                    <span className="text-success">✓</span>
                    10 GB storage
                  </li>
                  <li className="text-sm text-text flex items-center gap-2">
                    <span className="text-success">✓</span>
                    Priority support
                  </li>
                </ul>
                <button 
                  className="w-full btn-primary"
                  onClick={() => setSelectedPlan('starter')}
                  disabled={license?.planName === 'starter'}
                >
                  {license?.planName === 'starter' ? 'Current Plan' : 'Choose Plan'}
                </button>
              </div>

              {/* Professional Plan */}
              <div className="card-elevated p-6">
                <h3 className="text-lg font-bold text-text mb-2">Professional</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-text">₹2,499</span>
                  <span className="text-muted">/month</span>
                </div>
                <ul className="space-y-2 mb-6">
                  <li className="text-sm text-text flex items-center gap-2">
                    <span className="text-success">✓</span>
                    Up to 50 users
                  </li>
                  <li className="text-sm text-text flex items-center gap-2">
                    <span className="text-success">✓</span>
                    Up to 10,000 leads
                  </li>
                  <li className="text-sm text-text flex items-center gap-2">
                    <span className="text-success">✓</span>
                    100 GB storage
                  </li>
                  <li className="text-sm text-text flex items-center gap-2">
                    <span className="text-success">✓</span>
                    API access
                  </li>
                </ul>
                <button 
                  className="w-full btn-secondary"
                  onClick={() => setSelectedPlan('professional')}
                  disabled={license?.planName === 'professional'}
                >
                  {license?.planName === 'professional' ? 'Current Plan' : 'Choose Plan'}
                </button>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <button 
                className="btn-primary"
                onClick={handleActivateLicense}
              >
                Activate {selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1)} License
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Help & Docs Tab */}
      {activeTab === 'help' && (
        <div className="space-y-6">
          <div className="card-elevated p-6">
            <h2 className="text-lg font-semibold text-text mb-6">📖 User Manual & Documentation</h2>
            
            <div className="space-y-6">
              {/* Organization Setup */}
              <div className="p-4 bg-surface rounded-lg border border-border">
                <h3 className="font-semibold text-text mb-3 flex items-center gap-2">
                  <span>🏢</span> Organization Setup
                </h3>
                <div className="space-y-2 text-sm text-muted">
                  <p><strong className="text-text">Step 1:</strong> Go to Settings → Organization → General tab</p>
                  <p><strong className="text-text">Step 2:</strong> Enter your organization name (required)</p>
                  <p><strong className="text-text">Step 3:</strong> Enter organization slug (optional, auto-generated)</p>
                  <p><strong className="text-text">Step 4:</strong> Click "Create Organization"</p>
                  <div className="p-3 bg-brand-subtle border border-brand rounded mt-3">
                    <p className="text-brand-dark text-xs">
                      💡 <strong>Tip:</strong> The organization slug is used in URLs and should be lowercase with hyphens (e.g., "my-company")
                    </p>
                  </div>
                </div>
              </div>

              {/* License Management */}
              <div className="p-4 bg-surface rounded-lg border border-border">
                <h3 className="font-semibold text-text mb-3 flex items-center gap-2">
                  <span>💳</span> License & Plans
                </h3>
                <div className="space-y-2 text-sm text-muted">
                  <p><strong className="text-text">Free Plan:</strong> Up to 3 users, 100 leads, 1 GB storage</p>
                  <p><strong className="text-text">Starter Plan:</strong> ₹999/month - Up to 10 users, 1,000 leads, 10 GB storage</p>
                  <p><strong className="text-text">Professional Plan:</strong> ₹2,499/month - Up to 50 users, 10,000 leads, 100 GB storage</p>
                  <div className="p-3 bg-warning-bg border border-warning rounded mt-3">
                    <p className="text-warning text-xs">
                      ⚠️ <strong>Note:</strong> Free trial is limited to 100 leads. Upgrade to add more.
                    </p>
                  </div>
                </div>
              </div>

              {/* Team Management */}
              <div className="p-4 bg-surface rounded-lg border border-border">
                <h3 className="font-semibold text-text mb-3 flex items-center gap-2">
                  <span>👥</span> Team Management
                </h3>
                <div className="space-y-2 text-sm text-muted">
                  <p><strong className="text-text">Step 1:</strong> Go to Settings → Team</p>
                  <p><strong className="text-text">Step 2:</strong> Click "Invite Member"</p>
                  <p><strong className="text-text">Step 3:</strong> Enter user email and select role</p>
                  <p><strong className="text-text">Step 4:</strong> Click "Send Invitation"</p>
                  <div className="mt-3 p-3 bg-surface-elevated border border-border rounded">
                    <p className="text-text text-xs font-semibold mb-2">User Roles:</p>
                    <ul className="space-y-1 text-xs text-muted">
                      <li>• <strong>Owner:</strong> Full access to everything</li>
                      <li>• <strong>Admin:</strong> Manage users, billing, settings</li>
                      <li>• <strong>User:</strong> Manage leads, view analytics</li>
                      <li>• <strong>Viewer:</strong> View-only access</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* User Credentials */}
              <div className="p-4 bg-surface rounded-lg border border-border">
                <h3 className="font-semibold text-text mb-3 flex items-center gap-2">
                  <span>🔑</span> User Credentials
                </h3>
                <div className="space-y-2 text-sm text-muted">
                  <p><strong className="text-text">Creating User Credentials:</strong></p>
                  <ol className="space-y-1 text-xs text-muted list-decimal list-inside">
                    <li>Go to Settings → Team</li>
                    <li>Click "Invite Member"</li>
                    <li>Enter user's email address</li>
                    <li>Select role (Owner/Admin/User/Viewer)</li>
                    <li>Click "Send Invitation"</li>
                    <li>User receives email with login credentials</li>
                  </ol>
                  <div className="p-3 bg-brand-subtle border border-brand rounded mt-3">
                    <p className="text-brand-dark text-xs">
                      💡 <strong>Tip:</strong> Users can change their password after first login from their profile settings.
                    </p>
                  </div>
                </div>
              </div>

              {/* FAQs */}
              <div className="p-4 bg-surface rounded-lg border border-border">
                <h3 className="font-semibold text-text mb-3 flex items-center gap-2">
                  <span>❓</span> Frequently Asked Questions
                </h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="font-medium text-text">Q: How do I upgrade my plan?</p>
                    <p className="text-muted text-xs mt-1">A: Go to Settings → Organization → License & Expiry tab, select a plan, and click "Activate License".</p>
                  </div>
                  <div>
                    <p className="font-medium text-text">Q: What happens when I reach the lead limit?</p>
                    <p className="text-muted text-xs mt-1">A: You'll receive a warning notification. You can upgrade your plan to add more leads.</p>
                  </div>
                  <div>
                    <p className="font-medium text-text">Q: Can I change my organization name?</p>
                    <p className="text-muted text-xs mt-1">A: Yes, go to Settings → Organization → General tab and click "Edit".</p>
                  </div>
                  <div>
                    <p className="font-medium text-text">Q: How do I remove a team member?</p>
                    <p className="text-muted text-xs mt-1">A: Go to Settings → Team, find the member, and click "Remove".</p>
                  </div>
                </div>
              </div>

              {/* Support */}
              <div className="p-4 bg-brand-subtle border border-brand rounded-lg">
                <h3 className="font-semibold text-brand-dark mb-3 flex items-center gap-2">
                  <span>💬</span> Need Help?
                </h3>
                <p className="text-sm text-brand-dark">
                  Contact support at <strong>support@yugampulse.com</strong> or check our documentation for more help.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
