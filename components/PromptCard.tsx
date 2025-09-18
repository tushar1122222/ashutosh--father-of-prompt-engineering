import React, { useState } from 'react';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { CheckIcon } from './icons/CheckIcon';
import { StarIcon } from './icons/StarIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { useTypewriter } from '../hooks/useTypewriter';

interface PromptCardProps {
  prompt: string;
  isWinner?: boolean;
  onSimplify: () => void;
  isSimplifying: boolean;
}

export const PromptCard: React.FC<PromptCardProps> = ({ prompt, isWinner = false, onSimplify, isSimplifying }) => {
  const [copied, setCopied] = useState(false);
  const { typedText, isTyping } = useTypewriter(prompt, 15);

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const winnerClasses = isWinner 
    ? 'border-yellow-500/80 ring-2 ring-yellow-500/30 bg-yellow-900/10' 
    : 'border-gray-700 hover:border-purple-500/50';

  return (
    <div className={`bg-gray-800/50 border rounded-lg p-4 shadow-md flex items-start space-x-4 transition-all ${winnerClasses}`}>
      {isWinner && <StarIcon className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5" />}
      <p className="flex-grow text-gray-300 leading-relaxed min-h-[4rem]">
        {typedText}
        {isTyping && <span className="inline-block w-2 h-4 bg-gray-400 ml-1 cursor-blink" aria-hidden="true"></span>}
      </p>
      <div className="flex-shrink-0 flex flex-col items-center space-y-2">
        <button
          onClick={handleCopy}
          className={`p-2 rounded-md transition-colors duration-200 ${
            copied ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-400 hover:bg-gray-600 hover:text-white'
          }`}
          aria-label="Copy prompt"
        >
          {copied ? <CheckIcon className="w-5 h-5" /> : <ClipboardIcon className="w-5 h-5" />}
        </button>
        <button
            onClick={onSimplify}
            disabled={isSimplifying}
            className="text-xs font-semibold text-purple-400 hover:text-purple-300 disabled:text-gray-500 disabled:cursor-wait flex items-center gap-1"
            aria-live="polite"
        >
            {isSimplifying ? (
                <>
                    <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    <span>Simplifying...</span>
                </>
            ) : (
                <>
                    <SparklesIcon className="w-3 h-3" />
                    <span>Simplify</span>
                </>
            )}
        </button>
      </div>
    </div>
  );
};