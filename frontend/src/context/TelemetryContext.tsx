import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

export interface TelemetryData {
  gameId: string;
  mouseMovements: number;
  clickCount: number;
  idleTimeMs: number;
  rapidClicks: number;
  startTime: number;
}

interface TelemetryContextType {
  currentSession: TelemetryData | null;
  startTracking: (gameId: string) => void;
  logMovement: () => void;
  logClick: () => void;
  addIdleTime: (ms: number) => void;
  submitTelemetry: () => Promise<void>;
}

const TelemetryContext = createContext<TelemetryContextType | undefined>(undefined);

export const TelemetryProvider = ({ children }: { children: ReactNode }) => {
  const [currentSession, setCurrentSession] = useState<TelemetryData | null>(null);

  const startTracking = (gameId: string) => {
    setCurrentSession({
      gameId,
      mouseMovements: 0,
      clickCount: 0,
      idleTimeMs: 0,
      rapidClicks: 0,
      startTime: Date.now()
    });
  };

  const logMovement = () => {
    setCurrentSession(prev => prev ? { ...prev, mouseMovements: prev.mouseMovements + 1 } : null);
  };

  const logClick = () => {
    setCurrentSession(prev => {
      if (!prev) return null;
      return { 
        ...prev, 
        clickCount: prev.clickCount + 1,
        rapidClicks: prev.rapidClicks // Implement rapid click timing logic later if needed
      };
    });
  };

  const addIdleTime = (ms: number) => {
    setCurrentSession(prev => prev ? { ...prev, idleTimeMs: prev.idleTimeMs + ms } : null);
  };

  const submitTelemetry = async () => {
    if (!currentSession) return;
    
    console.log("Submitting Telemetry to Cloud Function:", currentSession);
    // TODO: Call the Vertex AI Cloud Function via Firebase
    
    setCurrentSession(null);
  };

  return (
    <TelemetryContext.Provider value={{
      currentSession, startTracking, logMovement, logClick, addIdleTime, submitTelemetry
    }}>
      {children}
    </TelemetryContext.Provider>
  );
};

export const useTelemetry = () => {
  const context = useContext(TelemetryContext);
  if (context === undefined) {
    throw new Error("useTelemetry must be used within a TelemetryProvider");
  }
  return context;
};
