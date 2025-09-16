import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import SolarSystem from '../components/SolarSystem';
import CounterOverlay from '../components/CounterOverlay';
import CarouselMenu from '../components/CarouselMenu';
import LoadingScreen from '../components/LoadingScreen';
import OnboardingPanel from '../components/OnboardingPanel';
import WelcomeMessage from '../components/WelcomeMessage';
import LevelProgressBar from '../components/LevelProgressBar';
import { useAuthStore } from '../stores/authStore';
import { calculatePlanetPoints, calculateLevel, getCurrentRank, getNextLevelPoints } from '../utils/levelCalculator';
import { getWalletDetails } from '../utils/wallet';
import { mintAndCheckCollection } from '../contract/mintNFTWithState';
import { compoundNFT } from '../contract/compoundNFT';
import { rewardTokens } from '../contract/rewardToken';
import ResultModal from '../components/ResultModal';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { publicKey, signTransaction, signAllTransactions } = useWallet();
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [highlightCreatePlanet, setHighlightCreatePlanet] = useState(false);
  const [planets, setPlanets] = useState<any[]>([]);
  const [systemName, setSystemName] = useState<string | null>(null);
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);
  const [univBalance, setUnivBalance] = useState<number>(0);

  const [alreadyMadeSystem, setAlreadyMadeSystem] = useState(false);

  const [showResult, setShowResult] = useState(false);
  const [resultSuccess, setResultSuccess] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [resultTxHash, setResultTxHash] = useState('');

  

  const { 
    isAuthenticated,
    connectWallet
  } = useAuthStore();

  // Calculate level and rank
  const totalPoints = calculatePlanetPoints(planets);
  const currentLevel = calculateLevel(totalPoints);
  const currentRank = getCurrentRank(currentLevel);
  const nextLevelPoints = getNextLevelPoints(totalPoints);

  // Handle wallet connection and initialization
  useEffect(() => {
    const initialize = async () => {
      if (publicKey) {
        if (!isAuthenticated) {
          await connectWallet(publicKey);
        }
        setIsInitialized(true);
      } else {
        navigate('/');
      }
    };

    initialize();
  }, [publicKey, isAuthenticated, navigate, connectWallet]);

  

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  const handleOnboardingComplete = async (name: string) => {
    setSystemName(name);
    setOnboardingCompleted(true);
    if(alreadyMadeSystem) {
      setShowWelcome(false);
    }
    else {
      setShowWelcome(true);
    }
  };

  const handleWelcomeComplete = () => {
    setShowWelcome(false);
    setHighlightCreatePlanet(true);
  };

  const handleCreatePlanet = async (investment: number, planetName: string) => {
    if (planets.length >= 10) return;

    const newPlanet = {
      id: publicKey?.toString() || '',
      name: planetName,
      position: planets.length + 1,
      investment,
      rewards: Math.floor(investment * 0.04),
      level: 1,
      step: 0,
      latest_action_time: 0,
      systemName: systemName || 'Demo System',
      systemId: publicKey?.toString() || ''
    };

    const result = await mintAndCheckCollection(newPlanet.name, newPlanet.systemName, newPlanet.investment, publicKey?.toString() || '', { publicKey, signTransaction, signAllTransactions });
    if(result.success) {
      setHighlightCreatePlanet(false);
      setShowResult(true);
      setResultSuccess(true);
      setResultMessage("Planet created successfully");
      setResultTxHash(result.txId || '');
      setPlanets([...planets, newPlanet]);
    }
    else {
      setShowResult(true);
      setResultSuccess(false);
      setResultMessage(result.message);
    }
  };

  const handleCompoundNFT = async (nftName: string, nftMintAddress: string) => {
    const result = await compoundNFT(nftName, systemName || 'Demo System', nftMintAddress, { publicKey, signTransaction, signAllTransactions });
    if(result.success) {
      console.log("Compound NFT success");
      setShowResult(true);
      setResultSuccess(true);
      setResultMessage("Planet compounded successfully");
      setResultTxHash(result.txId || '');
    }
    else {
      console.log(result.message);
      setShowResult(true);
      setResultSuccess(false);
      setResultMessage(result.message);
    }
  }

  const handleRewardNFT = async (nftMintAddress: string) => {
    const result = await rewardTokens(nftMintAddress, { publicKey, signTransaction, signAllTransactions });
    if(result.success) {
      console.log("Reward NFT success");
      setShowResult(true);
      setResultSuccess(true);
      setResultMessage("Reward Planet success");
      setResultTxHash(result.txId || '');
    }
    else {
      console.log(result.message);
      setShowResult(true);
      setResultSuccess(false);
      setResultMessage(result.message);
    }
  }

  useEffect(() => {
    const fetchWalletDetails = async () => {
      if (publicKey) {
        try {
          const { univBalance, nfts } = await getWalletDetails(publicKey.toString());
          setUnivBalance(univBalance);
          setPlanets(nfts);
        } catch (error) {
          console.error('Error fetching wallet details:', error);
        }
      }
    };

    fetchWalletDetails();
  }, [publicKey, showResult, resultSuccess, resultMessage, resultTxHash]);

  if (!publicKey) {
    return null;
  }

  return (
    <div className='relative'>
    <ResultModal
        isOpen={showResult}
        onClose={() => setShowResult(false)}
        success={resultSuccess}
        message={resultMessage}
        txHash={resultTxHash}
      />
    <div className="w-full h-screen bg-[#1a0f0f] relative overflow-hidden">
      <AnimatePresence mode="wait">
        {(!isInitialized || isLoading) ? (
          <LoadingScreen 
            onComplete={handleLoadingComplete} 
            isInitialized={isInitialized}
          />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full"
          >
            <Link 
              to="/"
              className="absolute z-50 text-orange-200 transition-colors top-4 left-4 hover:text-orange-300"
            >
              <ArrowLeft size={24} />
            </Link>
            
            <LevelProgressBar
              currentPoints={totalPoints}
              currentLevel={currentLevel}
              nextLevelPoints={nextLevelPoints}
              rank={currentRank}
            />
            
            <SolarSystem planets={planets} />
            
            <CounterOverlay 
              univBalance={univBalance}
              planetsCreated={planets.length}
              systemName={systemName || undefined}
            />
            
            <CarouselMenu 
              onCreatePlanet={handleCreatePlanet}
              onCompoundNFT={handleCompoundNFT}
              onRewardNFT={handleRewardNFT}
              highlightCreatePlanet={highlightCreatePlanet}
              planets={planets}
              systemName={systemName || 'Demo System'}
              systemId={publicKey.toString()}
            />

            <AnimatePresence>
              {!onboardingCompleted && (
                <OnboardingPanel
                  userId={publicKey.toString()}
                  onComplete={handleOnboardingComplete}
                  setAlreadyMadeSystem={setAlreadyMadeSystem}
                />
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {showWelcome && !alreadyMadeSystem && (
                <WelcomeMessage onComplete={handleWelcomeComplete} />
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
      
    </div>
    </div>
  );
};

export default Dashboard;