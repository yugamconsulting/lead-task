import { Reminder } from '../types';

const REMINDERS_KEY = 'chnleads_reminders';

export function getReminders(): Reminder[] {
  const reminders = localStorage.getItem(REMINDERS_KEY);
  return reminders ? JSON.parse(reminders) : [];
}

export function saveReminders(reminders: Reminder[]): void {
  localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
}

export function createReminder(reminder: Omit<Reminder, 'id' | 'createdAt'>): Reminder {
  const reminders = getReminders();
  const newReminder: Reminder = {
    ...reminder,
    id: `reminder-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  reminders.push(newReminder);
  saveReminders(reminders);
  return newReminder;
}

export function completeReminder(reminderId: string): void {
  const reminders = getReminders();
  const reminder = reminders.find(r => r.id === reminderId);
  if (reminder) {
    reminder.isCompleted = true;
    reminder.completedAt = new Date().toISOString();
    saveReminders(reminders);
  }
}

export function deleteReminder(reminderId: string): void {
  const reminders = getReminders();
  saveReminders(reminders.filter(r => r.id !== reminderId));
}

export function getUserReminders(userId: string): Reminder[] {
  const reminders = getReminders();
  return reminders.filter(r => r.userId === userId && !r.isCompleted);
}

export function getOverdueReminders(userId: string): Reminder[] {
  const reminders = getUserReminders(userId);
  const now = new Date();
  return reminders.filter(r => {
    const dueDate = new Date(`${r.dueDate}T${r.dueTime}`);
    return dueDate < now;
  });
}

export function getDueTodayReminders(userId: string): Reminder[] {
  const reminders = getUserReminders(userId);
  const today = new Date().toISOString().split('T')[0];
  return reminders.filter(r => r.dueDate === today);
}

export function getUpcomingReminders(userId: string, days: number = 7): Reminder[] {
  const reminders = getUserReminders(userId);
  const now = new Date();
  const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  
  return reminders.filter(r => {
    const dueDate = new Date(`${r.dueDate}T${r.dueTime}`);
    return dueDate >= now && dueDate <= future;
  });
}
