import test from "node:test";
import assert from "node:assert/strict";
import { ASSET_REGISTRY, hasEvmAddressShape } from "../src/lib/assetRegistry.js";

test("asset registry does not invent deployed contracts", () => {
  assert.equal(ASSET_REGISTRY.solana.programId, null);
  assert.equal(ASSET_REGISTRY.base.contractAddress, null);
  assert.equal(hasEvmAddressShape(ASSET_REGISTRY.base), false);
});

test("only a well-formed EVM address passes the contract address shape check", () => {
  assert.equal(hasEvmAddressShape({ contractAddress: "0x0000000000000000000000000000000000000001" }), true);
  assert.equal(hasEvmAddressShape({ contractAddress: "0x123" }), false);
  assert.equal(hasEvmAddressShape({ contractAddress: "unverified" }), false);
});
