'use client';

import { useState, useEffect } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { 
  PublicKey, 
  Keypair, 
  Transaction,
  sendAndConfirmTransaction,
  LAMPORTS_PER_SOL
} from '@solana/web3.js';
import {
  PROGRAM_ID,
  CounterAccount,
  CounterAccountSchema,
  createInitializeInstruction,
  createIncrementInstruction,
  createDecrementInstruction,
  deserializeCounterAccount,
} from '../utils/program';
import WalletContextProvider from '../components/WalletContextProvider';

function CounterApp() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const [counter, setCounter] = useState<number>(0);
  const [counterAccount, setCounterAccount] = useState<Keypair | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Load existing counter account from localStorage
  useEffect(() => {
    if (publicKey) {
      const savedCounterData = localStorage.getItem(`counter_${publicKey.toBase58()}`);
      if (savedCounterData) {
        try {
          const { secretKey } = JSON.parse(savedCounterData);
          const restoredAccount = Keypair.fromSecretKey(new Uint8Array(secretKey));
          setCounterAccount(restoredAccount);
          setIsInitialized(true);
          // Fetch the current counter value
          fetchCounterValueForAccount(restoredAccount);
        } catch (error) {
          console.error('Error restoring counter account:', error);
          localStorage.removeItem(`counter_${publicKey.toBase58()}`);
        }
      }
    }
  }, [publicKey]);

  // Fetch counter value for a specific account
  const fetchCounterValueForAccount = async (account: Keypair) => {
    try {
      const accountInfo = await connection.getAccountInfo(account.publicKey);
      if (accountInfo) {
        console.log('Account data length:', accountInfo.data.length);
        console.log('Account data:', Array.from(accountInfo.data));
        const counterData = deserializeCounterAccount(Buffer.from(accountInfo.data));
        console.log('Deserialized counter data:', counterData);
        setCounter(counterData.count);
      } else {
        console.log('No account info found');
        setCounter(0);
      }
    } catch (error) {
      console.error('Error fetching counter value:', error);
      setCounter(0);
    }
  };

  // Initialize counter account
  const initializeCounter = async () => {
    if (!publicKey) {
      setStatus({ type: 'error', message: 'Please connect your wallet first' });
      return;
    }

    setLoading(true);
    setStatus({ type: 'info', message: 'Initializing counter...' });

    try {
      // Create a new keypair for the counter account
      const newCounterAccount = Keypair.generate();
      
      // Create initialize instruction
      const instruction = createInitializeInstruction(
        newCounterAccount.publicKey,
        publicKey,
        PROGRAM_ID
      );

      // Create transaction
      const transaction = new Transaction().add(instruction);
      
      // Send transaction
      const signature = await sendTransaction(transaction, connection, {
        signers: [newCounterAccount]
      });

      // Wait for confirmation
      await connection.confirmTransaction(signature, 'confirmed');

      // Save counter account to localStorage
      const counterData = {
        publicKey: newCounterAccount.publicKey.toBase58(),
        secretKey: Array.from(newCounterAccount.secretKey)
      };
      localStorage.setItem(`counter_${publicKey.toBase58()}`, JSON.stringify(counterData));

      setCounterAccount(newCounterAccount);
      setIsInitialized(true);
      setCounter(0);
      setStatus({ type: 'success', message: 'Counter initialized successfully!' });
    } catch (error) {
      console.error('Error initializing counter:', error);
      setStatus({ type: 'error', message: `Failed to initialize counter: ${error}` });
    } finally {
      setLoading(false);
    }
  };

  // Increment counter
  const incrementCounter = async () => {
    if (!publicKey || !counterAccount) {
      setStatus({ type: 'error', message: 'Please initialize counter first' });
      return;
    }

    setLoading(true);
    setStatus({ type: 'info', message: 'Incrementing counter...' });

    try {
      const instruction = createIncrementInstruction(
        counterAccount.publicKey,
        PROGRAM_ID
      );

      const transaction = new Transaction().add(instruction);
      const signature = await sendTransaction(transaction, connection);
      await connection.confirmTransaction(signature, 'confirmed');

      // Add a small delay and fetch updated counter value
      setTimeout(async () => {
        await fetchCounterValue();
      }, 1000);
      
      setStatus({ type: 'success', message: 'Counter incremented!' });
    } catch (error) {
      console.error('Error incrementing counter:', error);
      setStatus({ type: 'error', message: `Failed to increment: ${error}` });
    } finally {
      setLoading(false);
    }
  };

  // Decrement counter
  const decrementCounter = async () => {
    if (!publicKey || !counterAccount) {
      setStatus({ type: 'error', message: 'Please initialize counter first' });
      return;
    }

    setLoading(true);
    setStatus({ type: 'info', message: 'Decrementing counter...' });

    try {
      const instruction = createDecrementInstruction(
        counterAccount.publicKey,
        PROGRAM_ID
      );

      const transaction = new Transaction().add(instruction);
      const signature = await sendTransaction(transaction, connection);
      await connection.confirmTransaction(signature, 'confirmed');

      // Add a small delay and fetch updated counter value
      setTimeout(async () => {
        await fetchCounterValue();
      }, 1000);
      
      setStatus({ type: 'success', message: 'Counter decremented!' });
    } catch (error) {
      console.error('Error decrementing counter:', error);
      setStatus({ type: 'error', message: `Failed to decrement: ${error}` });
    } finally {
      setLoading(false);
    }
  };

  // Fetch counter value from blockchain
  const fetchCounterValue = async () => {
    if (!counterAccount) return;
    await fetchCounterValueForAccount(counterAccount);
  };

  // Clear status after 5 seconds
  useEffect(() => {
    if (status) {
      const timer = setTimeout(() => setStatus(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  return (
    <div className="container">
      <h1>Solana Counter DApp</h1>
      <p>Built with Native Solana Rust (No Anchor)</p>

      <div className="wallet-section">
        <WalletMultiButton />
        {publicKey && (
          <p>Connected: {publicKey.toBase58().slice(0, 8)}...{publicKey.toBase58().slice(-8)}</p>
        )}
      </div>

      {status && (
        <div className={`status ${status.type}`}>
          {status.message}
        </div>
      )}

      <div className="counter-display">
        {counter}
      </div>

      {counterAccount && (
        <div style={{ margin: '1rem 0', fontSize: '0.9rem', color: '#666' }}>
          <p>Counter Account: {counterAccount.publicKey.toBase58().slice(0, 8)}...{counterAccount.publicKey.toBase58().slice(-8)}</p>
          <a 
            href={`https://solscan.io/account/${counterAccount.publicKey.toBase58()}?cluster=devnet`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#9945ff', textDecoration: 'none' }}
          >
            View on Solscan ↗
          </a>
        </div>
      )}

      <div className="button-group">
        {!isInitialized ? (
          <button 
            className="btn btn-primary" 
            onClick={initializeCounter}
            disabled={!publicKey || loading}
          >
            {loading ? 'Initializing...' : 'Initialize Counter'}
          </button>
        ) : (
          <>
            <button 
              className="btn btn-secondary" 
              onClick={incrementCounter}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Increment (+1)'}
            </button>
            <button 
              className="btn btn-danger" 
              onClick={decrementCounter}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Decrement (-1)'}
            </button>
            <button 
              className="btn btn-primary" 
              onClick={fetchCounterValue}
              disabled={loading}
              style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
            >
              🔄 Refresh
            </button>
            <button 
              className="btn btn-danger" 
              onClick={() => {
                if (publicKey) {
                  localStorage.removeItem(`counter_${publicKey.toBase58()}`);
                  setCounterAccount(null);
                  setIsInitialized(false);
                  setCounter(0);
                  setStatus({ type: 'info', message: 'Counter reset. You can create a new one.' });
                }
              }}
              disabled={loading}
              style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
            >
              🗑️ Reset
            </button>
          </>
        )}
      </div>

      {!isInitialized && publicKey && (
        <div style={{ margin: '2rem 0', padding: '1rem', border: '1px solid #9945ff', borderRadius: '8px' }}>
          <h3>Quick Setup</h3>
          <p>Load a pre-created counter with value 5:</p>
          <button 
            className="btn btn-primary" 
            onClick={() => {
              try {
                const walletKey = `counter_${publicKey.toBase58()}`;
                const counterData = {
                  "publicKey": "BFebwBHizC49S889P8AzK696XBGVXbU9woDHyfrsBGEk",
                  "secretKey": [126,78,147,74,177,118,103,143,177,59,236,230,99,38,235,198,121,207,75,228,86,158,144,252,85,225,181,245,159,12,181,234,152,85,132,133,97,160,95,61,11,112,236,37,228,181,217,169,35,165,115,83,212,190,31,225,43,146,14,131,238,208,40,9]
                };
                localStorage.setItem(walletKey, JSON.stringify(counterData));
                setStatus({ type: 'success', message: 'Pre-created counter loaded! Refresh the page.' });
                setTimeout(() => window.location.reload(), 2000);
              } catch (error) {
                setStatus({ type: 'error', message: 'Failed to load counter. Try manual setup.' });
              }
            }}
            disabled={loading}
          >
            🚀 Load Pre-created Counter (Value: 5)
          </button>
        </div>
      )}

      <div style={{ marginTop: '2rem', fontSize: '0.9rem', color: '#666' }}>
        <p>⚠️ Make sure to:</p>
        <ul style={{ textAlign: 'left', maxWidth: '400px', margin: '1rem auto' }}>
          <li>Deploy the Solana program first</li>
          <li>Update PROGRAM_ID in utils/program.ts</li>
          <li>Connect to Devnet</li>
          <li>Have some SOL for transaction fees</li>
        </ul>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <WalletContextProvider>
      <CounterApp />
    </WalletContextProvider>
  );
}