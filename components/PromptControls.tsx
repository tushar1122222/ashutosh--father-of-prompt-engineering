import React from 'react';

interface PromptControlsProps {
  promptCount: number;
  onPromptCountChange: (count: number) => void;
  style: string;
  onStyleChange: (style: string) => void;
  category: string;
  onCategoryChange: (category: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  selectionCount: number;
  appendSentence: boolean;
  onAppendSentenceChange: (checked: boolean) => void;
  sentenceToAppend: string;
  onSentenceToAppendChange: (text: string) => void;
}

export const PromptControls: React.FC<PromptControlsProps> = ({
  promptCount,
  onPromptCountChange,
  style,
  onStyleChange,
  category,
  onCategoryChange,
  onGenerate,
  isGenerating,
  selectionCount,
  appendSentence,
  onAppendSentenceChange,
  sentenceToAppend,
  onSentenceToAppendChange,
}) => {
  const styles = [
    'Default', 
    'Abstract',
    'Anime', 
    'Cartoon',
    'Cinematic', 
    'Cyberpunk',
    'Fantasy', 
    'Gothic',
    'Illustration',
    'Line Art',
    'Mandala Art',
    'Minimalist',
    'Photorealistic', 
    'Raster',
    'Retro', 
    'Silhouette',
    'Steampunk',
    'Surrealism',
    'Technology',
    'Vector',
    'Watercolor',
  ];

  const categories = [
    'Default',
    'Mascot Logo',
    'Logo Design',
    'Character Design',
    'T-Shirt Design',
    'Sticker Design',
    'Website Hero Image',
    'Book Cover',
    'Game Asset',
    'Architectural Visualization',
    'Product Photography',
    'Food Photography',
  ];

  const isGenerateDisabled = isGenerating || selectionCount === 0;

  const getButtonText = () => {
    if (isGenerating) return 'Generating...';
    if (selectionCount === 1) return 'Generate Prompts';
    if (selectionCount > 1) return `Generate for ${selectionCount} Images`;
    return 'Generate Prompts';
  };

  const handlePromptCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow user to clear the field, default to 1
    if (value === '') {
      onPromptCountChange(1);
      return;
    }
    const count = parseInt(value, 10);
    if (!isNaN(count)) {
      // Clamp the value to be within a reasonable range
      onPromptCountChange(Math.max(1, Math.min(1000, count)));
    }
  };

  return (
    <div className="mt-6 space-y-4">
      <div className="flex flex-col sm:flex-row items-center gap-4 flex-wrap">
        <div className="w-full sm:w-auto flex items-center gap-2">
            <label htmlFor="prompt-count" className="font-medium text-gray-300 whitespace-nowrap">
              Prompts:
            </label>
            <input
              id="prompt-count"
              type="number"
              min="1"
              max="1000"
              value={promptCount}
              onChange={handlePromptCountChange}
              className="w-28 bg-gray-700 border border-gray-600 text-gray-200 rounded-lg p-2.5 text-center focus:ring-purple-500 focus:border-purple-500 transition disabled:opacity-50"
              aria-label="Number of prompts"
              disabled={isGenerating}
            />
        </div>
        <div className="w-full sm:w-auto flex items-center gap-2">
          <label htmlFor="category-select" className="font-medium text-gray-300 whitespace-nowrap">
            Category:
          </label>
          <select
            id="category-select"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 text-gray-200 rounded-lg p-2.5 focus:ring-purple-500 focus:border-purple-500 transition"
            disabled={isGenerating}
          >
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="w-full sm:w-auto flex items-center gap-2">
          <label htmlFor="style-select" className="font-medium text-gray-300 whitespace-nowrap">
            Style:
          </label>
          <select
            id="style-select"
            value={style}
            onChange={(e) => onStyleChange(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 text-gray-200 rounded-lg p-2.5 focus:ring-purple-500 focus:border-purple-500 transition"
            disabled={isGenerating}
          >
            {styles.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        
        {/* Spacer to push button to the right on larger screens */}
        <div className="hidden sm:block sm:flex-grow"></div>

        <button
          onClick={onGenerate}
          disabled={isGenerateDisabled}
          className="w-full sm:w-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-lg hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-purple-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-600 disabled:to-gray-700"
        >
          {getButtonText()}
        </button>
      </div>
      {selectionCount === 0 && (
        <p className="text-xs text-center text-gray-500 -mt-2">
            Please select an image to enable generation.
        </p>
      )}

      <div className="w-full flex flex-col sm:flex-row items-center gap-4 p-3 bg-gray-900/30 rounded-lg border border-gray-700/50">
        <div className="flex-shrink-0 flex items-center gap-3">
            <input
                id="append-sentence-checkbox"
                type="checkbox"
                checked={appendSentence}
                onChange={(e) => onAppendSentenceChange(e.target.checked)}
                className="w-5 h-5 text-purple-500 bg-gray-700 border-gray-600 rounded focus:ring-purple-600 focus:ring-offset-gray-800 cursor-pointer"
                disabled={isGenerating}
            />
            <label htmlFor="append-sentence-checkbox" className="font-medium text-gray-300 cursor-pointer">
                Append to all prompts:
            </label>
        </div>
        <input
          id="append-sentence-input"
          type="text"
          value={sentenceToAppend}
          onChange={(e) => onSentenceToAppendChange(e.target.value)}
          disabled={!appendSentence || isGenerating}
          placeholder="e.g., 4k, cinematic lighting, --ar 16:9"
          className="w-full bg-gray-700 border border-gray-600 text-gray-200 rounded-lg p-2.5 focus:ring-purple-500 focus:border-purple-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Text to append to all prompts"
        />
      </div>
    </div>
  );
};