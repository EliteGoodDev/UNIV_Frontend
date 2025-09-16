import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket } from 'lucide-react';
import { useWallet } from '@solana/wallet-adapter-react';

interface LoadingScreenProps {
  onComplete: () => void;
  isInitialized: boolean;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete, isInitialized }) => {
  const { publicKey } = useWallet();
  const [isVisible, setIsVisible] = useState(true);
  const [showButton, setShowButton] = useState(false);
  const [showId, setShowId] = useState(false);
  
  const textMobile = ["WELCOME", "ASTRONAUT"];
  const textDesktop = "WELCOME, ASTRONAUT";

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { 
        staggerChildren: 0.08,
        delayChildren: 0.3,
      },
    },
  };

  const child = {
    hidden: { 
      opacity: 0,
      x: 20,
      y: 10,
      filter: "blur(10px)",
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      filter: "blur(0px)",
      transition: {
        type: "spring",
        damping: 12,
        stiffness: 80,
        mass: 0.8,
      },
    },
  };

  const handleStart = () => {
    setIsVisible(false);
    setTimeout(onComplete, 800);
  };

  React.useEffect(() => {
    const buttonTimer = setTimeout(() => {
      if (isInitialized) {
        setShowButton(true);
      }
    }, 2200);

    const idTimer = setTimeout(() => {
      setShowId(true);
    }, 1000);

    return () => {
      clearTimeout(buttonTimer);
      clearTimeout(idTimer);
    };
  }, [isInitialized]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: "easeInOut" } }}
          className="fixed inset-0 z-[100] bg-[#1a0f0f] flex flex-col items-center justify-between px-4 py-6 sm:py-12 md:py-16"
        >
          {/* Top spacer */}
          <div className="flex-[0.6] sm:flex-[0.8]" />
          
          {/* Main content */}
          <motion.div 
            className="relative flex flex-col items-center w-full max-w-3xl mx-auto"
            animate={{ 
              y: showButton ? -20 : 0 
            }}
            transition={{
              type: "spring",
              damping: 30,
              stiffness: 80,
              mass: 1.2,
              delay: 0.1
            }}
          >
            {/* Mobile version */}
            <motion.div
              variants={container}
              initial="hidden"
              animate="visible"
              className="flex flex-col items-center sm:hidden tracking-[0.15em] text-orange-200 text-xl font-display mb-6"
            >
              {textMobile.map((line, lineIndex) => (
                <div key={lineIndex} className="flex justify-center mb-2">
                  {Array.from(line).map((letter, index) => (
                    <motion.span
                      key={index}
                      variants={child}
                      className="inline-block mx-[0.15em]"
                    >
                      {letter}
                    </motion.span>
                  ))}
                </div>
              ))}
            </motion.div>

            {/* Desktop version */}
            <motion.div
              variants={container}
              initial="hidden"
              animate="visible"
              className="hidden sm:flex items-center justify-center tracking-[0.2em] text-orange-200 text-xl md:text-2xl lg:text-3xl font-display mb-8 sm:mb-12 whitespace-nowrap"
            >
              <div className="flex">
                {Array.from(textDesktop).map((letter, index) => (
                  <motion.span
                    key={index}
                    variants={child}
                    className="inline-block mx-[0.1em]"
                  >
                    {letter}
                  </motion.span>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ 
                delay: 1.2, 
                duration: 1.2, 
                ease: [0.43, 0.13, 0.23, 0.96] 
              }}
              className="absolute -bottom-4 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-orange-500 to-transparent"
            />
          </motion.div>

          {/* Bottom section */}
          <div className="flex flex-col items-center justify-start flex-1 pt-8 sm:pt-16 md:pt-20">
            <AnimatePresence>
              {showId && publicKey && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center gap-1 mb-4 font-sans text-xs sm:mb-8 sm:text-base text-orange-200/70 sm:flex-row sm:gap-2"
                >
                  <span className="text-orange-200/50">ID:</span>
                  <motion.div className="relative flex px-4 tracking-wider text-center break-all whitespace-nowrap sm:break-normal sm:px-0">
                    {Array.from(publicKey.toString()).map((char, index) => (
                      <motion.span
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          delay: index * 0.05 + 0.5,
                          duration: 0.1,
                          ease: "easeOut"
                        }}
                        className="relative"
                      >
                        {char}
                        <motion.span
                          initial={{ opacity: 1 }}
                          animate={{ opacity: 0 }}
                          transition={{
                            delay: index * 0.05 + 0.5,
                            duration: 0.2
                          }}
                          className="absolute top-0 left-0 w-full h-full bg-orange-200"
                        />
                      </motion.span>
                    ))}
                    <motion.span
                      initial={{ opacity: 1 }}
                      animate={{ opacity: 0 }}
                      transition={{
                        delay: publicKey.toString().length * 0.05 + 0.7,
                        duration: 0.5,
                        repeat: Infinity,
                        repeatType: "reverse"
                      }}
                      className="absolute right-0 top-0 w-0.5 h-full bg-orange-200 translate-x-1"
                    />
                  </motion.div>
                </motion.div>
              )}
              {showButton && isInitialized ? (
                <motion.button
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ 
                    type: "spring", 
                    damping: 20,
                    stiffness: 80,
                    mass: 0.8,
                    delay: 0.15
                  }}
                  onClick={handleStart}
                  className="px-6 sm:px-8 py-2.5 sm:py-3 bg-orange-900/20 hover:bg-orange-900/30 
                           text-orange-200 border border-orange-900/30 rounded-lg 
                           font-display text-base sm:text-lg tracking-wider flex items-center gap-2 sm:gap-3 
                           transition-all duration-300 hover:scale-105 transform active:scale-95"
                >
                  <span>START</span>
                  <Rocket size={18} className="animate-pulse" />
                </motion.button>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.7 }}
                  className="flex items-center gap-2 text-orange-200/70"
                >
                  <div className="w-5 h-5 border-2 rounded-full border-orange-200/70 border-t-transparent animate-spin" />
                  <span className="text-sm">Initializing...</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* System message */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ 
              delay: 1.8,
              duration: 0.6,
              ease: "easeOut"
            }}
            className="text-orange-200/50 text-[10px] sm:text-sm font-sans tracking-wider mt-4 sm:mt-0"
          >
            INITIALIZING SYSTEMS...
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoadingScreen;