# Verification plan

## Automated checks

Run `npm test` and `npm run build`.

The current automated suite covers:
- Seven-gate order, count and symbolic frequency metadata.
- Empty asset registry until deployment addresses are explicitly configured.
- EVM address shape validation.
- Read-only EVM native balance retrieval and unit formatting.
- Read-only Solana balance retrieval, lamport conversion, missing RPC and invalid RPC responses.
- Phantom `accountChanged` updates and disconnect events.
- EVM `accountsChanged` and `chainChanged` events.
- Wallet event-listener cleanup through either `removeListener` or `off`.

The latest preview build passed all 14 tests and the production build.

## Browser smoke checks

1. Open the app on a current desktop browser and a 360px-wide mobile viewport.
2. Confirm the WebGL scene renders; resize and rotate the device.
3. Select all seven gates; confirm accent and selected gate details update.
4. Activate and pause ambient sound; change gate while playing; adjust volume.
5. Confirm sound does not start before an explicit click.
6. Connect a Solana wallet and an EVM wallet separately; verify address and network display.
7. Change Solana account and EVM account/chain; verify the UI updates.
8. Confirm native balance is labelled unavailable if the required RPC is not configured.
9. Confirm no transaction, signature or approval prompt is ever opened.
10. Disconnect and verify the address and balance clear.

## Release blockers

- CI build and unit tests must pass on the target branch.
- Desktop and mobile browser smoke checks must pass, including WebGL, gate selection and audio.
- Wallet adapters must be tested against actual wallet versions on a real device.
- Solana balance RPC cluster must be configured and confirmed to match the intended network.
- No contract or program can be enabled without deployment verification and security review.

## Current verification boundary

Automated wallet-event and RPC tests use controlled mock providers; they do not prove that a live Phantom, MetaMask or Coinbase Wallet session works on a user's device. The preview's desktop/mobile content has been checked, but physical-device WebGL/audio testing and real wallet connection remain outstanding.
