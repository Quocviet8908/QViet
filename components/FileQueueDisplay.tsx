
import React from 'react';
// FIX: Import QueueFile and FileStatus from the central App component.
import { QueueFile, FileStatus } from '../App';
import { TrashIcon, ClipboardCheckIcon } from './Icons';

interface FileQueueDisplayProps {
  files: QueueFile[];
  onRemove: (index: number) => void;
  onDownload: (file: QueueFile) => void;
  currentFileIndex: number | null;
}

const statusStyles: Record<FileStatus, { bg: string, text: string, label: string }> = {
    pending: { bg: 'bg-gray-600', text: 'text-gray-200', label: 'Pending' },
    processing: { bg: 'bg-cyan-600', text: 'text-white', label: 'Processing' },
    complete: { bg: 'bg-green-600', text: 'text-white', label: 'Complete' },
    error: { bg: 'bg-red-600', text: 'text-white', label: 'Error' },
};

export const FileQueueDisplay: React.FC<FileQueueDisplayProps> = ({ files, onRemove, onDownload, currentFileIndex }) => {
  return (
    <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-300 mb-2">File Queue</label>
        <div className="max-h-60 overflow-y-auto bg-gray-900 border border-gray-700 rounded-lg p-2 space-y-2">
            {files.map((file, index) => (
                <div 
                    key={file.id} 
                    className={`flex items-center justify-between p-2 rounded-md transition-all ${index === currentFileIndex ? 'bg-cyan-900/50 ring-2 ring-cyan-500' : 'bg-gray-800'}`}
                >
                    <div className="flex items-center gap-3 overflow-hidden">
                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${statusStyles[file.status].bg} ${statusStyles[file.status].text}`}>
                            {statusStyles[file.status].label}
                        </span>
                        <span className="text-sm text-gray-300 truncate" title={file.name}>
                            {file.name}
                        </span>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        {file.status === 'complete' && (
                            <button
                                onClick={() => onDownload(file)}
                                className="p-1 text-green-400 hover:text-green-300 transition-colors"
                                title="Download Processed Script"
                            >
                                <ClipboardCheckIcon className="w-5 h-5" />
                            </button>
                        )}
                        {(file.status === 'pending' || file.status === 'error') && (
                             <button
                                onClick={() => onRemove(index)}
                                className="p-1 text-gray-500 hover:text-red-400 transition-colors"
                                title="Remove from queue"
                            >
                                <TrashIcon className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};
