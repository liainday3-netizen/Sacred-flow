const SOLANA_RPC_URL = import.meta.env?.VITE_SOLANA_RPC_URL || "";
const EVM_BALANCE_CHAINS = new Set(["0x2105", "0x14a34", "0x1", "0xaa36a7"]);

export async function readWalletBalance(wallet, {
  solanaRpcUrl = SOLANA_RPC_URL,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (!wallet?.address) return null;

  if (wallet.family === "evm") {
    if (!EVM_BALANCE_CHAINS.has(String(wallet.chainId).toLowerCase())) return null;
    if (!wallet.provider?.request) throw new Error("The connected EVM wallet does not expose a JSON-RPC provider.");

    const raw = await wallet.provider.request({
      method: "eth_getBalance",
      params: [wallet.address, "latest"],
    });
    const wei = BigInt(raw);
    const whole = wei / 10n ** 18n;
    const fraction = (wei % 10n ** 18n).toString().padStart(18, "0").slice(0, 5);
    return { amount: `${whole}.${fraction}`, symbol: "ETH", source: "Connected wallet RPC" };
  }

  if (wallet.family === "solana" && solanaRpcUrl) {
    if (typeof fetchImpl !== "function") throw new Error("Fetch is unavailable; configure a supported runtime for Solana RPC.");

    const response = await fetchImpl(solanaRpcUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "getBalance",
        params: [wallet.address],
      }),
    });
    if (!response.ok) throw new Error("Solana RPC balance request failed.");

    const payload = await response.json();
    const lamports = payload.result?.value;
    if (payload.error || !Number.isSafeInteger(lamports) || lamports < 0) {
      throw new Error("Solana RPC returned an invalid balance.");
    }
    return {
      amount: (lamports / 1_000_000_000).toFixed(5),
      symbol: "SOL",
      source: "Configured Solana RPC",
    };
  }

  return null;
}
