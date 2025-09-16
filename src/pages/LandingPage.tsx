import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, DollarSign, LayoutDashboard, Twitter, Youtube, Send as Telegram, Mail, Globe } from 'lucide-react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import AudioController from '../components/AudioController';
import { useAuthStore } from '../stores/authStore';
import '../styles/components/Button.css';
import '../styles/pages/LandingPage.css';
import TokenomicsShowcase from '../components/TokenomicsShowcase';

// Lazy load components
const PlanetShowcase = lazy(() => import('../components/PlanetShowcase'));
const RoadmapShowcase = lazy(() => import('../components/RoadmapShowcase'));

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { publicKey } = useWallet();
  const { isAuthenticated, connectWallet, disconnectWallet } = useAuthStore();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showVideo, setShowVideo] = useState(false);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (publicKey && !isAuthenticated) {
      connectWallet(publicKey);
    } else if (!publicKey && isAuthenticated) {
      disconnectWallet();
    }
  }, [publicKey, isAuthenticated, connectWallet, disconnectWallet]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowVideo(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (videoRef.current && showVideo) {
      videoRef.current.playsInline = true;
      videoRef.current.muted = true;
      videoRef.current.playbackRate = 0.75;
      
      const handleCanPlay = () => {
        setIsVideoLoaded(true);
        if (videoRef.current) {
          videoRef.current.play().catch(console.error);
        }
      };

      const handleError = () => {
        console.error('Video playback error');
        setIsVideoLoaded(false);
      };

      videoRef.current.addEventListener('canplay', handleCanPlay);
      videoRef.current.addEventListener('error', handleError);

      return () => {
        if (videoRef.current) {
          videoRef.current.removeEventListener('canplay', handleCanPlay);
          videoRef.current.removeEventListener('error', handleError);
        }
      };
    }
  }, [showVideo]);

  const handleDashboardClick = () => {
    if (publicKey) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen">
      <div className="landing-page">
        <div className="absolute inset-0 bg-[#1a0f0f]" />
        
        {showVideo && (
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            className={`video-background transition-opacity duration-1000 ${
              isVideoLoaded ? 'opacity-50' : 'opacity-0'
            }`}
            style={{ 
              filter: 'brightness(0.4) sepia(0.5)',
              transform: 'scale(1.01)',
              willChange: 'transform',
            }}
            poster="/images/video-poster.jpg"
          >
            <source
              src={isMobile ? "/videos/intro_mobile.mp4" : "/videos/intro.mp4"}
              type="video/mp4"
            />
          </video>
        )}

        <div className="relative z-10 flex flex-col w-full h-full">
          <header className="header">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="logo"
            >
              <img 
                src="/logo.svg" 
                alt="Universe Logo"
                loading="eager"
                className="w-[96px] h-[96px] sm:w-[108px] sm:h-[108px]"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <WalletMultiButton className="btn btn-primary btn-icon" />
            </motion.div>
          </header>

          <div className="flex flex-col items-center px-4 mt-24 text-center">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="title"
            >
              UNIVERSE SOLANA
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mb-8 text-base text-white sm:text-lg"
            >
              Build your own universe, directly on chain
            </motion.p>
          </div>

          <div className="flex-1" />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="absolute bottom-0 left-0 right-0 flex justify-center pb-6 sm:pb-12"
          >
            <div className="btn-group">
              <motion.button
                whileHover={publicKey ? { scale: 1.02 } : {}}
                whileTap={publicKey ? { scale: 0.98 } : {}}
                onClick={handleDashboardClick}
                disabled={!publicKey}
                className={`btn btn-primary btn-icon ${
                  !publicKey ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <LayoutDashboard size={20} className="sm:w-5 sm:h-5" />
                <span>Dashboard</span>
              </motion.button>

              <motion.a
                href="https://universe-solana.gitbook.io/univ/page/welcome-to-universe-solana"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn btn-secondary btn-icon"
              >
                <FileText size={20} className="sm:w-5 sm:h-5" />
                <span>Whitepaper</span>
              </motion.a>

              <motion.a
                href="https://t.me/UnivOnSolana"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn btn-secondary btn-icon"
              >
                <Telegram size={20} className="sm:w-5 sm:h-5" />
                <span>Telegram</span>
              </motion.a>

              <motion.a
                href="https://www.pinksale.finance/solana/launchpad/4xGkSMHHaRqJqTDeZEA7uEJRcxC2m2YHt4tQEFMP5ns9"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn btn-secondary btn-icon"
              >
                <DollarSign size={20} className="sm:w-5 sm:h-5" />
                <span>How to buy</span>
              </motion.a>
            </div>
          </motion.div>
        </div>

        <AudioController />
      </div>

      <div className="relative">
        <div className="h-1 bg-gradient-to-r from-transparent via-orange-900 to-transparent" />
        <Suspense fallback={
          <div className="min-h-screen bg-[#1a0f0f] flex items-center justify-center">
            <div className="text-lg text-orange-200">Loading planets...</div>
          </div>
        }>
          <PlanetShowcase />
        </Suspense>
      </div>

      <div className="relative">
        <div className="h-1 bg-gradient-to-r from-transparent via-orange-900 to-transparent" />
        <Suspense fallback={
          <div className="min-h-screen bg-[#1a0f0f] flex items-center justify-center">
            <div className="text-lg text-orange-200">Loading roadmap...</div>
          </div>
        }>
          <RoadmapShowcase />
        </Suspense>
      </div>

      <TokenomicsShowcase />

      <footer className="bg-[#1a0f0f] border-t border-orange-900/30">
        <div className="px-4 py-12 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h3 className="mb-6 text-lg text-orange-200 font-display">Partners</h3>
            <div className="flex items-center justify-center gap-8">
              <a 
                href="https://www.pinksale.finance/solana/launchpad/4xGkSMHHaRqJqTDeZEA7uEJRcxC2m2YHt4tQEFMP5ns9"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-transform hover:-translate-y-1"
              >
                <img 
                  src="/images/pinksale.png" 
                  alt="PinkSale" 
                  className="h-8 sm:h-10"
                />
              </a>
              <a 
                href="https://www.dexview.com"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-transform hover:-translate-y-1"
              >
                <img 
                  src="/images/dexview.png" 
                  alt="DexView" 
                  className="h-8 sm:h-10"
                />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-12 md:grid-cols-4 md:gap-8">
            <div className="flex flex-col items-center col-span-1 md:col-span-2 md:items-start">
              <div className="flex items-center gap-3">
                <img src="/logo.svg" alt="Universe Logo" className="w-12 h-12" />
              </div>
              <p className="max-w-sm mt-4 text-sm text-center text-orange-200/70 md:text-left md:max-w-none">
                Universe Solana is revolutionizing the DeFi landscape by bringing innovative planetary economics to the blockchain. Build, earn, and explore in a unique cosmic ecosystem.
              </p>
            </div>

            <div className="flex flex-col items-center md:items-start">
              <h3 className="mb-4 text-lg text-orange-200 font-display">Quick Links</h3>
              <ul className="space-y-2 text-center md:text-left">
                <li>
                  <a 
                    href="https://universe-solana.gitbook.io/univ/page/welcome-to-universe-solana" 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm transition-colors text-orange-200/70 hover:text-orange-200"
                  >
                    Documentation
                  </a>
                </li>
                <li>
                  <Link
                    to="/terms"
                    className="text-sm transition-colors text-orange-200/70 hover:text-orange-200"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    to="/privacy"
                    className="text-sm transition-colors text-orange-200/70 hover:text-orange-200"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/faq"
                    className="text-sm transition-colors text-orange-200/70 hover:text-orange-200"
                  >
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div className="flex flex-col items-center md:items-start">
              <h3 className="mb-4 text-lg text-orange-200 font-display">Connect</h3>
              <div className="flex justify-center gap-4 mb-4 md:justify-start">
                <a 
                  href="https://x.com/UnivOnSolana" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="transition-colors text-orange-200/70 hover:text-orange-200"
                >
                  <Twitter size={20} />
                </a>
                <a 
                  href="https://t.me/UnivOnSolana" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="transition-colors text-orange-200/70 hover:text-orange-200"
                >
                  <Telegram size={20} />
                </a>
                <a 
                  href="https://www.youtube.com/@UniverseSolana"
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="transition-colors text-orange-200/70 hover:text-orange-200"
                >
                  <Youtube size={20} />
                </a>
                <a 
                  href="mailto:universesolanaoff@gmail.com" 
                  className="transition-colors text-orange-200/70 hover:text-orange-200"
                >
                  <Mail size={20} />
                </a>
              </div>
              <a 
                href="https://www.reddit.com/user/EmbarrassedTop2447/?rdt=48413"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 transition-colors md:justify-start text-orange-200/70 hover:text-orange-200 group"
              >
                <Globe size={16} className="transition-transform group-hover:-translate-y-0.5" />
                <span className="text-sm transition-transform group-hover:-translate-y-0.5">
                  Reddit Global Community
                </span>
              </a>
            </div>
          </div>

          <div className="pt-8 mt-12 border-t border-orange-900/30">
            <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-between sm:gap-0">
              <p className="text-sm text-center text-orange-200/70">
                © {new Date().getFullYear()} Universe Solana. All rights reserved.
              </p>
              <p className="text-xs text-center text-orange-200/50">
                Built with ❤️ by the Universe Team
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;