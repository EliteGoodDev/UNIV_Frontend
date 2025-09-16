import {
  Connection,
  PublicKey,
  SystemProgram,
  ComputeBudgetProgram,
  Transaction,
} from "@solana/web3.js";
import { Program } from "@coral-xyz/anchor";
import {
  getAssociatedTokenAddressSync,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import { idl } from "../idl/universe.ts";

interface RewardResult {
  success: boolean;
  message: string;
  txId?: string;
}

export async function rewardTokens(
  nftMintAddress: string,
  wallet: any
): Promise<RewardResult> {
  try {
    const connection = new Connection(import.meta.env.VITE_SOLANA_RPC_URL, {
      commitment: "confirmed",
      confirmTransactionInitialTimeout: 60000,
    });

    const universeProgram = new Program(idl, { connection, wallet });

    const computeUnitPriceInstruction = ComputeBudgetProgram.setComputeUnitPrice({ microLamports: 10000 });

    // Get token mint
    const tokenMint = new PublicKey(import.meta.env.VITE_TOKEN_MINT_ADDRESS);
    console.log("Token mint:", tokenMint.toString());

    // Get NFT mint
    const nftMint = new PublicKey(nftMintAddress);
    console.log("NFT mint:", nftMint.toString());

    // Derive pool authority PDA
    const [poolAuthority] = PublicKey.findProgramAddressSync(
      [Buffer.from("pool_auth"), tokenMint.toBuffer()],
      universeProgram.programId
    );

    // Derive pool state PDA
    const [poolState] = PublicKey.findProgramAddressSync(
      [Buffer.from("pool_state"), tokenMint.toBuffer()],
      universeProgram.programId
    );

    // Derive NFT state PDA
    const [nftState] = PublicKey.findProgramAddressSync(
      [Buffer.from("nft_state"), nftMint.toBuffer()],
      universeProgram.programId
    );

    // Get user's token account
    const userTokenAccount = getAssociatedTokenAddressSync(
      tokenMint,
      wallet.publicKey,
      false,
      TOKEN_2022_PROGRAM_ID
    );

    // Get pool's token account
    const poolTokenAccount = getAssociatedTokenAddressSync(
      tokenMint,
      poolAuthority,
      true,
      TOKEN_2022_PROGRAM_ID
    );

    // Get user's NFT token account
    const nftTokenAccount = getAssociatedTokenAddressSync(
      nftMint,
      wallet.publicKey,
      false,
      TOKEN_PROGRAM_ID
    );

    const rewardTx = new Transaction();

    rewardTx.add(computeUnitPriceInstruction);

    const tx = await universeProgram.methods
      .rewardTokens()
      .accounts({
        payer: wallet.publicKey,
        tokenMint: tokenMint,
        poolAuthority: poolAuthority,
        poolState: poolState,
        poolTokenAccount: poolTokenAccount,
        userTokenAccount: userTokenAccount,
        nftState: nftState,
        nftMint: nftMint,
        nftTokenAccount: nftTokenAccount,
        token2022Program: TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .instruction();

    rewardTx.add(tx);
    rewardTx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
    rewardTx.feePayer = wallet.publicKey;

    const signedTx = await wallet.signTransaction(rewardTx);
    const txid = await connection.sendRawTransaction(signedTx.serialize());
    await connection.confirmTransaction(txid);

    return {
      success: true,
      message: "Tokens rewarded successfully",
      txId: txid
    };

  } catch (error: unknown) {
    console.error("Error rewarding tokens:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Failed to reward tokens"
    };
  }
}
