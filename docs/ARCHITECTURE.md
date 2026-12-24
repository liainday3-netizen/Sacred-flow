# Architecture

## Runtime layers

- **Experience shell** — React handles the gate navigation, controls and responsive layout.
- **Visual engine** — Three.js owns the canvas, geometry, lighting, particles and animation lifecycle. It exposes only an accent update and dispose method to React.
- **Sound engine** — Web Audio creates a quiet three-voice ambient tone after explicit user activation. No sound file or autoplay is required.
- **Wallet adapters** — injected Solana and EIP-1193 providers are wrapped behind connect/disconnect/watch functions.
- **Read-only chain layer** — native balances are queried from the connected EVM provider or an explicitly configured Solana RPC.
- **Asset registry** — chain and contract metadata is isolated from the experience. Empty addresses are deliberate until reviewed deployments exist.

## Integration boundary

Sacred Flow is standalone. It does not import Quantum Nexus code, share a database, call trading APIs or access treasury credentials. Future Nexus integration should consume a versioned identity/asset interface, not embed this app into trading execution.

## Security invariants

1. Never request or store seed phrases, private keys or raw signing secrets.
2. Wallet connect and balance reads are read-only.
3. No signing, approvals, transfers, minting, staking or contract writes are implemented.
4. Asset ownership must be verified against a configured chain and reviewed contract/program; a connected wallet alone is not proof of ownership.
5. Contract addresses must be supplied from independently verified deployment evidence, never guessed.
