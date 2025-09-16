import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket } from 'lucide-react';

interface WelcomeMessageProps {
  onComplete: () => void;
}

const WelcomeMessage: React.FC<WelcomeMessageProps> = ({ onComplete }) => {
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [showButton, setShowButton] = useState(false);
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);

  const welcomeText = "Well done, astronaut! We're almost there. Now create your first planet and start your journey!";

  useEffect(() => {
    let currentText = '';
    let currentIndex = 0;
    let typingInterval: NodeJS.Timeout;

    if (isTyping) {
      typingInterval = setInterval(() => {
        if (currentIndex < welcomeText.length) {
          currentText += welcomeText[currentIndex];
          setText(currentText);
          currentIndex++;
        } else {
          setIsTyping(false);
          clearInterval(typingInterval);
          setShowButton(true);
        }
      }, 30);

      return () => {
        clearInterval(typingInterval);
      };
    }
  }, [isTyping]);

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

  const handleStart = () => {
    setIsVisible(false);
    setTimeout(() => {
      onComplete();
    }, 500);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-lg">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full bg-black/30 backdrop-blur-sm border border-orange-900/30 rounded-xl p-6 font-mono overflow-hidden"
            >
              {/* Wave animation canvas */}
              <canvas
                ref={waveCanvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none"
                style={{ opacity: 0.5 }}
              />

              {/* Content */}
              <div className="relative z-10">
                <div className="min-h-[200px] flex flex-col items-center justify-center gap-8">
                  <p className="text-orange-200 font-display text-2xl text-center leading-relaxed">
                    {text}
                  </p>

                  <AnimatePresence>
                    {showButton && (
                      <motion.button
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        transition={{ 
                          type: "spring", 
                          damping: 20,
                          stiffness: 80,
                          mass: 0.8
                        }}
                        onClick={handleStart}
                        className="px-6 sm:px-8 py-2.5 sm:py-3 bg-orange-900/20 hover:bg-orange-900/30 
                                 text-orange-200 border border-orange-900/30 rounded-lg 
                                 font-display text-base sm:text-lg tracking-wider flex items-center gap-2 sm:gap-3 
                                 transition-all duration-300 hover:scale-105 transform active:scale-95"
                      >
                        <span>Let's Begin</span>
                        <Rocket size={18} className="animate-pulse" />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Decorative corner lines */}
              <div className="absolute top-0 left-0 w-16 h-16 border-l-2 border-t-2 border-orange-900/30 rounded-tl-xl" />
              <div className="absolute top-0 right-0 w-16 h-16 border-r-2 border-t-2 border-orange-900/30 rounded-tr-xl" />
              <div className="absolute bottom-0 left-0 w-16 h-16 border-l-2 border-b-2 border-orange-900/30 rounded-bl-xl" />
              <div className="absolute bottom-0 right-0 w-16 h-16 border-r-2 border-b-2 border-orange-900/30 rounded-br-xl" />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WelcomeMessage;