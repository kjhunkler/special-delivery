# Special Delivery

[Play Special Delivery](https://kjhunkler.github.io/special-delivery/) · [Development plan](PLAN.md) · [Agent guide](AGENTS.md)

New players start beside the market cart. Follow the clock tower uphill to the castle, turn around for the fountain and sun gate, or take the side streets to the pine and wheat gates. The winged letter marks the post office. The buildings and gates are closed for now.

Tap the courier while he's standing still to make him turn, grin and wave. He turns back on his own. Moving or starting an action interrupts the greeting.

Walk up to residents or tap one to say hello. Tap again for a different response. While standing still on foot, the camera briefly zooms in so you can see their expression. Walk, drag the camera or start an action to return to the usual view. Try a roll near the children or watch the guards at the castle. The residents start their routines again when you reload.

Drag anywhere on the left to walk. Drag empty space on the right to orbit. Jump with the arrow, roll with the loop, tap the sword to practice swings or pull and release to aim. Open the satchel for optional email login. On desktop use WASD, Space, left Shift, J and B. In iPad Safari choose Share → Add to Home Screen for the standalone view.

Walk to the cart and tap the green hand to take the handles. Move forward to pull or back up to push. The amber hand parks it. While hauling, both hands are occupied and jump and roll are disabled.

The game saves your town position and parked cart on the device. Guest and signed-in slots are separate. The cloud checkpoint covers the courier only. On reconnect an existing cloud checkpoint wins over local changes. Wait for Connected in the satchel before moving to restore a remote checkpoint. Offline conflict resolution and real device testing remain open.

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
