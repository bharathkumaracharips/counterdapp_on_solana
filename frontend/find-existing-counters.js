// Run this in browser console to find your existing counter accounts
console.log('🔍 Finding existing counter accounts...');

// Check localStorage for saved counters
const keys = Object.keys(localStorage);
const counterKeys = keys.filter(key => key.startsWith('counter_'));

console.log('Found counter keys:', counterKeys);

counterKeys.forEach(key => {
  const data = JSON.parse(localStorage.getItem(key));
  console.log(`\n📊 Counter for ${key}:`);
  console.log('  Account:', data.publicKey);
  console.log('  Solscan:', `https://solscan.io/account/${data.publicKey}?cluster=devnet`);
});

// If you want to manually set a counter account, use this:
console.log(`
🔧 To manually set a counter account:

1. Find a working counter account from the CLI tests above
2. Run this in console:

const walletAddress = 'YOUR_WALLET_ADDRESS';
const counterAccountAddress = 'WORKING_COUNTER_ACCOUNT_ADDRESS';

// You'll need the secret key - this is just for demo
// In real app, you'd need to save the full keypair data
localStorage.setItem(\`counter_\${walletAddress}\`, JSON.stringify({
  publicKey: counterAccountAddress,
  secretKey: [/* secret key array */]
}));

Then refresh the page.
`);

// Show current wallet if available
if (window.solana && window.solana.publicKey) {
  console.log('Current wallet:', window.solana.publicKey.toString());
}