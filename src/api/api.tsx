import axios from 'axios';

// Define base URL from environment variable or default to localhost
const BASE_URL = import.meta.env.VITE_BACKEND_URL;

// Define TypeScript interfaces for our data structures
interface NFTName {
  nft_mint_address: string;
  nft_name: string;
}

interface NFTSystem {
  wallet_address: string;
  system_name: string;
}

// Create axios instance with base configuration
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// NFT Name API endpoints
export const nftNameAPI = {
  create: async (data: NFTName) => {
    const response = await api.post('api/nftname', data);
    return response.data;
  },
  
  getAll: async () => {
    const response = await api.get('api/nftname');
    return response.data;
  },
  
  getByMintAddress: async (mintAddress: string) => {
    const response = await api.get(`api/nftname/${mintAddress}`);
    return response.data;
  },
};

// NFT System API endpoints
export const nftSystemAPI = {
  create: async (data: NFTSystem) => {
    const response = await api.post('api/nftsystem', data);
    return response.data;
  },
  
  getAll: async () => {
    const response = await api.get('api/nftsystem');
    return response.data;
  },
  
  getByWalletAddress: async (walletAddress: string) => {
    const response = await api.get(`api/nftsystem/${walletAddress}`);
    return response.data;
  },
};
// Error handling interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('API Error:', error.response.data);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('Network Error:', error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Error:', error.message);
    }
    return Promise.reject(error);
  }
);

export default api;
