# Special Delivery

[Play Special Delivery](https://kjhunkler.github.io/special-delivery/) · [Development plan](PLAN.md) · [Agent guide](AGENTS.md)

New players start beside the market cart. Follow the gold footprints to the winged letter. Tap a floating picture to turn toward the next stretch of the route. Walk through the post office doors on foot and use the green hand at Quill’s counter to collect the seed pouch.

Follow the exit arrow, then look for the straw hat. The wheat gate leads to the farm. Run and jump when the arrow lights up, or take the path around the rail. Give Barley the seeds with the green hand to earn a medal. This first trip is peaceful.

After the first trip, keep delivering for coins. Residents work at their stations and set out what they make. A green bubble means the parcel is ready. Take it with the green hand and follow its picture to whoever has the gold bubble. The satchel holds three parcels, shown by the three dots on its button. Touch a parcel inside to be led to its recipient. Tap the large red cross or anywhere outside to close the satchel.

A green bubble with a cart means the order fills the handcart. Bring the empty cart beside the maker, load it, and haul it to the recipient. The goods ride in the bed and are pictured on its sides. There is always another delivery.

The farmland beyond the wheat gate has ten farmers, crops, an orchard, a pond and animals in fenced pens. Jump a fence or use its gate. Tap an animal to say hello. Sound effects start with the first touch. The speaker in the satchel turns them off.

For a detour, follow the clock tower uphill to the castle or turn around for the fountain and sun gate. The other buildings, pine gate and sun gate are still closed.

Tap the courier while he's standing still to make him turn, grin and wave. He turns back on his own. Moving or starting an action interrupts the greeting.

Walk up to residents or tap one to say hello. Tap again for a different response. While standing still on foot, the camera briefly zooms in so you can see their expression. Walk, drag the camera or start an action to return to the usual view. Try a roll near the children or watch the guards at the castle. The residents start their routines again when you reload.

Drag anywhere on the left to walk. Drag empty space on the right to orbit. Jump with the arrow, roll with the loop, tap the sword to practice swings or pull and release to aim. Open the satchel for optional email login. On desktop use WASD, Space, left Shift, J and B. In iPad Safari choose Share → Add to Home Screen for the standalone view.

Walk to the cart and tap the green hand to take the handles. Move forward to pull or back up to push. The amber hand parks it. While hauling, both hands are occupied and jump and roll are disabled.

The game saves your position, parked cart, coins, parcels, cartload and delivery progress on the device. Reloading inside the post office puts you just outside with your satchel intact. Guest and signed-in slots are separate. Only the courier’s outdoor position syncs online. On reconnect an existing cloud checkpoint wins over local movement. Wait for Connected in the satchel before moving to restore a remote checkpoint. Offline conflict resolution and real device testing remain open.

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
