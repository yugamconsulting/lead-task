// SaaS Types for Multi-Tenant Architecture

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  createdAt: string;
  updatedAt: string;
  subscription?: Subscription;
  usage?: UsageStats;
}

export interface User {
  id: string;
  organizationId: string;
  email: string;
  name: string;
  role: 'owner' | 'admin' | 'user' | 'viewer';
  avatar?: string;
  createdAt: string;
  lastLoginAt?: string;
  isActive: boolean;
}

export interface TeamMember {
  user: User;
  role: User['role'];
  joinedAt: string;
  invitedBy?: string;
}

export interface Invitation {
  id: string;
  organizationId: string;
  email: string;
  role: User['role'];
  invitedBy: string;
  invitedAt: string;
  expiresAt: string;
  status: 'pending' | 'accepted' | 'expired' | 'cancelled';
  token: string;
}

export interface Subscription {
  id: string;
  organizationId: string;
  planId: string;
  planName: 'starter' | 'professional' | 'enterprise';
  status: 'active' | 'trial' | 'expired' | 'cancelled' | 'suspended';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  trialEndsAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: 'starter' | 'professional' | 'enterprise';
  displayName: string;
  price: {
    monthly: number;
    quarterly: number;
    annual: number;
  };
  features: string[];
  limits: PlanLimits;
  popular?: boolean;
}

export interface PlanLimits {
  maxUsers: number;
  maxLeads: number;
  maxStorageGB: number;
  maxExportsPerMonth: number;
  apiCallsPerMonth: number;
  supportLevel: 'email' | 'priority' | 'dedicated';
  customBranding: boolean;
  sso: boolean;
  auditLogs: boolean;
  advancedAnalytics: boolean;
}

export interface UsageStats {
  organizationId: string;
  currentUsers: number;
  currentLeads: number;
  storageUsedGB: number;
  exportsThisMonth: number;
  apiCallsThisMonth: number;
  periodStart: string;
  periodEnd: string;
}

export interface LicenseKey {
  key: string;
  organizationId: string;
  planId: string;
  status: 'active' | 'expired' | 'cancelled' | 'suspended';
  issuedAt: string;
  expiresAt: string;
  maxUsers: number;
  maxLeads: number;
  features: string[];
}

export interface PaymentIntent {
  id: string;
  organizationId: string;
  planId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  paymentMethod?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  organizationId: string;
  subscriptionId: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed';
  periodStart: string;
  periodEnd: string;
  invoiceUrl?: string;
  createdAt: string;
}

export interface FeatureFlag {
  feature: string;
  enabled: boolean;
  plans: string[];
}

// Feature Flags Configuration
export const FEATURE_FLAGS: FeatureFlag[] = [
  { feature: 'basic_dashboard', enabled: true, plans: ['starter', 'professional', 'enterprise'] },
  { feature: 'lead_management', enabled: true, plans: ['starter', 'professional', 'enterprise'] },
  { feature: 'mobile_app', enabled: true, plans: ['starter', 'professional', 'enterprise'] },
  { feature: 'email_support', enabled: true, plans: ['starter', 'professional', 'enterprise'] },
  { feature: 'advanced_analytics', enabled: true, plans: ['professional', 'enterprise'] },
  { feature: 'api_access', enabled: true, plans: ['professional', 'enterprise'] },
  { feature: 'integrations', enabled: true, plans: ['professional', 'enterprise'] },
  { feature: 'priority_support', enabled: true, plans: ['professional', 'enterprise'] },
  { feature: 'audit_logs', enabled: true, plans: ['professional', 'enterprise'] },
  { feature: 'custom_branding', enabled: true, plans: ['enterprise'] },
  { feature: 'sso', enabled: true, plans: ['enterprise'] },
  { feature: 'dedicated_support', enabled: true, plans: ['enterprise'] },
  { feature: 'custom_integrations', enabled: true, plans: ['enterprise'] },
  { feature: 'sla', enabled: true, plans: ['enterprise'] },
];

// Subscription Plans Configuration
export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'starter',
    name: 'starter',
    displayName: 'Starter',
    price: {
      monthly: 999,
      quarterly: 2697, // 10% off
      annual: 9990, // 17% off
    },
    features: [
      'Up to 3 users',
      'Up to 1,000 leads',
      '5 GB storage',
      '10 exports/month',
      'Email support',
      'Basic dashboard',
      'Lead management',
      'Mobile app access',
    ],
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
    price: {
      monthly: 2499,
      quarterly: 6747, // 10% off
      annual: 24990, // 17% off
    },
    features: [
      'Up to 10 users',
      'Up to 10,000 leads',
      '50 GB storage',
      '100 exports/month',
      'Priority support',
      'Everything in Starter',
      'Advanced analytics',
      'API access',
      'Integrations',
      'Audit logs',
    ],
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
    price: {
      monthly: 7999,
      quarterly: 21597, // 10% off
      annual: 79990, // 17% off
    },
    features: [
      'Unlimited users',
      'Unlimited leads',
      '500 GB storage',
      'Unlimited exports',
      'Dedicated support',
      'Everything in Professional',
      'Custom branding',
      'SSO integration',
      'Custom integrations',
      'SLA guarantee',
    ],
    limits: {
      maxUsers: -1, // unlimited
      maxLeads: -1, // unlimited
      maxStorageGB: 500,
      maxExportsPerMonth: -1, // unlimited
      apiCallsPerMonth: 100000,
      supportLevel: 'dedicated',
      customBranding: true,
      sso: true,
      auditLogs: true,
      advancedAnalytics: true,
    },
  },
];

// Helper functions
export function getPlanById(planId: string): SubscriptionPlan | undefined {
  return SUBSCRIPTION_PLANS.find(p => p.id === planId);
}

export function hasFeature(planId: string, feature: string): boolean {
  const flag = FEATURE_FLAGS.find(f => f.feature === feature);
  if (!flag) return false;
  return flag.plans.includes(planId);
}

export function isWithinLimits(usage: UsageStats, plan: SubscriptionPlan): {
  valid: boolean;
  exceeded?: string;
} {
  if (plan.limits.maxUsers > 0 && usage.currentUsers > plan.limits.maxUsers) {
    return { valid: false, exceeded: 'users' };
  }
  if (plan.limits.maxLeads > 0 && usage.currentLeads > plan.limits.maxLeads) {
    return { valid: false, exceeded: 'leads' };
  }
  if (plan.limits.maxStorageGB > 0 && usage.storageUsedGB > plan.limits.maxStorageGB) {
    return { valid: false, exceeded: 'storage' };
  }
  if (plan.limits.maxExportsPerMonth > 0 && usage.exportsThisMonth > plan.limits.maxExportsPerMonth) {
    return { valid: false, exceeded: 'exports' };
  }
  return { valid: true };
}
