import { useState } from 'react';
import { Lead } from '../types';
import { parseLeadsFromJSON, parseCSVToLeads, ImportResult } from '../utils/importExport';
import PythonExecutor from './PythonExecutor';

interface ImportModalProps {
  onImport: (leads: Lead[]) => void;
  onClose: () => void;
}

export default function ImportModal({ onImport, onClose }: ImportModalProps) {
  const [importMode, setImportMode] = useState<'json' | 'csv' | 'python'>('json');
  const [textInput, setTextInput] = useState('');
  const [fileError, setFileError] = useState('');
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setFileError('');
    setImportResult(null);

    const totalLeads: Lead[] = [];
    let totalSuccess = 0;
    let totalFailed = 0;
    const allErrors: string[] = [];
    let filesProcessed = 0;

    // Handle multiple files
    Array.from(files).forEach((file, fileIndex) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        
        if (importMode === 'json') {
          const { leads, result } = parseLeadsFromJSON(content);
          totalLeads.push(...leads);
          totalSuccess += result.success;
          totalFailed += result.failed;
          allErrors.push(...result.errors.map(e => `File ${fileIndex + 1}: ${e}`));
        } else {
          const { leads, result } = parseCSVToLeads(content);
          totalLeads.push(...leads);
          totalSuccess += result.success;
          totalFailed += result.failed;
          allErrors.push(...result.errors.map(e => `File ${fileIndex + 1}: ${e}`));
        }

        filesProcessed++;
        
        // Import after all files processed
        if (filesProcessed === files.length) {
          setImportResult({
            success: totalSuccess,
            failed: totalFailed,
            errors: allErrors,
          });
          if (totalSuccess > 0) {
            onImport(totalLeads);
          }
        }
      };

      reader.onerror = () => {
        setFileError(`Failed to read file: ${file.name}`);
        filesProcessed++;
      };

      reader.readAsText(file);
    });

    e.target.value = '';
  };

  const handleTextImport = () => {
    setFileError('');
    setImportResult(null);

    if (!textInput.trim()) {
      setFileError('Please enter data or upload a file');
      return;
    }

    if (importMode === 'json') {
      const { leads, result } = parseLeadsFromJSON(textInput);
      setImportResult(result);
      if (result.success > 0) {
        onImport(leads);
        setTextInput('');
      }
    } else if (importMode === 'csv') {
      const { leads, result } = parseCSVToLeads(textInput);
      setImportResult(result);
      if (result.success > 0) {
        onImport(leads);
        setTextInput('');
      }
    }
  };

  const loadSampleJSON = () => {
    const sampleData = [
      {
        name: "Sample Business",
        company: "Sample Company Pvt Ltd",
        email: "contact@samplecompany.in",
        phone: "+91 9876543210",
        status: "new",
        source: "website",
        value: 50000,
        location: "Chennai",
        notes: "Sample lead from import"
      }
    ];
    setTextInput(JSON.stringify(sampleData, null, 2));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-20 z-50 flex items-center justify-center p-4">
      <div className="bg-surface-elevated border border-border max-w-4xl w-full max-h-[90vh] overflow-auto animate-scale-in">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
            <h2 className="text-lg font-semibold">Import Leads</h2>
            <button
              onClick={onClose}
              className="text-muted hover:text-text transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Import Mode Selection - NOW WITH PYTHON */}
          <div className="mb-6">
            <label className="section-label block mb-3">Import Method</label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setImportMode('json')}
                className={`px-4 py-3 border transition-colors ${
                  importMode === 'json'
                    ? 'border-brand bg-brand-subtle text-brand-dark'
                    : 'border-border text-muted hover:border-text-muted'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="font-medium">JSON</span>
                </div>
                <p className="text-xs mt-1 text-muted">Data file</p>
              </button>
              <button
                type="button"
                onClick={() => setImportMode('csv')}
                className={`px-4 py-3 border transition-colors ${
                  importMode === 'csv'
                    ? 'border-brand bg-brand-subtle text-brand-dark'
                    : 'border-border text-muted hover:border-text-muted'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span className="font-medium">CSV</span>
                </div>
                <p className="text-xs mt-1 text-muted">Excel export</p>
              </button>
              <button
                type="button"
                onClick={() => setImportMode('python')}
                className={`px-4 py-3 border transition-colors ${
                  importMode === 'python'
                    ? 'border-brand bg-brand-subtle text-brand-dark'
                    : 'border-border text-muted hover:border-text-muted'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                  <span className="font-medium">Python</span>
                </div>
                <p className="text-xs mt-1 text-muted">Run script</p>
              </button>
            </div>
          </div>

          {/* Python Executor */}
          {importMode === 'python' ? (
            <PythonExecutor onImport={onImport} />
          ) : (
            <>
              {/* File Upload */}
              <div className="mb-6">
                <label className="section-label block mb-2">Option 1: Upload File</label>
                <div className="border border-border border-dashed p-6 text-center hover:border-brand transition-colors rounded-md bg-surface">
                  <input
                    type="file"
                    accept={importMode === 'json' ? '.json' : '.csv'}
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                    multiple={importMode === 'json'}
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <svg className="mx-auto h-10 w-10 text-text-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p className="mt-2 text-sm text-muted">
                      <span className="text-text font-medium">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-muted mt-1 font-mono">
                      {importMode === 'json' ? '*.json files (select multiple)' : '*.csv files'}
                    </p>
                    {importMode === 'json' && (
                      <p className="text-xs text-brand mt-1 font-semibold flex items-center justify-center gap-1">
                        <span>💡</span> Select multiple JSON files to merge!
                      </p>
                    )}
                  </label>
                </div>
              </div>

              {/* Text Input */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <label className="section-label">Option 2: Paste Data</label>
                  {importMode === 'json' && (
                    <button
                      type="button"
                      onClick={loadSampleJSON}
                      className="text-xs text-brand hover:text-brand-dark font-medium"
                    >
                      Load Sample
                    </button>
                  )}
                </div>
                <textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  rows={12}
                  className="w-full px-3 py-2 border border-border font-mono text-xs bg-surface-elevated"
                  placeholder={importMode === 'json' 
                    ? `Paste your JSON array here:

[
  {
    "name": "Business Name",
    "company": "Company Name",
    "email": "contact@business.com",
    "phone": "+91 9876543210",
    "status": "new",
    "value": 50000,
    "location": "Chennai"
  }
]`
                    : `name,company,email,phone,status,value,location
Business,Company,email@example.com,+91 9876543210,new,50000,Chennai`
                  }
                />
              </div>

              {/* Import Button */}
              <button
                type="button"
                onClick={handleTextImport}
                className="w-full px-4 py-2.5 btn-primary font-medium flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Import {importMode.toUpperCase()} Data
              </button>

              {/* Results */}
              {importResult && (
                <div className={`mt-6 p-4 border rounded-md ${
                  importResult.failed === 0 ? 'border-success bg-success-bg' : 'border-warning bg-warning-bg'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <svg className={`w-4 h-4 ${
                      importResult.failed === 0 ? 'text-success' : 'text-warning'
                    }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h3 className="font-medium">Import Results</h3>
                  </div>
                  <div className="flex gap-4 text-sm font-mono">
                    <span className="text-success">✓ {importResult.success} imported</span>
                    {importResult.failed > 0 && (
                      <span className="text-warning">⚠ {importResult.failed} failed</span>
                    )}
                  </div>
                  {importResult.errors.length > 0 && (
                    <div className="mt-3 max-h-40 overflow-auto text-xs text-muted bg-surface-elevated p-2 rounded border border-border">
                      {importResult.errors.map((error, i) => (
                        <div key={i} className="py-1.5 border-b border-border-light last:border-0">
                          • {error}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Error Message */}
          {fileError && (
            <div className="mt-6 p-4 border border-danger bg-danger-bg rounded-md">
              <div className="flex items-center gap-2 text-danger">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">{fileError}</span>
              </div>
            </div>
          )}

          {/* Close Button */}
          <div className="flex gap-3 pt-6 mt-6 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
