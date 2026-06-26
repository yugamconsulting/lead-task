import { loadPyodide, type PyodideInterface } from 'pyodide';

let pyodideInstance: PyodideInterface | null = null;

export async function loadPython(): Promise<PyodideInterface> {
  if (pyodideInstance) {
    return pyodideInstance;
  }

  pyodideInstance = await loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.0/full/',
  });

  return pyodideInstance;
}

export interface PythonExecutionResult {
  success: boolean;
  data?: any[];
  error?: string;
  output?: string;
}

export async function executePythonCode(code: string): Promise<PythonExecutionResult> {
  try {
    const pyodide = await loadPython();

    // Aggressively clean the code for browser Python:
    // 1. Remove ALL print statements (special chars cause syntax errors)
    // 2. Remove Excel operations (openpyxl not available)
    // 3. Keep only data structure code
    
    let cleanedCode = code;
    
    // Remove ALL print statements (any variation)
    cleanedCode = cleanedCode.replace(/^.*print\s*\(.*\).*$/gm, '# print removed');
    
    // Remove lines that are just text (like "Done - 100 leads")
    cleanedCode = cleanedCode.replace(/^["']?Done.*$/gm, '# removed');
    
    // Remove wb.save lines (Excel operations won't work in browser)
    cleanedCode = cleanedCode.replace(/^.*wb\.save.*$/gm, '# excel save removed');
    
    // Remove openpyxl imports (not available in browser)
    cleanedCode = cleanedCode.replace(/^.*from openpyxl.*$/gm, '# openpyxl not available');
    cleanedCode = cleanedCode.replace(/^.*import openpyxl.*$/gm, '# openpyxl not available');

    const wrapperCode = `
# -*- coding: utf-8 -*-
import json
import sys
from io import StringIO

# Capture stdout
old_stdout = sys.stdout
sys.stdout = StringIO()

try:
    # Execute cleaned user code
${cleanedCode.split('\n').map(line => '    ' + line).join('\n')}
    
    # Try to find leads data in various common variable names
    leads_data = None
    
    # Check common variable names
    for var_name in ['leads', 'leads_data', 'data', 'leads_list', 'result', 'output']:
        if var_name in globals():
            leads_data = globals()[var_name]
            break
    
    # If no variable found, try to get the last expression result
    if leads_data is None:
        leads_data = locals().get('leads', None)
    
    if leads_data is None:
        print("ERROR: No 'leads' variable found")
        result = {"error": "No leads variable found. Please create a variable named 'leads'."}
    else:
        # Convert to JSON
        result = {"success": True, "data": leads_data}
        
except SyntaxError as e:
    print(f"Syntax Error: {str(e)}")
    result = {"error": f"Syntax Error: {str(e)}"}
except Exception as e:
    print(f"ERROR: {str(e)}")
    result = {"error": str(e)}

# Get captured output
output = sys.stdout.getvalue()
sys.stdout = old_stdout

# Return result as JSON
json.dumps(result)
`;

    const resultJson = await pyodide.runPythonAsync(wrapperCode);
    const result = JSON.parse(resultJson);

    if (result.error) {
      return {
        success: false,
        error: result.error,
        output: result.output,
      };
    }

    return {
      success: true,
      data: result.data,
      output: result.output,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown Python execution error',
    };
  }
}

export function transformPythonDataToLeads(data: any[]): any[] {
  return data.map((item: any) => {
    // Check if it's a tuple/list (array) instead of dictionary
    if (Array.isArray(item)) {
      // Tuple format: (id, name, area, pin, sector, notes, address, phone, value, source, audit, priority, outreach)
      return {
        id: item[0] || '',
        name: item[1] || 'Unknown',
        location: item[2] || '',
        pin: item[3] || '',
        sector: item[4] || '',
        notes: item[5] || '',
        address: item[6] || '',
        phone: item[7] || '',
        value: parseValue(item[8]) || 0,
        source: item[9] || 'other',
        audit: item[10] || '',
        priority: item[11] || '',
        outreach: item[12] || '',
        company: item[1] || 'Unknown Company',
        email: '',
        status: 'new',
      };
    }
    
    // Dictionary format
    return {
      name: item.name || item.business_name || item.Business || item[1] || 'Unknown',
      company: item.company || item.business || item.Company || item.name || 'Unknown Company',
      email: item.email || item.Email || '',
      phone: item.phone || item.Phone || item.telephone || '',
      status: item.status || 'new',
      source: item.source || item.Source || 'other',
      value: parseValue(item.value || item.Value || item.deal_value || item[8]) || 0,
      location: item.location || item.Location || item.area || item.Area || item[2] || '',
      notes: item.notes || item.Notes || item.description || item[5] || '',
      assignedTo: item.assignedTo || item['Assigned To'] || item.assigned_to || '',
    };
  });
}

function parseValue(val: any): number {
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    // Remove ₹, commas, and /mo suffix
    const cleaned = val.replace(/[₹,]/g, '').replace(/\/mo$/, '').trim();
    return parseInt(cleaned) || 0;
  }
  return 0;
}
