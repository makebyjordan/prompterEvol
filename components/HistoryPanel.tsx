
import React from 'react';
import type { PromptHistoryItem } from '../types';
import { HistoryIcon, TrashIcon } from './Icons';

interface HistoryPanelProps {
  history: PromptHistoryItem[];
  onSelect: (prompt: string) => void;
  onClear: () => void;
  onNewSession: () => void;
  language: 'English' | 'Spanish';
}

const translations = {
    'English': {
        title: 'History',
        clear: 'Clear',
        newSession: 'New Session',
        empty: 'Your past prompts will appear here.',
    },
    'Spanish': {
        title: 'Historial',
        clear: 'Limpiar',
        newSession: 'Nueva Sesión',
        empty: 'Tus prompts anteriores aparecerán aquí.',
    }
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onSelect, onClear, onNewSession, language }) => {
  const t = translations[language];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <div className="flex items-center gap-2">
            <HistoryIcon />
            <h2 className="text-xl font-bold">{t.title}</h2>
        </div>
        <button
          onClick={onClear}
          disabled={history.length === 0}
          className="flex items-center gap-2 px-3 py-1 text-xs font-medium text-gray-300 bg-gray-700 rounded-md hover:bg-red-800/50 hover:text-red-300 disabled:opacity-50 transition-colors"
        >
          <TrashIcon />
          {t.clear}
        </button>
      </div>
      
      <div className="p-4">
        <button 
          onClick={onNewSession}
          className="w-full px-4 py-2 text-sm font-bold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
        >
          {t.newSession}
        </button>
      </div>

      <div className="flex-grow overflow-y-auto px-2 pb-2">
        {history.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center text-gray-500 px-4">
            <p>{t.empty}</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {history.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => onSelect(item.prompt)}
                  className="w-full text-left p-3 bg-gray-900/50 rounded-md hover:bg-gray-700/80 border border-gray-700 hover:border-blue-500 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <p className="text-sm font-semibold text-gray-200 truncate">{item.title}</p>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2">{item.prompt}</p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
