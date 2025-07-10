import React, { useState, useEffect } from 'react';

interface EditableFieldProps {
  value: string;
  onSave: (newValue: string) => Promise<boolean>;
  placeholder?: string;
  multiline?: boolean;
  className?: string;
  label?: string;
  saving?: boolean;
}

export default function EditableField({
  value,
  onSave,
  placeholder = '',
  multiline = false,
  className = '',
  label,
  saving = false,
}: EditableFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setEditValue(value);
  }, [value]);

  const handleSave = async () => {
    if (editValue === value) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    const success = await onSave(editValue);
    setIsSaving(false);
    
    if (success) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditValue(value);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (isEditing) {
    const InputComponent = multiline ? 'textarea' : 'input';
    
    return (
      <div className="relative">
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {label}
          </label>
        )}
        <div className="flex items-start gap-2">
          <InputComponent
            type={multiline ? undefined : 'text'}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={`
              flex-1 border border-blue-300 rounded-md px-3 py-2 
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              ${multiline ? 'min-h-[100px] resize-vertical' : ''}
              ${className}
            `}
            autoFocus
            rows={multiline ? 4 : undefined}
          />
          <div className="flex flex-col gap-1">
            <button
              onClick={handleSave}
              disabled={isSaving || saving}
              className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 disabled:opacity-50"
            >
              {isSaving || saving ? '...' : '✓'}
            </button>
            <button
              onClick={handleCancel}
              disabled={isSaving || saving}
              className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600 disabled:opacity-50"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative group">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <div
        onClick={() => setIsEditing(true)}
        className={`
          cursor-pointer relative border-2 border-transparent hover:border-blue-300 
          rounded-md transition-colors duration-200 p-2 min-h-[2.5rem]
          ${className}
        `}
      >
        {value || (
          <span className="text-gray-400 italic">{placeholder || 'Cliquer pour éditer...'}</span>
        )}
        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-xs text-blue-500 bg-white px-1 rounded">✏️ Éditer</span>
        </div>
      </div>
    </div>
  );
}
