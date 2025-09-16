import { Connection, PublicKey } from '@solana/web3.js';
import { TOKEN_2022_PROGRAM_ID, getAccount, getAssociatedTokenAddress } from '@solana/spl-token';
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { fetchAllDigitalAssetWithTokenByOwner } from '@metaplex-foundation/mpl-token-metadata';
import { publicKey } from '@metaplex-foundation/umi';
import { getNftState } from '../contract/getNftState';
// Constants - replace with your actual addresses
const UNIV_TOKEN_MINT = new PublicKey(import.meta.env.VITE_TOKEN_MINT_ADDRESS);
const COLLECTION_ADDRESS = new PublicKey(import.meta.env.VITE_COLLECTION_MINT_ADDRESS);
const CONNECTION = new Connection(import.meta.env.VITE_SOLANA_RPC_URL);

export async function getWalletDetails(walletAddress: string) {
  try {
    const walletPublicKey = new PublicKey(walletAddress);
    
    // Get UNIV token balance using Token-2022 program
    const ata = await getAssociatedTokenAddress(
      UNIV_TOKEN_MINT,
      walletPublicKey,
      true,
      TOKEN_2022_PROGRAM_ID
    );
    
    let univBalance = 0;
    try {
      const tokenAccount = await getAccount(
        CONNECTION, 
        ata,
        'confirmed',
        TOKEN_2022_PROGRAM_ID
      );
      univBalance = Number(tokenAccount.amount) / Math.pow(10, 9);
    } catch (e) {
      console.log('No UNIV token account found:', e);
    }

    // Get NFTs using Umi
    const umi = createUmi(import.meta.env.VITE_SOLANA_RPC_URL);
    const allNFTs = await fetchAllDigitalAssetWithTokenByOwner(
      umi,
      publicKey(walletPublicKey)
    );

    const collectionNFTs = allNFTs.filter(nft => {
      const collection = nft.metadata.collection;

      return collection && collection.__option === 'Some' && 
             collection.value.verified && 
             collection.value.key === COLLECTION_ADDRESS.toString();
    });

    const planets = await Promise.all(collectionNFTs.map(async (nft) => {
      const planetDetails = await getPlanetDetails(nft.metadata.uri, nft.metadata.mint);
      planetDetails.position = collectionNFTs.indexOf(nft) + 1;
      return planetDetails;
    }));

    return {
      univBalance,
      nfts: planets
    };
  } catch (error) {
    console.error('Error in getWalletDetails:', error);
    return {
      univBalance: 0,
      nfts: []
    };
  }
}

interface PlanetMetadata {
  id: string;
  name: string;
  rewards: number;
  level: number;
  step: number;
  latest_action_time: number;
  systemName: string;
  systemId: string;
  investment: number;
  position: number;
}

const getRewardPercentage = (level: number): number => {
  if (level === 10) return 14;
  if (level >= 1 && level <= 9) return 3 + level; // Level 1: 4%, Level 2: 5%, ... Level 9: 12%
  return 0;
};

const getPlanetDetails = async (uri: string, mintId: string): Promise<PlanetMetadata> => {
  const response = await fetch(uri);
  const data = await response.json();

  const nftState = await getNftState(mintId);

  const level = nftState.level;
  const step = nftState.step;
  const latest_action_time = nftState.lastTime;
  const investment = nftState.stakingAmount || 0;
  const rewardPercentage = getRewardPercentage(level);
  return {
    id: mintId,
    name: data.name,
    rewards: Math.floor((investment * rewardPercentage / 3) / 100),
    level,
    step,
    latest_action_time,
    systemName: data.attributes.find((attr: any) => attr.trait_type === 'System_Name')?.value || '',
    systemId: data.attributes.find((attr: any) => attr.trait_type === 'System_ID')?.value || '',
    investment,
    position: 0
  };
};
