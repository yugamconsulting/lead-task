import { useState } from 'react';
import { 
  getCurrentPlan, 
  getSubscription,
  getUsage,
  getLicense,
  getLicenseStatus,
  getDaysUntilLicenseExpiry,
  getDaysRemainingInPeriod,
  canUpgradePlan,
} from '../../utils/saas';

interface SubscriptionPlan {
  id: string;
  name: string;
  displayName: string;
  price: { monthly: number; quarterly: number; annual: number };
  features: string[];
  limits: any;
  popular?: boolean;
}

const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'starter',
    name: 'starter',
    displayName: 'Starter',
    price: { monthly: 999, quarterly: 2697, annual: 9990 },
    features: ['Up to 3 users', 'Up to 1,000 leads', '5 GB storage', 'Email support'],
    limits: {
      maxUsers: 3,
      maxLeads: 1000,
      maxStorageGB: 5,
      maxExportsPerMonth: 10,
      apiCallsPerMonth: 1000,
      supportLevel: 'email',
      customBranding: false,
      sso: false,
      auditLogs: false,
      advancedAnalytics: false,
    },
  },
  {
    id: 'professional',
    name: 'professional',
    displayName: 'Professional',
    price: { monthly: 2499, quarterly: 6747, annual: 24990 },
    features: ['Up to 10 users', 'Up to 10,000 leads', '50 GB storage', 'Priority support'],
    limits: {
      maxUsers: 10,
      maxLeads: 10000,
      maxStorageGB: 50,
      maxExportsPerMonth: 100,
      apiCallsPerMonth: 10000,
      supportLevel: 'priority',
      customBranding: false,
      sso: false,
      auditLogs: true,
      advancedAnalytics: true,
    },
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'enterprise',
    displayName: 'Enterprise',
    price: { monthly: 7999, quarterly: 21597, annual: 79990 },
    features: ['Unlimited users', 'Unlimited leads', '500 GB storage', 'Dedicated support'],
    limits: {
      maxUsers: -1,
      maxLeads: -1,
      maxStorageGB: 500,
      maxExportsPerMonth: -1,
      apiCallsPerMonth: 100000,
      supportLevel: 'dedicated',
      customBranding: true,
      sso: true,
      auditLogs: true,
      advancedAnalytics: true,
    },
  },
];

export default function BillingSettings() {
  const [activeTab, setActiveTab] = useState<'subscription' | 'usage' | 'license'>('subscription');
  const currentPlan = getCurrentPlan();
  const subscription = getSubscription();
  const usage = getUsage();
  const license = getLicense();
  const licenseStatus = getLicenseStatus();
  const daysUntilExpiry = getDaysUntilLicenseExpiry();
  const daysRemaining = getDaysRemainingInPeriod();

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text">Billing & License</h1>
        <p className="text-muted mt-1">Manage your subscription, usage, and license</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-border">
        <button
          onClick={() => setActiveTab('subscription')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'subscription'
              ? 'text-brand border-b-2 border-brand'
              : 'text-muted hover:text-text'
          }`}
        >
          Subscription
        </button>
        <button
          onClick={() => setActiveTab('usage')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'usage'
              ? 'text-brand border-b-2 border-brand'
              : 'text-muted hover:text-text'
          }`}
        >
          Usage
        </button>
        <button
          onClick={() => setActiveTab('license')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'license'
              ? 'text-brand border-b-2 border-brand'
              : 'text-muted hover:text-text'
          }`}
        >
          License
        </button>
      </div>

      {/* Subscription Tab */}
      {activeTab === 'subscription' && (
        <div className="space-y-6">
          {/* Current Plan */}
          <div className="card-elevated p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text">Current Plan</h2>
              {canUpgradePlan() && (
                <button className="btn-primary">
                  Upgrade Plan
                </button>
              )}
            </div>

            {currentPlan ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="section-label mb-2">Plan Name</p>
                  <p className="text-xl font-bold text-text capitalize">{currentPlan.displayName}</p>
                </div>
                <div>
                  <p className="section-label mb-2">Billing Cycle</p>
                  <p className="text-xl font-bold text-text capitalize">
                    {subscription?.status === 'trial' ? 'Trial' : 'Monthly'}
                  </p>
                </div>
                <div>
                  <p className="section-label mb-2">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    subscription?.status === 'trial' ? 'bg-success-bg text-success' :
                    subscription?.status === 'active' ? 'bg-brand-subtle text-brand-dark' :
                    'bg-danger-bg text-danger'
                  }`}>
                    {subscription?.status || 'None'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted mb-4">No active subscription</p>
                <button className="btn-primary">
                  Start Free Trial
                </button>
              </div>
            )}

            {subscription && (
              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-sm text-muted">
                  {subscription.status === 'trial' 
                    ? `Trial ends in ${getDaysRemainingInPeriod()} days`
                    : `Renews in ${daysRemaining} days`
                  }
                </p>
              </div>
            )}
          </div>

          {/* Available Plans */}
          <div>
            <h2 className="text-lg font-semibold text-text mb-4">Available Plans</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SUBSCRIPTION_PLANS.map((plan) => (
                <div key={plan.id} className={`card-elevated p-6 ${plan.popular ? 'border-2 border-brand' : ''}`}>
                  {plan.popular && (
                    <div className="mb-4">
                      <span className="px-3 py-1 bg-brand text-white text-xs font-bold rounded-full">
                        MOST POPULAR
                      </span>
                    </div>
                  )}
                  <h3 className="text-xl font-bold text-text capitalize mb-2">{plan.displayName}</h3>
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-text">₹{plan.price.monthly}</span>
                    <span className="text-muted">/month</span>
                  </div>
                  <ul className="space-y-2 mb-6">
                    {plan.features.slice(0, 5).map((feature: string, i: number) => (
                      <li key={i} className="text-sm text-text flex items-center gap-2">
                        <span className="text-success">✓</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <button 
                    className={`w-full btn-${currentPlan?.id === plan.id ? 'secondary' : 'primary'}`}
                    disabled={currentPlan?.id === plan.id}
                  >
                    {currentPlan?.id === plan.id ? 'Current Plan' : 'Choose Plan'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Usage Tab */}
      {activeTab === 'usage' && (
        <div className="space-y-6">
          <div className="card-elevated p-6">
            <h2 className="text-lg font-semibold text-text mb-6">Current Usage</h2>
            
            <div className="space-y-6">
              {/* Users */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-text">Users</span>
                  <span className="text-sm text-muted">
                    {usage?.currentUsers || 0} / {usage ? 'Unlimited' : '—'}
                  </span>
                </div>
                <div className="h-2 bg-border-light rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand transition-all duration-500"
                    style={{ width: `${Math.min(((usage?.currentUsers || 0) / (usage ? 10 : 1)) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* Leads */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-text">Leads</span>
                  <span className="text-sm text-muted">
                    {usage?.currentLeads || 0} / {usage ? 'Unlimited' : '—'}
                  </span>
                </div>
                <div className="h-2 bg-border-light rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand transition-all duration-500"
                    style={{ width: `${Math.min(((usage?.currentLeads || 0) / 1000) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* Storage */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-text">Storage</span>
                  <span className="text-sm text-muted">
                    {usage?.storageUsedGB || 0} GB / {usage ? 'Unlimited' : '—'}
                  </span>
                </div>
                <div className="h-2 bg-border-light rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand transition-all duration-500"
                    style={{ width: `${Math.min(((usage?.storageUsedGB || 0) / 5) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* Exports */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-text">Exports This Month</span>
                  <span className="text-sm text-muted">
                    {usage?.exportsThisMonth || 0} / {usage ? 'Unlimited' : '—'}
                  </span>
                </div>
                <div className="h-2 bg-border-light rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-brand transition-all duration-500"
                    style={{ width: `${Math.min(((usage?.exportsThisMonth || 0) / 10) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* License Tab */}
      {activeTab === 'license' && (
        <div className="space-y-6">
          <div className="card-elevated p-6">
            <h2 className="text-lg font-semibold text-text mb-6">License Information</h2>
            
            {license ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="section-label mb-2">License Key</p>
                    <p className="font-mono text-text">{license.key}</p>
                  </div>
                  <div>
                    <p className="section-label mb-2">Status</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      licenseStatus === 'valid' ? 'bg-success-bg text-success' :
                      licenseStatus === 'expiring_soon' ? 'bg-warning-bg text-warning' :
                      'bg-danger-bg text-danger'
                    }`}>
                      {licenseStatus === 'valid' ? 'Active' :
                       licenseStatus === 'expiring_soon' ? 'Expiring Soon' :
                       licenseStatus}
                    </span>
                  </div>
                  <div>
                    <p className="section-label mb-2">Plan</p>
                    <p className="text-text capitalize">{license.planId}</p>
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
                </div>

                {licenseStatus === 'expiring_soon' && (
                  <div className="p-4 bg-warning-bg border border-warning rounded-lg">
                    <p className="text-warning">
                      ⚠️ Your license expires in {daysUntilExpiry} days. Renew now to avoid interruption.
                    </p>
                    <button className="btn-primary mt-4">
                      Renew License
                    </button>
                  </div>
                )}

                <div className="pt-6 border-t border-border">
                  <h3 className="text-sm font-semibold text-text mb-3">License Features</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {license.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <span className="text-success">✓</span>
                        <span className="text-sm text-text">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted mb-4">No license found</p>
                <button className="btn-primary">
                  Activate License
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
