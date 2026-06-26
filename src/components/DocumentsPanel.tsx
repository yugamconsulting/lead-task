import { useState, useRef } from 'react';
import { LeadDocument, User } from '../types';
import { createDocument, deleteDocument, getFileIcon, formatFileSize } from '../utils/documents';

interface DocumentsPanelProps {
  leadId: string;
  documents: LeadDocument[];
  user: User;
  onDocumentAdded: () => void;
}

export default function DocumentsPanel({ leadId, documents, user, onDocumentAdded }: DocumentsPanelProps) {
  const [uploading, setUploading] = useState(false);
  const [documentType, setDocumentType] = useState<LeadDocument['documentType']>('proposal');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setUploading(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      
      const fileType = file.name.split('.').pop()?.toLowerCase() || 'other';
      const validTypes = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'png'];
      const finalType = validTypes.includes(fileType) ? (fileType as any) : 'other';

      createDocument({
        leadId,
        fileName: file.name,
        fileType: finalType,
        fileSize: file.size,
        uploadedBy: user.id,
        uploadedByName: user.name,
        documentType,
        base64Data: base64,
      });

      setUploading(false);
      onDocumentAdded();
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };

    reader.onerror = () => {
      alert('Failed to read file');
      setUploading(false);
    };

    reader.readAsDataURL(file);
  };

  const handleDownload = (doc: LeadDocument) => {
    const link = document.createElement('a');
    link.href = doc.base64Data;
    link.download = doc.fileName;
    link.click();
  };

  const handleDelete = (docId: string) => {
    if (confirm('Delete this document?')) {
      deleteDocument(docId);
      onDocumentAdded();
    }
  };

  return (
    <div className="card-elevated p-4">
      <h3 className="text-lg font-bold text-text mb-4 flex items-center gap-2">
        <span className="text-xl">📎</span>
        Documents & Attachments
      </h3>

      {/* Upload Form */}
      <div className="mb-6 p-4 bg-surface border border-border rounded-lg">
        <div className="flex items-center gap-3 mb-3">
          <select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value as LeadDocument['documentType'])}
            className="px-3 py-2 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand transition-all text-sm"
          >
            <option value="proposal">📋 Proposal</option>
            <option value="contract">📄 Contract</option>
            <option value="brochure">📖 Brochure</option>
            <option value="other">📎 Other</option>
          </select>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileUpload}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.png"
            className="hidden"
            id="doc-upload"
          />
          <label
            htmlFor="doc-upload"
            className={`flex-1 py-2 px-4 text-center rounded-lg cursor-pointer font-semibold transition-all ${
              uploading
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-brand text-white hover:bg-brand-hover'
            }`}
          >
            {uploading ? '⏳ Uploading...' : '📤 Upload Document'}
          </label>
        </div>
        <p className="text-xs text-muted">
          Max file size: 5MB. Supported: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG
        </p>
      </div>

      {/* Documents List */}
      <div className="space-y-3 max-h-96 overflow-auto">
        {documents.length === 0 ? (
          <div className="text-center py-8 text-muted">
            <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">📎</span>
            </div>
            <p className="text-sm">No documents yet</p>
            <p className="text-xs mt-1">Upload proposals, contracts, or brochures</p>
          </div>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center gap-3 p-3 bg-surface-elevated rounded-lg border border-border card-hover-lift"
            >
              <div className="text-3xl">{getFileIcon(doc.fileType)}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text truncate">{doc.fileName}</p>
                <div className="flex items-center gap-2 text-xs text-muted">
                  <span>{formatFileSize(doc.fileSize)}</span>
                  <span>•</span>
                  <span>{doc.documentType === 'proposal' ? '📋' : doc.documentType === 'contract' ? '📄' : '📖'} {doc.documentType}</span>
                  <span>•</span>
                  <span>Uploaded by {doc.uploadedByName}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleDownload(doc)}
                  className="p-2 text-muted hover:text-brand transition-colors"
                  title="Download"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
                {user.role === 'admin' && (
                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="p-2 text-muted hover:text-danger transition-colors"
                    title="Delete"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
