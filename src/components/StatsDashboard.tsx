import React from 'react';
import { motion } from 'framer-motion';
import { Share2 } from 'lucide-react';

const stats = [
  { label: 'Total $UNIV Locked', value: '0.00', suffix: '' },
  { label: 'Total Planets', value: '0', suffix: '' },
  { label: 'Daily Revenue', value: '0.00', suffix: '$UNIV' },
  { label: 'Total $UNIV Claimed', value: '0.00', suffix: '' },
  { label: 'Average Planet Level', value: '0', suffix: '' },
  { label: 'Highest Reward Planet', value: 'None', suffix: '' },
  { label: 'Total Compounds Performed', value: '0', suffix: '' },
  { label: 'Active Planets', value: '0', suffix: '' },
  { label: 'Galactic Efficiency', value: '0', suffix: '%' },
];

const StatsDashboard: React.FC = () => {
  return (
    <div className="fixed inset-0 flex items-end justify-center z-40 pointer-events-none px-4 pb-24 sm:pb-36">
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="w-full max-w-2xl bg-black/30 backdrop-blur-sm border border-orange-900/30 rounded-xl sm:rounded-2xl p-4 sm:p-6 font-mono pointer-events-auto"
      >
        <div className="space-y-6">
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center justify-center gap-2 bg-orange-900/20 hover:bg-orange-900/30 text-orange-200 rounded-lg p-3 transition-colors"
          >
            <Share2 size={20} />
            <span>Share your stats</span>
          </motion.button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto scrollbar-thin scrollbar-thumb-orange-900/30 scrollbar-track-transparent pr-1">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-black/20 rounded-lg p-3 sm:p-4"
              >
                <div className="text-xs sm:text-sm text-orange-300/70">{stat.label}</div>
                <div className="text-lg sm:text-xl text-orange-200 font-bold mt-1">
                  {stat.value}
                  {stat.suffix && <span className="text-xs sm:text-sm ml-1">{stat.suffix}</span>}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default StatsDashboard;