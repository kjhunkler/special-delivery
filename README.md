# Special Delivery

[Play the meadow](https://kjhunkler.github.io/special-delivery/) · [Development plan](PLAN.md) · [Agent guide](AGENTS.md)

Tap the courier while he's standing still to make him turn, grin and wave. He turns back on his own. Moving or starting an action interrupts the greeting.

Drag anywhere on the left to walk. Drag empty space on the right to orbit. Jump with the arrow, roll with the loop, tap the sword to practice swings or pull and release to aim. Open the satchel for optional email login. On desktop use WASD, Space, left Shift, J and B. In iPad Safari choose Share → Add to Home Screen for the standalone view.

This prototype saves meadow position. Guest and signed-in slots are separate. On reconnect an existing cloud checkpoint wins over local changes. Wait for Connected in the satchel before moving to restore a remote checkpoint. Offline conflict resolution and real device testing remain open.

## Development

Use Node 24.22.1 or later in the 24 series. Run `npm ci`, `npm --prefix server ci`, `npm test`, `npm run build`, then `npm run preview`. Open /special-delivery/ on the printed host. Use `npm run dev` for uncached development. Test sign-in on Pages only.

Actions checks the module, tests and builds pull requests. Main deploys dist to GitHub Pages. The database has an independent release cycle. Use SpacetimeDB CLI 2.17.0 and the kjhunkler account.

```powershell
server/node_modules/.bin/tsc -p server
spacetime generate --lang typescript --out-dir src/bindings --module-path server
$profilePath = Join-Path $env:LOCALAPPDATA 'SpacetimeDB/config/special-delivery.toml'
spacetime --config-path $profilePath publish --server maincloud --module-path server --delete-data=never special-delivery-kjhunkler
```

[SpacetimeAuth clients](https://spacetimedb.com/@kjhunkler/fruit-wars-kjhunkler-lobby/spacetimeauth/project_034zmHlY89TjvO9PuiDjH1/clients) shares the Fruit Wars user directory. Special Delivery has a public web client with PKCE and the exact game URL above including the trailing slash. Only the public client ID belongs in code. The [separate database](https://spacetimedb.com/special-delivery-kjhunkler) checks issuer, audience and verified email for writes. The private slot table is exposed through a caller-only view. Never log callback URLs, credentials or ID tokens.
