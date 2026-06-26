import { Lead, LeadStatus, LeadSource } from '../types';

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  validLeads: Lead[];
}

export interface ValidationError {
  row: number;
  field: string;
  message: string;
  value: any;
}

export interface ValidationWarning {
  row: number;
  field: string;
  message: string;
  value: any;
}

// Valid values for enums
const VALID_STATUSES: LeadStatus[] = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
const VALID_SOURCES: LeadSource[] = ['website', 'referral', 'social', 'event', 'cold_call', 'email_campaign', 'other'];

// Phone number regex (Indian format)
const PHONE_REGEX = /^(\+91[\-\s]?)?[6-9]\d{9}$/;

// Email regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLeads(leads: any[]): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];
  const validLeads: Lead[] = [];

  if (!Array.isArray(leads)) {
    return {
      isValid: false,
      errors: [{ row: 0, field: 'root', message: 'Data must be an array', value: typeof leads }],
      warnings: [],
      validLeads: [],
    };
  }

  leads.forEach((lead, index) => {
    const row = index + 1;
    const leadErrors: ValidationError[] = [];
    const leadWarnings: ValidationWarning[] = [];
    const validLead: Partial<Lead> = {};

    // Required field: name
    if (!lead.name || typeof lead.name !== 'string' || lead.name.trim() === '') {
      leadErrors.push({
        row,
        field: 'name',
        message: 'Name is required and must be a non-empty string',
        value: lead.name,
      });
    } else {
      validLead.name = lead.name.trim();
    }

    // Required field: company
    if (!lead.company || typeof lead.company !== 'string' || lead.company.trim() === '') {
      leadErrors.push({
        row,
        field: 'company',
        message: 'Company is required and must be a non-empty string',
        value: lead.company,
      });
    } else {
      validLead.company = lead.company.trim();
    }

    // Required field: email
    if (!lead.email || typeof lead.email !== 'string' || lead.email.trim() === '') {
      leadErrors.push({
        row,
        field: 'email',
        message: 'Email is required and must be a non-empty string',
        value: lead.email,
      });
    } else if (!EMAIL_REGEX.test(lead.email.trim())) {
      leadErrors.push({
        row,
        field: 'email',
        message: 'Email must be a valid email address',
        value: lead.email,
      });
    } else {
      validLead.email = lead.email.trim().toLowerCase();
    }

    // Required field: phone
    if (!lead.phone || typeof lead.phone !== 'string' || lead.phone.trim() === '') {
      leadErrors.push({
        row,
        field: 'phone',
        message: 'Phone is required and must be a non-empty string',
        value: lead.phone,
      });
    } else {
      const cleanPhone = lead.phone.replace(/[\s\-\(\)]/g, '');
      if (!PHONE_REGEX.test(cleanPhone)) {
        leadWarnings.push({
          row,
          field: 'phone',
          message: 'Phone number format may be invalid (expected Indian format)',
          value: lead.phone,
        });
      }
      validLead.phone = cleanPhone;
    }

    // Optional field: status
    if (lead.status) {
      if (!VALID_STATUSES.includes(lead.status)) {
        leadWarnings.push({
          row,
          field: 'status',
          message: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`,
          value: lead.status,
        });
        validLead.status = 'new'; // Default to 'new'
      } else {
        validLead.status = lead.status;
      }
    } else {
      validLead.status = 'new'; // Default
    }

    // Optional field: source
    if (lead.source) {
      if (!VALID_SOURCES.includes(lead.source)) {
        leadWarnings.push({
          row,
          field: 'source',
          message: `Invalid source. Must be one of: ${VALID_SOURCES.join(', ')}`,
          value: lead.source,
        });
        validLead.source = 'other'; // Default to 'other'
      } else {
        validLead.source = lead.source;
      }
    } else {
      validLead.source = 'other'; // Default
    }

    // Optional field: value
    if (lead.value !== undefined && lead.value !== null) {
      const numValue = Number(lead.value);
      if (isNaN(numValue) || numValue < 0) {
        leadWarnings.push({
          row,
          field: 'value',
          message: 'Value must be a non-negative number',
          value: lead.value,
        });
        validLead.value = 0;
      } else {
        validLead.value = numValue;
      }
    } else {
      validLead.value = 0;
    }

    // Optional fields
    if (lead.location) validLead.location = String(lead.location);
    if (lead.notes) validLead.notes = String(lead.notes);
    if (lead.pinCode) validLead.pinCode = String(lead.pinCode);
    if (lead.sector) validLead.sector = String(lead.sector);
    if (lead.priority && ['High', 'Medium', 'Low'].includes(lead.priority)) {
      validLead.priority = lead.priority as 'High' | 'Medium' | 'Low';
    }
    if (lead.outreachType) validLead.outreachType = lead.outreachType;
    if (lead.address) validLead.address = lead.address;
    if (lead.assignedTo) validLead.assignedTo = lead.assignedTo;

    // Add errors and warnings
    errors.push(...leadErrors);
    warnings.push(...leadWarnings);

    // Only add to valid leads if no errors
    if (leadErrors.length === 0) {
      validLeads.push({
        ...(validLead as Lead),
        id: lead.id || `imported-${Date.now()}-${row}`,
        createdAt: lead.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    validLeads,
  };
}

// Generate validation summary
export function getValidationSummary(result: ValidationResult): string {
  const lines = [
    `Total Records: ${result.validLeads.length + result.errors.length}`,
    `✓ Valid: ${result.validLeads.length}`,
    `✗ Errors: ${result.errors.length}`,
  ];

  if (result.warnings.length > 0) {
    lines.push(`⚠ Warnings: ${result.warnings.length}`);
  }

  return lines.join('\n');
}
