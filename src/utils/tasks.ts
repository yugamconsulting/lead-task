import { Task, TaskComment, TaskActivity, TaskStats } from '../types/task';

const TASKS_KEY = 'chnleads_tasks';
const COMMENTS_KEY = 'chnleads_task_comments';
const ACTIVITY_KEY = 'chnleads_task_activity';

// Task CRUD
export function getTasks(): Task[] {
  const tasks = localStorage.getItem(TASKS_KEY);
  return tasks ? JSON.parse(tasks) : [];
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export function createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
  const tasks = getTasks();
  const newTask: Task = {
    ...task,
    id: `task-${Date.now()}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  tasks.unshift(newTask);
  saveTasks(tasks);
  
  // Log activity
  logTaskActivity(newTask.id, task.createdBy, task.createdByName, 'created', 'Task created');
  
  return newTask;
}

export function updateTask(taskId: string, updates: Partial<Task>): Task | null {
  const tasks = getTasks();
  const taskIndex = tasks.findIndex(t => t.id === taskId);
  
  if (taskIndex === -1) return null;
  
  const oldTask = tasks[taskIndex];
  const updatedTask = {
    ...oldTask,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  tasks[taskIndex] = updatedTask;
  saveTasks(tasks);
  
  return updatedTask;
}

export function deleteTask(taskId: string): boolean {
  const tasks = getTasks();
  const filtered = tasks.filter(t => t.id !== taskId);
  
  if (filtered.length === tasks.length) return false;
  
  saveTasks(filtered);
  
  // Also delete related comments and activity
  const comments = getTaskComments().filter(c => c.taskId !== taskId);
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
  
  return true;
}

// Comments
export function getTaskComments(): TaskComment[] {
  const comments = localStorage.getItem(COMMENTS_KEY);
  return comments ? JSON.parse(comments) : [];
}

export function addComment(taskId: string, userId: string, userName: string, content: string): TaskComment {
  const comments = getTaskComments();
  const comment: TaskComment = {
    id: `comment-${Date.now()}`,
    taskId,
    userId,
    userName,
    content,
    createdAt: new Date().toISOString(),
  };
  comments.push(comment);
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
  
  logTaskActivity(taskId, userId, userName, 'commented', content);
  
  return comment;
}

// Activity
export function getTaskActivity(): TaskActivity[] {
  const activity = localStorage.getItem(ACTIVITY_KEY);
  return activity ? JSON.parse(activity) : [];
}

export function logTaskActivity(
  taskId: string,
  userId: string,
  userName: string,
  action: TaskActivity['action'],
  description: string
): void {
  const activity = getTaskActivity();
  activity.unshift({
    id: `activity-${Date.now()}`,
    taskId,
    userId,
    userName,
    action,
    description,
    createdAt: new Date().toISOString(),
  });
  
  // Keep last 500 activities
  if (activity.length > 500) activity.pop();
  
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity));
}

// Stats
export function getTaskStats(userId?: string): TaskStats {
  let tasks = getTasks();
  
  if (userId) {
    tasks = tasks.filter(t => t.assigneeId === userId);
  }
  
  const now = new Date();
  const overdue = tasks.filter(t => 
    t.dueDate && new Date(t.dueDate) < now && t.status !== 'completed'
  ).length;
  
  const completed = tasks.filter(t => t.status === 'completed').length;
  const completionRate = tasks.length > 0 ? (completed / tasks.length) * 100 : 0;
  
  // Calculate average completion time (for completed tasks)
  const completedTasks = tasks.filter(t => t.status === 'completed' && t.completedAt);
  const avgCompletionTime = completedTasks.length > 0
    ? completedTasks.reduce((sum, t) => {
        const created = new Date(t.createdAt).getTime();
        const completed = new Date(t.completedAt!).getTime();
        return sum + (completed - created) / (1000 * 60 * 60); // hours
      }, 0) / completedTasks.length
    : 0;
  
  return {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    completed,
    blocked: tasks.filter(t => t.status === 'blocked').length,
    overdue,
    completionRate: Math.round(completionRate * 10) / 10,
    avgCompletionTime: Math.round(avgCompletionTime * 10) / 10,
  };
}

// Auto-create task from lead
export function createLeadFollowupTask(
  leadId: string,
  leadName: string,
  assignedTo: string,
  assignedToName: string,
  createdBy: string,
  createdByName: string,
  dueDate?: string
): Task {
  return createTask({
    title: `Follow up with ${leadName}`,
    description: `Lead follow-up task for ${leadName}`,
    status: 'pending',
    priority: 'high',
    type: 'lead-followup',
    assigneeId: assignedTo,
    assigneeName: assignedToName,
    leadId,
    leadName,
    createdBy,
    createdByName,
    dueDate: dueDate || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    tags: ['lead', 'followup'],
  });
}
