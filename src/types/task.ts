export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'blocked' | 'on-hold';
export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';
export type TaskType = 'lead-followup' | 'call' | 'email' | 'meeting' | 'proposal' | 'training' | 'admin' | 'custom';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  type: TaskType;
  assigneeId?: string;
  assigneeName?: string;
  createdBy: string;
  createdByName: string;
  leadId?: string;
  leadName?: string;
  dueDate?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  estimatedHours?: number;
  actualHours?: number;
}

export interface TaskComment {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: string;
  mentions?: string[];
}

export interface TaskActivity {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  action: 'created' | 'updated' | 'completed' | 'commented' | 'assigned' | 'status-changed';
  description: string;
  createdAt: string;
}

export interface TaskStats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  blocked: number;
  overdue: number;
  completionRate: number;
  avgCompletionTime: number; // hours
}
