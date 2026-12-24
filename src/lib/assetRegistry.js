/**
 * Contract registry boundary for future on-chain crystalline assets.
 * Empty addresses are intentional: never infer or fabricate deployments.
 */
export const ASSET_REGISTRY = Object.freeze({
  solana: Object.freeze({ cluster: "mainnet-beta", collection: null, programId: null, standard: "Metaplex-compatible metadata (not configured)" }),
  base: Object.freeze({ chainId: 8453, collection: null, contractAddress: null, standard: "ERC-721 / ERC-1155 (not configured)" }),
});

export function isVerifiedAssetContract(entry) {
  return Boolean(entry && typeof entry.contractAddress === "string" && /^0x[a-fA-F0-9]{40}$/.test(entry.contractAddress));
}
