import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTelemetry } from '../context/TelemetryContext';

const GeodeCracker = () => {
  const navigate = useNavigate();
  const { startTracking, logMovement, logClick, submitTelemetry } = useTelemetry();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startTracking('geode-cracker');
    return () => {
      submitTelemetry();
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      onMouseMove={() => logMovement()}
      onClick={() => logClick()}
      className="w-full h-full flex flex-col items-center justify-center bg-slate-900 border-4 border-purple-900/50 rounded-xl max-w-4xl mx-auto my-12 relative overflow-hidden shadow-2xl shadow-purple-900/20 cursor-crosshair"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 to-slate-800/20 pointer-events-none" />
      
      <h2 className="text-4xl font-light text-purple-300 mb-6 drop-shadow-lg z-10">Geode Cracker</h2>
      <p className="text-slate-400 mb-12 text-center max-w-md z-10">
        Rhythmically tap to reveal hidden treasures within. A chaotic approach yields dust. Precision yields gems.
      </p>

      <button 
        onClick={(e) => { e.stopPropagation(); navigate('/'); }}
        className="px-6 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-full text-slate-300 transition-colors z-10 shadow-lg"
      >
        Leave Cabinet & Analyze State
      </button>
    </div>
  );
};

export default GeodeCracker;
