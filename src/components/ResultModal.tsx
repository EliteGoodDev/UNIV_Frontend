import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, XCircle } from 'lucide-react';

interface ResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  success: boolean;
  message: string;
  txHash?: string;
}

const ResultModal: React.FC<ResultModalProps> = ({
  isOpen,
  onClose,
  success,
  message,
  txHash
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative w-full max-w-md mx-4"
          >
            <div className="overflow-hidden border rounded-xl border-orange-900/30 bg-black/30 backdrop-blur-md">
              <div className="flex items-center justify-between p-4 border-b border-orange-900/30">
                <h2 className="text-xl font-bold text-orange-200">
                  {success ? 'Success' : 'Error'}
                </h2>
                <button
                  onClick={onClose}
                  className="text-orange-200 transition-colors hover:text-orange-300"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-3">
                  {success ? (
                    <CheckCircle className="text-green-500" size={24} />
                  ) : (
                    <XCircle className="text-red-500" size={24} />
                  )}
                  <p className="text-orange-200">{message}</p>
                </div>
                {txHash && (
                  <div className="text-sm">
                    <p className="mb-1 text-orange-200/70">Transaction Hash:</p>
                    <a
                      href={`https://solscan.io/tx/${txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-orange-300 break-all hover:text-orange-400"
                    >
                      {txHash}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ResultModal;
