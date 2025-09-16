import React, { createContext, useContext, useState, useEffect } from 'react';
import { TimerService } from '../services/TimerService';

interface PlanetTimer {
  nextAction: number;
  isUnlocked: boolean;
  remainingTime: string;
}

interface TimerContextType {
  planetTimers: { [key: string]: PlanetTimer };
  initializeTimer: (planetId: string) => void;
  handleAction: (planetId: string, action: 'claim' | 'compound') => Promise<void>;
  handleClaimAll: (planetIds: string[]) => Promise<void>;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export const TimerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [planetTimers, setPlanetTimers] = useState<{ [key: string]: PlanetTimer }>({});
  const [isProcessing, setIsProcessing] = useState<{ [key: string]: boolean }>({});
  const [compoundCounts, setCompoundCounts] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    const unsubscribe = TimerService.subscribe(timers => {
      setPlanetTimers(timers);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const initializeTimer = async (planetId: string) => {
    TimerService.initializeTimer(planetId);
  };

  const handleAction = async (planetId: string, action: 'claim' | 'compound') => {
    if (!planetTimers[planetId]?.isUnlocked || isProcessing[planetId]) return;

    setIsProcessing(prev => ({ ...prev, [planetId]: true }));

    try {
      const actionEvent = new CustomEvent('planetAction', {
        detail: { planetId, action }
      });
      window.dispatchEvent(actionEvent);

      if (action === 'compound') {
        // Update compound count
        const newCount = (compoundCounts[planetId] || 0) + 1;
        console.log(`Compound action for planet ${planetId}: count = ${newCount}`);
        setCompoundCounts(prev => ({ ...prev, [planetId]: newCount }));

        // Dispatch evolution event
        window.dispatchEvent(new CustomEvent('planetEvolution', { 
          detail: { 
            planetId,
            compoundCount: newCount
          }
        }));
      }

      // Reset the timer
      const newTimer = {
        nextAction: Date.now() + TimerService.getLockDuration(),
        isUnlocked: false,
        remainingTime: TimerService.formatTime(TimerService.getLockDuration())
      };
      
      TimerService.updateTimer(planetId, newTimer);
    } catch (error) {
      console.error(`Failed to ${action} planet:`, error);
    } finally {
      setIsProcessing(prev => ({ ...prev, [planetId]: false }));
    }
  };

  const handleClaimAll = async (planetIds: string[]) => {
    try {
      planetIds.forEach(planetId => {
        if (planetTimers[planetId]?.isUnlocked) {
          window.dispatchEvent(new CustomEvent('planetAction', {
            detail: { planetId, action: 'claim' }
          }));

          const newTimer = {
            nextAction: Date.now() + TimerService.getLockDuration(),
            isUnlocked: false,
            remainingTime: TimerService.formatTime(TimerService.getLockDuration())
          };
          
          TimerService.updateTimer(planetId, newTimer);
        }
      });
    } catch (error) {
      console.error('Failed to claim all rewards:', error);
    }
  };

  return (
    <TimerContext.Provider value={{ 
      planetTimers, 
      initializeTimer, 
      handleAction,
      handleClaimAll
    }}>
      {children}
    </TimerContext.Provider>
  );
};

export const useTimer = () => {
  const context = useContext(TimerContext);
  if (context === undefined) {
    throw new Error('useTimer must be used within a TimerProvider');
  }
  return context;
};
