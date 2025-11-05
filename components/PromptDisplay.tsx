
import React, { useState, useEffect } from 'react';
import { CopyIcon, CheckIcon } from './Icons';

interface PromptDisplayProps {
  prompt: string;
  isLoading: boolean;
}

const LoadingSkeleton: React.FC = () => (
  <div className="p-6 space-y-4 animate-pulse">
    <div className="h-6 bg-gray-700 rounded w-1/3"></div>
    <div className="space-y-2">
      <div className="h-4 bg-gray-700 rounded w-full"></div>
      <div className="h-4 bg-gray-700 rounded w-5/6"></div>
    </div>
    <div className="h-6 bg-gray-700 rounded w-1/4"></div>
    <div className="space-y-2">
      <div className="h-4 bg-gray-700 rounded w-full"></div>
      <div className="h-4 bg-gray-700 rounded w-full"></div>
      <div className="h-4 bg-gray-700 rounded w-3/4"></div>
    </div>
    <div className="h-6 bg-gray-700 rounded w-1/2"></div>
     <div className="space-y-2">
      <div className="h-4 bg-gray-700 rounded w-5/6"></div>
      <div className="h-4 bg-gray-700 rounded w-full"></div>
    </div>
  </div>
);

export const PromptDisplay: React.FC<PromptDisplayProps> = ({ prompt, isLoading }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!prompt) return;
    navigator.clipboard.writeText(prompt);
    setCopied(true);
  };

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  return (
    <div className="flex flex-col h-full relative">
      <div className="flex items-center justify-between p-4 border-b border-gray-700 sticky top-0 bg-gray-800/50 backdrop-blur-sm z-10">
        <h2 className="text-xl font-bold">Generated Prompt</h2>
        <button
          onClick={handleCopy}
          disabled={!prompt || isLoading}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-200 bg-gray-700 rounded-md hover:bg-gray-600 disabled:opacity-50 transition-colors"
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      <div className="p-6 flex-grow prose prose-invert prose-headings:text-gray-100 prose-p:text-gray-300 prose-li:text-gray-300 prose-strong:text-gray-100 max-w-none">
        {isLoading ? (
          <LoadingSkeleton />
        ) : prompt ? (
          <pre className="whitespace-pre-wrap font-sans text-base">{prompt}</pre>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>Your generated prompt will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};
