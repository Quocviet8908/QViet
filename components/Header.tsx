
import React from 'react';
import { SparklesIcon } from './Icons';

export const Header: React.FC = () => (
  <header className="text-center">
    <div className="inline-flex items-center gap-3">
      <SparklesIcon className="w-8 h-8 text-cyan-400" />
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
        AI Long-Form Script Generator
      </h1>
    </div>
    <p className="mt-3 text-lg text-gray-400 max-w-2xl mx-auto">
      Expand a simple idea or summary into a detailed, multi-part narrative script using a structured prompt and the power of Gemini.
    </p>
  </header>
);
