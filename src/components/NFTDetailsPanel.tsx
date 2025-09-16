import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, X, Coins } from 'lucide-react';
import { PLANET_EVOLUTION } from '../types/PlanetModel';

interface NFTDetailsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  planetName: string;
  systemName: string;
  userId: string;
  planetLevel: number;
  investment?: number;
}

const NFTDetailsPanel: React.FC<NFTDetailsPanelProps> = ({
  isOpen,
  onClose,
  planetName,
  systemName,
  userId,
  planetLevel,
  investment = 0
}) => {
  const getPlanetCardImage = (level: number) => {
    const planetModel = PLANET_EVOLUTION[level - 1];
    return `/images/cards/${planetModel.name.toLowerCase()}_card.png`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex flex-col bg-black/95"
        >
          {/* Header */}
          <div className="flex justify-between items-center p-3 border-b border-orange-900/30">
            <h2 className="text-orange-200 text-lg font-display tracking-wider">NFT Details</h2>
            <button
              onClick={onClose}
              className="text-orange-200 hover:text-orange-300 transition-colors p-1"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="max-w-5xl mx-auto">
              <div className="flex flex-col md:flex-row gap-6 md:gap-8">
                {/* NFT Card Image */}
                <div className="flex-shrink-0 md:w-[350px]">
                  <div className="relative w-full max-w-xs mx-auto aspect-[3/4] rounded-lg overflow-hidden border border-orange-900/30">
                    <img
                      src={getPlanetCardImage(planetLevel)}
                      alt={`${planetName} Card`}
                      className="w-full h-full object-cover"
                      loading="eager"
                    />
                  </div>
                </div>

                {/* NFT Details */}
                <div className="flex-1 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-black/30 rounded-lg p-4 border border-orange-900/30">
                      <div className="text-orange-300/70 text-xs mb-1">Planet Name</div>
                      <div className="text-orange-200 text-lg font-bold">{planetName}</div>
                    </div>
                    
                    <div className="bg-black/30 rounded-lg p-4 border border-orange-900/30">
                      <div className="text-orange-300/70 text-xs mb-1">System</div>
                      <div className="text-orange-200 text-lg font-bold">{systemName}</div>
                    </div>

                    <div className="bg-black/30 rounded-lg p-4 border border-orange-900/30">
                      <div className="text-orange-300/70 text-xs mb-1">Owner</div>
                      <div className="text-orange-200 text-lg font-mono truncate">{userId}</div>
                    </div>

                    <div className="bg-black/30 rounded-lg p-4 border border-orange-900/30">
                      <div className="text-orange-300/70 text-xs mb-1">Amount Locked</div>
                      <div className="text-orange-200 text-lg font-bold flex items-center gap-2">
                        <Coins size={16} className="text-orange-300" />
                        {investment.toLocaleString()} UNIV
                      </div>
                    </div>
                  </div>

                  <div className="bg-black/30 rounded-lg p-4 border border-orange-900/30">
                    <div className="text-orange-300/70 text-xs mb-3">Planet Evolution</div>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      {PLANET_EVOLUTION.map((model, index) => {
                        const isActive = index + 1 === planetLevel;
                        const isLocked = index + 1 > planetLevel;

                        return (
                          <div 
                            key={model.name}
                            className={`relative w-6 h-6 sm:w-8 sm:h-8 rounded-lg overflow-hidden border ${
                              isActive 
                                ? 'border-orange-500 shadow-[0_0_15px_rgba(194,65,12,0.3)]' 
                                : isLocked 
                                  ? 'border-orange-900/30 opacity-50' 
                                  : 'border-orange-900/50'
                            }`}
                          >
                            <img
                              src={`/images/${model.name.toLowerCase()}.jpg`}
                              alt={model.name}
                              className="w-full h-full object-cover"
                            />
                            {isLocked && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                                <X size={12} className="sm:w-3.5 sm:h-3.5 text-orange-200/70" />
                              </div>
                            )}
                            {isActive && (
                              <div className="absolute inset-0 bg-gradient-to-t from-orange-500/20 to-transparent" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full flex items-center justify-center gap-2 bg-orange-900/20 hover:bg-orange-900/30 
                             text-orange-200 rounded-lg py-3 px-4 transition-colors text-sm"
                  >
                    <ExternalLink size={16} />
                    <span>View in your wallet</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NFTDetailsPanel;