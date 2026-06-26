import { Lead, Reminder } from '../types';
import { createReminder } from './reminders';
import { getUsers } from './auth';

export interface AutomationRule {
  id: string;
  name: string;
  enabled: boolean;
  trigger: 'status_change' | 'time_based' | 'assignment';
  conditions: {
    field: string;
    operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than';
    value: any;
  }[];
  actions: {
    type: 'create_reminder' | 'assign_user' | 'change_status' | 'send_notification';
    params: Record<string, any>;
  }[];
}

export function checkAutomationRules(lead: Lead): Reminder[] {
  const reminders: Reminder[] = [];
  const rules = getAutomationRules();
  
  rules.forEach(rule => {
    if (!rule.enabled) return;
    
    // Check if lead matches conditions
    const matchesConditions = rule.conditions.every(condition => {
      const leadValue = (lead as any)[condition.field];
      
      switch (condition.operator) {
        case 'equals': return leadValue === condition.value;
        case 'not_equals': return leadValue !== condition.value;
        case 'greater_than': return leadValue > condition.value;
        case 'less_than': return leadValue < condition.value;
        default: return false;
      }
    });
    
    if (matchesConditions) {
      // Execute actions
      rule.actions.forEach(action => {
        if (action.type === 'create_reminder') {
          const reminder = createReminder({
            leadId: lead.id,
            leadName: lead.name,
            userId: action.params.userId || 'system',
            userName: 'Automation',
            dueDate: action.params.dueDate || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            dueTime: action.params.dueTime || '10:00',
            type: action.params.reminderType || 'FOLLOWUP',
            notes: action.params.notes || `Automated reminder: ${rule.name}`,
            isCompleted: false,
          });
          reminders.push(reminder);
        }
      });
    }
  });
  
  return reminders;
}

export function getAutomationRules(): AutomationRule[] {
  const rules = localStorage.getItem('chnleads_automation_rules');
  return rules ? JSON.parse(rules) : getDefaultRules();
}

export function saveAutomationRules(rules: AutomationRule[]): void {
  localStorage.setItem('chnleads_automation_rules', JSON.stringify(rules));
}

export function getDefaultRules(): AutomationRule[] {
  return [
    {
      id: 'rule-1',
      name: 'New Lead - Auto Remind in 24hrs',
      enabled: true,
      trigger: 'status_change',
      conditions: [
        { field: 'status', operator: 'equals', value: 'new' },
      ],
      actions: [
        {
          type: 'create_reminder',
          params: {
            dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            dueTime: '10:00',
            reminderType: 'CALL',
            notes: 'Follow up with new lead within 24 hours',
          },
        },
      ],
    },
    {
      id: 'rule-2',
      name: 'Proposal Sent - Remind in 3 days',
      enabled: true,
      trigger: 'status_change',
      conditions: [
        { field: 'status', operator: 'equals', value: 'proposal' },
      ],
      actions: [
        {
          type: 'create_reminder',
          params: {
            dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            dueTime: '11:00',
            reminderType: 'FOLLOWUP',
            notes: 'Follow up on proposal sent 3 days ago',
          },
        },
      ],
    },
    {
      id: 'rule-3',
      name: 'Stale Lead - Notify Admin',
      enabled: false,
      trigger: 'time_based',
      conditions: [
        { field: 'status', operator: 'equals', value: 'new' },
        { field: 'daysSinceCreated', operator: 'greater_than', value: 3 },
      ],
      actions: [
        {
          type: 'create_reminder',
          params: {
            userId: 'admin',
            dueDate: new Date().toISOString().split('T')[0],
            dueTime: '09:00',
            reminderType: 'FOLLOWUP',
            notes: 'Lead is stale (no contact in 3+ days)',
          },
        },
      ],
    },
  ];
}

export function autoAssignLeads(leads: Lead[], users: { id: string; name: string; role: string; isActive: boolean }[]): Lead[] {
  const internUsers = users.filter(u => u.role === 'intern' && u.isActive);
  
  if (internUsers.length === 0) return leads;
  
  // Round-robin assignment
  let userIndex = 0;
  
  return leads.map(lead => {
    if (!lead.assignedTo && lead.status === 'new') {
      const assignedLead = {
        ...lead,
        assignedTo: internUsers[userIndex].id,
        updatedAt: new Date().toISOString(),
      };
      
      userIndex = (userIndex + 1) % internUsers.length;
      return assignedLead;
    }
    return lead;
  });
}

export function checkStaleLeads(leads: Lead[]): { lead: Lead; daysStale: number }[] {
  const now = new Date();
  const staleLeads: { lead: Lead; daysStale: number }[] = [];
  
  leads.forEach(lead => {
    if (lead.status === 'new' || lead.status === 'contacted') {
      const lastUpdate = new Date(lead.updatedAt);
      const daysSinceUpdate = Math.floor((now.getTime() - lastUpdate.getTime()) / (24 * 60 * 60 * 1000));
      
      if (daysSinceUpdate >= 3) {
        staleLeads.push({ lead, daysStale: daysSinceUpdate });
      }
    }
  });
  
  return staleLeads.sort((a, b) => b.daysStale - a.daysStale);
}

// Check all leads for stale leads and create reminders
export function checkAndNotifyStaleLeads(leads: Lead[]): Reminder[] {
  const reminders: Reminder[] = [];
  const staleLeads = checkStaleLeads(leads);
  const users = getUsers();
  const adminUser = users.find(u => u.role === 'admin');
  
  staleLeads.forEach(({ lead, daysStale }) => {
    if (adminUser) {
      const reminder = createReminder({
        leadId: lead.id,
        leadName: lead.name,
        userId: adminUser.id,
        userName: adminUser.name,
        dueDate: new Date().toISOString().split('T')[0],
        dueTime: '09:00',
        type: 'FOLLOWUP',
        notes: `Lead "${lead.name}" is stale - no contact in ${daysStale} days`,
        isCompleted: false,
      });
      reminders.push(reminder);
    }
  });
  
  return reminders;
}

// Auto-assign unassigned leads (round-robin)
export function autoAssignUnassignedLeads(leads: Lead[]): Lead[] {
  const users = getUsers();
  const internUsers = users.filter(u => u.role === 'intern' && u.isActive);
  
  if (internUsers.length === 0) return leads;
  
  const unassignedLeads = leads.filter(l => !l.assignedTo && l.status === 'new');
  
  if (unassignedLeads.length === 0) return leads;
  
  // Get current assignment counts for round-robin
  const assignmentCounts: Record<string, number> = {};
  internUsers.forEach(u => {
    assignmentCounts[u.id] = leads.filter(l => l.assignedTo === u.id).length;
  });
  
  // Sort interns by least assigned
  const sortedInterns = [...internUsers].sort((a, b) => 
    assignmentCounts[a.id] - assignmentCounts[b.id]
  );
  
  // Assign leads round-robin
  let internIndex = 0;
  const updatedLeads = leads.map(lead => {
    if (!lead.assignedTo && lead.status === 'new') {
      const assignedIntern = sortedInterns[internIndex % sortedInterns.length];
      internIndex++;
      
      return {
        ...lead,
        assignedTo: assignedIntern.id,
        updatedAt: new Date().toISOString(),
      };
    }
    return lead;
  });
  
  return updatedLeads;
}

// Run all periodic automation tasks
export function runPeriodicAutomation(leads: Lead[]): {
  reminders: Reminder[];
  updatedLeads: Lead[];
  stats: {
    remindersCreated: number;
    leadsAssigned: number;
    staleLeadsFound: number;
  };
} {
  const reminders: Reminder[] = [];
  
  // Check for stale leads
  const staleLeads = checkStaleLeads(leads);
  const staleReminders = checkAndNotifyStaleLeads(leads);
  reminders.push(...staleReminders);
  
  // Auto-assign unassigned leads
  const updatedLeads = autoAssignUnassignedLeads(leads);
  const leadsAssigned = updatedLeads.filter((l, i) => l.assignedTo !== leads[i]?.assignedTo).length;
  
  return {
    reminders,
    updatedLeads,
    stats: {
      remindersCreated: reminders.length,
      leadsAssigned: leadsAssigned,
      staleLeadsFound: staleLeads.length,
    },
  };
}

// Start automation runner (call this once on app init)
export function startAutomationRunner(
  getLeads: () => Lead[],
  setLeads: (leads: Lead[]) => void,
  onRemindersCreated: (reminders: Reminder[]) => void
): () => void {
  // Run immediately
  const result = runPeriodicAutomation(getLeads());
  if (result.stats.remindersCreated > 0) {
    onRemindersCreated(result.reminders);
  }
  if (result.stats.leadsAssigned > 0) {
    setLeads(result.updatedLeads);
  }
  
  // Run every 5 minutes
  const intervalId = setInterval(() => {
    const result = runPeriodicAutomation(getLeads());
    
    if (result.stats.remindersCreated > 0) {
      onRemindersCreated(result.reminders);
    }
    if (result.stats.leadsAssigned > 0) {
      setLeads(result.updatedLeads);
    }
  }, 5 * 60 * 1000); // 5 minutes
  
  // Return cleanup function
  return () => clearInterval(intervalId);
}
