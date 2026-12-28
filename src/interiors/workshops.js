import * as T from "three";
import { group, box, cone, piece, rock, bake } from "../model.js";
import { disc, beam, ivy } from "../village/details.js";
import { blossom, anvil } from "../village/quarter.js";
const sides = [-1, 1],
  oak = 0x8a462e,
  wood = 0x562f2e,
  cream = 0xffe4ad,
  gold = 0xffbd38,
  iron = 0x34425a;
const themes = {
  bakery: [0xde503a, 0xfdb967, 0xffe8ba],
  stars: [0x3453a0, 0x5d568f, 0x25284a],
  forge: [0xa22c25, 0x996555, 0x553d44],
  garden: [0x188563, 0x92d7bc, 0xf2ebc1],
};
const crystal = new T.OctahedronGeometry(),
  loop = new T.TorusGeometry(1, 0.028, 5, 36);
function shelf(o, x, z, kind) {
  box(o, wood, x, 1.32, z, 2.75, 2.64, 0.65);
  for (let j = 0; j < 3; j++) {
    const y = 0.19 + j * 0.81;
    box(o, oak, x, y, z + 0.25, 2.88, 0.14, 0.92);
    for (let i = -2; i <= 2; i++) {
      const u = x + i * 0.51,
        c = [0xdb3940, 0xf5c544, 0x609ba3, 0x944275, 0x8aaf49][i + 2];
      const v = z + 0.36;
      if (kind === "stars") {
        box(o, c, u, y + 0.38, v, 0.41, 0.55 + 0.08 * Math.sin(i + j), 0.51);
        for (const dy of [0.2, 0.48])
          box(o, gold, u, y + dy, v + 0.27, 0.4, 0.04, 0.05);
      } else if (kind === "forge") {
        box(
          o,
          j === 0 ? iron : j === 1 ? 0xbc7042 : gold,
          u,
          y + 0.19,
          v,
          0.47,
          0.21,
          0.46,
        );
        piece(o, crystal, c, u, y + 0.43, v, 0.19, 0.22, 0.18);
      } else if (kind === "bakery") {
        cone(o, cream, u, y + 0.3, v, 0.21, 0.45, 1, 10);
        cone(o, c, u, y + 0.54, v, 0.24, 0.1, 0.85, 10);
        box(o, c, u, y + 0.29, v + 0.21, 0.23, 0.21, 0.03);
      } else {
        cone(o, 0xb36138, u, y + 0.19, v, 0.16, 0.26, 1.36, 8);
        blossom(o, u, y + 0.51, v, 0.24, c);
      }
    }
  }
}
function orrery(o) {
  const arm = group(o, 0, 1.33, -0.85);
  rock(arm, 0xffb61a, 0, 0.74, 0, 0.68, 0.68, 0.68);
  for (let i = 0; i < 4; i++) {
    const r = 1.04 + 0.34 * i;
    const plane = group(arm, 0, 0.74, 0);
    plane.rotation.z = 0.38 * Math.sin(i * 2.45);
    piece(plane, loop, gold, 0, 0, 0, r, r, r).rotation.x = Math.PI / 2;
    rock(
      plane,
      [0x46bdf0, 0xf27264, 0x69c89b, 0xb27ada][i],
      r,
      0,
      0,
      0.2,
      0.2,
      0.2,
    );
    if (i === 2)
      piece(plane, loop, cream, r, 0, 0, 0.33, 0.33, 0.33).rotation.x = 1.2;
    bake(plane);
  }
  bake(arm);
  return (t, active) => {
    arm.rotation.y = active * 1.6;
    for (let i = 0; i < arm.children.length; i++)
      arm.children[i].rotation.y = t * (0.54 - i * 0.09) + i * 2;
  };
}
function exhibit(o, kind) {
  const z = -0.85;
  cone(o, wood, 0, 0.34, z, 1.35, 0.72, 0.88, 12);
  for (const [y, c, r] of [
    [0.08, gold, 1.39],
    [0.7, gold, 1.4],
    [0.81, oak, 1.49],
    [0.91, cream, 1.43],
  ])
    cone(o, c, 0, y, z, r, 0.1, 1, 16);
  if (kind === "stars") {
    cone(o, gold, 0, 1.24, z, 0.32, 0.58, 0.45, 12);
    return orrery(o);
  }
  if (kind === "forge") {
    anvil(o, 0, 0.96, z, 1);
    const hammer = group(o, 1, 2.04, z);
    box(hammer, oak, -0.54, 0, 0, 1.63, 0.12, 0.13);
    box(hammer, iron, -1.13, 0, 0, 0.47, 0.6, 0.44);
    for (const y of [-0.31, 0.31])
      box(hammer, gold, -1.13, y, 0, 0.52, 0.08, 0.48);
    bake(hammer);
    const sparks = group(o, -0.13, 2, z);
    for (let i = 0; i < 17; i++)
      piece(
        sparks,
        crystal,
        i % 2 ? 0xff8821 : 0xffea7f,
        Math.sin(i * 7) * 0.77,
        0.21 + (i % 5) * 0.12,
        Math.cos(i * 7) * 0.54,
        0.043,
        0.13,
        0.043,
      ).rotation.z = i;
    bake(sparks, { cast: false });
    return (t, active) => {
      const h = 0.5 + 0.5 * Math.sin(t * 4.4);
      hammer.rotation.z = -0.92 + active * (0.63 - 0.94 * h);
      sparks.visible = active > 0.65 && h < 0.18;
      sparks.scale.setScalar(0.63 + 3 * h);
    };
  }
  if (kind === "garden") {
    const tree = group(o, 0, 0.97, z);
    cone(tree, 0x448049, 0, 0.96, 0, 0.17, 2.1, 0.52, 8);
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4;
      piece(
        tree,
        crystal,
        i % 2 ? 0x449f58 : 0x95ce41,
        0.6 * Math.sin(a),
        0.41 + i * 0.054,
        0.6 * Math.cos(a),
        0.37,
        0.25,
        0.83,
      ).rotation.y = a;
    }
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4;
      blossom(
        tree,
        0.47 * Math.sin(a),
        1.85 + 0.26 * Math.cos(2 * a),
        0.47 * Math.cos(a),
        0.55,
        i % 2 ? 0xff856a : 0xf59bbc,
      );
    }
    blossom(tree, 0, 2.59, 0, 0.84, 0xea4679);
    bake(tree);
    return (t, k) => {
      tree.rotation.z = 0.065 * Math.sin(2 * t);
      tree.scale.setScalar(0.71 + 0.45 * k);
    };
  }
  const cake = group(o, 0, 0.96, z);
  for (let j = 0; j < 3; j++) {
    const y = 0.24 + j * 0.46,
      r = 1.06 - 0.23 * j;
    cone(cake, 0xe88448, 0, y, 0, r, 0.46, 1, 24);
    for (const dy of [0, 0.21])
      cone(cake, dy ? 0xffb3bc : cream, 0, y + dy, 0, r + 0.034, 0.085, 1, 24);
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7;
      rock(
        cake,
        i % 2 ? cream : 0xce2546,
        r * 0.91 * Math.sin(a),
        y + 0.32,
        r * 0.91 * Math.cos(a),
        0.103,
        0.11,
        0.1,
      );
    }
  }
  bake(cake);
  const candles = group(o, 0, 2.75, z);
  for (let i = -1; i <= 1; i++) {
    cone(candles, gold, i * 0.27, 0, 0, 0.061, 0.51, 1, 8);
    piece(candles, crystal, 0xff8132, i * 0.27, 0.41, 0, 0.089, 0.18, 0.089);
  }
  bake(candles);
  return (t, k) => {
    cake.rotation.y = t * 0.33;
    candles.scale.y = 0.93 + 0.07 * Math.sin(t * 6) + 0.28 * k;
  };
}
function backdrop(o, kind, plaster) {
  if (kind === "garden") {
    box(o, 0x307d76, 0, 2.9, 0, 10, 6, 0.18);
    for (let j = -4; j <= 4; j++) {
      const x = j * 1.08;
      for (let k = 0; k < 4; k++) {
        box(
          o,
          [0x77b98b, plaster, 0xb2ece0, 0xd1fbf0][k],
          x,
          0.72 + 1.41 * k,
          0.1,
          1.02,
          1.34,
          0.06,
        );
      }
      beam(o, 0xe6fff5, x - 0.36, 2.48, x + 0.36, 3.68, 0.15, 0.046);
      if (j % 2 === 0) {
        ivy(o, x, 4.36, 0.32, j < 0 ? 1 : -1, 10);
        blossom(o, x, 3.84, 0.51, 0.25, j % 4 ? 0xff6980 : cream);
      }
    }
    return;
  }
  if (kind === "forge") {
    box(o, iron, 0, 2.9, 0, 10, 6, 0.18);
    for (let j = -5; j <= 5; j++)
      for (let k = 0; k < 12; k++) {
        const x = j * 0.94 + (k % 2) * 0.47;
        if (x < 4.8)
          box(
            o,
            (j + k) % 3 ? plaster : 0x84534d,
            x,
            0.24 + k * 0.5,
            0.12,
            0.91,
            0.47,
            0.08,
          );
      }
    for (const s of sides) {
      for (let k = 0; k < 9; k++) {
        piece(
          o,
          loop,
          iron,
          s * 1.19,
          5.65 - 0.24 * k,
          0.37,
          0.12,
          0.18,
          0.13,
        ).rotation.y = k % 2;
      }
      box(o, iron, s * 1.19, 3.29, 0.37, 0.39, 0.56, 0.4);
      box(o, 0xffb328, s * 1.19, 3.29, 0.37, 0.43, 0.37, 0.44);
    }
    return;
  }
  if (kind === "stars") {
    box(o, 0x222856, 0, 2.9, 0, 10, 6, 0.18);
    for (let j = -6; j <= 6; j++) {
      const x = j * 0.71,
        y = 3.96 + 0.62 * Math.sin(1.9 * j);
      if (j > -6)
        beam(
          o,
          plaster,
          x - 0.71,
          3.96 + 0.62 * Math.sin(1.9 * (j - 1)),
          x,
          y,
          0.23,
          0.038,
        );
      piece(o, crystal, cream, x, y, 0.29, 0.11, 0.23, 0.09);
      piece(o, crystal, gold, x, y, 0.29, 0.21, 0.084, 0.09);
      piece(
        o,
        crystal,
        cream,
        x - 0.23,
        5.08 + 0.3 * Math.cos(j * 4),
        0.2,
        0.042,
        0.076,
        0.05,
      );
    }
    return;
  }
  box(o, plaster, 0, 2.9, 0, 10, 6, 0.18);
  for (const y of [0.27, 3.2, 4.69]) box(o, wood, 0, y, 0.11, 10, 0.21, 0.22);
  for (let j = -2; j <= 2; j++)
    box(o, oak, 2.28 * j, 2.6, 0.13, 0.19, 5.3, 0.21);
  for (const s of sides) {
    const x = 2.66 * s;
    box(o, wood, x, 3.55, 0.22, 1.96, 1.73, 0.16);
    for (const u of sides)
      for (const v of sides)
        box(
          o,
          0xffde8a,
          x + u * 0.431,
          3.55 + v * 0.37,
          0.32,
          0.77,
          0.65,
          0.07,
        );
    for (let j = -3; j <= 3; j++) {
      const c = j % 2 ? 0xd44140 : cream,
        u = x + j * 0.43;
      box(o, c, u, 2.95, 0.71, 0.431, 0.09, 1.03).rotation.x = 0.35;
      disc(o, c, u, 2.77, 1.17, 0.215, 0.08);
    }
  }
}
import { makeGrotto } from "./grotto.js";
export function makeWorkshop(kind) {
  if (kind === "grotto") return makeGrotto();
  const scene = new T.Scene();
  const [color, plaster, high] = themes[kind];
  scene.background = new T.Color(high);
  const light = new T.DirectionalLight(0xffe6b6, 2.22);
  light.position.set(-4, 7, 3);
  light.castShadow = true;
  Object.assign(light.shadow.camera, {
    left: -8,
    right: 8,
    top: 8,
    bottom: -8,
    near: 0.1,
    far: 30,
  });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.bias = -0.0003;
  light.shadow.normalBias = 0.03;
  scene.add(light, new T.HemisphereLight(0xfff8e2, 0xf8bcc0, 1.96));
  const floor = group(scene);
  const tiles = {
    garden: [0x8fb579, 0xffefc0],
    forge: [0x615761, 0x574f54],
    bakery: [0xe8936d, cream],
  }[kind];
  if (tiles) {
    box(floor, wood, 0, -0.12, 0, 10, 0.18, 10);
    for (let i = -5; i <= 5; i++)
      for (let j = -5; j <= 5; j++)
        box(
          floor,
          tiles[(i + j) & 1],
          i * 0.9,
          -0.05,
          j * 0.9,
          0.88,
          0.1,
          0.88,
        );
  } else
    for (let i = -7; i <= 7; i++)
      box(
        floor,
        i % 2 ? 0xb87847 : 0xc78756,
        i * 0.66,
        -0.09,
        0,
        0.65,
        0.18,
        9.6,
      );
  for (const [r, y, c] of [
    [3.42, 0.011, color],
    [3.14, 0.023, gold],
    [3.03, 0.036, color],
  ])
    cone(floor, c, 0, y, -0.85, r, 0.01, 1, 32);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    box(
      floor,
      cream,
      2.73 * Math.sin(a),
      0.052,
      2.73 * Math.cos(a) - 0.85,
      0.33,
      0.012,
      0.33,
    ).rotation.y = a + 0.785;
  }
  for (const side of sides) {
    box(floor, gold, side * 0.33, 0.025, 3.67, 0.91, 0.045, 0.22).rotation.y =
      side * 0.7;
  }
  bake(floor, { cast: false });
  const walls = [];
  for (let i = 0; i < 4; i++) {
    const yaw = (i * Math.PI) / 2,
      dx = Math.sin(yaw),
      dz = Math.cos(yaw);
    const o = group(scene, dx * 4.87, 0, dz * 4.87);
    o.rotation.y = yaw + Math.PI;
    backdrop(o, kind, plaster);
    for (const s of sides) {
      const x = 2.66 * s;
      if (i % 2 === 0) shelf(o, x, 0.28, kind);
      else
        for (let j = 0; j < 4; j++) {
          const u = x + (j - 1.5) * 0.51;
          if (kind === "bakery") {
            if (j === 0) box(o, oak, x, 0.68, 0.33, 2.48, 1.36, 0.57);
            rock(o, 0xffb64a, u, 1.53, 0.36, 0.24, 0.22, 0.34);
            for (const b of [-1, 0, 1])
              box(
                o,
                cream,
                u,
                1.74,
                0.36 + b * 0.105,
                0.23,
                0.037,
                0.054,
              ).rotation.y = 0.37;
          } else if (kind === "garden") {
            cone(o, 0xff9456, u, 0.53, 0.34, 0.19, 1.07, 1.35, 8);
            blossom(
              o,
              u,
              1.34 + 0.31 * Math.cos(j),
              0.41,
              0.36,
              j % 2 ? 0xff7556 : cream,
            );
          } else {
            box(
              o,
              kind === "forge" ? iron : color,
              u,
              1.51,
              0.27,
              0.43,
              2.35,
              0.1,
            );
            piece(
              o,
              crystal,
              kind === "forge" ? 0xcbe3ee : gold,
              u,
              1.73,
              0.37,
              0.16,
              0.79,
              0.1,
            );
            if (kind === "forge")
              box(o, gold, u, 0.92, 0.37, 0.46, 0.081, 0.15);
          }
        }
    }
    if (i === 0) {
      box(o, wood, 0, 1.56, 0.33, 2.41, 3.12, 0.2);
      box(o, 0x57bdbc, 0, 1.43, 0.46, 2.05, 2.86, 0.12);
      for (const s of sides)
        beam(o, cream, s * 0.53, 1.37, 0, 1.91, 0.55, 0.18);
      box(o, cream, 0, 1.28, 0.55, 0.18, 1.12, 0.12);
    } else if (i === 2 && kind !== "garden" && kind !== "stars") {
      box(o, 0x482f39, 0, 1, 0.27, 2.03, 2, 0.32);
      disc(o, 0x482f39, 0, 2, 0.27, 1.02, 0.3);
      for (let j = -3; j <= 3; j++)
        piece(
          o,
          crystal,
          j % 2 ? 0xff902d : gold,
          j * 0.23,
          0.67,
          0.56,
          0.34,
          0.47 + 0.42 * Math.cos(j * 2),
          0.24,
        );
    } else {
      disc(o, color, 0, 2.04, 0.25, 1.02, 0.18);
      disc(o, gold, 0, 2.04, 0.35, 0.84, 0.08);
      disc(o, high, 0, 2.04, 0.41, 0.67, 0.08);
      if (kind === "garden") blossom(o, 0, 2.04, 0.5, 0.56, 0xff6684);
      else piece(o, crystal, gold, 0, 2.04, 0.51, 0.37, 0.58, 0.1);
    }
    bake(o);
    walls.push({ o, dx, dz });
  }
  const display = group(scene),
    animate = exhibit(display, kind);
  bake(display);
  let last,
    active = 0;
  return {
    scene,
    spawn: { x: 0, z: 3.05 },
    exit: { x: 0, z: 4.4 },
    leaving: (p) => p.z > 4 && Math.abs(p.x) < 1.08,
    clear(p) {
      p.x = T.MathUtils.clamp(p.x, -3.61, 3.61);
      p.z = T.MathUtils.clamp(p.z, -3.5, Math.abs(p.x) < 1.1 ? 4.17 : 3.59);
      const d = Math.hypot(p.x, p.z + 0.85);
      if (d < 1.89) {
        p.x = d ? (p.x * 1.89) / d : 0;
        p.z = d ? ((p.z + 0.85) * 1.89) / d - 0.85 : 1.04;
      }
    },
    update(camera, time, p) {
      const dt = Math.max(0, Math.min(0.05, time - (last ?? time)));
      last = time;
      const c = camera.position;
      for (const { o, dx, dz } of walls) o.visible = c.x * dx + c.z * dz < 3.79;
      const x = c.x - p.x,
        z = c.z - p.z;
      const t = T.MathUtils.clamp(
        (-p.x * x - (p.z + 0.85) * z) / (x * x + z * z || 1),
        0,
        1,
      );
      display.visible = Math.hypot(p.x + x * t, p.z + 0.85 + z * t) > 1.46;
      active = T.MathUtils.damp(
        active,
        Math.hypot(p.x, p.z + 0.85) < 3 ? 1 : 0,
        4,
        dt,
      );
      animate(time, active);
    },
  };
}
