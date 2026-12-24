const SOLANA_RPC_URL = import.meta.env.VITE_SOLANA_RPC_URL || "";

export async function readWalletBalance(wallet) {
  if (!wallet?.address) return null;

  if (wallet.family === "evm") {
    const supportedEthChains = new Set(["0x2105", "0x14a34", "0x1", "0xaa36a7"]);
    if (!supportedEthChains.has(String(wallet.chainId).toLowerCase())) return null;
    const raw = await wallet.provider.request({ method: "eth_getBalance", params: [wallet.address, "latest"] });
    const wei = BigInt(raw);
    const whole = wei / 10n ** 18n;
    const fraction = (wei % 10n ** 18n).toString().padStart(18, "0").slice(0, 5);
    return { amount: `${whole}.${fraction}`, symbol: "ETH", source: "Connected wallet RPC" };
  }

  if (wallet.family === "solana" && SOLANA_RPC_URL) {
    const response = await fetch(SOLANA_RPC_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getBalance", params: [wallet.address] }),
    });
    if (!response.ok) throw new Error("Solana RPC balance request failed.");
    const payload = await response.json();
    if (payload.error || !Number.isFinite(payload.result?.value)) throw new Error("Solana RPC returned an invalid balance.");
    return { amount: (payload.result.value / 1_000_000_000).toFixed(5), symbol: "SOL", source: "Configured Solana RPC" };
  }

  return null;
}
