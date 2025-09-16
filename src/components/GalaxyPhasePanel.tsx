import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface GalaxyPhasePanelProps {
  isOpen: boolean;
  onClose: () => void;
  phase: {
    number: number;
    name: string;
    date: string;
    features: string[];
  };
}

const GalaxyPhasePanel: React.FC<GalaxyPhasePanelProps> = ({ isOpen, onClose, phase }) => {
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
            {/* Content */}
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl text-orange-200 font-bold font-display tracking-wider">
                  PHASE {phase.number}: {phase.name}
                </h2>
                <button
                  onClick={onClose}
                  className="text-orange-200 hover:text-orange-300 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                <div className="text-orange-300 text-lg font-display tracking-wider">
                  {phase.date}
                </div>

                <div className="space-y-3">
                  {phase.features.map((feature, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="text-orange-200 text-lg"
                    >
                      {feature}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Decorative corner lines */}
            <div className="absolute top-0 left-0 w-16 h-16 border-l-2 border-t-2 border-orange-900/30 rounded-tl-xl" />
            <div className="absolute top-0 right-0 w-16 h-16 border-r-2 border-t-2 border-orange-900/30 rounded-tr-xl" />
            <div className="absolute bottom-0 left-0 w-16 h-16 border-l-2 border-b-2 border-orange-900/30 rounded-bl-xl" />
            <div className="absolute bottom-0 right-0 w-16 h-16 border-r-2 border-b-2 border-orange-900/30 rounded-br-xl" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GalaxyPhasePanel;