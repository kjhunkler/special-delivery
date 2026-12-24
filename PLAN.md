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
- [x] Add an endless delivery loop. 21 residents take turns to walk to their stations, work and set out goods. Picture bubbles show what is ready and who wants it. Deliveries pay coins by value and distance, then the turn passes on. Carry three parcels at most, counting the seed pouch. Orders, coins and cargo are saved per local profile and validated on restore. Rules are in src/orders.js and the catalogue in src/goods.js.
- [x] Every third batch of a bulk good fills the handcart with six. The cart must be beside the maker and recipient. Its bed is empty until loaded, then shows the actual goods and their picture. Tests follow a clear cart route to everyone who sends or receives a cartload.
- [x] Rework the satchel for touch. The close button is 72 px in its own column with nothing over it, and tapping outside also closes it. Only the contents scroll. Touch a parcel to be guided to its recipient.
- [x] Synthesize sound effects for steps, actions, deliveries, coins, work, animals and ambience. No recordings were imported. The mute choice is saved.
- [x] Make orders scarce. At most four residents have one at a time, with one of them at most in the wilds, and the turn passes around. Older saves with more waiting are trimmed on load.
- [x] Add requests to defeat foes, from six residents, in src/hunts.js. At most two are on offer and two under way. Progress shows as dots under the purse and is saved per local profile. The giver pays.
- [x] Let the courier cancel any parcel, cartload or request in the satchel. The first touch on the bin arms it, the second cancels. The seed pouch of the first errand stays.
- [ ] Check with a non-reader that the red foe bubble, the dots and the two-touch bin make sense.
- [ ] On an iPhone and iPad in landscape, verify the satchel closes on the first tap and that sound starts, mutes and recovers after backgrounding.
- [ ] Give coins a purpose, such as a larger satchel, cart decorations or a second building. Playtest prices, work times and the rate of cartloads with a non-reader first.
- [ ] Teach one gesture at a time through animated hands, footsteps and sounds. Have a non-reader independently pick up a pictured seed pouch, follow landmarks, jump an obstacle and give seeds to the matching farmer.
- [x] Add full sword combat against goblins in the forest. Tap locks onto the nearest foe, drag overrides, and each third swing breaks a guard. Hold or drag to charge a lunge. Attack in the air to slam for triple damage and a stun. Only one near and one far goblin attack at a time, always after a warning pose, sound and ground circle. Rolls, lunges and the moment after a hit are safe. Rules are in src/combat/combat.js and the kinds in src/combat/foes.js.
- [x] Replace the hearts. The courier has no health for now. A hit knocks him back, darkens the edges and shows a frightened face. He keeps his parcels, and a held cart is set down.
- [x] Add slingers, clubbers, shield guards, mushroom bombers and brutes with 4, 6, 8, 5 and 16 health. They give up at havens and return about 80 seconds after the courier leaves. Coins burst out, bounce, fly to the courier and ring higher in a run.
- [x] Add rock golems: rollers, hurlers, crystal golems and colossi with 5, 8, 9 and 20 health. The regions, camps and rules are shared with the goblins in src/combat/combat.js.
- [ ] Watch a non-reader fight on iPad. Check that the lunge and jump attack are discovered, the camera assist feels helpful, and being hit is exciting rather than upsetting.
- [ ] Sync inventory, quest flags and cart position alongside checkpoints with a schema migration. Test interrupted handoff, duplicate rewards, offline changes and cross-device conflicts with real accounts.

## 4 · Castle village and beyond

- [x] Replace the starting meadow with an 84-unit-wide walkable town. Surround it with eight wall sections, corner towers and three gates. Use the sun for the south gate, wheat for the east and a pine for the west. The clock tower and castle road are north.
- [x] Build original reusable post office, bakery, flower and produce stalls, six home designs across 32 residences, a fountain, tree planters, lamps and benches. Put a winged letter and red mailbox at the post office. Keep new scenery and its collision footprints together in src/village.
- [x] Allow walking and hauling through the market and up the incline to the castle. Keep the courier visible by cutting away obstructing foreground buildings, trees and walls. Check camera angles, gates and cart access. Cover device checkpoints and the existing online coordinate range in tests.
- [x] Populate the town with 16 original residents, including Barley at the farm. Give each a recognizable outfit and silhouette, at least four greetings, individual pastimes and a place in the town. Animate 12 gestures and 11 facial expressions. Include reactions between neighbors, to the cart and to the courier's wave, roll, landing and practice swings.
- [x] Support wordless greetings by proximity and tap. Briefly frame a tapped resident while the player stands still on foot. Cancel on movement, orbit or action. Check pedestrian and cart clearance, portrait and landscape framing, gesture changes and pause.
- [ ] Check sustained performance in the populated market on iPad and let a non-reader try greeting residents. Watch for fingers missing targets, uncomfortable zoom or crowding around the cart.
- [x] Open the post office first. Park the cart outside with the amber hand, walk through swinging double doors, use the closer indoor camera and return to the same street. Cut away foreground walls, counter and shelving as the camera turns.
- [x] Open the wheat gate and connect the first farm yard. Add a turning mill, barn, crops, sunflowers and fences. Keep the other gates and the walls beside the arch solid. Check travel in both directions with the cart.
- [x] Expand the farmland to 62 by 64 units with nine more farmers, six fields, five fenced pens, a pond and cart lanes. The shared map is src/village/acres.js. Add chickens, cows, sheep, pigs, horses, ducks, a dog, a cat and pigeons. Animals stay in their areas, make way for the courier and answer a tap.
- [x] Open the pine gate onto a 62 by 64 unit dark forest with five goblin camps, three residents in safe clearings, and outer trails that keep the cart clear of the camps. The shared map is src/forest/trails.js. Rowan keeps watch, Bram chops firewood and Willow picks berries for the delivery loop. The guide holds back forest errands until eight deliveries are done.
- [x] Open the sun gate onto a 64 by 62 unit mountainside with slopes, five golem camps, three residents on safe terraces and outer paths that keep the cart clear of the camps. The shared map is src/peaks/trails.js.
- [ ] Measure frame time on iPad in the middle of the farm and in a full goblin fight, where the most animals and farmers are visible.
- [ ] Reuse the doorway and room approach for homes, shops, castle and farm buildings.
- [ ] Playtest navigation without reading. Check whether a child can find the post office by the seal, the fountain by turning around and the farm road by the wheat gate.
- [ ] Stream paths outward to farmland and open fields, enterable mountain caves and misty swamp. Give each a distinct skyline, soundscape and return landmark. Test memory and traversal at region boundaries.

## Handoff

All artwork is original and procedural. No external models or textures were imported. The original yard adds about 34k triangles to the exterior and the wider farmland about 80k more in 37 meshes, hidden deep in town. The 38 animals share instanced parts. The forest is about 110k triangles in 39 draws. The 18 goblins are one skinned draw each, posed only in view, and turn see-through in front of the courier. The mountains are about 109k triangles in 35 draws, and golems follow the goblin rules. An emulated touch run there covered accepting, fighting for and collecting a request, cancelling a parcel, a cartload and a request, and choosing one to follow, at about 61 fps on a desktop. The heaviest view looks back at the town from the pine gate, at about 440k triangles. The sorting room renders separately and adds about 22k triangles before the characters. Repeated buildings and props share instanced geometry. Each resident uses one skinned mesh and a face painted on one reusable texture. The main production bundle is about 336 kB gzipped. Vite warns about the main chunk size. Measure sustained frame time on iPad before adding more detail.

All 129 automated tests and the production build passed. Combat tests count the swings for each kind, the slam and lunge damage, guard breaks, warnings, dodges and coins at 20, 60 and 120 fps. An emulated touch run in the forest covered tapping, a held lunge, a jump attack, being hit and collecting coins at about 61 fps on a desktop. An emulated 844 by 390 touch screen covered closing the satchel by its button and outside, choosing a parcel, a hand delivery, and loading and delivering a cartload for coins. Desktop frame rates at five farm viewpoints were 57 to 61 fps. The sounds were checked for level, not by ear. Delivery checks cover the threshold, counter, duplicate actions, gate, cart route, farm checkpoints, Barley’s celebration and jumps at 20, 30, 60 and 120 fps. Browser previews covered landscape and portrait, the hand and marker controls, and a full production trip from spawn to medal with a guest reload. Simulations covered the nine production cache files, offline guest restore with cart and seeds, concurrent pointer events, cancellation and visibility reset. Physical iPad use, a real offline cold launch and authenticated cross-device restore remain unverified.

The cast, routes and greeting choices are in src/folk/cast.js. Residents restart their routines on reload. Quill greets the courier on the street and serves the counter indoors. Barley waits between the mill and barn. Keep quest transitions in src/delivery.js, presentation in src/errand.js and guidance in src/route.js. The delivery field is optional and holds waiting, seeds or delivered. While it holds seeds, the pouch takes the first satchel slot. Orders are saved beside it. A resident’s duty in src/folk/routines.js brings them back to their first stop to work or wait.

The existing reducer accepts checkpoints within radius 18. src/checkpoint.js preserves the town mapping through world radius 49 and uses the remaining online range for the farm. Older cloud saves on the farm load further out on the same bearing. Old cloud saves near the outer edge of the former meadow may move toward the new walls. Collision checks clear occupied lots. Cart, coins, orders and delivery progress stay device-local per profile. The dedicated client in the Fruit Wars project uses special-delivery-kjhunkler.

Next let a non-reader play the delivery loop on a real device and tune its pace, then the goblin camps. Tune warning times, crowd size and coins from what they do. Give coins a use. Continue email return and iPad checks in parallel.
