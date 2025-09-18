import { useState, useEffect, useRef } from 'react';

/**
 * A custom React hook that simulates a typewriter effect for a given string.
 * @param text The full string to be typed out.
 * @param speed The delay in milliseconds between each character. Defaults to 20ms.
 * @returns An object containing the currently typed text (`typedText`) and a boolean indicating if typing is in progress (`isTyping`).
 */
export const useTypewriter = (text: string, speed: number = 20) => {
  const [typedText, setTypedText] = useState('');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!text) return;

    // Reset state for new text
    setTypedText('');
    
    if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
    }
    
    let i = 0;
    const type = () => {
        if (i < text.length) {
            setTypedText((prev) => prev + text.charAt(i));
            i++;
            timeoutRef.current = setTimeout(type, speed);
        }
    };

    // Start typing after a short initial delay
    const startTimeout = setTimeout(type, 100);

    // Cleanup function to clear timeouts when the component unmounts or text changes
    return () => {
        clearTimeout(startTimeout);
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
    };
  }, [text, speed]);

  const isTyping = typedText.length < text.length;

  return { typedText, isTyping };
};
