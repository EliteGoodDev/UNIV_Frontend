import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coins, AlertCircle } from 'lucide-react';
import {nftSystemAPI} from '../api/api';
interface OnboardingPanelProps {
  userId: string;
  onComplete: (systemName: string) => void;
  setAlreadyMadeSystem: React.Dispatch<React.SetStateAction<boolean>>;
}

const OnboardingPanel: React.FC<OnboardingPanelProps> = ({ userId, onComplete, setAlreadyMadeSystem}) => {
  const [systemName, setSystemName] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [showError, setShowError] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);

  const MAX_LENGTH = 9;
  const systemText = `Hello Astronaut\nID: ${userId}\nTo begin your galactic journey in Universe Solana, please enter your system name`;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await nftSystemAPI.getByWalletAddress(userId);
        if (response) {
          setAlreadyMadeSystem(true);
          onComplete(response.system_name);
          window.dispatchEvent(new Event('createSystem'));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    let currentText = '';
    let currentIndex = 0;
    let typingInterval: NodeJS.Timeout;

    if (isTyping) {
      typingInterval = setInterval(() => {
        if (currentIndex < systemText.length) {
          currentText += systemText[currentIndex];
          currentIndex++;
        } else {
          setIsTyping(false);
          clearInterval(typingInterval);
        }
      }, 30);

      return () => clearInterval(typingInterval);
    }
  }, [isTyping, userId]);

  useEffect(() => {
    if (!waveCanvasRef.current) return;

    const canvas = waveCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    const animate = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const waves = [
        { amplitude: 5, frequency: 0.02, speed: 0.03, opacity: 0.2 },
        { amplitude: 3, frequency: 0.03, speed: 0.02, opacity: 0.15 },
        { amplitude: 4, frequency: 0.01, speed: 0.04, opacity: 0.1 }
      ];

      waves.forEach(wave => {
        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);

        for (let x = 0; x < canvas.width; x++) {
          const y = Math.sin(x * wave.frequency + time * wave.speed) * wave.amplitude;
          ctx.lineTo(x, canvas.height / 2 + y);
        }

        ctx.strokeStyle = `rgba(194, 65, 12, ${wave.opacity})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      time += 0.05;
      animationFrameId = requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener('resize', resize);
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleSystemNameChange = (value: string) => {
    if (value.length <= MAX_LENGTH) {
      setSystemName(value);
      setShowError(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (systemName.trim() && systemName.length <= MAX_LENGTH) {
      setIsCreating(true);
      setShowError(false);
      
      // Dispatch custom event to trigger orbit creation
      window.dispatchEvent(new Event('createSystem'));
      
      nftSystemAPI.create({
        wallet_address: userId,
        system_name: systemName
      });
      onComplete(systemName);
    } else {
      setShowError(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-lg">
        <motion.div
          ref={panelRef}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative w-full p-6 overflow-hidden font-mono border bg-black/30 backdrop-blur-sm border-orange-900/30 rounded-xl"
        >
          {/* Wave animation canvas */}
          <canvas
            ref={waveCanvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ opacity: 0.5 }}
          />

          {/* Content */}
          <div className="relative z-10 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="min-h-[60px] space-y-2">
                <p className="text-base leading-relaxed text-orange-200 whitespace-pre-line font-display sm:text-lg">
                  Hello Astronaut
                </p>
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
                  <span className="text-sm text-orange-300/70 sm:text-base">ID:</span>
                  <span className="font-mono text-sm font-bold tracking-wider text-orange-200 break-all sm:text-base">
                    {userId}
                  </span>
                </div>
                <p className="text-base leading-relaxed text-orange-200 font-display sm:text-lg">
                  To begin your galactic journey in Universe Solana, please enter your system name
                </p>
              </div>
              
              <div>
                <div className="relative">
                  <input
                    type="text"
                    value={systemName}
                    onChange={(e) => handleSystemNameChange(e.target.value)}
                    disabled={isCreating}
                    className={`w-full bg-black/20 border rounded-lg px-4 py-3 
                             text-orange-200 placeholder-orange-200/50 focus:outline-none
                             backdrop-blur-sm disabled:opacity-50 disabled:cursor-not-allowed
                             ${showError ? 'border-red-500/50 focus:border-red-500/50' : 'border-orange-900/30 focus:border-orange-500/50'}`}
                    placeholder="Enter your system name"
                  />
                  <div className="absolute -translate-y-1/2 right-3 top-1/2 text-orange-200/70">
                    <span className={systemName.length === MAX_LENGTH ? 'text-red-400' : ''}>
                      {systemName.length}/{MAX_LENGTH}
                    </span>
                  </div>
                </div>
                <AnimatePresence>
                  {showError && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center gap-1.5 mt-2 text-red-400 text-sm"
                    >
                      <AlertCircle size={14} />
                      <span>System name must be between 1 and {MAX_LENGTH} characters</span>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="mt-1">
                  <span className="text-xs text-orange-300/70">
                    This will be the name of your Universe Solana system
                  </span>
                </div>
              </div>

              <motion.button
                whileHover={!isCreating ? { scale: 1.02 } : {}}
                whileTap={!isCreating ? { scale: 0.98 } : {}}
                type="submit"
                disabled={isCreating || !systemName.trim()}
                className="flex items-center justify-center w-full gap-2 px-6 py-3 text-orange-200 transition-colors rounded-lg bg-orange-900/20 hover:bg-orange-900/30 backdrop-blur-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-orange-900/20"
              >
                <Coins size={20} className={isCreating ? 'animate-pulse' : ''} />
                <span>
                  {isCreating ? (
                    <span className="flex items-center">
                      Creating System
                      <motion.div 
                        className="inline-flex gap-1 ml-2"
                        initial="start"
                        animate="animate"
                        variants={{
                          start: {
                            transition: {
                              staggerChildren: 0.2,
                            },
                          },
                          animate: {
                            transition: {
                              staggerChildren: 0.2,
                            },
                          },
                        }}
                      >
                        {[0, 1, 2].map((i) => (
                          <motion.span
                            key={i}
                            className="w-1 h-1 bg-orange-200 rounded-full"
                            variants={{
                              start: { y: 0 },
                              animate: { 
                                y: [0, -3, 0],
                                transition: {
                                  duration: 0.6,
                                  repeat: Infinity,
                                  repeatDelay: 0.2,
                                },
                              },
                            }}
                          />
                        ))}
                      </motion.div>
                    </span>
                  ) : (
                    'Create System'
                  )}
                </span>
              </motion.button>
            </form>
          </div>

          {/* Decorative corner lines */}
          <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-orange-900/30 rounded-tl-xl" />
          <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-orange-900/30 rounded-tr-xl" />
          <div className="absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-orange-900/30 rounded-bl-xl" />
          <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-orange-900/30 rounded-br-xl" />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default OnboardingPanel;