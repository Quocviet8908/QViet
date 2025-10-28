
import React from 'react';
import { QueueFile } from '../App';

interface OutputDisplayProps {
  file: QueueFile | null;
  isBatchRunning: boolean;
  isQueueEmpty: boolean;
}

export const OutputDisplay: React.FC<OutputDisplayProps> = ({ file, isBatchRunning, isQueueEmpty }) => {
  const output = file?.generatedScriptParts.join('\n\n') ?? '';
  const currentPart = file?.generatedScriptParts.length ?? 0;
  
  const getStatusMessage = () => {
    if (isBatchRunning) {
      if (file?.status === 'processing') {
        return `Processing: ${file.name} (Part ${currentPart + 1} of 15)...`;
      }
      return "Preparing next file...";
    }
    return "Batch is not running. Add files and click 'Start Batch'.";
  };

  return (
    <div className="h-full">
      <h2 className="text-2xl font-semibold text-white mb-4">Live Output</h2>
      <div className="relative w-full h-full bg-gray-900 border border-gray-600 rounded-lg p-4 text-gray-200 min-h-[300px] whitespace-pre-wrap font-mono text-sm overflow-auto">
        {isBatchRunning && file?.status === 'processing' && (
          <div className="absolute inset-0 bg-gray-900/80 flex items-center justify-center rounded-lg z-10">
            <div className="text-center">
              <svg className="animate-spin mx-auto h-8 w-8 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="mt-2 text-gray-400">{getStatusMessage()}</p>
            </div>
          </div>
        )}
        {/* FIX: Replaced `fileQueue.length` with `isQueueEmpty` prop to avoid reference error. */}
        {!isBatchRunning && isQueueEmpty && (
          <div className="absolute inset-0 flex items-center justify-center text-center p-4">
            <p className="text-gray-500">
              Upload one or more .txt files, then click "Start Batch" to begin generating scripts.
            </p>
          </div>
        )}
         <div style={{minHeight: 'calc(100% - 2rem)'}}>{output}</div>
      </div>
    </div>
  );
};
