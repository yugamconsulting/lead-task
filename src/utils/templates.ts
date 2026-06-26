import { MessageTemplate } from '../types';

const TEMPLATES_KEY = 'chnleads_templates';

const DEFAULT_TEMPLATES: MessageTemplate[] = [
  {
    id: 'tpl-001',
    name: 'Initial Outreach',
    type: 'WHATSAPP',
    content: 'Hi {name}, this is {senderName} from Yugam Consulting. I noticed {company} doesn\'t appear on Google when searching for "{sector} in {location}". We can help fix this with targeted Google Ads. Can I share a quick 2-min audit?',
    variables: ['name', 'senderName', 'company', 'sector', 'location'],
    createdAt: new Date().toISOString(),
    createdBy: 'system',
  },
  {
    id: 'tpl-002',
    name: 'Follow-up After Visit',
    type: 'WHATSAPP',
    content: 'Hi {name}, great meeting you today! As discussed, your competitors are capturing all the Google searches for "{sector} {location}". Our audit shows you\'re missing ~{searchVolume} potential customers monthly. Shall we schedule a demo?',
    variables: ['name', 'company', 'sector', 'location', 'searchVolume'],
    createdAt: new Date().toISOString(),
    createdBy: 'system',
  },
  {
    id: 'tpl-003',
    name: 'Proposal Follow-up',
    type: 'WHATSAPP',
    content: 'Hi {name}, following up on the Google Ads proposal for {company}. Based on your {budget} budget, we can target {keywords} and expect ~{leads} qualified leads/month. Ready to get started?',
    variables: ['name', 'company', 'budget', 'keywords', 'leads'],
    createdAt: new Date().toISOString(),
    createdBy: 'system',
  },
  {
    id: 'tpl-004',
    name: 'Email - Initial Contact',
    type: 'EMAIL',
    subject: 'Quick question about {company}\'s online presence',
    content: 'Hi {name},\n\nI was searching for "{sector} in {location}" today and noticed {company} doesn\'t appear on Google.\n\nYour competitors are capturing all these searches - approximately {searchVolume} potential customers per month.\n\nAt Yugam Consulting, we specialize in helping businesses like yours dominate local Google searches.\n\nCan I share a free 2-minute audit showing exactly what you\'re missing?\n\nBest regards,\n{senderName}\nYugam Consulting',
    variables: ['name', 'company', 'sector', 'location', 'searchVolume', 'senderName'],
    createdAt: new Date().toISOString(),
    createdBy: 'system',
  },
  {
    id: 'tpl-005',
    name: 'SMS - Quick Reminder',
    type: 'SMS',
    content: 'Hi {name}, this is {senderName} from Yugam. Quick reminder about our call today at {time}. Looking forward to discussing how we can help {company} get more customers from Google!',
    variables: ['name', 'senderName', 'time', 'company'],
    createdAt: new Date().toISOString(),
    createdBy: 'system',
  },
];

export function getTemplates(): MessageTemplate[] {
  const templates = localStorage.getItem(TEMPLATES_KEY);
  if (!templates) {
    // Initialize with defaults
    saveTemplates(DEFAULT_TEMPLATES);
    return DEFAULT_TEMPLATES;
  }
  return JSON.parse(templates);
}

export function saveTemplates(templates: MessageTemplate[]): void {
  localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
}

export function createTemplate(template: Omit<MessageTemplate, 'id' | 'createdAt'>): MessageTemplate {
  const templates = getTemplates();
  const newTemplate: MessageTemplate = {
    ...template,
    id: `tpl-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  templates.push(newTemplate);
  saveTemplates(templates);
  return newTemplate;
}

export function updateTemplate(templateId: string, updates: Partial<MessageTemplate>): MessageTemplate {
  const templates = getTemplates();
  const templateIndex = templates.findIndex(t => t.id === templateId);
  if (templateIndex === -1) {
    throw new Error('Template not found');
  }
  templates[templateIndex] = { ...templates[templateIndex], ...updates };
  saveTemplates(templates);
  return templates[templateIndex];
}

export function deleteTemplate(templateId: string): void {
  const templates = getTemplates();
  saveTemplates(templates.filter(t => t.id !== templateId));
}

export function getTemplateById(templateId: string): MessageTemplate | undefined {
  const templates = getTemplates();
  return templates.find(t => t.id === templateId);
}

export function getTemplatesByType(type: MessageTemplate['type']): MessageTemplate[] {
  const templates = getTemplates();
  return templates.filter(t => t.type === type);
}

export function fillTemplate(template: MessageTemplate, variables: Record<string, string>): string {
  let content = template.content;
  Object.entries(variables).forEach(([key, value]) => {
    content = content.replace(new RegExp(`{${key}}`, 'g'), value);
  });
  return content;
}
