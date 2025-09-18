import React from 'react';
import { PromptCard } from './PromptCard';
import { GeneratedPrompts } from '../types';
import { StarIcon } from './icons/StarIcon';

interface PromptListProps {
  promptGroups: GeneratedPrompts[];
  imageUrls: string[];
  winningPrompt: string | null;
  onFindWinner: () => void;
  isFindingWinner: boolean;
  onSimplifyPrompt: (groupIndex: number, promptIndex: number) => void;
  simplifyingPromptIndex: { groupIndex: number; promptIndex: number } | null;
}

export const PromptList: React.FC<PromptListProps> = ({ 
  promptGroups, 
  imageUrls, 
  winningPrompt, 
  onFindWinner, 
  isFindingWinner,
  onSimplifyPrompt,
  simplifyingPromptIndex 
}) => {
  const totalPrompts = promptGroups.reduce((acc, group) => acc + group.prompts.length, 0);

  return (
    <div className="space-y-6">
       <div className="flex flex-col sm:flex-row justify-between items-center border-b-2 border-gray-700 pb-2 gap-4">
        <h2 className="text-2xl font-bold text-gray-200">Generated Prompts ({totalPrompts})</h2>
        {totalPrompts > 1 && (
            <button
                onClick={onFindWinner}
                disabled={isFindingWinner}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold py-2 px-5 rounded-lg hover:from-yellow-600 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-yellow-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isFindingWinner ? (
                    <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Finding...</span>
                    </>
                ) : (
                    <>
                        <StarIcon className="w-5 h-5" />
                        <span>Find Winning Prompt</span>
                    </>
                )}
            </button>
        )}
       </div>

      {promptGroups.map(({ imageIndex, prompts }, groupIndex) => (
        <div key={imageIndex} className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-4">
            <img src={imageUrls[imageIndex]} alt={`Source image ${imageIndex + 1}`} className="w-12 h-12 rounded-md object-cover border-2 border-gray-600" />
            <h3 className="font-bold text-lg text-gray-300">Prompts for Image #{imageIndex + 1}</h3>
          </div>
          <div className="space-y-3">
            {prompts.map((prompt, promptIndex) => (
              <PromptCard 
                key={promptIndex} 
                prompt={prompt} 
                isWinner={prompt === winningPrompt}
                onSimplify={() => onSimplifyPrompt(groupIndex, promptIndex)}
                isSimplifying={
                  simplifyingPromptIndex?.groupIndex === groupIndex &&
                  simplifyingPromptIndex?.promptIndex === promptIndex
                }
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};