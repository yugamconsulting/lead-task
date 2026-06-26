import { useState } from 'react';

export interface CustomField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'checkbox';
  required: boolean;
  options?: string[]; // For select type
  sector?: string; // Optional: apply to specific sector only
}

interface CustomFieldsManagerProps {
  fields: CustomField[];
  onSave: (fields: CustomField[]) => void;
  onClose: () => void;
}

export default function CustomFieldsManager({ fields, onSave, onClose }: CustomFieldsManagerProps) {
  const [localFields, setLocalFields] = useState<CustomField[]>(fields);
  const [editingField, setEditingField] = useState<CustomField | null>(null);

  const handleAddField = () => {
    const newField: CustomField = {
      id: `field-${Date.now()}`,
      name: `field_${localFields.length}`,
      label: 'New Field',
      type: 'text',
      required: false,
    };
    setLocalFields([...localFields, newField]);
    setEditingField(newField);
  };

  const handleUpdateField = (field: CustomField) => {
    setLocalFields(localFields.map(f => f.id === field.id ? field : f));
    setEditingField(null);
  };

  const handleDeleteField = (id: string) => {
    setLocalFields(localFields.filter(f => f.id !== id));
    if (editingField?.id === id) {
      setEditingField(null);
    }
  };

  const handleSave = () => {
    onSave(localFields);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-surface-elevated border border-border w-full max-w-4xl max-h-[90vh] overflow-auto rounded-lg shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-border">
            <div>
              <h2 className="text-2xl font-bold text-text flex items-center gap-2">
                <span className="text-3xl">⚙️</span>
                Custom Fields Manager
              </h2>
              <p className="text-muted text-sm mt-1">Add custom fields to leads</p>
            </div>
            <button onClick={onClose} className="text-muted hover:text-text transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Fields List */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-text">Custom Fields ({localFields.length})</h3>
              <button
                onClick={handleAddField}
                className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Field
              </button>
            </div>

            {localFields.length === 0 ? (
              <div className="text-center py-8 text-muted">
                <p>No custom fields yet</p>
                <p className="text-sm mt-1">Click "Add Field" to create one</p>
              </div>
            ) : (
              <div className="space-y-2">
                {localFields.map((field) => (
                  <div key={field.id} className="flex items-center justify-between p-3 bg-surface border border-border rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">
                        {field.type === 'text' && '📝'}
                        {field.type === 'number' && '🔢'}
                        {field.type === 'date' && '📅'}
                        {field.type === 'select' && '📋'}
                        {field.type === 'textarea' && '📄'}
                        {field.type === 'checkbox' && '☑️'}
                      </span>
                      <div>
                        <p className="font-semibold text-text">{field.label}</p>
                        <p className="text-xs text-muted">{field.type}{field.required ? ' • Required' : ''}{field.sector ? ` • ${field.sector}` : ''}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingField(field)}
                        className="p-2 text-muted hover:text-brand transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteField(field.id)}
                        className="p-2 text-muted hover:text-danger transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Edit Field Modal */}
          {editingField && (
            <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[60] flex items-center justify-center p-4" onClick={() => setEditingField(null)}>
              <div className="bg-surface-elevated border border-border w-full max-w-md rounded-lg shadow-xl p-6" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold text-text mb-4">Edit Field</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="section-label block mb-2">Label</label>
                    <input
                      type="text"
                      value={editingField.label}
                      onChange={(e) => setEditingField({ ...editingField, label: e.target.value })}
                      className="w-full px-3 py-2 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
                    />
                  </div>

                  <div>
                    <label className="section-label block mb-2">Type</label>
                    <select
                      value={editingField.type}
                      onChange={(e) => setEditingField({ ...editingField, type: e.target.value as CustomField['type'] })}
                      className="w-full px-3 py-2 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
                    >
                      <option value="text">Text</option>
                      <option value="number">Number</option>
                      <option value="date">Date</option>
                      <option value="select">Select Dropdown</option>
                      <option value="textarea">Text Area</option>
                      <option value="checkbox">Checkbox</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="required"
                      checked={editingField.required}
                      onChange={(e) => setEditingField({ ...editingField, required: e.target.checked })}
                      className="w-4 h-4 rounded border-border text-brand focus:ring-brand"
                    />
                    <label htmlFor="required" className="text-sm text-text">Required field</label>
                  </div>

                  <div>
                    <label className="section-label block mb-2">Sector (Optional)</label>
                    <input
                      type="text"
                      value={editingField.sector || ''}
                      onChange={(e) => setEditingField({ ...editingField, sector: e.target.value || undefined })}
                      className="w-full px-3 py-2 border-2 border-border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
                      placeholder="Leave empty for all sectors"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={() => setEditingField(null)}
                      className="flex-1 py-2.5 border border-border rounded-lg hover:bg-surface transition-all font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleUpdateField(editingField)}
                      className="flex-1 py-2.5 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <button
              onClick={onClose}
              className="flex-1 py-3 border border-border rounded-lg hover:bg-surface transition-all font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-3 bg-brand text-white rounded-lg hover:bg-brand-hover transition-all font-semibold"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
