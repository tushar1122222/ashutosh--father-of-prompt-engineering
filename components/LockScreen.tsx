
import React, { useState, useEffect } from 'react';

interface LockScreenProps {
  onUnlock: () => void;
}

const CORRECT_PASSWORD = '22558800';

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === CORRECT_PASSWORD) {
      onUnlock();
    } else {
      setError('ACCESS DENIED: INVALID CREDENTIALS');
      setPassword('');
      setTimeout(() => setError(''), 2000);
    }
  };
  
  // Blinking cursor effect
  const [showCursor, setShowCursor] = useState(true);
  useEffect(() => {
    const cursorInterval = setInterval(() => {
        setShowCursor(prev => !prev);
    }, 500);
    return () => clearInterval(cursorInterval);
  }, []);

  return (
    <div className="bg-gray-900 min-h-screen text-green-400 font-mono flex items-center justify-center p-4">
      <div 
        className="w-full max-w-md bg-black/50 p-8 rounded-lg border border-green-800/50 shadow-[0_0_25px_rgba(74,222,128,0.4)] relative overflow-hidden"
        style={{ textShadow: '0 0 5px rgba(74, 222, 128, 0.5)' }}
      >
        <div 
            className="absolute -top-2 left-0 w-full h-full bg-repeat-y"
            style={{
                backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
                backgroundSize: '100% 4px',
                animation: 'glitch-scan 8s infinite steps(8, end) alternate'
            }}
            aria-hidden="true"
        ></div>
        <div className="absolute top-0 left-0 w-full h-1.5 bg-green-400 opacity-50" style={{ animation: 'glitch-line 3s infinite linear' }}></div>
        
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-center mb-2">[ SYSTEM LOCKED ]</h1>
          <p className="text-center text-sm mb-6">[ AUTHENTICATION REQUIRED ]</p>
          
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="password-input" className="block mb-2 text-left">{'>'} Enter Passphrase:</label>
              <div className="relative flex items-center bg-gray-900/50 border border-green-700 rounded-sm p-2">
                 <span className="text-green-400 mr-2">$</span>
                 <input
                    type="password"
                    id="password-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent text-green-400 font-mono focus:outline-none"
                    autoFocus
                 />
                 {showCursor && <span className="w-2 h-5 bg-green-400 animate-pulse"></span>}
              </div>
            </div>
            
            <button
              type="submit"
              className="w-full bg-green-900/50 border border-green-700 text-green-400 font-bold py-2 px-4 rounded-sm hover:bg-green-800/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black focus:ring-green-500 transition-all duration-300"
            >
              [ DECRYPT ]
            </button>
          </form>
          
          {error && (
            <div className="mt-4 text-center text-red-500 bg-red-900/30 p-2 border border-red-700 rounded-sm" role="alert">
              <p>{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
