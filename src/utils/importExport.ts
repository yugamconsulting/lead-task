import { Lead, LeadSource } from '../types';
import { validateLeads } from './importValidation';

export interface ImportResult {
  success: number;
  failed: number;
  errors: string[];
  warnings?: string[];
}

export function validateLead(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
    errors.push('Name is required');
  }
  if (!data.company || typeof data.company !== 'string' || data.company.trim() === '') {
    errors.push('Company is required');
  }
  if (!data.email || typeof data.email !== 'string' || !data.email.includes('@')) {
    errors.push('Valid email is required');
  }
  if (!data.phone || typeof data.phone !== 'string' || data.phone.trim() === '') {
    errors.push('Phone is required');
  }
  
  const validStatuses = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
  if (data.status && !validStatuses.includes(data.status)) {
    errors.push(`Invalid status: ${data.status}. Must be one of: ${validStatuses.join(', ')}`);
  }
  
  const validSources = ['website', 'referral', 'social', 'event', 'cold_call', 'email_campaign', 'other'];
  if (data.source && !validSources.includes(data.source)) {
    errors.push(`Invalid source: ${data.source}. Must be one of: ${validSources.join(', ')}`);
  }
  
  if (data.value !== undefined && (typeof data.value !== 'number' || data.value < 0)) {
    errors.push('Value must be a positive number');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

export function parseLeadsFromJSON(jsonString: string): { leads: Lead[]; result: ImportResult } {
  const result: ImportResult = { success: 0, failed: 0, errors: [], warnings: [] };
  
  try {
    const data = JSON.parse(jsonString);
    const leadsArray = Array.isArray(data) ? data : data.leads || [];
    
    // Use comprehensive validation
    const validation = validateLeads(leadsArray);
    
    if (!validation.isValid) {
      result.errors = validation.errors.map(e => `Row ${e.row}: ${e.field} - ${e.message}`);
    }
    
    result.warnings = validation.warnings.map(w => `Row ${w.row}: ${w.field} - ${w.message}`);
    result.success = validation.validLeads.length;
    result.failed = validation.errors.length;
    
    return { leads: validation.validLeads, result };
  } catch (error) {
    result.errors.push(`JSON parse error: ${error instanceof Error ? error.message : 'Invalid JSON format'}`);
    return { leads: [], result };
  }
}

export function exportLeadsToJSON(leads: Lead[]): string {
  return JSON.stringify(leads, null, 2);
}

export function downloadJSON(leads: Lead[], filename: string = 'chnleads-export.json') {
  const jsonString = exportLeadsToJSON(leads);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseCSVToLeads(csvText: string): { leads: Lead[]; result: ImportResult } {
  const result: ImportResult = { success: 0, failed: 0, errors: [] };
  const leads: Lead[] = [];
  
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) {
    result.errors.push('CSV must have a header row and at least one data row');
    return { leads: [], result };
  }
  
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    const data: any = {};
    
    headers.forEach((header, index) => {
      data[header] = values[index] || '';
    });
    
    const validation = validateLead(data);
    
    if (validation.valid) {
      const lead: Lead = {
        id: crypto.randomUUID(),
        name: data.name || '',
        company: data.company || '',
        email: data.email || '',
        phone: data.phone || '',
        status: data.status || 'new',
        source: data.source || 'other',
        value: parseFloat(data.value) || 0,
        notes: data.notes || '',
        location: data.location || '',
        assignedTo: data.assignedto || data['assigned to'] || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      leads.push(lead);
      result.success++;
    } else {
      result.failed++;
      result.errors.push(`Row ${i + 1} (${data.name || 'Unknown'}): ${validation.errors.join(', ')}`);
    }
  }
  
  return { leads, result };
}

// Helper functions for Python data conversion
export function transformPythonDataToLeads(data: any[]): Lead[] {
  return data.map((item: any) => {
    if (Array.isArray(item)) {
      // Tuple format from Python
      return {
        id: crypto.randomUUID(),
        name: item[1] || 'Unknown',
        company: item[1] || 'Unknown Company',
        email: generateEmail(item[1], item[2]),
        phone: item[7] || '',
        status: 'new',
        source: mapSource(item[9] || 'cold_call'),
        value: parseValue(item[8]) || 0,
        location: item[2] || '',
        notes: item[5] || '',
        pinCode: item[3] || '',
        sector: item[4] || '',
        priority: mapPriority(item[11] || 'High'),
        outreachType: mapOutreach(item[12] || 'WALK-IN'),
        address: item[6] || '',
        auditNotes: item[10] || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }
    
    // Dictionary format from JSON
    return {
      id: crypto.randomUUID(),
      name: item.name || 'Unknown',
      company: item.company || 'Unknown Company',
      email: item.email || generateEmail(item.name, item.location),
      phone: item.phone || '',
      status: item.status || 'new',
      source: item.source || 'other',
      value: parseValue(item.value) || 0,
      location: item.location || '',
      notes: item.notes || '',
      pinCode: item.pinCode || '',
      sector: item.sector || '',
      priority: mapPriority(item.priority || 'High'),
      outreachType: mapOutreach(item.outreachType || 'WALK-IN'),
      address: item.address || '',
      auditNotes: item.auditNotes || '',
      verifiedNumbers: item.verifiedNumbers || '',
      bestTimeToContact: item.bestTimeToContact || '',
      script: item.script || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  });
}

function generateEmail(name: string, location: string): string {
  const cleanName = (name || 'business').toLowerCase().replace(/[^a-z0-9]/g, '.');
  const cleanLocation = (location || 'chennai').toLowerCase().replace(/[^a-z0-9]/g, '');
  return `${cleanName}.${cleanLocation}@gmail.com`;
}

function mapSource(source: string): LeadSource {
  const validSources: LeadSource[] = ['website', 'referral', 'social', 'event', 'cold_call', 'email_campaign', 'other'];
  const mapped = source.toLowerCase().replace(/[\s-]/g, '_') as LeadSource;
  return validSources.includes(mapped) ? mapped : 'cold_call';
}

function mapPriority(priority: string): 'High' | 'Medium' | 'Low' {
  const p = priority.toLowerCase();
  if (p.includes('high') || p.includes('🔴')) return 'High';
  if (p.includes('medium') || p.includes('🟠')) return 'Medium';
  return 'High';
}

function mapOutreach(outreach: string): 'WALK-IN' | 'CALL-TODAY' | 'CALL-VISIT' | 'FIRST-VISIT' | 'EMAIL' {
  const o = outreach.toUpperCase();
  if (o.includes('CALL TODAY')) return 'CALL-TODAY';
  if (o.includes('FIRST VISIT')) return 'FIRST-VISIT';
  if (o.includes('WALK')) return 'WALK-IN';
  if (o.includes('CALL') || o.includes('VISIT')) return 'CALL-VISIT';
  if (o.includes('EMAIL')) return 'EMAIL';
  return 'WALK-IN';
}

function parseValue(val: any): number {
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const cleaned = val.replace(/[₹,]/g, '').replace(/\/mo$/, '').trim();
    return parseInt(cleaned) || 0;
  }
  return 0;
}
