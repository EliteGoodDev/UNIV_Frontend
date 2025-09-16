import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CircleDot, Package, BarChart3, History } from 'lucide-react';
import PlanetDashboard from './PlanetDashboard';
import InventoryDashboard from './InventoryDashboard';
// import StatsDashboard from './StatsDashboard';
import SystemEvolutionPanel from './SystemEvolutionPanel';

const menuItems = [
  { id: 'planet', icon: CircleDot, label: 'Planet' },
  { id: 'inventory', icon: Package, label: 'Inventory' },
  // { id: 'stats', icon: BarChart3, label: 'Stats' }
];

interface CarouselMenuProps {
  onCreatePlanet?: (investment: number, planetName: string) => void;
  onCompoundNFT?: (nftName: string, nftMintAddress: string) => void;
  onRewardNFT?: (nftMintAddress: string) => void;
  highlightCreatePlanet?: boolean;
  planets: Array<{
    id: string;
    name: string;
    position: number;
    size: number;
    rewards: number;
    level: number;
    investment: number;
    systemName: string;
    systemId: string;
    step: number;
  }>;
  systemName: string;
  systemId: string;
}

const CarouselMenu: React.FC<CarouselMenuProps> = ({ 
  onCreatePlanet,
  onCompoundNFT,
  onRewardNFT,
  highlightCreatePlanet = false,
  planets = [],
  systemName,
  systemId,
}) => {
  const [selectedItem, setSelectedItem] = useState<string | null>('planet');
  const [isDragging, setIsDragging] = useState(false);
  const [showEvolution, setShowEvolution] = useState(false);

  const handleItemClick = (id: string) => {
    if (!isDragging) {
      setSelectedItem(selectedItem === id ? null : id);
    }
  };

  return (
    <>
      <div className="fixed left-0 right-0 z-50 flex items-center justify-center px-4 pointer-events-none bottom-4 sm:bottom-8">
        <motion.div 
          className="bg-black/30 backdrop-blur-sm border border-orange-900/30 rounded-full p-1.5 sm:p-2 pointer-events-auto"
          drag="x"
          dragConstraints={{ left: -50, right: 50 }}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={() => setTimeout(() => setIsDragging(false), 100)}
        >
          <div className="flex gap-4 px-2 sm:gap-8 sm:px-4">
            {menuItems.map((item) => (
              <motion.button
                key={item.id}
                className={`relative p-2.5 sm:p-3 rounded-full transition-colors ${
                  selectedItem === item.id 
                    ? 'bg-orange-900/30 text-orange-200' 
                    : 'hover:bg-orange-900/20 text-orange-300'
                }`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleItemClick(item.id)}
              >
                {highlightCreatePlanet && item.id === 'planet' && (
                  <motion.div
                    className="absolute inset-0 rounded-full bg-orange-500/20"
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ 
                      scale: [0.85, 1.2, 0.85],
                      opacity: [0, 0.5, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                )}
                <item.icon size={20} className="relative z-10 sm:w-6 sm:h-6" />
              </motion.button>
            ))}

            <motion.button
              className="p-2.5 sm:p-3 rounded-full transition-colors hover:bg-orange-900/20 text-orange-300"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowEvolution(true)}
            >
              <History size={20} className="sm:w-6 sm:h-6" />
            </motion.button>
          </div>
        </motion.div>
      </div>

      <AnimatePresence mode="wait">
        {selectedItem === 'planet' && (
          <PlanetDashboard 
            key="planet-dashboard" 
            onCreatePlanet={onCreatePlanet}
            onCompoundNFT={onCompoundNFT}
            onRewardNFT={onRewardNFT}
            systemName={systemName}
          />
        )}
        {selectedItem === 'inventory' && (
          <InventoryDashboard 
            key="inventory-dashboard" 
            planets={planets}
            systemName={systemName}
            systemId={systemId}
          />
        )}
        {/* {selectedItem === 'stats' && <StatsDashboard key="stats-dashboard" />} */}
      </AnimatePresence>

      <SystemEvolutionPanel
        isOpen={showEvolution}
        onClose={() => setShowEvolution(false)}
        planets={planets}
      />
    </>
  );
};

export default CarouselMenu;