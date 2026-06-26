import { useState } from 'react';
import { Lead, CallLog } from '../types';
import { createCallLog } from '../utils/callLogs';

interface CallLogModalProps {
  lead: Lead;
  userId: string;
  userName: string;
  onClose: () => void;
  onLogSaved: () => void;
}

export default function CallLogModal({ lead, userId, userName, onClose, onLogSaved }: CallLogModalProps) {
  const [formData, setFormData] = useState({
    contactPerson: '',
    designation: '',
    callType: 'OUTBOUND' as CallLog['callType'],
    callOutcome: 'CALL_BACK' as CallLog['callOutcome'],
    feedback: '',
    duration: '',
    nextFollowUpDate: '',
    nextFollowUpTime: '',
    proposalRequired: false,
    profileSent: false,
    meetingDate: '',
    meetingTime: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    createCallLog({
      leadId: lead.id,
      userId,
      userName,
      callDate: new Date().toISOString().split('T')[0],
      callTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      duration: formData.duration,
      contactPerson: formData.contactPerson,
      designation: formData.designation,
      callType: formData.callType,
      callOutcome: formData.callOutcome,
      feedback: formData.feedback,
      nextFollowUpDate: formData.nextFollowUpDate || undefined,
      nextFollowUpTime: formData.nextFollowUpTime || undefined,
      proposalRequired: formData.proposalRequired,
      profileSent: formData.profileSent,
      meetingDate: formData.meetingDate || undefined,
      meetingTime: formData.meetingTime || undefined,
    } as Omit<CallLog, 'id' | 'createdAt'>);

    onLogSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-surface-elevated border border-border w-full max-w-3xl max-h-[90vh] overflow-auto rounded-lg shadow-xl animate-scale-in" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
            <div>
              <h2 className="text-2xl font-bold text-text flex items-center gap-3">
                <span className="text-3xl">📞</span>
                Log Call - {lead.name}
              </h2>
              <p className="text-muted text-sm mt-1">{lead.company}</p>
            </div>
            <button onClick={onClose} className="text-muted hover:text-text transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Call Details */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="section-label block mb-2">Contact Person Name *</label>
                <input
                  type="text"
                  value={formData.contactPerson}
                  onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                  className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                  placeholder="e.g., Rajesh Kumar"
                  required
                />
              </div>
              <div>
                <label className="section-label block mb-2">Designation</label>
                <input
                  type="text"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                  placeholder="e.g., Owner, Manager"
                />
              </div>
            </div>

            {/* Call Type & Outcome */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="section-label block mb-2">Call Type</label>
                <select
                  value={formData.callType}
                  onChange={(e) => setFormData({ ...formData, callType: e.target.value as CallLog['callType'] })}
                  className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                >
                  <option value="OUTBOUND">📤 Outbound (We called)</option>
                  <option value="INBOUND">📥 Inbound (They called)</option>
                </select>
              </div>
              <div>
                <label className="section-label block mb-2">Call Outcome *</label>
                <select
                  value={formData.callOutcome}
                  onChange={(e) => setFormData({ ...formData, callOutcome: e.target.value as CallLog['callOutcome'] })}
                  className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                  required
                >
                  <option value="INTERESTED">✅ Interested</option>
                  <option value="NOT_INTERESTED">❌ Not Interested</option>
                  <option value="CALL_BACK"> Call Back Requested</option>
                  <option value="PROFILE_REQUESTED">📄 Profile Requested</option>
                  <option value="PROPOSAL_REQUESTED">📋 Proposal Requested</option>
                  <option value="MEETING_SCHEDULED">🤝 Meeting Scheduled</option>
                  <option value="WON"> Won (Converted)</option>
                  <option value="LOST">😞 Lost</option>
                </select>
              </div>
            </div>

            {/* Call Duration */}
            <div>
              <label className="section-label block mb-2">Call Duration (minutes)</label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="w-full md:w-1/3 px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                placeholder="e.g., 5"
                min="1"
              />
            </div>

            {/* Feedback */}
            <div>
              <label className="section-label block mb-2">Call Feedback / Discussion Summary *</label>
              <textarea
                value={formData.feedback}
                onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
                rows={4}
                className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all resize-none"
                placeholder="What was discussed? Key points, objections, interest level, budget mentioned, etc."
                required
              />
            </div>

            {/* Action Items */}
            <div className="bg-surface border border-border rounded-lg p-4">
              <h3 className="font-bold text-text mb-4 flex items-center gap-2">
                <span className="text-xl">📌</span>
                Action Items & Next Steps
              </h3>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="proposalRequired"
                    checked={formData.proposalRequired}
                    onChange={(e) => setFormData({ ...formData, proposalRequired: e.target.checked })}
                    className="w-5 h-5 rounded border-border text-brand focus:ring-brand"
                  />
                  <label htmlFor="proposalRequired" className="text-sm text-text cursor-pointer">
                    📋 Proposal Required
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="profileSent"
                    checked={formData.profileSent}
                    onChange={(e) => setFormData({ ...formData, profileSent: e.target.checked })}
                    className="w-5 h-5 rounded border-border text-brand focus:ring-brand"
                  />
                  <label htmlFor="profileSent" className="text-sm text-text cursor-pointer">
                    📄 Profile Sent
                  </label>
                </div>
              </div>

              {/* Next Follow-up */}
              <div className="border-t border-border pt-4 mt-4">
                <h4 className="font-semibold text-text mb-3">Next Follow-up</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="section-label block mb-1">Date</label>
                    <input
                      type="date"
                      value={formData.nextFollowUpDate}
                      onChange={(e) => setFormData({ ...formData, nextFollowUpDate: e.target.value })}
                      className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                    />
                  </div>
                  <div>
                    <label className="section-label block mb-1">Time</label>
                    <input
                      type="time"
                      value={formData.nextFollowUpTime}
                      onChange={(e) => setFormData({ ...formData, nextFollowUpTime: e.target.value })}
                      className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Meeting Details */}
              {(formData.callOutcome === 'MEETING_SCHEDULED' || formData.proposalRequired) && (
                <div className="border-t border-border pt-4 mt-4">
                  <h4 className="font-semibold text-text mb-3">Meeting / Proposal Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="section-label block mb-1">Meeting Date</label>
                      <input
                        type="date"
                        value={formData.meetingDate}
                        onChange={(e) => setFormData({ ...formData, meetingDate: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                      />
                    </div>
                    <div>
                      <label className="section-label block mb-1">Meeting Time</label>
                      <input
                        type="time"
                        value={formData.meetingTime}
                        onChange={(e) => setFormData({ ...formData, meetingTime: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-3 pt-4 border-t border-border">
              <button
                type="submit"
                className="flex-1 py-3 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold flex items-center justify-center gap-2 card-hover-lift"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                Save Call Log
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
