import { User, ActivityLog, Session } from '../types';
import bcrypt from 'bcryptjs';

const USERS_KEY = 'chnleads_users';
const SESSION_KEY = 'chnleads_session';
const ACTIVITY_LOG_KEY = 'chnleads_activity_log';
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

// Hash password before storing
export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

// Compare password with hash
export function comparePassword(password: string, hash: string): boolean {
  try {
    return bcrypt.compareSync(password, hash);
  } catch {
    // Fallback for plaintext passwords (migration)
    return password === hash;
  }
}

// Initialize default admin user
export function initializeAuth() {
  const users = getUsers();
  if (users.length === 0) {
    const adminUser: User = {
      id: 'admin-001',
      name: 'Admin',
      mobile: '9999999999',
      password: hashPassword('admin123'),
      role: 'admin',
      createdAt: new Date().toISOString(),
      isActive: true,
    };
    saveUsers([adminUser]);
    console.log('Default admin created: mobile=9999999999, password=admin123');
  }
  
  // Check session timeout
  checkSessionTimeout();
}

// Check if session has expired
export function checkSessionTimeout(): void {
  const session = localStorage.getItem(SESSION_KEY);
  if (session) {
    const sessionData: Session = JSON.parse(session);
    const lastActivity = new Date(sessionData.lastActivity).getTime();
    const now = Date.now();
    
    if (now - lastActivity > SESSION_TIMEOUT) {
      // Session expired
      localStorage.removeItem(SESSION_KEY);
      console.log('Session expired due to inactivity');
    }
  }
}

// User Management
export function getUsers(): User[] {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function createUser(user: Omit<User, 'id' | 'createdAt'>): User {
  const users = getUsers();
  
  // Check if mobile already exists
  if (users.some(u => u.mobile === user.mobile)) {
    throw new Error('Mobile number already registered');
  }
  
  const newUser: User = {
    ...user,
    id: `user-${Date.now()}`,
    createdAt: new Date().toISOString(),
    password: hashPassword(user.password), // Hash password
  };
  
  users.push(newUser);
  saveUsers(users);
  logActivity(newUser.id, newUser.name, 'CREATE', undefined, undefined, { created: 'User account' });
  
  return newUser;
}

export function updateUser(userId: string, updates: Partial<User>): User {
  const users = getUsers();
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    throw new Error('User not found');
  }
  
  const oldUser = { ...users[userIndex] };
  
  // Hash password if being updated
  const finalUpdates = { ...updates };
  if (updates.password) {
    finalUpdates.password = hashPassword(updates.password);
  }
  
  users[userIndex] = { ...users[userIndex], ...finalUpdates };
  saveUsers(users);
  
  logActivity(userId, oldUser.name, 'UPDATE', undefined, undefined, { 
    changes: Object.keys(finalUpdates).map(key => ({ [key]: { old: key === 'password' ? '***' : oldUser[key as keyof User], new: key === 'password' ? '***' : finalUpdates[key as keyof User] } }))
  });
  
  return users[userIndex];
}

export function deleteUser(userId: string): void {
  const users = getUsers();
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  saveUsers(users.filter(u => u.id !== userId));
  logActivity(userId, user.name, 'DELETE', undefined, undefined, { deleted: 'User account' });
}

export function validateUser(mobile: string, password: string): User | null {
  const users = getUsers();
  const user = users.find(u => u.mobile === mobile && u.isActive);
  
  if (!user) return null;
  
  // Check password with hash
  if (!comparePassword(password, user.password)) {
    return null;
  }
  
  logActivity(user.id, user.name, 'LOGIN');
  return user;
}

// Session Management
export function getCurrentUser(): User | null {
  const session = localStorage.getItem(SESSION_KEY);
  if (!session) return null;
  
  const sessionData: Session = JSON.parse(session);
  
  // Check if session expired
  const lastActivity = new Date(sessionData.lastActivity).getTime();
  const now = Date.now();
  if (now - lastActivity > SESSION_TIMEOUT) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
  
  const users = getUsers();
  return users.find(u => u.id === sessionData.userId) || null;
}

export function login(mobile: string, password: string): User | null {
  const user = validateUser(mobile, password);
  
  if (user) {
    const session: Session = {
      userId: user.id,
      loginTime: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
  
  return user;
}

export function logout(): void {
  const user = getCurrentUser();
  if (user) {
    logActivity(user.id, user.name, 'LOGOUT');
  }
  localStorage.removeItem(SESSION_KEY);
}

export function updateSessionActivity(): void {
  const session = localStorage.getItem(SESSION_KEY);
  if (session) {
    const sessionData: Session = JSON.parse(session);
    sessionData.lastActivity = new Date().toISOString();
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
  }
}

// Activity Logging
export function logActivity(
  userId: string,
  userName: string,
  action: ActivityLog['action'],
  leadId?: string,
  leadName?: string,
  changes?: Record<string, any>
): void {
  const logs = getActivityLogs();
  
  const newLog: ActivityLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    userId,
    userName,
    action,
    leadId,
    leadName,
    changes,
    timestamp: new Date().toISOString(),
  };
  
  logs.unshift(newLog);
  
  // Keep only last 1000 logs
  if (logs.length > 1000) {
    logs.pop();
  }
  
  localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(logs));
}

export function getActivityLogs(): ActivityLog[] {
  const logs = localStorage.getItem(ACTIVITY_LOG_KEY);
  return logs ? JSON.parse(logs) : [];
}

export function getLeadActivityLog(leadId: string): ActivityLog[] {
  const logs = getActivityLogs();
  return logs.filter(log => log.leadId === leadId);
}

// ==================== SUBSCRIPTION & TRIAL MANAGEMENT ====================

const SUBSCRIPTION_KEY = 'chn_subscription';
const TRIAL_KEY = 'chn_trial';

export interface Subscription {
  plan: 'free' | 'pro';
  billingCycle: 'monthly' | 'annual';
  status: 'active' | 'cancelled' | 'expired';
  startDate: string;
  endDate: string;
  nextBillingDate?: string;
  razorpaySubscriptionId?: string;
  razorpayPaymentId?: string;
}

export interface Trial {
  startDate: string;
  endDate: string;
  maxLeads: number;
  currentLeads: number;
  status: 'active' | 'expired' | 'exceeded';
}

export function createTrial(): Trial {
  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + 6); // 6 months trial
  
  const trial: Trial = {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    maxLeads: 200,
    currentLeads: 0,
    status: 'active',
  };
  
  localStorage.setItem(TRIAL_KEY, JSON.stringify(trial));
  return trial;
}

export function getTrial(): Trial | null {
  const trial = localStorage.getItem(TRIAL_KEY);
  return trial ? JSON.parse(trial) : null;
}

export function updateTrialLeadCount(count: number) {
  const trial = getTrial();
  if (!trial) return;
  
  trial.currentLeads = count;
  
  // Check if exceeded
  if (trial.currentLeads >= trial.maxLeads) {
    trial.status = 'exceeded';
  }
  
  // Check if expired
  const now = new Date();
  const endDate = new Date(trial.endDate);
  if (now > endDate) {
    trial.status = 'expired';
  }
  
  localStorage.setItem(TRIAL_KEY, JSON.stringify(trial));
}

export function isTrialActive(): boolean {
  const trial = getTrial();
  if (!trial) return false;
  
  const now = new Date();
  const endDate = new Date(trial.endDate);
  
  return trial.status === 'active' && now <= endDate && trial.currentLeads < trial.maxLeads;
}

export function canAddLead(): boolean {
  const trial = getTrial();
  if (!trial) return true; // No trial = paid user
  
  return trial.status === 'active' && trial.currentLeads < trial.maxLeads;
}

export function getTrialDaysRemaining(): number {
  const trial = getTrial();
  if (!trial) return 0;
  
  const now = new Date();
  const endDate = new Date(trial.endDate);
  const diff = endDate.getTime() - now.getTime();
  
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function getTrialLeadsRemaining(): number {
  const trial = getTrial();
  if (!trial) return -1; // Unlimited for paid users
  
  return Math.max(0, trial.maxLeads - trial.currentLeads);
}

export function createSubscription(plan: 'pro', billingCycle: 'monthly' | 'annual'): Subscription {
  const startDate = new Date();
  const endDate = new Date(startDate);
  
  if (billingCycle === 'annual') {
    endDate.setFullYear(endDate.getFullYear() + 1);
  } else {
    endDate.setMonth(endDate.getMonth() + 3); // Minimum 3 months
  }
  
  const subscription: Subscription = {
    plan,
    billingCycle,
    status: 'active',
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    nextBillingDate: billingCycle === 'monthly' ? new Date(startDate.setMonth(startDate.getMonth() + 1)).toISOString() : undefined,
  };
  
  localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(subscription));
  return subscription;
}

export function getSubscription(): Subscription | null {
  const subscription = localStorage.getItem(SUBSCRIPTION_KEY);
  return subscription ? JSON.parse(subscription) : null;
}

export function cancelSubscription() {
  const subscription = getSubscription();
  if (!subscription) return;
  
  subscription.status = 'cancelled';
  localStorage.setItem(SUBSCRIPTION_KEY, JSON.stringify(subscription));
}

export function isSubscriptionActive(): boolean {
  const subscription = getSubscription();
  if (!subscription) return false;
  
  const now = new Date();
  const endDate = new Date(subscription.endDate);
  
  return subscription.status === 'active' && now <= endDate;
}

export function getSubscriptionPrice(billingCycle: 'monthly' | 'annual'): number {
  return billingCycle === 'annual' ? 2999 : 350;
}

export function getSubscriptionPriceWithGST(billingCycle: 'monthly' | 'annual'): number {
  const basePrice = getSubscriptionPrice(billingCycle);
  const minMonths = billingCycle === 'annual' ? 12 : 3;
  const totalBase = basePrice * minMonths;
  const gst = totalBase * 0.18;
  return Math.round(totalBase + gst);
}

export function getGSTAmount(billingCycle: 'monthly' | 'annual'): number {
  const basePrice = getSubscriptionPrice(billingCycle);
  const minMonths = billingCycle === 'annual' ? 12 : 3;
  const totalBase = basePrice * minMonths;
  return Math.round(totalBase * 0.18);
}
