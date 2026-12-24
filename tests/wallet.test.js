import test from "node:test";
import assert from "node:assert/strict";
import { watchWallet } from "../src/lib/wallet.js";

function mockProvider(useOff = false) {
  const listeners = new Map();
  const provider = {
    listeners,
    on(event, handler) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(handler);
    },
    emit(event, value) {
      for (const handler of listeners.get(event) || []) handler(value);
    },
  };
  const remove = (event, handler) => listeners.get(event)?.delete(handler);
  if (useOff) provider.off = remove;
  else provider.removeListener = remove;
  return provider;
}

test("Phantom accountChanged updates the active Solana identity", () => {
  const provider = mockProvider();
  const wallet = { family: "solana", address: "old-address", provider };
  let next;
  const cleanup = watchWallet(wallet, (value) => { next = value; });
  provider.emit("accountChanged", { toString: () => "new-sol-address" });
  assert.equal(next.address, "new-sol-address");
  assert.equal(next.shortAddress, "new-so…dress");
  cleanup();
  assert.equal(provider.listeners.get("accountChanged").size, 0);
});

test("Phantom accountChanged with null clears the connected identity", () => {
  const provider = mockProvider();
  let next = { family: "solana", address: "old-address", provider };
  watchWallet(next, (value) => { next = value; });
  provider.emit("accountChanged", null);
  assert.equal(next, null);
});

test("EVM accountsChanged updates the active account and clears on disconnect", () => {
  const provider = mockProvider();
  const wallet = { family: "evm", address: "old-address", chainId: "0x2105", provider };
  let next = wallet;
  watchWallet(wallet, (value) => { next = value; });
  provider.emit("accountsChanged", ["0x0000000000000000000000000000000000000002"]);
  assert.equal(next.address, "0x0000000000000000000000000000000000000002");
  provider.emit("accountsChanged", []);
  assert.equal(next, null);
});

test("EVM chainChanged refreshes network metadata", () => {
  const provider = mockProvider();
  const wallet = { family: "evm", address: "0x0000000000000000000000000000000000000001", chainId: "0x1", provider };
  let next;
  watchWallet(wallet, (value) => { next = value; });
  provider.emit("chainChanged", "0x2105");
  assert.equal(next.chainId, "0x2105");
  assert.equal(next.network, "Base");
  assert.equal(next.explorer, "https://basescan.org");
});

test("wallet listeners can be cleaned up with providers exposing off", () => {
  const provider = mockProvider(true);
  const cleanup = watchWallet({ family: "solana", address: "old", provider }, () => {});
  cleanup();
  assert.equal(provider.listeners.get("accountChanged").size, 0);
});
