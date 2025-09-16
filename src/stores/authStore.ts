import { create } from 'zustand';
import { PublicKey } from '@solana/web3.js';

interface AuthState {
  isAuthenticated: boolean;
  walletAddress: string | null;
  isLoading: boolean;
  error: string | null;
  
  connectWallet: (publicKey: PublicKey) => Promise<void>;
  disconnectWallet: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  walletAddress: null,
  isLoading: false,
  error: null,

  connectWallet: async (publicKey: PublicKey) => {
    set({ isLoading: true, error: null });
    
    try {
      const walletAddress = publicKey.toString();
      
      set({
        isAuthenticated: true,
        walletAddress,
        isLoading: false,
        error: null
      });
    } catch (error) {
      console.error('Auth error:', error);
      set({
        error: error instanceof Error ? error.message : 'Authentication failed',
        isLoading: false,
        isAuthenticated: false,
        walletAddress: null
      });
    }
  },

  disconnectWallet: async () => {
    set({
      isAuthenticated: false,
      walletAddress: null,
      error: null
    });
  }
}));