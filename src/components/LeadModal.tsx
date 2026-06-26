import { useState } from 'react';
import { Lead, LeadStatus, LeadSource } from '../types';

interface LeadModalProps {
  lead: Lead | null;
  onSave: (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onClose: () => void;
}

export default function LeadModal({ lead, onSave, onClose }: LeadModalProps) {
  const [formData, setFormData] = useState({
    name: lead?.name || '',
    company: lead?.company || '',
    email: lead?.email || '',
    phone: lead?.phone || '',
    status: lead?.status || 'new' as LeadStatus,
    source: lead?.source || 'website' as LeadSource,
    value: lead?.value || 0,
    notes: lead?.notes || '',
    location: lead?.location || '',
    assignedTo: lead?.assignedTo || '',
    pinCode: lead?.pinCode || '',
    sector: lead?.sector || '',
    priority: lead?.priority || 'High',
    outreachType: lead?.outreachType || 'WALK-IN',
    address: lead?.address || '',
    auditNotes: lead?.auditNotes || '',
    verifiedNumbers: lead?.verifiedNumbers || '',
    bestTimeToContact: lead?.bestTimeToContact || '',
    script: lead?.script || '',
    lastCalledAt: lead?.lastCalledAt || '',
    nextFollowUpAt: lead?.nextFollowUpAt || '',
    callNotes: lead?.callNotes || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData as Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>);
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-surface-elevated border border-border w-full sm:max-w-2xl sm:rounded-lg h-[95vh] sm:h-auto sm:max-h-[90vh] overflow-auto animate-slide-in-bottom sm:animate-scale-in">
        <div className="sticky top-0 bg-surface-elevated border-b border-border p-4 sm:p-6 flex justify-between items-center">
          <h2 className="text-base sm:text-lg font-semibold">
            {lead ? 'Edit Lead' : 'Add Lead'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-muted hover:text-text -mr-2"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-4 sm:p-6">

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="section-label block mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full px-0 py-2 input-field"
                  placeholder="Contact name"
                />
              </div>
              <div>
                <label className="section-label block mb-1">Company *</label>
                <input
                  type="text"
                  required
                  value={formData.company}
                  onChange={(e) => handleChange('company', e.target.value)}
                  className="w-full px-0 py-2 input-field"
                  placeholder="Company name"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="section-label block mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full px-0 py-2 input-field"
                  placeholder="email@example.com"
                />
              </div>
              <div>
                <label className="section-label block mb-1">Phone *</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full px-0 py-2 input-field"
                  placeholder="+91 xxxxxxxxxxx"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="proposal">Proposal</option>
                  <option value="negotiation">Negotiation</option>
                  <option value="won">Won</option>
                  <option value="lost">Lost</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
                <select
                  value={formData.source}
                  onChange={(e) => handleChange('source', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="website">Website</option>
                  <option value="referral">Referral</option>
                  <option value="social">Social Media</option>
                  <option value="event">Event</option>
                  <option value="cold_call">Cold Call</option>
                  <option value="email_campaign">Email Campaign</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="section-label block mb-1">Deal Value (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.value}
                  onChange={(e) => handleChange('value', parseInt(e.target.value) || 0)}
                  className="w-full px-0 py-2 input-field font-mono"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="section-label block mb-1">Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  className="w-full px-0 py-2 input-field"
                  placeholder="City, India"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="section-label block mb-1">PIN Code</label>
                <input
                  type="text"
                  value={formData.pinCode}
                  onChange={(e) => handleChange('pinCode', e.target.value)}
                  className="w-full px-0 py-2 input-field"
                  placeholder="600040"
                />
              </div>
              <div>
                <label className="section-label block mb-1">Sector</label>
                <input
                  type="text"
                  value={formData.sector}
                  onChange={(e) => handleChange('sector', e.target.value)}
                  className="w-full px-0 py-2 input-field"
                  placeholder="Salon & Bridal"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="section-label block mb-1">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => handleChange('priority', e.target.value)}
                  className="w-full px-0 py-2 input-field"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div>
                <label className="section-label block mb-1">Outreach Type</label>
                <select
                  value={formData.outreachType}
                  onChange={(e) => handleChange('outreachType', e.target.value)}
                  className="w-full px-0 py-2 input-field"
                >
                  <option value="WALK-IN">WALK-IN</option>
                  <option value="CALL-TODAY">CALL TODAY</option>
                  <option value="CALL-VISIT">CALL/VISIT</option>
                  <option value="FIRST-VISIT">FIRST VISIT</option>
                  <option value="EMAIL">EMAIL</option>
                </select>
              </div>
            </div>

            <div>
              <label className="section-label block mb-1">Full Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="w-full px-0 py-2 input-field"
                placeholder="2nd Avenue, Anna Nagar, Chennai - 600040"
              />
            </div>

            <div>
              <label className="section-label block mb-1">Verified Numbers</label>
              <input
                type="text"
                value={formData.verifiedNumbers}
                onChange={(e) => handleChange('verifiedNumbers', e.target.value)}
                className="w-full px-0 py-2 input-field"
                placeholder="044-26216611, 9840677033"
              />
            </div>

            <div>
              <label className="section-label block mb-1">Best Time to Contact</label>
              <input
                type="text"
                value={formData.bestTimeToContact}
                onChange={(e) => handleChange('bestTimeToContact', e.target.value)}
                className="w-full px-0 py-2 input-field"
                placeholder="10am-12pm (before lunch rush)"
              />
            </div>

            <div>
              <label className="section-label block mb-1">Sales Script / Pitch</label>
              <textarea
                value={formData.script}
                onChange={(e) => handleChange('script', e.target.value)}
                rows={3}
                className="w-full px-0 py-2 input-field resize-none"
                placeholder="Doctor, ungal clinic Practo-la..."
              />
            </div>

            <div>
              <label className="section-label block mb-1">Audit Notes (Why they need Yugam)</label>
              <textarea
                value={formData.auditNotes}
                onChange={(e) => handleChange('auditNotes', e.target.value)}
                rows={3}
                className="w-full px-0 py-2 input-field resize-none"
                placeholder="Google search gap analysis..."
              />
            </div>

            <div>
              <label className="section-label block mb-1">Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                rows={4}
                className="w-full px-0 py-2 input-field resize-none"
                placeholder="Additional notes..."
              />
            </div>

            {/* Call Tracking Section */}
            <div className="border-t border-border pt-5 mt-5">
              <h3 className="section-label mb-4">Call Tracking</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="section-label block mb-1">Last Called</label>
                  <input
                    type="datetime-local"
                    value={formData.lastCalledAt}
                    onChange={(e) => handleChange('lastCalledAt', e.target.value)}
                    className="w-full px-0 py-2 input-field"
                  />
                </div>
                <div>
                  <label className="section-label block mb-1">Next Follow-up</label>
                  <input
                    type="datetime-local"
                    value={formData.nextFollowUpAt}
                    onChange={(e) => handleChange('nextFollowUpAt', e.target.value)}
                    className="w-full px-0 py-2 input-field"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="section-label block mb-1">Call Notes</label>
                <textarea
                  value={formData.callNotes}
                  onChange={(e) => handleChange('callNotes', e.target.value)}
                  rows={3}
                  className="w-full px-0 py-2 input-field resize-none"
                  placeholder="Notes from last call..."
                />
              </div>
            </div>

            <div className="flex gap-3 pt-5 border-t border-border">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-border text-text hover:border-text-muted transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-brand text-white hover:bg-brand-hover transition-colors"
              >
                {lead ? 'Update Lead' : 'Create Lead'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
