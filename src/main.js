import "./wild/activities.css";
import { makeActivities } from "./wild/activities.js";
import { makeVoyage } from "./voyage/journey.js";
import { makeFire } from "./combat/fire.js";
import { makeExpedition } from "./frontier/expedition.js";
import { makeRoyalRoom } from "./interiors/castle.js";
import { makeWorkshop } from "./interiors/workshops.js";
import { doorAt, streetStep } from "./village/doors.js";
import { makeCaravan } from "./road/caravan.js";
import { makeTravellers } from "./road/travellers.js";
import { makeCollection, pages } from "./discovery/collection.js";
import { makeDiscoveries } from "./discovery/world.js";
import { makeAlbum } from "./discovery/album.js";
import * as T from "three";
import { scene, updateStreet } from "./world.js";
import { makeCourier } from "./courier.js";
import { makeEffects } from "./effects.js";
import { pose } from "./pose.js";
import { direction, makeMotion } from "./motion.js";
import { followCamera, views } from "./camera.js";
import { Armory } from "./gear/catalog.js";
import { makeWardrobe } from "./gear/wardrobe.js";
import { counterAt } from "./gear/sites.js";
import { makeCounters } from "./gear/places.js";
import { makeMagic } from "./gear/magic.js";
import { save as checkpoint, start } from "./save.js";
import { ground } from "./terrain.js";
import { makeCart, drawLength } from "./cart.js";
import { makeHandcart } from "./handcart.js";
import { makeTownsfolk } from "./folk/townsfolk.js";
import { makeSortingRoom } from "./village/sorting-room.js";
import { makeDelivery, clearRoom, doorstep, desk } from "./delivery.js";
import { makeErrand } from "./errand.js";
import { makeOrders } from "./orders.js";
import { makeParcels } from "./parcels.js";
import { makeHud } from "./hud.js";
import { makeSound } from "./sound.js";
import { makeAnimals } from "./folk/animals.js";
import { bagSize } from "./goods.js";
import { makeCombat } from "./combat/combat.js";
import { makePurse } from "./combat/coins.js";
import { makeCombatFx } from "./combat/fx.js";
import { makeTroop } from "./combat/troop.js";
import { makeReactions } from "./combat/reactions.js";
import { clearVillage } from "./village/layout.js";
import { blocked as behindTree } from "./forest/woods.js";
import { blocked as behindRock } from "./peaks/crags.js";
import { makeHunts } from "./hunts.js";
import { makeRoute } from "./route.js";
import { underground } from "./caves/map.js";
import { blocked as behindWall, boost, roadSpeed } from "./caves/cavern.js";
import { arrival, crossing, outside as before } from "./caves/portals.js";
const $ = (q) => document.querySelector(q),
  canvas = $("canvas"),
  dialog = $("dialog"),
  stick = $("#stick");
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
const rig = makeCourier(scene);
const cloak = new T.Mesh(
  new T.TorusGeometry(0.48, 0.045, 6, 24),
  new T.MeshBasicMaterial({ color: 0x58ffe8 }),
);
cloak.rotation.x = Math.PI / 2;
cloak.position.y = 0.18;
rig.hero.add(cloak);
const lightning = new T.Mesh(
  new T.BoxGeometry(0.09, 0.08, 0.85),
  new T.MeshBasicMaterial({ color: 0x64faff }),
);
lightning.position.z = 0.5;
rig.sword.add(lightning);
const staff = new T.Group();
const wand = new T.Mesh(
  new T.CylinderGeometry(0.035, 0.049, 1.26, 8),
  new T.MeshStandardMaterial({ color: 0x944127 }),
);
const flame = new T.Mesh(
  new T.OctahedronGeometry(0.16),
  new T.MeshBasicMaterial({ color: 0xff7d24 }),
);
flame.position.y = 0.69;
staff.add(wand, flame);
staff.rotation.z = 0.41;
staff.position.set(0.25, 0, -0.14);
rig.bag.add(staff);
const cart = makeCart();
const drawCart = makeHandcart(scene);
const effects = makeEffects(scene, rig.hero);
const camera = new T.PerspectiveCamera(57, 1, 0.07, 125);
let needsFrame = true;
function resize() {
  // Keep the HUD at native resolution. Cap only the WebGL backing buffer
  // on large Retina screens, where MSAA increases the cost of every pixel.
  const budget = Math.sqrt(2400000 / (innerWidth * innerHeight));
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio, Math.max(1, budget)));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  needsFrame = true;
}
resize();
addEventListener("resize", resize);
let orbit = followCamera(camera);
// Motion keeps jump height relative to the ground, even on the hill.
const p = new T.Vector3(),
  keys = new Set(),
  pointers = new Map();
const outside = makeMotion(p, cart);
const orders = makeOrders();
const hunts = makeHunts();
// What each resident is busy with, and the picture over their head.
const board = {
  duty: (name) => orders.duty(name) ?? hunts.duty(name),
  badge(name) {
    const mine = orders.badge(name),
      hunt = hunts.badge(name);
    return mine?.mode === "want" || hunt?.mode !== "done"
      ? (mine ?? hunt)
      : hunt;
  },
};
const sound = makeSound();
const collection = makeCollection();

const seals = document.createElement("div");
seals.style.cssText =
  "position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);pointer-events:none;background:#153044dd;border:2px solid #ffc959;border-radius:24px;padding:4px;display:none";
document.body.append(seals);
const royal = pages.find((page) => page.area === "royal").items.slice(0, 5);
let sealKey;
function showSeals() {
  const id = visit?.door.id;

  const key = id + ":" + collection.size + ":" + gear.size;
  if (key === sealKey) return;
  sealKey = key;
  seals.style.display =
    royal.some((i) => i.room === id) &&
    !(id === "castle" && voyage.journey.ready())
      ? "flex"
      : "none";
  seals.innerHTML = royal
    .map(
      (i) =>
        '<span style="width:min(7vw,38px);filter:' +
        (collection.has(i) ? "none" : "grayscale(1) opacity(.55)") +
        '">' +
        i.svg +
        "</span>",
    )
    .join("");
}
const discoveries = makeDiscoveries(scene, collection);
const album = makeAlbum(collection, rig.bag, sound, save);
const hammering = new Set(["smith", "potter", "baker"]);
const townsfolk = makeTownsfolk(
  scene,
  camera,
  p,
  outside,
  cart,
  board,
  (r, distance) =>
    distance < 14 &&
    sound.play(hammering.has(r.person.role) ? "work-hammer" : "work-soft", {
      distance,
    }),
);
const animals = makeAnimals(scene, camera, p, outside, cart, (kind, distance) =>
  sound.animal(kind, distance),
);
const parcels = makeParcels(scene, orders, townsfolk);
const quest = makeDelivery();
const room = makeSortingRoom();
const lobby = new T.Vector3();
const interiors = new Map();
let visit = null;
const insideMotion = makeMotion(lobby, null, (q) =>
  visit ? visit.clear(q) : clearRoom(q),
);

const gear = new Armory();
outside.outfit = insideMotion.outfit = gear.current;
const wardrobe = makeWardrobe(gear, sound, save);
const markets = makeCounters(scene, gear, orders, sound, save, closePack);
function offer() {
  if (
    cart.held ||
    voyage.flights.up ||
    position.y ||
    motion.state.roll ||
    motion.state.hit ||
    motion.state.lunge ||
    motion.state.aiming ||
    fighting() ||
    (inside && !visit)
  )
    return;
  return counterAt(position, visit?.door.id, gear);
}
function save() {
  gear.awards({ orders, quest, voyage, collection });
  checkpoint();
}
const combat = makeCombat({
  gear,
  clear: clearVillage,
  blocked: (x1, z1, x2, z2) =>
    x1 < 450 &&
    (x1 > 200 ? behindWall : Math.max(z1, z2) > 43 ? behindRock : behindTree)(
      x1,
      z1,
      x2,
      z2,
    ),
  route: makeRoute,
});
const errand = makeErrand(
  scene,
  room,
  rig,
  quest,
  townsfolk,
  orders,
  hunts,
  combat,
);
const hud = makeHud({
  orders,
  hunts,
  quest,
  sound,
  pick(type, id) {
    orders.track(type === "order" ? id : null);
    hunts.track(type === "hunt" ? id : null);
    closePack();
  },
  cancel(type, id) {
    const task = type === "seed" ? quest : type === "hunt" ? hunts : orders;
    if (!task.cancel(id)) return;
    sound.play("quest-cancel");
    hud.refresh();
    save();
  },
});
const purse = makePurse();
const caravan = makeCaravan(combat, (merchant, amount) => {
  orders.earn(amount);
  hud.delivery(amount);
  save();
  sound.play("quest-reward");
  errand.reward(merchant, "delivery-star", 0.72);
});
const travellers = makeTravellers(scene, caravan.merchants);
const expedition = makeExpedition(scene, combat, gear, sound, save);
const voyage = makeVoyage(
  scene,
  combat,
  gear,
  p,
  sound,
  save,
  (amount) => {
    orders.earn(amount);
    hud.delivery(amount);
    sound.play("quest-reward");
  },
  relocate,
  (goal) => orbit.face(position, goal),
  cart,
);

function relocate(destination, chapter) {
  reset();
  if (!destination) {
    crossDoor(chapter);
    lobby.set(1, 0, 5.5);
    return;
  }
  if (inside) crossDoor(null);
  p.set(destination.x, 0, destination.z);
  motion.stop(Math.PI);
  orbit = followCamera(
    camera,
    chapter.sea
      ? { ...views.deep, distance: 13, portrait: 15, pitch: 0.4 }
      : chapter.pack
        ? views.deep
        : views.outdoor,
    0,
  );
  canvas.setAttribute("aria-label", chapter.name);
  canvas.classList.add("arrival");
  sound.play(chapter.sea ? "road-on" : "ascend");
}
const wild = makeActivities({
  orders,
  bram: () => townsfolk.find("Bram"),
  scene,
  p,
  cart,
  combat,
  sound,
  save,
  reset,
  relocate,
  pay(amount) {
    orders.earn(amount);
    hud.delivery(amount);
    sound.play("quest-reward");
  },
});
const troop = makeTroop(scene, combat.goblins);
const fire = makeFire(gear);
const magic = makeMagic(gear, combat, rig);
const fx = makeCombatFx(scene, combat, purse, troop.crown);
const react = makeReactions({
  combat,
  purse,
  fx,
  sound,
  hud,
  cart,
  player: p,
  motion: outside,
  shake: (amount) => orbit.jolt(amount),
  earn(streak) {
    if (streak) save();
    else orders.earn(1);
  },
  defeated(kind) {
    const moved = hunts.defeated(kind);
    if (!moved.length) return;
    hud.drawHunts(moved);
    const [{ got, count }] = moved;
    if (moved.some(hunts.done)) sound.play("quest-done");
    else sound.play("quest-tick", { pitch: 1 + (0.5 * got) / count });
    save();
  },
});
let inside = false,
  position = p,
  motion = outside;
function primary() {
  if (voyage.near || offer()) return "discover";
  if (voyage.reach) {
    if (!cart.held && (fighting() || !voyage.mail.load)) return "attack";
    return motion.primary;
  }
  if (wild.away || expedition.gate || voyage.away) return "attack";
  const s = motion.state;
  if (s.aiming || position.y || s.roll || s.hit || s.lunge || s.recoil)
    return motion.primary === "pickup" ? "attack" : motion.primary;
  // The sword stays in hand while goblins are about.
  if (fighting() && !cart.held) return "attack";
  const discover =
    motion.primary === "attack" && discoveries.near && "discover";
  if (visit)
    return Math.hypot(lobby.x - visit.exit.x, lobby.z - visit.exit.z) < 1.5
      ? "exit"
      : discover || motion.primary;
  if (!inside && !cart.held && doorAt(p)) return "enter";
  const errands =
    !cart.held &&
    quest.interaction(
      position,
      inside,
      townsfolk.farmer,
      orders.bag.length < bagSize,
    );
  return errands || job()?.mode || discover || motion.primary;
}
function fighting() {
  const foe = !inside && combat.target;
  return !!foe && Math.hypot(foe.x - p.x, foe.z - p.z) < 8;
}
const reserved = () => (quest.stage === "seeds" ? 1 : 0);
function job() {
  // Finish lifting the cart before the hand does anything else.
  if (inside || (cart.held && cart.lift < 1)) return null;
  const parcel = orders.interaction(p, townsfolk.find, cart, reserved());
  if (parcel?.mode === "hand" || parcel?.mode === "unload") return parcel;
  const hunt = hunts.interaction(p, townsfolk.find);
  return hunt?.mode === "reward" ? hunt : (parcel ?? hunt);
}
function enlist(mode) {
  const deal = hunts.exchange(mode, p, townsfolk.find);
  if (!deal) return;
  const { hunt, paid } = deal;
  if (paid) gear.add("iron");
  const person = townsfolk.find(hunt.from);
  motion.greet(Math.atan2(person.x - p.x, person.z - p.z));
  if (paid) {
    orders.earn(paid);
    townsfolk.celebrate(person);
    errand.reward(person, "delivery-star", 0.72);
    sound.play("quest-reward");
  } else sound.play("quest-accept");
  if (paid) hud.delivery(paid);
  else hud.refresh();
  save();
}
const bed = () => cart;
function trade(mode) {
  const deal = orders.exchange(mode, p, townsfolk.find, cart, reserved());
  if (!deal) return;
  const { order, paid } = deal;
  if (quest.stage === "waiting") quest.cancel();
  const person = townsfolk.find(paid ? order.to : order.from);
  motion.greet(Math.atan2(person.x - p.x, person.z - p.z));
  const mine = order.count > 1 ? bed : () => p;
  if (paid) parcels.fly(order, mine, () => person);
  else parcels.fly(order, () => person, mine);
  sound.play(
    { collect: "take", hand: "give", load: "load", unload: "unload" }[mode],
  );
  if (paid) {
    townsfolk.celebrate(person);
    errand.reward(person, "delivery-star", 0.72);
  }
  if (paid) hud.delivery(paid);
  else hud.refresh();
  save();
}
function crossDoor(door) {
  reset();
  sound.play("door");
  townsfolk.resetFocus();
  inside = !inside;
  // Save the public side of the threshold, never the room's local position.
  if (!inside) door = visit?.door;
  if (door && inside) {
    if (!interiors.has(door.id)) {
      const interior =
        door.id === "castle" ? makeRoyalRoom() : makeWorkshop(door.id);
      interiors.set(door.id, { ...interior, door });
    }
    visit = interiors.get(door.id);
    visit.reset?.();
  } else visit = null;
  Object.assign(p, door ? streetStep(door) : doorstep(2.82), { y: 0 });
  cart.avoid(p);
  lobby.set(visit?.spawn.x ?? 0, 0, visit?.spawn.z ?? 3.08);
  position = inside ? lobby : p;
  motion = inside ? insideMotion : outside;
  const heading = inside
    ? 0
    : door
      ? door.yaw + Math.PI
      : quest.stage === "seeds"
        ? -2.65
        : 0.42 - Math.PI;
  const view = visit
    ? {
        ...views.indoor,
        pitch: 0.34,
        distance: door.id === "castle" ? 6.85 : 5.35,
        portrait: door.id === "castle" ? 7.1 : 5.85,
      }
    : inside
      ? views.indoor
      : views.outdoor;
  orbit = followCamera(camera, view, heading);
  motion.stop(heading + Math.PI);
  (visit?.scene ?? (inside ? room.scene : scene)).add(rig.hero);
  canvas.setAttribute(
    "aria-label",
    visit?.door.name ?? (inside ? "Post office" : "Castle town"),
  );
  canvas.classList.add("arrival");
  save();
}
// Down into the deep roads, or back up. A held stick keeps working, and a
// cart in hand comes along.
function crossGround({ portal, deep }) {
  const to = deep ? portal.above : portal.below;
  const { x, z } = before(to, arrival);
  townsfolk.resetFocus();
  motion.aim(null);
  Object.assign(p, { x, y: 0, z });
  if (cart.held) {
    const behind = before(to, arrival - drawLength);
    cart.place(behind.x, behind.z, to.yaw);
  }
  motion.stop(to.yaw);
  lookFrom(to.yaw + Math.PI);
  canvas.classList.add("arrival");
  sound.play(deep ? "ascend" : "descend");
  save();
}
function lookFrom(heading) {
  const deep = underground(p);
  orbit = followCamera(camera, deep ? views.deep : views.outdoor, heading);
  canvas.setAttribute("aria-label", deep ? "Deep roads" : "Castle town");
}
let carried = 0;
function rideRoad() {
  const level = (boost(p) - 1) / (roadSpeed - 1);
  outside.pace =
    (1 + level * (roadSpeed - 1)) *
    (!cart.held ? (gear.current.boots?.speed ?? 1) : 1);
  if (level > 0.6 !== carried > 0.6)
    sound.play(level > 0.6 ? "road-on" : "road-off");
  carried = level;
}
canvas.onanimationend = () => canvas.classList.remove("arrival");
function fullBeside() {
  if (inside || orders.bag.length + reserved() < bagSize) return false;
  for (const { ready, name } of orders.jobs.values()) {
    const r = townsfolk.find(name);
    if (ready?.count === 1 && Math.hypot(r.x - p.x, r.z - p.z) < 2.95)
      return true;
  }
  return false;
}
function discoverItem() {
  const result = discoveries.play();
  if (!result) return;
  if (result.locked) {
    sound.play("full");
    seals.animate(
      [
        { transform: "translateX(-50%) scale(1)" },
        { transform: "translateX(-50%) scale(1.25)", background: "#ab4620" },
        { transform: "translateX(-50%) scale(1)" },
      ],
      { duration: 600 },
    );
    return;
  }
  const { item, paid } = result;
  if (!item.landmark && item.kind === "mushroom") motion.action("jump");
  else motion.greet(Math.atan2(item.x - position.x, item.z - position.z));
  if (item.landmark) sound.play("open");
  else if (item.kind === "nest") sound.animal("chicken");
  else
    sound.play(
      {
        chest: "open",
        dig: "work-soft",
        shell: "take",
        bloom: "ready",
        bell: "ring",
        stone: "work-hammer",
        mushroom: "spring",
      }[item.kind],
    );
  if (!paid) return;
  orders.earn(paid);
  hud.refresh(paid);
  album.reveal(item, paid);
  sound.play(paid > 5 ? "quest-done" : "coin-pick");
  save();
}
function use(mode) {
  if (
    wild.riding ||
    voyage.sea ||
    voyage.flights.menu ||
    (voyage.flights.up && mode !== "discover")
  )
    return;
  if (mode === "attack" || mode === "pickup" || mode === "drop") {
    // Swinging beside someone with a parcel usually means the satchel is full.
    if (mode === "attack" && fullBeside()) {
      hud.full();
      sound.play("full");
    }
    if (mode === "pickup") sound.play("cartLift");
    if (mode === "drop") sound.play("drop");
    return mode === "attack" ? strike() : motion.action(mode);
  }
  if (mode !== primary()) return;
  if (mode === "discover") {
    if (voyage.near) return voyage.use();
    const site = offer();
    if (site) {
      reset();
      markets.open(site);
      return;
    }
    return discoverItem();
  }
  if (["collect", "hand", "load", "unload"].includes(mode)) return trade(mode);
  if (mode === "accept" || mode === "reward") return enlist(mode);
  if (mode === "enter" || mode === "exit")
    return crossDoor(inside ? null : doorAt(p));
  if (quest.exchange(mode, position, inside, townsfolk.farmer)) {
    const target = inside ? desk : townsfolk.farmer;
    motion.greet(Math.atan2(target.x - position.x, target.z - position.z));
    if (!inside) {
      townsfolk.celebrate();
      orders.earn(10);
      sound.play("medal");
    } else sound.play("take");
    errand.exchanged(mode);
    if (inside) hud.refresh();
    else hud.delivery(10);
    save();
  }
}
function strike() {
  const { slam } = motion.state;
  motion.action("attack");
  if (!slam && motion.state.slam) sound.play("slam-fall");
}
// Holding the sword without dragging aims at the nearest goblin, or the
// way the courier is walking.
function holdAim() {
  if (wild.riding || voyage.sea || voyage.flights.up || voyage.flights.menu)
    return;
  const foe = !inside && combat.target;
  if (foe) return motion.aim(Math.atan2(foe.x - p.x, foe.z - p.z));
  const [x, z] = direction(
    dx + keys.has("KeyD") - keys.has("KeyA"),
    dy + keys.has("KeyS") - keys.has("KeyW"),
    orbit.yaw,
  );
  motion.aim(Math.hypot(x, z) > 0.2 ? Math.atan2(x, z) : motion.state.facing);
}
function letGo() {
  if (!motion.release()) return false;
  sound.play("lunge");
  return true;
}
let swordKey = 0;
function charge(t) {
  const button = $("#attack");
  for (const v of pointers.values())
    if (v.type === "attack" && v.primary === "attack" && !v.aimed)
      if (t - v.start > 240) holdAim();
  if (keys.has("KeyJ") && t - swordKey > 300 && primary() === "attack")
    holdAim();
  const level = motion.state.charge;
  button.classList.toggle("charging", level > 0);
  if (level >= 1 && !button.classList.contains("ready"))
    sound.play("charge-ready");
  button.classList.toggle("ready", level >= 1);
  button.style.setProperty("--charge", level);
}
let lastMode;
function updatePrimary() {
  const mode = primary();
  if (mode === lastMode) return;
  lastMode = mode;
  const button = $("#attack");
  if (mode === "attack") delete button.dataset.mode;
  else button.dataset.mode = mode;
  button.setAttribute(
    "aria-label",
    {
      attack: "Attack",
      pickup: "Pick up cart",
      drop: "Drop cart",
      enter: "Enter " + (doorAt(p)?.name ?? "post office"),
      exit: "Leave " + (visit?.door.name ?? "post office"),
      take: "Take seed pouch",
      give: "Give seeds to Barley",
      collect: "Take the parcel",
      hand: "Deliver the parcel",
      load: "Load the cart",
      unload: "Deliver the cartload",
      accept: "Accept the challenge",
      reward: "Collect the reward",
      discover: "Explore sparkling object",
    }[mode],
  );
}
const picker = new T.Raycaster();
function greetIfTouched(e) {
  if (voyage.near) return voyage.use();
  if (voyage.away) return;
  const mode = primary();
  if (errand.touched(e)) {
    if (
      mode === errand.action ||
      (/^(good|foe)-/.test(errand.icon) && job()?.mode === mode)
    )
      use(mode);
    else if ($("#jump").classList.contains("prompt")) motion.action("jump");
    else if (errand.next) orbit.face(position, errand.next);
    return;
  }
  picker.setFromCamera(
    {
      x: (e.clientX / innerWidth) * 2 - 1,
      y: 1 - (e.clientY / innerHeight) * 2,
    },
    camera,
  );
  const find = discoveries.touched(picker, position);
  if (find && !fighting() && !cart.held) {
    if (find === discoveries.near && (mode === "discover" || mode === "pickup"))
      return discoverItem();
    orbit.face(position, find);
    return;
  }
  if (
    picker
      .intersectObject(rig.hero)
      .some(({ object }) => object.visible && object.parent.visible)
  )
    motion.greet(orbit.yaw);
  else if (inside) {
    if (
      mode === "take" &&
      picker.ray.distanceToPoint(new T.Vector3(desk.x, 1.39, desk.z)) < 0.78
    )
      use(mode);
  } else {
    const nearby = animals.tap(picker) || townsfolk.tap(picker);
    if (nearby) sound.play("greet", { pitch: 0.85 + Math.random() * 0.4 });
  }
}
let dx = 0,
  dy = 0;
function reset() {
  keys.clear();
  pointers.clear();
  dx = dy = 0;
  motion.aim(null);
  stick.removeAttribute("style");
  stick.firstElementChild.removeAttribute("style");
  $("#attack").classList.remove("held");
}
function action(type) {
  if (wild.riding) return;
  if (type === "bag") {
    // The same touch that closed the satchel can arrive again as a click.
    if (dialog.open || performance.now() - closedAt < 400) return;
    reset();
    save();
    hud.refresh();
    wardrobe.refresh();
    dialog.showModal();
    sound.play("open");
    return;
  }
  if (
    voyage.sea ||
    (voyage.flights.up && type !== "attack") ||
    voyage.flights.menu
  )
    return;
  if (type === "attack") use(primary());
  else motion.action(type);
}
// Close as soon as the finger lifts, even if it slid a little, and on a
// tap anywhere outside the satchel.
let closedAt = -Infinity;
function closePack() {
  if (!dialog.open) return;
  closedAt = performance.now();
  dialog.close();
  if (wild.away) outside.pace = gear.current.boots?.speed ?? 1;
  motion.outfit = gear.current;
  hud.refresh();
  sound.play("close");
}
$("#close").onpointerup = $("#close").onclick = closePack;
let outsidePack = false;
dialog.onpointerdown = (e) => (outsidePack = e.target === dialog);
dialog.onpointerup = (e) => {
  if (outsidePack && e.target === dialog) closePack();
};
dialog.oncancel = () => (closedAt = performance.now());
$("#bag").onclick = () => action("bag");
window.onpointerdown = (e) => {
  sound.unlock();
  if (
    dialog.open ||
    voyage.flights.menu ||
    wild.riding ||
    e.target.closest(
      "#workAction,#voyage,#homeward,#reachMap,#reachAtlas,#flights",
    )
  )
    return;
  const x = e.clientX,
    y = e.clientY,
    type =
      e.target.closest("button")?.id ||
      (x < innerWidth / 2 ? "move" : "camera");
  if (type === "bag" || [...pointers.values()].some((v) => v.type === type))
    return;
  e.target.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, {
    x,
    y,
    type,
    start: e.timeStamp,
    distance: 0,
    primary: primary(),
  });
  if (type === "move")
    Object.assign(stick.style, {
      left: x + "px",
      top: y + "px",
      opacity: 0.85,
    });
  if (type === "attack") $("#attack").classList.add("held");
  if (!voyage.sea && (type === "jump" || type === "roll")) action(type);
};
window.onpointermove = (e) => {
  const v = pointers.get(e.pointerId);
  if (!v) return;
  const x = e.clientX - v.x,
    y = e.clientY - v.y;
  v.distance = Math.max(v.distance, Math.hypot(x, y));
  if (v.type === "camera") {
    if (v.distance < 6) return;
    townsfolk.cancel();
    orbit.orbit(x, y);
    v.x = e.clientX;
    v.y = e.clientY;
  }
  if (v.type === "move") {
    if (v.distance < 6) return;
    const r = stick.clientWidth * 0.37;
    [dx, dy] = direction(x / r, y / r, 0);
    stick.firstElementChild.style.transform =
      "translate(" + dx * r + "px," + dy * r + "px)";
  }
  if (v.type === "attack" && v.primary === "attack") {
    v.aimed = Math.hypot(x, y) > 12;
    if (v.aimed) motion.aim(orbit.yaw + Math.atan2(x, y));
  }
};
window.onpointerup = window.onpointercancel = (e) => {
  const v = pointers.get(e.pointerId);
  if (!v) return;
  pointers.delete(e.pointerId);
  if (
    (v.type === "move" || v.type === "camera") &&
    e.type === "pointerup" &&
    !pointers.size &&
    v.distance < 6 &&
    e.timeStamp - v.start < 450
  )
    greetIfTouched(e);
  if (v.type === "move") {
    dx = dy = 0;
    stick.removeAttribute("style");
    stick.firstElementChild.removeAttribute("style");
  }
  if (v.type === "attack") {
    const lunged = e.type === "pointerup" && letGo();
    motion.aim(null);
    $("#attack").classList.remove("held");
    if (lunged) return;
    // A drag that started with the sword must never pick up a cart in passing.
    if (e.type === "pointerup") use(v.primary);
  }
};
onkeydown = (e) => {
  sound.unlock();
  if (voyage.flights.menu) {
    if (e.code === "Escape") voyage.flights.close();
    return;
  }
  if (dialog.open || e.repeat) return;
  if (e.code === "KeyE") return wild.press();
  if (wild.riding) return;
  keys.add(e.code);
  const type = {
    Space: "jump",
    KeyJ: "attack",
    KeyB: "bag",
    ShiftLeft: "roll",
  }[e.code];
  if (type) {
    e.preventDefault();
    if (type === "attack") swordKey = performance.now();
    action(type);
  }
};
onkeyup = (e) => {
  keys.delete(e.code);
  if (e.code === "KeyJ" && !letGo()) motion.aim(null);
};
onblur = () => {
  reset();
  save();
};
document.onvisibilitychange = () => {
  onblur();
  last = performance.now();
  needsFrame = true;
  if (document.hidden) sound.pause();
  else sound.resume();
};
addEventListener("pagehide", save);
start(p, cart, quest, orders, hunts, collection, gear, expedition, voyage, wild)
  .catch(() => ($("#status").textContent = "Playing locally"))
  .finally(() => {
    hud.refresh();
    gear.awards({ orders, quest, voyage, collection });
    gear.notify = wardrobe.reward;
    album.sync();
    if (voyage.away) voyage.start();
    else if (underground(p)) lookFrom(0);
  });
setInterval(save, 2500);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js");
let last = performance.now(),
  cartX = cart.x,
  cartZ = cart.z;
function frame(t) {
  const real = dialog.open ? 0 : T.MathUtils.clamp((t - last) / 1000, 0, 0.05);
  last = t;
  // The satchel is DOM UI. Redraw the frozen scene only for a resize.
  if (document.hidden || (dialog.open && !needsFrame)) return;
  needsFrame = false;
  // Everything holds still for an instant when a blow connects.
  const dt = real * react.pace(real);
  if (real) charge(t);
  // A stationary finger at the end of a camera drag is still controlling it.
  for (const v of pointers.values())
    if (v.type === "camera" && v.distance >= 6) orbit.holdOrbit();
  motion.target = inside ? null : combat.target;
  if (voyage.away) {
    const pace = voyage.reach ? voyage.mail.pace : 1.28;
    outside.pace = voyage.sea
      ? 2.75
      : cart.held
        ? pace
        : (pace * (gear.current.boots?.speed ?? 1)) / 1.28;
  }
  if (wild.away) outside.pace = gear.current.boots?.speed ?? 1;
  motion.outfit = gear.current;
  const swing = motion.state.swing;
  const flights = voyage.flights;
  const x = dx + keys.has("KeyD") - keys.has("KeyA"),
    z = dy + keys.has("KeyS") - keys.has("KeyW");
  if (wild.riding) {
    motion.stop(Math.PI);
    motion.state.time += dt;
  } else if (flights.up) {
    motion.stop(flights.heading);
    motion.state.time += dt;
    flights.advance(dt, motion.state.time, x, z, orbit.yaw, motion.state);
  } else if (!flights.menu) motion.advance(dt, x, z, orbit.movementYaw(x, z));
  fire(
    visit?.scene ?? (inside ? room.scene : scene),
    position,
    real,
    motion.state,
    swing,
  );
  if (!voyage.away && !cart.held && !motion.state.roll && (!inside || visit))
    discoveries.avoid(position, visit?.clear ?? clearVillage);
  if (
    dt &&
    !voyage.away &&
    motion.state.speed > 0.05 &&
    !cart.held &&
    !position.y &&
    (visit
      ? visit.leaving(lobby)
      : quest.cross(position, inside) || (!inside && doorAt(p, true)))
  )
    crossDoor(inside ? null : doorAt(p, true));
  wild.update(dt, motion.state.time, inside, visit, motion.state, position);
  if (!inside) {
    if (!voyage.away && !wild.away) {
      const destination = dt && expedition.travel(p, cart);
      if (destination) {
        const { x, z, heading, name } = destination;
        p.set(x, 0, z);
        motion.stop(heading + Math.PI);
        lookFrom(heading);
        canvas.setAttribute("aria-label", name);
        canvas.classList.add("arrival");
        sound.play(expedition.gate ? "descend" : "ascend");
        save();
      }
      const way = dt && !expedition.gate && !position.y && crossing(p);
      if (way) crossGround(way);
      rideRoad();
      if (!expedition.gate) caravan.advance(dt, p, cart, motion.state);
      expedition.update(dt, p, motion.state.time);
    }
    if (!flights.up && !wild.riding) {
      combat.advance(dt, p, motion.state, cart);
      purse.advance(dt, p, clearVillage, !combat.target);
      react.update();
    }
  }
  voyage.update(
    dt,
    motion.state.time,
    position,
    visit,
    inside,
    expedition.gate || wild.away,
    orbit.yaw,
    motion.state.facing,
  );
  document.body.classList.toggle("sailing", !!voyage.sea || flights.moving);
  document.body.classList.toggle("skywalk", flights.up);
  $("#jump").disabled = $("#roll").disabled = cart.held || !!voyage.sea;
  const elevation =
    ground(position.x, position.z) + flights.alt + (wild.riding ? 0.22 : 0);
  rig.hero.position.set(
    position.x,
    elevation +
      position.y +
      (voyage.sea ? 0.66 + 0.12 * Math.sin(motion.state.time * 2.8) : 0),
    position.z,
  );
  const onFoot =
    !inside && !flights.up && !flights.menu && !voyage.sea && !cart.held;
  orbit.assist(
    position,
    onFoot ? combat.contact : null,
    real,
    motion.state,
    onFoot,
  );
  orbit.update(
    position,
    real,
    elevation,
    inside ? 0 : cart.lift,
    flights.moving ? 1 : 0,
    flights.glide,
  );
  discoveries.update(dt, position, camera, visit, inside);
  markets.update(p, motion.state.time, voyage.near ? null : offer());
  wardrobe.combatIcon(position.y > 0);
  updatePrimary();
  showSeals();
  if (inside) {
    camera.updateMatrixWorld();
    if (visit) visit.update(camera, motion.state.time, lobby);
    else room.update(camera, motion.state.time);
  } else {
    for (const name of orders.advance(dt, townsfolk.present)) {
      const r = townsfolk.find(name);
      sound.play("ready", { distance: Math.hypot(r.x - p.x, r.z - p.z) });
    }
    hunts.advance(dt, quest.stage === "delivered" && orders.delivered >= 3);
    townsfolk.update(dt);
    animals.update(dt);
    parcels.update(dt, p);
    travellers(p, camera, motion.state.time);
    troop.update(dt, camera, p);
    fx.update(real, p, motion.state.time);
    updateStreet(
      p,
      camera,
      motion.state.time,
      cart.held,
      wild.sky ?? voyage.sky,
    );
  }
  cart.load = voyage.reach
    ? voyage.mail.load
    : cart.firewood
      ? { good: "wood", count: cart.firewood }
      : orders.load;
  const travel = Math.hypot(cart.x - cartX, cart.z - cartZ);
  cartX = cart.x;
  cartZ = cart.z;
  sound.update(dt, {
    state: motion.state,
    inside,
    hauling: cart.held,
    cartSpeed: dt && travel < 2 ? travel / dt : 0,
    x: p.x,
    z: p.z,
    charge: motion.state.charge,
    boost: inside ? 0 : carried,
    danger: inside ? 0 : combat.danger,
  });
  const grips =
    !inside &&
    drawCart(cart, p, motion.state.time, camera, primary() === "pickup");
  pose(rig, voyage.sea ? { ...motion.state, speed: 0 } : motion.state, grips);
  if (flights.glide) {
    const g = flights.glide;
    rig.root.rotation.z = g.bank * 0.72;
    rig.torso.rotation.x = 0.38 + g.tilt * 0.15;
    rig.head.rotation.x = -0.26;
    for (const [i, limb] of rig.limbs.entries()) {
      limb.shoulder.rotation.set(-1.55, 0, (i ? 1 : -1) * 0.25);
      limb.elbow.rotation.x = -0.58;
      limb.hip.rotation.x = 0.63 + i * 0.11;
      limb.knee.rotation.x = 0.5;
    }
  }
  if (
    !wild.away &&
    !expedition.gate &&
    !voyage.away &&
    !(visit?.door.id === "castle" && voyage.journey.ready())
  )
    errand.update(dt, inside, position, camera, cart, visit, wild.goal);
  else $("#guide").hidden = true;
  rig.root.visible = inside || flights.up || !combat.invisible;
  cloak.visible = !inside && !flights.up && combat.invisible;
  const { sword, staff: wandGear } = gear.current;
  lightning.visible = !!sword;
  staff.visible = !!wandGear;
  if (sword) lightning.material.color.set(sword.color);
  if (wandGear) flame.material.color.set(wandGear.color);
  magic(visit?.scene ?? (inside ? room.scene : scene), motion.state, dt);
  effects(motion.state, dt, sword);
  renderer.render(visit?.scene ?? (inside ? room.scene : scene), camera);
}
renderer.setAnimationLoop(frame);
