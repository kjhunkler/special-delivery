import { abroad, clearVoyage } from "../voyage/route.js";
import { links, radius } from "../road/map.js";

// The four expeditions reuse an isolated play space beyond the deep roads.
export const center = 500;
export const inTrial = (p) => p.x > 450;
const lands = {
  marsh: [
    "Mist Court",
    "ring",
    "Invisibility Ring",
    0x3adfc7,
    "brute",
    ["bomber", "guard", "scrapper"],
    [1, 0, 2],
  ],
  farm: [
    "Harvest Hollow",
    "boots",
    "Quick Boots",
    0xffb742,
    "colossus",
    ["roller", "scrapper", "slinger"],
    [0, 2, 1],
  ],
  forest: [
    "Storm Keep",
    "sword",
    "Lightning Sword",
    0x69baff,
    "brute",
    ["guard", "slinger", "scrapper"],
    [2, 1, 0],
  ],
  peaks: [
    "Ember Vault",
    "staff",
    "Fire Staff",
    0xff6743,
    "colossus",
    ["roller", "hurler", "crystal"],
    [2, 0, 1],
  ],
};
export const gates = links.map((l) => {
  const [name, key, prize, color, boss, foes, sequence] = lands[l.name];
  const x = l.x + l.d * l.dx,
    z = l.z + l.d * l.dz;
  return {
    name,
    key,
    prize,
    color,
    boss,
    foes,
    sequence,
    x,
    z,
    sin: x / radius,
    cos: z / radius,
    tunnel: l.name === "peaks" || l.name === "forest",
    breed: { farm: "corn", marsh: "bog" }[l.name],
  };
});
export function along(g, p) {
  const x = p.x - g.x,
    z = p.z - g.z;
  return { side: x * g.cos - z * g.sin, out: x * g.sin + z * g.cos };
}
export function approach(p, margin = 2.2) {
  if (Math.hypot(p.x, p.z) < 128 || inTrial(p)) return;
  return gates.find((g) => {
    const { side, out } = along(g, p);
    return Math.abs(side) < margin && out >= 2 && out <= 13;
  });
}
export function clearFrontier(p, r) {
  if (abroad(p)) {
    clearVoyage(p, r);
    return true;
  }
  if (inTrial(p)) {
    const k = Math.max(1, Math.hypot(p.x - center, p.z) / (16 - r));
    p.x = center + (p.x - center) / k;
    p.z /= k;
    return true;
  }
  const g = approach(p, 2.65);
  if (!g) return false;
  const { side, out } = along(g, p);
  if (out <= 3.75 - r) return false;
  const a = Math.max(r - 2.2, Math.min(2.2 - r, side)),
    b = Math.min(out, 11 - r);
  // The cart checks clearances by exact equality, so leave open points alone.
  if (a === side && b === out) return true;
  p.x = g.x + b * g.sin + a * g.cos;
  p.z = g.z + b * g.cos - a * g.sin;
  return true;
}
export const pads = [
  [-5, 3],
  [0, -3],
  [5, 3],
];
export function trial(g, replay = false) {
  let step = 0,
    last = -1,
    wave = 0;
  return {
    phase: "puzzle",
    replay,
    get step() {
      return step;
    },
    get wave() {
      return wave;
    },
    touch(p) {
      if (this.phase !== "puzzle") return;
      const i = pads.findIndex(
        ([x, z]) => Math.hypot(p.x - center - x, p.z - z) < 1.6,
      );
      if (i === last) return;
      last = i;
      if (i < 0 || p.y > 0.25) {
        last = -1;
        return;
      }
      const correct = i === g.sequence[step];
      step = correct ? step + 1 : 0;
      if (step === 3) this.phase = "battle";
      return correct ? "quest-tick" : "full";
    },
    next() {
      if (this.phase !== "battle") return;
      if (wave === 3) {
        this.phase = "boss";
        return [g.boss];
      }
      wave++;
      return Array.from({ length: 6 }, (_, i) => g.foes[(i + wave) % 3]);
    },
  };
}
