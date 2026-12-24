import * as T from "three";
import { bake, box, form, piece, rock } from "../model.js";
import { ears } from "../head.js";
import { portraitFace } from "./portrait-face.js";

const gold = 0xffbc46,
  ivory = 0xfff3d9;
const sides = [-1, 1];
const bead = new T.IcosahedronGeometry(1, 0);
const point = new T.OctahedronGeometry(1);
function tint(color, light) {
  return new T.Color(color).multiplyScalar(light).getHex();
}
function curl(head, color, ...size) {
  return piece(head, bead, color, ...size);
}
function band(head, color, y, height, r, depth = r * 0.93) {
  return form(
    head,
    color,
    [
      [y - height / 2, r, depth],
      [y + height / 2, r, depth],
    ],
    16,
  );
}

// Crown with a lifted hairline at the front, tucked behind the ears.
function hairline(head, { style, hair }) {
  const light = tint(hair, 1.3);
  const dark = tint(hair, 0.75);
  const cap = form(
    head,
    dark,
    [
      [-0.215, 0.26, 0.255, -0.052],
      [-0.118, 0.407, 0.386, -0.04],
      [0.115, 0.45, 0.419, -0.022],
      [0.319, 0.372, 0.357],
      [0.427, 0.236, 0.219],
      [0.453, 0],
    ],
    16,
  );
  const pos = cap.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const fringe = T.MathUtils.smoothstep(pos.getZ(i), -0.22, 0.24);
    pos.setY(
      i,
      pos.getY(i) + [0.39, 0.31, 0.14, 0, 0, 0][Math.floor(i / 16)] * fringe,
    );
  }
  cap.geometry.computeVertexNormals();
  for (const side of sides) {
    rock(
      head,
      hair,
      side * 0.391,
      0.095,
      0.128,
      0.066,
      0.175,
      0.119,
    ).rotation.x = -0.33;
  }
  // Draw the parting above the brows. On cropped hair, let the brim,
  // coils or the headwrap form the hairline instead.
  if (["plume", "wrap", "stubble", "curls", "puff"].includes(style)) return;
  const short = [
    "peaked",
    "wizard",
    "toque",
    "straw",
    "hen",
    "hood",
    "cap",
    "rancher",
    "gourd",
    "bough",
    "veil",
    "bycocket",
    "lumber",
    "toadstool",
    "goggles",
    "headlamp",
    "edelweiss",
    "rushes",
    "frog",
  ].includes(style);
  const sweep = [
    "bun",
    "beard",
    "buns",
    "wreath",
    "topknot",
    "cap",
    "veil",
    "lumber",
  ].includes(style)
    ? 1
    : -1;
  if (style === "bob") {
    for (let i = -2; i <= 2; i++) {
      rock(
        head,
        i % 2 ? hair : light,
        i * 0.129,
        0.295,
        0.314 - i * i * 0.017,
        0.134,
        0.19,
        0.119,
      ).rotation.z = i * -0.16;
    }
    return;
  }
  for (const side of sides) {
    const big = side === sweep;
    const fringe = rock(
      head,
      big ? light : hair,
      side * (big ? 0.135 : 0.23),
      short ? 0.225 : 0.296,
      short ? 0.29 : 0.286,
      big ? 0.267 : 0.21,
      short ? 0.079 : 0.152,
      short ? 0.093 : 0.159,
    );
    fringe.rotation.order = "YXZ";
    fringe.rotation.y = side * 0.42;
    fringe.rotation.z = -side * (short ? 0.24 : 0.48);
  }
  if (!short)
    rock(
      head,
      hair,
      -0.045 * sweep,
      0.38,
      0.16,
      0.27,
      0.115,
      0.229,
    ).rotation.z = -0.21 * sweep;
}

function hairStyles(head, { style, hair, cloth, trim, accent }) {
  const light = tint(hair, 1.32);
  const dark = tint(hair, 0.68);
  if (style === "rushes") {
    // A short salt-and-pepper beard sits below the painted moustache.
    for (let i = -3; i <= 3; i++)
      curl(
        head,
        i % 2 ? hair : dark,
        i * 0.106,
        -0.326 + i * i * 0.018,
        0.236 - i * i * 0.014,
        0.105,
        0.126,
        0.079,
      );
  }
  if (style === "frog") {
    for (const s of sides) {
      curl(head, dark, s * 0.402, -0.043, -0.081, 0.122, 0.211, 0.178);
      curl(head, hair, s * 0.415, -0.228, 0.012, 0.1, 0.13, 0.12);
      curl(head, accent, s * 0.425, -0.311, 0.04, 0.082, 0.044, 0.074);
      curl(head, hair, s * 0.439, -0.413, 0.055, 0.091, 0.116, 0.112);
    }
  }
  if (style === "lotus") {
    // Tiered mint-green curls with pearls threaded down both sides.
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.54;
      curl(
        head,
        i % 2 ? hair : dark,
        0.4 * Math.sin(a),
        -0.122,
        -0.37 * Math.cos(a) - 0.054,
        0.152,
        0.434 - 0.014 * i * i,
        0.17,
      ).rotation.x = 0.24;
    }
    for (const s of sides) {
      curl(head, light, s * 0.41, 0.12, 0.108, 0.086, 0.203, 0.112).rotation.z =
        s * 0.32;
      curl(head, gold, s * 0.462, -0.075, 0.052, 0.046, 0.073, 0.046);
      curl(head, ivory, s * 0.462, -0.171, 0.052, 0.06, 0.07, 0.06);
    }
  }
  if (style === "curls" || style === "puff") {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      const y = 0.203 + 0.105 * Math.cos(a) + Math.sin(i * 5) * 0.022;
      curl(
        head,
        i % 3 ? hair : light,
        0.35 * Math.sin(a),
        y,
        0.297 * Math.cos(a),
        0.193,
        0.2,
        0.194,
      );
    }
    rock(head, hair, 0, 0.393, -0.022, 0.395, 0.163, 0.35);
    if (style === "puff") {
      band(head, accent, 0.249, 0.073, 0.493).rotation.x = -0.25;
      rock(head, cloth, 0.143, 0.468, -0.16, 0.237, 0.097, 0.245);
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 0.4;
        curl(
          head,
          i % 2 ? hair : light,
          0.183 + Math.sin(a) * 0.136,
          0.625,
          -0.16 + Math.cos(a) * 0.13,
          0.22,
          0.227,
          0.22,
        );
      }
    } else {
      for (const side of sides)
        curl(head, light, side * 0.156, 0.42, 0.11, 0.181, 0.205, 0.203);
    }
  }
  if (style === "bun") {
    rock(head, hair, 0, 0.348, -0.095, 0.399, 0.147, 0.311);
    rock(head, trim, 0, 0.406, -0.219, 0.241, 0.12, 0.207);
    rock(head, light, 0, 0.523, -0.281, 0.262, 0.207, 0.229);
    box(head, 0x935026, 0, 0.486, -0.313, 0.729, 0.033, 0.032).rotation.z =
      -0.26;
    curl(head, accent, -0.35, 0.58, -0.313, 0.055, 0.055, 0.055);
  }
  if (["bob", "wreath", "braid", "toadstool"].includes(style)) {
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.497;
      rock(
        head,
        i % 2 ? hair : dark,
        0.385 * Math.sin(a),
        -0.017,
        -0.344 * Math.cos(a) - 0.052,
        0.147,
        0.324 + Math.cos(a) * 0.034,
        0.149,
      ).rotation.x = 0.17;
    }
    if (style === "bob") {
      for (const side of sides)
        rock(
          head,
          accent,
          -0.351 + side * 0.086,
          0.283 - side * 0.054,
          0.3,
          0.118,
          0.108,
          0.074,
        ).rotation.z = 0.58;
      curl(head, ivory, -0.351, 0.283, 0.374, 0.055, 0.055, 0.041);
    }
  }
  if (style === "topknot") {
    rock(head, hair, 0, 0.36, -0.06, 0.39, 0.16, 0.33);
    rock(head, accent, 0, 0.49, -0.07, 0.19, 0.08, 0.18);
    rock(head, light, 0, 0.64, -0.07, 0.24, 0.2, 0.22);
    // Two poppies tucked into the knot.
    for (const side of sides) {
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5 + 0.4;
        piece(
          head,
          point,
          cloth,
          side * 0.27 + 0.065 * Math.sin(a),
          0.44 + 0.065 * Math.cos(a),
          0.17,
          0.085,
          0.085,
          0.05,
        );
      }
      curl(head, 0x3a2431, side * 0.27, 0.44, 0.21, 0.045, 0.045, 0.035);
    }
  }
  if (style === "goggles") {
    // A short, wind-blown beard.
    form(
      head,
      dark,
      [
        [-0.42, 0, 0, 0.26],
        [-0.36, 0.17, 0.1, 0.25],
        [-0.27, 0.31, 0.2, 0.13],
        [-0.2, 0.33, 0.2, 0.05],
      ],
      12,
    );
    for (let i = -2; i <= 2; i++)
      curl(
        head,
        i % 2 ? light : hair,
        i * 0.12 + 0.02,
        -0.33 + Math.abs(i) * 0.045,
        0.3 - Math.abs(i) * 0.04,
        0.1,
        0.1,
        0.08,
      ).rotation.z = 0.3;
  }
  if (style === "headlamp") {
    // Two thick copper plaits, tied with gold.
    for (const side of sides) {
      for (let i = 0; i < 4; i++)
        curl(
          head,
          i % 2 ? light : hair,
          side * (0.42 + 0.03 * i),
          -0.1 - i * 0.125,
          0.05 + 0.035 * i,
          0.13 - i * 0.008,
          0.12,
          0.12,
        ).rotation.z = i % 2 ? 0.4 : -0.4;
      curl(head, accent, side * 0.53, -0.56, 0.17, 0.09, 0.055, 0.09);
      curl(head, hair, side * 0.54, -0.65, 0.18, 0.08, 0.1, 0.08);
    }
  }
  if (style === "edelweiss") {
    // One golden plait goes all the way round the head.
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      curl(
        head,
        i % 2 ? hair : light,
        0.41 * Math.sin(a),
        0.31 + 0.07 * Math.cos(a),
        0.385 * Math.cos(a) - 0.01,
        0.115,
        0.095,
        0.105,
      ).rotation.z = i % 2 ? 0.5 : -0.5;
    }
  }
  if (style === "hen" || style === "bough") {
    // Low pigtails, or one long plait over the shoulder.
    for (const side of style === "hen" ? sides : [1])
      for (let i = 0; i < (style === "hen" ? 3 : 5); i++)
        curl(
          head,
          i % 2 ? light : hair,
          side * (0.41 + (style === "hen" ? 0.05 * i : -0.02 * i)),
          -0.09 - i * 0.1,
          0.01 + 0.03 * i,
          0.12 - i * 0.012,
          0.12,
          0.11,
        );
  }
  if (style === "cap") {
    // Mutton chops.
    for (const side of sides)
      for (let i = 0; i < 2; i++)
        rock(
          head,
          i ? light : hair,
          side * (0.385 - i * 0.05),
          -0.08 - i * 0.13,
          0.13 + i * 0.07,
          0.09,
          0.14,
          0.13,
        );
  }
  if (style === "veil") {
    for (const side of sides)
      rock(head, hair, side * 0.36, -0.15, -0.02, 0.12, 0.25, 0.17);
  }
  if (style === "beard" || style === "lumber") {
    form(
      head,
      dark,
      [
        [-0.48, 0, 0, 0.291],
        [-0.42, 0.169, 0.107, 0.27],
        [-0.314, 0.311, 0.221, 0.146],
        [-0.228, 0.368, 0.224, 0.062],
        [-0.19, 0.287, 0.17, 0.04],
      ],
      12,
    );
    for (let i = -2; i <= 2; i++) {
      const j = Math.abs(i);
      rock(
        head,
        i % 2 ? light : hair,
        i * 0.113,
        -0.385 + j * 0.049,
        0.331 - j * 0.037,
        0.098,
        0.103,
        0.086,
      ).rotation.z = -i * 0.199;
    }
  }
  for (const side of sides) {
    if (style === "buns") {
      rock(
        head,
        trim,
        side * 0.359,
        0.26,
        -0.059,
        0.092,
        0.21,
        0.207,
      ).rotation.z = side * 0.69;
      rock(head, hair, side * 0.456, 0.36, -0.085, 0.23, 0.222, 0.216);
      rock(head, light, side * 0.514, 0.388, 0.022, 0.145, 0.12, 0.119);
      curl(head, accent, side * 0.399, 0.275, 0.173, 0.082, 0.081, 0.069);
    }
    if (style === "braid") {
      for (let i = 0; i < 5; i++) {
        curl(
          head,
          i % 2 ? hair : light,
          side * (0.452 - 0.01 * i),
          -0.091 - i * 0.092,
          0.009 + 0.026 * i,
          0.127 - i * 0.011,
          0.128,
          0.108,
        ).rotation.z = i % 2 ? 0.48 : -0.48;
      }
      curl(head, accent, side * 0.404, -0.422, 0.104, 0.093, 0.052, 0.102);
    }
    if (style === "beard" || style === "lumber")
      rock(
        head,
        hair,
        side * 0.346,
        -0.143,
        0.144,
        0.081,
        0.184,
        0.122,
      ).rotation.z = -side * 0.35;
    if (["wrap", "bun", "feather", "puff"].includes(style)) {
      curl(head, gold, side * 0.43, -0.122, 0.026, 0.041, 0.04, 0.04);
      piece(
        head,
        point,
        style === "bun" ? ivory : accent,
        side * 0.43,
        -0.199,
        0.026,
        0.05,
        0.073,
        0.052,
      );
    }
  }
}

function headwear(head, { style, cloth, trim, accent }) {
  const hat = (color, rings) => form(head, color, rings, 16);
  const jewel = (color, y, z) =>
    piece(head, point, color, 0, y, z, 0.069, 0.097, 0.038);
  if (style === "plume" || style === "stubble") {
    const steel = style === "plume" ? 0x7796c3 : 0x517794;
    hat(steel, [
      [0.166, 0.485, 0.449],
      [0.337, 0.449, 0.405],
      [0.49, 0.278, 0.277],
      [0.554, 0],
    ]);
    band(head, trim, 0.173, 0.067, 0.493);
    band(head, gold, 0.21, 0.03, 0.491);
    jewel(gold, 0.244, 0.45);
    for (const side of sides) {
      rock(head, steel, side * 0.428, 0.04, -0.01, 0.083, 0.209, 0.233);
      curl(head, accent, side * 0.458, 0.073, 0.161, 0.048, 0.048, 0.048);
    }
    if (style === "plume") {
      rock(head, gold, 0, 0.541, -0.022, 0.101, 0.083, 0.097);
      rock(head, 0xd42941, 0, 0.674, -0.158, 0.124, 0.156, 0.273).rotation.x =
        0.34;
      rock(head, 0xf54438, 0, 0.723, -0.36, 0.116, 0.109, 0.24).rotation.x =
        -0.25;
      rock(head, 0xaf253d, 0, 0.545, -0.534, 0.093, 0.224, 0.105).rotation.x =
        0.54;
    }
  } else if (style === "wizard" || style === "straw") {
    const straw = style === "straw";
    hat(straw ? 0xe6a33a : trim, [
      [0.219, 0.379],
      [0.26, 0.679],
      [0.303, 0.665],
      [0.306, 0.416],
    ]).rotation.x = -0.075;
    if (straw) {
      hat(0xffce61, [
        [0.274, 0.445],
        [0.472, 0.389],
        [0.558, 0.305],
        [0.558, 0],
      ]);
      band(head, cloth, 0.358, 0.113, 0.454, 0.454);
      for (let i = 0; i < 4; i++)
        curl(
          head,
          0xffe998,
          0.293 + i * 0.041,
          0.389 + i * 0.055,
          0.343 - i * 0.013,
          0.045,
          0.067,
          0.035,
        ).rotation.z = -0.39;
    } else {
      hat(cloth, [
        [0.268, 0.461],
        [0.472, 0.364],
        [0.651, 0.245, 0.243, -0.041],
        [0.796, 0.171, 0.17, -0.151],
        [0.894, 0.082, 0.161, -0.354],
        [0.899, 0, 0, -0.543],
      ]);
      band(head, trim, 0.376, 0.106, 0.439, 0.439);
      jewel(accent, 0.387, 0.457);
      curl(head, gold, 0, 0.867, -0.528, 0.081, 0.082, 0.079);
      for (const side of sides)
        piece(
          head,
          point,
          ivory,
          0.127 * side,
          side > 0 ? 0.491 : 0.557,
          side > 0 ? 0.332 : 0.251,
          0.039,
          0.057,
          0.041,
        );
    }
  } else if (style === "toque") {
    band(head, ivory, 0.317, 0.241, 0.473);
    band(head, cloth, 0.238, 0.041, 0.48);
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7;
      rock(
        head,
        i % 2 ? ivory : 0xffffff,
        0.312 * Math.sin(a),
        0.524,
        0.281 * Math.cos(a),
        0.239,
        0.24,
        0.226,
      );
    }
    rock(head, ivory, 0, 0.611, -0.012, 0.335, 0.208, 0.321);
  } else if (style === "peaked") {
    hat(cloth, [
      [0.18, 0.465, 0.421],
      [0.335, 0.509, 0.491],
      [0.473, 0.383, 0.364],
      [0.499, 0],
    ]);
    band(head, trim, 0.254, 0.118, 0.49);
    band(head, gold, 0.314, 0.023, 0.509, 0.493);
    rock(head, trim, 0, 0.216, 0.365, 0.427, 0.041, 0.185);
    box(head, gold, 0, 0.353, 0.486, 0.214, 0.142, 0.043);
    box(head, ivory, 0, 0.353, 0.508, 0.172, 0.105, 0.017);
    for (const side of sides)
      box(
        head,
        0xbc4337,
        0.042 * side,
        0.367,
        0.517,
        0.099,
        0.016,
        0.011,
      ).rotation.z = side * 0.555;
  } else if (style === "feather") {
    rock(head, cloth, -0.063, 0.351, -0.037, 0.55, 0.266, 0.484).rotation.z =
      0.26;
    band(head, trim, 0.257, 0.119, 0.465).rotation.z = 0.084;
    band(head, gold, 0.303, 0.027, 0.478).rotation.z = 0.084;
    for (let i = 0; i < 6; i++)
      curl(
        head,
        i % 2 ? ivory : 0xffd485,
        0.327 + i * 0.069,
        0.413 + i * 0.066,
        0.284 - i * 0.047,
        0.12 - i * 0.009,
        0.166 - i * 0.015,
        0.048,
      ).rotation.z = i % 2 ? -1.09 : -0.15;
    rock(head, accent, 0.314, 0.315, 0.341, 0.088, 0.089, 0.07);
  } else if (style === "wreath") {
    band(head, 0x438652, 0.293, 0.075, 0.458);
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.569;
      const x = 0.435 * Math.sin(a),
        z = 0.445 * Math.cos(a);
      const y = 0.323 + (i % 2) * 0.047;
      for (let j = 0; j < 5; j++) {
        const b = j * Math.PI * 0.4;
        const r = 0.066 * Math.sin(b);
        piece(
          head,
          point,
          i % 2 ? ivory : cloth,
          x + r * Math.cos(a),
          y + 0.066 * Math.cos(b),
          z - r * Math.sin(a),
          0.069,
          0.075,
          0.059,
        );
      }
      curl(head, accent, x * 1.072, y, z * 1.072, 0.06, 0.056, 0.06);
    }
  } else if (style === "wrap") {
    rock(head, cloth, 0, 0.323, -0.023, 0.574, 0.357, 0.516);
    for (const side of sides) {
      rock(
        head,
        side < 0 ? trim : cloth,
        side * 0.085,
        0.316,
        0.041,
        0.494,
        0.151,
        0.456,
      ).rotation.z = side * 0.334;
    }
    jewel(gold, 0.29, 0.482);
    piece(head, point, 0xfe474c, 0, 0.29, 0.503, 0.038, 0.061, 0.033);
  } else if (style === "kerchief") {
    const scarf = hat(accent, [
      [0.17, 0.47, 0.43, -0.03],
      [0.33, 0.44, 0.41, -0.03],
      [0.46, 0.28, 0.27, -0.03],
      [0.51, 0],
    ]);
    scarf.rotation.x = -0.24;
    band(head, cloth, 0.235, 0.05, 0.482, 0.45).rotation.x = -0.24;
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 - 2.7;
      curl(
        head,
        cloth,
        0.38 * Math.sin(a),
        0.41,
        0.33 * Math.cos(a) - 0.1,
        0.05,
        0.05,
        0.05,
      );
    }
    for (const side of sides)
      rock(
        head,
        accent,
        side * 0.12,
        -0.02,
        -0.46,
        0.13,
        0.17,
        0.07,
      ).rotation.z = side * 0.5;
  } else if (style === "hen") {
    // A nest with a contented passenger.
    hat(0xc98a3a, [
      [0.21, 0.47, 0.44],
      [0.34, 0.56, 0.52],
      [0.42, 0.5, 0.46],
      [0.38, 0],
    ]);
    band(head, 0xffcf62, 0.29, 0.05, 0.54, 0.5);
    rock(head, 0xfffaf0, 0, 0.6, -0.04, 0.27, 0.23, 0.32);
    rock(head, 0xfffaf0, 0, 0.8, 0.17, 0.15, 0.18, 0.14);
    piece(head, point, 0xffe9cf, 0, 0.72, -0.36, 0.09, 0.2, 0.15).rotation.x =
      -0.5;
    piece(head, point, 0xffa227, 0, 0.79, 0.33, 0.045, 0.04, 0.09);
    for (let i = 0; i < 3; i++)
      curl(
        head,
        0xe03c36,
        0,
        0.99 - i * 0.02,
        0.24 - i * 0.07,
        0.04,
        0.07,
        0.05,
      );
    for (const side of sides) {
      curl(head, 0x2c2030, side * 0.12, 0.83, 0.25, 0.028, 0.032, 0.025);
      piece(head, point, 0xffdfae, side * 0.25, 0.6, -0.06, 0.05, 0.13, 0.19);
    }
  } else if (style === "hood") {
    hat(cloth, [
      [-0.2, 0.36, 0.24, -0.2],
      [0.12, 0.5, 0.36, -0.15],
      [0.34, 0.47, 0.4, -0.06],
      [0.51, 0.3, 0.29, -0.09],
      [0.63, 0, 0, -0.27],
    ]);
    band(head, trim, 0.28, 0.07, 0.49, 0.455).rotation.x = -0.14;
    for (let i = -2; i <= 2; i++)
      curl(
        head,
        ivory,
        i * 0.17,
        0.35 - i * i * 0.012,
        0.41 - i * i * 0.035,
        0.1,
        0.085,
        0.08,
      );
  } else if (style === "cap") {
    hat(trim, [
      [0.2, 0.46, 0.43],
      [0.3, 0.57, 0.53, 0.04],
      [0.41, 0.5, 0.46, 0.02],
      [0.48, 0],
    ]).rotation.z = 0.07;
    rock(head, cloth, 0, 0.24, 0.41, 0.36, 0.045, 0.2);
    rock(head, cloth, 0, 0.49, 0, 0.08, 0.05, 0.08);
    for (const side of sides)
      box(head, cloth, side * 0.26, 0.4, 0.09, 0.03, 0.09, 0.78);
  } else if (style === "rancher") {
    const brim = hat(0x8a5230, [
      [0.23, 0.38],
      [0.25, 0.72, 0.62],
      [0.29, 0.71, 0.61],
      [0.3, 0.4],
    ]);
    const p = brim.geometry.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setY(i, p.getY(i) + 0.42 * Math.max(0, Math.abs(p.getX(i)) - 0.3));
    brim.geometry.computeVertexNormals();
    hat(0xa7683c, [
      [0.27, 0.45, 0.43],
      [0.5, 0.38, 0.37],
      [0.64, 0.27, 0.32],
      [0.6, 0],
    ]);
    band(head, accent, 0.34, 0.09, 0.455, 0.44);
    jewel(gold, 0.35, 0.45);
  } else if (style === "gourd") {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      rock(
        head,
        i % 2 ? 0xff9a24 : 0xf2701a,
        0.29 * Math.sin(a),
        0.42,
        0.27 * Math.cos(a) - 0.01,
        0.24,
        0.25,
        0.24,
      );
    }
    rock(head, 0xf2701a, 0, 0.5, 0, 0.3, 0.17, 0.3);
    const stem = form(
      head,
      0x4c7d3a,
      [
        [0.6, 0.1],
        [0.75, 0.06, 0.06, 0.02],
        [0.86, 0.07, 0.07, 0.08],
        [0.87, 0, 0, 0.08],
      ],
      7,
    );
    stem.rotation.z = -0.12;
    for (const side of sides)
      piece(
        head,
        point,
        0x7db23c,
        side * 0.19,
        0.67,
        0.06,
        0.18,
        0.04,
        0.1,
      ).rotation.z = side * 0.24;
  } else if (style === "bough") {
    hat(0x3f7d43, [
      [0.23, 0.39],
      [0.26, 0.64],
      [0.3, 0.62],
      [0.32, 0.41],
    ]).rotation.x = -0.07;
    hat(0x58994a, [
      [0.28, 0.44],
      [0.52, 0.31],
      [0.7, 0.13, 0.13, -0.09],
      [0.76, 0, 0, -0.14],
    ]);
    band(head, trim, 0.36, 0.08, 0.442, 0.442);
    for (let i = 0; i < 3; i++) {
      const a = 0.35 + i * 0.42;
      curl(
        head,
        i === 1 ? gold : accent,
        0.5 * Math.sin(a),
        0.38,
        0.5 * Math.cos(a),
        0.1,
        0.1,
        0.1,
      );
      piece(
        head,
        point,
        0xa4cf4d,
        0.5 * Math.sin(a) + 0.05,
        0.49,
        0.5 * Math.cos(a),
        0.1,
        0.045,
        0.05,
      ).rotation.z = 0.5;
    }
  } else if (style === "bycocket") {
    // A forester's cap, pointed at the front and turned up at the back.
    const brim = hat(cloth, [
      [0.19, 0.42, 0.4],
      [0.23, 0.55, 0.68, 0.09],
      [0.28, 0.54, 0.66, 0.09],
      [0.33, 0.42, 0.41],
    ]);
    const p = brim.geometry.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setY(i, p.getY(i) + 0.5 * Math.max(0, -p.getZ(i) - 0.22));
    brim.geometry.computeVertexNormals();
    hat(tint(cloth, 1.18), [
      [0.28, 0.44, 0.43],
      [0.5, 0.32, 0.39, 0.02],
      [0.63, 0.1, 0.3, 0.02],
      [0.65, 0],
    ]);
    band(head, trim, 0.35, 0.09, 0.442, 0.44);
    // One long red feather sweeping back.
    for (let i = 0; i < 5; i++)
      piece(
        head,
        point,
        i % 2 ? 0xff7a4a : 0xe5432f,
        0.42 + i * 0.012,
        0.42 + i * 0.1,
        0.05 - i * 0.105,
        0.045,
        0.14,
        0.13 - i * 0.012,
      ).rotation.x = -0.75;
    curl(head, accent, 0.43, 0.36, 0.12, 0.06, 0.06, 0.06);
  } else if (style === "lumber") {
    // A knitted cap with ear flaps and a big bobble.
    hat(trim, [
      [0.2, 0.47, 0.44],
      [0.4, 0.44, 0.41],
      [0.55, 0.27, 0.26],
      [0.6, 0],
    ]);
    band(head, accent, 0.26, 0.15, 0.493, 0.465);
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI * 2) / 9;
      box(
        head,
        0xd9963a,
        0.495 * Math.sin(a),
        0.26,
        0.465 * Math.cos(a),
        0.035,
        0.15,
        0.035,
      ).rotation.y = a;
    }
    for (const side of sides) {
      rock(head, trim, side * 0.435, 0.06, -0.04, 0.075, 0.19, 0.16);
      curl(head, accent, side * 0.44, -0.16, -0.03, 0.06, 0.07, 0.06);
    }
    for (let i = 0; i < 5; i++)
      curl(
        head,
        i % 2 ? ivory : accent,
        0.09 * Math.sin(i * 1.26),
        0.67 + 0.03 * (i % 2),
        0.09 * Math.cos(i * 1.26),
        0.12,
        0.13,
        0.12,
      );
  } else if (style === "toadstool") {
    // The cap of a toadstool with pale gills under its rim.
    hat(0xf3dfcb, [
      [0.23, 0.37],
      [0.25, 0.64],
      [0.29, 0.66],
    ]);
    hat(0x3fa3b8, [
      [0.25, 0.7],
      [0.36, 0.69],
      [0.54, 0.55],
      [0.7, 0.3],
      [0.75, 0],
    ]);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + 0.3,
        far = i % 3;
      const r = [0.63, 0.46, 0.2][far];
      rock(
        head,
        0xfff2d2,
        r * Math.sin(a),
        [0.43, 0.6, 0.71][far],
        r * Math.cos(a),
        0.085,
        0.06,
        0.085,
      );
    }
    piece(
      head,
      point,
      0x86c96b,
      -0.33,
      0.26,
      0.4,
      0.13,
      0.05,
      0.06,
    ).rotation.z = 0.4;
  } else if (style === "goggles") {
    // A woollen hat with a pointed crown, and snow goggles pushed up on it.
    hat(trim, [
      [0.19, 0.475, 0.445],
      [0.4, 0.44, 0.41],
      [0.6, 0.27, 0.26, -0.03],
      [0.74, 0.1, 0.1, -0.09],
      [0.76, 0, 0, -0.1],
    ]);
    band(head, accent, 0.43, 0.075, 0.44, 0.41);
    band(head, cloth, 0.52, 0.05, 0.37, 0.345);
    band(head, 0x3a2f3c, 0.29, 0.075, 0.49, 0.462);
    for (const side of sides) {
      curl(head, 0x3a2f3c, side * 0.17, 0.31, 0.425, 0.175, 0.13, 0.09);
      rock(head, accent, side * 0.17, 0.31, 0.46, 0.145, 0.105, 0.075);
      rock(head, 0x62e0ff, side * 0.17, 0.31, 0.49, 0.115, 0.08, 0.065);
      piece(
        head,
        point,
        ivory,
        side * 0.17 - 0.035,
        0.335,
        0.553,
        0.03,
        0.018,
        0.012,
      );
      rock(head, trim, side * 0.44, 0.04, -0.03, 0.07, 0.2, 0.15);
    }
    for (let i = 0; i < 4; i++)
      curl(
        head,
        i % 2 ? ivory : accent,
        0.07 * Math.sin(i * 1.57),
        0.8,
        -0.1 + 0.07 * Math.cos(i * 1.57),
        0.1,
        0.11,
        0.1,
      );
  } else if (style === "headlamp") {
    // A ridged golden helmet with a lamp on the front.
    hat(accent, [
      [0.21, 0.49, 0.455],
      [0.38, 0.45, 0.42],
      [0.52, 0.3, 0.29],
      [0.6, 0],
    ]);
    hat(0xe59a2c, [
      [0.18, 0.4],
      [0.2, 0.56, 0.57, 0.03],
      [0.245, 0.55, 0.56, 0.03],
      [0.26, 0.44],
    ]);
    for (const x of [-0.16, 0, 0.16])
      rock(
        head,
        0xe59a2c,
        x,
        0.5 - Math.abs(x) * 0.3,
        -0.02,
        0.035,
        0.11,
        0.33,
      );
    band(head, trim, 0.3, 0.065, 0.485, 0.45);
    for (const [color, z, r, depth] of [
      [0x4a4254, 0.4, 0.15, 0.13],
      [0xfff0b4, 0.45, 0.115, 0.1],
      [0xffffff, 0.47, 0.065, 0.095],
    ]) {
      const lamp = form(
        head,
        color,
        [
          [0, 0],
          [0, r],
          [depth, r],
          [depth, 0],
        ],
        10,
      );
      lamp.position.set(0, 0.37, z);
      lamp.rotation.x = Math.PI / 2;
    }
    curl(head, 0xff6fcf, 0.36, 0.42, 0.26, 0.055, 0.07, 0.045);
  } else if (style === "edelweiss") {
    // A small green felt hat, tilted, with three white mountain stars.
    const felt = [
      hat(0x3f7d56, [
        [0.36, 0.3],
        [0.38, 0.47, 0.46],
        [0.42, 0.46, 0.45],
        [0.44, 0.3],
      ]),
      hat(0x4f9668, [
        [0.4, 0.33],
        [0.6, 0.25, 0.27],
        [0.7, 0.13, 0.2],
        [0.67, 0],
      ]),
      band(head, trim, 0.46, 0.07, 0.325, 0.325),
    ];
    for (const part of felt) {
      part.position.set(-0.03, -0.03, -0.04);
      part.rotation.z = 0.1;
    }
    for (let i = 0; i < 3; i++) {
      const a = -0.35 + i * 0.6,
        x = 0.36 * Math.sin(a) - 0.05,
        z = 0.36 * Math.cos(a) - 0.05,
        y = 0.44 + 0.03 * (i % 2);
      for (let k = 0; k < 5; k++) {
        const b = k * Math.PI * 0.4;
        piece(
          head,
          point,
          0xffffff,
          x + 0.07 * Math.sin(b) * Math.cos(a),
          y + 0.07 * Math.cos(b),
          z - 0.07 * Math.sin(b) * Math.sin(a),
          0.045,
          0.06,
          0.03,
        );
      }
      curl(head, gold, x * 1.08, y, z + 0.035, 0.04, 0.04, 0.035);
    }
  } else if (style === "rushes") {
    // Two woven layers, a bound edge and a pair of cattails.
    hat(0xaa6227, [
      [0.22, 0.32],
      [0.224, 0.74],
      [0.27, 0.742],
      [0.27, 0.35],
    ]);
    hat(0xffcd6a, [
      [0.26, 0.74],
      [0.56, 0.32],
      [0.68, 0],
    ]);
    band(head, trim, 0.463, 0.062, 0.504, 0.504);
    band(head, accent, 0.486, 0.032, 0.484, 0.484);
    jewel(gold, 0.449, 0.503);
    for (const s of sides) {
      const tilt = 0.34 + s * 0.25;
      const x = -0.417,
        y = 0.447,
        z = 0.229;
      box(
        head,
        0x487e45,
        x - 0.146 * Math.sin(tilt),
        y + 0.146 * Math.cos(tilt),
        z,
        0.026,
        0.294,
        0.026,
      ).rotation.z = tilt;
      curl(
        head,
        0x803522,
        x - 0.355 * Math.sin(tilt),
        y + 0.355 * Math.cos(tilt),
        z,
        0.056,
        0.133,
        0.056,
      ).rotation.z = tilt;
    }
  } else if (style === "frog") {
    // A little tree frog rides on the hood. Its feet grip the brim.
    hat(0x459b58, [
      [0.18, 0.474],
      [0.364, 0.454],
      [0.517, 0.326],
      [0.544, 0],
    ]);
    band(head, accent, 0.212, 0.062, 0.48, 0.48);
    curl(head, 0x97d649, 0, 0.536, 0.135, 0.289, 0.164, 0.244);
    curl(head, 0xfde990, 0, 0.507, 0.28, 0.213, 0.082, 0.125);
    for (const s of sides) {
      curl(head, 0x78bd3d, s * 0.198, 0.643, 0.232, 0.106, 0.119, 0.106);
      curl(head, 0x242132, s * 0.198, 0.657, 0.293, 0.077, 0.075, 0.064);
      curl(head, ivory, s * 0.18, 0.679, 0.345, 0.023, 0.025, 0.02);
      piece(
        head,
        point,
        0x89cd3e,
        s * 0.21,
        0.432,
        0.344,
        0.087,
        0.12,
        0.066,
      ).rotation.z = s * 0.5;
    }
  } else if (style === "lotus") {
    // A double whorl of open petals, each tipped away from the centre.
    band(head, gold, 0.303, 0.043, 0.442);
    jewel(ivory, 0.3, 0.434);
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      const inner = i % 2;
      const r = inner ? 0.24 : 0.389;
      const petal = piece(
        head,
        point,
        inner ? 0xffdfdb : accent,
        r * Math.sin(a),
        inner ? 0.564 : 0.453,
        r * Math.cos(a),
        0.23,
        0.31,
        0.085,
      );
      petal.rotation.set(inner ? 0.43 : 0.92, a, 0, "YXZ");
    }
    curl(head, gold, 0, 0.643, 0, 0.2, 0.162, 0.2);
  } else if (style === "veil") {
    // The net hangs behind the ears and leaves the whole face open.
    const net = hat(ivory, [
      [-0.42, 0.42, 0.24, -0.27],
      [-0.1, 0.53, 0.38, -0.22],
      [0.25, 0.57, 0.5, -0.09],
    ]);
    net.geometry.computeVertexNormals();
    hat(0xf6cf70, [
      [0.23, 0.39],
      [0.26, 0.69],
      [0.31, 0.67],
      [0.33, 0.42],
    ]);
    hat(0xffe39b, [
      [0.29, 0.43],
      [0.45, 0.4],
      [0.56, 0.24],
      [0.58, 0],
    ]);
    band(head, trim, 0.36, 0.08, 0.435, 0.435);
    // One bee along for the ride.
    rock(head, gold, 0.27, 0.6, 0.2, 0.09, 0.08, 0.12);
    rock(head, 0x3a2431, 0.27, 0.6, 0.2, 0.093, 0.083, 0.035);
    for (const side of sides)
      piece(
        head,
        point,
        0xd6f1ff,
        0.27 + side * 0.08,
        0.7,
        0.18,
        0.09,
        0.03,
        0.06,
      ).rotation.z = side * 0.5;
  }
}

export function makePortrait(head, person) {
  ears(head, person.skin);
  for (const ear of head.children) {
    if (ear.userData.tint !== person.skin)
      ear.userData.tint = tint(person.skin, 0.77);
  }
  piece(
    head,
    point,
    tint(person.skin, 0.9),
    0,
    -0.087,
    0.373,
    0.04,
    0.032,
    0.036,
  );
  hairline(head, person);
  hairStyles(head, person);
  headwear(head, person);
  bake(head);
  return portraitFace(head, person);
}
