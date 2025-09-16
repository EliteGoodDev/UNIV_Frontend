import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Coins, AlertCircle } from 'lucide-react';

interface CreatePlanetPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (investment: number, planetName: string) => void;
  univBalance: number;
}

const CreatePlanetPanel: React.FC<CreatePlanetPanelProps> = ({
  isOpen,
  onClose,
  onConfirm,
  univBalance,
}) => {
  const MIN_INVESTMENT = 1000;
  const MAX_PLANET_NAME_LENGTH = 13;
  const [investment, setInvestment] = useState<number>(MIN_INVESTMENT);
  const [planetName, setPlanetName] = useState<string>('');
  const [nameError, setNameError] = useState<string>('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setInvestment(MIN_INVESTMENT);
      setPlanetName('');
      setNameError('');
      setIsCreating(false);
    }
  }, [isOpen]);

  const handleInvestmentChange = (value: number) => {
    const newAmount = Math.min(univBalance, Math.max(0, value));
    setInvestment(newAmount);
  };

  const handleMax = () => {
    setInvestment(univBalance);
  };

  const handlePlanetNameChange = (value: string) => {
    if (value.length <= MAX_PLANET_NAME_LENGTH) {
      setPlanetName(value);
      setNameError('');
    }
  };

  const validateName = (): boolean => {
    if (planetName && planetName.length > MAX_PLANET_NAME_LENGTH) {
      setNameError(`Planet name must be ${MAX_PLANET_NAME_LENGTH} characters or less`);
      return false;
    }
    return true;
  };

  const handleConfirm = () => {
    if (validateName() && investment >= MIN_INVESTMENT) {
      setIsCreating(true);
      onConfirm(investment, planetName);
      setIsCreating(false);
    }
  };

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
            className="relative w-full max-w-lg p-6 font-mono border bg-black/30 backdrop-blur-sm border-orange-900/30 rounded-xl"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-orange-200">Create Planet</h2>
              <button
                onClick={onClose}
                className="text-orange-200 transition-colors hover:text-orange-300"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block mb-2 text-sm text-orange-300">
                  Choose investment amount
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={investment}
                    onChange={(e) => handleInvestmentChange(Number(e.target.value))}
                    min={MIN_INVESTMENT}
                    max={univBalance}
                    className="w-full px-4 py-3 text-orange-200 border rounded-lg bg-black/20 border-orange-900/30 placeholder-orange-200/50 focus:outline-none focus:border-orange-500/50"
                    placeholder="Enter UNIV amount"
                  />
                  <button
                    onClick={handleMax}
                    className="absolute px-3 py-1 text-sm text-orange-200 transition-colors -translate-y-1/2 rounded-md right-2 top-1/2 bg-orange-900/20 hover:bg-orange-900/30"
                  >
                    MAX
                  </button>
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-orange-300/70">
                    Min: {MIN_INVESTMENT.toLocaleString()} UNIV
                  </span>
                  <span className="text-xs text-orange-300/70">
                    Balance: {univBalance.toLocaleString()} UNIV
                  </span>
                </div>
              </div>

              <div>
                <label className="block mb-2 text-sm text-orange-300">
                  Enter your planet name (Optional, max {MAX_PLANET_NAME_LENGTH} characters)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={planetName}
                    onChange={(e) => handlePlanetNameChange(e.target.value)}
                    className={`w-full bg-black/20 border ${
                      nameError ? 'border-red-500/50' : 'border-orange-900/30'
                    } rounded-lg px-4 py-3 text-orange-200 
                             placeholder-orange-200/50 focus:outline-none 
                             ${nameError ? 'focus:border-red-500/50' : 'focus:border-orange-500/50'}`}
                    placeholder="Planet name"
                  />
                  <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs ${
                    planetName.length === MAX_PLANET_NAME_LENGTH ? 'text-red-400' : 'text-orange-200/70'
                  }`}>
                    {planetName.length}/{MAX_PLANET_NAME_LENGTH}
                  </span>
                </div>
                {nameError && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-1.5 mt-2 text-red-400 text-xs"
                  >
                    <AlertCircle size={12} />
                    <span>{nameError}</span>
                  </motion.div>
                )}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleConfirm}
                disabled={investment < MIN_INVESTMENT || isCreating}
                className="flex items-center justify-center w-full gap-2 px-6 py-3 text-orange-200 transition-colors rounded-lg bg-orange-900/20 hover:bg-orange-900/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-orange-900/20"
              >
                <Coins size={20} />
                <span>
                  Create Planet for {investment.toLocaleString()} UNIV
                </span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreatePlanetPanel;