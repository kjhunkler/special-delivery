import { airfield } from "./balloon.js";
import { keeps, buildKeeps } from "./keeps.js";
import * as T from "three";
import { group, box, rock, cone, piece, bake, visibleGroup } from "../model.js";
import { house, person, tower, palm, compass, portal } from "../voyage/art.js";
import {
  towns,
  buildings,
  roads,
  people,
  origin,
  distance,
  roadDistance,
} from "./map.js";

const { sin, cos, PI } = Math,
  gold = 0xffbc3b,
  cream = 0xfff2c9,
  wood = 0x733833,
  ink = 0x323758;
const gem = new T.OctahedronGeometry(),
  glow = new T.MeshBasicMaterial({ vertexColors: true });
function mill(root, x, z, color) {
  const o = group(root, x, 0, z);
  tower(o, 0, 0, 10, color);
  bake(o);
  const wheel = group(o, 0, 7, 2.55);
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2;
    box(wheel, wood, 2.4 * cos(a), 2.4 * sin(a), 0, 5, 0.2, 0.2).rotation.z = a;
    box(wheel, cream, 3 * cos(a), 3 * sin(a), 0.14, 3.85, 1, 0.12).rotation.z =
      a;
  }
  rock(wheel, gold, 0, 0, 0.28, 0.59, 0.59, 0.54);
  bake(wheel);
  return wheel;
}
function dirigible(root, color) {
  const o = group(root);
  rock(o, cream, 0, 0, 0, 6.1, 2.68, 2.58);
  for (const s of [-1, 1]) {
    rock(o, color, s * 3, 0, 0, 2.14, 2.34, 2.32);
    for (const j of [-1, 1]) box(o, wood, s * 2, -2.5, j, 0.1, 3, 0.1);
  }
  box(o, wood, 0, -3.91, 0, 5.1, 1.1, 2.1);
  box(o, gold, 0, -3.37, 0, 5.3, 0.24, 2.2);
  box(o, color, -5.5, 1, 0, 1.7, 2.7, 0.35).rotation.z = 0.55;
  bake(o, { cast: false });
  return o;
}
// A high garden hangs above each captured keep. Its crystal turns gold
// permanently, even once the garrison below has returned.
function skyGarden(root, k) {
  const island = group(root, k.x, 23, k.z);
  const color = towns[k.id + 1].color;
  cone(island, 0x62537e, 0, -4, 0, 1.6, 9, 6.4, 9);
  cone(island, 0x609f62, 0, 0.65, 0, 14.6, 0.97, 0.97, 24);
  for (let i = 0; i < 9; i++) {
    const a = i * 0.698,
      r = 12.1;
    rock(
      island,
      0x80668d,
      r * sin(a),
      -2.8,
      r * cos(a),
      2.8,
      3 + 1.4 * cos(i),
      2.8,
    );
    if (i % 3)
      rock(island, 0x54875d, 13.8 * sin(a), 1, 13.8 * cos(a), 1.1, 1.2, 1.1);
  }
  tower(island, 0, -7, 11, color);
  for (const side of [-1, 1]) {
    tower(island, 7 * side, -4, 6 + (k.id % 3), color);
    for (let j = 0; j < 2; j++) {
      const x = 7 * side + (j - 0.5) * 1.25;
      box(island, ink, x, 4, -2.24, 0.64, 1.98, 0.26);
      box(island, gold, x, 4, -2.09, 0.44, 1.72, 0.07);
    }
    box(island, color, side * 3.65, 3.35, -4.39, 1.53, 2.54, 0.16).rotation.y =
      -side * 0.4;
    piece(island, gem, gold, side * 3.65, 3.48, -4.2, 0.48, 0.75, 0.24);
    for (let j = 0; j < 20; j++) {
      const a = j * 0.088;
      const x = 12.7 * side * cos(a),
        z = 12.7 * sin(a);
      rock(island, 0x1c8857, x, 1.39, z, 0.62, 0.32, 0.71);
      rock(island, j % 3 ? gold : cream, x, 1.71, z, 0.24, 0.21, 0.23);
    }

    box(island, cream, 3.5 * side, 2.7, -5.6, 6, 4.1, 1.4).rotation.y =
      -0.4 * side;
    for (let i = 0; i < 5; i++)
      box(
        island,
        color,
        (2 + i) * side,
        4.92,
        -6.25 + i * 0.44,
        0.64,
        0.84,
        1.4,
      );
  }
  cone(island, cream, 0, 1.14, 1, 5, 0.05, 1, 24);
  cone(island, color, 0, 1.18, 1, 4.6, 0.05, 1, 24);
  cone(island, cream, 0, 1.21, 1, 4.33, 0.05, 1, 24);
  const ramp = group(island, 7, 1.12, 7);
  ramp.rotation.y = PI / 4;
  for (let j = -4; j <= 6; j++)
    box(ramp, j % 2 ? 0xa75833 : 0xcf8447, 0, 0, j * 0.67, 3.47, 0.14, 0.64);
  for (let j = 0; j < 3; j++)
    for (const s of [-1, 1])
      box(ramp, gold, s * 0.46, 0.085, j * 1.2, 0.22, 0.05, 1.38).rotation.y =
        -s * 0.87;
  bake(ramp);
  cone(island, wood, -8, 1.14, 4, 2.4, 0.11, 1, 16);
  box(island, wood, 0, 2.62, -4.76, 2.1, 3.03, 0.3);
  box(island, gold, 0, 2.4, -4.59, 0.2, 0.18, 0.12);
  for (let i = 0; i < 5; i++) {
    const h = 8 + 2 * sin(i);
    box(
      island,
      i % 2 ? 0x73eaff : 0x47bfe7,
      -1 + i * 0.52,
      1.3 - h * 0.5,
      14.15,
      0.56,
      h,
      0.67,
    );
  }
  bake(island, { cast: false });
  const jewels = [0xd490ff, gold].map((c) => {
    const o = group(island, 0, -9.5, 0);
    piece(o, gem, c, 0, 0, 0, 1.26, 2.64, 1.26);
    bake(o).material = glow;
    return o;
  });
  const spray = group(island, 0, 0, 14.15);
  for (let i = 0; i < 11; i++)
    rock(spray, 0xbbfaff, sin(i * 7) * 1.5, -6 - i * 0.48, 0, 0.22, 0.46, 0.24);
  bake(spray, { cast: false });
  return (time, seals) => {
    island.position.y = 23 + 1.15 * sin(time * 0.57 + k.id);
    spray.position.y = -((time * 5) % 1.45);
    jewels[1].visible = !!(seals & (1 << k.id));
    jewels[0].visible = !jewels[1].visible;
  };
}
function banner(o, t) {
  for (const s of [-1, 1]) {
    box(o, wood, s * 8.3, 3.6, -7, 0.2, 7.2, 0.2);
    cone(o, gold, s * 8.3, 7.4, -7, 0.39, 0.85);
  }
  for (let i = -7; i <= 7; i++) {
    const y = 6.15 + 0.015 * i * i;
    box(o, wood, i, y, -7, 1.17, 0.08, 0.08).rotation.z = 0.03 * i;
    cone(o, i % 2 ? t.color : gold, i, y - 0.51, -7, 0.02, 1, 24, 4);
  }
}
function sign(root, cart) {
  const o = group(root);
  if (cart) {
    box(o, wood, 0, 0, 0, 1.22, 0.6, 0.34);
    box(o, gold, 0, 0.19, 0.03, 1.35, 0.15, 0.39);
    for (const s of [-1, 1]) rock(o, ink, 0.4 * s, -0.36, 0, 0.21, 0.21, 0.19);
  } else {
    box(o, cream, 0, 0, 0, 1.25, 0.82, 0.16);
    for (const s of [-1, 1])
      box(o, wood, 0.3 * s, 0.18, 0.1, 0.77, 0.065, 0.04).rotation.z = 0.55 * s;
    rock(o, 0xdb392b, 0, 0, 0.13, 0.17, 0.17, 0.08);
  }
  bake(o);
  return o;
}
export function makeLand(scene) {
  const root = visibleGroup(scene),
    soil = group(root, origin);
  box(soil, 0x37bacc, 0, -1.22, 0, 630, 1, 630);
  box(soil, 0x92c960, 0, -0.56, 0, 371, 1.12, 371);
  const colors = [
    0x94ce7a, 0xe0f1f0, 0xc19ac9, 0xf0c165, 0xffdb94, 0xaacc6f, 0xc1cf59,
  ];
  for (const t of towns) {
    const x = t.x - origin;
    cone(soil, colors[t.id], x, -0.25, t.z, 54, 0.53, 1, 24);
    cone(soil, 0xecc697, x, -0.1, t.z, 13, 0.26, 1, 20);
  }
  for (const [a, b] of roads) {
    const yaw = Math.atan2(b.x - a.x, b.z - a.z),
      len = distance(a, b);
    const o = group(root, a.x, 0, a.z);
    o.rotation.y = yaw;
    box(o, 0xd69c61, 0, 0.027, len / 2, 8, 0.032, len - 18);
    box(o, 0xf3cb8c, 0, 0.041, len / 2, 7.4, 0.023, len - 18);
    for (let i = 13; i < len - 12; i += 3) {
      for (const s of [-1, 1]) {
        box(o, 0xe1ae75, s * 0.88, 0.056, i, 0.19, 0.014, 2.82);
        box(o, 0xffdc9e, s * 3.42, 0.059, i, 0.4, 0.028, 2.74);
        if (i % 18 === 1) {
          box(o, wood, s * 4.45, 1.21, i, 0.19, 2.44, 0.2);
          box(o, gold, s * 4.45, 2.53, i, 0.57, 0.82, 0.58);
          cone(o, b.color, s * 4.45, 3.14, i, 0.57, 0.48);
        }
      }
    }
    bake(o, { cast: false });
  }
  const houses = buildings.map((b) => {
    const o = group(root, b.x, 0, b.z);
    house(o, 0.01, 0, 4 + (b.i % 3), b.i % 2 ? b.t.color : ink, b.t.id === 1);
    o.rotation.y = Math.atan2(b.t.x - b.x, b.t.z - b.z) + PI / 2;
    bake(o);
    return o;
  });
  const mills = [];
  const prizes = towns.map((t) => {
    const o = group(root, t.x, 0, t.z);
    banner(o, t);
    for (const s of [-1, 1]) {
      const x = s * 6;
      box(o, wood, x, 0.52, -6, 2.8, 1, 1.1);
      for (let j = -2; j <= 2; j++)
        box(
          o,
          j % 2 ? t.color : cream,
          x + j * 0.62,
          3.54,
          -6.32,
          0.62,
          0.18,
          2.1,
        ).rotation.x = 0.15;
      for (const d of [-1, 1])
        box(o, wood, x + d * 1.28, 1.96, -6.6, 0.1, 3.2, 0.1);
      for (let i = 0; i < 5; i++)
        rock(
          o,
          i % 2 ? gold : 0xec5c44,
          x + 0.5 * i - 1,
          1.24,
          -6,
          0.24,
          0.26,
          0.23,
        );
    }
    if (t.id === 6 || t.id === 3)
      mills.push(mill(root, t.x - 10, t.z - 12, t.color));
    if (t.id === 4)
      for (let j = 0; j < 9; j++)
        palm(o, 13 * sin(j * 0.71), 13 * cos(j * 0.71));
    if (t.id === 2)
      for (const s of [-1, 1])
        piece(o, gem, t.color, s * 11, 5, 10, 2.3, 9, 2.3);
    bake(o);
    const flag = group(o, 0, 7.8, -7);
    piece(flag, gem, gold, 0, 0, 0, 1.08, 1.58, 1.08);
    bake(flag).material = glow;
    return flag;
  });
  const beacon = group(root, origin + 16, 0, -28);
  tower(beacon, 0, 0, 24, 0x187798);
  for (const s of [-1, 1]) tower(beacon, s * 4.8, 0, 12, ink);
  bake(beacon);
  const light = group(beacon, 0, 27);
  cone(light, 0xfffaac, 0, 29, 0, 0.35, 61, 2);
  for (let i = 0; i < 4; i++)
    piece(
      light,
      gem,
      gold,
      4 * sin((i * PI) / 2),
      0,
      4 * cos((i * PI) / 2),
      0.75,
      1.95,
      0.75,
    );
  bake(light).material = glow;
  for (let i = 0; i < 56; i++) {
    const a = (i * PI) / 28,
      r = 211 / Math.max(Math.abs(sin(a)), Math.abs(cos(a))),
      x = r * sin(a),
      z = r * cos(a);
    const h = 17 + 26 * Math.abs(sin(i * 17));
    cone(soil, z < 0 ? 0x7379a6 : 0x448990, x, h / 2 - 3, z, 24, h, 0, 7);
    cone(soil, cream, x, h * 0.864 - 3, z, 6.7, h * 0.28, 0, 7);
  }
  bake(soil, { cast: false });
  // Group foliage into local patches for frustum and distance culling.
  let seed = 273;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const patches = [];
  for (let u = -4; u <= 4; u++)
    for (let v = -4; v <= 4; v++) {
      const x = u * 41,
        z = v * 41,
        o = group(root, x + origin, 0, z);
      for (let i = 0; i < 70; i++) {
        const dx = rand() * 40 - 20,
          dz = rand() * 40 - 20,
          pt = { x: x + origin + dx, z: z + dz };
        if (
          keeps.some((k) => distance(k, pt) < 25) ||
          roadDistance(pt) < 5 ||
          towns.some((t) => distance(t, pt) < 25)
        )
          continue;
        const h = 3 + rand() * 5;
        if (i < 11) {
          if (z > 90 && Math.abs(x) < 70) palm(o, dx, dz);
          else if (z < -72 || x > 90) {
            cone(o, wood, dx, 1.3, dz, 0.37, 2.8, 0.65);
            cone(o, 0x21685c, dx, h * 0.57, dz, 2, h * 0.88);
            cone(
              o,
              z < -92 ? 0xe5fbff : 0x51a870,
              dx,
              h * 0.81,
              dz,
              1.67,
              h * 0.75,
            );
          } else {
            cone(o, wood, dx, 1.7, dz, 0.39, 3.4, 0.72);
            rock(
              o,
              x < -63 ? 0xfb8c98 : 0x408f51,
              dx,
              h * 0.55,
              dz,
              2.43,
              h * 0.41,
              2.47,
            );
            rock(
              o,
              x < -63 ? 0xffb7ba : 0x82bd46,
              dx - 0.61,
              h * 0.81,
              dz + 0.54,
              1.73,
              h * 0.27,
              1.71,
            );
          }
        } else {
          rock(
            o,
            i % 3 === 1 ? 0xffd341 : i % 3 ? cream : 0xeb6283,
            dx,
            0.15,
            dz,
            0.22,
            0.24,
            0.22,
          );
          rock(o, 0x509951, dx + 0.18, 0.1, dz, 0.31, 0.14, 0.27);
        }
      }
      bake(o);
      patches.push(o);
    }
  const folk = people.map((q) => {
    const o = group(root, q.x, 0, q.z);
    person(o, q.bulk ? ink : q.town.color);
    bake(o);
    return [q, o, sign(root, q.bulk)];
  });
  const fly = airfield(root);
  const gardens = keeps.map((k) => skyGarden(root, k));
  const ruins = buildKeeps(root);
  const ships = towns.map((t) => dirigible(root, t.color));
  const door = portal(root, origin, 0),
    star = compass(root);
  return {
    root,
    sky: 0x88d6ff,
    update(p, time, mail, target, forts, yaw, flights) {
      fly(p, time, flights);
      for (const hover of gardens) hover(time, forts.seals);
      for (const show of ruins) show(p, time, forts);
      door.vortex.rotation.z = time;
      light.rotation.y = time * 0.76;
      for (const o of mills) o.rotation.z = time * 0.58;
      for (const o of patches) o.visible = distance(o.position, p) < 114;
      // Cut away a facade when it passes between camera and courier.
      for (const o of houses) {
        const dx = o.position.x - p.x,
          dz = o.position.z - p.z;
        const behind = dx * sin(yaw) + dz * cos(yaw);
        o.visible =
          dx * dx + dz * dz < 121 ** 2 &&
          !(
            behind > 0 &&
            behind < 13 &&
            Math.abs(dx * cos(yaw) - dz * sin(yaw)) < 5.2
          );
      }
      prizes.forEach((o, i) => {
        o.visible = !!(mail.stamps & (1 << i));
        o.rotation.y = time;
      });
      ships.forEach((o, i) => {
        const t = towns[i],
          a = time * 0.085 + i * 2.71;
        o.position.set(
          t.x + 31 * sin(a),
          17 + 2 * sin(a * 4),
          t.z + 31 * cos(a),
        );
        o.rotation.y = a;
      });
      for (const [q, o, s] of folk) {
        o.visible = distance(p, q) < 67;
        if (o.visible) o.rotation.y = Math.atan2(p.x - q.x, p.z - q.z);
        s.visible = o.visible && !mail.job;
        s.position.set(q.x, 3.12 + 0.14 * sin(time * 3), q.z);
        s.rotation.y = o.rotation.y;
      }
      star.visible = !forts.active && !flights.moving && !flights.glide;
      star.position.set(
        target.x,
        flights.alt + 4.62 + 0.22 * sin(time * 3),
        target.z,
      );
      star.rotation.y = time * 2;
    },
  };
}
