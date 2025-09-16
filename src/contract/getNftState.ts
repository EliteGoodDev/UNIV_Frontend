import { Connection, PublicKey } from '@solana/web3.js';
import { idl } from '../idl/universe';
import { Program } from '@coral-xyz/anchor';

export async function getNftState(nftMintAddress: string) {
  const connection = new Connection(import.meta.env.VITE_SOLANA_RPC_URL, {
    commitment: 'confirmed',
    confirmTransactionInitialTimeout: 60000,
  });

  const universeProgram = new Program(idl, { connection });

  const nftMint = new PublicKey(nftMintAddress);

  const [nftState] = PublicKey.findProgramAddressSync(
    [Buffer.from("nft_state"), nftMint.toBuffer()],
    universeProgram.programId
  );

  const nftStateAccount = await (universeProgram.account as any).nftState.fetch(nftState);

  if (!nftStateAccount) {
    return {
      success: false,
      message: "NFT state account not found"
    };
  }

  return {level: nftStateAccount.level, step: nftStateAccount.step, stakingAmount: nftStateAccount.stakingAmount/10**9, lastTime: nftStateAccount.lastTime.toNumber()};
}