import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { GoogleAuthProvider, signInWithPopup, getAdditionalUserInfo } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

export const Onboarding = () => {
  const [slide, setSlide] = useState(1);
  const [characterName, setCharacterName] = useState('');
  const [characterGender, setCharacterGender] = useState<'boy' | 'girl' | null>(null);
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    // Redirect already logged-in users to the hometown
    if (!loading && user && slide === 1) {
      navigate('/hometown');
    }
  }, [user, loading, slide, navigate]);

  useEffect(() => {
    // Slide 1 interaction
    const handleKeyDown = (e: KeyboardEvent) => {
      if (slide === 1 && e.code === 'Space') {
        e.preventDefault();
        setSlide(2);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slide]);

  const handleGoogleAuth = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const additionalInfo = getAdditionalUserInfo(result);

      if (additionalInfo?.isNewUser) {
        setSlide(3.5); // "Slide 3b" for character setup
      } else {
        navigate('/hometown');
      }
    } catch (error) {
      console.error("Auth Error:", error);
    }
  };

  const handleCompleteSetup = () => {
    if (!characterName || !characterGender) return;
    
    // Advance instantly so the user is never blocked by a hanging database connection
    setSlide(4);

    if (user) {
      setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        characterSettings: {
          name: characterName,
          gender: characterGender,
        },
        createdAt: new Date(),
      }, { merge: true }).catch(error => {
        console.error("Profile Setup Error (Firestore might not be enabled):", error);
      });
    }
  };

  const handleStartGame = () => {
    navigate('/hometown');
  };

  return (
    <div className="min-h-screen w-full bg-slate-900 text-slate-100 flex flex-col relative overflow-hidden font-mono">

      {/* Background effect */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, #10b981 0%, transparent 70%)' }} />

      {/* Main Content Area */}
      <div className="flex-grow flex items-center justify-center relative z-10 px-4">

        {/* Slide 1: Title Screen */}
        {slide === 1 && (
          <div className="flex flex-col items-center animate-fade-in text-center">
            <h1 className="text-6xl md:text-8xl font-black mb-4 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]">
              PIXEL MEADOW
            </h1>
            <h2 className="text-2xl md:text-3xl font-bold text-emerald-500 mb-16 tracking-widest uppercase">
              Peaceful Play for a Peaceful Mind.
            </h2>

            <div className="animate-pulse flex flex-col items-center mt-12">
              <p className="text-xl md:text-2xl text-slate-300 tracking-[0.2em] font-light">
                [ PRESS SPACE TO START ]
              </p>
            </div>
          </div>
        )}

        {/* Slide 2: Lore & Instructions */}
        {slide === 2 && (
          <div className="flex flex-col items-center max-w-2xl animate-fade-in text-center space-y-8">
            <h2 className="text-4xl font-bold text-emerald-400 drop-shadow-md">The Journey Begins</h2>

            <p className="text-lg text-slate-300 leading-relaxed bg-slate-800/50 p-6 rounded-xl border border-emerald-900/50 shadow-xl shadow-emerald-900/20">
              Welcome to the Hometown. A sanctuary where mindfulness meets play. As you explore the Arcade, you will discover the <span className="text-emerald-300 font-semibold">Ancient Wisdom</span> hidden within each cabinet.
            </p>
            <p className="text-lg text-slate-300 leading-relaxed bg-slate-800/50 p-6 rounded-xl border border-emerald-900/50 shadow-xl shadow-emerald-900/20">
              Collect these rewards to prove your clarity and evolve into a <span className="text-teal-300 font-bold uppercase tracking-wider">Wise Leader</span>. The path is simple: walk your avatar, interact with the cabinets, and focus your mind.
            </p>

            <button
              onClick={() => setSlide(3)}
              className="mt-8 px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-transform hover:scale-105 active:scale-95 shadow-lg shadow-emerald-900/50 tracking-wider text-xl"
            >
              CONTINUE ➔
            </button>
          </div>
        )}

        {/* Slide 3: Authentication */}
        {slide === 3 && (
          <div className="flex flex-col items-center p-12 bg-slate-800/80 rounded-2xl border-2 border-slate-700 shadow-2xl backdrop-blur-md animate-fade-in w-full max-w-md">
            <h2 className="text-3xl font-bold text-emerald-400 mb-8 tracking-widest text-center">ACCESS TERMINAL</h2>

            <div className="space-y-6 w-full">
              <button
                onClick={handleGoogleAuth}
                className="w-full py-4 px-6 bg-slate-700 hover:bg-slate-600 border border-slate-500 rounded-xl flex items-center justify-center gap-4 transition-all hover:border-emerald-500 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] group"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                <span className="text-lg font-semibold text-slate-200 group-hover:text-emerald-400 transition-colors">Sign in with Google</span>
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-600"></div>
                <span className="flex-shrink-0 mx-4 text-slate-500 text-sm uppercase tracking-widest">or</span>
                <div className="flex-grow border-t border-slate-600"></div>
              </div>

              <button
                onClick={handleGoogleAuth}
                className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-500 border border-emerald-500 rounded-xl flex items-center justify-center gap-4 transition-all hover:shadow-[0_0_20px_rgba(16,185,129,0.4)]"
              >
                <span className="text-lg font-semibold text-white">Create Account</span>
              </button>
            </div>
          </div>
        )}

        {/* Slide 3.5: Character Setup for New Users */}
        {slide === 3.5 && (
          <div className="flex flex-col items-center p-8 bg-slate-800/80 rounded-2xl border-2 border-emerald-900 shadow-2xl backdrop-blur-md animate-fade-in w-full max-w-lg">
            <h2 className="text-3xl font-bold text-emerald-400 mb-2">Create Character</h2>
            <p className="text-slate-400 mb-8 text-center">Configure your avatar for the Meadow.</p>

            <div className="w-full space-y-6">
              <div>
                <label className="block text-slate-300 font-semibold mb-2 tracking-wider">CHARACTER NAME</label>
                <input
                  type="text"
                  value={characterName}
                  onChange={(e) => setCharacterName(e.target.value)}
                  className="w-full bg-slate-900 border-2 border-slate-700 rounded-lg px-4 py-3 text-emerald-300 font-bold focus:outline-none focus:border-emerald-500 transition-colors placeholder-slate-600"
                  placeholder="Enter name..."
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-2 tracking-wider">SELECT AVATAR</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setCharacterGender('boy')}
                    className={`py-4 rounded-xl border-2 transition-all font-bold tracking-widest ${characterGender === 'boy' ? 'border-emerald-500 bg-emerald-900/40 text-emerald-400' : 'border-slate-700 bg-slate-900 text-slate-500 hover:border-slate-500 hover:bg-slate-800'}`}
                  >
                    BOY
                  </button>
                  <button
                    onClick={() => setCharacterGender('girl')}
                    className={`py-4 rounded-xl border-2 transition-all font-bold tracking-widest ${characterGender === 'girl' ? 'border-emerald-500 bg-emerald-900/40 text-emerald-400' : 'border-slate-700 bg-slate-900 text-slate-500 hover:border-slate-500 hover:bg-slate-800'}`}
                  >
                    GIRL
                  </button>
                </div>
              </div>

              <button
                onClick={handleCompleteSetup}
                disabled={!characterName || !characterGender}
                className="w-full py-4 mt-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:hover:bg-emerald-600 text-white font-bold rounded-lg transition-all tracking-widest disabled:cursor-not-allowed"
              >
                GO TO MEADOW
              </button>
            </div>
          </div>
        )}

        {/* Slide 4: Welcome & TOS */}
        {slide === 4 && (
          <div className="flex flex-col items-center bg-slate-800/80 p-10 rounded-2xl border border-slate-700 shadow-2xl backdrop-blur-md animate-fade-in max-w-lg text-center">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6 border-2 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]">
              <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h2 className="text-3xl font-bold text-white mb-4">Welcome to Pixel Meadow!</h2>
            <p className="text-slate-300 mb-8 border-b border-slate-700 pb-8">
              Your avatar <span className="text-emerald-400 font-bold">{characterName}</span> has been successfully registered. You are now ready to begin your journey toward becoming a Wise Leader.
            </p>

            <div className="flex items-start text-left bg-slate-900/50 p-4 rounded-lg border border-slate-700 mb-8 text-sm text-slate-400">
              <input type="checkbox" className="mt-1 mr-3 w-4 h-4 rounded border-slate-600 bg-slate-700 accent-emerald-500" id="tos" defaultChecked />
              <label htmlFor="tos">
                I accept the <a href="/terms" className="text-emerald-400 hover:underline">Terms of Service</a> and <a href="/privacy" className="text-emerald-400 hover:underline">Privacy Policy</a> to begin playing.
              </label>
            </div>

            <button
              onClick={handleStartGame}
              className="w-full px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-transform hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(16,185,129,0.3)] tracking-widest text-xl"
            >
              START GAME
            </button>
          </div>
        )}

      </div>

      {/* Footer */}
      <footer className="relative z-10 w-full p-6 flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm border-t border-slate-800 bg-slate-900/90 gap-4 md:gap-0">
        <div className="flex gap-6">
          <a href="/privacy" className="hover:text-emerald-400 transition-colors">Privacy Policy</a>
          <a href="/terms" className="hover:text-emerald-400 transition-colors">Terms of Service</a>
          <a href="/support" className="hover:text-emerald-400 transition-colors">Support</a>
        </div>
        <div>
          Created By <a href="https://jacksonburch.cloud" target="_blank" rel="noopener noreferrer" className="text-emerald-500 font-semibold hover:text-emerald-400 transition-colors drop-shadow-[0_0_5px_rgba(16,185,129,0.3)]">Jackson Burch</a>
        </div>
      </footer>
    </div>
  );
};
