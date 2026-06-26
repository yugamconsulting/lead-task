// Organization & Team Management Utilities

import { Organization, User, Invitation } from '../types/saas';

const STORAGE_KEYS = {
  ORGANIZATIONS: 'yugam_organizations',
  CURRENT_ORG: 'yugam_current_org',
  USERS: 'yugam_users',
  INVITATIONS: 'yugam_invitations',
};

// ==================== ORGANIZATION MANAGEMENT ====================

export function getOrganizations(): Organization[] {
  const orgs = localStorage.getItem(STORAGE_KEYS.ORGANIZATIONS);
  return orgs ? JSON.parse(orgs) : [];
}

export function saveOrganizations(organizations: Organization[]) {
  localStorage.setItem(STORAGE_KEYS.ORGANIZATIONS, JSON.stringify(organizations));
}

export function getCurrentOrganization(): Organization | null {
  const current = localStorage.getItem(STORAGE_KEYS.CURRENT_ORG);
  return current ? JSON.parse(current) : null;
}

export function setCurrentOrganization(org: Organization) {
  localStorage.setItem(STORAGE_KEYS.CURRENT_ORG, JSON.stringify(org));
}

export function createOrganization(name: string): Organization {
  const organizations = getOrganizations();
  
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  
  const newOrg: Organization = {
    id: `org-${Date.now()}`,
    name,
    slug,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  organizations.push(newOrg);
  saveOrganizations(organizations);
  
  // Set as current organization
  setCurrentOrganization(newOrg);
  
  return newOrg;
}

export function updateOrganization(orgId: string, updates: Partial<Organization>) {
  const organizations = getOrganizations();
  const index = organizations.findIndex(o => o.id === orgId);
  
  if (index === -1) return null;
  
  organizations[index] = {
    ...organizations[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  saveOrganizations(organizations);
  
  // Update current organization if it's the one being updated
  const current = getCurrentOrganization();
  if (current?.id === orgId) {
    setCurrentOrganization(organizations[index]);
  }
  
  return organizations[index];
}

export function deleteOrganization(orgId: string): boolean {
  const organizations = getOrganizations();
  const filtered = organizations.filter(o => o.id !== orgId);
  
  if (filtered.length === organizations.length) return false;
  
  saveOrganizations(filtered);
  
  // Clear current organization if it was deleted
  const current = getCurrentOrganization();
  if (current?.id === orgId) {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_ORG);
    // Set first available org as current
    if (filtered.length > 0) {
      setCurrentOrganization(filtered[0]);
    }
  }
  
  return true;
}

// ==================== USER MANAGEMENT ====================

export function getUsersInOrganization(orgId: string): User[] {
  const allUsers = getUsers();
  return allUsers.filter(u => u.organizationId === orgId);
}

export function getUsers(): User[] {
  const users = localStorage.getItem(STORAGE_KEYS.USERS);
  return users ? JSON.parse(users) : [];
}

export function saveUsers(users: User[]) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

export function createUser(user: Omit<User, 'id' | 'createdAt'>): User {
  const users = getUsers();
  
  const newUser: User = {
    ...user,
    id: `user-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  
  users.push(newUser);
  saveUsers(users);
  
  return newUser;
}

export function updateUser(userId: string, updates: Partial<User>): User | null {
  const users = getUsers();
  const index = users.findIndex(u => u.id === userId);
  
  if (index === -1) return null;
  
  users[index] = {
    ...users[index],
    ...updates,
  };
  
  saveUsers(users);
  return users[index];
}

export function deleteUser(userId: string): boolean {
  const users = getUsers();
  const filtered = users.filter(u => u.id !== userId);
  
  if (filtered.length === users.length) return false;
  
  saveUsers(filtered);
  return true;
}

export function getUserByEmail(email: string): User | null {
  const users = getUsers();
  return users.find(u => u.email === email) || null;
}

// ==================== INVITATION MANAGEMENT ====================

export function getInvitationsForOrganization(orgId: string): Invitation[] {
  const allInvitations = getInvitations();
  return allInvitations.filter(i => i.organizationId === orgId && i.status === 'pending');
}

export function getInvitations(): Invitation[] {
  const invitations = localStorage.getItem(STORAGE_KEYS.INVITATIONS);
  return invitations ? JSON.parse(invitations) : [];
}

export function saveInvitations(invitations: Invitation[]) {
  localStorage.setItem(STORAGE_KEYS.INVITATIONS, JSON.stringify(invitations));
}

export function createInvitation(
  orgId: string,
  email: string,
  role: User['role'],
  invitedBy: string
): Invitation {
  const invitations = getInvitations();
  
  const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry
  
  const newInvitation: Invitation = {
    id: `inv-${Date.now()}`,
    organizationId: orgId,
    email,
    role,
    invitedBy,
    invitedAt: new Date().toISOString(),
    expiresAt: expiresAt.toISOString(),
    status: 'pending',
    token,
  };
  
  invitations.push(newInvitation);
  saveInvitations(invitations);
  
  return newInvitation;
}

export function acceptInvitation(token: string, _userId: string): boolean {
  const invitations = getInvitations();
  const index = invitations.findIndex(i => i.token === token);
  
  if (index === -1) return false;
  
  const invitation = invitations[index];
  
  // Check if expired
  const now = new Date();
  const expiresAt = new Date(invitation.expiresAt);
  if (now > expiresAt) {
    invitations[index].status = 'expired';
    saveInvitations(invitations);
    return false;
  }
  
  // Create user
  createUser({
    organizationId: invitation.organizationId,
    email: invitation.email,
    name: invitation.email.split('@')[0], // Default name from email
    role: invitation.role,
    isActive: true,
  });
  
  // Update invitation status
  invitations[index].status = 'accepted';
  saveInvitations(invitations);
  
  return true;
}

export function cancelInvitation(invitationId: string): boolean {
  const invitations = getInvitations();
  const index = invitations.findIndex(i => i.id === invitationId);
  
  if (index === -1) return false;
  
  invitations[index].status = 'cancelled';
  saveInvitations(invitations);
  return true;
}

// ==================== ROLE-BASED ACCESS ====================

export const ROLE_PERMISSIONS = {
  owner: ['all'],
  admin: ['manage_users', 'manage_billing', 'manage_settings', 'view_analytics', 'manage_leads'],
  user: ['view_analytics', 'manage_leads'],
  viewer: ['view_analytics'],
};

export function hasPermission(role: User['role'], permission: string): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  return permissions.includes('all') || permissions.includes(permission);
}

export function canManageOrganization(role: User['role']): boolean {
  return role === 'owner' || role === 'admin';
}

export function canInviteUsers(role: User['role']): boolean {
  return role === 'owner' || role === 'admin';
}

export function canManageBilling(role: User['role']): boolean {
  return role === 'owner' || role === 'admin';
}

// ==================== ORGANIZATION SWITCHER ====================

export function getUserOrganizations(userId: string): Organization[] {
  const user = getUserById(userId);
  if (!user) return [];
  
  const organizations = getOrganizations();
  return organizations.filter(o => o.id === user.organizationId);
}

export function getUserById(userId: string): User | null {
  const users = getUsers();
  return users.find(u => u.id === userId) || null;
}

export function switchOrganization(orgId: string): boolean {
  const organizations = getOrganizations();
  const org = organizations.find(o => o.id === orgId);
  
  if (!org) return false;
  
  setCurrentOrganization(org);
  return true;
}

// ==================== ORGANIZATION LICENSE ====================

const ORG_LICENSE_KEY = 'yugam_org_license';

export interface OrganizationLicense {
  licenseKey: string;
  planName: 'free' | 'starter' | 'professional' | 'enterprise';
  status: 'active' | 'expired' | 'suspended';
  maxUsers: number;
  maxLeads: number;
  maxStorageGB: number;
  issuedAt: string;
  expiresAt: string;
  features: string[];
}

export function getOrganizationLicense(): OrganizationLicense | null {
  const license = localStorage.getItem(ORG_LICENSE_KEY);
  return license ? JSON.parse(license) : null;
}

export function saveOrganizationLicense(license: OrganizationLicense) {
  localStorage.setItem(ORG_LICENSE_KEY, JSON.stringify(license));
}

export function generateLicenseKey(): string {
  const segments = [];
  for (let i = 0; i < 4; i++) {
    const segment = Math.random().toString(36).substring(2, 6).toUpperCase();
    segments.push(segment);
  }
  return `YUGAM-${segments.join('-')}`;
}

export function activateOrganizationLicense(
  planName: OrganizationLicense['planName'],
  licenseKey?: string
): OrganizationLicense {
  const now = new Date();
  const expiresAt = new Date(now);
  
  // Set expiry based on plan
  switch (planName) {
    case 'free':
      expiresAt.setFullYear(expiresAt.getFullYear() + 1); // 1 year
      break;
    case 'starter':
      expiresAt.setMonth(expiresAt.getMonth() + 1); // 1 month
      break;
    case 'professional':
      expiresAt.setMonth(expiresAt.getMonth() + 1); // 1 month
      break;
    case 'enterprise':
      expiresAt.setMonth(expiresAt.getMonth() + 1); // 1 month
      break;
  }
  
  const features = getPlanFeatures(planName);
  
  const license: OrganizationLicense = {
    licenseKey: licenseKey || generateLicenseKey(),
    planName,
    status: 'active',
    maxUsers: getPlanLimits(planName).maxUsers,
    maxLeads: getPlanLimits(planName).maxLeads,
    maxStorageGB: getPlanLimits(planName).maxStorageGB,
    issuedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    features,
  };
  
  saveOrganizationLicense(license);
  return license;
}

export function getPlanFeatures(planName: string): string[] {
  const features: Record<string, string[]> = {
    free: ['Up to 3 users', 'Up to 100 leads', '1 GB storage', 'Email support'],
    starter: ['Up to 10 users', 'Up to 1,000 leads', '10 GB storage', 'Priority support', 'Advanced analytics'],
    professional: ['Up to 50 users', 'Up to 10,000 leads', '100 GB storage', 'Priority support', 'API access', 'Integrations'],
    enterprise: ['Unlimited users', 'Unlimited leads', '1 TB storage', 'Dedicated support', 'Custom integrations', 'SLA'],
  };
  return features[planName] || features.free;
}

export function getPlanLimits(planName: string): { maxUsers: number; maxLeads: number; maxStorageGB: number } {
  const limits: Record<string, { maxUsers: number; maxLeads: number; maxStorageGB: number }> = {
    free: { maxUsers: 3, maxLeads: 100, maxStorageGB: 1 },
    starter: { maxUsers: 10, maxLeads: 1000, maxStorageGB: 10 },
    professional: { maxUsers: 50, maxLeads: 10000, maxStorageGB: 100 },
    enterprise: { maxUsers: -1, maxLeads: -1, maxStorageGB: 1024 },
  };
  return limits[planName] || limits.free;
}

export function isLicenseExpired(): boolean {
  const license = getOrganizationLicense();
  if (!license) return true;
  
  const now = new Date();
  const expiresAt = new Date(license.expiresAt);
  
  return now > expiresAt;
}

export function getDaysUntilExpiry(): number {
  const license = getOrganizationLicense();
  if (!license) return 0;
  
  const now = new Date();
  const expiresAt = new Date(license.expiresAt);
  const diff = expiresAt.getTime() - now.getTime();
  
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}
