import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CircleDot, RefreshCw, Lock, Coins } from 'lucide-react';
import { PLANET_EVOLUTION } from '../types/PlanetModel';

interface SystemEvolutionPanelProps {
  isOpen: boolean;
  onClose: () => void;
  planets: Array<{
    id: string;
    name: string;
    level: number;
    step: number;
  }>;
}

interface ActionHistory {
  planetId: string;
  action: 'compound' | 'claim';
  timestamp: number;
}

const EvolutionPath = ({ 
  planet,
}: { 
  planet: {
    id: string;
    name: string;
    level: number;
    step: number;
  };
}) => {
  const currentLevel = planet.level;
  const currentModel = PLANET_EVOLUTION[currentLevel - 1];
  const nextModel = currentLevel < 10 ? PLANET_EVOLUTION[currentLevel] : null;
  
  const getProgress = () => {
    if (currentLevel >= 10) return 100;
    
    const requiredCompounds = planet.level ===9 ? 10 : planet.level;
    const currentCompounds = planet.step;
    
    return Math.min(100, (currentCompounds / requiredCompounds) * 100);
  };

  return (
    <div className="relative flex items-center gap-2 px-3 py-2 rounded-lg bg-black/20">
      {/* Current Level */}
      <div className="relative flex-shrink-0">
        <div className="flex items-center justify-center w-10 h-10 overflow-hidden border rounded-lg bg-orange-900/20 border-orange-900/30">
          <img 
            src={`/images/${currentModel.name.toLowerCase()}.jpg`}
            alt={currentModel.name}
            className="object-cover w-full h-full"
          />
        </div>
        <div className="absolute -top-1 -right-1 bg-black/80 backdrop-blur-sm 
                     border border-orange-900/30 rounded-full px-1.5 py-0.5 
                     text-[10px] text-orange-200">
          Lv.{currentLevel}
        </div>
      </div>

      {/* Evolution Progress */}
      {currentLevel < 10 && (
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="text-[10px] text-orange-200/70">
              Evolution Progress
            </div>
            <div className="text-[10px] text-orange-200">
              {Math.floor(getProgress())}%
            </div>
          </div>
          
          <div className="relative h-1 overflow-hidden rounded-full bg-orange-900/20">
            <motion.div 
              className="absolute inset-y-0 left-0 bg-orange-500"
              initial={{ width: 0 }}
              animate={{ width: `${getProgress()}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>

          <div className="flex items-center justify-between mt-1">
            <div className="text-[10px] text-orange-200/70 flex items-center gap-1">
              <CircleDot size={8} />
              {currentModel.name}
            </div>
            <div className="text-[10px] text-orange-200/70 flex items-center gap-1">
              {nextModel?.name}
              <div className="relative w-8 h-8 ml-1">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-full h-full overflow-hidden rounded brightness-50">
                    <img 
                      src={`/images/${nextModel?.name.toLowerCase()}.jpg`}
                      alt={nextModel?.name}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Lock size={14} className="text-orange-200/90" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentLevel === 10 && (
        <div className="flex items-center justify-center flex-1">
          <div className="text-sm tracking-wider text-orange-200 font-display">
            MAXIMUM LEVEL REACHED
          </div>
        </div>
      )}
    </div>
  );
};

const SystemEvolutionPanel: React.FC<SystemEvolutionPanelProps> = ({
  isOpen,
  onClose,
  planets
}) => {
  const [actionHistory, setActionHistory] = useState<ActionHistory[]>([]);
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null);
  const maxLevel = Math.max(...planets.map(p => p.level));
  const [totalCompounds, setTotalCompounds] = useState(0);

  const untilThisLevel = (level: number) => {
    let total = 0;
    for (let i = 1; i < level; i++) {
      total += i===9 ? 10 : i;
    }
    return total;
  }

  useEffect(() => {
    let total = 0;
    planets.forEach(planet => {
      total += untilThisLevel(planet.level) + planet.step;
    });
    setTotalCompounds(total);
  }, [planets]);

  useEffect(() => {
    const handlePlanetAction = (event: CustomEvent) => {
      const { planetId, action } = event.detail;
      if (action === 'compound' || action === 'claim') {
        setActionHistory(prev => [
          ...prev,
          { planetId, action, timestamp: Date.now() }
        ]);
      }
    };

    window.addEventListener('planetAction', handlePlanetAction as EventListener);
    return () => {
      window.removeEventListener('planetAction', handlePlanetAction as EventListener);
    };
  }, []);

  const getPlanetImage = (name: string) => {
    return `/images/${name.toLowerCase()}.jpg`;
  };

  const getCompoundProgress = (planetId: string) => {
    return planets.find(p => p.id === planetId)?.step || 0;
  };

  const ActionIcon = ({ action }: { action: 'compound' | 'claim' }) => {
    return action === 'compound' ? (
      <RefreshCw size={14} className="text-orange-300/70" />
    ) : (
      <Coins size={14} className="text-orange-300/70" />
    );
  };

  const ActionText = ({ action }: { action: 'compound' | 'claim' }) => {
    return (
      <span className="text-orange-200">
        {action === 'compound' ? 'Compound performed' : 'Rewards claimed'}
      </span>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative w-full max-w-4xl bg-black/30 backdrop-blur-sm border border-orange-900/30 rounded-xl p-4 sm:p-6 font-mono max-h-[90vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold tracking-wider text-orange-200 sm:text-2xl font-display">
                System Evolution
              </h2>
              <button
                onClick={onClose}
                className="text-orange-200 transition-colors hover:text-orange-300"
              >
                <X size={24} />
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="p-3 rounded-lg bg-black/20">
                <div className="text-sm text-orange-300/70">Total Planets</div>
                <div className="text-xl font-bold text-orange-200">
                  {planets.length}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-black/20">
                <div className="text-sm text-orange-300/70">Total Compounds</div>
                <div className="text-xl font-bold text-orange-200">
                  {totalCompounds}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-black/20">
                <div className="text-sm text-orange-300/70">Highest Level</div>
                <div className="text-xl font-bold text-orange-200">
                  {maxLevel}
                </div>
              </div>
            </div>

            {/* Planet List */}
            <div className="flex-1 pr-2 overflow-y-auto scrollbar-thin scrollbar-thumb-orange-900/30 scrollbar-track-transparent">
              <div className="space-y-3">
                {planets.map((planet) => {
                  const compoundCount = getCompoundProgress(planet.id);
                  const isSelected = selectedPlanet === planet.id;
                  const planetModel = PLANET_EVOLUTION[planet.level - 1];

                  return (
                    <motion.div
                      key={planet.id}
                      className={`bg-black/20 rounded-lg transition-colors touch-none select-none
                        ${isSelected ? 'bg-orange-900/30' : 'hover:bg-black/30'}`}
                    >
                      {/* Make the entire box clickable */}
                      <div 
                        className="p-3 cursor-pointer"
                        onClick={() => setSelectedPlanet(isSelected ? null : planet.id)}
                      >
                        <div className="flex items-center gap-4">
                          {/* Planet Image */}
                          <div className="relative flex-shrink-0 w-12 h-12">
                            <img
                              src={getPlanetImage(planetModel.name)}
                              alt={planet.name}
                              className="object-cover w-full h-full rounded-lg"
                            />
                            <div className="absolute -bottom-1 -right-1 bg-black/80 backdrop-blur-sm 
                                          border border-orange-900/30 rounded-full px-1.5 py-0.5 
                                          text-[10px] text-orange-200">
                              Lv.{planet.level}
                            </div>
                          </div>

                          {/* Planet Info & Evolution Timeline */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="text-base font-bold text-orange-200 truncate">
                                {planet.name}
                              </h3>
                              <span className="ml-2 text-sm text-orange-300/70">
                                {compoundCount} compounds
                              </span>
                            </div>

                            {/* Evolution Path */}
                            <div className="relative overflow-x-auto">
                              <EvolutionPath 
                                planet={planet}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Action History */}
                        <AnimatePresence>
                          {isSelected && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="pt-3 mt-3 border-t border-orange-900/30">
                                <div className="mb-2 text-xs tracking-wider uppercase text-orange-300/70">
                                  Recent Actions
                                </div>
                                <div className="space-y-1.5">
                                  {actionHistory
                                    .filter(action => action.planetId === planet.id)
                                    .sort((a, b) => b.timestamp - a.timestamp)
                                    .map((action, index) => (
                                      <motion.div
                                        key={action.timestamp}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="flex items-center gap-2 text-sm"
                                      >
                                        <ActionIcon action={action.action} />
                                        <ActionText action={action.action} />
                                        <span className="ml-auto text-xs text-orange-300/50">
                                          {new Date(action.timestamp).toLocaleTimeString()}
                                        </span>
                                      </motion.div>
                                    ))}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  );
                })}

                {planets.length === 0 && (
                  <div className="py-8 text-center text-orange-200/50">
                    Create your first planet to start tracking evolution
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SystemEvolutionPanel;