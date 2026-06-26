import { useState } from 'react';
import { executePythonCode, transformPythonDataToLeads, PythonExecutionResult } from '../utils/pythonExecutor';
import { Lead } from '../types';

interface PythonExecutorProps {
  onImport: (leads: Lead[]) => void;
}

export default function PythonExecutor({ onImport }: PythonExecutorProps) {
  const [pythonCode, setPythonCode] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<PythonExecutionResult | null>(null);

  const loadSampleCode = () => {
    setPythonCode(`# CHN Leads - Python Script Example
# This script processes leads and creates a leads list

leads = [
    {
        "name": "Jean Claude Biguine",
        "company": "JCB Salon Anna Nagar",
        "email": "contact@jcbsalon.com",
        "phone": "044-26216611",
        "status": "new",
        "source": "cold_call",
        "value": 7000,
        "location": "Anna Nagar",
        "notes": "Premium French chain salon"
    },
    {
        "name": "Vignesh Dental Hospital",
        "company": "Vignesh Dental",
        "email": "info@vigneshdental.com",
        "phone": "044-26209181",
        "status": "new",
        "value": 8000,
        "location": "Anna Nagar"
    },
    {
        "name": "Archana Restaurant",
        "company": "Archana Restaurant Mogappair",
        "email": "archana@gmail.com",
        "phone": "044-28270698",
        "status": "new",
        "value": 5500,
        "location": "Mogappair West"
    }
]

# The app will automatically detect the 'leads' variable`);
  };

  const handleExecute = async () => {
    if (!pythonCode.trim()) {
      setExecutionResult({
        success: false,
        error: 'Please enter Python code',
      });
      return;
    }

    // Validate: Check for bash/shell commands (line-start anchored)
    const bashPatterns = [
      /^bash\s/m,
      /^cat\s*<<\s*['"]?PYEOF['"]?/m,
      /^python3\s+/m,
      /^>\s*\/home\//m,
      /^>\s*\.\//m,
    ];

    const hasBashCommand = bashPatterns.some(pattern => pattern.test(pythonCode));
    
    if (hasBashCommand) {
      setExecutionResult({
        success: false,
        error: '❌ Bash/shell commands detected!\n\nPlease paste ONLY the leads = [...] list.',
      });
      return;
    }

    // Validate: Check for Excel code (openpyxl) - line-start anchored
    const excelPatterns = [
      /^ws\s*=\s*wb/m,
      /^wb\.save/m,
      /^ws\.cell/m,
      /^from openpyxl/m,
      /^import openpyxl/m,
      /^Workbook\(/m,
      /^PatternFill\(/m,
      /^Font\(/m,
      /^Border\(/m,
      /^Alignment\(/m,
      /^create_sheet/m,
      /^freeze_panes/m,
      /^row_dimensions/m,
      /^column_dimensions/m,
      /^merge_cells/m,
    ];
    
    const hasExcelCode = excelPatterns.some(pattern => pattern.test(pythonCode));
    
    if (hasExcelCode) {
      setExecutionResult({
        success: false,
        error: '❌ Excel code detected!\n\nYou pasted code AFTER the leads list.\n\n✅ STOP at the closing bracket ]\n\n📍 Paste ONLY from "leads = [" to the closing "]"',
      });
      return;
    }

    setIsExecuting(true);
    setExecutionResult(null);

    const result = await executePythonCode(pythonCode);
    setExecutionResult(result);
    setIsExecuting(false);

    if (result.success && result.data) {
      const leads = transformPythonDataToLeads(result.data);
      onImport(leads);
    }
  };

  return (
    <div className="space-y-4">
      {/* Pyodide Status */}
      <div className="p-3 bg-surface border border-border rounded-md">
        <div className="flex items-center gap-2 text-xs">
          <div className={`w-2 h-2 rounded-full ${isExecuting ? 'bg-warning animate-pulse' : 'bg-success'}`}></div>
          <span className="text-muted">
            {isExecuting ? 'Executing Python...' : 'Python runtime ready'}
          </span>
        </div>
      </div>

      {/* CRITICAL WARNING */}
      <div className="p-4 bg-danger-bg border border-danger rounded-md">
        <div className="flex items-start gap-3">
          <svg className="w-5 h-5 text-danger flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div className="flex-1">
            <h3 className="font-semibold text-danger mb-3">📍 Copy ONLY the leads List</h3>
            
            <div className="space-y-3 text-xs">
              <div className="bg-surface-elevated border border-border rounded p-3">
                <p className="font-semibold text-text mb-2">Step 1: Find where it starts</p>
                <code className="text-[10px] text-brand block">leads = [</code>
              </div>
              
              <div className="bg-surface-elevated border border-border rounded p-3">
                <p className="font-semibold text-text mb-2">Step 2: Find where it ends (line ~363)</p>
                <code className="text-[10px] text-success block">
  (100,"Hearing Aid — Anna Nagar",...,"WALK-IN"),
]
&lt;-- STOP HERE! Copy up to this ]
                </code>
              </div>
              
              <div className="bg-danger-bg/30 border border-danger/30 rounded p-3">
                <p className="font-semibold text-danger mb-1">❌ DO NOT copy anything after the ]:</p>
                <code className="text-[9px] text-danger block whitespace-pre">
# ── SHEET 1: MASTER LEADS ──
ws = wb.active
wb.save(...)
                </code>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Code Editor */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="section-label">Python Code</label>
          <button
            type="button"
            onClick={loadSampleCode}
            className="text-xs text-brand hover:text-brand-dark font-medium"
          >
            Load Sample Code
          </button>
        </div>
        <textarea
          value={pythonCode}
          onChange={(e) => setPythonCode(e.target.value)}
          rows={16}
          className="w-full px-3 py-2 border border-border font-mono text-xs bg-surface-elevated"
          placeholder={`# Paste your Python code here
# Make sure it creates a 'leads' variable with your data

leads = [
    {
        "name": "Business Name",
        "company": "Company Name",
        "email": "contact@business.com",
        "phone": "+91 9876543210",
        "status": "new",
        "value": 50000,
        "location": "Chennai"
    }
]`}
          spellCheck={false}
        />
        <div className="space-y-2 text-xs text-muted mt-2">
          <p>
            💡 Your code must create a variable named <code className="bg-surface-elevated px-1.5 py-0.5 rounded">leads</code>
          </p>
          <p className="text-warning">
            ⚠️ Remove special characters like — ' ' from print statements
          </p>
        </div>
      </div>

      {/* Execute Button */}
      <button
        type="button"
        onClick={handleExecute}
        disabled={isExecuting || !pythonCode.trim()}
        className={`w-full px-4 py-2.5 btn-primary font-medium flex items-center justify-center gap-2 ${
          isExecuting || !pythonCode.trim() ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      >
        {isExecuting ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Executing Python...
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Run Python Code
          </>
        )}
      </button>

      {/* Execution Results */}
      {executionResult && (
        <div className={`p-4 border rounded-md ${
          executionResult.success 
            ? 'border-success bg-success-bg' 
            : 'border-danger bg-danger-bg'
        }`}>
          <div className="flex items-center gap-2 mb-2">
            {executionResult.success ? (
              <svg className="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-4 h-4 text-danger" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
            <h3 className="font-medium">
              {executionResult.success ? 'Python Executed Successfully' : 'Execution Failed'}
            </h3>
          </div>
          
          {executionResult.output && (
            <div className="mt-2 text-xs font-mono text-muted bg-surface-elevated p-2 rounded">
              <p className="text-[10px] text-muted mb-1">Output:</p>
              {executionResult.output}
            </div>
          )}
          
          {executionResult.error && (
            <div className="mt-2 text-xs text-danger bg-surface-elevated p-2 rounded">
              <p className="text-[10px] text-danger mb-1">Error:</p>
              {executionResult.error}
            </div>
          )}
          
          {executionResult.success && executionResult.data && (
            <div className="mt-2 text-xs text-success">
              ✓ {executionResult.data.length} leads extracted
            </div>
          )}
        </div>
      )}

      {/* Help Section */}
      <div className="mt-6 p-4 bg-surface border border-border rounded-md">
        <h3 className="font-medium mb-3 text-sm">📝 Python Code Requirements</h3>
        
        <div className="space-y-3 text-xs text-muted">
          <div className="flex items-start gap-2">
            <span className="text-brand font-bold">✓</span>
            <p>Supports both <strong>dictionaries</strong> and <strong>tuples</strong></p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-brand font-bold">✓</span>
            <p>Automatically cleans special characters</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-brand font-bold">✓</span>
            <p>Removes Excel/print code automatically</p>
          </div>
        </div>

        <div className="mt-4 p-3 bg-surface-elevated border border-border rounded">
          <p className="text-[10px] font-semibold text-muted mb-2">Tuple Format Supported:</p>
          <code className="text-[9px] text-muted block">
            leads = [(id, name, area, pin, sector, notes, address, phone, value, source, audit, priority, outreach)]
          </code>
        </div>

        <div className="mt-4 p-3 bg-warning-bg/30 border border-warning/30 rounded">
          <p className="text-[10px] font-semibold text-warning mb-2">⚠️ Common Errors:</p>
          <ul className="text-[10px] text-muted space-y-1">
            <li>• Remove em-dashes (—) from print statements</li>
            <li>• Remove or comment out print() statements</li>
            <li>• Use ASCII quotes (") not curly quotes (' ')</li>
          </ul>
        </div>

        <div className="mt-4 p-3 bg-surface-elevated border border-border rounded">
          <p className="text-[10px] font-semibold text-muted mb-2">✓ Supported Libraries:</p>
          <div className="flex flex-wrap gap-2 text-[10px]">
            <span className="px-2 py-1 bg-brand-subtle text-brand-dark rounded">json</span>
            <span className="px-2 py-1 bg-brand-subtle text-brand-dark rounded">csv</span>
            <span className="px-2 py-1 bg-brand-subtle text-brand-dark rounded">re</span>
            <span className="px-2 py-1 bg-brand-subtle text-brand-dark rounded">datetime</span>
          </div>
          <p className="text-[10px] text-muted mt-2">
            ✗ Not available: openpyxl, pandas (use CSV instead)
          </p>
        </div>
      </div>
    </div>
  );
}
