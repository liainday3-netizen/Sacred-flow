const EVM_NETWORKS = {
  "0x2105": { name: "Base", explorer: "https://basescan.org" },
  "0x14a34": { name: "Base Sepolia", explorer: "https://sepolia.basescan.org" },
  "0x1": { name: "Ethereum", explorer: "https://etherscan.io" },
  "0xaa36a7": { name: "Sepolia", explorer: "https://sepolia.etherscan.io" },
};
const shorten = (address) => address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "";

export async function connectEvm() {
  const provider = window.ethereum;
  if (!provider?.request) throw new Error("No EVM wallet detected. Install a compatible wallet such as MetaMask or Coinbase Wallet.");
  const accounts = await provider.request({ method: "eth_requestAccounts" });
  if (!Array.isArray(accounts) || !accounts[0]) throw new Error("The wallet did not return an account.");
  const chainId = await provider.request({ method: "eth_chainId" });
  const network = EVM_NETWORKS[String(chainId).toLowerCase()] || { name: `EVM chain ${chainId}`, explorer: null };
  return { family: "evm", address: accounts[0], shortAddress: shorten(accounts[0]), chainId, network: network.name, explorer: network.explorer, provider };
}

export async function connectSolana() {
  const provider = window.phantom?.solana || window.solana;
  if (!provider?.connect) throw new Error("No Solana wallet detected. Install Phantom or another compatible Solana wallet.");
  const result = await provider.connect();
  const address = result?.publicKey?.toString?.() || provider.publicKey?.toString?.();
  if (!address) throw new Error("The Solana wallet did not return a public key.");
  return { family: "solana", address, shortAddress: shorten(address), network: "Solana wallet", explorer: "https://solscan.io", provider };
}

export async function disconnectWallet(wallet) {
  if (wallet?.provider?.disconnect) await wallet.provider.disconnect();
}

export function watchWallet(wallet, onChange) {
  const provider = wallet?.provider;
  if (typeof provider?.on !== "function") return () => {};
  const cleanups = [];
  const subscribe = (event, handler) => {
    provider.on(event, handler);
    cleanups.push(() => {
      if (typeof provider.removeListener === "function") provider.removeListener(event, handler);
      else if (typeof provider.off === "function") provider.off(event, handler);
    });
  };
  if (wallet.family === "evm") {
    subscribe("accountsChanged", (accounts) => {
      onChange(Array.isArray(accounts) && accounts[0] ? { ...wallet, address: accounts[0], shortAddress: shorten(accounts[0]) } : null);
    });
    subscribe("chainChanged", (chainId) => {
      const network = EVM_NETWORKS[String(chainId).toLowerCase()] || { name: `EVM chain ${chainId}`, explorer: null };
      onChange({ ...wallet, chainId, network: network.name, explorer: network.explorer });
    });
  } else if (wallet.family === "solana") {
    subscribe("accountChanged", (publicKey) => {
      const address = publicKey?.toString?.() || "";
      onChange(address ? { ...wallet, address, shortAddress: shorten(address) } : null);
    });
    subscribe("accountsChanged", (accounts) => {
      onChange(Array.isArray(accounts) && accounts[0] ? { ...wallet, address: accounts[0], shortAddress: shorten(accounts[0]) } : null);
    });
  }
  return () => cleanups.forEach((cleanup) => cleanup());
}
