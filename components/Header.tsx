
import React from 'react';
import { LogoIcon } from './Icons';

interface HeaderProps {
    language: 'English' | 'Spanish';
    onLanguageChange: (lang: 'English' | 'Spanish') => void;
}

export const Header: React.FC<HeaderProps> = ({ language, onLanguageChange }) => {
    return (
        <header className="p-4 border-b border-gray-700 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-20">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <LogoIcon className="h-8 w-8 text-blue-500" />
                    <h1 className="text-2xl font-bold text-white">
                        Prompt<span className="text-blue-400">Craft</span> AI
                    </h1>
                </div>
                <div className="flex items-center gap-2 p-1 bg-gray-800 rounded-lg">
                    <button
                        onClick={() => onLanguageChange('English')}
                        className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${language === 'English' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                    >
                        English
                    </button>
                    <button
                        onClick={() => onLanguageChange('Spanish')}
                        className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${language === 'Spanish' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
                    >
                        Español
                    </button>
                </div>
            </div>
        </header>
    );
};
