import React, { useState, useEffect, useRef } from 'react';

interface LoaderProps {
  status?: string;
}

export const Loader: React.FC<LoaderProps> = ({ status = "Initializing..." }) => {
  const [displayText, setDisplayText] = useState('');
  // FIX: Initialize useRef with null. The overload for useRef without arguments might not be available in the project's React types version.
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!status) return;

    let iterations = 0;
    const chars = '█▓▒░<>/\\{}[]*^?#_';

    const animate = () => {
      // Adjust speed based on text length for better effect
      const speed = Math.max(0.2, 1 - status.length / 50);
      iterations += speed;

      const newText = status
        .split('')
        .map((char, index) => {
          if (char === ' ') return ' '; // Preserve spaces
          if (index < iterations) {
            return status[index];
          }
          return chars[Math.floor(Math.random() * chars.length)];
        })
        .join('');

      setDisplayText(newText);

      if (iterations < status.length) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayText(status); // Ensure final text is correct and stable
      }
    };

    // Clear previous animation frame if status changes
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    setDisplayText(''); // Reset text on new status
    animate();

    // Cleanup on unmount
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [status]);

  return (
    <div className="flex flex-col justify-center items-center py-8 gap-4">
      <div 
        className="font-mono text-lg text-center text-green-400 bg-black/50 p-4 rounded-md border border-green-800/50 shadow-[0_0_15px_rgba(74,222,128,0.3)] relative overflow-hidden w-full max-w-xl"
        style={{ textShadow: '0 0 5px rgba(74, 222, 128, 0.5)' }}
        aria-live="polite"
        aria-busy="true"
      >
        <div className="absolute top-0 left-0 w-full h-1.5 bg-green-400 opacity-50" style={{ animation: 'glitch-line 2.5s infinite linear' }}></div>
        <div 
            className="absolute -top-2 left-0 w-full h-full bg-repeat-y"
            style={{
                backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
                backgroundSize: '100% 4px',
                animation: 'glitch-scan 8s infinite steps(8, end) alternate'
            }}
            aria-hidden="true"
        ></div>
        <p className="min-h-[3rem] flex items-center justify-center break-words p-2 relative z-10">
          {displayText || '\u00A0'}
        </p>
      </div>
    </div>
  );
};
