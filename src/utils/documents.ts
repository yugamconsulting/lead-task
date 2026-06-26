import { LeadDocument } from '../types';

const DOCUMENTS_KEY = 'chnleads_documents';

export function getDocuments(): LeadDocument[] {
  const docs = localStorage.getItem(DOCUMENTS_KEY);
  return docs ? JSON.parse(docs) : [];
}

export function saveDocuments(docs: LeadDocument[]): void {
  localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(docs));
}

export function createDocument(doc: Omit<LeadDocument, 'id' | 'uploadedAt'>): LeadDocument {
  const docs = getDocuments();
  const newDoc: LeadDocument = {
    ...doc,
    id: `doc-${Date.now()}`,
    uploadedAt: new Date().toISOString(),
  };
  docs.unshift(newDoc);
  saveDocuments(docs);
  return newDoc;
}

export function getLeadDocuments(leadId: string): LeadDocument[] {
  const docs = getDocuments();
  return docs.filter(d => d.leadId === leadId);
}

export function deleteDocument(docId: string): void {
  const docs = getDocuments();
  saveDocuments(docs.filter(d => d.id !== docId));
}

export function getFileIcon(fileType: string): string {
  const icons: Record<string, string> = {
    'pdf': '📄',
    'doc': '📝',
    'docx': '📝',
    'xls': '📊',
    'xlsx': '📊',
    'jpg': '🖼️',
    'png': '🖼️',
  };
  return icons[fileType] || '📎';
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
