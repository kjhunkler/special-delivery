import { kinds } from "../combat/foes.js";
// The four short ids remain the keys to the voyage. Owning a variant never
// completes a trial. Slots and item ids are also used by local saves.
export const swingSeconds = 0.36,
  chargeSeconds = 0.85;
export const slots = ["sword", "staff", "ring", "boots"];
export const catalog = {};
function item(slot, id, name, color, tip, hint, stats = {}) {
  const index = Object.values(catalog).filter((i) => i.slot === slot).length;
  catalog[id] = { slot, id, name, color, tip, hint, index, ...stats };
}
item(
  "sword",
  "sword",
  "Lightning Sword",
  "#51e7ff",
  "Arcs to a second foe",
  "Defeat Storm Keep",
  { element: "spark", power: 1, chain: 1 },
);
item(
  "sword",
  "iron",
  "Iron Cleaver",
  "#ff975a",
  "Slow swings break shields",
  "Turn in a hunt",
  { power: 2, rate: 0.68, charge: 1.2, breaker: true },
);
item(
  "sword",
  "rime",
  "Rime Needle",
  "#87baff",
  "Fast cuts freeze on the third hit",
  "Find the pearl behind the waterfall",
  { element: "ice", power: 1, rate: 1.4, charge: 1.32 },
);
item(
  "sword",
  "sun",
  "Sunbreaker",
  "#ffcc44",
  "Heavy cuts and a blazing lunge",
  "Conquer all six Reach forts",
  { element: "light", power: 2, rate: 0.8, charge: 1.55, charged: 7 },
);

item(
  "staff",
  "staff",
  "Fire Staff",
  "#ff692e",
  "Burst of fire • wide stun",
  "Defeat Ember Vault",
  { element: "fire", power: 3, radius: 5, stun: 1.8 },
);
item(
  "staff",
  "storm",
  "Stormcaller",
  "#5df5ff",
  "Stuns and chains up to three times",
  "Collect three sky castle stars",
  { element: "spark", power: 2, radius: 3.7, stun: 2.5, chain: 3 },
);
item(
  "staff",
  "lava",
  "Caldera",
  "#ff4528",
  "Molten pool burns for 5s",
  "Find four Deep Roads keepsakes",
  { element: "fire", power: 2, radius: 3.6, field: 5 },
);
item(
  "staff",
  "ice",
  "Winterglass",
  "#8cafff",
  "Wide freeze for 3.5s • low damage",
  "Find three mountain keepsakes",
  { element: "ice", power: 1, radius: 6, stun: 3.5 },
);

item(
  "ring",
  "ring",
  "Invisibility Ring",
  "#5dffd4",
  "Vanish and confuse pursuers",
  "Defeat Mist Court",
);
item(
  "ring",
  "blink",
  "Comet Ring",
  "#b199ff",
  "Dodge 65% farther",
  "Search three goblin tents",
  { stride: 1.65 },
);
item(
  "ring",
  "nova",
  "Dawn Halo",
  "#ffe56e",
  "Burst of light at takeoff",
  "Claim Wraithgate in the Reach",
  { element: "light", power: 2, radius: 3.2 },
);
item(
  "ring",
  "snow",
  "Snowdrop",
  "#90dfff",
  "Freeze nearby foes on landing",
  "Find the rune stones in Lantern Marsh",
  { element: "ice", radius: 3.4, stun: 1.45 },
);

item(
  "boots",
  "boots",
  "Quick Boots",
  "#ffbb41",
  "Run 28% faster",
  "Defeat Harvest Hollow",
  { speed: 1.28 },
);
item(
  "boots",
  "wing",
  "Cloudsteps",
  "#8bdaff",
  "Tap jump again in midair",
  "Deliver the farmer’s seeds",
  { jumps: 2 },
);
item(
  "boots",
  "post",
  "Post Boots",
  "#ff8861",
  "Run 12% faster",
  "Finish two town orders",
  { speed: 1.12 },
);
item(
  "boots",
  "sky",
  "Skydancers",
  "#e8afff",
  "Double jump • run 15% faster",
  "Deliver four parcels in the Reach",
  { speed: 1.15, jumps: 2 },
);

item(
  "sword",
  "cinder",
  "Cinderbrand",
  "#ff7246",
  "Charged lunges erupt on contact",
  "Copper’s forge · west side of town",
  {
    power: 1,
    rate: 1.12,
    charge: 0.82,
    charged: 4,
    element: "fire",
    radius: 2.5,
    price: 90,
  },
);
item(
  "sword",
  "gust",
  "Gale Saber",
  "#6fffd5",
  "Very fast charge • long reach • light cuts",
  "Echo lock inside the Star tower",
  { power: 0.8, rate: 1.48, charge: 0.49, charged: 3, reach: 2.3 },
);
item(
  "staff",
  "well",
  "Void Lantern",
  "#d78bff",
  "Draws foes inward for 3s",
  "Frostspire · southeast stall",
  { power: 2, radius: 5, field: 3, stun: 0.5, price: 280 },
);
item(
  "staff",
  "flare",
  "Starfall",
  "#fff376",
  "Searing close-range blast throws foes back",
  "Echo lock southwest of Rosewood square",
  { power: 6, radius: 2.8, element: "light" },
);
item(
  "ring",
  "ash",
  "Cinder Coil",
  "#ff853a",
  "Leave a burning patch for 3s",
  "Glass garden · east side of town",
  { power: 1, radius: 1.85, field: 3, element: "fire", price: 65 },
);
item(
  "ring",
  "shock",
  "Thunder Loop",
  "#71ffe6",
  "Zap foes along the roll",
  "Echo lock southwest of the Deep Roads crystal",
  { power: 1.5, radius: 1.75, element: "spark", stun: 0.75 },
);
item(
  "boots",
  "rush",
  "Race Boots",
  "#73ff9f",
  "Run 44% faster • short rolls",
  "Farmland · west of the carrot field",
  { speed: 1.44, stride: 0.72, price: 120 },
);
item(
  "boots",
  "leap",
  "Moonwalkers",
  "#ffeeb6",
  "Triple jump • run 10% slower",
  "Echo lock on the first marsh island by the town gate",
  { speed: 0.9, jumps: 3 },
);

export const all = Object.values(catalog);
export function equipped(gear, slot) {
  return gear?.current?.[slot] ?? (gear?.has(slot) ? catalog[slot] : undefined);
}
export class Armory extends Set {
  current = {};
  add(id) {
    const piece = Object.hasOwn(catalog, id) && catalog[id];
    if (!piece || this.has(id)) return this;
    super.add(id);
    if (!this.current[piece.slot] || id === piece.slot) this.equip(id);
    this.notify?.(piece);
    return this;
  }
  equip(id) {
    if (!this.has(id)) return false;
    const piece = catalog[id];
    this.current[piece.slot] = piece;
    return true;
  }
  buy(id, wallet) {
    const i = Object.hasOwn(catalog, id) && catalog[id];
    if (
      !i?.price ||
      this.has(id) ||
      !Number.isSafeInteger(wallet.coins) ||
      wallet.coins < i.price
    )
      return false;
    wallet.earn(-i.price);
    this.add(id);
    this.equip(id);
    return true;
  }
  restore(ids, selected) {
    if (Array.isArray(ids))
      for (const id of ids) if (typeof id === "string") this.add(id);
    if (Array.isArray(selected)) for (const id of selected) this.equip(id);
  }
  selected() {
    return Object.values(this.current).map((i) => i.id);
  }
  awards({ orders, quest, voyage, collection }) {
    const found = collection.snapshot().found;
    const count = (area) =>
      found.filter((k) => k.startsWith(area + "-")).length;
    const seals = voyage.forts.seals;
    const stars = voyage.flights.stamps.toString(2).split("1").length - 1;
    if (quest.stage === "delivered") this.add("wing");
    if (orders.delivered >= 2) this.add("post");
    if (voyage.mail.done >= 4) this.add("sky");
    if (seals & 1) this.add("nova");
    if (seals === 63) this.add("sun");
    if (stars >= 3) this.add("storm");
    if (found.includes("peaks-6")) this.add("rime");
    if (found.includes("marsh-2")) this.add("snow");
    if (count("forest") >= 3) this.add("blink");
    if (count("peaks") >= 3) this.add("ice");
    if (count("caves") >= 4) this.add("lava");
  }
}

export const matchups = {
  spark: ["golem", "bone"],
  fire: ["goblin", "golem"],
  ice: ["golem", "goblin"],
  light: ["bone", "goblin"],
};
export function affinity(element, g) {
  if (g.breed === "zombie")
    return element === "light" || element === "fire"
      ? 1.6
      : element === "ice"
        ? 0.75
        : 1;
  const family = g.breed === "bone" ? "bone" : kinds[g.kind]?.family;
  const pair = matchups[element];
  return !pair ? 1 : family === pair[0] ? 1.6 : family === pair[1] ? 0.75 : 1;
}
