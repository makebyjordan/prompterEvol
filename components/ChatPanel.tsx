
import React, { useState, useRef, useEffect, ChangeEvent } from 'react';
import type { ChatMessage } from '../types';
import { UploadIcon, SendIcon, SparklesIcon } from './Icons';

interface ChatPanelProps {
  chatHistory: ChatMessage[];
  onInitialGenerate: (idea: string, image: { data: string; mimeType: string } | null) => void;
  onRefine: (message: string) => void;
  isLoading: boolean;
  isPromptGenerated: boolean;
}

const fileToDataUrl = (file: File): Promise<{ data: string; mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      resolve({ data: base64Data, mimeType: file.type });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};


export const ChatPanel: React.FC<ChatPanelProps> = ({ chatHistory, onInitialGenerate, onRefine, isLoading, isPromptGenerated }) => {
  const [idea, setIdea] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [refineMessage, setRefineMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };
  
  const handleGenerateClick = async () => {
    if (!idea.trim() || isLoading) return;
    let imagePayload = null;
    if (imageFile) {
        try {
            imagePayload = await fileToDataUrl(imageFile);
        } catch (error) {
            console.error("Error converting image file:", error);
            // Optionally, show an error to the user
            return;
        }
    }
    onInitialGenerate(idea, imagePayload);
  };

  const handleRefineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refineMessage.trim() || isLoading) return;
    onRefine(refineMessage);
    setRefineMessage('');
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);
  
  if (!isPromptGenerated) {
     return (
        <div className="p-6 flex flex-col h-full">
            <h2 className="text-xl font-bold text-gray-100 mb-4">Start a New Project</h2>
            <p className="text-gray-400 mb-6">Describe your software idea and optionally upload a UI design to inspire the prompt.</p>
            <textarea
                className="w-full bg-gray-900 border border-gray-600 rounded-md p-3 text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:outline-none flex-grow resize-none"
                placeholder="e.g., A CRM for a small real estate agency to manage clients and properties..."
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                disabled={isLoading}
            />
            <div className="mt-4 flex items-center justify-between">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    className="hidden"
                    accept="image/png, image/jpeg, image/webp"
                />
                <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-200 bg-gray-700 rounded-md hover:bg-gray-600 disabled:opacity-50 transition-colors"
                >
                    <UploadIcon />
                    {imageFile ? 'Change Image' : 'Upload Design'}
                </button>
                {imagePreview && (
                    <img src={imagePreview} alt="UI Preview" className="w-16 h-16 object-cover rounded-md border-2 border-gray-600" />
                )}
                <button
                    onClick={handleGenerateClick}
                    disabled={isLoading || !idea.trim()}
                    className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors"
                >
                    {isLoading ? 'Generating...' : 'Generate'}
                    <SparklesIcon />
                </button>
            </div>
        </div>
    );
  }
  
  return (
    <div className="flex flex-col h-full">
        <div className="flex-grow p-4 overflow-y-auto space-y-4">
            {chatHistory.map((msg, index) => (
                <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xl px-4 py-3 rounded-xl ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                        <p className="whitespace-pre-wrap">{msg.parts[0].text}</p>
                    </div>
                </div>
            ))}
             {isLoading && chatHistory.length > 0 && chatHistory[chatHistory.length - 1].role === 'user' && (
                <div className="flex justify-start">
                    <div className="max-w-xl px-4 py-3 rounded-xl bg-gray-700 text-gray-200">
                        <div className="flex items-center space-x-2">
                           <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                           <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-75"></div>
                           <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></div>
                        </div>
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
        </div>
        <div className="p-4 border-t border-gray-700">
            <form onSubmit={handleRefineSubmit} className="flex items-center gap-3">
                <input
                    type="text"
                    value={refineMessage}
                    onChange={(e) => setRefineMessage(e.target.value)}
                    placeholder="Add more features or refine the design..."
                    className="w-full bg-gray-900 border border-gray-600 rounded-full py-2 px-4 text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={isLoading || !refineMessage.trim()}
                    className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed transition-colors"
                >
                    <SendIcon />
                </button>
            </form>
        </div>
    </div>
  );
};
