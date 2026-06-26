// SaaS Utilities - License, Subscription, and Usage Management

import { 
  Subscription, 
  SubscriptionPlan, 
  UsageStats, 
  LicenseKey,
  SUBSCRIPTION_PLANS 
} from '../types/saas';

const STORAGE_KEYS = {
  ORGANIZATION: 'yugam_organization',
  SUBSCRIPTION: 'yugam_subscription',
  USAGE: 'yugam_usage',
  LICENSE: 'yugam_license',
};

// ==================== ORGANIZATION MANAGEMENT ====================

export function getOrganization() {
  const org = localStorage.getItem(STORAGE_KEYS.ORGANIZATION);
  return org ? JSON.parse(org) : null;
}

export function saveOrganization(org: any) {
  localStorage.setItem(STORAGE_KEYS.ORGANIZATION, JSON.stringify(org));
}

export function clearOrganization() {
  localStorage.removeItem(STORAGE_KEYS.ORGANIZATION);
  localStorage.removeItem(STORAGE_KEYS.SUBSCRIPTION);
  localStorage.removeItem(STORAGE_KEYS.USAGE);
  localStorage.removeItem(STORAGE_KEYS.LICENSE);
}

// ==================== SUBSCRIPTION MANAGEMENT ====================

export function getSubscription(): Subscription | null {
  const sub = localStorage.getItem(STORAGE_KEYS.SUBSCRIPTION);
  return sub ? JSON.parse(sub) : null;
}

export function saveSubscription(subscription: Subscription) {
  localStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(subscription));
}

export function getCurrentPlan(): SubscriptionPlan | null {
  const subscription = getSubscription();
  if (!subscription) return null;
  return SUBSCRIPTION_PLANS.find(p => p.id === subscription.planId) || null;
}

export function isSubscriptionActive(): boolean {
  const subscription = getSubscription();
  if (!subscription) return false;
  
  const now = new Date();
  const endDate = new Date(subscription.currentPeriodEnd);
  
  return subscription.status === 'active' && now <= endDate;
}

export function isTrialActive(): boolean {
  const subscription = getSubscription();
  if (!subscription?.trialEndsAt) return false;
  
  const now = new Date();
  const trialEnd = new Date(subscription.trialEndsAt);
  
  return subscription.status === 'trial' && now <= trialEnd;
}

export function getDaysRemainingInTrial(): number {
  const subscription = getSubscription();
  if (!subscription?.trialEndsAt) return 0;
  
  const now = new Date();
  const trialEnd = new Date(subscription.trialEndsAt);
  const diff = trialEnd.getTime() - now.getTime();
  
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function getDaysRemainingInPeriod(): number {
  const subscription = getSubscription();
  if (!subscription) return 0;
  
  const now = new Date();
  const periodEnd = new Date(subscription.currentPeriodEnd);
  const diff = periodEnd.getTime() - now.getTime();
  
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

// ==================== USAGE TRACKING ====================

export function getUsage(): UsageStats | null {
  const usage = localStorage.getItem(STORAGE_KEYS.USAGE);
  return usage ? JSON.parse(usage) : null;
}

export function saveUsage(usage: UsageStats) {
  localStorage.setItem(STORAGE_KEYS.USAGE, JSON.stringify(usage));
}

export function updateUsage(updates: Partial<UsageStats>) {
  const current = getUsage();
  const updated: UsageStats = {
    organizationId: current?.organizationId || '',
    currentUsers: updates.currentUsers ?? current?.currentUsers ?? 0,
    currentLeads: updates.currentLeads ?? current?.currentLeads ?? 0,
    storageUsedGB: updates.storageUsedGB ?? current?.storageUsedGB ?? 0,
    exportsThisMonth: updates.exportsThisMonth ?? current?.exportsThisMonth ?? 0,
    apiCallsThisMonth: updates.apiCallsThisMonth ?? current?.apiCallsThisMonth ?? 0,
    periodStart: current?.periodStart || new Date().toISOString(),
    periodEnd: current?.periodEnd || new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString(),
  };
  
  saveUsage(updated);
  return updated;
}

export function incrementUsage(metric: keyof UsageStats, amount: number = 1) {
  const current = getUsage();
  if (!current) return null;
  
  const updated = {
    ...current,
    [metric]: (current[metric] as number) + amount,
  };
  
  saveUsage(updated);
  return updated;
}

export function checkUsageLimit(metric: keyof UsageStats): {
  withinLimit: boolean;
  current: number;
  limit: number | null;
  percentage: number;
} {
  const usage = getUsage();
  const plan = getCurrentPlan();
  
  if (!usage || !plan) {
    return { withinLimit: true, current: 0, limit: null, percentage: 0 };
  }
  
  const limits = plan.limits;
  let limit: number | null = null;
  let current = 0;
  
  switch (metric) {
    case 'currentUsers':
      limit = limits.maxUsers > 0 ? limits.maxUsers : null;
      current = usage.currentUsers;
      break;
    case 'currentLeads':
      limit = limits.maxLeads > 0 ? limits.maxLeads : null;
      current = usage.currentLeads;
      break;
    case 'storageUsedGB':
      limit = limits.maxStorageGB > 0 ? limits.maxStorageGB : null;
      current = usage.storageUsedGB;
      break;
    case 'exportsThisMonth':
      limit = limits.maxExportsPerMonth > 0 ? limits.maxExportsPerMonth : null;
      current = usage.exportsThisMonth;
      break;
    case 'apiCallsThisMonth':
      limit = limits.apiCallsPerMonth > 0 ? limits.apiCallsPerMonth : null;
      current = usage.apiCallsThisMonth;
      break;
  }
  
  const percentage = limit ? (current / limit) * 100 : 0;
  const withinLimit = limit === null || current <= limit;
  
  return { withinLimit, current, limit, percentage };
}

// ==================== LICENSE MANAGEMENT ====================

export function generateLicenseKey(): string {
  const segments = [];
  for (let i = 0; i < 4; i++) {
    const segment = Math.random().toString(36).substring(2, 6).toUpperCase();
    segments.push(segment);
  }
  return `YUGAM-${segments.join('-')}`;
}

export function getLicense(): LicenseKey | null {
  const license = localStorage.getItem(STORAGE_KEYS.LICENSE);
  return license ? JSON.parse(license) : null;
}

export function saveLicense(license: LicenseKey) {
  localStorage.setItem(STORAGE_KEYS.LICENSE, JSON.stringify(license));
}

export function isLicenseValid(): boolean {
  const license = getLicense();
  if (!license) return false;
  
  const now = new Date();
  const expiresAt = new Date(license.expiresAt);
  
  return license.status === 'active' && now <= expiresAt;
}

export function getLicenseStatus(): 'valid' | 'expiring_soon' | 'expired' | 'none' {
  const license = getLicense();
  if (!license) return 'none';
  
  const now = new Date();
  const expiresAt = new Date(license.expiresAt);
  const daysUntilExpiry = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  if (license.status !== 'active') return 'expired';
  if (daysUntilExpiry <= 0) return 'expired';
  if (daysUntilExpiry <= 7) return 'expiring_soon';
  
  return 'valid';
}

export function getDaysUntilLicenseExpiry(): number {
  const license = getLicense();
  if (!license) return 0;
  
  const now = new Date();
  const expiresAt = new Date(license.expiresAt);
  const diff = expiresAt.getTime() - now.getTime();
  
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

// ==================== FEATURE ACCESS ====================

export function hasAccessToFeature(feature: string): boolean {
  const plan = getCurrentPlan();
  if (!plan) return false;
  
  const planFeatures = plan.features;
  return planFeatures.includes(feature);
}

export function canUpgradePlan(): boolean {
  const currentPlan = getCurrentPlan();
  if (!currentPlan) return true;
  return currentPlan.name !== 'enterprise';
}

export function getUpgradeUrl(): string {
  return '/settings/billing';
}

// ==================== TRIAL MANAGEMENT ====================

export function startTrial(days: number = 14): Subscription {
  const now = new Date();
  const trialEnd = new Date(now);
  trialEnd.setDate(trialEnd.getDate() + days);
  
  const trialSubscription: Subscription = {
    id: `trial-${Date.now()}`,
    organizationId: '',
    planId: 'professional',
    planName: 'professional',
    status: 'trial',
    currentPeriodStart: now.toISOString(),
    currentPeriodEnd: trialEnd.toISOString(),
    trialEndsAt: trialEnd.toISOString(),
    cancelAtPeriodEnd: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
  
  saveSubscription(trialSubscription);
  return trialSubscription;
}

export function initializeApp(): {
  hasOrganization: boolean;
  hasActiveSubscription: boolean;
  hasValidLicense: boolean;
  isTrialActive: boolean;
  trialDaysRemaining: number;
} {
  const org = getOrganization();
  const subscription = getSubscription();
  getLicense(); // Check if license exists
  
  const hasActiveSubscription = isSubscriptionActive();
  const hasValidLicense = isLicenseValid();
  const isTrial = isTrialActive();
  const trialDays = getDaysRemainingInTrial();
  
  // If no organization, create a default one
  if (!org) {
    const defaultOrg = {
      id: `org-${Date.now()}`,
      name: 'My Organization',
      slug: 'my-org',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveOrganization(defaultOrg);
    
    // Start trial for new organizations
    if (!subscription) {
      startTrial(14);
    }
  }
  
  return {
    hasOrganization: !!org,
    hasActiveSubscription: hasActiveSubscription,
    hasValidLicense: hasValidLicense,
    isTrialActive: isTrial,
    trialDaysRemaining: trialDays,
  };
}

// ==================== PAYMENT SIMULATION ====================

export interface PaymentDetails {
  planId: string;
  billingCycle: 'monthly' | 'quarterly' | 'annual';
  amount: number;
}

export function simulatePayment(_details: PaymentDetails): Promise<{
  success: boolean;
  orderId?: string;
  error?: string;
}> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const success = Math.random() > 0.1;
      
      if (success) {
        resolve({
          success: true,
          orderId: `order_${Date.now()}`,
        });
      } else {
        resolve({
          success: false,
          error: 'Payment failed. Please try again.',
        });
      }
    }, 2000);
  });
}
