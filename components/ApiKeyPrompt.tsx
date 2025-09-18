import React, { useState } from 'react';
import { KeyIcon } from './icons/KeyIcon';

interface ApiKeyPromptProps {
  onApiKeySubmit: (apiKey: string) => void;
}

export const ApiKeyPrompt: React.FC<ApiKeyPromptProps> = ({ onApiKeySubmit }) => {
  const [apiKey, setApiKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      onApiKeySubmit(apiKey.trim());
    }
  };

  return (
    <div className="bg-gray-900 min-h-screen text-gray-100 font-sans flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-gray-800 border border-gray-700 rounded-2xl p-8 shadow-lg text-center">
        <KeyIcon className="w-16 h-16 mx-auto text-purple-400 mb-6" />
        <h1 className="text-3xl font-extrabold text-white mb-4">
          Enter Your Gemini API Key
        </h1>
        <p className="text-lg text-gray-400 mb-6">
          Please enter your Google Gemini API key to continue. Your key will be stored locally in your browser for future sessions.
        </p>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input
              type="password"
              id="api-key-input"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 text-gray-200 rounded-lg p-4 focus:ring-purple-500 focus:border-purple-500 transition pr-10"
              placeholder="••••••••••••••••••••••••••••"
              aria-label="Gemini API Key"
              required
            />
             <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500">
               <KeyIcon className="w-5 h-5" />
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-lg hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-purple-500 transition-all duration-300 disabled:opacity-50"
          >
            Save and Continue
          </button>
        </form>
         <p className="text-sm text-gray-500 mt-6">
          You can generate a free key from Google AI Studio.
        </p>
      </div>
    </div>
  );
};
