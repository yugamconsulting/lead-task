import { useState } from 'react';
import { Lead, LeadSource } from '../types';
import { checkForDuplicates } from '../utils/duplicateDetection';

const COUNTRY_CODES = [
  { code: '+91', country: '🇮 India', mask: '##########' },
  { code: '+1', country: '🇺🇸 USA/Canada', mask: '##########' },
  { code: '+44', country: '🇬 UK', mask: '##########' },
  { code: '+61', country: '🇦🇺 Australia', mask: '#########' },
  { code: '+971', country: '🇦🇪 UAE', mask: '#######' },
  { code: '+966', country: '🇸🇦 Saudi Arabia', mask: '#######' },
  { code: '+65', country: '🇸 Singapore', mask: '#######' },
  { code: '+60', country: '🇲 Malaysia', mask: '########' },
  { code: '+92', country: '🇵🇰 Pakistan', mask: '#########' },
  { code: '+880', country: '🇧🇩 Bangladesh', mask: '########' },
  { code: '+94', country: '🇱🇰 Sri Lanka', mask: '#######' },
  { code: '+977', country: '🇳 Nepal', mask: '########' },
  { code: '+960', country: '🇲🇻 Maldives', mask: '#######' },
  { code: '+968', country: '🇴 Oman', mask: '#######' },
  { code: '+974', country: '🇶 Qatar', mask: '#######' },
  { code: '+965', country: '🇰🇼 Kuwait', mask: '#######' },
  { code: '+973', country: '🇧🇭 Bahrain', mask: '#######' },
  { code: '+254', country: '🇰🇪 Kenya', mask: '########' },
  { code: '+234', country: '🇳🇬 Nigeria', mask: '########' },
  { code: '+27', country: '🇿 South Africa', mask: '########' },
  { code: '+256', country: '🇺🇬 Uganda', mask: '########' },
  { code: '+255', country: '🇹🇿 Tanzania', mask: '########' },
];

interface QuickAddLeadModalProps {
  onSave: (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onClose: () => void;
}

interface QuickAddLeadModalProps {
  onSave: (leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onClose: () => void;
  allLeads?: Lead[];
}

export default function QuickAddLeadModal({ onSave, onClose, allLeads = [] }: QuickAddLeadModalProps) {
  const [countryCode, setCountryCode] = useState('+91');
  const [formData, setFormData] = useState({
    company: '',
    phone: '',
    source: 'cold_call' as LeadSource,
  });
  const [duplicateWarning, setDuplicateWarning] = useState<{
    isDuplicate: boolean;
    existingLead?: Lead;
    matchType: string;
    confidence: number;
  } | null>(null);

  const checkDuplicate = () => {
    if (!allLeads || allLeads.length === 0) return;
    
    const newLead = {
      name: formData.company,
      company: formData.company,
      phone: `${countryCode} ${formData.phone}`,
      email: `${formData.company.toLowerCase().replace(/[^a-z0-9]/g, '.')}@gmail.com`,
    };
    
    const duplicate = checkForDuplicates(newLead, allLeads);
    setDuplicateWarning(duplicate.isDuplicate ? {
      isDuplicate: true,
      existingLead: duplicate.existingLead,
      matchType: duplicate.matchType,
      confidence: duplicate.confidence,
    } : null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check for duplicates first
    if (!duplicateWarning) {
      checkDuplicate();
      return;
    }
    
    // If duplicate exists but user confirms, save anyway
    onSave({
      name: formData.company,
      company: formData.company,
      email: `${formData.company.toLowerCase().replace(/[^a-z0-9]/g, '.')}@gmail.com`,
      phone: `${countryCode} ${formData.phone}`,
      status: 'new',
      source: formData.source,
      value: 0,
      location: '',
      notes: 'Quick add - details to be updated after research',
      pinCode: '',
      sector: '',
      priority: 'Medium',
      outreachType: 'CALL-VISIT',
      address: '',
      verifiedNumbers: `${countryCode} ${formData.phone}`,
      bestTimeToContact: '',
      script: '',
      auditNotes: '',
      assignedTo: '',
    });
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-surface-elevated border border-border w-full max-w-md rounded-lg shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
            <div>
              <h2 className="text-xl font-bold text-text flex items-center gap-2">
                <span className="text-2xl">⚡</span>
                Quick Add Lead
              </h2>
              <p className="text-muted text-sm mt-1">Add in 30 seconds, edit details later</p>
            </div>
            <button onClick={onClose} className="text-muted hover:text-text transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Company Name */}
            <div>
              <label className="section-label block mb-2">
                Company / Business Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="w-full px-4 py-3 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all text-lg"
                placeholder="e.g., Jean Claude Biguine Salon"
                required
                autoFocus
              />
            </div>

            {/* Contact Number with Country Code */}
            <div>
              <label className="section-label block mb-2">
                Contact Number <span className="text-danger">*</span>
              </label>
              <div className="flex gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-36 px-2 py-3 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all text-sm font-medium bg-white"
                >
                  {COUNTRY_CODES.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.code} {country.country}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '') })}
                  className="flex-1 px-4 py-3 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all text-lg font-mono"
                  placeholder="9876543210"
                  maxLength={10}
                  required
                />
              </div>
            </div>

            {/* Lead Source */}
            <div>
              <label className="section-label block mb-2">
                Lead Source <span className="text-danger">*</span>
              </label>
              <select
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value as LeadSource })}
                onBlur={checkDuplicate}
                className="w-full px-4 py-3 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all text-lg"
                required
              >
                <option value="cold_call">❄️ Cold Call</option>
                <option value="website">🌐 Website Inquiry</option>
                <option value="referral">🤝 Referral</option>
                <option value="social">📱 Social Media</option>
                <option value="event">🎯 Event / Exhibition</option>
                <option value="email_campaign">✉️ Email Campaign</option>
                <option value="other">📌 Other</option>
              </select>
            </div>

            {/* Duplicate Warning */}
            {duplicateWarning && (
              <div className="bg-warning-bg border border-warning rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div className="flex-1">
                    <p className="font-bold text-warning mb-2">Potential Duplicate Detected!</p>
                    <p className="text-sm text-text mb-2">
                      Similar lead already exists: <strong>{duplicateWarning.existingLead?.name}</strong> ({duplicateWarning.existingLead?.company})
                    </p>
                    <p className="text-xs text-muted mb-3">
                      Match type: {duplicateWarning.matchType} ({duplicateWarning.confidence}% confidence)
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setDuplicateWarning(null)}
                        className="px-3 py-1.5 bg-warning text-white rounded-lg text-sm font-semibold hover:bg-warning/80"
                      >
                        Add Anyway
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ company: '', phone: '', source: 'cold_call' });
                          setDuplicateWarning(null);
                        }}
                        className="px-3 py-1.5 border border-border rounded-lg text-sm hover:bg-surface"
                      >
                        Cancel & Edit
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <span className="font-bold">ℹ️ Note:</span> Lead will be created with status <strong>"New"</strong>. 
                After you contact the lead, change status to <strong>"Contacted"</strong> in Edit.
                You can add all other details (email, address, notes, etc.) later by clicking Edit.
              </p>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-3 pt-4 border-t border-border">
              <button
                type="submit"
                className="flex-1 py-3 bg-gradient-to-r from-brand to-brand-hover text-white rounded-lg hover:shadow-lg transition-all font-bold flex items-center justify-center gap-2 card-hover-lift"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Create Lead
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 border-2 border-border rounded-lg hover:bg-surface transition-all font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
