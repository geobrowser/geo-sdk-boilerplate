import {
  getSmartAccountWalletClient,
  Graph,
  personalSpace,
  TESTNET_RPC_URL,
} from "@geoprotocol/geo-sdk";
import { SpaceRegistryAbi } from "@geoprotocol/geo-sdk/abis";
import { TESTNET } from "@geoprotocol/geo-sdk/contracts";
import dotenv from "dotenv";
import { createPublicClient, type Hex, http } from "viem";

// Load environment variables from .env file
dotenv.config();

// Get environment variables
const addressPrivateKey = process.env.PRIVATE_KEY as `0x${string}`;

/**
 * Converts a bytes16 hex space ID to a UUID string (without dashes).
 */
function hexToUuid(hex: Hex): string {
  // Remove 0x prefix and trailing zeros (bytes16 is 32 hex chars)
  return hex.slice(2, 34).toLowerCase();
}

if (!addressPrivateKey) {
  throw new Error("PRIVATE_KEY environment variable is required");
}

// Get wallet client for testnet
const walletClient = await getSmartAccountWalletClient({
  privateKey: addressPrivateKey,
});

const account = walletClient.account;
if (!account) {
  throw new Error("Wallet client account is undefined");
}

// Create a public client for reading contract state
const publicClient = createPublicClient({
  transport: http(TESTNET_RPC_URL),
});

// Check if a personal space already exists for this address
const hasSpace = await personalSpace.hasSpace({ address: account.address });

if (!hasSpace) {
  throw new Error("No personal space found for address " + account.address);
}

// Get the space ID
const spaceIdHex = (await publicClient.readContract({
  address: TESTNET.SPACE_REGISTRY_ADDRESS,
  abi: SpaceRegistryAbi,
  functionName: "addressToSpaceId",
  args: [account.address],
})) as Hex;

console.log("spaceIdHex", spaceIdHex);

const spaceId = hexToUuid(spaceIdHex);
console.log("spaceId (UUID)", spaceId);

// Create an entity with some data
const { ops, id: entityId } = Graph.createEntity({
  name: "Test Entity",
  description: "Created via full-flow test",
});

console.log("entityId", entityId);

const allOps = [...ops];

// Publish the edit to IPFS and get calldata for on-chain submission
const { cid, editId, to, calldata } = await personalSpace.publishEdit({
  name: "Test Edit",
  spaceId,
  ops: allOps,
  author: account.address,
  network: "TESTNET",
});

console.log("cid", cid);
console.log("editId", editId);

const publishTxHash = await walletClient.sendTransaction({
  account: walletClient.account,
  chain: walletClient.chain ?? null,
  to,
  data: calldata,
});

console.log("publishTxHash", publishTxHash);

const publishReceipt = await publicClient.waitForTransactionReceipt({
  hash: publishTxHash,
});
console.log("publishReceipt status", publishReceipt.status);

if (publishReceipt.status === "reverted") {
  throw new Error(`Publish transaction reverted: ${publishTxHash}`);
}

console.log("Successfully published edit to space", spaceId);
