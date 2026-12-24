import test from "node:test";
import assert from "node:assert/strict";
import { ASSET_REGISTRY, isVerifiedAssetContract } from "../src/lib/assetRegistry.js";

test("asset registry does not invent deployed contracts", () => {
  assert.equal(ASSET_REGISTRY.solana.programId, null);
  assert.equal(ASSET_REGISTRY.base.contractAddress, null);
  assert.equal(isVerifiedAssetContract(ASSET_REGISTRY.base), false);
});

test("only a well-formed EVM address passes the contract address shape check", () => {
  assert.equal(isVerifiedAssetContract({ contractAddress: "0x0000000000000000000000000000000000000001" }), true);
  assert.equal(isVerifiedAssetContract({ contractAddress: "0x123" }), false);
  assert.equal(isVerifiedAssetContract({ contractAddress: "unverified" }), false);
});
