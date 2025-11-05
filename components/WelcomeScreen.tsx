
import React, { useState, useRef, ChangeEvent } from 'react';
import { UploadIcon, SparklesIcon } from './Icons';

interface WelcomeScreenProps {
  onStart: (idea: string, image: { data: string; mimeType: string } | null) => void;
  isLoading: boolean;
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

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart, isLoading }) => {
  const [idea, setIdea] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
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
        return;
      }
    }
    onStart(idea, imagePayload);
  };
  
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
                <div className="relative group">
                    <img src={imagePreview} alt="UI Preview" className="w-16 h-16 object-cover rounded-md border-2 border-gray-600" />
                    <button 
                        onClick={() => { setImageFile(null); setImagePreview(null); if(fileInputRef.current) fileInputRef.current.value = ''; }}
                        className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Remove image"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </button>
                </div>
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
};
