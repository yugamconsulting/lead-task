// Email utilities using EmailJS (client-side)
// For production, use backend email service (SendGrid, Resend, etc.)

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  variables: string[];
}

// Default email templates
export const EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: 'welcome',
    name: 'Welcome Email',
    subject: 'Welcome to YUGAM PULSE!',
    body: `Hi {{name}},

Welcome to YUGAM PULSE - your lead management system!

You've been assigned as {{role}} to the team.

Login Details:
- Mobile: {{mobile}}
- Password: (provided separately)

Get started by logging in at: {{appUrl}}

Best regards,
YUGAM Consulting Team`,
    variables: ['name', 'role', 'mobile', 'appUrl'],
  },
  {
    id: 'lead_assigned',
    name: 'Lead Assignment',
    subject: 'New Lead Assigned: {{leadName}}',
    body: `Hi {{userName}},

A new lead has been assigned to you:

Lead Name: {{leadName}}
Company: {{company}}
Phone: {{phone}}
Email: {{email}}

Please follow up within 24 hours.

View lead: {{leadUrl}}

Best regards,
YUGAM PULSE Automation`,
    variables: ['userName', 'leadName', 'company', 'phone', 'email', 'leadUrl'],
  },
  {
    id: 'reminder',
    name: 'Follow-up Reminder',
    subject: 'Reminder: Follow up with {{leadName}}',
    body: `Hi {{userName}},

This is a reminder to follow up with:

Lead: {{leadName}}
Company: {{company}}
Last Contact: {{lastContact}}
Notes: {{notes}}

Take action now: {{leadUrl}}

Best regards,
YUGAM PULSE Automation`,
    variables: ['userName', 'leadName', 'company', 'lastContact', 'notes', 'leadUrl'],
  },
  {
    id: 'daily_summary',
    name: 'Daily Summary',
    subject: 'Daily Summary - {{date}}',
    body: `Hi {{userName}},

Here's your daily summary for {{date}}:

📊 Stats:
- New Leads: {{newLeads}}
- Contacted: {{contacted}}
- Won: {{won}}

🎯 Top Priority:
{{topPriorityLeads}}

Keep up the great work!

Best regards,
YUGAM PULSE Automation`,
    variables: ['userName', 'date', 'newLeads', 'contacted', 'won', 'topPriorityLeads'],
  },
];

// Send email using EmailJS
export async function sendEmail({
  serviceId,
  templateId,
  publicKey,
  templateParams,
}: {
  serviceId: string;
  templateId: string;
  publicKey: string;
  templateParams: Record<string, any>;
}): Promise<{ success: boolean; error?: string }> {
  try {
    // Load EmailJS dynamically
    const emailjs = await import('@emailjs/browser');
    emailjs.init(publicKey);

    await emailjs.send(serviceId, templateId, templateParams);

    return { success: true };
  } catch (error) {
    console.error('Email send error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send email',
    };
  }
}

// Send welcome email to new user
export async function sendWelcomeEmail({
  email,
  name,
  role,
  mobile,
}: {
  email: string;
  name: string;
  role: string;
  mobile: string;
}): Promise<{ success: boolean; error?: string }> {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    console.warn('Email not configured - skipping welcome email');
    return { success: false, error: 'Email not configured' };
  }

  return sendEmail({
    serviceId,
    templateId,
    publicKey,
    templateParams: {
      to_email: email,
      to_name: name,
      name,
      role,
      mobile,
      appUrl: window.location.origin,
    },
  });
}

// Send lead assignment notification
export async function sendLeadAssignmentEmail({
  userEmail,
  userName,
  lead,
}: {
  userEmail: string;
  userName: string;
  lead: { id: string; name: string; company: string; phone: string; email: string };
}): Promise<{ success: boolean; error?: string }> {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    return { success: false, error: 'Email not configured' };
  }

  return sendEmail({
    serviceId,
    templateId,
    publicKey,
    templateParams: {
      to_email: userEmail,
      to_name: userName,
      userName,
      leadName: lead.name,
      company: lead.company,
      phone: lead.phone,
      email: lead.email,
      leadUrl: `${window.location.origin}/leads/${lead.id}`,
    },
  });
}

// Send reminder email
export async function sendReminderEmail({
  userEmail,
  userName,
  lead,
  notes,
}: {
  userEmail: string;
  userName: string;
  lead: { id: string; name: string; company: string; updatedAt: string };
  notes: string;
}): Promise<{ success: boolean; error?: string }> {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    return { success: false, error: 'Email not configured' };
  }

  return sendEmail({
    serviceId,
    templateId,
    publicKey,
    templateParams: {
      to_email: userEmail,
      to_name: userName,
      userName,
      leadName: lead.name,
      company: lead.company,
      lastContact: new Date(lead.updatedAt).toLocaleDateString(),
      notes,
      leadUrl: `${window.location.origin}/leads/${lead.id}`,
    },
  });
}
