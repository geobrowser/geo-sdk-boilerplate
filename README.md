# Geo SDK Boilerplate

A TypeScript boilerplate for interacting with the Geo protocol using `@geoprotocol/geo-sdk`. Demonstrates the full flow of creating an entity on a decentralized knowledge graph, publishing them via IPFS, and submitting transactions onchain.

## Prerequisites

- Node.js v22.6+
- pnpm
- A Geo wallet with a personal space on testnet

## Setup

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create a `.env` file with your private key (exported from your Geo wallet):

   ```
   PRIVATE_KEY=0x...
   ```

   The `0x` prefix is required.

3. Make sure your wallet has a personal space on testnet. The script will throw an error if no personal space is found for your address.

## Usage

Edit `index.ts` to define the entities, types, or properties you want to create, then run:

```bash
pnpm script
```

The script will:

1. Set up a gas-sponsored smart account wallet from your private key
2. Verify your personal space exists on testnet
3. Create the operations defined in the script
4. Publish the edit to IPFS
5. Submit the transaction onchain and wait for confirmation
