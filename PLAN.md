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
- [x] Let the courier cancel any parcel, cartload or request in the satchel. The first touch on the bin arms it, the second cancels. Include the initial letter and seed pouch. Quill offers the seeds again after cancellation.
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
- [x] Open Lantern Marsh beside the keep. Follow the lotus signs and teal lane north, then look for the crown to return. Eight moss islands and twelve boardwalks share a dry footprint with the cart, camera checks and guide. See src/swamp/trails.js. Nine frogs blink and leap to lily pads. Reed, Iris and Luma greet visitors and join the distant delivery rotation after eight deliveries.
- [x] Reduce distant world costs with simpler trees, lamps and houses, reusable instance buffers, hidden region and skeleton skips and slower distant poses. Keep delivery schedules running. Limit high-density rendering to roughly 2.4 million pixels with a 1× floor. Pause rendering while hidden or behind the satchel. Share guide clearance maps and store one byte per cell per destination.
- [ ] Check a full cart loop on iPad from the market through the lotus gate to the shrine and back. Record frame time and memory after several region changes. Check whether a non-reader can spot the lotus turn and find the crown on the way back.
- [x] Connect the castle, farm, forest, mountains and marsh with deep roads. The shared map is src/caves/map.js, at x > 200 in the same world, so carts, combat and coins work unchanged. Tests walk every entrance on foot and with the cart, and check that the trip between any two outer territories takes less than 62% of the time on the surface.
- [x] Make the foes below fiercer. They see 13 units instead of 8.5, leave their camp by 38 instead of 11, run 30% faster, rest 40% less and may attack in pairs. They keep the same warnings, health and safe zones. Settings are `keen` and `wary` in src/combat/combat.js.
- [ ] Watch a non-reader use the deep roads. Check that the cave mouths invite, the pictures over the stairways are understood and a chase is exciting rather than upsetting.
- [ ] Decide whether the guide should suggest the deep roads from the surface. For now it only uses them when the courier is already below.
- [ ] Measure frame time on iPad in the middle of the farm and in a full goblin fight, where the most animals and farmers are visible.
- [x] Open the royal castle, connect the throne hall to four chambers and let the player light the crown by finding four gems in one visit.
- [x] Rework the market and side streets with bunting, patterned paving, a wishing well, a harvest court and four walk-in destinations. The bakery, forge, glass garden and star tower have distinct animated displays. Teal arrows and hand controls share the same door positions. Save on the street and build each interior on first entry.
- [x] Join all four surface regions with a cart road around the map. Preserve underground travel and old checkpoints. Eight drivers travel both ways, slowing for the player. Build their carts on approach.
- [x] Add two-goblin ambushes at bends and occasional attacks on passing drivers. A rescue pays 18 coins once and the driver thanks the courier before setting off. Leaving ends the encounter. Active fights and traffic reset on reload.
- [ ] Extend the doorway and room approach to ordinary homes and farm buildings.
- [ ] Playtest navigation without reading. Check whether a child can find the post office by the seal, the fountain by turning around and the farm road by the wheat gate.
- [ ] Stream distant regions as the world grows. All four approaches are open and inactive regions skip updates, but their geometry is still built at launch. Add enterable mountain caves and distinct regional soundscapes. Test memory and traversal at region boundaries.

## 5 · Discovery and interaction

- [x] Place 64 interactive objects in town, on the farm, in the forest, mountains and marsh, on the caravan road, along the deep roads and inside the castle and workshops. Build props within 26 units. Keep gold sparkles local and leave quest navigation alone.
- [x] Use the green hand or a nearby tap to open chests and shells, hatch chicks, ring bells, dig, bounce with mushrooms, activate runes and release butterflies. Retain the cart, sword, doors and handoffs when those take priority. Replay animations without paying twice.
- [x] Add a picture album to the backpack with eight area pages and eight finds on each. Give five coins on discovery plus twenty when a page fills. Pin the first keepsake automatically and let the player change or remove it. Save the album and pin with local progress without using delivery slots.
- [ ] Check whether a non-reader can find a second treasure from a picture clue, swap a pin and find the door back to deliveries. Measure iPad frame time around the market and during a butterfly burst.

## Handoff

Discovery code is in src/discovery. Preserve the order of places and illustrations within each page because the local save uses the area and slot as a key. The collection is separate from the four temporary crown gems. All art is original, including 64 enamel designs, eight area symbols and the animated props.

All 64 locations passed reachable approach and interaction tests, with 576 scenery probes clear. Desktop previews covered direct tapping, the green hand, the town completion reward, butterflies, a deep road chest, the bakery, garden, treasury, portrait and landscape layouts, pin changes and guest reload. Simulations covered simultaneous input, background and resume, all nine offline assets, restored keepsakes and pin, no repeat payout and a guest cart with seeds. Device and authenticated checks remain open.

The outer road runs about 792 world units at radius 126. Follow the brass wheels beyond the pond, west through the forest, south past the western colossus or northeast from Luma. The four approaches and the full loop passed 5,280 scenery clearance probes. Cart tests cover both directions. The cloud mapping keeps existing positions through radius 109 and fits the extended road into the remaining checkpoint range.

Desktop browser previews covered landscape and portrait, the street view, the castle and workshop doors, the farm approach and a rescue with a heart, bonus and goblin drops. Automated checks cover the crown, door returns, workshop circuits, driver visibility, ambush targeting, rewards and departure. Simulations covered simultaneous touches, cancellation, background and resume, nine offline assets and guest restore with the cart in town and at the marsh. Real iPad play, offline cold launch and authenticated restore remain open.

Footprints stop when the last accepted job is finished or cancelled. Offers stay above residents. New players get a dismissible post office hint until they take a job. Tests cover idle guidance, reload and restarting seeds. Verified the two taps in a portrait preview and reloaded in landscape. Next check that a non-reader can discover new offers without trails.

Lantern Marsh is a peaceful delivery area. The skiff, stilt house and floating crystal are landmarks. The marsh has 20 meshes and about 75k triangles before visibility checks. A desktop browser preview covered portrait and landscape, the gate, marsh fog, the mountain view, the satchel, guest reload at the shrine and tapping Luma. Simulated concurrent inputs, cancellation, background and resume passed. A simulated offline launch restored a guest and parked cart at the shrine from the nine cached build files.

Compared with f9cdb5c at the same 4:3 camera settings, visible scenery fell from 344,440 to 228,608 triangles in the mountain view, 294,733 to 205,135 at the pine gate and 297,768 to 199,584 on the farm. These counts exclude actors and shadow passes. See tests/world.test.js for the camera positions and budgets. Ten sample guide routes in Node retained about 0.5 MiB versus 13.7 MiB before, measuring heap and array buffer changes after garbage collection. Recheck sustained performance on device.

All artwork is original and procedural. No external models or textures were imported. The original yard adds about 34k triangles to the exterior and the wider farmland about 80k more in 37 meshes, hidden deep in town. The 38 animals share instanced parts. The forest is about 110k triangles in 39 draws. The 18 goblins are one skinned draw each, posed only in view, and turn see-through in front of the courier. The deep roads are about 90k triangles, with 70 to 125 draws in view including characters, and the ten cave mouths another 19k. The surface is hidden below ground. The mountains are about 109k triangles in 35 draws, and golems follow the goblin rules. An emulated touch run there covered accepting, fighting for and collecting a request, cancelling a parcel, a cartload and a request, and choosing one to follow, at about 61 fps on a desktop. The sorting room renders separately and adds about 22k triangles before the characters. Repeated buildings and props share instanced geometry. Each resident uses one skinned mesh and a face painted on one reusable texture. The main production bundle is about 403 kB gzipped. Vite warns about the main chunk size. Measure sustained frame time on iPad before adding more detail.

All 188 automated tests and the production build passed. An emulated 844 by 390 run went down and up through the entrances, along the farm road, away from a pack in the northeast cavern, and down from the castle and the farm with a loaded cart, at about 61 fps on a desktop. Combat tests count the swings for each kind, the slam and lunge damage, guard breaks, warnings, dodges and coins at 20, 60 and 120 fps. An emulated touch run in the forest covered tapping, a held lunge, a jump attack, being hit and collecting coins at about 61 fps on a desktop. An emulated 844 by 390 touch screen covered closing the satchel by its button and outside, choosing a parcel, a hand delivery, and loading and delivering a cartload for coins. Desktop frame rates at five farm viewpoints were 57 to 61 fps. The sounds were checked for level, not by ear. Delivery checks cover the threshold, counter, duplicate actions, gate, cart route, farm checkpoints, Barley’s celebration and jumps at 20, 30, 60 and 120 fps. Browser previews covered landscape and portrait, the hand and marker controls, and a full production trip from spawn to medal with a guest reload. Simulations covered the nine production cache files, offline guest restore with cart and seeds, concurrent pointer events, cancellation and visibility reset. Physical iPad use, a real offline cold launch and authenticated cross-device restore remain unverified.

The cast, routes and greeting choices are in src/folk/cast.js. Residents restart their routines on reload. Quill greets the courier on the street and serves the counter indoors. Barley waits between the mill and barn. Keep quest transitions in src/delivery.js, presentation in src/errand.js and guidance in src/route.js. The delivery field is optional and holds waiting, available (hint dismissed), seeds or delivered. While it holds seeds, the pouch takes the first satchel slot. Orders are saved beside it. A resident’s duty in src/folk/routines.js brings them back to their first stop to work or wait.

The existing reducer accepts checkpoints within radius 18. src/checkpoint.js preserves the town mapping through world radius 49 and uses the remaining online range for all four regions. Older cloud saves on the farm load further out on the same bearing. Old cloud saves near the outer edge of the former meadow may move toward the new walls. Collision checks clear occupied lots. Cart, coins, orders and delivery progress stay device-local per profile. The dedicated client in the Fruit Wars project uses special-delivery-kjhunkler.

Next have a non-reader try the sparkling chest by the market cart, follow an album clue and try on a keepsake. Then try finding the four crown gems and following wheel signs from the farm to a rescue on iPad. Check whether the warning, cart drop and reward are clear. Measure frame time when two carts and goblins meet. Then try a marsh firewood cartload and a return to town using the signs alone. Tune the gates, warning times and rewards, give coins a use and continue email return checks.

## Beyond the road

1. Delivery medals split into coins. Save immediately and count up on arrival.
2. Tie album finds to scenery, give workshops a castle objective, add farm and marsh opponents.
3. Branch off the ring road into four puzzle battles with persistent gear. Check each exit, reward and reload before device play.
Step 1 passed the production build and 135 available Node tests in the connector checkout. Check the remaining tests in CI and the timing on iPad.

Step 1 deployed successfully and the Pages script matched the local build. Step 2 moves forest finds to eight tent flaps, hides an Echo Grotto at the mountain pool and opens the Sun Crown chest with all four workshop keepsakes. Existing crowns stay earned. Corn raiders fire seed fans and bog bombers lob pairs. Lantern Marsh now has hostile outer islands. All 188 tests including room reachability and production build passed. Next try the doorway sparkles, crown clues and enemy difficulty on device.

Step 2 deployed and its live script matched the production build. Step 3 adds four crossings on the far side of the caravan loop. Follow the crown through the gate, match the dots on the floor, clear three waves of six and beat the crowned boss. Walk to the floating prize. Return between the gold beacons. Cart parking and checkpoints stay on the road. Each collected item is permanent on the current device profile. An unfinished fight resets on exit or reload.

- Storm Keep (forest tunnel) gives the Lightning Sword. Normal blows arc to a nearby second target.
- Harvest Hollow (farm bridge) gives Quick Boots. Run 28% faster on foot.
- Ember Vault (mountain tunnel) gives the Fire Staff. Jump slams ignite a wider circle.
- Mist Court (swamp bridge) gives the Invisibility Ring. Roll to vanish briefly. Striking ends the effect.

All 191 Node tests and production build passed. Scripted tests cover each puzzle, four fights per route, gear pickup, no duplicate awards and safe exits. Chromium preview covered delivery counting, entering Echo Grotto and Storm Keep, the puzzle in landscape, combat in portrait and return to the road. Next check physical iPad performance, offline relaunch, multi-touch, background recovery, and whether the child discovers the workshop seals and gear powers unaided.

### Invisibility Ring follow-up

Roll to break pursuit. Enemies searching for the courier cancel their attacks and look around with circling stars. A robber fighting a merchant can continue. Swinging, lunging or landing a slam reveals the courier. Once visible, normal sight and group alerts apply again.

All 194 tests and the production build passed. Tests include interrupted windups and rolls, fresh spawns, projectile protection, breaking cover and blocked sight lines. Chromium with touch emulation showed the ring and confused goblins in the forest, with an offline guest reload, simultaneous movement and roll input, landscape and portrait views and a freeze/resume cycle. Next check the timing and readability on a physical iPad.

### Fire Staff feedback

A jump slam with the staff now sends flames and cinders out from the landing point even without a target. The visual and combat checks share the same five-unit radius. Damage and unlock rules are unchanged.

All 195 tests and the production build passed. The new regression test covers empty ground with and without the staff at 20, 60 and 120 fps. Chromium touch previews showed the fire in landscape and portrait in the market, including offline guest restore, simultaneous input and freeze/resume. Next check the flame timing during crowded fights on iPad.

## The Far Beacon

1. Show a gold payout and a stream of coins for parcel, seed, hunt turn-in and caravan rewards. Reset the four trials on re-entry. Replays pay no coins, hunt credit or duplicate gear. The production build and 195 tests passed, including two complete runs of every trial.
2. Unlock a royal expedition with all four relics. Deliver a beacon flame through distant settlements, battle large warbands, sail the open ocean and reach a second city. Save progress locally at each objective. Finish with a player-built, two-way gate to the castle.
3. Verify the route, persistence, controls, rewards and final gate. Check sustained performance on a physical iPad separately.

### Royal delivery implemented

All four gear items unlock the marked table on the right inside the castle. Carry the flame from Honeybell through Copperwick to Gullwatch, steer the Sea Finch past 14 buoys on two ocean crossings, visit Solara for the lens and light the Far Beacon. Five siege encounters field 271 foes in total, including the five leaders. The castle button suspends travel at the last objective on this device. An unfinished siege starts again. Lighting the beacon pays 250 coins, then the courier can build the permanent portal by hand.

The production build and all 197 tests passed. The full route test verifies every objective, real combat damage, both directions of the gate, one-time quest payments and all four missing-gear cases. Chromium touch emulation showed the payout, map table, towns, sea, battle and portal. An offline guest reload restored the boat in portrait, with simultaneous movement and camera input, freeze and resume, landscape rotation and a return to the castle with the voyage saved. Still check sustained combat performance and controls on physical iPad and signed-in restore separately.

## The Sunlit Reach

1. Extend completed portals into a permanent region with seven settlements, twelve roads, an interactive map, 14 merchants, repeatable parcels and freight, and a regional road-speed upgrade. Preserve castle cargo and the original voyage checkpoints. The build and 199 tests passed, including all roads, 14 deliveries, reloads, both portal directions and the upgrade. Touch emulation showed the portal hub, Windmill Vale and a saved freight pickup.
2. Add skeleton strongholds, distinct fighting styles, repeatable bounties and a reason to clear the whole region. Check the finished map, fights, offline guest and device layouts. Physical iPad and signed-in play remain separate checks.

### Skeleton strongholds and the sky gardens

Six optional strongholds between the roads each spawn 8–13 skeletons and a crowned hammer boss. Skeleton runners sprint, guards block, slingers fire twin stones and the Bone King calls down a cross of falling rocks. Winning pays 125–250 coins, turns the hanging garden crystal gold, and starts a 90-second cooldown while away from that stronghold in the Reach. The first full set pays another 500 coins. Select a skull or town on the map, then tap the compass to face it.

Production build and 201 tests passed, including defeating every garrison, confusion, cooldowns, saved victories, repeat bounties and waypoint priority after a delivery. Chromium touch emulation showed the map and fights in landscape and portrait. An offline guest reload restored a parcel, paid the delivery, selected a skull while beside the merchant, accepted simultaneous touches and returned to the castle after freeze/resume and rotation. Next check physical iPad frame pacing and signed-in restore.

## Floating castles

1. Open all six sky gardens as walkable courtyards. Board the striped balloon left of the Beacon Bay portal, choose any castle and fly between them. Each star pays 50 coins once. Reloading during a crossing restores the departure dock. The production build and 203 tests passed, including a full circuit, repeat visit, saved flights and cart restrictions. Chromium touch emulation showed boarding, destination choice, flight and a courtyard star pickup.
2. Add a hang glider launch from each castle, steering and a safe return to ground play. Verify offline guest reload, touch steering, rotation and background/resume. Physical iPad and signed-in testing remain separate.

### Hang gliders

All six courtyards have a striped wing on a wooden launch ramp. Use the hand by the wing, steer left or right, push up to dive and pull back to slow down. The glider lands automatically. On the ground, the Reach map has a Sky ferry button to guide you back to Beacon Bay. A mid-glide reload returns to the last sky dock.

The production build and 205 tests passed. All six ramps landed back in the region and steering, dives, braking and save restoration were tested. Chromium touch emulation showed the flight and landing, including portrait and landscape, and a separate offline guest run restored a castle, walked to the ramp, launched, used simultaneous steering and camera input, froze and resumed, rotated and reloaded back at the dock with the star saved. Physical iPad performance and signed-in restore still need separate checks.

## Camera assistance

On foot, ease the view ahead after a sustained run. Limit diagonal correction to about 14 degrees and preserve the held course. Acquire camera focus only on direct contact with a living foe. Release on retreat, passing, rolling, losing the foe or 2.4 seconds without another hit. Manual camera drags and compass turns take priority for 1.4 seconds.

The production build and all 210 tests passed, including held course at 20, 60 and 120 fps, sword contact, disengagement and manual override. Chromium touch emulation on the offline guest build showed straight diagonal travel, simultaneous movement and camera drag, rotation and freeze/resume. Next check the delay and turn rate on a physical iPad. Signed-in play remains unchecked.

## Equipment collection

1. A four-slot backpack with original art, swipes, arrows and individual selections. Sixteen items including the original trial drops, quest prizes, secret finds, sky stars, forts and regional album milestones. Only the original four relics unlock the voyage. Combat now uses the selected pieces for swing rate, charge, slam, dodge, running and double jump. Gold upward and grey downward marks indicate elemental advantages and resistances.
2. Next add eight more pieces, merchants in town and the Reach, and hidden puzzles across the regions. Verify transaction safety, puzzle access and each new effect.

Production build and 218 tests passed, including the complete boss and voyage routes. Chromium touch emulation showed the gear rack in landscape and portrait and Stormcaller on an empty street. Swiping, using arrows, restoring the selected staff offline, simultaneous touch movement and camera input, rotation and background/resume passed. Physical iPad and signed-in play remain unchecked.

### Shops and echo locks

All 24 pieces are available. Copper’s Forge, Glass Garden, Meadow Outfitters and Frostspire sell gear. The Star Tower, Lantern Marsh, Crystal Hall and Rosewood hide echo locks with patterns of three to six runes. Their signs disappear after collection. The attack button shows the current blade or the airborne slam staff. Inspect a slot for controls, stats and location clues.

The production build and 223 tests passed. Moving two shrines and one stall kept all cave mouths, marsh paths and Reach roads clear for loaded carts. Chromium touch emulation confirmed buying Race Boots, solving the relocated Crystal Hall lock, swiping to equip, offline guest restoration, simultaneous touches, rotation, background/resume and the molten pool. Next check physical tablet performance, especially during stacked fields, and signed-in saves. Check final balance against the Bone King with different loadouts.

## Regional activities

1. Fish from the west bank on entering the marsh. Time the cast and hook, then reel between surges. Four fish, streak payouts and a saved length record. Take the east pier boat to Coral Key for a crab patrol, King Claw and three treasure chests. Return whenever you like. Reload at the pier with coins and gear intact.
2. Echo Grotto, field raids and the firewood route are playable as described below.

Build and 225 tests passed, including full crab and treasure progression. Chromium touch emulation showed the crossing, crabs and return, a catch and offline record restoration, both orientations, simultaneous touches and freeze/resume. Physical iPad and signed-in testing remain open.

### Prism Hollow, harvests and lumber

- Enter the mountain waterfall and walk through Echo Grotto to the arch. Time pickaxe blows on five veins and defend against spiders and rock golems. Veins pay separately and clearing the cavern awards an extra 125 coins. Reloading returns to the falls with coins intact and resets the encounter.
- Pick marked pumpkin, carrot, wheat and corn beds before raiders destroy them. Save all four and clear the enemies for an 80-coin harvest. The plot regrows after 55 seconds.
- Time chops and splits at a forest pine. Call the empty cart to a nearby trail, load six logs and follow the firewood marker to Bram for 72 coins plus timing bonuses. The work in progress and cart load persist locally. Tap the activity button or press E.

Production build and 230 tests passed. Tests cover 23 cavern enemies, harvest losses with live goblin attacks, regrowth, loading, saved firewood and one-time payment. Chromium touch emulation showed the grotto passage, mining, field raid, falling pine, cart call, load, route marker and a sale after loading a saved cart. Physical iPad performance and signed-in saves remain unchecked. Next playtest the five waves and crop timing on a tablet with early equipment.

## Skeletons and the lower caverns

1. Rebuilt the four Reach skeletons with hollow rib cages, jointed bones, moving eyes and brows, individual headgear and new weapons. Their health bars follow the new silhouettes. Checked a rendered lineup in Chromium, shared geometry, attack and stun poses, and triangle limits. Production build and 231 tests passed.
2. Added four loops beyond the original corner caverns. Follow floor symbols at the bends, then pass the original camp. Skulls lead northwest to Lantern Crypt and Court of Bones. Crabs lead northeast to Sunken Shrine and Claw Cove. Wheat leads southeast to Raider Cellar and The Old Granary. Spiders lead southwest to Silk Hollow and Geode Forge.

Eight rooms and twelve tunnels add 44 respawning enemies, including six bosses. These camps use ordinary combat coin drops and leave trial unlocks alone. Hunt guidance skips species that cannot fulfill the hunt. Scenery loads by proximity and releases distant geometry to stay within the existing triangle and draw limits.

Production build and 233 tests passed. Checked both directions of every new tunnel on foot and with cart clearance, all eight clears and respawns, guest checkpoints, cloud position conversion, camera clearance, room budgets and original express routes. Chromium touch emulation covered the skeleton, spider and crab fights, the skull turn, simultaneous touches, rotation, freeze and resume, and reloading the Court of Bones offline. Next check physical iPad performance crossing between rooms and signed-in play.

## Prism Hollow descent
- The waterfall mine now opens through a crystal arch to Opal Falls, the Violet Ossuary and Pillars of Cinder. Each tier has a lift, two guarded wing crystals, a central ambush, two caches and a seal guardian. Cleared rooms and the deepest lift are saved. The original five veins still work.
- Production build and all 235 tests passed, including bridge and ramp traversal, guardian unlocks, rewards and lift restoration. Checked the entrance cutaway, descent and combat in landscape Chromium.
- Next playable step is the Sunless Deep with its own zombie breed and a finale for the four seals. Portrait, multi-touch, background/resume and offline QA follow the finale. Physical iPad and signed-in checks remain open.

## The Sunless Deep and the Heart
- The first descent deployment passed Actions and matched the live bundle. Four different routes now lead to 29 lower chambers, eight caches, four seals and the Heart. Follow the gold arch past the original veins. The two spark trails fade as the crystals are mined. The Heart sends you to a missed seal or pays 500 coins once per run. New descent refreshes the chambers and keeps lift access.
- The Sunless Deep has a travelling light, hanging lanterns, headstones and the Lantern Dead. They shamble, surge and rise once unless finished by a heavy blow. Light and fire have an advantage. The Lantern King guards the last seal.
- Production build and 237 tests passed. Covered reanimation, heavy finishes, all four routes, guardians, caches, saved lifts, missing seals, the Heart and replay. Viewed the descent, skeletons, zombies and shrine in WebGL. Tested both orientations, simultaneous movement and camera touches, freeze/resume and a guest reload followed by entry from the waterfall with the preview server stopped in Chromium. Physical iPad frame pacing, touch feel and signed-in play remain unchecked.
- Next play check is a complete descent on iPad, especially rejoining after a background pause and reading the last fork in the dark.
