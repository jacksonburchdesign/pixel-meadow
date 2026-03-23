import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

export const Navbar = () => {
  const [sessionTime, setSessionTime] = useState(0);
  const { user } = useAuth();
  const navigate = useNavigate();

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

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <nav className="flex justify-between items-center p-4 bg-slate-800/80 backdrop-blur-md border-b border-slate-700 fixed top-0 w-full z-50">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-semibold text-emerald-400 tracking-wide">Pixel Meadow</h1>
      </div>
      <div className="flex items-center gap-4">
        {user && (
          <div className="flex items-center gap-3 border-r border-slate-600 pr-4">
            <span className="text-sm text-slate-300 font-medium">
              {user.displayName || user.email?.split('@')[0] || 'Player'}
            </span>
            {user.photoURL && (
              <img src={user.photoURL} alt="Avatar" className="w-8 h-8 rounded-full border border-emerald-500 shadow-sm" />
            )}
            <button 
              onClick={handleSignOut}
              className="text-xs text-rose-400 hover:text-rose-300 px-2 py-1 border border-slate-600 hover:border-rose-400/50 rounded transition-colors ml-2"
            >
              Sign Out
            </button>
          </div>
        )}
        <div className="text-sm text-slate-300 bg-slate-700/50 px-3 py-1.5 rounded-full flex items-center gap-2 border border-slate-600/50">
          <span className="opacity-80">Session Mindful Time:</span>
          <span className="font-mono text-emerald-400 font-medium">{formatTime(sessionTime)}</span>
        </div>
      </div>
    </nav>
  );
};
