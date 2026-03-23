import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { PhaserLobby } from './components/PhaserLobby';
import { Onboarding } from './components/Onboarding';
import { AuthProvider, useAuth } from './context/AuthContext';
import { lazy, Suspense } from 'react';

// Lazy loaded mini-games (Code Splitting)
const KoiGarden = lazy(() => import('./games/KoiGarden'));
const VineWeaver = lazy(() => import('./games/VineWeaver'));
const GeodeCracker = lazy(() => import('./games/GeodeCracker'));

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const AppContent = () => {
  const location = useLocation();
  const isOnboarding = location.pathname === '/';
  const { user } = useAuth();

  return (
    <div className="h-screen w-screen bg-slate-900 text-slate-100 flex flex-col overflow-hidden">
      {(!isOnboarding && user) && <Navbar />}
      <main className="flex-grow relative h-full">
        {(!isOnboarding && user) && <PhaserLobby />}
        
        <Routes>
          <Route path="/" element={<Onboarding />} />
          <Route path="/hometown" element={<ProtectedRoute><></></ProtectedRoute>} />
          
          <Route path="/arcade/koi-garden" element={
            <ProtectedRoute>
              <Suspense fallback={
                <div className="absolute inset-0 z-10 bg-black/80 backdrop-blur-sm pt-16 flex items-center justify-center text-emerald-400 tracking-widest text-lg font-light animate-pulse">
                  Attuning to the Garden...
                </div>
              }>
                <div className="absolute inset-0 z-10 bg-black/80 backdrop-blur-sm pt-16 overflow-y-auto">
                  <div className="min-h-full flex items-center justify-center p-4">
                    <KoiGarden />
                  </div>
                </div>
              </Suspense>
            </ProtectedRoute>
          } />
          
          <Route path="/arcade/vine-weaver" element={
            <ProtectedRoute>
              <Suspense fallback={
                <div className="absolute inset-0 z-10 bg-black/80 backdrop-blur-sm pt-16 flex items-center justify-center text-green-400 tracking-widest text-lg font-light animate-pulse">
                  Growing the Vines...
                </div>
              }>
                <div className="absolute inset-0 z-10 bg-black/80 backdrop-blur-sm pt-16 overflow-y-auto">
                  <div className="min-h-full flex items-center justify-center p-4">
                    <VineWeaver />
                  </div>
                </div>
              </Suspense>
            </ProtectedRoute>
          } />

          <Route path="/arcade/geode-cracker" element={
            <ProtectedRoute>
              <Suspense fallback={
                <div className="absolute inset-0 z-10 bg-black/80 backdrop-blur-sm pt-16 flex items-center justify-center text-purple-400 tracking-widest text-lg font-light animate-pulse">
                  Revealing Geodes...
                </div>
              }>
                <div className="absolute inset-0 z-10 bg-black/80 backdrop-blur-sm pt-16 overflow-y-auto">
                  <div className="min-h-full flex items-center justify-center p-4">
                    <GeodeCracker />
                  </div>
                </div>
              </Suspense>
            </ProtectedRoute>
          } />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
