
import React, { useState, useCallback, useEffect } from 'react';
import { ChatPanel } from './components/ChatPanel';
import { PromptDisplay } from './components/PromptDisplay';
import { generateInitialPrompt, refinePrompt } from './services/geminiService';
import type { ChatMessage, PromptHistoryItem } from './types';
import { Header } from './components/Header';
import { WelcomeScreen } from './components/WelcomeScreen';
import { HistoryPanel } from './components/HistoryPanel';

const extractTitle = (markdown: string): string => {
    const headingMatch = markdown.match(/^#\s+(.*)/m);
    if (headingMatch && headingMatch[1]) {
        return headingMatch[1].trim();
    }
    const firstLine = markdown.split('\n').find(line => line.trim() !== '');
    return firstLine ? firstLine.replace(/[*_`#]/g, '').substring(0, 50) + '...' : 'Untitled Prompt';
};

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [finalPrompt, setFinalPrompt] = useState<string>('');
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [language, setLanguage] = useState<'English' | 'Spanish'>('Spanish');
  const [promptHistory, setPromptHistory] = useState<PromptHistoryItem[]>(() => {
    try {
      const item = window.localStorage.getItem('promptHistory');
      return item ? JSON.parse(item) : [];
    } catch (error) {
      console.error("Error reading from localStorage", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('promptHistory', JSON.stringify(promptHistory));
    } catch (error) {
      console.error("Error writing to localStorage", error);
    }
  }, [promptHistory]);

  const saveCurrentPromptToHistory = useCallback(() => {
    if (finalPrompt && !promptHistory.some(p => p.prompt === finalPrompt)) {
        setPromptHistory(prev => [
            { id: Date.now(), title: extractTitle(finalPrompt), prompt: finalPrompt },
            ...prev
        ]);
    }
  }, [finalPrompt, promptHistory]);

  const handleInitialGeneration = useCallback(async (idea: string, image: { data: string; mimeType: string } | null) => {
    saveCurrentPromptToHistory();
    setIsLoading(true);
    setError(null);
    setHasStarted(true);
    setFinalPrompt('');
    setChatHistory([]);
    
    try {
      const { prompt, sources } = await generateInitialPrompt(idea, image, language);
      setFinalPrompt(prompt);
      const userMessage: ChatMessage = { role: 'user', parts: [{ text: `Initial Idea: ${idea}` }] };
      const modelMessage: ChatMessage = { role: 'model', parts: [{ text: prompt }] };
      if(sources && sources.length > 0){
        const sourceText = `\n\n**Sources:**\n${sources.map(s => `- [${s.title}](${s.uri})`).join('\n')}`;
        modelMessage.parts[0].text += sourceText;
      }
      setChatHistory([userMessage, modelMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [language, saveCurrentPromptToHistory]);

  const handleRefinement = useCallback(async (message: string) => {
    setIsLoading(true);
    setError(null);

    const newUserMessage: ChatMessage = { role: 'user', parts: [{ text: message }] };
    const updatedChatHistory = [...chatHistory, newUserMessage];
    setChatHistory(updatedChatHistory);

    try {
      const refined = await refinePrompt(updatedChatHistory, finalPrompt, language);
      setFinalPrompt(refined);
      const newModelMessage: ChatMessage = { role: 'model', parts: [{ text: refined }] };
      setChatHistory(prev => [...prev, newModelMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setChatHistory(chatHistory);
    } finally {
      setIsLoading(false);
    }
  }, [chatHistory, finalPrompt, language]);

  const handleSelectHistoryItem = (selectedPrompt: string) => {
    saveCurrentPromptToHistory();
    setFinalPrompt(selectedPrompt);
    setChatHistory([]);
    setHasStarted(true);
  };

  const handleClearHistory = () => {
    setPromptHistory([]);
  };

  const handleNewSession = () => {
    saveCurrentPromptToHistory();
    setFinalPrompt('');
    setChatHistory([]);
    setHasStarted(false);
    setError(null);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100">
      <Header language={language} onLanguageChange={setLanguage} />
      <main className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 overflow-hidden">
        <div className="lg:col-span-4 flex flex-col h-full bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden">
          {hasStarted ? (
             <ChatPanel
              chatHistory={chatHistory}
              onInitialGenerate={handleInitialGeneration}
              onRefine={handleRefinement}
              isLoading={isLoading}
              isPromptGenerated={!!finalPrompt}
            />
          ) : (
            <WelcomeScreen onStart={handleInitialGeneration} isLoading={isLoading}/>
          )}
        </div>
        <div className="lg:col-span-5 flex flex-col h-full bg-gray-800/50 rounded-lg border border-gray-700 overflow-y-auto">
          <PromptDisplay prompt={finalPrompt} isLoading={isLoading && hasStarted && !finalPrompt} />
        </div>
        <div className="lg:col-span-3 flex flex-col h-full bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden">
            <HistoryPanel 
              history={promptHistory}
              onSelect={handleSelectHistoryItem}
              onClear={handleClearHistory}
              onNewSession={handleNewSession}
              language={language}
            />
        </div>
      </main>
      {error && (
        <div className="fixed bottom-4 right-4 bg-red-600 text-white p-4 rounded-lg shadow-lg z-50" onClick={() => setError(null)}>
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

export default App;
