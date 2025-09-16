import React, { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { PieChart, Coins, Wallet, Lock, Rocket } from 'lucide-react';

interface TokenomicsData {
  label: string;
  value: number;
  color: string;
  icon: React.ReactNode;
  description?: string;
  vesting?: string;
}

const tokenomicsData: TokenomicsData[] = [
  { 
    label: 'Liquidity Raydium',
    value: 9.5,
    color: '#C2410C',
    icon: <PieChart size={20} className="text-[#C2410C]" />,
    description: 'Initial liquidity pool on Raydium'
  },
  { 
    label: 'Presale',
    value: 10,
    color: '#EA580C',
    icon: <Coins size={20} className="text-[#EA580C]" />,
    description: 'Early access token sale'
  },
  { 
    label: 'Rewards Wallet',
    value: 18.5,
    color: '#F97316',
    icon: <Wallet size={20} className="text-[#F97316]" />,
    description: 'For planet owner rewards distribution'
  },
  { 
    label: 'Marketing Wallet',
    value: 10,
    color: '#FB923C',
    icon: <Rocket size={20} className="text-[#FB923C]" />,
    description: 'Marketing initiatives and influencer partnerships'
  },
  { 
    label: 'Team Wallet',
    value: 9,
    color: '#FDBA74',
    icon: <Wallet size={20} className="text-[#FDBA74]" />,
    description: 'Core team allocation'
  },
  { 
    label: 'Ecosystem Development',
    value: 20,
    color: '#FED7AA',
    icon: <Lock size={20} className="text-[#FED7AA]" />,
    description: 'Platform development and improvements',
    vesting: 'Vested over 1 year'
  },
  { 
    label: 'Treasury',
    value: 15,
    color: '#FFEDD5',
    icon: <Lock size={20} className="text-[#FFEDD5]" />,
    description: 'Strategic reserves and operations',
    vesting: 'Vested over 1 year'
  },
  { 
    label: 'Future Burns/Incentives',
    value: 8,
    color: '#FFF7ED',
    icon: <Lock size={20} className="text-[#FFF7ED]" />,
    description: 'Reserved for future token burns or community rewards'
  }
];

const TokenomicsShowcase: React.FC = () => {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.2 });
  const [hoveredSegment, setHoveredSegment] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !isInView) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const size = Math.min(window.innerWidth * 0.8, 500);
    canvas.width = size * window.devicePixelRatio;
    canvas.height = size * window.devicePixelRatio;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const drawPieChart = (progress: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const centerX = size / 2;
      const centerY = size / 2;
      const radius = (size / 2) * 0.8;
      
      let startAngle = -Math.PI / 2;
      
      tokenomicsData.forEach((segment, index) => {
        const segmentAngle = (segment.value / 100) * Math.PI * 2 * progress;
        
        // Draw segment
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, startAngle + segmentAngle);
        ctx.closePath();
        
        // Fill with gradient
        const gradient = ctx.createRadialGradient(
          centerX, centerY, 0,
          centerX, centerY, radius
        );

        // Only apply glow effect to hovered segment
        if (hoveredSegment === index) {
          gradient.addColorStop(0, segment.color + '99');
          gradient.addColorStop(1, segment.color);
          ctx.shadowColor = segment.color;
          ctx.shadowBlur = 20;
        } else {
          gradient.addColorStop(0, segment.color + '66');
          gradient.addColorStop(1, segment.color + '99');
          ctx.shadowBlur = 0;
        }
        
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Draw border
        ctx.strokeStyle = '#1a0f0f';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Reset shadow for next segment
        ctx.shadowBlur = 0;
        
        startAngle += segmentAngle;
      });

      // Draw center circle
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = '#1a0f0f';
      ctx.fill();
      ctx.strokeStyle = '#C2410C';
      ctx.lineWidth = 2;
      ctx.stroke();
    };

    const startTime = performance.now();
    const animationDuration = 1500;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / animationDuration, 1);
      
      const eased = 1 - Math.pow(1 - progress, 3);
      
      drawPieChart(eased);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);

    // Handle click events
    const handleCanvasClick = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      
      const centerX = size / 2;
      const centerY = size / 2;
      
      // Calculate angle from center to click point
      const angle = Math.atan2(y - centerY, x - centerX);
      let clickAngle = angle + Math.PI / 2;
      if (clickAngle < 0) clickAngle += Math.PI * 2;
      
      // Find which segment was clicked
      let currentAngle = 0;
      for (let i = 0; i < tokenomicsData.length; i++) {
        const segmentAngle = (tokenomicsData[i].value / 100) * Math.PI * 2;
        if (clickAngle >= currentAngle && clickAngle < currentAngle + segmentAngle) {
          setHoveredSegment(hoveredSegment === i ? null : i);
          break;
        }
        currentAngle += segmentAngle;
      }
    };

    canvas.addEventListener('click', handleCanvasClick);

    const handleResize = () => {
      const newSize = Math.min(window.innerWidth * 0.8, 500);
      canvas.width = newSize * window.devicePixelRatio;
      canvas.height = newSize * window.devicePixelRatio;
      canvas.style.width = `${newSize}px`;
      canvas.style.height = `${newSize}px`;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      drawPieChart(1);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('click', handleCanvasClick);
    };
  }, [isInView, hoveredSegment]);

  return (
    <div className="min-h-screen bg-[#1a0f0f] relative overflow-hidden py-16 sm:py-24">
      <div className="h-1 absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent via-orange-900 to-transparent" />
      
      <div 
        ref={containerRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 sm:mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white font-display mb-4">
            Tokenomics
          </h2>
          <p className="text-orange-200/70 max-w-2xl mx-auto text-sm sm:text-base">
            Universe Solana ($UNIV) operates on a carefully designed tokenomics model to ensure
            long-term sustainability and value for all participants.
          </p>
        </motion.div>

        <div className="flex flex-col lg:flex-row items-center justify-center gap-4 sm:gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative w-full max-w-[280px] sm:max-w-[400px] lg:max-w-[500px] flex justify-center"
          >
            <canvas
              ref={canvasRef}
              className="w-full cursor-pointer"
            />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center bg-[#1a0f0f]/80 backdrop-blur-sm rounded-full p-3 sm:p-4">
                <div className="text-orange-200 text-lg sm:text-2xl font-bold font-display">
                  1B
                </div>
                <div className="text-orange-200/70 text-xs sm:text-sm">
                  Total Supply
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="w-full lg:w-[280px] space-y-1.5"
          >
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
              {tokenomicsData.map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.4, delay: 0.1 * index }}
                  className={`bg-black/30 backdrop-blur-sm border rounded-lg p-1.5 transition-all duration-300 cursor-pointer
                    ${hoveredSegment === index 
                      ? 'border-orange-500 shadow-[0_0_15px_rgba(194,65,12,0.3)] bg-black/40' 
                      : 'border-orange-900/30 hover:bg-black/40'}`}
                  onMouseEnter={() => setHoveredSegment(index)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  onClick={() => setHoveredSegment(hoveredSegment === index ? null : index)}
                >
                  <div className="flex items-center gap-1.5">
                    <div className="p-1 rounded-lg">
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-orange-200 font-bold text-xs flex items-center gap-1">
                        <span className="truncate">{item.label}</span>
                        <span className="text-orange-200/70 flex-shrink-0">
                          {item.value}%
                        </span>
                      </div>
                      {(hoveredSegment === index && (item.description || item.vesting)) && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          {item.description && (
                            <div className="text-[10px] text-orange-200/50 mt-1">
                              {item.description}
                            </div>
                          )}
                          {item.vesting && (
                            <div className="text-[10px] text-orange-400/70 mt-0.5 font-bold">
                              {item.vesting}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.8 }}
          className="max-w-sm mx-auto mt-8 sm:mt-12"
        >
          <div className="bg-black/30 backdrop-blur-sm border border-orange-900/30 rounded-lg p-3">
            <h3 className="text-orange-200 font-bold text-sm mb-2 text-center">Transaction Tax (4%)</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-orange-200/70">
                <div className="font-bold text-orange-200 text-xs mb-0.5">1% SOL Liquidity</div>
                <div className="text-[10px]">Ensures stable trading and price support</div>
              </div>
              <div className="text-orange-200/70">
                <div className="font-bold text-orange-200 text-xs mb-0.5">3% Rewards Pool</div>
                <div className="text-[10px]">Distributed to planet owners and stakers</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TokenomicsShowcase;