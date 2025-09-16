import {
  Connection,
  PublicKey,
  SystemProgram,
  SYSVAR_RENT_PUBKEY,
  ComputeBudgetProgram,
  Transaction,
} from "@solana/web3.js";
import { Program } from "@coral-xyz/anchor";
import { idl } from "../idl/universe.ts";
import FormData from "form-data";
import axios from "axios";

const METADATA_PROGRAM_ID = new PublicKey(
  "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s"
);

interface MetadataParams {
  name: string;
  symbol: string;
  description: string;
  image: string;
  sellerFeeBasisPoints: number;
  systemName: string;
  systemId: string;
  stakingAmount: string;
  creatorAddress: string;
}

function generateMetadata({
  name,
  symbol,
  description,
  image,
  sellerFeeBasisPoints,
  systemName,
  systemId,
  stakingAmount,
  creatorAddress,
}: MetadataParams) {
  const metadata = {
    name,
    symbol,
    description,
    image,
    seller_fee_basis_points: sellerFeeBasisPoints,
    attributes: [
      {
        trait_type: "System_Name",
        value: systemName,
      },
      {
        trait_type: "System_ID",
        value: systemId,
      },
      {
        trait_type: "Staking_Amount",
        value: stakingAmount,
      },
    ],
    properties: {
      files: [
        {
          uri: image,
          type: "image/png",
        },
      ],
      creators: [
        {
          address: creatorAddress,
          share: 100,
          verified: true,
        },
      ],
    },
  };

  return metadata;
}

function generateMetadataForPlanet(
  name: string,
  planetId: number,
  systemName: string,
  systemId: string,
  stakingAmount: string,
  creatorAddress: string
) {
  const descriptions = [
    "The foundation of the Universe collection. A balanced NFT offering 4% daily rewards, symbolizing stability and growth.",
    "A luminous satellite of opportunity. Holders receive 5% daily rewards, reflecting steady cosmic influence.",
    "Swift and elusive, Mercury grants 6% daily rewards to those quick enough to claim it. A true gem of speed and rarity.",
    "The radiant beauty of the system. Collect 7% daily rewards with this elegant NFT, embodying charm and magnetism.",
    "The planet of bold ambition. Earn 8% daily rewards and channel the fiery drive of cosmic warriors.",
    "The giant of abundance. Unlock 9% daily rewards, making this NFT a powerhouse of celestial wealth.",
    "A symbol of structure and vision. Receive 10% daily rewards from the NFT crowned by its legendary rings.",
    "Mysterious and rare, Uranus offers 11% daily rewards, which is perfect for those drawn to the unknown.",
    "The dreamer's choice. Neptune delivers 12% daily rewards with a deep cosmic energy that's both serene and powerful.",
    "The core of it all. Radiate with 14% daily rewards – the highest in the Universe. A masterpiece of light and legacy.",
  ];

  const description = descriptions[planetId - 1];

  const metadata = generateMetadata({
    name,
    symbol: "UNIV_NFT",
    description,
    image: `https://gateway.pinata.cloud/ipfs/${import.meta.env.VITE_IMAGES_IPFS_HASH}/${planetId}.png`,
    sellerFeeBasisPoints: 500,
    systemName,
    systemId,
    stakingAmount,
    creatorAddress,
  });

  return metadata;
}

// Function to upload to Pinata
async function uploadToPinata(metadata: any) {
  try {
    const jsonData = JSON.stringify(metadata);
    const formData = new FormData();
    formData.append("file", new Blob([jsonData], { type: "application/json" }), {
      filename: "metadata.json"
    });

    const response = await axios.post(
      "https://api.pinata.cloud/pinning/pinFileToIPFS",
      formData,
      {
        maxBodyLength: Infinity,
        headers: {
          "Content-Type": "multipart/form-data",
          pinata_api_key: import.meta.env.VITE_PINATA_API_KEY,
          pinata_secret_api_key: import.meta.env.VITE_PINATA_API_SECRET,
        },
      }
    );

    return response.data.IpfsHash;
  } catch (error: unknown) {
    console.error("Error uploading to Pinata:", error instanceof Error ? error.message : "Unknown error");
    throw error;
  }
}

interface CompoundResult {
  success: boolean;
  message: string;
  txId?: string;
}

export async function compoundNFT(
  nftName: string,
  systemName: string,
  nftMintAddress: string,
  wallet: any
): Promise<CompoundResult> {
  try {
    const connection = new Connection(import.meta.env.VITE_SOLANA_RPC_URL, {
      commitment: "confirmed",
      confirmTransactionInitialTimeout: 60000,
    });

    const universeProgram = new Program(idl, { connection, wallet });

    const computeUnitPriceInstruction = ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 10000 });

    // Get NFT mint address
    const nftMint = new PublicKey(nftMintAddress);
    // Derive PDA for NFT state account
    const [nftState] = PublicKey.findProgramAddressSync(
      [Buffer.from("nft_state"), nftMint.toBuffer()],
      universeProgram.programId
    );

    // First, check if the NFT state account exists
    const nftStateAccount = await (universeProgram.account as any).nftState.fetch(nftState);

    if (!nftStateAccount) {
      return {
        success: false,
        message: "NFT state account not found"
      };
    }

    const level = nftStateAccount.level;
    const step = nftStateAccount.step;
    const stakingAmount = nftStateAccount.stakingAmount / 10 ** 9;

    if (level === 10) {
      return {
        success: false,
        message: "NFT is already at max level"
      };
    }

    let increase_numerator = level + 3;
    let increase_amount = Math.floor((stakingAmount * increase_numerator) / 300);
    let newAmount = stakingAmount + increase_amount;

    let newStep = step + 1;
    let newLevel;
    if (level === 9) {
      if (newStep == 10) {
        newLevel = 10;
      }
    } else {
      if (newStep === level) {
        newLevel = level + 1;
      } else {
        newLevel = level;
      }
    }

    const newMetadata = generateMetadataForPlanet(
      nftName,
      newLevel,
      systemName,
      wallet.publicKey.toString(),
      newAmount.toString(),
      import.meta.env.VITE_CREATOR_ADDRESS
    );

    const ipfsHash = await uploadToPinata(newMetadata);
    const newUri = `https://ipfs.io/ipfs/${ipfsHash}`;

    // Derive PDA for NFT authority
    const [nftAuthority] = PublicKey.findProgramAddressSync(
      [Buffer.from("nft_auth")],
      universeProgram.programId
    );

    // Derive PDA for metadata account
    const [metadataAccount] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("metadata"),
        METADATA_PROGRAM_ID.toBuffer(),
        nftMint.toBuffer(),
      ],
      METADATA_PROGRAM_ID
    );

    // Get the NFT token account
    const tokenAccount = await connection.getTokenAccountsByOwner(
      wallet.publicKey,
      { mint: nftMint }
    );

    if (tokenAccount.value.length === 0) {
      return {
        success: false,
        message: "No token account found for this NFT"
      };
    }

    const nftTokenAccount = tokenAccount.value[0].pubkey;

    const compoundTx = new Transaction();

    compoundTx.add(computeUnitPriceInstruction);

    const tx = await universeProgram.methods
      .compoundNft(newUri)
      .accounts({
        payer: wallet.publicKey,
        nftState: nftState,
        nftMint: nftMint,
        nftTokenAccount: nftTokenAccount,
        metadata: metadataAccount,
        nftAuthority: nftAuthority,
        tokenMetadataProgram: METADATA_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: SYSVAR_RENT_PUBKEY,
      }).instruction();

    compoundTx.add(tx);
    compoundTx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
    compoundTx.feePayer = new PublicKey(wallet.publicKey.toString());
    const signedTx = await wallet.signTransaction(compoundTx);
    const txid = await connection.sendRawTransaction(signedTx.serialize());
    await connection.confirmTransaction(txid);
    return {
      success: true,
      message: "NFT compounded successfully",
      txId: txid
    };

  } catch (error: unknown) {
    console.error("Error compounding NFT:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to compound NFT"
    };
  }
}
