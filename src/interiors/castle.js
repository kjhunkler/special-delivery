import * as T from "three";
import { bake, box, cone, group, piece, rock } from "../model.js";
import { beam, disc, mount, panel } from "../village/details.js";

const gold = 0xffba32,
  light = 0xffe699,
  brass = 0xbc722c,
  blue = 0x254983,
  night = 0x282448,
  oak = 0x6e3425,
  cedar = 0xb86435,
  scarlet = 0xc42147,
  velvet = 0x6c1e46,
  cream = 0xffefcf,
  pearl = 0xe0cbad,
  steel = 0xa3c1d4;
const sides = [-1, 1],
  gem = new T.OctahedronGeometry(1);
const halls = [
  {
    name: "Treasury",
    x: -12.5,
    z: -5,
    color: 0x19dcaa,
    accent: 0x117871,
    build: treasure,
  },
  {
    name: "Library",
    x: -12.5,
    z: 5,
    color: 0x64caff,
    accent: 0x244e89,
    build: library,
  },
  {
    name: "Banquet",
    x: 12.5,
    z: -5,
    color: 0xff8736,
    accent: 0xa64720,
    build: feast,
  },
  {
    name: "Armoury",
    x: 12.5,
    z: 5,
    color: 0xff557b,
    accent: 0x962650,
    build: armoury,
  },
];

function jewel(o, c, x, y, z, r) {
  piece(o, gem, c, x, y, z, r, r * 1.38, r).rotation.y = 0.44;
}
function pillar(o, x, z) {
  cone(o, cream, x, 3.6, z, 0.42, 7.2, 0.8, 8);
  for (const [y, r, h, c] of [
    [0.29, 0.7, 0.58, blue],
    [0.65, 0.63, 0.16, gold],
    [0.89, 0.57, 0.36, pearl],
    [1.1, 0.49, 0.1, brass],
    [3.9, 0.46, 0.24, gold],
    [4.14, 0.49, 0.14, blue],
    [4.52, 0.48, 0.62, pearl],
    [4.89, 0.74, 0.16, gold],
    [5.1, 0.76, 0.28, cream],
  ])
    cone(o, c, x, y, z, r, h, 1, 8);
}
function vault(o) {
  // A clear span for the courier. Each keystone is seen from both rooms.
  for (let i = 0; i < 13; i++) {
    const a = ((i + 0.5) * Math.PI) / 13;
    box(
      o,
      i === 6 ? gold : i % 2 ? cream : pearl,
      1.96 * Math.cos(a),
      3.16 + 1.96 * Math.sin(a),
      0,
      i === 6 ? 0.85 : 0.56,
      0.45,
      0.76,
    ).rotation.z = a;
  }
  box(o, pearl, 0, 6.69, 0, 4, 3.2, 0.44);
}
function wall(o, w) {
  box(o, 0xc4a393, 0, 4, 0, w, 8, 0.38);
  const n = Math.ceil(w / 1.63);
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < n; i++) {
      const k = 1 + ((i * 3 + j * 7) % 11);
      box(
        o,
        k === 1 ? pearl : k === 3 ? 0xe6cfb0 : 0xf2ddbc,
        ((i + 0.5) / n - 0.5) * w,
        1.68 + j * 0.87,
        0,
        w / n - 0.018,
        0.855,
        0.41,
      );
    }
  box(o, blue, 0, 0.67, 0, w, 1.34, 0.48);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * w;
    box(o, night, x, 0.67, 0, w / n - 0.12, 0.84, 0.49);
    box(o, brass, x, 0.67, 0, 0.26, 0.26, 0.51).rotation.z = Math.PI * 0.25;
  }
  for (const y of [0.12, 1.26, 5.8, 7.77]) {
    box(o, blue, 0, y, 0, w, 0.26, 0.62);
    box(o, gold, 0, y + 0.081, 0, w, 0.064, 0.65);
  }
}
function pennant(o, c) {
  panel(
    o,
    gold,
    [
      [-0.86, 5.47],
      [0.86, 5.47],
      [0.86, 2.35],
      [0, 1.73],
      [-0.86, 2.35],
    ],
    0,
    0.06,
  );
  panel(
    o,
    c,
    [
      [-0.76, 5.47],
      [0.76, 5.47],
      [0.76, 2.42],
      [0, 1.88],
      [-0.76, 2.42],
    ],
    0.07,
    0.04,
  );
  box(o, oak, 0, 5.48, 0, 2.19, 0.11, 0.15);
  for (const s of sides) jewel(o, gold, 1.13 * s, 5.48, 0, 0.13);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    piece(
      o,
      gem,
      i % 2 ? light : gold,
      0.415 * Math.cos(a),
      3.66 + 0.415 * Math.sin(a),
      0.11,
      0.32,
      0.081,
      0.06,
    ).rotation.z = a;
  }
  disc(o, gold, 0, 3.66, 0.147, 0.29, 0.07);
}
function windowBay(o, c) {
  box(o, blue, 0, 3, 0.06, 2.03, 2.98, 0.16);
  disc(o, blue, 0, 4.49, 0.06, 1.015, 0.16);
  disc(o, gold, 0, 4.49, 0.15, 0.89, 0.06);
  disc(o, 0x75dfff, 0, 4.49, 0.2, 0.78, 0.06);
  for (const i of [-1, 0, 1]) {
    box(o, 0x80ceff, 0.56 * i, 2.95, 0.158, 0.49, 2.61, 0.05);
    for (let j = 0; j < 3; j++)
      piece(
        o,
        gem,
        (j + i) % 2 ? cream : c,
        0.56 * i,
        2.13 + j * 0.82,
        0.2,
        0.24,
        0.394,
        0.046,
      );
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    piece(
      o,
      gem,
      i % 2 ? cream : c,
      0.47 * Math.cos(a),
      4.49 + 0.47 * Math.sin(a),
      0.25,
      0.3,
      0.14,
      0.05,
    ).rotation.z = a;
  }
  disc(o, light, 0, 4.49, 0.26, 0.23, 0.091);
  box(o, cream, 0, 1.47, 0.16, 2.42, 0.19, 0.47);
}
function chair(o, c) {
  for (const s of sides) {
    for (const t of sides)
      box(o, oak, 0.39 * s, 0.285, 0.37 * t, 0.116, 0.57, 0.116);
    box(o, cedar, 0.39 * s, 1, -0.37, 0.129, 1.167, 0.144);
    jewel(o, gold, 0.39 * s, 1.61, -0.37, 0.084);
  }
  box(o, oak, 0, 0.57, 0, 0.93, 0.142, 0.94);
  box(o, c, 0, 0.68, 0, 0.89, 0.13, 0.9);
  box(o, oak, 0, 1.17, -0.37, 0.79, 0.722, 0.108);
  box(o, c, 0, 1.18, -0.37, 0.619, 0.586, 0.131);
}
function throne(o) {
  box(o, blue, 0, 0.11, 0, 5.7, 0.22, 3.53);
  box(o, gold, 0, 0.2, 0, 5.76, 0.067, 3.57);
  box(o, scarlet, 0, 0.32, 0, 4.921, 0.18, 2.95);
  box(o, gold, 0, 2.019, -0.66, 2.24, 3.24, 0.389);
  box(o, velvet, 0, 2.1, -0.53, 2.1, 2.98, 0.27);
  box(o, scarlet, 0, 2.08, -0.41, 1.72, 2.78, 0.223);
  box(o, brass, 0, 0.762, 0.124, 2.19, 0.72, 1.97);
  box(o, scarlet, 0, 1.19, 0.183, 2.12, 0.29, 1.81);
  for (let j = 0; j < 3; j++)
    for (let i = -1; i <= 1; i++)
      disc(o, gold, i * 0.49, 1.76 + j * 0.58, -0.286, 0.057, 0.047, 7);
  for (const s of sides) {
    box(o, gold, s * 1.12, 2.097, -0.614, 0.25, 3.55, 0.31);
    jewel(o, light, s * 1.12, 3.93, -0.614, 0.21);
    box(o, oak, s * 1.08, 1.43, 0.349, 0.26, 0.64, 1.62);
    box(o, gold, s * 1.08, 1.8, 0.349, 0.35, 0.189, 1.73);
    jewel(o, 0x31e6d2, s * 1.08, 1.68, 1.205, 0.14);
    pillar(o, 2.16 * s, -0.878);
  }
  panel(
    o,
    gold,
    [
      [-1.66, 4.03],
      [-2.05, 5.58],
      [-0.98, 4.94],
      [0, 6.25],
      [0.98, 4.94],
      [2.05, 5.58],
      [1.66, 4.03],
    ],
    -1.21,
    0.22,
  );
  for (const x of [-2, 0, 2]) jewel(o, light, x, x ? 5.59 : 6.21, -1.1, 0.18);
  box(o, light, 0, 4.045, -1.12, 3.53, 0.1, 0.35);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.8;
    disc(o, brass, x, 4.46, -0.982, 0.298, 0.07, 8);
    disc(o, night, x, 4.46, -0.92, 0.235, 0.071, 8);
  }
}
function treasure(o) {
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.72;
    box(o, oak, x, 0.473, 0, 1.42, 0.846, 1.1);
    for (let j = 0; j < 3; j++)
      box(o, cedar, x, 0.2 + j * 0.252, 0, 1.34, 0.205, 1.125);
    box(o, brass, x, 0.96, -0.471, 1.441, 1.2, 0.197).rotation.x = -0.32;
    for (const s of sides)
      box(o, gold, x + s * 0.486, 0.493, 0, 0.132, 0.963, 1.191);
    box(o, gold, x, 0.759, 0.579, 0.361, 0.283, 0.097);
    for (let j = 0; j < 28; j++) {
      const a = j * 2.4,
        r = 0.103 * Math.sqrt(j);
      cone(
        o,
        j % 2 ? gold : light,
        x + r * Math.cos(a),
        1.209 - r * 0.5,
        0.109 + r * 0.585 * Math.sin(a),
        0.169,
        0.149,
        1,
        7,
      ).rotation.z = 0.36 * Math.sin(a);
    }
    jewel(o, [0x32ffdc, 0xff4851, 0x75aaff][i + 1], x, 1.32, 0.22, 0.267);
  }
}
function library(o) {
  for (let k = -1; k <= 1; k++) {
    const x = k * 2.19;
    box(o, oak, x, 2, 0, 2.19, 4, 0.56);
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 9; i++) {
        const h = 0.424 + 0.231 * Math.cos(i * 19 + j * 2) ** 2;
        box(
          o,
          [0xbf3154, blue, 0x248178, 0xe48d40, 0x632956][
            (i * 3 + j + k + 1) % 5
          ],
          x + 0.208 * (i - 4),
          0.249 + j * 0.781 + h / 2,
          0.36,
          0.19,
          h,
          0.381,
        );
        box(
          o,
          gold,
          x + 0.208 * (i - 4),
          0.39 + j * 0.781,
          0.557,
          0.19,
          0.046,
          0.026,
        );
      }
      box(o, cedar, x, 0.204 + j * 0.781, 0.25, 2.21, 0.104, 0.78);
    }
    box(o, cedar, x, 4.126, 0.22, 2.32, 0.278, 0.89);
  }
}
function feast(o) {
  box(o, oak, 0, 0.967, 0, 6.7, 0.206, 1.45);
  box(o, cream, 0, 1.064, 0, 6.79, 0.098, 1.52);
  box(o, scarlet, 0, 1.12, 0, 6.81, 0.036, 0.49);
  for (const s of sides) {
    for (const t of sides)
      box(o, cedar, 2.97 * s, 0.486, 0.544 * t, 0.19, 0.967, 0.186);
    for (let j = -1; j <= 1; j++) {
      mount(o, j * 2, 0, 1.23 * s, s > 0 ? Math.PI : 0, (b) =>
        chair(b, scarlet),
      );
      cone(o, cream, j * 2, 1.139, s * 0.442, 0.321, 0.059, 1.11, 12);
      rock(o, 0xd48836, j * 2, 1.238, s * 0.456, 0.237, 0.111, 0.165);
      cone(o, gold, j * 2 + 0.578, 1.278, s * 0.46, 0.07, 0.32, 2, 8);
    }
    cone(o, gold, s, 1.258, 0, 0.272, 0.245, 1.52, 10);
    for (let i = 0; i < 8; i++)
      rock(
        o,
        i % 2 ? 0xb5de47 : 0xe43332,
        s + 0.241 * Math.cos(i * 2.4),
        1.442 + 0.148 * (i % 2),
        0.194 * Math.sin(i * 2.4),
        0.167,
        0.158,
        0.163,
      );
  }
}
function armoury(o) {
  for (let i = -1; i <= 1; i++) {
    const x = 1.92 * i;
    box(o, oak, x, 1.383, 0, 0.215, 2.71, 0.36);
    box(o, oak, x, 0.146, 0, 1.37, 0.294, 0.832);
    for (const s of sides) {
      beam(o, steel, x - 0.827 * s, 0.381, x + 0.839 * s, 2.932, 0.195, 0.178);
      beam(o, gold, x + 0.267 * s, 2.815, x + 0.997 * s, 2.373, 0.22, 0.121);
      jewel(o, gold, x + 0.867 * s, 2.966, 0.222, 0.107);
    }
    disc(o, gold, x, 1.47, 0.398, 0.793, 0.242, 10);
    disc(o, [scarlet, blue, 0x278e78][i + 1], x, 1.47, 0.54, 0.685, 0.119, 10);
    disc(o, light, x, 1.47, 0.641, 0.242, 0.143, 8);
  }
}

function paving(o) {
  box(o, night, 0, -0.15, 0, 36, 0.24, 20);
  for (let x = -17; x < 18; x += 2)
    for (let z = -9; z < 10; z += 2) {
      box(
        o,
        (x + z) % 4 ? 0xe8cba4 : 0xf8e7c6,
        x,
        -0.048,
        z,
        1.978,
        0.096,
        1.978,
      );
      box(o, brass, x, 0.002, z, 0.194, 0.006, 0.194).rotation.y =
        Math.PI * 0.25;
    }
  box(o, brass, 0, 0.006, 1.29, 4.47, 0.009, 17.4);
  box(o, scarlet, 0, 0.014, 1.29, 4.31, 0.009, 17.4);
  for (const s of sides) {
    box(o, light, 1.882 * s, 0.021, 1.29, 0.063, 0.009, 17.4);
    for (let j = -6; j <= 9; j++)
      box(o, gold, 1.882 * s, 0.03, j, 0.265, 0.009, 0.265).rotation.y =
        Math.PI * 0.25;
  }
  for (const { x, z, accent } of halls) {
    box(o, brass, x, 0.006, z, 10.52, 0.009, 7.49);
    box(o, accent, x, 0.016, z, 10.28, 0.009, 7.27);
    box(o, accent, x * 0.49, 0.019, z, 7.59, 0.009, 3.27);
    for (const s of sides)
      box(o, gold, x * 0.49, 0.029, z + s * 1.46, 7.59, 0.009, 0.071);
  }
  for (const [r, c] of [
    [3.4, brass],
    [3.27, gold],
    [3.12, blue],
    [2.97, night],
    [1.45, gold],
    [1.18, scarlet],
  ])
    cone(o, c, 0, 0.06 - r * 0.009, 0, r, 0.012, 1, 32);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    piece(
      o,
      gem,
      i % 2 ? light : gold,
      1.97 * Math.sin(a),
      0.068,
      1.97 * Math.cos(a),
      0.285,
      0.006,
      i % 2 ? 0.555 : 0.957,
    ).rotation.y = a;
  }
  for (let j = 0; j < 2; j++)
    for (const s of sides)
      box(
        o,
        cream,
        0.335 * s,
        0.041,
        8.67 - j * 0.65,
        0.968,
        0.024,
        0.22,
      ).rotation.y = 0.597 * s;
}
function lantern(o) {
  cone(o, brass, 0, 0.437, 0, 0.542, 0.88, 0.53, 8);
  cone(o, blue, 0, 0.94, 0, 0.388, 0.2, 1.42, 8);
  cone(o, gold, 0, 1.128, 0, 0.55, 0.17, 0.827, 8);
  cone(o, night, 0, 1.207, 0, 0.392, 0.036, 1, 8);
}
function doorway(o) {
  box(o, 0x9deaff, 0, 1.98, 0, 3.83, 3.96, 0.113);
  box(o, 0xfff6b8, 0, 1, 0, 3.86, 2, 0.152);
  for (const s of sides) {
    box(o, night, 1.954 * s, 2.06, 0.05, 0.172, 4.12, 0.29);
    beam(o, 0x326387, 0.816 * s, 2.328, 0.036 * s, 1.558, 0.137, 0.29, 0.12);
  }
  box(o, 0x326387, 0, 2.614, 0.137, 0.28, 1.69, 0.12);
  box(o, blue, 0, 4.129, 0.035, 4.141, 0.26, 0.234);
  box(o, gold, 0, 4.297, 0.031, 4.237, 0.098, 0.245);
}

// Test the sight line in plan view. Each piece has its own cutaway,
// so looking through a doorway never removes the room behind it.
function obscures({ x, z, w, d }, p, c) {
  let lo = 0,
    hi = 1;
  function clip(a, b, e) {
    if (Math.abs(b) < 1e-7) return Math.abs(a) < e;
    const u = (-e - a) / b,
      v = (e - a) / b;
    lo = Math.max(lo, Math.min(u, v));
    hi = Math.min(hi, Math.max(u, v));
    return hi >= lo;
  }
  return (
    clip(p.x - x, c.x - p.x, w + 0.29) && clip(p.z - z, c.z - p.z, d + 0.29)
  );
}

export function makeRoyalRoom() {
  const scene = new T.Scene(),
    obstacles = [],
    stones = [];
  scene.background = new T.Color(night);
  const lightSource = new T.DirectionalLight(0xffe3af, 2.21);
  lightSource.position.set(-5, 12, 5);
  lightSource.castShadow = true;
  Object.assign(lightSource.shadow.camera, {
    left: -12,
    right: 12,
    top: 12,
    bottom: -12,
    far: 34,
  });
  lightSource.shadow.camera.updateProjectionMatrix();
  lightSource.shadow.mapSize.set(1024, 1024);
  lightSource.shadow.bias = -0.00032;
  lightSource.shadow.normalBias = 0.021;
  lightSource.shadow.intensity = 0.59;
  const fill = new T.DirectionalLight(0xb1e1ff, 0.832);
  fill.position.set(4, 4, -4);
  scene.add(
    lightSource,
    lightSource.target,
    fill,
    new T.HemisphereLight(0xfff5dd, 0xffc0c9, 1.79),
  );

  const floor = group(scene);
  paving(floor);
  box(floor, night, 0, 8.22, 0, 36, 0.41, 20);
  for (let i = -3; i <= 3; i++)
    box(floor, blue, i * 5, 7.901, 0, 0.45, 0.426, 20);
  bake(floor, { cast: false });

  function solid(x, z, w, d, name, build, angle = 0, cast = true) {
    const o = group(scene, x, 0, z);
    o.name = name;
    o.rotation.y = angle;
    build(o);
    bake(o, { cast });
    obstacles.push({ x, z, w, d, o });
    return o;
  }

  for (const s of sides) {
    solid(
      s * 18,
      0,
      0.61,
      10,
      "Gallery",
      (o) => {
        wall(o, 20);
        for (const t of sides) {
          mount(o, t * 5, 0, 0.247, 0, (b) => pennant(b, scarlet));
          for (const j of [2, 8])
            mount(o, t * j, 0, 0.247, 0, (b) => windowBay(b, blue));
        }
      },
      (-s * Math.PI) / 2,
      false,
    );
    for (const t of sides) {
      solid(
        s * 12.5,
        t * 10,
        5.5,
        0.47,
        "Wing",
        (o) => {
          wall(o, 11);
          for (const j of sides)
            mount(o, j * 4.05, 0, 0.247, 0, (b) => windowBay(b, scarlet));
        },
        t > 0 ? Math.PI : 0,
        false,
      );
      solid(
        s * 7,
        t * 8.5,
        0.412,
        1.5,
        "Gallery wall",
        (o) => wall(o, 3),
        Math.PI / 2,
        false,
      );
      for (const j of sides) {
        const z = t * 5 + 2 * j;
        solid(s * 7, z, 0.71, 0.71, "Arcade column", (o) => pillar(o, 0, 0));
      }
    }
    solid(
      s * 7,
      0,
      0.571,
      3,
      "Great hall",
      (o) => {
        wall(o, 6);
        for (const j of sides)
          mount(o, 0, 0, j * 0.37, j > 0 ? 0 : Math.PI, (b) =>
            pennant(b, scarlet),
          );
      },
      Math.PI / 2,
      false,
    );
    for (const j of sides) {
      solid(
        s * (12.5 + 3.75 * j),
        0,
        1.75,
        0.38,
        "Cross passage",
        (o) => wall(o, 3.5),
        0,
        false,
      );
      solid(s * (12.5 + 2 * j), 0, 0.71, 0.71, "Arcade column", (o) =>
        pillar(o, 0, 0),
      );
    }
    solid(
      0,
      s * 10,
      7,
      0.44,
      s > 0 ? "Return to town" : "Rose gallery",
      (o) => {
        wall(o, 14);
        for (const j of sides) {
          mount(o, j * 5.34, 0, 0.236, 0, (b) => windowBay(b, scarlet));
          mount(o, j * 3.18, 0, 0.361, 0, (b) => pennant(b, scarlet));
        }
        if (s > 0) mount(o, 0, 0, 0.244, 0, doorway);
      },
      s > 0 ? Math.PI : 0,
      false,
    );
  }

  const arches = [];
  function arch(x, z, angle) {
    const o = group(scene, x, 0, z);
    o.rotation.y = angle;
    vault(o);
    bake(o, { cast: false });
    arches.push({ x, z, o, w: angle ? 0.45 : 2, d: angle ? 2 : 0.45 });
  }
  for (const s of sides) {
    arch(s * 12.5, 0, 0);
    for (const t of sides) arch(s * 7, t * 5, Math.PI / 2);
  }

  const seat = solid(0, -8, 2.952, 1.79, "Sun throne", throne);
  for (const h of halls) {
    const side = Math.sign(h.x),
      back = Math.sign(h.z);
    const large = h.build === feast;
    solid(
      h.x,
      back * (large ? 7.47 : 8.64),
      3.46,
      large ? 1.77 : 0.79,
      h.name,
      h.build,
      back > 0 ? Math.PI : 0,
    );
    const x = 15.56 * side,
      z = 4 * back;
    const stand = solid(x, z, 0.577, 0.577, "Crown stone", lantern);
    const pendant = group(stand, 0, 1.88, 0);
    jewel(pendant, h.color, 0, 0, 0, 0.442);
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5;
      jewel(
        pendant,
        light,
        0.64 * Math.sin(a),
        0.29 * Math.cos(a * 3),
        0.64 * Math.cos(a),
        0.076,
      );
    }
    bake(pendant, { cast: false });
    const socket = group(seat, (stones.length - 1.5) * 0.8, 4.46, -0.87);
    socket.name = h.name + " jewel";
    jewel(socket, h.color, 0, 0, 0, 0.222);
    bake(socket, { cast: false });
    stones.push({ x, z, pendant, socket, found: null });
  }
  const halo = group(seat, 0, 5, -1.31);
  halo.name = "Crown rays";
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    piece(
      halo,
      gem,
      i % 2 ? gold : light,
      2.4 * Math.cos(a),
      2.4 * Math.sin(a),
      0,
      i % 2 ? 0.26 : 0.54,
      0.105,
      0.061,
    ).rotation.z = a;
  }
  bake(halo, { cast: false });

  function reset() {
    halo.visible = false;
    for (const stone of stones) {
      stone.found = null;
      stone.socket.visible = false;
      stone.pendant.visible = true;
      stone.pendant.scale.setScalar(1);
    }
  }
  reset();
  function clear(p) {
    for (const { x, z, w, d } of obstacles) {
      const dx = p.x - x,
        dz = p.z - z;
      const a = w + 0.399 - Math.abs(dx),
        b = d + 0.399 - Math.abs(dz);
      if (a <= 0 || b <= 0) continue;
      if (a < b) p.x += dx < 0 ? -a : a;
      else p.z += dz < 0 ? -b : b;
    }
    p.x = T.MathUtils.clamp(p.x, -16.99, 16.99);
    p.z = T.MathUtils.clamp(p.z, -9.12, 9.15);
  }
  return {
    scene,
    clear,
    reset,
    spawn: { x: 0, z: 7.9 },
    exit: { x: 0, z: 9.15 },
    leaving: (p) => p.z >= 9 && Math.abs(p.x) < 1.74,
    update(camera, time, p) {
      lightSource.target.position.set(p.x, 0, p.z);
      lightSource.position.set(p.x - 5, 12, p.z + 5);
      for (const b of obstacles) b.o.visible = !obscures(b, p, camera.position);
      for (const b of arches) b.o.visible = !obscures(b, p, camera.position);
      let count = 0;
      // A gem springs up, turns and shrinks into a matching setting on
      // the royal crown. Lighting all four reveals a revolving sun.
      for (const stone of stones) {
        const { x, z, pendant, socket } = stone;
        if (stone.found === null && Math.hypot(x - p.x, z - p.z) < 2.4) {
          socket.visible = true;
          stone.found = time;
        }
        if (socket.visible) count++;
        const t =
          stone.found === null
            ? 0
            : T.MathUtils.clamp((time - stone.found) / 0.87, 0, 1);
        pendant.visible = t < 1;
        pendant.scale.setScalar(1 + 0.29 * Math.sin(t * Math.PI) - t * t);
        pendant.position.y = 1.92 + 0.116 * Math.sin(time * 2.9) + 2.3 * t * t;
        pendant.rotation.y = time * 1.4 + t * 2 * Math.PI;
      }
      halo.visible = count === 4;
      halo.rotation.z = time * 0.24;
    },
  };
}
