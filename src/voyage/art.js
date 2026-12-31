import * as T from "three";
import { box, rock, cone, group, bake, form, piece } from "../model.js";

const gold = 0xffbd44,
  milk = 0xfff1cb,
  wood = 0x723a30,
  roof = 0xc24635,
  ink = 0x313051,
  jade = 0x128b86;
const crystal = new T.OctahedronGeometry();
const hoop = new T.TorusGeometry(1.6, 0.21, 8, 36);
const glow = new T.MeshBasicMaterial({ vertexColors: true });
const sides = [-1, 1];
const { sin, cos } = Math;
const palettes = {
  gold: [0x9cc858, 0x408445, 0xffb233, 0x83cffe],
  pine: [0x547849, 0x215e52, 0x3c906b, 0x83c7c7],
  rust: [0xbf944e, 0x995537, 0xde6334, 0xffcf92],
  coast: [0x99c275, 0x188764, 0x50bd6f, 0x6cccff],
  palm: [0xf0ce82, 0x11847c, 0x66bd51, 0x66d4fc],
  city: [0xd7ae8a, 0x478ea4, 0x3373a8, 0xffc485],
  lava: [0x824b49, 0x462f44, 0xf54c15, 0xf69261],
  violet: [0x846dac, 0x583783, 0xde77c7, 0xbd9cff],
  snow: [0xb8deef, 0x4b789c, 0xf4ffff, 0x92bced],
  night: [0x504669, 0x302742, 0xab52ce, 0x32285e],
  dawn: [0xffd99a, 0x358779, 0xff9179, 0xffad89],
  blue: [0x199fc9, 0x387d85, 0x4dca6d, 0x65cbff],
  storm: [0x196492, 0x45475e, 0x8e8d91, 0x6b82af],
};
export function palm(o, x, z) {
  cone(o, wood, x, 2, z, 0.29, 4, 0.6, 8);
  for (let j = 0; j < 7; j++) {
    const a = j * 0.897;
    rock(
      o,
      j % 2 ? 0x129463 : 0x62be60,
      x + sin(a) * 1.2,
      4 + 0.3 * sin(j * 5),
      z + cos(a) * 1.2,
      0.57,
      0.23,
      1.9,
    ).rotation.set(0.28 * sin(j * 5), a, 0, "YXZ");
  }
}
export function tower(o, x, z, h, color) {
  cone(o, milk, x, h / 2, z, 2.25, h, 0.74, 12);
  for (let i = 1; i < 4; i++)
    cone(o, color, x, (h * i) / 4, z, 2.32 - 0.145 * i, 0.42, 1, 12);
  cone(o, ink, x, h, z, 2.2, 0.46, 1);
  cone(o, gold, x, h + 1, z, 1.34, 1.7, 1);
  cone(o, color, x, h + 2.55, z, 2.1, 2, 0);
  box(o, wood, x, h + 4.6, z, 0.12, 3, 0.12);
  box(o, gold, x + 1, h + 5.5, z, 2, 0.81, 0.12);
}
export function house(o, x, z, h, c, city) {
  const s = Math.sign(x);
  box(o, milk, x, h / 2, z, 6, h, 8);
  box(o, wood, x, 0.4, z, 6.2, 0.8, 8.2);
  for (let k = 0; k < 5; k++)
    box(o, c, x, h + 0.28 + k * 0.51, z, 7.1 - k * 1.31, 0.63, 9);
  box(o, wood, x - s * 3.1, 1.32, z, 0.28, 2.65, 1.76);
  for (const q of sides) {
    box(o, wood, x - s * 3.07, h * 0.5, z + q * 3.72, 0.18, h, 0.25);
    for (let y = 1.8; y < h - 0.25; y += 3) {
      box(o, ink, x - s * 3.07, y, z + q * 2.36, 0.25, 1.54, 1.38);
      box(o, gold, x - s * 3.22, y, z + q * 2.36, 0.08, 1.21, 1.06);
      box(o, wood, x - s * 3.29, y, z + q * 2.36, 0.08, 1.31, 0.09);
      box(o, wood, x - s * 3.29, y, z + q * 2.36, 0.08, 0.1, 1.11);
    }
  }
  for (let j = -4; j <= 4; j++)
    box(
      o,
      j % 2 ? milk : c,
      x - s * 4,
      3.26,
      z + j * 0.56,
      2.2,
      0.17,
      0.56,
    ).rotation.z = s * 0.23;
  if (city) tower(o, x + s * 2, z + 3, h + 3, c);
  else box(o, wood, x + 1, h + 2, z - 2, 0.9, 3, 0.9);
}
export function person(o, c) {
  cone(o, c, 0, 0.72, 0, 0.55, 1.13, 0.65);
  rock(o, 0xf9b478, 0, 1.58, 0, 0.5, 0.53, 0.47);
  cone(o, wood, 0, 1.95, 0, 0.74, 0.12, 1);
  cone(o, c, 0, 2.12, 0, 0.49, 0.4, 0.77);
  for (const s of sides) {
    rock(o, ink, s * 0.17, 1.6, 0.416, 0.055, 0.088, 0.055);
    rock(o, wood, s * 0.23, 0.15, 0.1, 0.19, 0.17, 0.3);
    rock(o, 0xf9b478, s * 0.51, 0.92, 0.18, 0.17, 0.19, 0.18);
  }
  box(o, gold, 0, 1.12, 0.39, 0.18, 0.21, 0.11);
}
export function portal(parent, x, z) {
  const o = group(parent, x, 0, z);
  piece(o, hoop, gold, 0, 1.73, 0);
  for (let i = 0; i < 12; i++)
    piece(
      o,
      crystal,
      i % 2 ? jade : milk,
      1.65 * sin(i * 0.524),
      1.73 + 1.65 * cos(i * 0.524),
      0,
      0.21,
      0.29,
      0.3,
    );
  bake(o);
  const vortex = group(o, 0, 1.73);
  piece(vortex, new T.CircleGeometry(1.5, 36), 0x4323ad);
  for (let i = 0; i < 58; i++) {
    const a = i * 0.212,
      r = 0.12 + i * 0.023;
    piece(
      vortex,
      crystal,
      i % 3 ? 0x55f8ff : 0xffebff,
      r * sin(a),
      r * cos(a),
      0.08,
      0.09,
      0.19,
      0.09,
    ).rotation.z = -a + 0.8;
  }
  bake(vortex).material = glow;
  return { root: o, vortex };
}
export function compass(parent) {
  const o = group(parent);
  piece(o, crystal, 0xffb90e, 0, 0, 0, 0.45, 0.68, 0.45);
  piece(o, crystal, 0xfffdd2, 0, 0, 0, 0.51, 0.28, 0.51);
  cone(o, milk, 0, -0.88, 0, 0.01, 0.41, 28, 5);
  bake(o).material = glow;
  return o;
}
function vessel(parent) {
  const o = group(parent);
  form(
    o,
    wood,
    [
      [-0.57, 0],
      [-0.45, 0.65, 1.65],
      [0.38, 1.29, 3.05],
      [0.55, 1.3, 3.1],
      [0.56, 0],
    ],
    16,
  );
  form(
    o,
    gold,
    [
      [0.27, 1.24, 2.98],
      [0.41, 1.33, 3.1],
    ],
    16,
  );
  cone(o, 0xd98846, 0, 0.58, 0, 1.21, 0.08, 1, 16).scale.z = 2.91;
  for (let i = -2; i <= 2; i++)
    box(o, wood, 0, 0.635, i * 0.92, 1.98 - 0.12 * i * i, 0.04, 0.1);
  box(o, wood, 0, 3.42, 1, 0.13, 6.6, 0.15);
  // A striped lateen sail curves forward from the mast.
  for (let i = 0; i < 12; i++) {
    const f = i / 12,
      w = 3.2 * (1 - f);
    box(
      o,
      Math.floor(i / 2) % 2 ? milk : roof,
      w * 0.5,
      2.27 + i * 0.34,
      1 + 0.62 * sin(f * 3.14),
      w,
      0.36,
      0.12,
    ).rotation.x = 0.41 * cos(f * 3.14);
  }
  box(o, wood, 1.45, 2.04, 1, 3.7, 0.13, 0.13);
  box(o, gold, -0.75, 6.58, 1, 1.5, 0.56, 0.1);
  bake(o);
  return o;
}
// Paired tracks stay on the water as the boat turns and heels.
function makeWake(root) {
  const foam = group(root);
  for (const side of sides)
    for (let i = 0; i < 28; i++) {
      const t = i / 28;
      box(
        foam,
        i % 3 ? 0xc4fcff : 0x79deef,
        side * (1 + 2 * t + 0.17 * sin(i * 4)),
        0,
        -8 * t,
        0.15 + 0.12 * cos(i),
        0.035,
        0.5 + 0.32 * sin(i),
      ).rotation.y = -side * 0.31;
    }
  bake(foam, { cast: false, receive: false });
  let lastX,
    lastZ,
    strength = 0;
  return (ship, time) => {
    const { x, z } = ship.position;
    const moving = Math.hypot(x - lastX, z - lastZ) > 0.001;
    lastX = x;
    lastZ = z;
    strength += (Number(moving) - strength) * 0.14;
    foam.visible = strength > 0.04;
    foam.position.set(x, 0.055, z);
    foam.rotation.y = ship.rotation.y;
    foam.scale.set(1 + 0.04 * sin(time * 6), 1, strength);
  };
}
function ocean(o, c, base) {
  box(o, base, 0, -0.26, -110, 440, 0.48, 570);
  for (let i = 0; i < 870; i++) {
    const z = 52 - i * 0.42,
      x = 64 * sin(i * 53);
    box(
      o,
      i % 6 ? 0x50c7dd : 0xc0ffff,
      x,
      0.016,
      z,
      0.6 + (i % 9) * 0.33,
      0.028,
      0.12,
    ).rotation.y = 0.15 * sin(i);
  }
  for (let i = 0; i < 27; i++) {
    const x = (i % 2 ? 1 : -1) * (67 + 12 * sin(i)),
      z = 50 - i * 14;
    rock(o, 0xd2ad7a, x, -1, z, 11, 2.8, 12);
    rock(
      o,
      c.theme === "storm" ? 0x414566 : 0x348c76,
      x,
      0,
      z,
      7,
      4 + (i % 5) * 3,
      7,
    );
    palm(o, x - 5, z + 4);
  }
  tower(o, 0, -289, 16, roof);
}
function terrain(o, c, [base, dark, accent]) {
  const water = ["palm", "coast", "dawn"].includes(c.theme);
  const w = c.pack ? 23 : 10;
  box(o, water ? 0x24b6ce : base, 0, -1.25, 0, 220, 1.4, 235);
  box(o, base, 0, -0.6, 0, w * 2 + 2, 1.2, 102);
  if (c.theme === "coast") tower(o, -12, 24, 12, roof);
  if (c.town || c.theme === "night") {
    for (const s of sides)
      for (let i = 0; i < 8; i++) {
        const x = (w + 4) * s,
          z = 41 - i * 12;
        house(
          o,
          x,
          z,
          4 + (i % 3) + (c.theme === "city" ? 3 : 0),
          [roof, jade, accent, ink][(i + (s + 1)) % 4],
          c.theme === "city",
        );
      }
  }
  if (c.theme === "city") {
    // The sun gates lead down the avenue to Solara's domed palace.
    for (const z of [21, -3, -27]) {
      for (const s of sides) {
        cone(o, milk, s * 5, 4, z, 0.57, 8, 0.77, 10);
        for (const y of [0.45, 7.55]) cone(o, gold, s * 5, y, z, 0.87, 0.83, 1);
        box(o, jade, s * 3.96, 6.2, z, 1.37, 3.7, 0.13);
        piece(o, crystal, gold, s * 3.96, 5.59, z + 0.1, 0.59, 0.83, 0.1);
      }
      box(o, ink, 0, 8, z, 11.8, 0.65, 1.55);
      box(o, gold, 0, 8.42, z, 12, 0.21, 1.68);
      rock(o, gold, 0, 8.26, z + 0.9, 1.02, 1.02, 0.24);
    }
    box(o, milk, 0, 6, -55, 25, 12, 9);
    rock(o, jade, 0, 12, -55, 8, 8, 8);
    cone(o, gold, 0, 21, -55, 0.75, 5, 0);
    for (const s of sides) tower(o, 9 * s, -51, 14, jade);
  }
  if (!c.pack) {
    box(o, 0xdba777, 0, 0.014, 0, 6, 0.028, 99);
    for (let i = -24; i <= 24; i++) {
      for (let j = -1; j <= 1; j++)
        box(
          o,
          (i + j) % 2 ? 0xe9c49a : 0xe3b688,
          j * 1.93,
          0.036,
          i * 2,
          1.84,
          0.035,
          1.88,
        );
      if (i % 4 === 0)
        for (const s of sides) {
          box(o, wood, 4 * s, 1.35, i * 2, 0.13, 2.7, 0.13);
          box(o, gold, 4 * s, 2.8, i * 2, 0.54, 0.71, 0.54);
          cone(o, roof, 4 * s, 3.33, i * 2, 0.53, 0.45);
        }
    }
  } else {
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24;
      box(
        o,
        accent,
        16 * sin(a),
        0.025,
        16 * cos(a),
        1.92,
        0.05,
        0.4,
      ).rotation.y = a;
    }
  }
  for (let i = 0; i < 90; i++) {
    const s = i % 2 ? 1 : -1,
      x = s * (w + 3 + Math.abs(7 * sin(i * 5))),
      z = 52 - i * 1.2;
    if (c.town || c.theme === "night") continue;
    if (water) {
      if (i % 4 < 2) palm(o, x, z);
      continue;
    }
    const h = 3 + (i % 7);
    if (c.theme === "lava" || c.theme === "violet") {
      rock(o, dark, x, 0, z, 3, h, 3);
      piece(
        o,
        crystal,
        accent,
        x - s * 2,
        h * 0.65,
        z,
        1,
        h * 0.7,
        1,
      ).rotation.z = s * 0.36;
    } else {
      cone(o, wood, x, 1.5, z, 0.45, 3, 0.6);
      cone(o, dark, x, h * 0.53, z, 2.41, h * 0.78);
      cone(o, accent, x, h * 0.78, z, 1.93, h * 0.72);
    }
  }
  for (let i = 0; i < 26; i++) {
    const a = i * 0.2417,
      x = 70 * sin(a),
      z = 89 * cos(a);
    if (water && z < 15) continue;
    const h = 15 + 16 * Math.abs(sin(i * 7));
    cone(o, dark, x, h / 2 - 1, z, 16, h, 0, 7);
    if (c.theme === "snow")
      cone(o, milk, x, h * 0.85 - 1, z, 5, h * 0.32, 0, 7);
  }
  for (let i = 0; i < 260; i++) {
    const x = w * sin(i * 37),
      z = 47 * cos(i * 81);
    if (Math.abs(x) < 3) continue;
    rock(
      o,
      i % 4 ? dark : accent,
      x,
      0.01,
      z,
      0.13 + (i % 4) * 0.07,
      0.08,
      0.19,
    );
  }
}
function landmark(parent, task, i) {
  const o = group(parent, task.x, 0, task.z);
  const c = [jade, roof, ink, 0xb04497][i % 4];
  switch (task.kind) {
    case "talk":
      person(o, c);
      o.rotation.y = -Math.sign(task.x) * 1.2;
      break;
    case "gate":
      for (const s of sides) {
        box(o, ink, s * 3, 2.8, 0, 1, 5.6, 1);
        cone(o, gold, s * 3, 6.15, 0, 0.86, 1.44);
      }
      box(o, wood, 0, 5.25, 0, 6.8, 0.8, 1);
      piece(o, crystal, gold, 0, 5.25, 0.7, 0.62, 0.83, 0.42);
      break;
    case "crate":
      for (let j = -1; j < 2; j++)
        box(o, wood, j * 0.52, 0.72, 0, 0.49, 1.44, 1.31);
      for (const j of sides)
        box(o, gold, 0, 0.72 + j * 0.47, 0, 1.64, 0.19, 1.4);
      break;
    case "dock":
      for (let j = -4; j <= 4; j++) box(o, 0xb36740, 0, 0.14, j, 5, 0.32, 0.95);
      for (const s of sides) box(o, wood, s * 2, 1.22, -3, 0.39, 3, 0.39);
      break;
    case "buoy":
      cone(o, roof, 0, 0.37, 0, 1.27, 0.89, 0.77);
      cone(o, milk, 0, 1, 0, 1, 0.51, 0.6);
      box(o, ink, 0, 2, 0, 0.18, 2, 0.18);
      box(o, gold, 0.78, 2.8, 0, 1.62, 0.76, 0.1);
      break;
    case "cage":
      person(o, jade);
      for (let j = 0; j < 10; j++)
        box(o, ink, sin(j * 0.628), 1.52, cos(j * 0.628), 0.14, 3, 0.14);
      cone(o, wood, 0, 3, 0, 1.45, 0.86);
      break;
    case "build":
    case "beacon":
    case "gem":
    case "lantern":
      cone(o, ink, 0, 0.71, 0, 0.91, 1.42, 0.66);
      cone(o, gold, 0, 1.39, 0, 0.91, 0.16, 1);
      piece(o, crystal, c, 0, 2.04, 0, 0.54, 0.86, 0.54);
      if (task.kind === "beacon")
        for (const s of sides) tower(o, 5 * s, 1, 12, jade);
      break;
    default:
      return o;
  }
  bake(o);
  return o;
}
export function landscape(scene, c) {
  const root = group(scene, c.center),
    land = group(root);
  const palette = palettes[c.theme];
  if (c.sea) ocean(land, c, palette[0]);
  else terrain(land, c, palette);
  bake(land);
  const objects = c.steps.map((task, i) => landmark(root, task, i));
  const ship = c.sea ? vessel(root) : null;
  const wake = ship && makeWake(root);
  if (c.theme === "coast") {
    const moored = vessel(root);
    moored.position.set(3, 0, -47);
  }
  const mark = compass(root);
  const gate = c.theme === "dawn" ? portal(root, 6, -17) : null;
  const lamps = c.steps.map((task) => {
    const o = group(root, task.x, 0, task.z);
    if (task.kind === "lantern" || task.kind === "beacon") {
      piece(o, crystal, 0xffdf45, 0, 2.31, 0, 0.74, 1.12, 0.74);
      if (task.kind === "beacon") cone(o, 0xfff58c, 0, 22, 0, 0.45, 42, 0.78);
      bake(o).material = glow;
    }
    return o;
  });
  return {
    root,
    sky: palette[3],
    update(j, p, time) {
      const task = j.task;
      mark.visible = task.kind !== "battle" || p.z > 21;
      mark.position.set(task.x, 3.96 + 0.27 * sin(time * 3), task.z);
      mark.rotation.y = time * 2;
      objects.forEach((o, i) => {
        const kind = c.steps[i].kind;
        o.visible = !(
          i < j.index && ["cage", "crate", "gem", "build"].includes(kind)
        );
        if (kind === "talk")
          o.rotation.y = Math.atan2(
            p.x - c.center - o.position.x,
            p.z - o.position.z,
          );
        if (kind === "buoy") o.position.y = 0.24 * sin(time * 2 + i);
      });
      lamps.forEach((o, i) => (o.visible = i < j.index));
      if (ship) {
        ship.position.set(p.x - c.center, 0.12 * sin(time * 2.8), p.z);
        ship.rotation.set(
          0.037 * sin(time * 2),
          j.heading,
          0.065 * cos(time * 1.7),
          "YXZ",
        );
        wake(ship, time);
      }
      if (gate) {
        gate.root.visible = j.built;
        gate.vortex.rotation.z = time;
      }
    },
  };
}

export function landscapeTable(scene) {
  const table = group(scene, 3.6, 0, 4.5);
  for (const x of sides)
    for (const z of sides)
      box(table, wood, x * 0.76, 0.48, z * 0.43, 0.17, 0.96, 0.17);
  box(table, wood, 0, 1, 0, 2, 0.17, 1.25);
  box(table, milk, 0, 1.11, 0, 1.78, 0.06, 1.14);
  for (let i = 0; i < 7; i++)
    rock(
      table,
      roof,
      i * 0.19 - 0.57,
      1.16,
      0.23 * sin(i),
      0.062,
      0.025,
      0.065,
    );
  for (const x of sides)
    cone(table, gold, 0.87 * x, 1.18, 0, 0.115, 1.18, 1).rotation.x =
      Math.PI / 2;
  bake(table);
  return table;
}
