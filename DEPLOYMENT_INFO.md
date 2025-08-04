# Solana Counter Program Deployment Info

## Program Details
- **Program ID**: `Gj6Lj16BNpMfDP1cjHRoSHWbTxnvWFnCwvuvB2oNhAGy`
- **Network**: Devnet
- **Deployment Date**: $(date)
- **Deployer Wallet**: `D51KuX8Dvy4TVUJwg7hXTCh1RpZMEw6ukLJjWMyQigff`

## Solscan Links

### Program Account
```
https://solscan.io/account/Gj6Lj16BNpMfDP1cjHRoSHWbTxnvWFnCwvuvB2oNhAGy?cluster=devnet
```

### Deployment Transaction
```
https://solscan.io/tx/2zW7T2Et9fodjaNKj6d8ispPWYvBTs8fvCnyYQRychkSbzcX69rB5zwB444S63eJuEvajqpQnaEmVaRqA3Hnethy?cluster=devnet
```

### Your Wallet
```
https://solscan.io/account/D51KuX8Dvy4TVUJwg7hXTCh1RpZMEw6ukLJjWMyQigff?cluster=devnet
```

## How to Monitor Transactions

1. **Program Activity**: Visit the program account link to see all transactions
2. **Your Transactions**: Visit your wallet link to see your specific interactions
3. **Counter Accounts**: When you create counters, new account addresses will be generated

## CLI Commands for Monitoring

```bash
# View program account
solana account Gj6Lj16BNpMfDP1cjHRoSHWbTxnvWFnCwvuvB2oNhAGy

# View your wallet
solana account D51KuX8Dvy4TVUJwg7hXTCh1RpZMEw6ukLJjWMyQigff

# Monitor program logs (run this while using the app)
solana logs Gj6Lj16BNpMfDP1cjHRoSHWbTxnvWFnCwvuvB2oNhAGy
```

## Next Steps

1. Start the frontend: `cd frontend && npm run dev`
2. Connect your Phantom wallet (set to Devnet)
3. Initialize a counter - this will create a new transaction
4. Check Solscan to see your transaction appear!

## Important Notes

- Make sure your Phantom wallet is set to **Devnet**
- All transactions will appear on Solscan Devnet, not mainnet
- Each counter you create will have its own unique account address
- You can track all program interactions through the program ID link above