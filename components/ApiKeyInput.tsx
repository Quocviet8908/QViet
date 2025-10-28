import React from 'react';
import { KeyIcon } from './Icons';

interface ApiKeyInputProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}

export const ApiKeyInput: React.FC<ApiKeyInputProps> = ({ value, onChange, disabled = false }) => (
  <div>
    <label htmlFor="api-key" className="block text-sm font-medium text-gray-300 mb-2">
      Gemini API Key (Optional)
    </label>
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <KeyIcon className="h-5 w-5 text-gray-400" />
      </div>
      <input
        id="api-key"
        type="password"
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder="Defaults to environment key if empty"
        className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 pl-10 text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      />
    </div>
  </div>
);