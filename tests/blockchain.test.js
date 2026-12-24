import test from "node:test";
import assert from "node:assert/strict";
import { ASSET_REGISTRY, hasEvmAddressShape } from "../src/lib/assetRegistry.js";
import { readWalletBalance } from "../src/lib/blockchain.js";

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

test("EVM balance is read-only and formats native ETH units", async () => {
  const calls = [];
  const wallet = {
    family: "evm",
    address: "0x0000000000000000000000000000000000000001",
    chainId: "0x2105",
    provider: { request: async (args) => { calls.push(args); return "0x112210f47de98115"; } },
  };
  const balance = await readWalletBalance(wallet);
  assert.equal(balance.symbol, "ETH");
  assert.equal(balance.source, "Connected wallet RPC");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, "eth_getBalance");
  assert.deepEqual(calls[0].params, [wallet.address, "latest"]);
  assert.match(balance.amount, /^1\./);
});

test("unsupported EVM networks do not make RPC requests", async () => {
  let called = false;
  const balance = await readWalletBalance({
    family: "evm",
    address: "0x0000000000000000000000000000000000000001",
    chainId: "0x89",
    provider: { request: async () => { called = true; return "0x0"; } },
  });
  assert.equal(balance, null);
  assert.equal(called, false);
});

test("Solana balance uses the configured RPC and converts lamports to SOL", async () => {
  let request;
  const balance = await readWalletBalance(
    { family: "solana", address: "So11111111111111111111111111111111111111112" },
    {
      solanaRpcUrl: "https://rpc.example.test",
      fetchImpl: async (url, options) => {
        request = { url, options };
        return { ok: true, json: async () => ({ result: { value: 2_500_000_000 } }) };
      },
    },
  );
  assert.equal(balance.amount, "2.50000");
  assert.equal(balance.symbol, "SOL");
  assert.equal(balance.source, "Configured Solana RPC");
  assert.equal(request.url, "https://rpc.example.test");
  assert.equal(JSON.parse(request.options.body).method, "getBalance");
});

test("Solana balance is unavailable without an explicitly configured RPC", async () => {
  const balance = await readWalletBalance(
    { family: "solana", address: "So11111111111111111111111111111111111111112" },
    { solanaRpcUrl: "" },
  );
  assert.equal(balance, null);
});

test("invalid Solana RPC responses fail closed", async () => {
  await assert.rejects(
    readWalletBalance(
      { family: "solana", address: "So11111111111111111111111111111111111111112" },
      {
        solanaRpcUrl: "https://rpc.example.test",
        fetchImpl: async () => ({ ok: true, json: async () => ({ result: { value: -1 } }) }),
      },
    ),
    /invalid balance/,
  );
});
