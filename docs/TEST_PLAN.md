# Verification plan

## Automated checks

- Gate order, count and symbolic frequency metadata.
- Asset registry remains empty until a contract is explicitly configured.
- EVM address shape validation.
- Production bundle build.

Run `npm test` and `npm run build`.

## Browser smoke checks

1. Open the app on a current desktop browser and a 360px-wide mobile viewport.
2. Confirm the WebGL scene renders; resize and rotate the device.
3. Select all seven gates; confirm accent and selected gate details update.
4. Activate and pause ambient sound; change gate while playing; adjust volume.
5. Confirm sound does not start before an explicit click.
6. Connect a Solana wallet and an EVM wallet separately; verify address and network display.
7. Change EVM account and chain; verify the UI updates.
8. Confirm native balance is labelled unavailable if the required RPC is not configured.
9. Confirm no transaction, signature or approval prompt is ever opened.
10. Disconnect and verify the address and balance clear.

## Release blockers

- CI build and unit tests must pass on the target branch.
- Desktop and mobile browser smoke checks must pass.
- Wallet adapters must be tested against actual wallet versions.
- No contract or program can be enabled without deployment verification and security review.
