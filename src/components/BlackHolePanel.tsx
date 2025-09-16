import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface BlackHolePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const BlackHolePanel: React.FC<BlackHolePanelProps> = ({ isOpen, onClose }) => {
  const [glitchText, setGlitchText] = useState('ACT II: ASCENSION');
  const [descriptionText, setDescriptionText] = useState({
    line1: 'Transcend beyond the familiar',
    line2: 'forge your own cosmic destiny'
  });
  const [isGlitching, setIsGlitching] = useState(false);

  const generateGlitchText = useCallback((text: string) => {
    const glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?₿¥€♠♣♥♦⚡☠';
    let newText = '';
    
    for (let i = 0; i < text.length; i++) {
      if (Math.random() < 0.3) { // Increased probability of glitch
        const randomChar = glitchChars[Math.floor(Math.random() * glitchChars.length)];
        newText += Math.random() < 0.5 ? randomChar.toUpperCase() : randomChar.toLowerCase();
      } else {
        newText += text[i];
      }
    }
    return newText;
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    let glitchTimeout: NodeJS.Timeout;
    let resetTimeout: NodeJS.Timeout;

    const triggerGlitch = () => {
      setIsGlitching(true);
      
      // Multiple rapid text changes for more intense effect
      let changes = 0;
      const maxChanges = 5;
      const interval = setInterval(() => {
        if (changes < maxChanges) {
          setGlitchText(generateGlitchText('ACT II: ASCENSION'));
          setDescriptionText({
            line1: generateGlitchText('Transcend beyond the familiar'),
            line2: generateGlitchText('forge your own cosmic destiny')
          });
          changes++;
        } else {
          clearInterval(interval);
          setGlitchText('ACT II: ASCENSION');
          setDescriptionText({
            line1: 'Transcend beyond the familiar',
            line2: 'forge your own cosmic destiny'
          });
          setIsGlitching(false);
        }
      }, 50);

      // Schedule next glitch
      glitchTimeout = setTimeout(() => {
        triggerGlitch();
      }, Math.random() * 2000 + 1000);
    };

    // Initial delay before starting glitch effects
    resetTimeout = setTimeout(() => {
      triggerGlitch();
    }, 500);

    return () => {
      clearTimeout(glitchTimeout);
      clearTimeout(resetTimeout);
    };
  }, [isOpen, generateGlitchText]);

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
            className="relative w-full max-w-lg bg-black/30 backdrop-blur-sm border border-orange-900/30 rounded-xl p-6 font-mono overflow-hidden"
          >
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-6">
                <h2 
                  className={`text-2xl text-orange-200 font-bold font-display tracking-wider ${
                    isGlitching ? 'glitch-text glitch-clip' : ''
                  }`}
                  data-text={glitchText}
                >
                  {glitchText}
                </h2>
                <button
                  onClick={onClose}
                  className="text-orange-200 hover:text-orange-300 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                <div className="text-orange-200 text-lg font-display tracking-wider">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className={`mb-4 ${isGlitching ? 'glitch-text-subtle' : ''}`}
                  >
                    COMING SOON
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className={`mb-3 ${isGlitching ? 'glitch-text-intense' : ''}`}
                    data-text={descriptionText.line1}
                  >
                    {descriptionText.line1}
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className={isGlitching ? 'glitch-text-intense' : ''}
                    data-text={descriptionText.line2}
                  >
                    {descriptionText.line2}
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Decorative corner lines */}
            <div className="absolute top-0 left-0 w-16 h-16 border-l-2 border-t-2 border-orange-900/30 rounded-tl-xl" />
            <div className="absolute top-0 right-0 w-16 h-16 border-r-2 border-t-2 border-orange-900/30 rounded-tr-xl" />
            <div className="absolute bottom-0 left-0 w-16 h-16 border-l-2 border-b-2 border-orange-900/30 rounded-bl-xl" />
            <div className="absolute bottom-0 right-0 w-16 h-16 border-r-2 border-b-2 border-orange-900/30 rounded-br-xl" />

            {/* Glitch overlays */}
            {isGlitching && (
              <>
                <div className="absolute inset-0 glitch-overlay" />
                <div className="absolute inset-0 glitch-overlay-intense" style={{ animationDelay: '0.1s' }} />
                <div className="absolute inset-0 glitch-overlay-rgb" style={{ animationDelay: '0.2s' }} />
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BlackHolePanel;