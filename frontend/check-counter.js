// Simple script to check counter value from any account
const { Connection, PublicKey } = require('@solana/web3.js');

const connection = new Connection('https://api.devnet.solana.com', 'confirmed');

async function checkCounter() {
  // Get all counter accounts from localStorage for debugging
  console.log('Checking localStorage for counter accounts...');
  
  // This would run in browser console:
  console.log(`
To check your counter account in browser console, run:

// Get your wallet address
const walletAddress = 'YOUR_WALLET_ADDRESS';

// Get saved counter data
const savedData = localStorage.getItem(\`counter_\${walletAddress}\`);
if (savedData) {
  const { publicKey } = JSON.parse(savedData);
  console.log('Counter account:', publicKey);
  
  // Check on Solscan
  console.log(\`https://solscan.io/account/\${publicKey}?cluster=devnet\`);
} else {
  console.log('No counter account found for this wallet');
}
  `);
}

checkCounter();