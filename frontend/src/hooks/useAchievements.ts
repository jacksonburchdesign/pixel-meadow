import { useEffect, useState } from 'react';
import { useTelemetry } from '../context/TelemetryContext';

export const useAchievements = (sessionTime: number) => {
  const { currentSession } = useTelemetry();
  const [achievements, setAchievements] = useState<string[]>([]);

  useEffect(() => {
    // "The Mindful Exit": Logout/leave between 20-30 minutes (1200 - 1800 seconds)
    if (sessionTime === 1200 && !achievements.includes('The Mindful Exit')) {
      triggerAchievement('The Mindful Exit');
    }

    // "The Deep Breath": Pausing for 60 seconds (game active but no movements)
    if (currentSession && currentSession.idleTimeMs >= 60000 && !achievements.includes('The Deep Breath')) {
      triggerAchievement('The Deep Breath');
    }
  }, [sessionTime, currentSession, achievements]);

  const triggerAchievement = (name: string) => {
    setAchievements(prev => [...prev, name]);
    console.log(`%c Achievement Unlocked: ${name} `, 'background: #059669; color: white; border-radius: 4px; padding: 4px;');
  };

  return achievements;
};
