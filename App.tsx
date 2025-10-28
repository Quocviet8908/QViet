
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Header } from './components/Header';
import { TextAreaInput } from './components/TextAreaInput';
import { ApiKeyInput } from './components/ApiKeyInput';
import { FileInput } from './components/FileInput';
import { FileQueueDisplay } from './components/FileQueueDisplay';
import { ControlButtons } from './components/ControlButtons';
import { OutputDisplay } from './components/OutputDisplay';
import { masterPromptTemplate } from './constants';

// Type definitions
export type FileStatus = 'pending' | 'processing' | 'complete' | 'error';

export interface QueueFile {
  id: string;
  name: string;
  content: string;
  status: FileStatus;
  generatedScriptParts: string[];
}

const App: React.FC = () => {
  const [masterPrompt, setMasterPrompt] = useState(masterPromptTemplate);
  const [userApiKey, setUserApiKey] = useState('');
  const [fileQueue, setFileQueue] = useState<QueueFile[]>([]);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [currentFileIndex, setCurrentFileIndex] = useState<number | null>(null);

  const stopGenerationRef = useRef(false);

  const handleFileSelect = (files: FileList) => {
    const newFiles: QueueFile[] = [];
    const fileArray = Array.from(files);

    fileArray.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        newFiles.push({
          id: `${file.name}-${Date.now()}-${index}`,
          name: file.name,
          content: content,
          status: 'pending',
          generatedScriptParts: [],
        });
        // When the last file is read, update the state
        if (newFiles.length === fileArray.length) {
          setFileQueue(prev => [...prev, ...newFiles]);
        }
      };
      reader.readAsText(file);
    });
  };

  const handleRemoveFile = (index: number) => {
    setFileQueue(prev => prev.filter((_, i) => i !== index));
  };

  const handleDownload = (file: QueueFile) => {
    const fullScript = file.generatedScriptParts.join('\n\n---\n\n');
    const blob = new Blob([fullScript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${file.name.replace(/\.txt$/, '')}_Processed.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const processFile = async (fileIndex: number) => {
    setCurrentFileIndex(fileIndex);

    // FIX: Get the file from the current state queue directly.
    const file = fileQueue[fileIndex];

    // FIX: Check for the file's existence *before* trying to process it.
    if (!file) {
      console.error(`Could not find file at index ${fileIndex} to process.`);
      setFileQueue(prev => {
        const newQueue = [...prev];
        if (newQueue[fileIndex]) {
          newQueue[fileIndex].status = 'error';
        }
        return newQueue;
      });
      return;
    }

    // Now that we have the file, schedule the UI update.
    setFileQueue(currentQueue => {
      const newQueue = [...currentQueue];
      if (newQueue[fileIndex]) {
        newQueue[fileIndex].status = 'processing';
      }
      return newQueue;
    });

    // Create a local, mutable copy to use within the async loop.
    const fileToProcess = { ...file, generatedScriptParts: [...file.generatedScriptParts] };

    const NUM_PARTS = 15;

    for (let i = fileToProcess.generatedScriptParts.length; i < NUM_PARTS; i++) {
      if (stopGenerationRef.current) {
        console.log('Batch stopped by user.');
        return;
      }
      
      const apiKey = userApiKey.trim() || process.env.API_KEY;
      if (!apiKey) {
        console.error("API Key is missing. Please provide one in the input field or set it in the environment.");
        setFileQueue(prev => {
          const newQueue = [...prev];
          const targetIndex = newQueue.findIndex(f => f.id === fileToProcess.id);
          if (targetIndex !== -1) newQueue[targetIndex].status = 'error';
          return newQueue;
        });
        return;
      }
      
      const ai = new GoogleGenAI({ apiKey });
      
      try {
        const previousContext = fileToProcess.generatedScriptParts.join('\n\n');
        const prompt = `${masterPrompt}\n\n**Input Scenario:**\n${fileToProcess.content}\n\n**Previously Generated Parts:**\n${previousContext}\n\n**Instructions:**\nNow, generate ONLY the next part (Part ${i + 1} of ${NUM_PARTS}) of the script. Do not repeat previous parts. Ensure the new part is around 1000-1400 words.`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-pro',
          contents: prompt,
        });

        const newPart = response.text;
        
        // Update our local copy first
        fileToProcess.generatedScriptParts.push(newPart);

        // Then, update the main React state for the UI
        setFileQueue(prev => {
          const newQueue = [...prev];
          const targetIndex = newQueue.findIndex(f => f.id === fileToProcess.id);
          if (targetIndex !== -1) {
            newQueue[targetIndex].generatedScriptParts = [...fileToProcess.generatedScriptParts];
          }
          return newQueue;
        });

      } catch (error) {
        console.error(`Error generating part ${i + 1} for file ${fileToProcess.name}:`, error);
        setFileQueue(prev => {
          const newQueue = [...prev];
          const targetIndex = newQueue.findIndex(f => f.id === fileToProcess.id);
          if (targetIndex !== -1) newQueue[targetIndex].status = 'error';
          return newQueue;
        });
        return;
      }
    }

    setFileQueue(prev => {
      const newQueue = [...prev];
      const targetIndex = newQueue.findIndex(f => f.id === fileToProcess.id);
      if (targetIndex !== -1) newQueue[targetIndex].status = 'complete';
      return newQueue;
    });
  };

  const handleStartBatch = async () => {
    setIsBatchRunning(true);
    stopGenerationRef.current = false;

    for (let i = 0; i < fileQueue.length; i++) {
        if (stopGenerationRef.current) break;
        const file = fileQueue[i];
        if (file.status === 'pending' || file.status === 'error') {
            await processFile(i);
        }
    }

    setIsBatchRunning(false);
    setCurrentFileIndex(null);
  };

  const handleStopBatch = () => {
    stopGenerationRef.current = true;
    setIsBatchRunning(false);
     if (currentFileIndex !== null) {
      setFileQueue(prev => {
        const newQueue = [...prev];
        if (newQueue[currentFileIndex] && newQueue[currentFileIndex].status === 'processing') {
          // Revert status to pending so it can be re-run
          newQueue[currentFileIndex].status = 'pending'; 
        }
        return newQueue;
      });
    }
    setCurrentFileIndex(null);
  };
  
  const currentFile = currentFileIndex !== null ? fileQueue[currentFileIndex] : null;
  const hasFilesToProcess = fileQueue.some(f => f.status === 'pending' || f.status === 'error');

  return (
    <div className="bg-gray-950 min-h-screen text-white font-sans">
      <main className="container mx-auto px-4 py-8 md:py-12">
        <Header />
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <TextAreaInput
              label="Master Prompt Template"
              value={masterPrompt}
              onChange={(e) => setMasterPrompt(e.target.value)}
              rows={8}
              disabled={isBatchRunning}
            />
            <ApiKeyInput
              value={userApiKey}
              onChange={(e) => setUserApiKey(e.target.value)}
              disabled={isBatchRunning}
            />
            <FileInput onFileSelect={handleFileSelect} disabled={isBatchRunning} />
            {fileQueue.length > 0 && (
              <FileQueueDisplay 
                files={fileQueue}
                onRemove={handleRemoveFile}
                onDownload={handleDownload}
                currentFileIndex={currentFileIndex}
              />
            )}
            <ControlButtons
              onStart={handleStartBatch}
              onStop={handleStopBatch}
              isBatchRunning={isBatchRunning}
              hasFiles={hasFilesToProcess}
            />
          </div>

          <div className="h-full flex flex-col">
             <OutputDisplay
                file={currentFile}
                isBatchRunning={isBatchRunning}
                isQueueEmpty={fileQueue.length === 0}
             />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
