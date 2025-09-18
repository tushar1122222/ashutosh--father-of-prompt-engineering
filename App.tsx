
import React, { useState, useCallback, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { PromptControls } from './components/PromptControls';
import { PromptList } from './components/PromptList';
import { Loader } from './components/Loader';
import { generatePromptsFromImage, findWinningPrompt, simplifyPrompt } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import { ApiKeyPrompt } from './components/ApiKeyPrompt';
import { LogoutIcon } from './components/icons/LogoutIcon';
import { TrashIcon } from './components/icons/TrashIcon';
import { GeneratedPrompts } from './types';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  const [promptCount, setPromptCount] = useState<number>(3);
  const [style, setStyle] = useState<string>('Default');
  const [category, setCategory] = useState<string>('Default');
  const [generatedPrompts, setGeneratedPrompts] = useState<GeneratedPrompts[]>([]);
  const [loadingStatus, setLoadingStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [appendSentence, setAppendSentence] = useState<boolean>(false);
  const [sentenceToAppend, setSentenceToAppend] = useState<string>('');
  const [winningPrompt, setWinningPrompt] = useState<string | null>(null);
  const [isFindingWinner, setIsFindingWinner] = useState<boolean>(false);
  const [simplifyingPromptIndex, setSimplifyingPromptIndex] = useState<{ groupIndex: number, promptIndex: number } | null>(null);

  useEffect(() => {
    const storedApiKey = localStorage.getItem('geminiApiKey');
    if (storedApiKey) {
      setApiKey(storedApiKey);
    }
  }, []);

  useEffect(() => {
    // Clean up object URLs on unmount to prevent memory leaks
    return () => {
      imageUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [imageUrls]);

  const handleApiKeySubmit = (submittedApiKey: string) => {
    localStorage.setItem('geminiApiKey', submittedApiKey);
    setApiKey(submittedApiKey);
  };

  const handleClearApiKey = () => {
    localStorage.removeItem('geminiApiKey');
    setApiKey(null);
  };

  const handleImageUpload = (files: File[]) => {
    const newFiles = [...imageFiles, ...files];
    const newUrls = files.map(file => URL.createObjectURL(file));

    setImageFiles(newFiles);
    setImageUrls(prevUrls => [...prevUrls, ...newUrls]);
    setSelectedIndices(new Set());
    setGeneratedPrompts([]);
    setError(null);
  };

  const handleDeleteImage = (indexToDelete: number) => {
    const newImageFiles = imageFiles.filter((_, index) => index !== indexToDelete);
    const newImageUrls = imageUrls.filter((_, index) => index !== indexToDelete);

    URL.revokeObjectURL(imageUrls[indexToDelete]);

    setImageFiles(newImageFiles);
    setImageUrls(newImageUrls);
    
    const newSelectedIndices = new Set<number>();
    selectedIndices.forEach(selectedIndex => {
        if (selectedIndex < indexToDelete) {
            newSelectedIndices.add(selectedIndex);
        } else if (selectedIndex > indexToDelete) {
            newSelectedIndices.add(selectedIndex - 1);
        }
    });
    setSelectedIndices(newSelectedIndices);
  };
  
  const performDeletion = (indicesToDelete: Set<number>) => {
    if (indicesToDelete.size === 0) return;

    if (indicesToDelete.size === imageFiles.length) {
        imageUrls.forEach(url => URL.revokeObjectURL(url));
        setImageFiles([]);
        setImageUrls([]);
    } else {
        const newImageFiles = imageFiles.filter((_, index) => !indicesToDelete.has(index));
        const newImageUrls = imageUrls.filter((_, index) => !indicesToDelete.has(index));
        
        imageUrls.forEach((url, index) => {
            if (indicesToDelete.has(index)) {
                URL.revokeObjectURL(url);
            }
        });

        setImageFiles(newImageFiles);
        setImageUrls(newImageUrls);
    }

    setSelectedIndices(new Set());
    setError(null);
    setGeneratedPrompts([]);
    setWinningPrompt(null);
  };
  
  const handleDeleteAll = () => {
    if (window.confirm('Are you sure you want to delete all images?')) {
      const allIndices = new Set(imageFiles.map((_, i) => i));
      performDeletion(allIndices);
    }
  };

  const handleBulkDelete = () => {
    const input = window.prompt(
      'Enter "all" to delete all images, or a range (e.g., "1-50") to delete specific images. The range is 1-based and inclusive.',
      ''
    );

    if (input === null) return;

    const trimmedInput = input.trim().toLowerCase();

    if (trimmedInput === 'all') {
      handleDeleteAll();
      return;
    }

    const rangeMatch = trimmedInput.match(/^(\d+)-(\d+)$/);
    if (rangeMatch) {
      let start = parseInt(rangeMatch[1], 10) - 1;
      let end = parseInt(rangeMatch[2], 10) - 1;

      if (start > end) {
        [start, end] = [end, start];
      }
      
      if (start < 0 || end >= imageFiles.length) {
        setError(`Invalid range. Please provide numbers between 1 and ${imageFiles.length}.`);
        return;
      }
      
      const indicesToDelete = new Set<number>();
      for (let i = start; i <= end; i++) {
        indicesToDelete.add(i);
      }

      if(window.confirm(`Are you sure you want to delete images ${start + 1} through ${end + 1}?`)){
        performDeletion(indicesToDelete);
      }
    } else {
      setError('Invalid format. Please enter "all" or a range like "1-1000".');
    }
  };
  
  const handleGeneratePrompts = useCallback(async () => {
    if (selectedIndices.size === 0) {
      setError('Please select at least one image to generate prompts.');
      return;
    }
    
    if (!apiKey) {
      setError('API Key is not set.');
      return;
    }

    setLoadingStatus('Initializing prompt generation...');
    setError(null);
    setGeneratedPrompts([]);
    setWinningPrompt(null);

    const indicesToProcess = Array.from(selectedIndices).sort((a,b) => a-b);
    const allResults: GeneratedPrompts[] = [];

    for (let i = 0; i < indicesToProcess.length; i++) {
      const imageIndex = indicesToProcess[i];
      const imageFile = imageFiles[imageIndex];
      setLoadingStatus(`Generating for image ${i + 1} of ${indicesToProcess.length} (Image #${imageIndex + 1})`);
      
      try {
        const { base64, mimeType } = await fileToBase64(imageFile);
        const prompts = await generatePromptsFromImage(apiKey, base64, mimeType, promptCount, style, category, appendSentence, sentenceToAppend);
        allResults.push({ imageIndex, prompts });
        setGeneratedPrompts([...allResults]);
      } catch (err) {
        console.error(err);
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Error on image ${i + 1}: ${errorMessage}. Stopping generation.`);
        if (err instanceof Error && err.message.includes('API key not valid')) {
            handleClearApiKey();
        }
        setLoadingStatus(null);
        return; // Stop the batch process on the first error
      }
    }

    setLoadingStatus(null);
  }, [imageFiles, selectedIndices, promptCount, style, category, apiKey, appendSentence, sentenceToAppend]);
  
  const handleFindWinningPrompt = useCallback(async () => {
    if (generatedPrompts.length === 0 || !apiKey) return;

    setIsFindingWinner(true);
    setError(null);
    setWinningPrompt(null);

    const allPrompts = generatedPrompts.flatMap(group => group.prompts);

    try {
        const winner = await findWinningPrompt(apiKey, allPrompts);
        setWinningPrompt(winner);
    } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : 'An unknown error occurred while finding the winning prompt.');
    } finally {
        setIsFindingWinner(false);
    }
  }, [generatedPrompts, apiKey]);
  
  const handleSimplifyPrompt = useCallback(async (groupIndex: number, promptIndex: number) => {
    if (!apiKey) {
      setError('API Key is not set.');
      return;
    }

    const promptToSimplify = generatedPrompts[groupIndex]?.prompts[promptIndex];
    if (!promptToSimplify) {
      setError('Could not find the prompt to simplify.');
      return;
    }

    setSimplifyingPromptIndex({ groupIndex, promptIndex });
    setError(null);

    try {
      const simplifiedPrompt = await simplifyPrompt(apiKey, promptToSimplify);
      
      setGeneratedPrompts(currentPrompts => {
        const newPrompts = currentPrompts.map(group => ({ ...group, prompts: [...group.prompts] }));
        newPrompts[groupIndex].prompts[promptIndex] = simplifiedPrompt;
        
        if (winningPrompt === promptToSimplify) {
          setWinningPrompt(simplifiedPrompt);
        }

        return newPrompts;
      });

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred while simplifying the prompt.');
    } finally {
      setSimplifyingPromptIndex(null);
    }
  }, [apiKey, generatedPrompts, winningPrompt]);

  const handleSelectAllImages = useCallback(() => {
    if (imageFiles.length > 0) {
      const allIndices = new Set(imageFiles.map((_, i) => i));
      setSelectedIndices(allIndices);
    }
  }, [imageFiles]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;

      // Ignore shortcuts if user is typing in form elements
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) {
        return;
      }

      // Shortcut: Ctrl+A or Cmd+A to select all images
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
        if (imageFiles.length > 0) {
          event.preventDefault(); // Prevent browser's default text selection
          handleSelectAllImages();
        }
      }

      // Shortcut: Enter to generate prompts
      if (event.key === 'Enter') {
        // Let buttons handle their own Enter key press
        if (target.tagName === 'BUTTON') {
          return;
        }
        event.preventDefault();
        handleGeneratePrompts();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleGeneratePrompts, handleSelectAllImages, imageFiles.length]);

  if (!apiKey) {
    return <ApiKeyPrompt onApiKeySubmit={handleApiKeySubmit} />;
  }

  return (
    <div className="bg-gray-900 min-h-screen text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8 relative">
          <p className="text-2xl sm:text-3xl font-serif text-yellow-400 mb-2">
            🔱 Om Namah Shivaya 🔱
          </p>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            Ashutosh, father of Prompt Engineering
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Turn your images into descriptive text-to-image prompts.
          </p>
           <button 
            onClick={handleClearApiKey} 
            className="absolute top-0 right-0 mt-2 text-gray-500 hover:text-white transition-colors flex items-center gap-2 text-sm"
            aria-label="Change API Key"
          >
            <LogoutIcon className="w-5 h-5" />
            <span>Change Key</span>
          </button>
        </header>

        <main className="space-y-8">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-lg">
            <ImageUploader 
              onImageUpload={handleImageUpload} 
              imageUrls={imageUrls}
              selectedIndices={selectedIndices}
              onSelectionChange={setSelectedIndices}
              onDeleteImage={handleDeleteImage}
              onDeleteAll={handleDeleteAll}
            />
            {imageFiles.length > 0 && (
              <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-4 mt-4">
                <button onClick={handleBulkDelete} className="text-sm bg-gray-700 hover:bg-gray-600 text-gray-300 font-semibold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2">
                  <TrashIcon className="w-4 h-4" />
                  Bulk Delete...
                </button>
              </div>
            )}
            <PromptControls
              promptCount={promptCount}
              onPromptCountChange={setPromptCount}
              style={style}
              onStyleChange={setStyle}
              category={category}
              onCategoryChange={setCategory}
              onGenerate={handleGeneratePrompts}
              isGenerating={!!loadingStatus}
              selectionCount={selectedIndices.size}
              appendSentence={appendSentence}
              onAppendSentenceChange={setAppendSentence}
              sentenceToAppend={sentenceToAppend}
              onSentenceToAppendChange={setSentenceToAppend}
            />
          </div>
          
          {loadingStatus && <Loader status={loadingStatus} />}

          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-center" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {!loadingStatus && generatedPrompts.length > 0 && (
            <PromptList 
              promptGroups={generatedPrompts}
              imageUrls={imageUrls}
              winningPrompt={winningPrompt}
              onFindWinner={handleFindWinningPrompt}
              isFindingWinner={isFindingWinner}
              onSimplifyPrompt={handleSimplifyPrompt}
              simplifyingPromptIndex={simplifyingPromptIndex}
            />
          )}
        </main>
        <footer className="text-center mt-12 text-gray-500 text-sm">
            <p>Powered by Google Gemini</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
