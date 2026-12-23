# Special Delivery • living development plan

Single-player third-person fantasy adventure for an iPad player who cannot read yet. Start small. Make distant places visible long before the courier can reach them.

## 1 · Foundation

- [x] Connect kjhunkler/special-delivery and identify the Fruit Wars SpacetimeAuth account.
- [x] Deploy the subpath PWA over HTTPS via GitHub Actions. Verified the live meadow, camera orbit and satchel in the browser.
- [ ] Verify Home Screen installation and cold offline reload. Cache routing and forced asset refresh pass simulated tests. Close all older tabs before checking a fresh release.
- [x] Register the callback, publish the private slot and identity view. The live app reached the Fruit Wars magic-link form. A write without game login was rejected.
- [ ] Test an actual link, cancellation, expiry, logout and second device restore. Shared sign-in branding says Fruit Wars.
- [ ] On iPad Safari and Home Screen verify Mail round trip, relaunch, no scrolling, rotation, safe areas, background/resume and 10 minutes sustained play. Record device and frame time. Aim for 60 fps, floor 30.

## 2 · First playable sandbox

- [x] Build a sunny practice meadow, third-person orbit camera and original dirty-blond boy. Check hair silhouette, satchel strap, clasp, boots and face from all angles.
- [ ] Test idle, run, jump, roll and practice swings on iPad. Add fence collision and camera occlusion handling before the quest.
- [ ] Left thumb creates a stick at contact. Right thumb taps jump or attack, drags attack to aim and releases to strike. Smaller roll and pack buttons stay within reach. Check cancellation and simultaneous inputs.
- [ ] Art review before expansion. Compare a custom rigged GLB against licensed free scenery at actual camera distance. Prioritize the hero, use instancing and LOD for surroundings. Track license, transfer size, draw calls and iPad frame cost.

## 3 · First delivery

- [ ] Teach one gesture at a time through animated hands, footsteps and sounds. Have a non-reader independently pick up a pictured seed pouch, follow landmarks, jump an obstacle and give seeds to the matching farmer.
- [ ] On the road a small goblin group winds up with pose, ground arc and sound. Tap locks nearest valid foe, drag overrides, successive timed hits chain. Tune invulnerable roll, recovery windows, gentle retry and no overlapping unavoidable strikes.
- [ ] Persist inventory, quest flags and checkpoint with schema migration. Test interrupted handoff, duplicate rewards, offline changes and cross-device conflicts.

## 4 · Castle village and beyond

- [ ] Build the post office first. Walk across threshold, avoid camera clipping, exit to same street. Reuse for homes, shops, castle and farm buildings.
- [ ] Stream paths outward to farmland and open fields, giant-tree dark forest, mountain caves and misty swamp. Give each a distinct skyline, soundscape and return landmark. Test memory and traversal at region boundaries.

## Handoff

Implemented the Actions workflow, standalone cache, original meadow and articulated courier, touch controls and position saves. Registered a dedicated web client in the Fruit Wars project and published special-delivery-kjhunkler. Five automated checks, TypeScript and local production build pass. Next verify email return and iPad controls. Castle is scenery only. No quest or enemy logic yet. Keep later quests and full zones out of the first build.
