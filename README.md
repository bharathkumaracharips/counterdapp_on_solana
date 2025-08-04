# Solana Native Rust Counter DApp

A simple counter application built with native Solana Rust (no Anchor) and Next.js frontend using @solana/web3.js.

## Project Structure

```
├── program/           # Native Solana Rust program
│   ├── src/lib.rs    # Main program logic
│   ├── Cargo.toml    # Rust dependencies
│   └── build.sh      # Build script
├── frontend/          # Next.js web application
│   ├── src/
│   │   ├── app/      # Next.js app router
│   │   ├── components/ # React components
│   │   └── utils/    # Utility functions
│   └── package.json
└── README.md
```

## Prerequisites

1. **Rust & Cargo**: Install from [rustup.rs](https://rustup.rs/)
2. **Solana CLI**: Install from [Solana docs](https://docs.solana.com/cli/install-solana-cli-tools)
3. **Node.js**: Version 18+ recommended
4. **Phantom Wallet**: Browser extension for testing

## Setup Instructions

### 1. Configure Solana CLI

```bash
# Set to devnet for development
solana config set --url devnet

# Create a new keypair (or use existing)
solana-keygen new

# Get some devnet SOL for testing
solana airdrop 2
```

### 2. Build and Deploy the Solana Program

```bash
# Navigate to program directory
cd program

# Build the program
./build.sh

# Deploy to devnet
solana program deploy ../target/deploy/counter_program.so
```

**Important**: Copy the Program ID from the deployment output!

### 3. Update Frontend Configuration

Edit `frontend/src/utils/program.ts` and replace the placeholder Program ID:

```typescript
// Replace with your actual deployed program ID
export const PROGRAM_ID = new PublicKey('YOUR_PROGRAM_ID_HERE');
```

### 4. Install and Run Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:3000` to use the DApp.

## How It Works

### Solana Program (Native Rust)

The program implements three instructions:

1. **Initialize**: Creates a new counter account with initial value 0
2. **Increment**: Increases counter value by 1
3. **Decrement**: Decreases counter value by 1 (prevents underflow)

Key features:
- Uses Borsh for serialization
- Implements proper account validation
- Handles arithmetic overflow/underflow
- Native Solana program (no Anchor framework)

### Frontend (Next.js + Web3.js)

- **Wallet Integration**: Phantom and Solflare wallet support
- **Real-time Updates**: Fetches counter value after each transaction
- **Error Handling**: User-friendly error messages
- **Transaction Status**: Shows loading states and confirmations

## Usage

1. **Connect Wallet**: Click "Select Wallet" and connect Phantom
2. **Initialize Counter**: Click "Initialize Counter" (one-time setup)
3. **Interact**: Use Increment/Decrement buttons to modify counter
4. **View Updates**: Counter value updates automatically after transactions

## Development Notes

### Program Account Structure

```rust
#[derive(BorshSerialize, BorshDeserialize, Debug)]
pub struct CounterAccount {
    pub count: u64,
}
```

### Transaction Flow

1. User clicks button → Frontend creates instruction
2. Instruction sent to Solana program → Program processes logic
3. Account state updated → Frontend fetches new value
4. UI updates with new counter value

## Troubleshooting

### Common Issues

1. **"Program ID not found"**: Make sure you've deployed the program and updated the Program ID in the frontend

2. **"Insufficient funds"**: Get more devnet SOL with `solana airdrop 2`

3. **"Transaction failed"**: Check browser console for detailed error messages

4. **Wallet not connecting**: Ensure Phantom wallet is installed and set to Devnet

### Useful Commands

```bash
# Check Solana config
solana config get

# Check wallet balance
solana balance

# View program logs
solana logs YOUR_PROGRAM_ID

# Get program account info
solana account YOUR_PROGRAM_ID
```

## Next Steps

- Add counter reset functionality
- Implement multiple counters per user
- Add transaction history
- Deploy to mainnet-beta
- Add more wallet adapters

## Resources

- [Solana Program Library](https://spl.solana.com/)
- [Solana Web3.js Documentation](https://solana-labs.github.io/solana-web3.js/)
- [Solana Cookbook](https://solanacookbook.com/)
- [Wallet Adapter Documentation](https://github.com/solana-labs/wallet-adapter)