export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: LeadStatus;
  source: LeadSource;
  value: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  location?: string;
  // Action fields
  pinCode?: string;
  sector?: string;
  priority?: 'High' | 'Medium' | 'Low';
  outreachType?: 'WALK-IN' | 'CALL-TODAY' | 'CALL-VISIT' | 'FIRST-VISIT' | 'EMAIL';
  address?: string;
  auditNotes?: string;
  verifiedNumbers?: string;
  bestTimeToContact?: string;
  script?: string;
  // Call tracking fields
  lastCalledAt?: string;
  nextFollowUpAt?: string;
  callNotes?: string;
  // Soft delete
  deletedAt?: string;
  deletedBy?: string;
}

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';

export type LeadSource = 'website' | 'referral' | 'social' | 'event' | 'cold_call' | 'email_campaign' | 'other';

export interface LeadStats {
  total: number;
  new: number;
  contacted: number;
  qualified: number;
  proposal: number;
  negotiation: number;
  won: number;
  lost: number;
  totalValue: number;
  wonValue: number;
}

export interface FilterState {
  status: LeadStatus | 'all';
  source: LeadSource | 'all';
  search: string;
  sector: string;
  location: string;
}

// User & Auth Types
export interface User {
  id: string;
  name: string;
  mobile: string;
  password: string; // In production, use hashed passwords
  role: 'admin' | 'intern';
  createdAt: string;
  isActive: boolean;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'ASSIGN' | 'UNASSIGN' | 'LOGIN' | 'LOGOUT';
  leadId?: string;
  leadName?: string;
  changes?: Record<string, { old: any; new: any }>;
  timestamp: string;
  ipAddress?: string;
}

export interface Session {
  userId: string;
  loginTime: string;
  lastActivity: string;
}

// Reminder System
export interface Reminder {
  id: string;
  leadId: string;
  leadName: string;
  userId: string;
  userName: string;
  dueDate: string;
  dueTime: string;
  type: 'CALL' | 'VISIT' | 'EMAIL' | 'WHATSAPP' | 'FOLLOWUP';
  notes: string;
  isCompleted: boolean;
  completedAt?: string;
  createdAt: string;
}

// Call Log System
export interface CallLog {
  id: string;
  leadId: string;
  userId: string;
  userName: string;
  callDate: string;
  callTime: string;
  duration?: string; // in minutes
  contactPerson: string; // Name of person spoken to
  designation?: string; // Their role
  callType: 'INBOUND' | 'OUTBOUND';
  callOutcome: 'INTERESTED' | 'NOT_INTERESTED' | 'CALL_BACK' | 'PROFILE_REQUESTED' | 'PROPOSAL_REQUESTED' | 'MEETING_SCHEDULED' | 'WON' | 'LOST';
  feedback: string;
  nextFollowUpDate?: string;
  nextFollowUpTime?: string;
  proposalRequired: boolean;
  profileSent: boolean;
  meetingDate?: string;
  meetingTime?: string;
  createdAt: string;
}

// Pipeline Stage
export type PipelineStage = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';

export interface PipelineConfig {
  stage: PipelineStage;
  label: string;
  color: string;
  icon: string;
}

// Template Messages
export interface MessageTemplate {
  id: string;
  name: string;
  type: 'WHATSAPP' | 'EMAIL' | 'SMS';
  subject?: string;
  content: string;
  variables: string[]; // e.g., ['name', 'company', 'sector']
  createdAt: string;
  createdBy: string;
}

// Performance Metrics
export interface InternMetrics {
  userId: string;
  userName: string;
  totalLeads: number;
  contactedLeads: number;
  convertedLeads: number;
  conversionRate: number;
  totalValue: number;
  wonValue: number;
  activitiesThisWeek: number;
  avgResponseTime: number; // hours
}

// Lead Scoring
export interface LeadScore {
  score: number; // 0-100
  factors: {
    budget: number;
    urgency: number;
    authority: number;
    need: number;
    engagement: number;
  };
  tier: 'HOT' | 'WARM' | 'COLD';
}

// Enhanced Lead with scoring
export interface LeadWithScore extends Lead {
  leadScore?: LeadScore;
  lastContactedAt?: string;
  nextFollowUp?: string;
  interactionCount: number;
}

// Bulk Action Types
export type BulkActionType = 'ASSIGN' | 'STATUS_UPDATE' | 'DELETE' | 'EXPORT';

export interface BulkAction {
  type: BulkActionType;
  leadIds: string[];
  userId: string;
  timestamp: string;
  details: Record<string, any>;
}

// Notes System
export interface LeadNote {
  id: string;
  leadId: string;
  userId: string;
  userName: string;
  content: string;
  isInternal: boolean;
  createdAt: string;
}

// Document Attachments
export interface LeadDocument {
  id: string;
  leadId: string;
  fileName: string;
  fileType: 'pdf' | 'doc' | 'docx' | 'xls' | 'xlsx' | 'jpg' | 'png' | 'other';
  fileSize: number;
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: string;
  documentType: 'proposal' | 'contract' | 'brochure' | 'other';
  base64Data: string;
}

// Dashboard Analytics
export interface DashboardMetrics {
  totalLeads: number;
  newLeadsToday: number;
  newLeadsThisWeek: number;
  newLeadsThisMonth: number;
  contactedLeads: number;
  qualifiedLeads: number;
  wonLeads: number;
  lostLeads: number;
  conversionRate: number;
  totalPipelineValue: number;
  wonRevenue: number;
  avgDealValue: number;
  topPerformers: { userId: string; userName: string; wonCount: number; wonValue: number }[];
  leadsBySource: { source: string; count: number }[];
  leadsBySector: { sector: string; count: number }[];
  activityByDay: { date: string; calls: number; visits: number }[];
}
