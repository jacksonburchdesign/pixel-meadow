import { useState, useEffect } from 'react';

export const Navbar = () => {
  const [sessionTime, setSessionTime] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSessionTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <nav className="flex justify-between items-center p-4 bg-slate-800/80 backdrop-blur-md border-b border-slate-700 fixed top-0 w-full z-50">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-semibold text-emerald-400 tracking-wide">Pixel Meadow</h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-sm text-slate-300 bg-slate-700/50 px-3 py-1.5 rounded-full flex items-center gap-2 border border-slate-600/50">
          <span className="opacity-80">Session Mindful Time:</span>
          <span className="font-mono text-emerald-400 font-medium">{formatTime(sessionTime)}</span>
        </div>
      </div>
    </nav>
  );
};
