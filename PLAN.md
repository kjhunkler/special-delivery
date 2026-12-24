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

The practice meadow and fences were the original test space. The walled town in section 4 replaces them. Test rolls against houses, jumps over benches and loaded cart handling on the road up to the castle.

- [x] Build a sunny practice meadow, third-person orbit camera and original dirty-blond boy. Check hair silhouette, satchel strap, clasp, boots and face from all angles.
- [x] Give the courier an articulated stride, bending elbows and knees, layered hair, blinking eyes, a swinging satchel and scarf, and a wooden practice sword. Check jumps, landing, rolling and attack poses in the browser.
- [x] Set the outdoor camera farther back and higher, smooth orbit and follow, and retain the former distances for interiors. The standing courier fills about 26% of landscape height and 24% in portrait. Camera presets live in src/camera.js.
- [x] Model the castle gate, cottages, layered roofs, snow ridges and wildflowers. Add soft shadows and jumpable fences with two gaps on each side. Test rolls against rails at 20, 30, 60 and 120 fps.
- [x] Restore the earlier faceted blond hair. Paint the face directly on the head with a gentle open-eyed smile (A), happy grin (C), blink, focused expression and scrunch during rolls and landings. Tap the stationary courier to greet the player. Checked profile, front and tap-to-wave in browser previews.
- [x] Refine the hair toward concept C with a swept fringe, bent cowlick and layered points around the ears and nape. Tuck the ears close to the cheeks and turn the recessed centers outward. Checked eight views and the in-game greeting. A test probes both ear profiles on the assembled model.
- [x] Lighten the blond palette and soften the hair tips, especially at the temples and nape. Preserve the sweep and cowlick. Checked four close-ups in the same lighting and the meadow in both browser orientations.
- [x] Animate the hair tips and cowlick through running, jumping and landing. Match the planted boots to travel, soften knee extension and swing the arms clear of the satchel. Crouch, brace, tuck and recover during the existing 0.48-second dodge. Checked side and rear views, both browser orientations, boot contact, roll clearance and hair response at 20, 30, 60 and 120 fps.
- [x] Add a two-wheel handcart beside the start and a hill on the castle road. Use the green hand to lift and amber hand to set down. Support forward pulling, backing up, heavier starts and turns, grade-dependent speed, and braced arms that follow the grips. The cart parks when released or reloaded. Checked pickup, steering, release, local guest restore and both browser orientations. Tests cover slope resistance, braking, grip contact and rail collisions.
- [ ] Playtest cart pickup and backing up with a non-reader on iPad. Verify that the hand icons and disabled jump and roll controls make sense without help.
- [ ] Test idle, run, jump, roll and practice swings on physical iPad hardware. Check camera cutaways along walls, at corners and under trees on hardware.
- [ ] Left thumb creates a stick at contact. Right thumb taps jump or attack, drags attack to aim and releases to strike. Smaller roll and pack buttons stay within reach. Check cancellation and simultaneous inputs.
- [ ] Art review before expansion. Compare a custom rigged GLB against licensed free scenery at actual camera distance. Prioritize the hero, use instancing and LOD for surroundings. Track license, transfer size, draw calls and iPad frame cost.

## 3 · First delivery

- [x] Make the first seed delivery playable without reading. Follow golden footprints to Quill, take the pictured pouch, see it on the satchel and in the inventory, leave by the door and follow the straw hat through the wheat gate. Tap the guide to face the route. Light up jump at the low rail and leave a bypass for carts. Give Barley the seeds and earn a medal once.
- [x] Save each handoff immediately for the current local profile. Accept legacy saves with no errand. Resume from the street when reloading indoors. Verify that repeated actions cannot duplicate the reward.
- [ ] Teach one gesture at a time through animated hands, footsteps and sounds. Have a non-reader independently pick up a pictured seed pouch, follow landmarks, jump an obstacle and give seeds to the matching farmer.
- [ ] On the road a small goblin group winds up with pose, ground arc and sound. Tap locks nearest valid foe, drag overrides, successive timed hits chain. Tune invulnerable roll, recovery windows, gentle retry and no overlapping unavoidable strikes.
- [ ] Sync inventory, quest flags and cart position alongside checkpoints with a schema migration. Test interrupted handoff, duplicate rewards, offline changes and cross-device conflicts with real accounts.

## 4 · Castle village and beyond

- [x] Replace the starting meadow with an 84-unit-wide walkable town. Surround it with eight wall sections, corner towers and three gates. Use the sun for the south gate, wheat for the east and a pine for the west. The clock tower and castle road are north.
- [x] Build original reusable post office, bakery, flower and produce stalls, six home designs across 32 residences, a fountain, tree planters, lamps and benches. Put a winged letter and red mailbox at the post office. Keep new scenery and its collision footprints together in src/village.
- [x] Allow walking and hauling through the market and up the incline to the castle. Keep the courier visible by cutting away obstructing foreground buildings, trees and walls. Check camera angles, gates and cart access. Cover device checkpoints and the existing online coordinate range in tests.
- [x] Populate the town with 16 original residents. Give each a recognizable outfit and silhouette, at least four greetings, individual pastimes and a place in the town. Animate 12 gestures and 11 facial expressions. Include reactions between neighbors, to the cart and to the courier's wave, roll, landing and practice swings.
- [x] Support wordless greetings by proximity and tap. Briefly frame a tapped resident while the player stands still on foot. Cancel on movement, orbit or action. Check pedestrian and cart clearance, portrait and landscape framing, gesture changes and pause.
- [ ] Check sustained performance in the populated market on iPad and let a non-reader try greeting residents. Watch for fingers missing targets, uncomfortable zoom or crowding around the cart.
- [x] Open the post office first. Park the cart outside with the amber hand, walk through swinging double doors, use the closer indoor camera and return to the same street. Cut away foreground walls, counter and shelving as the camera turns.
- [x] Open the wheat gate and connect the first farm yard. Add a turning mill, barn, crops, sunflowers and fences. Keep the other gates and the walls beside the arch solid. Check travel in both directions with the cart.
- [ ] Reuse the doorway and room approach for homes, shops, castle and farm buildings.
- [ ] Playtest navigation without reading. Check whether a child can find the post office by the seal, the fountain by turning around and the farm road by the wheat gate.
- [ ] Stream paths outward to farmland and open fields, giant-tree dark forest, mountain caves and misty swamp. Give each a distinct skyline, soundscape and return landmark. Test memory and traversal at region boundaries.

## Handoff

All artwork is original and procedural. No external models or textures were imported. The farm adds about 34k triangles to the exterior. The sorting room renders separately and adds about 22k triangles before the characters. Repeated buildings and props share instanced geometry. Each resident uses one skinned mesh and a face painted on one reusable texture. The main production bundle is about 233 kB gzipped. Vite warns about the main chunk size. Measure sustained frame time on iPad before adding more detail.

All 37 automated tests and the production build passed. Delivery checks cover the threshold, counter, duplicate actions, gate, cart route, farm checkpoints, Barley’s celebration and jumps at 20, 30, 60 and 120 fps. Browser previews covered landscape and portrait, the hand and marker controls, and a full production trip from spawn to medal with a guest reload. Simulations covered the nine production cache files, offline guest restore with cart and seeds, concurrent pointer events, cancellation and visibility reset. Physical iPad use, a real offline cold launch and authenticated cross-device restore remain unverified.

The cast, routes and greeting choices are in src/folk/cast.js. Residents restart their routines on reload. Quill greets the courier on the street and serves the counter indoors. Barley waits between the mill and barn. Keep quest transitions in src/delivery.js, presentation in src/errand.js and guidance in src/route.js. The delivery field is optional and holds waiting, seeds or delivered. It also determines the first satchel slot.

The existing reducer accepts checkpoints within radius 18. src/checkpoint.js preserves the town mapping through world radius 49 and uses the remaining online range for the farm. Old cloud saves near the outer edge of the former meadow may move toward the new walls. Collision checks clear occupied lots. Cart and delivery progress stay device-local per profile. The dedicated client in the Fruit Wars project uses special-delivery-kjhunkler.

Next prototype one goblin on the farm road. Show its windup and the threatened ground, test a forgiving dodge and nearest-target practice strike, and preserve the seed pouch on retry. Test a single enemy before adding the group. Keep the pine and sun gates closed until their destinations are ready. Continue email return and iPad checks in parallel.
