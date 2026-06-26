import { memo } from 'react';
import { Lead, LeadStatus, LeadSource, FilterState } from '../types';
import { usePagination } from '../hooks/usePagination';

interface LeadListProps {
  leads: Lead[];
  filters: FilterState;
  onFilterChange: (key: keyof FilterState, value: string) => void;
  onEdit: (lead: Lead) => void;
  onView: (lead: Lead) => void;
  onStatusChange: (leadId: string, status: LeadStatus) => void;
  onAssign: (leadId: string, userId: string | null) => void;
  onSelfAssign: (leadId: string) => void;
  statusStyles: Record<LeadStatus, string>;
  sourceLabels: Record<LeadSource, string>;
  currentUserId: string;
  userRole: 'admin' | 'intern';
  selectedLeadIds: string[];
  onToggleSelection: (leadId: string) => void;
  onSelectAll: () => void;
}

const STATUS_OPTIONS: LeadStatus[] = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
const SOURCE_OPTIONS: LeadSource[] = ['website', 'referral', 'social', 'event', 'cold_call', 'email_campaign', 'other'];

export default memo(function LeadList({
  leads,
  filters,
  onFilterChange,
  onEdit,
  onView,
  onStatusChange,
  statusStyles,
  sourceLabels,
}: LeadListProps) {
  const {
    currentPage,
    totalPages,
    paginatedData,
    goToPage,
    nextPage,
    prevPage,
    hasNextPage,
    hasPrevPage,
  } = usePagination({ data: leads, itemsPerPage: 100 });

  return (
    <div className="space-y-3 sm:space-y-0">
      {/* Filters - Stack on mobile */}
      <div className="border border-border p-3 sm:p-4">
        <div className="flex flex-col gap-3">
          {/* Search - Full width on mobile */}
          <div>
            <input
              type="text"
              placeholder="Search by name, company, email..."
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
              className="w-full px-3 py-2.5 input-field text-sm"
            />
          </div>

          {/* Filters Row 1 */}
          <div className="flex gap-2">
            {/* Status Filter */}
            <select
              value={filters.status}
              onChange={(e) => onFilterChange('status', e.target.value)}
              className="flex-1 px-3 py-2 border border-border bg-surface-elevated text-xs sm:text-sm"
            >
              <option value="all">All Status</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            {/* Source Filter */}
            <select
              value={filters.source}
              onChange={(e) => onFilterChange('source', e.target.value)}
              className="flex-1 px-3 py-2 border border-border bg-surface-elevated text-xs sm:text-sm"
            >
              <option value="all">All Source</option>
              {SOURCE_OPTIONS.map((source) => (
                <option key={source} value={source}>
                  {sourceLabels[source]}
                </option>
              ))}
            </select>
          </div>

          {/* Filters Row 2 - Sector & Location */}
          <div className="flex gap-2">
            {/* Sector Filter */}
            <select
              value={filters.sector}
              onChange={(e) => onFilterChange('sector', e.target.value)}
              className="flex-1 px-3 py-2 border border-border bg-surface-elevated text-xs sm:text-sm"
            >
              <option value="">All Sectors</option>
              {Array.from(new Set(leads.map(l => l.sector).filter(Boolean))).map(sector => (
                <option key={sector} value={sector}>
                  {sector}
                </option>
              ))}
            </select>

            {/* Location Filter */}
            <select
              value={filters.location}
              onChange={(e) => onFilterChange('location', e.target.value)}
              className="flex-1 px-3 py-2 border border-border bg-surface-elevated text-xs sm:text-sm"
            >
              <option value="">All Locations</option>
              {Array.from(new Set(leads.map(l => l.location).filter(Boolean))).map(location => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 text-[10px] sm:text-xs text-muted font-mono">
          {leads.length} lead{leads.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Leads - Card view on mobile, table on desktop */}
      <div className="border border-border mt-0">
        {/* Mobile Card View */}
        <div className="block lg:hidden divide-y divide-border-light">
          {leads.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-10 w-10 text-border mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-muted text-sm">No leads found</p>
            </div>
          ) : (
            leads.map((lead) => (
              <div key={lead.id} className="p-4 hover:bg-surface transition-colors">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-text truncate">{lead.name}</p>
                    <p className="text-muted text-xs truncate">{lead.company}</p>
                  </div>
                  <select
                    value={lead.status}
                    onChange={(e) => onStatusChange(lead.id, e.target.value as LeadStatus)}
                    className={`px-2 py-1 text-[10px] font-mono uppercase border cursor-pointer flex-shrink-0 ml-2
                      ${statusStyles[lead.status]}`}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
                
                {/* Contact Info */}
                <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                  <div className="min-w-0">
                    <p className="text-muted truncate">{lead.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-success">₹{lead.value.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="text-muted">{lead.phone}</div>
                  <div className="text-right text-muted">{lead.location || '—'}</div>
                </div>
                
                {/* Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-border-light">
                  <div className="flex gap-1">
                    {/* WhatsApp Button */}
                    <a
                      href={`https://wa.me/91${lead.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative p-2 text-green-600 hover:text-green-700 transition-all duration-200 card-hover-lift rounded-lg hover:bg-green-50"
                      aria-label="WhatsApp"
                      title="Open WhatsApp"
                    >
                      <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                      </svg>
                    </a>
                    {/* Call Button */}
                    <a
                      href={`tel:${lead.phone}`}
                      className="group relative p-2 text-blue-600 hover:text-blue-700 transition-all duration-200 card-hover-lift rounded-lg hover:bg-blue-50"
                      aria-label="Call"
                      title="Call Lead"
                    >
                      <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </a>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => onView(lead)}
                      className="group relative p-2 text-muted hover:text-brand transition-all duration-200 card-hover-lift rounded-lg hover:bg-brand-subtle"
                      aria-label="View Lead"
                      title="View Lead Details"
                    >
                      <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => onEdit(lead)}
                      className="group relative p-2 text-muted hover:text-brand transition-all duration-200 card-hover-lift rounded-lg hover:bg-brand-subtle"
                      aria-label="Edit Lead"
                      title="Edit Lead Details"
                    >
                      <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        
        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="table-base">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Contact</th>
                <th>Last Called</th>
                <th>Next Follow-up</th>
                <th>Status</th>
                <th className="text-right">Value</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-muted py-12">
                    <p className="text-sm">No leads found</p>
                  </td>
                </tr>
              ) : (
                paginatedData.map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <div>
                        <p className="font-medium text-text">{lead.name}</p>
                        <p className="text-muted text-sm">{lead.company}</p>
                      </div>
                    </td>
                    <td>
                      <div className="text-sm">
                        <div className="flex items-center gap-1 mb-1">
                          <a href={`tel:${lead.phone}`} className="text-blue-600 hover:text-blue-700 hover:underline">
                            {lead.phone}
                          </a>
                          <a href={`https://wa.me/91${lead.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-green-600 hover:text-green-700">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                            </svg>
                          </a>
                        </div>
                        <p className="text-muted">{lead.email}</p>
                      </div>
                    </td>
                    <td>
                      {lead.lastCalledAt ? (
                        <p className="text-sm text-muted">
                          {new Date(lead.lastCalledAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                        </p>
                      ) : (
                        <span className="text-muted text-sm">—</span>
                      )}
                    </td>
                    <td>
                      {lead.nextFollowUpAt ? (
                        <p className={`text-sm ${new Date(lead.nextFollowUpAt) < new Date() ? 'text-danger font-semibold' : 'text-muted'}`}>
                          {new Date(lead.nextFollowUpAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      ) : (
                        <span className="text-muted text-sm">—</span>
                      )}
                    </td>
                    <td>
                      <select
                        value={lead.status}
                        onChange={(e) => onStatusChange(lead.id, e.target.value as LeadStatus)}
                        className={`px-2 py-1 text-xs font-mono uppercase border cursor-pointer
                          ${statusStyles[lead.status]}`}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                    <td className="text-right font-mono">₹{lead.value.toLocaleString('en-IN')}</td>
                    <td>
                      <div className="flex gap-1">
                        <button
                          onClick={() => onView(lead)}
                          className="group relative p-2 text-muted hover:text-brand transition-all duration-200 card-hover-lift rounded-lg hover:bg-brand-subtle"
                          aria-label="View Lead"
                          title="View Lead Details"
                        >
                          <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-text text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">View</span>
                        </button>
                        <button
                          onClick={() => onEdit(lead)}
                          className="group relative p-2 text-muted hover:text-brand transition-all duration-200 card-hover-lift rounded-lg hover:bg-brand-subtle"
                          aria-label="Edit Lead"
                          title="Edit Lead Details"
                        >
                          <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          <span className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-text text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">Edit</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <div className="text-sm text-muted">
              Showing page {currentPage} of {totalPages} ({leads.length} leads)
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={prevPage}
                disabled={!hasPrevPage}
                className="px-3 py-1.5 border border-border rounded-lg hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
              >
                ← Previous
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => goToPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === pageNum
                          ? 'bg-brand text-white'
                          : 'border border-border hover:bg-surface'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={nextPage}
                disabled={!hasNextPage}
                className="px-3 py-1.5 border border-border rounded-lg hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
