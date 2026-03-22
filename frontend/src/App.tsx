import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { PhaserLobby } from './components/PhaserLobby';
import { lazy, Suspense } from 'react';

// Lazy loaded mini-games (Code Splitting)
const KoiGarden = lazy(() => import('./games/KoiGarden'));
const VineWeaver = lazy(() => import('./games/VineWeaver'));
const GeodeCracker = lazy(() => import('./games/GeodeCracker'));

function App() {
  return (
    <Router>
      <div className="h-screen w-screen bg-slate-900 text-slate-100 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-grow relative h-full">
          <Routes>
            <Route path="/" element={<PhaserLobby />} />
            
            <Route path="/arcade/koi-garden" element={
              <Suspense fallback={
                <div className="w-full h-full flex items-center justify-center bg-slate-900 text-emerald-400 tracking-widest text-lg font-light animate-pulse">
                  Attuning to the Garden...
                </div>
              }>
                <div className="absolute inset-0 z-10 bg-black/80 backdrop-blur-sm pt-16 overflow-y-auto">
                  <div className="min-h-full flex items-center justify-center p-4">
                    <KoiGarden />
                  </div>
                </div>
                {/* Keep the lobby rendering in the background underneath */}
                <PhaserLobby />
              </Suspense>
            } />
            
            <Route path="/arcade/vine-weaver" element={
              <Suspense fallback={<div className="w-full h-full flex items-center justify-center bg-slate-900 text-green-400 tracking-widest text-lg font-light animate-pulse">Growing the Vines...</div>}>
                <div className="absolute inset-0 z-10 bg-black/80 backdrop-blur-sm pt-16 overflow-y-auto">
                  <div className="min-h-full flex items-center justify-center p-4">
                    <VineWeaver />
                  </div>
                </div>
                <PhaserLobby />
              </Suspense>
            } />

            <Route path="/arcade/geode-cracker" element={
              <Suspense fallback={<div className="w-full h-full flex items-center justify-center bg-slate-900 text-purple-400 tracking-widest text-lg font-light animate-pulse">Revealing Geodes...</div>}>
                <div className="absolute inset-0 z-10 bg-black/80 backdrop-blur-sm pt-16 overflow-y-auto">
                  <div className="min-h-full flex items-center justify-center p-4">
                    <GeodeCracker />
                  </div>
                </div>
                <PhaserLobby />
              </Suspense>
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
