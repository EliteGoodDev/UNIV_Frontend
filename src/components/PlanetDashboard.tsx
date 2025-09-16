import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Coins, RefreshCw, } from 'lucide-react';
import CreatePlanetPanel from './CreatePlanetPanel';
import { PLANET_EVOLUTION } from '../types/PlanetModel';
import {getWalletDetails} from '../utils/wallet';
import { useWallet } from '@solana/wallet-adapter-react';


interface Planet {
  id: string;
  name: string;
  position: number;
  size: number;
  rewards: number;
  level: number;
  investment: number;
  systemName: string;
  step: number;
  latest_action_time: number;
}

interface PlanetDashboardProps {
  onCreatePlanet?: (investment: number, planetName: string) => void;
  onCompoundNFT?: (nftName: string, nftMintAddress: string) => void;
  onRewardNFT?: (nftMintAddress: string) => void;
  systemName: string;
}

const INTERVAL_HOURS = 8;
const INTERVAL_SECONDS = INTERVAL_HOURS * 3600;

const calculateRemainingTime = (latestActionTime: number): string => {
  const currentTime = Math.floor(Date.now() / 1000); // Current unix timestamp
  const timePassed = currentTime - latestActionTime;
  const remainingSeconds = Math.max(0, INTERVAL_SECONDS - timePassed);

  if (remainingSeconds === 0) {
    return 'Ready';
  }

  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;
  
  return `${hours}h ${minutes}m ${seconds}s`;
};

const PlanetDashboard: React.FC<PlanetDashboardProps> = ({ 
  onCreatePlanet, 
  onCompoundNFT,
  onRewardNFT,
  systemName
}) => {

  const { publicKey } = useWallet();
  const [isCreatePanelOpen, setIsCreatePanelOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<'system' | 'acquired'>('system');
  const [univBalance, setUnivBalance] = useState(0);
  const [planets, setPlanets] = useState<any[]>([]);
  const [, setTimeUpdate] = useState(0);

  useEffect(() => {
    const fetchUnivBalance = async () => {
      if (publicKey) {
        const {univBalance, nfts} = await getWalletDetails(publicKey.toString());
        setUnivBalance(univBalance);
        setPlanets(nfts);
      }
    };

    fetchUnivBalance();
  }, [publicKey]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeUpdate(Date.now()); // Force re-render to update times
    }, 1000); // Update every second instead of every minute

    return () => clearInterval(timer);
  }, []);

  const systemPlanets = planets.filter(p => p.systemId === publicKey?.toString());
  const acquiredPlanets = planets.filter(p => p.systemId !== publicKey?.toString());

  const handleCreatePlanet = (investment: number, planetName: string) => {
    if (onCreatePlanet) {
      onCreatePlanet(investment, planetName);
    }
    setIsCreatePanelOpen(false);
  };
  const handleCompoundNFT = (nftName: string, nftMintAddress: string) => {
    if (onCompoundNFT) {
      onCompoundNFT(nftName, nftMintAddress);
    }
  };

  const handleRewardNFT = (nftMintAddress: string) => {
    if (onRewardNFT) {
      onRewardNFT(nftMintAddress);
    }
  };

  const getPlanetModel = (level: number) => {
    const model = PLANET_EVOLUTION[level - 1];
    return model ? `${model.name} (Lv.${model.level})` : 'Unknown';
  };


  const renderPlanetList = (planetList: Planet[]) => (
    <div className="space-y-2">
      {planetList.map((planet) => {
        const remainingTime = calculateRemainingTime(planet.latest_action_time);
        const isReady = remainingTime === 'Ready';
        
        return (
          <motion.div
            key={planet.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="p-3 transition-colors rounded-lg bg-black/20 sm:p-4 hover:bg-black/30"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="text-sm font-bold text-orange-200 sm:text-base">
                  {planet.name}
                  {planet.systemName !== systemName && (
                    <span className="ml-2 text-xs text-orange-400/70">
                      ({planet.systemName})
                    </span>
                  )}
                </h4>
                <p className="text-xs text-orange-300/70 sm:text-sm">
                  Planet Model: {getPlanetModel(planet.level)}
                </p>
                <p className="text-xs text-orange-300/70 sm:text-sm">
                  Compounds: {planet.step}/{planet.level===10 ? 10 : planet.level}
                </p>
                <p className="text-xs text-orange-300/70 sm:text-sm">
                  Next Action: {isReady ? (
                    <span className="text-green-400">Ready</span>
                  ) : (
                    <span className="text-orange-400">{remainingTime}</span>
                  )}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-orange-200 sm:text-base">{planet.rewards} UNIV</p>
                <p className="text-xs text-orange-300/70 sm:text-sm">Unclaimed Rewards</p>
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <div className="text-xs text-center text-orange-200/70">
              </div>
              <div className="flex gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {handleRewardNFT(planet.id)}}
                  disabled={!isReady}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-md py-1.5 px-3 text-xs sm:text-sm transition-colors 
                    ${isReady 
                      ? 'bg-orange-900/20 hover:bg-orange-900/30 text-orange-200' 
                      : 'bg-black/20 text-orange-200/50 cursor-not-allowed'}`}
                >
                  <Coins size={14} />
                  <span>Claim</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {handleCompoundNFT(planet.name, planet.id)}}
                  disabled={!isReady || planet.level >= 10}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-md py-1.5 px-3 text-xs sm:text-sm transition-colors
                    ${isReady && planet.level < 10
                      ? 'bg-orange-900/20 hover:bg-orange-900/30 text-orange-200' 
                      : 'bg-black/20 text-orange-200/50 cursor-not-allowed'}`}
                >
                  <RefreshCw size={14} />
                  <span>Compound</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-end justify-center px-4 pb-24 pointer-events-none sm:pb-36">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="w-full max-w-2xl p-4 font-mono border pointer-events-auto bg-black/30 backdrop-blur-sm border-orange-900/30 rounded-xl sm:rounded-2xl sm:p-6"
        >
          <div className="space-y-6">
            <div className="flex justify-center gap-2 grid-cols sm:grid-cols-2 sm:gap-3">
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsCreatePanelOpen(true)}
                disabled={systemPlanets.length >= 10}
                className="flex items-center justify-center gap-2 bg-orange-900/20 hover:bg-orange-900/30 text-orange-200 
                         rounded-lg p-2.5 sm:p-3 transition-colors text-sm sm:text-base disabled:opacity-50 
                         disabled:cursor-not-allowed disabled:hover:bg-orange-900/20"
              >
                <Plus size={18} className="sm:w-5 sm:h-5" />
                <span>Create Planet</span>
              </motion.button>
            </div>

            <div className="space-y-4">
              {/* Section Tabs */}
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

              {/* Planet List */}
              <div className="space-y-2 max-h-[30vh] sm:max-h-[40vh] overflow-y-auto scrollbar-thin scrollbar-thumb-orange-900/30 scrollbar-track-transparent pr-1">
                {selectedSection === 'system' ? (
                  systemPlanets.length === 0 ? (
                    <div className="py-8 text-sm text-center text-orange-200/50">
                      Create your first planet to start your journey
                    </div>
                  ) : (
                    renderPlanetList(systemPlanets)
                  )
                ) : (
                  acquiredPlanets.length === 0 ? (
                    <div className="py-8 text-sm text-center text-orange-200/50">
                      No acquired planets yet
                    </div>
                  ) : (
                    renderPlanetList(acquiredPlanets)
                  )
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <CreatePlanetPanel
        isOpen={isCreatePanelOpen}
        onClose={() => setIsCreatePanelOpen(false)}
        onConfirm={handleCreatePlanet}
        univBalance={univBalance}
      />
    </>
  );
};

export default PlanetDashboard;