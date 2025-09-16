import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Medal, CircleDot, Lock } from 'lucide-react';
import { PLANET_EVOLUTION } from '../types/PlanetModel';
import { ACHIEVEMENTS } from '../types/Achievement';
import NFTDetailsPanel from './NFTDetailsPanel';

type Tab = 'nfts' | 'achievements';

interface Planet {
  id: string;
  name: string;
  level: number;
  investment: number;
  systemName: string;
  systemId: string;
}

interface InventoryDashboardProps {
  planets?: Planet[];
  systemName: string;
  systemId: string;
}

const InventoryDashboard: React.FC<InventoryDashboardProps> = ({ planets = [], systemName, systemId }) => {
  const [activeTab, setActiveTab] = useState<Tab>('nfts');
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealedCards, setRevealedCards] = useState<Set<string>>(new Set());
  const [selectedSection, setSelectedSection] = useState<'system' | 'acquired'>('system');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const systemPlanets = planets.filter(p => p.systemId === systemId);
  const acquiredPlanets = planets.filter(p => p.systemId !== systemId);

  const tabs = [
    { id: 'nfts', label: 'Celestial Bodies', icon: CircleDot },
  ];

  const achievementCategories = [
    { id: 'rank', label: 'Rank' },
    { id: 'ownership', label: 'Ownership' },
    { id: 'upgrade', label: 'Evolution' },
    { id: 'time', label: 'Time' },
    { id: 'rewards', label: 'Rewards' },
    { id: 'market', label: 'Market' },
    { id: 'collection', label: 'Collection' }
  ];

  const filteredAchievements = selectedCategory 
    ? ACHIEVEMENTS.filter(a => a.category === selectedCategory)
    : ACHIEVEMENTS;

  const handleCardClick = (planetId: string) => {
    if (selectedCard === planetId) {
      return;
    }

    if (!revealedCards.has(planetId)) {
      setIsRevealing(true);
      setSelectedCard(planetId);
      setTimeout(() => {
        setIsRevealing(false);
        setRevealedCards(prev => new Set([...prev, planetId]));
        setSelectedCard(planetId);
      }, 1000);
    } else {
      setSelectedCard(planetId);
    }
  };

  const getPlanetCardImage = (level: number) => {
    const planetModel = PLANET_EVOLUTION[level - 1];
    return `/images/cards/${planetModel.name.toLowerCase()}_card.png`;
  };

  const getPlanetPreviewImage = (level: number) => {
    const planetModel = PLANET_EVOLUTION[level - 1];
    return `/images/${planetModel.name.toLowerCase()}.jpg`;
  };

  const selectedPlanet = selectedCard ? planets.find(p => p.id === selectedCard) : null;

  const renderPlanetGrid = (planetList: Planet[]) => (
    <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 sm:gap-2 min-h-min">
      {planetList.map((planet) => {
        const isSelected = selectedCard === planet.id;
        const isRevealed = planet && revealedCards.has(planet.id);

        return (
          <motion.div
            key={planet.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative cursor-pointer"
            onClick={() => handleCardClick(planet.id)}
          >
            <motion.div
              className="relative w-full aspect-[3/4] bg-black/30 border border-orange-900/30 rounded-lg overflow-hidden"
              animate={isSelected ? 
                { scale: [1, 1.5], zIndex: 10 } : 
                { scale: 1, zIndex: 1 }
              }
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-orange-900/20"
                initial={false}
                animate={isRevealing ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.5 }}
              />
              {isRevealed ? (
                <motion.img
                  src={getPlanetCardImage(planet.level)}
                  alt={`${planet.name} Card`}
                  className="object-cover w-full h-full"
                  initial={false}
                  animate={isRevealing ? 
                    { rotateY: [0, 90, 0], scale: [1, 1.2, 1] } : 
                    { rotateY: 0, scale: 1 }
                  }
                  transition={{ duration: 1, times: [0, 0.5, 1] }}
                />
              ) : (
                <motion.div
                  className="relative w-full h-full group"
                  initial={false}
                  animate={isRevealing ? 
                    { rotateY: [0, 90, 0], scale: [1, 1.2, 1] } : 
                    { rotateY: 0, scale: 1 }
                  }
                  transition={{ duration: 1, times: [0, 0.5, 1] }}
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-black/90 to-black/60 mix-blend-multiply" />
                  <img
                    src={getPlanetPreviewImage(planet.level)}
                    alt={`${planet.name} Preview`}
                    className="w-full h-full object-cover brightness-[0.2] contrast-125 saturate-50"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/60" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-300 opacity-0 group-hover:opacity-100">
                    <div className="text-orange-200 text-[8px] sm:text-sm font-bold tracking-wider text-center px-1 sm:px-2">
                      <span className="animate-blink">▶</span> Tap to reveal
                    </div>
                  </div>
                </motion.div>
              )}
              <div className="absolute bottom-0 left-0 right-0 p-0.5 sm:p-1 bg-black/80 backdrop-blur-sm">
                <div className="text-orange-200 text-[6px] sm:text-xs truncate text-center font-display tracking-wide">
                  {planet.name}
                  {planet.systemName !== systemName && (
                    <span className="ml-1 text-orange-400/70">
                      ({planet.systemName})
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <>
      <div className="fixed inset-0 flex items-end justify-center z-40 pointer-events-none px-2 pb-[4.5rem] sm:pb-24">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="w-full max-w-xl p-2 font-mono border rounded-lg pointer-events-auto bg-black/30 backdrop-blur-sm border-orange-900/30 sm:rounded-xl sm:p-4"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as Tab);
                    setSelectedCategory(null);
                  }}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg transition-all text-[10px] sm:text-sm ${
                    activeTab === tab.id
                      ? 'bg-orange-900/30 text-orange-200 shadow-[0_0_15px_rgba(194,65,12,0.1)]'
                      : 'bg-black/20 text-orange-200/70 hover:bg-orange-900/20'
                  }`}
                >
                  <tab.icon size={12} className="sm:w-4 sm:h-4" />
                  <span className="tracking-wide font-display whitespace-nowrap">{tab.label}</span>
                </button>
              ))}
            </div>
            <div className="text-orange-200/50 text-[8px] sm:text-xs whitespace-nowrap">
              {activeTab === 'nfts' ? `Collection Power: ${planets.length}` : `Progress: 0/${ACHIEVEMENTS.length}`}
            </div>
          </div>

          <div className="bg-black/20 rounded-lg p-1.5 sm:p-3">
            {activeTab === 'nfts' ? (
              <div className="space-y-1.5 sm:space-y-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedSection('system')}
                    className={`text-xs sm:text-sm px-3 py-1.5 rounded-lg transition-colors ${
                      selectedSection === 'system'
                        ? 'bg-orange-900/30 text-orange-200'
                        : 'bg-black/20 text-orange-200/70 hover:bg-orange-900/20'
                    }`}
                  >
                    In your System ({systemPlanets.length})
                  </button>
                  <button
                    onClick={() => setSelectedSection('acquired')}
                    className={`text-xs sm:text-sm px-3 py-1.5 rounded-lg transition-colors ${
                      selectedSection === 'acquired'
                        ? 'bg-orange-900/30 text-orange-200'
                        : 'bg-black/20 text-orange-200/70 hover:bg-orange-900/20'
                    }`}
                  >
                    Acquired ({acquiredPlanets.length})
                  </button>
                </div>

                <div className="max-h-[50vh] overflow-y-auto scrollbar-thin scrollbar-thumb-orange-900/30 scrollbar-track-transparent pr-1">
                  {selectedSection === 'system' ? (
                    systemPlanets.length === 0 ? (
                      <div className="text-orange-200/50 text-[8px] sm:text-xs text-center py-4">
                        Create your first planet to start your collection
                      </div>
                    ) : (
                      renderPlanetGrid(systemPlanets)
                    )
                  ) : (
                    acquiredPlanets.length === 0 ? (
                      <div className="text-orange-200/50 text-[8px] sm:text-xs text-center py-4">
                        No acquired planets yet
                      </div>
                    ) : (
                      renderPlanetGrid(acquiredPlanets)
                    )
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex gap-1 pb-2 overflow-x-auto scrollbar-thin scrollbar-thumb-orange-900/30 scrollbar-track-transparent">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`flex-shrink-0 px-2 py-1 rounded-lg text-[10px] sm:text-xs transition-colors ${
                      !selectedCategory
                        ? 'bg-orange-900/30 text-orange-200'
                        : 'bg-black/20 text-orange-200/70 hover:bg-orange-900/20'
                    }`}
                  >
                    All
                  </button>
                  {achievementCategories.map(category => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`flex-shrink-0 px-2 py-1 rounded-lg text-[10px] sm:text-xs transition-colors ${
                        selectedCategory === category.id
                          ? 'bg-orange-900/30 text-orange-200'
                          : 'bg-black/20 text-orange-200/70 hover:bg-orange-900/20'
                      }`}
                    >
                      {category.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-1 sm:space-y-2 max-h-[40vh] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-orange-900/30 scrollbar-track-transparent">
                  {filteredAchievements.map((achievement, i) => (
                    <motion.div
                      key={achievement.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-black/30 border border-orange-900/30 rounded-lg p-1.5 sm:p-2.5 flex items-center gap-1.5 sm:gap-3"
                    >
                      <div className="flex items-center justify-center flex-shrink-0 w-4 h-4 rounded-full sm:w-8 sm:h-8 bg-black/50">
                        <Lock size={8} className="sm:w-4 sm:h-4 text-orange-200/30" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-orange-200/70 text-[8px] sm:text-sm font-bold truncate">
                            {achievement.name}
                          </h3>
                          <span className="text-[8px] text-orange-400/70 flex-shrink-0">
                            {achievement.points} pts
                          </span>
                        </div>
                        <p className="text-orange-200/50 text-[6px] sm:text-xs truncate">
                          {achievement.description}
                        </p>
                      </div>
                      <div className="text-orange-200/30 text-[6px] sm:text-xs">0%</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {selectedPlanet && (
        <NFTDetailsPanel
          isOpen={true}
          onClose={() => setSelectedCard(null)}
          planetName={selectedPlanet.name}
          systemName={selectedPlanet.systemName}
          userId="AX-7249-BETA"
          planetLevel={selectedPlanet.level}
          investment={selectedPlanet.investment}
        />
      )}

      {selectedCard && !revealedCards.has(selectedCard) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setSelectedCard(null)}
        />
      )}
    </>
  );
};

export default InventoryDashboard;