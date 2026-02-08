# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A TypeScript boilerplate for interacting with the Geo protocol using `@geoprotocol/geo-sdk`. Demonstrates creating entities, types, and properties on a decentralized knowledge graph, publishing them via IPFS, and submitting transactions onchain.

## Commands

- **Run the script:** `pnpm script` (executes `index.ts` via `node --experimental-strip-types`)
- **Install dependencies:** `pnpm install`

No build step, test suite, or linter is configured. The project uses Node's native TypeScript execution.

## Key Details

- **Package manager:** pnpm (v10.29.1)
- **Module system:** ES modules (`"type": "module"`)
- **Environment:** Requires `.env` file with `PRIVATE_KEY=0x...` (exported from Geo wallet). The `0x` prefix is required — without it the SDK throws "invalid private key, expected hex or 32 bytes".
- **Network:** TESTNET only currently

## Architecture

The project is a single-file script (`index.ts`) that follows this flow:

1. **Wallet setup** — loads private key, creates smart account wallet client (gas-sponsored)
2. **Space lookup** — uses `personalSpace.hasSpace()` to verify the user has a personal space, then reads the SpaceRegistry contract to get the space ID
3. **Data creation** — uses `Graph.createEntity/createType/createProperty` to build ops (operations)
4. **Publishing** — `personalSpace.publishEdit()` encodes ops into an Edit, uploads to IPFS, returns calldata
5. **Transaction** — submits calldata onchain via `walletClient.sendTransaction()`, waits for receipt

### Key SDK Imports

```typescript
import { getSmartAccountWalletClient, Graph, personalSpace, TESTNET_RPC_URL } from "@geoprotocol/geo-sdk";
import { SpaceRegistryAbi } from "@geoprotocol/geo-sdk/abis";
import { TESTNET } from "@geoprotocol/geo-sdk/contracts";
import { SystemIds } from "@geoprotocol/grc-20";  // for NAME_PROPERTY, DESCRIPTION_PROPERTY etc.
```

### Useful SDK Utilities

- `personalSpace.hasSpace({ address })` — checks if an address has a personal space (returns `Promise<boolean>`)
- `TESTNET_RPC_URL` — the testnet RPC endpoint, use for creating a viem `publicClient`
- `EMPTY_SPACE_ID` (from `@geoprotocol/geo-sdk/contracts`) — the zero bytes16 space ID constant

### ID Format Conversion

Space IDs are bytes16 hex onchain but UUID strings (no dashes) in the SDK API. Convert with: `hex.slice(2, 34).toLowerCase()`.

### Operation Pattern

Every `Graph.create*` call returns `{ id, ops }`. Accumulate all ops into a single array and publish them together in one Edit via `personalSpace.publishEdit()`.
