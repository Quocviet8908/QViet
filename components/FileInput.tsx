import React, { useRef } from 'react';
import { DocumentArrowUpIcon } from './Icons';

interface FileInputProps {
  onFileSelect: (files: FileList) => void;
  disabled?: boolean;
}

export const FileInput: React.FC<FileInputProps> = ({ onFileSelect, disabled = false }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      onFileSelect(event.target.files);
    }
    // Reset input to allow re-uploading the same file(s)
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Upload Script Summaries</label>
        <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".txt,text/plain"
            className="hidden"
            disabled={disabled}
            multiple // Allow multiple file selection
        />
        <button
            type="button"
            onClick={handleUploadClick}
            disabled={disabled}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-base font-medium text-cyan-200 bg-gray-800 border-2 border-dashed border-gray-600 rounded-lg hover:border-cyan-500 hover:bg-gray-700/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
            <DocumentArrowUpIcon className="w-6 h-6" />
            Click to Upload .txt Files
        </button>
    </div>
  );
};
