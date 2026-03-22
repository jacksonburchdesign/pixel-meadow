import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTelemetry } from '../context/TelemetryContext';

const KoiGarden = () => {
  const navigate = useNavigate();
  const { startTracking, logMovement, logClick, submitTelemetry } = useTelemetry();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startTracking('koi-garden');
    return () => {
      // On unmount (leave), submit the telemetry
      submitTelemetry();
    };
  }, []);

  const handleMouseMove = () => {
    logMovement();
  };

  const handleClick = () => {
    logClick();
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      className="w-full h-full flex flex-col items-center justify-center bg-slate-900 border-4 border-emerald-900/50 rounded-xl max-w-4xl mx-auto my-12 relative overflow-hidden shadow-2xl shadow-emerald-900/20 cursor-crosshair"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-emerald-900/20 pointer-events-none" />
      
      <h2 className="text-4xl font-light text-emerald-300 mb-6 drop-shadow-lg z-10">Koi Garden</h2>
      <p className="text-slate-400 mb-12 text-center max-w-md z-10">
        Guide the Koi through the gentle currents. Move your mouse and click to create ripples. Your flow will be observed.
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

export default KoiGarden;
