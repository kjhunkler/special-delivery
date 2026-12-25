import { OctahedronGeometry, MathUtils } from "three";
import {
  bake,
  box,
  cone,
  form,
  group,
  piece,
  rock,
  visibleGroup,
} from "../model.js";
import { beam, mount } from "../village/details.js";

const jewel = new OctahedronGeometry();
const oak = 0x914224,
  bark = 0x5b3024,
  gold = 0xffb527,
  honey = 0xffde69,
  ivory = 0xfff1c7,
  ink = 0x332238;
const sides = [-1, 1];
const { sin, cos, PI } = Math;

// Only bake independent joints. The world markers and positioning belong to
// the caller, so none of the animations move the root or affect navigation.
function tuft(o, x, y, z, scale = 1) {
  for (let i = -1; i <= 1; i++)
    piece(
      o,
      jewel,
      i === 0 ? 0x5f983d : 0x96c640,
      x + i * 0.068 * scale,
      y + 0.085 * scale,
      z,
      0.059 * scale,
      (i === 0 ? 0.19 : 0.134) * scale,
      0.055 * scale,
    ).rotation.z = -i * 0.68;
}
function cheeks(o, y, z, width) {
  for (const s of sides) {
    rock(o, ink, s * width, y, z, 0.032, 0.049, 0.026);
    rock(
      o,
      ivory,
      s * width + 0.009,
      y + 0.013,
      z + 0.023,
      0.012,
      0.013,
      0.009,
    );
    rock(
      o,
      0xff8769,
      s * (width + 0.035),
      y - 0.055,
      z - 0.017,
      0.038,
      0.018,
      0.019,
    );
  }
}
function chest(o, c) {
  box(o, bark, 0, 0.31, 0, 0.94, 0.52, 0.61);
  for (const s of sides) {
    for (let i = 0; i < 3; i++)
      box(
        o,
        i === 1 ? 0xb85429 : oak,
        0,
        0.199 + i * 0.128,
        s * 0.31,
        0.93,
        0.117,
        0.028,
      );
    box(o, c, s * 0.31, 0.315, 0, 0.11, 0.55, 0.681);
    for (const z of sides) {
      box(o, bark, s * 0.37, 0.065, z * 0.21, 0.18, 0.15, 0.17);
      rock(o, gold, s * 0.31, 0.29, z * 0.343, 0.03, 0.03, 0.019);
    }
  }
  for (const y of [0.107, 0.538]) box(o, gold, 0, y, 0, 1, 0.073, 0.695);
  // The closed lid conceals the gems just above the rim.
  const lid = group(o, 0, 0.575, -0.34);
  box(lid, oak, 0, 0.12, 0.34, 0.95, 0.24, 0.66);
  box(lid, 0xb85429, 0, 0.259, 0.34, 0.947, 0.099, 0.46);
  box(lid, gold, 0, 0.034, 0.34, 1, 0.069, 0.7);
  for (const s of sides) {
    box(lid, c, s * 0.31, 0.161, 0.34, 0.115, 0.312, 0.677);
    box(lid, honey, s * 0.31, 0.32, 0.34, 0.125, 0.03, 0.68);
  }
  for (const z of [0, 0.697]) {
    box(lid, gold, 0, -0.015, z, 0.23, 0.23, 0.058).rotation.z = 0.785;
    piece(lid, jewel, c, 0, -0.015, z, 0.089, 0.112, 0.071);
  }
  const hoard = group(o, 0, 0.555, 0);
  for (let i = 0; i < 9; i++)
    cone(
      hoard,
      i % 2 ? honey : gold,
      ((i % 3) - 1) * 0.286,
      0.026,
      Math.floor(i / 3) * 0.153 - 0.153,
      0.118,
      0.087,
      1,
      8,
    );
  for (let i = -1; i <= 1; i++)
    piece(
      hoard,
      jewel,
      i === 0 ? c : 0x4beacc,
      i * 0.214,
      0.13,
      0.013,
      0.133,
      i === 0 ? 0.203 : 0.14,
      0.124,
    ).rotation.z = -i * 0.39;
  bake(lid);
  bake(hoard);
  return (t, k, bounce, near) => {
    lid.rotation.x =
      -1.51 * k - 0.18 * bounce - 0.043 * near * (1 - k) * (1 + sin(t * 5));
    hoard.visible = k > 0.16;
    hoard.position.y = 0.53 + 0.06 * k + 0.18 * bounce;
  };
}

function flower(o, c) {
  cone(o, 0x399262, 0, 0.38, 0, 0.058, 0.79, 0.68, 7);
  rock(o, 0x4d923d, 0, 0.024, 0, 0.33, 0.109, 0.322);
  for (const s of sides) {
    rock(
      o,
      0x7bba42,
      s * 0.172,
      0.3 + s * 0.102,
      0,
      0.242,
      0.079,
      0.112,
    ).rotation.z = s * 0.59;
    tuft(o, s * 0.27, 0.04, s * 0.13);
  }
  const bloom = group(o, 0, 0.75, 0);
  for (let i = 0; i < 9; i++) {
    const a = (i * 2 * PI) / 9;
    mount(bloom, 0, 0, 0, a, (p) => {
      rock(p, c, 0, 0.08, 0.294, 0.145, 0.114, 0.275).rotation.x = -0.43;
      piece(p, jewel, ivory, 0, 0.181, 0.341, 0.04, 0.022, 0.107).rotation.x =
        -0.43;
    });
  }
  rock(bloom, gold, 0, 0.148, 0, 0.212, 0.186, 0.212);
  for (let i = 0; i < 7; i++) {
    const a = (i * 2 * PI) / 7;
    rock(
      bloom,
      honey,
      0.116 * sin(a),
      0.287,
      0.116 * cos(a),
      0.041,
      0.044,
      0.041,
    );
  }
  bake(bloom);
  return (t, k, bounce, near) => {
    const spread = 0.44 + 0.56 * k + 0.17 * bounce;
    bloom.scale.set(spread, 1.36 - 0.36 * k + 0.14 * bounce, spread);
    bloom.rotation.set(
      0.25 + 0.087 * sin(t * 2),
      t * 0.37 + 2.3 * k,
      (0.08 + 0.13 * near) * sin(t * 2.4),
    );
  };
}

function stone(o, c) {
  cone(o, 0x554866, 0, 0.092, 0, 0.49, 0.21, 0.91, 8);
  cone(o, gold, 0, 0.176, 0, 0.459, 0.041, 0.98, 8);
  cone(o, 0x887c9b, 0, 0.247, 0, 0.434, 0.101, 0.81, 8);
  const rune = group(o),
    satellites = group(o);
  box(rune, 0x4b4267, 0, 0, 0, 0.532, 0.532, 0.32).rotation.z = PI * 0.25;
  for (const s of sides) {
    box(rune, gold, 0, 0, s * 0.163, 0.433, 0.433, 0.035).rotation.z =
      PI * 0.25;
    box(rune, 0x45335c, 0, 0, s * 0.184, 0.37, 0.37, 0.02).rotation.z =
      PI * 0.25;
    for (const a of sides)
      beam(rune, c, a * 0.146, 0.022, 0, -0.128, s * 0.2, 0.048);
    piece(rune, jewel, ivory, 0, 0.084, s * 0.211, 0.063, 0.099, 0.041);
  }
  for (let i = 0; i < 4; i++) {
    const a = i * PI * 0.5;
    piece(
      satellites,
      jewel,
      c,
      0.49 * sin(a),
      0,
      0.49 * cos(a),
      0.09,
      0.159,
      0.09,
    );
  }
  bake(rune);
  bake(satellites);
  return (t, k, bounce, near) => {
    rune.position.y = 0.645 + 0.32 * k + 0.219 * bounce + 0.05 * sin(2 * t);
    rune.rotation.y = t * 0.37 + k * PI * 2;
    satellites.position.y = 0.223 + 0.6 * k + 0.07 * near;
    satellites.rotation.set(0.32 * k, -t * 0.75 - k * PI * 2, 0.23 * k);
  };
}

function toadstool(o, c, x, z, s) {
  mount(o, x, 0, z, 0, (p) => {
    cone(p, ivory, 0, 0.337 * s, 0, 0.208 * s, 0.68 * s, 0.71, 10);
    cone(p, 0xfacc8c, 0, 0.59 * s, 0, 0.42 * s, 0.113 * s, 1.15, 12);
    cone(p, c, 0, 0.754 * s, 0, 0.524 * s, 0.29 * s, 0.681, 12);
    cone(p, c, 0, 0.949 * s, 0, 0.357 * s, 0.107 * s, 0.516, 12);
    for (let i = 0; i < 7; i++) {
      const a = (i * PI * 2) / 7;
      rock(
        p,
        ivory,
        0.43 * s * sin(a),
        0.77 * s,
        0.43 * s * cos(a),
        0.071 * s,
        0.073 * s,
        0.071 * s,
      );
    }
    rock(p, ivory, 0, 1.004 * s, 0, 0.094 * s, 0.014 * s, 0.094 * s);
  });
}
function mushroom(o, c) {
  const big = group(o),
    small = group(o);
  toadstool(big, c, 0, 0, 1);
  cheeks(big, 0.353, 0.154, 0.081);
  for (const s of sides) {
    tuft(o, s * 0.28, 0, -0.21);
    toadstool(small, s < 0 ? gold : c, s * 0.369, 0.172, 0.368 + s * 0.068);
  }
  bake(big);
  bake(small);
  return (t, k, bounce, near) => {
    const h =
      1 + 0.11 * k + 0.325 * bounce + (0.023 + near * 0.04) * sin(t * 3);
    big.scale.set(1 / Math.sqrt(h), h, 1 / Math.sqrt(h));
    big.rotation.z = 0.085 * sin(t * 2) + 0.18 * bounce;
    small.visible = k > 0;
    small.scale.setScalar(k + 0.23 * bounce);
  };
}

function dig(o, c) {
  rock(o, oak, 0, 0.048, 0, 0.496, 0.244, 0.46);
  for (let i = 0; i < 10; i++) {
    const a = i * PI * 0.2;
    rock(
      o,
      i % 2 ? 0xad623a : bark,
      0.373 * sin(a),
      0.083,
      0.38 * cos(a),
      0.139,
      0.11,
      0.148,
    );
  }
  const spade = group(o, 0.112, 0.17, -0.107);
  box(spade, 0x6985a1, 0, 0.148, 0, 0.288, 0.334, 0.046);
  box(spade, 0xceebed, 0, 0.291, 0, 0.32, 0.041, 0.067);
  box(spade, bark, 0, 0.542, 0, 0.063, 0.478, 0.069);
  for (const s of sides)
    beam(spade, gold, 0, 0.716, s * 0.111, 0.889, 0, 0.054);
  box(spade, c, 0, 0.91, 0, 0.324, 0.089, 0.092);
  const carrot = group(o, -0.12, 0.23, 0.075);
  cone(carrot, 0xfc6b16, 0, 0, 0, 0.045, 0.426, 4, 10);
  rock(carrot, 0xff8529, 0, 0.21, 0, 0.187, 0.11, 0.181);
  tuft(carrot, 0, 0.287, 0, 1.39);
  cheeks(carrot, 0.179, 0.139, 0.066);
  bake(carrot);
  bake(spade);
  return (t, k, bounce, near) => {
    spade.rotation.z =
      -0.175 - 0.154 * k - 0.233 * bounce + 0.061 * near * sin(t * 5);
    carrot.scale.setScalar(0.36 + 0.64 * k);
    carrot.position.y = 0.12 + 0.51 * k + 0.365 * bounce;
    carrot.rotation.z = 0.123 * sin(t * 3) + 0.31 * bounce;
  };
}

function belfry(o, c) {
  for (const s of sides) {
    const x = s * 0.412;
    box(o, oak, x, 0.627, 0, 0.112, 1.27, 0.136);
    box(o, bark, x, 0.07, 0, 0.24, 0.156, 0.385);
    box(o, gold, x, 1.204, 0, 0.137, 0.169, 0.184);
    tuft(o, x, 0.057, 0.217, 0.8);
  }
  box(o, bark, 0, 1.304, 0, 1.118, 0.114, 0.196);
  box(o, c, 0, 1.385, 0, 1.144, 0.066, 0.277);
  const bell = group(o, 0, 1.27, 0);
  cone(bell, bark, 0, -0.138, 0, 0.047, 0.292, 1, 8);
  form(
    bell,
    gold,
    [
      [-0.755, 0.314],
      [-0.675, 0.314],
      [-0.571, 0.221],
      [-0.319, 0.189],
      [-0.223, 0.122],
      [-0.202, 0],
    ],
    12,
  );
  cone(bell, honey, 0, -0.689, 0, 0.327, 0.038, 1, 12);
  cone(bell, c, 0, -0.388, 0, 0.206, 0.097, 0.948, 12);
  cone(bell, oak, 0, -0.76, 0, 0.308, 0.027, 1, 12);
  rock(bell, gold, 0, -0.794, 0, 0.094, 0.104, 0.094);
  const ribbon = group(bell, 0, -0.841, 0);
  box(ribbon, c, 0, -0.118, 0, 0.14, 0.249, 0.049);
  piece(ribbon, jewel, ivory, 0, -0.118, 0, 0.045, 0.085, 0.048);
  bake(bell);
  bake(ribbon);
  return (t, k, bounce, near, age) => {
    const swing = sin(age * 14) * Math.exp(-age * 2);
    bell.rotation.x = 1.08 * swing + (0.041 + 0.065 * near) * sin(2.3 * t);
    bell.rotation.z = 0.106 * swing;
    ribbon.visible = k > 0;
    ribbon.scale.y = k;
    ribbon.rotation.x = -0.85 * swing;
  };
}
function shell(o, c) {
  rock(o, 0xe29c68, 0, 0.067, 0, 0.49, 0.19, 0.467);
  const lid = group(o, 0, 0.353, -0.337);
  for (let i = -4; i <= 4; i++) {
    const yaw = i * 0.217,
      length = 0.447 - 0.006 * i * i;
    for (const side of sides) {
      const top = side > 0;
      mount(top ? lid : o, 0, top ? 0 : 0.353, top ? 0 : -0.337, yaw, (p) => {
        rock(
          p,
          i % 2 ? c : 0xffaf9a,
          0,
          side * 0.09,
          length,
          0.136,
          0.169,
          length,
        );
        rock(
          p,
          ivory,
          0,
          side * 0.015,
          length * 1.56,
          0.124,
          0.083,
          length * 0.487,
        );
      });
    }
  }
  const pearl = group(o);
  rock(pearl, 0xffe3fa, 0, 0, 0, 0.196, 0.196, 0.196);
  rock(pearl, ivory, -0.073, 0.1, 0.132, 0.046, 0.046, 0.046);
  bake(lid);
  bake(pearl);
  return (t, k, bounce, near) => {
    lid.rotation.x =
      -1.564 * k -
      0.195 * bounce -
      (1 - k) * (0.23 + 0.099 * near) * (1 + sin(t * 2));
    pearl.visible = k > 0.211;
    pearl.position.y = 0.337 + 0.38 * k + 0.23 * bounce + 0.046 * sin(t * 3);
    pearl.scale.setScalar(k);
  };
}
function nest(o, c) {
  cone(o, bark, 0, 0.179, 0, 0.31, 0.359, 1.49, 10);
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 10; i++) {
      const a = ((i + j * 0.5) * PI) / 5,
        r = 0.35 + 0.057 * j;
      const twig = box(
        o,
        (i + j) % 2 ? 0xd88c43 : oak,
        r * sin(a),
        0.093 + j * 0.113,
        r * cos(a),
        0.36,
        0.09,
        0.08,
      );
      twig.rotation.set(0, a, 0.147, "YXZ");
    }
  }
  rock(o, ivory, 0, 0.43, 0, 0.302, 0.286, 0.295);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    piece(
      o,
      jewel,
      c,
      0.28 * sin(a),
      0.471,
      0.28 * cos(a),
      0.044,
      0.084,
      0.044,
    );
  }
  const egg = group(o),
    chick = group(o);
  rock(egg, ivory, 0, 0.68, 0, 0.31, 0.365, 0.3);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3;
    rock(egg, c, 0.25 * sin(a), 0.831, 0.25 * cos(a), 0.044, 0.067, 0.044);
  }
  rock(chick, honey, 0, 0, 0, 0.27, 0.25, 0.248);
  cheeks(chick, 0.02, 0.212, 0.115);
  piece(chick, jewel, 0xf88023, 0, -0.042, 0.247, 0.072, 0.059, 0.125);
  for (const s of sides)
    rock(chick, gold, s * 0.051, 0.228, 0, 0.049, 0.103, 0.044).rotation.z =
      -s * 0.412;
  bake(egg);
  bake(chick);
  return (t, k, bounce, near) => {
    egg.visible = k < 0.44;
    egg.rotation.z = (near * 0.16 + 0.054) * sin(t * 6);
    chick.visible = k >= 0.44;
    chick.position.y = 0.49 + 0.45 * k + 0.215 * bounce + 0.032 * sin(t * 4);
    chick.rotation.set(
      0.075 * sin(3 * t),
      0.62 * sin(t * 1.56) + k * PI * 2,
      0.117 * sin(t * 2.67),
    );
  };
}
const shapes = {
  chest,
  bloom: flower,
  stone,
  mushroom,
  dig,
  bell: belfry,
  shell,
  nest,
};
export function makeProp(parent, kind, color) {
  const root = visibleGroup(parent);
  const animate = shapes[kind](root, color);
  bake(root);
  function update(time, elapsed, found, near) {
    const age = found ? MathUtils.clamp(elapsed, 0, 3) : 0;
    const open = MathUtils.smoothstep(age, 0, 0.45);
    const bounce = age < 2 ? Math.exp(-age * 2.3) * sin(age * 12) : 0;
    animate(time, open, bounce, near ? 1 : 0, age);
  }
  update(0, Infinity, false, false);
  return { root, update };
}
