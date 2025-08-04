import { PublicKey, SystemProgram, Transaction, TransactionInstruction } from '@solana/web3.js';
import { serialize, deserialize } from 'borsh';

// Deployed program ID on devnet
export const PROGRAM_ID = new PublicKey('Gj6Lj16BNpMfDP1cjHRoSHWbTxnvWFnCwvuvB2oNhAGy');

// Counter account data structure
export class CounterAccount {
  count: number = 0;

  constructor(fields: { count: number } | undefined = undefined) {
    if (fields) {
      this.count = fields.count;
    }
  }
}

// Borsh schema for CounterAccount
export const CounterAccountSchema = new Map([
  [CounterAccount, { kind: 'struct', fields: [['count', 'u64']] }],
]);

// Instruction enum
export enum CounterInstruction {
  Initialize = 0,
  Increment = 1,
  Decrement = 2,
}

// Create initialize instruction
export function createInitializeInstruction(
  counterAccount: PublicKey,
  user: PublicKey,
  programId: PublicKey
): TransactionInstruction {
  const data = Buffer.from([CounterInstruction.Initialize]);

  return new TransactionInstruction({
    keys: [
      { pubkey: counterAccount, isSigner: true, isWritable: true },
      { pubkey: user, isSigner: true, isWritable: true },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    ],
    programId,
    data,
  });
}

// Create increment instruction
export function createIncrementInstruction(
  counterAccount: PublicKey,
  programId: PublicKey
): TransactionInstruction {
  const data = Buffer.from([CounterInstruction.Increment]);

  return new TransactionInstruction({
    keys: [
      { pubkey: counterAccount, isSigner: false, isWritable: true },
    ],
    programId,
    data,
  });
}

// Create decrement instruction
export function createDecrementInstruction(
  counterAccount: PublicKey,
  programId: PublicKey
): TransactionInstruction {
  const data = Buffer.from([CounterInstruction.Decrement]);

  return new TransactionInstruction({
    keys: [
      { pubkey: counterAccount, isSigner: false, isWritable: true },
    ],
    programId,
    data,
  });
}

// Deserialize counter account data
export function deserializeCounterAccount(data: Buffer): CounterAccount {
  try {
    // Read the first 8 bytes as a little-endian u64
    const count = data.readBigUInt64LE(0);
    return new CounterAccount({ count: Number(count) });
  } catch (error) {
    console.error('Error deserializing counter account:', error);
    return new CounterAccount({ count: 0 });
  }
}