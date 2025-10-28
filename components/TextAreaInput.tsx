
import React from 'react';

interface TextAreaInputProps {
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  rows: number;
  disabled?: boolean;
}

export const TextAreaInput: React.FC<TextAreaInputProps> = ({ label, value, onChange, rows, disabled = false }) => (
  <div>
    <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
    <textarea
      value={value}
      onChange={onChange}
      rows={rows}
      disabled={disabled}
      className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
    />
  </div>
);
