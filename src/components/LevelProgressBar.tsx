import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LevelProgressBarProps {
  currentPoints: number;
  currentLevel: number;
  nextLevelPoints: number;
  rank: string;
}

const LevelProgressBar: React.FC<LevelProgressBarProps> = ({
  currentLevel,
  rank,
  currentPoints,
  nextLevelPoints,
}) => {
  const [displayedRank, setDisplayedRank] = useState(rank);
  const [isRankChanging, setIsRankChanging] = useState(false);
  const progress = ((currentPoints % nextLevelPoints) / nextLevelPoints) * 100;

  useEffect(() => {
    if (rank !== displayedRank) {
      setIsRankChanging(true);
      const timer = setTimeout(() => {
        setDisplayedRank(rank);
        setIsRankChanging(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [rank, displayedRank]);

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      <div className="h-1 bg-black/30">
        <motion.div 
          className="h-full bg-orange-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
      <div className="absolute top-1 left-1/2 -translate-x-1/2 whitespace-nowrap">
        <div className="px-2 py-0.5 bg-black/30 backdrop-blur-sm rounded text-[10px] text-orange-200/70 font-display tracking-wider">
          Level {currentLevel} •{' '}
          <AnimatePresence mode="wait">
            <motion.span
              key={displayedRank}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className={isRankChanging ? 'text-orange-400' : ''}
            >
              {displayedRank}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default LevelProgressBar;