import React from 'react';
import { StopIcon } from './Icons';

interface ControlButtonsProps {
  onStart: () => void;
  onStop: () => void;
  isBatchRunning: boolean;
  hasFiles: boolean;
}

export const ControlButtons: React.FC<ControlButtonsProps> = ({
  onStart,
  onStop,
  isBatchRunning,
  hasFiles,
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-center">
      {!isBatchRunning ? (
        <button
          type="button"
          onClick={onStart}
          disabled={!hasFiles}
          className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 text-lg font-semibold text-white bg-cyan-600 border border-transparent rounded-lg hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Start Batch
        </button>
      ) : (
        <button
          type="button"
          onClick={onStop}
          className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 text-lg font-semibold text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 transition-all"
        >
          <StopIcon className="w-5 h-5" />
          Stop Batch
        </button>
      )}
    </div>
  );
};
