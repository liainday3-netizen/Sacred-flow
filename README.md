# Sacred Flow — Geometry Universe

A standalone immersive experience built with React, Three.js and the Web Audio API. It is intentionally independent from Quantum Nexus while its experience and wallet boundaries are validated.

## Experience
- A real-time Three.js scene with gate-specific Platonic geometry, five orbiting Platonic forms, seven orbiting nodes, star field and Flower of Life geometry.
- Pointer parallax, responsive rendering and reduced-motion support.
- Seven ordered gates: Earth, Water, Fire, Air, Ether, Crystal and THE ONE (the final culmination).
- Three-layer generated ambient tones for each gate. Audio starts only after a user gesture and can be paused or volume-adjusted.
- Responsive layout, keyboard-accessible controls, reduced-motion CSS support and graceful browser capability checks.

## Blockchain capability
- Self-custody wallet connection for Solana-compatible wallets (Phantom and compatible injected providers).
- EVM wallet connection for injected EIP-1193 providers, with Base and Base Sepolia network identification.
- Account-change and chain-change listeners.
- Read-only native balance display for EVM wallets; optional Solana balance lookup through a configured RPC endpoint.
- Explorer links for connected account addresses.
- An explicit asset registry boundary for future Solana and Base crystalline collectibles.

This is a wallet identity and read-only chain interface, not a deployed token or NFT system. Contract and program addresses are intentionally empty. Before enabling on-chain assets, add verified deployment addresses, chain IDs, metadata standards, RPC configuration, threat modelling and independent contract review. Wallet connection alone does not establish ownership of an in-app asset.

## Local development
Requires Node.js 18+.

```bash
cp .env.example .env
npm install
npm run dev
```

Production checks:

```bash
npm run build
npm test
npm run preview
```

## Safety and scope
- Never place private keys, seed phrases, service-role keys or signing secrets in this app.
- No chain transactions occur in this version.
- Ambient frequencies are creative sound design, not medical or therapeutic treatment.
- Symbolic interpretations of geometry are presented as creative meaning, not scientific claims.
- The experience remains standalone until separately reviewed and integrated into Quantum Nexus.
