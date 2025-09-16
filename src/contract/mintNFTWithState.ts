import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  SYSVAR_RENT_PUBKEY,
  Transaction,
  ComputeBudgetProgram
} from "@solana/web3.js";
import { Program, Wallet, BN } from "@coral-xyz/anchor";
import {
  TOKEN_PROGRAM_ID,
  createInitializeMintInstruction,
  createAssociatedTokenAccountInstruction,
  getAssociatedTokenAddress,
  MINT_SIZE,
} from "@solana/spl-token";
import { TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import { idl } from "../idl/universe.ts";
import axios from "axios";
import FormData from "form-data";
import { fetchAllDigitalAssetWithTokenByOwner } from "@metaplex-foundation/mpl-token-metadata";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { publicKey } from "@metaplex-foundation/umi";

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
  creatorAddress
}: MetadataParams) {
  const metadata = {
    name:name,
    symbol:symbol,
    description:description,
    image:image,
    external_url:"https://universe-solana.com/",
    collection: {
      verified: true,
      key:import.meta.env.VITE_COLLECTION_MINT_ADDRESS
    },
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
      category:"image",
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

  const primaryGateway = 'https://gateway.pinata.cloud/ipfs/';
    
  const imageUri = `${primaryGateway}${import.meta.env.VITE_IMAGES_IPFS_HASH}/${planetId}.png`;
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
    image: imageUri,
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
  } catch (error: any) {
    console.error("Error uploading to Pinata:", error.message);
    throw error;
  }
}

async function mintNFTWithState(nftName: string, systemName: string, stakingAmount: number, payerPublicKey: string, CreatorPublicKey: string, wallet: Wallet) {

  const computeUnitPriceInstruction = ComputeBudgetProgram.setComputeUnitPrice({microLamports: 10000});
  
  console.log("Received payerPublicKey:", payerPublicKey);
  
  // Validate staking amount
  if (stakingAmount < 1000) {
    throw new Error("Staking amount must be at least 1000 UNIV");
  }

  const connection = new Connection(import.meta.env.VITE_SOLANA_RPC_URL, {
    commitment: "confirmed",
    confirmTransactionInitialTimeout: 60000,
  });

  const universeProgram = new Program(idl, {connection, wallet });

  try {
    
    // Generate a new keypair for the NFT mint
    const mintKeypair = Keypair.generate();
    const [nftAuthority] = PublicKey.findProgramAddressSync(
      [Buffer.from("nft_auth")],
      universeProgram.programId
    );

    // Get UNIV token accounts (Token-2022)
    const univMint = new PublicKey(import.meta.env.VITE_TOKEN_MINT_ADDRESS);


    const [poolState] = PublicKey.findProgramAddressSync(
      [Buffer.from("pool_state"), univMint.toBuffer()],
      universeProgram.programId
    );


    const [poolAuthority] = PublicKey.findProgramAddressSync(
      [Buffer.from("pool_auth"), univMint.toBuffer()],
      universeProgram.programId
    );

    const collectionMint = new PublicKey(import.meta.env.VITE_COLLECTION_MINT_ADDRESS);

    const [collectionAuthority] = PublicKey.findProgramAddressSync(
      [Buffer.from("auth")],
      universeProgram.programId
    );


    const [collectionMetadata] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("metadata"),
        METADATA_PROGRAM_ID.toBuffer(),
        collectionMint.toBuffer(),
      ],
      METADATA_PROGRAM_ID
    );

    const [collectionMasterEdition] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("metadata"),
        METADATA_PROGRAM_ID.toBuffer(),
        collectionMint.toBuffer(),
        Buffer.from("edition"),
      ],
      METADATA_PROGRAM_ID
    );
    const tokenAccount = await getAssociatedTokenAddress(
      mintKeypair.publicKey,
      new PublicKey(payerPublicKey),
      false
    );

    const [metadataAccount] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("metadata"),
        METADATA_PROGRAM_ID.toBuffer(),
        mintKeypair.publicKey.toBuffer(),
      ],
      METADATA_PROGRAM_ID
    );

    const [masterEditionAccount] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("metadata"),
        METADATA_PROGRAM_ID.toBuffer(),
        mintKeypair.publicKey.toBuffer(),
        Buffer.from("edition"),
      ],
      METADATA_PROGRAM_ID
    );

    const [nftState] = PublicKey.findProgramAddressSync(
      [Buffer.from("nft_state"), mintKeypair.publicKey.toBuffer()],
      universeProgram.programId
    );
    // Get UNIV token accounts
    const userUnivTokenAccount = await getAssociatedTokenAddress(
      univMint,
      new PublicKey(payerPublicKey),
      false,
      TOKEN_2022_PROGRAM_ID
    );


    const poolTokenAccount = await getAssociatedTokenAddress(
      univMint,
      poolAuthority,
      true,
      TOKEN_2022_PROGRAM_ID
    );

    console.log("Pool Token Account:", poolTokenAccount.toString());

    // Initialize mint account
    const lamports = await connection.getMinimumBalanceForRentExemption(MINT_SIZE);

    const mintTx = new Transaction().add(
      computeUnitPriceInstruction,
      SystemProgram.createAccount({
        fromPubkey: new PublicKey(payerPublicKey),
        newAccountPubkey: mintKeypair.publicKey,
        space: MINT_SIZE,
        programId: TOKEN_PROGRAM_ID,
        lamports,
      }),
      createInitializeMintInstruction(
        mintKeypair.publicKey,
        0,
        nftAuthority,
        nftAuthority
      ),
      createAssociatedTokenAccountInstruction(
        new PublicKey(payerPublicKey),
        tokenAccount,
        new PublicKey(payerPublicKey),
        mintKeypair.publicKey
      )
    );

    mintTx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
    mintTx.feePayer = new PublicKey(payerPublicKey);
    mintTx.partialSign(mintKeypair);
    const signedTx1 = await wallet.signTransaction(mintTx);
    const txid1 = await connection.sendRawTransaction(signedTx1.serialize());
    await connection.confirmTransaction(txid1);

    const metadata = generateMetadataForPlanet(
      nftName,
      1,
      systemName,
      payerPublicKey,
      stakingAmount.toString(),
      CreatorPublicKey
    );
    const ipfsHash = await uploadToPinata(metadata);
    console.log("json uri", `https://ipfs.io/ipfs/${ipfsHash}`);
    const payer_pubkey = new PublicKey(payerPublicKey);
    const creator_pubkey = new PublicKey(CreatorPublicKey);
    const mintTx2 = new Transaction();
    const mintIx = await universeProgram.methods
      .mintNft(
        nftName,
        "UNIV_NFT",
        `https://ipfs.io/ipfs/${ipfsHash}`,
        creator_pubkey,
        new BN(stakingAmount.toString())
      )
      .accounts({
        mint: mintKeypair.publicKey,
        tokenAccount: tokenAccount,
        nftAuthority: nftAuthority,
        collectionMint: collectionMint,
        metadata: metadataAccount,
        masterEdition: masterEditionAccount,
        payer: payer_pubkey,
        poolState: poolState,
        poolAuthority: poolAuthority,
        poolTokenAccount: poolTokenAccount,
        univMint: univMint,
        userUnivTokenAccount: userUnivTokenAccount,
        tokenProgram: TOKEN_PROGRAM_ID,
        token2022Program: TOKEN_2022_PROGRAM_ID,
        tokenMetadataProgram: METADATA_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: SYSVAR_RENT_PUBKEY,
        nftState: nftState,
        creator: creator_pubkey,
        collectionAuthority: collectionAuthority,
        collectionMetadata: collectionMetadata,
        collectionMasterEdition: collectionMasterEdition,
      }).instruction();

    mintTx2.add(computeUnitPriceInstruction, mintIx);

    mintTx2.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
    mintTx2.feePayer = new PublicKey(payerPublicKey);

    // Serialize the transaction
    const serializedTx = mintTx2.serialize({
      requireAllSignatures: false,
      verifySignatures: false,
    });

    // Send to backend for creator signature
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/nftcreatorsign/sign`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        data: serializedTx.toString('base64'),
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to get creator signature');
    }

    const { signedTransaction } = await response.json();
    
    // Deserialize the signed transaction
    const signedTx = Transaction.from(Buffer.from(signedTransaction, 'base64'));
    
    const signedTx2 = await wallet.signTransaction(signedTx);
    // Send the transaction
    const txid2 = await connection.sendRawTransaction(signedTx2.serialize());
    await connection.confirmTransaction(txid2);

    // Log all relevant addresses
    console.log({
      nftMint: mintKeypair.publicKey.toString(),
      tokenAccount: tokenAccount.toString(),
      metadata: metadataAccount.toString(),
      masterEdition: masterEditionAccount.toString(),
      nftState: nftState.toString(),
      univUserTokenAccount: userUnivTokenAccount.toString(),
      univPoolTokenAccount: poolTokenAccount.toString(),
      collectionMint: collectionMint.toString(),
      collectionMetadata: collectionMetadata.toString(),
      collectionMasterEdition: collectionMasterEdition.toString(),
    });

    return {
      success: true,
      message: "NFT minted successfully",
      txId: txid2.toString()
    };
  } catch (error: any) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to mint NFT"
    };
  }
}

// Add this function after your existing imports
async function getPayerNFTCollectionAmount(payerPublicKey:string) {
  let collectionAmount = 0;

  try {
    // Create a UMI instance
    const umi = createUmi(import.meta.env.VITE_SOLANA_RPC_URL);
    console.log("Fetching NFTs...");
    const allNFTs = await fetchAllDigitalAssetWithTokenByOwner(
      umi,
      publicKey(new PublicKey(payerPublicKey))
    );

    allNFTs.forEach((nft) => {
      const collection = nft.metadata.collection;

      if (
        collection && collection.__option === 'Some' && collection.value.key === import.meta.env.VITE_COLLECTION_MINT_ADDRESS
      ) {
        collectionAmount++;
      }
    });

    console.log(`Total NFTs in collection: ${collectionAmount}`);
    return collectionAmount;
  } catch (error) {
    console.error("Error:", error);
  }
}

interface MintResult {
  success: boolean;
  message: string;
  txId?: string;  // Optional transaction ID for successful mints
}

export async function mintAndCheckCollection(
  nftName: string,
  systemName: string,
  stakingAmount: number,
  payerPublicKey: string,
  useWallet: any
): Promise<MintResult> {
  try {
    console.log("payerPublicKey", payerPublicKey);
    
    if (!payerPublicKey) {
      return {
        success: false,
        message: "Wallet not connected"
      };
    }

    const collectionAmount = await getPayerNFTCollectionAmount(payerPublicKey);
    
    if (!collectionAmount && collectionAmount !== 0) {
      return {
        success: false,
        message: "Failed to fetch NFT collection amount"
      };
    }

    if (collectionAmount >= 10) {
      return {
        success: false,
        message: "You have reached the limit of 10 NFTs"
      };
    }

    if (stakingAmount < 1000) {
      return {
        success: false,
        message: "Staking amount must be at least 1000 UNIV"
      };
    }

    const result = await mintNFTWithState(
      nftName, 
      systemName, 
      stakingAmount, 
      payerPublicKey, 
      `${import.meta.env.VITE_CREATOR_ADDRESS}`, 
      useWallet
    );

    return {
      success: result.success,
      message: result.message,
      txId: result.txId || ''
    };

  } catch (error: any) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to mint NFT"
    };
  }
}