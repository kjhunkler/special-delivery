import { origin, distance } from "./map.js";
import { group, cone, box, bake, piece } from "../model.js";
import { OctahedronGeometry, MeshBasicMaterial } from "three";
export const keeps = [
  "Wraithgate",
  "Glass Tomb",
  "Ember Watch",
  "Drowned Court",
  "Thorn Crypt",
  "Hollow Peak",
].map((name, i) => {
  const a = ((i + 0.5) * Math.PI) / 3;
  return {
    name,
    id: i,
    x: origin + Math.round(87 * Math.sin(a)),
    z: -Math.round(87 * Math.cos(a)),
    reward: 125 + 25 * i,
  };
});
const pack = ["scrapper", "guard", "slinger", "scrapper", "guard"];
export function makeKeeps(army, p, sound, pay, save) {
  let active,
    king = false,
    seals = 0;
  const cooldown = keeps.map(() => 0);
  return {
    get seals() {
      return seals;
    },
    get active() {
      return active;
    },
    resting: (k) => cooldown[k.id] > 0,
    snapshot: () => ({ seals, cooldown: cooldown.slice() }),
    restore(s) {
      seals = Number.isInteger(s?.seals) ? s.seals & 63 : 0;
      for (const k of keeps) {
        const n = s?.cooldown?.[k.id];
        cooldown[k.id] = Number.isFinite(n) ? Math.min(90, Math.max(0, n)) : 0;
      }
    },
    reset() {
      active = undefined;
      king = false;
    },
    update(dt) {
      for (const k of keeps)
        if (cooldown[k.id] > 0 && distance(p, k) > 35)
          cooldown[k.id] = Math.max(0, cooldown[k.id] - dt);
      if (active && distance(p, active) > 39) {
        army.clear();
        this.reset();
      }
      if (!active) {
        active = keeps.find((k) => !this.resting(k) && distance(p, k) < 29);
        if (!active) return;
        const list = Array.from(
          { length: 8 + active.id },
          (_, i) => pack[(i + active.id) % pack.length],
        );
        army.spawn(list, "bone", p, false, active.x, active.z);
        sound.play("growl-pack");
      }
      let foes = army.crew.filter((g) => g.act !== "gone");
      if (!foes.length) {
        if (king) {
          const id = active.id;
          const before = seals;
          seals |= 1 << id;
          cooldown[id] = 90;
          const reward =
            active.reward + (before !== 63 && seals === 63 ? 500 : 0);
          this.reset();
          pay(reward);
          sound.play("medal");
          save();
          return;
        }
        king = true;
        army.spawn(["brute"], "bone", p, false, active.x, active.z);
        sound.play("growl-pack");
        foes = [army.crew[0]];
      }
      return {
        name: active.name + " · " + active.reward + " 🪙",
        label: king
          ? "Defeat the Bone King"
          : "Skeletons left · " + foes.length,
        target: foes.reduce((a, b) =>
          distance(p, a) < distance(p, b) ? a : b,
        ),
      };
    },
  };
}
export function buildKeeps(root) {
  const stone = 0x564967,
    trim = 0x90809b,
    gem = new OctahedronGeometry(),
    glow = new MeshBasicMaterial({ vertexColors: true });
  return keeps.map((k) => {
    const o = group(root, k.x, 0, k.z);
    const accent = [0x8895d5, 0xa45adb, 0xbd452b, 0x267485, 0xb04571, 0x3f8164][
      k.id
    ];
    cone(o, 0x736680, 0, -0.06, 0, 24, 0.2, 1, 20);
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8,
        x = 22 * Math.sin(a),
        z = 22 * Math.cos(a),
        h = i % 2 ? 3.4 : 7;
      if (i % 4 === 0) continue;
      cone(o, stone, x, h / 2, z, 1.42, h, 0.84, 8);
      cone(o, trim, x, h, z, 1.54, 0.46, 1, 8);
      cone(o, accent, x, h + 1.4, z, 1.64, 2.7 + (k.id % 3));
      if (i % 2 === 0) {
        box(o, accent, x * 0.94, 4, z * 0.94, 1.81, 4, 0.15).rotation.y = a;
        piece(o, gem, 0xffcf77, x * 0.929, 4, z * 0.929, 0.44, 0.81, 0.44);
      }
      for (let j = 0; j < 4; j++)
        box(
          o,
          trim,
          x + Math.sin(j * 1.57),
          h + 0.5,
          z + Math.cos(j * 1.57),
          0.6,
          0.86,
          0.6,
        );
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      box(
        o,
        trim,
        12 * Math.sin(a),
        0.08,
        12 * Math.cos(a),
        4,
        0.13,
        0.58,
      ).rotation.y = a;
    }
    bake(o);
    const crystal = group(o, 0, 8);
    piece(crystal, gem, 0xe796ff, 0, 0, 0, 1.21, 2.43, 1.21);
    for (let i = 0; i < 6; i++)
      piece(
        crystal,
        gem,
        0x7cf8ff,
        2.6 * Math.sin(i * 1.047),
        0,
        2.6 * Math.cos(i * 1.047),
        0.38,
        0.9,
        0.38,
      );
    bake(crystal).material = glow;
    return (p, time, forts) => {
      o.visible = distance(p, k) < 130;
      crystal.visible = !forts.resting(k);
      crystal.rotation.y = time * 0.8;
      crystal.position.y = 8 + 0.6 * Math.sin(time * 2);
    };
  });
}
