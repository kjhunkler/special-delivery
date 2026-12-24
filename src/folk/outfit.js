import { OctahedronGeometry, SphereGeometry } from "three";
import { bake, box, cone, form, group, piece, visibleGroup } from "../model.js";
import { letter, mount, panel } from "../village/details.js";

const cream = 0xffedc6,
  brass = 0xffbc42,
  brown = 0x7d4028,
  hide = 0x552a23,
  steel = 0x96b9cf,
  iron = 0x40506b;
const sides = [-1, 1];
const sphere = new SphereGeometry(1, 8, 4);
const jewel = new OctahedronGeometry();
const bead = (part, tint, ...dims) => piece(part, sphere, tint, ...dims);
const gem = (part, tint, ...dims) => piece(part, jewel, tint, ...dims);

// Same articulation and sole contact points as the courier. The mitten and
// thumb move with the forearm so a wave only needs two animated meshes.
function limbPair(
  root,
  torso,
  side,
  { role, skin, trim, cloth, accent, style },
) {
  const guard = role === "guard",
    smith = role === "smith" || role === "miner",
    child = role === "child",
    puff =
      [
        "elder",
        "florist",
        "tailor",
        "baker",
        "bard",
        "herbalist",
        "cheesemaker",
        "apothecary",
        "guardian",
      ].includes(role) || style === "buns";
  const hip = group(root, side * 0.158, -0.17, 0);
  const knee = group(hip, 0, -0.326, 0);
  const ankle = group(knee, 0, -0.297, 0);
  const pants = role === "post" ? cream : trim;
  form(
    hip,
    pants,
    [
      [-0.4, 0],
      [-0.34, 0.116, 0.129],
      [-0.21, 0.13, 0.124],
      [-0.098, 0.125, 0.084],
      [0.02, 0.129, 0.09],
    ],
    8,
  );
  const top = child ? -0.18 : -0.073;
  form(
    knee,
    child ? cream : pants,
    [
      [top - 0.045, 0.106],
      [0, 0.12, 0.124],
      [0.094, 0.058],
    ],
    8,
  );
  form(
    knee,
    guard ? iron : brown,
    [
      [-0.33, 0.117],
      [top - 0.035, 0.128],
      [top, 0.14],
      [top, 0.096],
    ],
    8,
  );
  form(
    knee,
    guard ? brass : child ? accent : hide,
    [
      [top - 0.067, 0.136],
      [top - 0.006, 0.144],
    ],
    8,
  );
  form(
    ankle,
    0x382331,
    [
      [-0.128, 0, 0, 0.047],
      [-0.128, 0.144, 0.203, 0.047],
      [-0.079, 0.148, 0.207, 0.047],
    ],
    8,
  );
  form(
    ankle,
    guard ? steel : child || role === "lamplighter" ? trim : 0x8c4929,
    [
      [-0.081, 0.145, 0.205, 0.047],
      [0.004, 0.143, 0.192, 0.046],
      [0.073, 0.112, 0.127],
      [0.076, 0],
    ],
    8,
  );
  box(
    ankle,
    guard ? iron : hide,
    0,
    0.019,
    0.143,
    0.192,
    0.046,
    0.074,
  ).rotation.x = 0.47;
  box(ankle, brass, 0, 0.028, 0.182, 0.071, 0.049, 0.028).rotation.x = 0.47;

  const shoulder = group(torso, side * 0.351, 0.199, 0);
  const elbow = group(shoulder, 0, -0.284, 0);
  const hand = group(elbow, 0, -0.252, 0);
  const upper = guard ? steel : puff || role === "farmer" ? cream : cloth;
  const radius = guard ? 0.183 : puff ? 0.166 : 0.137;
  form(
    shoulder,
    upper,
    [
      [-0.29, 0.095],
      [-0.2, puff ? 0.141 : 0.125],
      [-0.076, radius],
      [0.044, radius * 0.82],
      [0.083, 0],
    ],
    8,
  );
  const edge = guard ? -0.11 : -0.2;
  form(
    shoulder,
    guard ? brass : puff ? cloth : trim,
    [
      [edge - 0.056, guard ? 0.165 : 0.123],
      [edge, guard ? 0.182 : puff ? 0.149 : 0.134],
    ],
    8,
  );
  if (guard || role === "post")
    gem(
      shoulder,
      guard ? cloth : brass,
      side * radius,
      -0.008,
      0,
      0.032,
      0.052,
      0.055,
    );
  const gloves = guard || smith;
  const sleeve = role === "mage" || role === "elder" || role === "post";
  form(
    elbow,
    gloves ? hide : sleeve ? cloth : skin,
    [
      [-0.25, sleeve ? 0.133 : 0.086],
      [-0.047, 0.102],
      [0.02, 0.095],
      [0.076, 0],
    ],
    8,
  );
  if (!child)
    form(
      elbow,
      guard ? steel : smith ? brown : accent,
      [
        [-0.216, sleeve ? 0.14 : 0.104],
        [gloves ? -0.073 : -0.169, gloves || sleeve ? 0.133 : 0.108],
      ],
      8,
    );
  bead(elbow, gloves ? hide : skin, 0, -0.278, 0, 0.105, 0.131, 0.114);
  bead(
    elbow,
    gloves ? hide : skin,
    -side * 0.072,
    -0.257,
    0.066,
    0.059,
    0.075,
    0.06,
  );
  for (const joint of [hip, knee, ankle, shoulder, elbow]) bake(joint);
  return { hip, knee, ankle, shoulder, elbow, hand };
}

function bow(part, tint, x, y, z) {
  for (const s of sides) {
    gem(
      part,
      tint,
      x + s * 0.086,
      y + 0.016,
      z,
      0.108,
      0.085,
      0.062,
    ).rotation.z = s * 0.82;
    box(
      part,
      tint,
      x + s * 0.056,
      y - 0.062,
      z,
      0.059,
      0.141,
      0.031,
    ).rotation.z = s * 0.55;
  }
  gem(part, brass, x, y, z, 0.058, 0.064, 0.073);
}

function bib(o, tint, pin) {
  form(
    o,
    tint,
    [
      [-0.298, 0, 0, 0.222],
      [-0.298, 0.253, 0.111, 0.235],
      [-0.092, 0.203, 0.086, 0.167],
      [0.015, 0.145, 0.077, 0.157],
      [0.153, 0.162, 0.093, 0.152],
      [0.154, 0, 0, 0.15],
    ],
    10,
  );
  for (const s of sides) {
    box(o, tint, s * 0.136, 0.206, 0.174, 0.071, 0.213, 0.043).rotation.z =
      -s * 0.23;
    gem(o, pin, s * 0.119, 0.122, 0.213, 0.031, 0.032, 0.022);
  }
}

function pannier(o, bread) {
  form(
    o,
    0xb8692d,
    [
      [-0.247, 0, 0, -0.31],
      [-0.235, 0.232, 0.127, -0.31],
      [0.117, 0.29, 0.181, -0.31],
    ],
    10,
  );
  for (const y of [-0.178, -0.078, 0.022, 0.116]) {
    const w = 0.279 + y * 0.16;
    form(
      o,
      0xf3ad46,
      [
        [y - 0.028, w, w - 0.107, -0.31],
        [y, w + 0.006, w - 0.101, -0.31],
      ],
      10,
    );
  }
  for (const s of [-1, 0, 1]) {
    const x = 0.159 * s;
    if (bread) {
      bead(
        o,
        0xe07e21,
        x,
        0.141,
        -0.365,
        0.09,
        s ? 0.232 : 0.301,
        0.101,
      ).rotation.z = -s * 0.24;
      for (const y of [0.183, 0.254])
        box(o, 0xffd584, x * 1.09, y, -0.449, 0.105, 0.027, 0.018).rotation.z =
          -0.37;
    } else {
      bead(o, s ? 0xff8221 : 0xffaf23, x, 0.102, -0.357, 0.102, 0.147, 0.098);
      for (const a of sides)
        gem(
          o,
          a > 0 ? 0x68b52d : 0x378545,
          x + 0.042 * a,
          0.293,
          -0.357,
          0.064,
          s ? 0.114 : 0.164,
          0.054,
        ).rotation.z = -0.56 * a;
    }
  }
}

function basket(o, tint) {
  form(
    o,
    0xc07a35,
    [
      [-0.23, 0, 0, -0.31],
      [-0.22, 0.2, 0.13, -0.31],
      [0.08, 0.28, 0.18, -0.31],
    ],
    9,
  );
  for (const y of [-0.12, 0.05])
    form(
      o,
      tint,
      [
        [y - 0.03, 0.245 + y * 0.25, 0.165 + y * 0.15, -0.31],
        [y + 0.02, 0.26 + y * 0.25, 0.175 + y * 0.15, -0.31],
      ],
      9,
    );
}

// Farmers carry their work on their backs, so a child can tell them apart
// from behind as well.
const farmGear = {
  kerchief(o) {
    // Milk churn.
    form(
      o,
      steel,
      [
        [-0.27, 0, 0, -0.32],
        [-0.27, 0.18, 0.18, -0.32],
        [0.06, 0.19, 0.19, -0.32],
        [0.15, 0.1, 0.1, -0.32],
        [0.21, 0.13, 0.13, -0.32],
        [0.24, 0, 0, -0.32],
      ],
      10,
    );
    cone(o, 0xfffaf0, 0, 0.23, -0.32, 0.1, 0.05, 0.7, 8);
    for (const y of [-0.19, 0.03])
      cone(o, iron, 0, y, -0.32, 0.198, 0.04, 1, 10);
  },
  hen(o) {
    basket(o, brass);
    for (let i = 0; i < 5; i++)
      bead(
        o,
        i % 2 ? 0xffe2bd : 0xfffaf0,
        (i - 2) * 0.095,
        0.12 + 0.05 * (i % 2),
        -0.31 - 0.06 * (i % 2),
        0.075,
        0.1,
        0.075,
      );
  },
  hood(o, { cloth, trim, accent }) {
    form(
      o,
      trim,
      [
        [-0.36, 0.36, 0.18, -0.2],
        [0.1, 0.33, 0.17, -0.12],
        [0.33, 0.21, 0.15, -0.04],
      ],
      10,
    );
    bow(o, accent, 0, 0.235, 0.255);
    // Shepherd's crook.
    box(o, brown, 0.17, 0.12, -0.42, 0.055, 1.12, 0.055).rotation.z = -0.35;
    for (let i = 0; i < 5; i++) {
      const a = -1.5 + i * 0.8;
      gem(
        o,
        i % 2 ? brown : cloth,
        0.48 + 0.115 * Math.sin(a),
        0.69 + 0.115 * Math.cos(a),
        -0.42,
        0.07,
        0.07,
        0.045,
      );
    }
  },
  cap(o) {
    // Feed bucket with a couple of turnips.
    form(
      o,
      0x7da0b8,
      [
        [-0.22, 0, 0, -0.33],
        [-0.22, 0.17, 0.17, -0.33],
        [0.1, 0.235, 0.215, -0.33],
      ],
      10,
    );
    cone(o, iron, 0, 0.07, -0.33, 0.237, 0.05, 1, 10);
    for (const s of sides) {
      bead(
        o,
        s > 0 ? 0xc65b9a : 0xfff0dc,
        s * 0.09,
        0.13,
        -0.33,
        0.1,
        0.1,
        0.1,
      );
      gem(o, 0x5da33a, s * 0.1, 0.27, -0.33, 0.05, 0.11, 0.05);
    }
  },
  rancher(o, { accent }) {
    // Neckerchief and a coiled rope.
    gem(o, accent, 0, 0.2, 0.25, 0.14, 0.12, 0.04);
    for (let ring = 0; ring < 2; ring++)
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5,
          r = 0.21 - ring * 0.06;
        box(
          o,
          (i + ring) % 2 ? 0xe9bd72 : 0xc98f45,
          r * Math.sin(a),
          -0.02 + r * Math.cos(a),
          -0.27 - ring * 0.045,
          0.14,
          0.055,
          0.06,
        ).rotation.z = -a;
      }
  },
  gourd(o) {
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      bead(
        o,
        i % 2 ? 0xff9a24 : 0xf2701a,
        0.12 * Math.sin(a),
        -0.03,
        -0.36 + 0.1 * Math.cos(a),
        0.16,
        0.22,
        0.15,
      );
    }
    cone(o, 0x457539, 0.02, 0.23, -0.36, 0.05, 0.16, 0.7, 6).rotation.z = -0.25;
    form(
      o,
      brown,
      [
        [-0.09, 0.27, 0.24, -0.33],
        [-0.03, 0.27, 0.24, -0.33],
      ],
      10,
    );
  },
  bough(o) {
    basket(o, 0x7fb648);
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.1,
        y = 0.12 + 0.07 * (i % 2);
      bead(o, i === 1 ? 0xffc23a : 0xe03423, x, y, -0.32, 0.095, 0.095, 0.095);
      if (i % 2) gem(o, 0x6aa52e, x + 0.04, y + 0.11, -0.32, 0.07, 0.04, 0.04);
    }
  },
  veil(o, { trim }) {
    // A little straw skep and a honey dipper.
    for (let i = 0; i < 4; i++)
      cone(
        o,
        i % 2 ? 0xf0a930 : 0xffcd57,
        0,
        -0.2 + i * 0.115,
        -0.33,
        [0.21, 0.2, 0.165, 0.11][i],
        0.12,
        0.88,
        9,
      );
    bead(o, hide, 0, -0.17, -0.52, 0.06, 0.065, 0.03);
    box(o, trim, 0.27, 0.05, -0.27, 0.04, 0.55, 0.04).rotation.z = -0.3;
    for (let i = 0; i < 3; i++)
      gem(
        o,
        brass,
        0.34 + i * 0.022,
        0.27 + i * 0.07,
        -0.27,
        0.085,
        0.045,
        0.085,
      );
  },
};

function badge(o, tint, x, y, z) {
  for (const s of sides) {
    gem(o, cream, x + s * 0.091, y + 0.014, z, 0.098, 0.042, 0.023).rotation.z =
      s * 0.34;
  }
  gem(o, brass, x, y, z, 0.088, 0.115, 0.047);
  gem(o, tint, x, y, z + 0.024, 0.049, 0.072, 0.033);
}

function shield(o, { trim, cloth, accent }) {
  mount(o, 0, -0.026, -0.231, Math.PI, (back) => {
    for (const [r, tint, z] of [
      [0.349, brass, 0],
      [0.311, trim, 0.042],
      [0.277, cloth, 0.048],
    ])
      panel(
        back,
        tint,
        [
          [0, -r * 1.1],
          [-r * 0.85, -r * 0.434],
          [-r, r * 0.69],
          [0, r * 0.958],
          [r, r * 0.69],
          [r * 0.85, -r * 0.434],
        ],
        z,
        z ? 0.01 : 0.05,
      );
    badge(back, accent, 0, 0.032, 0.069);
  });
}

function lute(o) {
  bead(o, 0x864423, -0.105, -0.121, -0.304, 0.216, 0.246, 0.119);
  bead(o, 0xf5b849, -0.105, -0.121, -0.39, 0.199, 0.223, 0.05);
  box(o, hide, 0.112, 0.101, -0.409, 0.092, 0.54, 0.065).rotation.z = -0.77;
  box(o, 0xbb6528, 0.326, 0.316, -0.412, 0.135, 0.161, 0.052).rotation.z =
    -0.77;
  for (const s of sides)
    box(
      o,
      cream,
      0.327 + 0.027 * s,
      0.319 + 0.027 * s,
      -0.412,
      0.224,
      0.029,
      0.023,
    ).rotation.z = -0.77;
  bead(o, hide, -0.091, -0.1, -0.435, 0.07, 0.07, 0.019);
  for (const s of sides)
    box(
      o,
      cream,
      0.053 + 0.012 * s,
      0.044 - 0.012 * s,
      -0.455,
      0.008,
      0.703,
      0.01,
    ).rotation.z = -0.77;
}

function wardrobe(o, person) {
  const { role, style, cloth, trim, accent } = person;
  const skirt =
    [
      "florist",
      "elder",
      "mage",
      "tailor",
      "herbalist",
      "cheesemaker",
      "apothecary",
      "guardian",
    ].includes(role) || ["buns", "kerchief", "topknot", "veil"].includes(style);
  // Leave room for the knees as the walking foot lifts under the hem.
  const hem = skirt ? -0.371 : -0.272;
  const w = skirt ? 0.433 : 0.367;
  const d = skirt ? 0.376 : 0.273;
  const forward = role === "elder" ? 0.112 : skirt ? 0.052 : 0.041;
  form(
    o,
    cloth,
    [
      [hem, 0],
      [hem, w, d, forward],
      [-0.079, 0.296, 0.202],
      [0.159, 0.341, 0.225],
      [0.248, 0.299, 0.201],
      [0.371, 0.158, 0.154],
    ],
    12,
  );
  form(
    o,
    trim,
    [
      [hem - 0.002, w + 0.005, d + 0.005, forward],
      [hem + 0.076, w - 0.021, d - (skirt ? 0.039 : 0.023), forward * 0.73],
    ],
    12,
  );
  form(
    o,
    accent,
    [
      [hem + 0.039, w - 0.003, d - (skirt ? 0.012 : 0.006), forward * 0.9],
      [hem + 0.056, w - 0.008, d - (skirt ? 0.022 : 0.011), forward * 0.85],
    ],
    12,
  );

  const apron =
    ["baker", "smith", "potter", "farmer", "cheesemaker"].includes(role) ||
    style === "bob";
  if (!apron) {
    form(
      o,
      role === "guard" || role === "post" ? hide : trim,
      [
        [-0.155, 0.346, skirt ? 0.255 : 0.248, 0.011],
        [-0.048, 0.324, 0.227],
      ],
      12,
    );
    box(o, brass, 0, -0.095, 0.244, 0.143, 0.088, 0.038).rotation.x = -0.26;
    box(o, trim, 0, -0.095, 0.264, 0.089, 0.043, 0.014).rotation.x = -0.26;
  }
  form(
    o,
    role === "guard" ? iron : accent,
    [
      [0.214, 0.221, 0.22],
      [0.302, 0.33, 0.258],
      [0.371, 0.227, 0.19],
      [0.374, 0],
    ],
    10,
  );

  switch (role) {
    case "lamplighter":
      // A rain cape and an iron-framed lantern with amber panes.
      form(
        o,
        accent,
        [
          [0.063, 0.44, 0.29],
          [0.218, 0.41, 0.255],
          [0.31, 0.214, 0.206],
        ],
        12,
      );
      for (const s of sides) {
        box(o, trim, s * 0.105, 0.191, 0.263, 0.043, 0.24, 0.035).rotation.z =
          -s * 0.56;
        gem(o, brass, s * 0.139, -0.018, 0.234, 0.032, 0.032, 0.034);
        box(o, hide, s * 0.167, 0.026, -0.261, 0.057, 0.491, 0.086);
      }
      gem(o, cloth, 0, 0.101, 0.302, 0.084, 0.076, 0.064);
      box(o, iron, 0, 0, -0.365, 0.38, 0.43, 0.242);
      box(o, 0xffd451, 0, 0, -0.389, 0.396, 0.323, 0.245);
      box(o, 0xfff1a2, 0, 0, -0.518, 0.252, 0.292, 0.016);
      for (const s of sides)
        box(o, iron, s * 0.157, 0, -0.407, 0.048, 0.42, 0.254);
      box(o, iron, 0, 0, -0.536, 0.348, 0.029, 0.028);
      box(o, iron, 0, 0, -0.537, 0.028, 0.393, 0.029);
      cone(o, brass, 0, 0.253, -0.387, 0.302, 0.105, 0.38, 4).rotation.y =
        Math.PI / 4;
      break;
    case "apothecary":
      // A carrying basket of fresh cuttings and three corked tinctures.
      basket(o, trim);
      for (let i = -3; i <= 3; i++) {
        const x = i * 0.072;
        gem(
          o,
          [0x7bb442, 0xb9da5b, 0xe578b2][(i + 3) % 3],
          x,
          0.19 + Math.abs(i % 2) * 0.08,
          -0.367,
          0.076,
          0.253,
          0.069,
        ).rotation.z = -i * 0.21;
      }
      for (let i = -1; i <= 1; i++) {
        const x = i * 0.174,
          z = 0.338 - 0.044 * i * i;
        const color = [0x59e7da, 0xffaf28, 0xf56e82][1 + i];
        gem(o, color, x, -0.164, z, 0.101, 0.127, 0.079);
        gem(o, cream, x - 0.023, -0.128, z + 0.042, 0.018, 0.037, 0.022);
        box(o, cream, x, -0.076, z, 0.098, 0.041, 0.092);
        box(o, brown, x, -0.041, z, 0.06, 0.037, 0.064);
      }
      bow(o, accent, 0, 0.18, 0.245);
      break;
    case "guardian":
      // A collar and skirt of water lilies and four glassy dragonfly wings.
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI * i) / 5;
        const petal = gem(
          o,
          i % 2 ? 0x56c6b3 : 0x36a899,
          0.356 * Math.sin(a),
          -0.222,
          0.319 * Math.cos(a) + 0.029,
          0.17,
          0.149,
          0.058,
        );
        petal.rotation.set(-0.43, a, 0, "YXZ");
      }
      for (const s of sides) {
        for (const high of [false, true]) {
          const x = high ? 0.336 : 0.241;
          const y = high ? 0.21 : 0.017;
          const tilt = -s * (high ? 1.008 : 1.93);
          gem(
            o,
            high ? 0xc2fff8 : 0x82d7db,
            s * x,
            y,
            -0.366,
            0.132,
            high ? 0.41 : 0.281,
            0.045,
          ).rotation.z = tilt;
          gem(
            o,
            trim,
            s * x,
            y,
            -0.412,
            0.012,
            high ? 0.361 : 0.228,
            0.014,
          ).rotation.z = tilt;
        }
        gem(o, accent, s * 0.072, 0.16, 0.252, 0.069, 0.141, 0.052).rotation.z =
          -s * 0.79;
      }
      gem(o, cream, 0, 0.175, 0.268, 0.072, 0.122, 0.061);
      gem(o, brass, 0, 0.082, 0.291, 0.055, 0.065, 0.031);
      for (let i = 0; i < 4; i++)
        gem(
          o,
          i % 2 ? brass : accent,
          0,
          0.244 - i * 0.106,
          -0.373,
          0.078,
          0.09,
          0.074,
        );
      break;
    case "baker":
      bib(o, cream, trim);
      bow(o, accent, 0, 0.217, 0.249);
      box(o, accent, 0, -0.122, 0.266, 0.208, 0.095, 0.029).rotation.x = -0.32;
      box(o, trim, 0, -0.092, 0.273, 0.213, 0.025, 0.01);
      pannier(o, true);
      break;
    case "farmer":
      bib(o, trim, brass);
      box(o, brown, -0.028, 0.018, 0.226, 0.155, 0.073, 0.026);
      if (farmGear[style]) farmGear[style](o, person);
      else pannier(o, false);
      break;
    case "guard":
      badge(o, trim, 0, 0.078, 0.224);
      shield(o, person);
      break;
    case "post":
      for (const s of sides) {
        for (const y of [0.015, 0.116])
          gem(o, brass, s * 0.102, y, 0.211, 0.031, 0.034, 0.022);
      }
      bow(o, accent, 0, 0.228, 0.24);
      mount(o, 0, -0.05, -0.295, Math.PI, (pack) => {
        box(pack, brown, 0, 0, 0, 0.572, 0.436, 0.192);
        box(pack, hide, 0, 0.115, 0.103, 0.596, 0.216, 0.041);
        letter(pack, 0, 0, 0.137, 0.39);
      });
      break;
    case "florist":
      bow(o, accent, 0, -0.115, -0.266);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        gem(
          o,
          cream,
          0.065 * Math.sin(a),
          0.092 + 0.065 * Math.cos(a),
          0.229,
          0.044,
          0.072,
          0.032,
        ).rotation.z = -a;
      }
      bead(o, brass, 0, 0.092, 0.25, 0.048, 0.048, 0.032);
      break;
    case "mage":
      for (const s of sides) {
        box(
          o,
          accent,
          s * 0.079,
          -0.237,
          0.328,
          0.031,
          0.301,
          0.025,
        ).rotation.x = -0.612;
        gem(o, brass, s * 0.192, -0.251, 0.301, 0.041, 0.073, 0.03);
      }
      badge(o, accent, 0, 0.155, 0.231);
      box(o, brown, 0, -0.056, -0.336, 0.427, 0.531, 0.155);
      box(o, trim, 0, -0.056, -0.421, 0.373, 0.484, 0.035);
      gem(o, brass, 0, -0.056, -0.435, 0.119, 0.182, 0.025);
      gem(o, accent, 0, -0.056, -0.453, 0.087, 0.124, 0.021);
      break;
    case "bard":
      bow(o, accent, 0, 0.189, 0.241);
      box(o, brown, 0.009, 0.064, 0.214, 0.069, 0.568, 0.031).rotation.z =
        1.007;
      lute(o);
      break;
    case "smith":
      bib(o, brown, brass);
      form(
        o,
        hide,
        [
          [-0.146, 0.353, 0.281],
          [-0.041, 0.32, 0.26],
        ],
        10,
      );
      box(o, brass, 0, -0.095, 0.273, 0.141, 0.081, 0.026);
      box(o, brown, -0.029, -0.072, -0.269, 0.076, 0.753, 0.076).rotation.z =
        -0.585;
      box(o, iron, 0.13, 0.171, -0.29, 0.382, 0.151, 0.153).rotation.z = -0.585;
      for (const s of sides)
        box(
          o,
          steel,
          0.13 + 0.17 * s,
          0.171 - 0.112 * s,
          -0.29,
          0.06,
          0.18,
          0.178,
        ).rotation.z = -0.585;
      break;
    case "child":
      if (style === "bob") {
        bib(o, trim, brass);
        gem(o, accent, 0, 0.026, 0.24, 0.071, 0.086, 0.028);
      } else if (style === "buns") {
        bow(o, accent, 0, 0.174, 0.239);
        bow(o, cream, 0, -0.101, -0.26);
      } else {
        for (const y of [0.012, 0.126])
          form(
            o,
            cream,
            [
              [y, 0.317 + 0.18 * y, 0.223 + y * 0.083],
              [y + 0.049, 0.328 + y * 0.18, 0.228 + y * 0.083],
            ],
            12,
          );
      }
      break;
    case "elder":
      form(
        o,
        trim,
        [
          [0.098, 0.357, 0.251],
          [0.209, 0.382, 0.259],
          [0.31, 0.265, 0.197],
        ],
        12,
      );
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.31;
        gem(
          o,
          cream,
          0.357 * Math.sin(a),
          0.122 + 0.051 * Math.abs(a),
          0.258 * Math.cos(a),
          0.038,
          0.039,
          0.038,
        );
      }
      gem(o, accent, 0, 0.097, 0.274, 0.055, 0.071, 0.042);
      break;
    case "tailor":
      for (const s of sides) {
        box(o, cream, s * 0.144, 0.046, 0.207, 0.062, 0.437, 0.02);
        for (let i = 0; i < 7; i++)
          box(o, hide, s * 0.131, 0.219 - i * 0.056, 0.22, 0.032, 0.012, 0.006);
        cone(o, brass, s * 0.182, -0.131, 0.192, 0.063, 0.139, 1, 8);
        cone(
          o,
          s < 0 ? accent : 0xb22941,
          s * 0.182,
          -0.131,
          0.192,
          0.067,
          0.095,
          1,
          8,
        );
      }
      break;
    case "merchant": {
      const sash = form(
        o,
        accent,
        [
          [0.052, 0.35, 0.235],
          [0.136, 0.358, 0.243],
        ],
        12,
      ).geometry;
      const p = sash.attributes.position;
      for (let i = 0; i < p.count; i++)
        p.setY(i, p.getY(i) - 0.346 * p.getX(i));
      sash.computeVertexNormals();
      gem(o, brass, 0.079, 0.067, 0.244, 0.056, 0.071, 0.035);
      bead(o, brown, -0.227, -0.183, 0.209, 0.118, 0.13, 0.092);
      cone(o, brass, -0.227, -0.085, 0.209, 0.063, 0.032, 1, 8);
      gem(o, brass, -0.227, -0.179, 0.293, 0.056, 0.071, 0.021);
      break;
    }
    case "ranger":
      // A short cloak, with a longbow and a full quiver over it.
      form(
        o,
        trim,
        [
          [-0.34, 0.33, 0.15, -0.19],
          [0.08, 0.35, 0.18, -0.11],
          [0.32, 0.23, 0.16, -0.03],
        ],
        10,
      );
      gem(o, accent, 0, 0.215, 0.258, 0.07, 0.09, 0.04);
      box(o, brown, 0, 0.07, 0.226, 0.07, 0.56, 0.03).rotation.z = -0.86;
      cone(o, brown, 0.09, 0.08, -0.36, 0.105, 0.56, 1.15, 8).rotation.z =
        -0.42;
      cone(o, brass, 0.19, 0.3, -0.36, 0.13, 0.05, 1, 8).rotation.z = -0.42;
      for (let i = -1; i <= 1; i++) {
        const x = 0.25 + i * 0.065,
          y = 0.47 - i * 0.03;
        box(o, cream, x, y - 0.06, -0.36, 0.022, 0.24, 0.022).rotation.z =
          -0.42;
        gem(
          o,
          i ? 0xe8503f : cream,
          x + 0.03,
          y + 0.05,
          -0.36,
          0.045,
          0.095,
          0.045,
        ).rotation.z = -0.42;
      }
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.27;
        box(
          o,
          i % 2 ? 0xc47a3a : 0xe0a256,
          -0.5 + 0.34 * Math.cos(a) - 0.12,
          0.02 + 0.82 * Math.sin(a) * 0.85,
          -0.42,
          0.05,
          0.24,
          0.05,
        ).rotation.z = a * 0.8;
      }
      box(o, cream, -0.4, 0.02, -0.42, 0.014, 1, 0.014);
      break;
    case "woodcutter":
      // A checked shirt, braces and a double-bitted axe on the back.
      for (const y of [-0.17, 0.005, 0.15])
        form(
          o,
          0x7c2433,
          [
            [y, 0.322 - Math.max(0, -y) * 0.02, 0.222],
            [y + 0.045, 0.332, 0.228],
          ],
          12,
        );
      for (const s of sides) {
        for (const z of [0.228, -0.232])
          box(o, trim, s * 0.15, 0.06, z, 0.075, 0.44, 0.032);
        gem(o, brass, s * 0.15, -0.1, 0.25, 0.04, 0.045, 0.025);
      }
      box(o, 0xd9a05a, -0.02, -0.02, -0.3, 0.075, 1.02, 0.07).rotation.z = 0.6;
      box(o, iron, -0.27, 0.335, -0.3, 0.17, 0.19, 0.12).rotation.z = 0.6;
      for (const s of sides)
        gem(
          o,
          steel,
          -0.27 + s * 0.16,
          0.335 + s * 0.11,
          -0.3,
          0.12,
          0.22,
          0.05,
        ).rotation.z = 0.6;
      break;
    case "herbalist":
      // A basket of cuttings, and pouches of herbs around the belt.
      basket(o, accent);
      for (let i = 0; i < 7; i++)
        gem(
          o,
          [0x5fb06a, 0xb48be8, 0x86c96b, 0xff9fc4][i % 4],
          (i - 3) * 0.075,
          0.2 + 0.07 * (i % 2),
          -0.31 - 0.05 * (i % 3),
          0.06,
          0.17,
          0.06,
        ).rotation.z = (3 - i) * 0.17;
      form(
        o,
        accent,
        [
          [0.1, 0.355, 0.25],
          [0.2, 0.375, 0.256],
          [0.31, 0.26, 0.196],
        ],
        12,
      );
      piece(o, jewel, 0x3f8f5c, 0, 0.13, 0.268, 0.075, 0.12, 0.035);
      for (const s of sides) {
        bead(o, 0xb0713f, s * 0.23, -0.17, 0.23, 0.09, 0.1, 0.075);
        gem(o, 0x86c96b, s * 0.23, -0.07, 0.24, 0.05, 0.075, 0.04);
      }
      break;
    case "guide":
      // A puffy quilted jacket, a coil of rope and a tall pack with a
      // rolled mat, an ice axe and a little flag that shows above the crowd.
      for (const y of [-0.11, 0.09])
        form(
          o,
          0xff7a45,
          [
            [y - 0.045, 0.32 + y * 0.12, 0.215],
            [y, 0.35 + y * 0.12, 0.246],
            [y + 0.045, 0.32 + y * 0.12, 0.215],
          ],
          12,
        );
      box(o, trim, 0, 0.05, 0.25, 0.05, 0.42, 0.03);
      for (let i = 0; i < 7; i++) {
        const t = i / 6;
        gem(
          o,
          i % 2 ? 0xffe2a0 : 0x3fb4c4,
          -0.27 + 0.54 * t,
          0.25 - 0.4 * t,
          0.255 + 0.05 * Math.sin(Math.PI * t),
          0.06,
          0.05,
          0.05,
        );
      }
      box(o, trim, 0, 0.05, -0.33, 0.46, 0.6, 0.24);
      box(o, accent, 0, 0.27, -0.34, 0.5, 0.16, 0.28);
      box(o, 0x3f6aa0, 0, -0.06, -0.47, 0.32, 0.26, 0.08);
      cone(o, 0x46b29a, 0, 0.44, -0.33, 0.12, 0.62, 1, 8).rotation.z =
        Math.PI / 2;
      for (const s of sides)
        cone(o, cream, s * 0.2, 0.44, -0.33, 0.125, 0.05, 1, 8).rotation.z =
          Math.PI / 2;
      box(o, brown, 0.31, 0.08, -0.36, 0.045, 0.88, 0.045);
      gem(o, steel, 0.31, 0.53, -0.36, 0.05, 0.06, 0.24);
      box(o, hide, -0.27, 0.5, -0.36, 0.028, 0.95, 0.028);
      panel(
        o,
        accent,
        [
          [-0.27, 0.97],
          [-0.27, 0.72],
          [-0.62, 0.84],
        ],
        -0.37,
        0.025,
      );
      break;
    case "miner":
      // A leather apron, a crossed pickaxe and a basket of bright gems.
      bib(o, brown, accent);
      form(
        o,
        hide,
        [
          [-0.15, 0.355, 0.282],
          [-0.04, 0.322, 0.262],
        ],
        10,
      );
      box(o, brass, 0, -0.095, 0.275, 0.16, 0.095, 0.03);
      gem(o, 0x54e0ff, 0, 0.06, 0.225, 0.07, 0.09, 0.035);
      basket(o, iron);
      for (let i = 0; i < 6; i++)
        gem(
          o,
          [0x54e0ff, 0xff6fcf, 0xffc53c, 0x8ff0c0][i % 4],
          (i - 3) * 0.07,
          0.12 + 0.07 * (i % 2),
          -0.31 - 0.05 * (i % 3),
          0.075,
          0.13,
          0.075,
        ).rotation.z = (3 - i) * 0.2;
      box(o, 0xe0aa62, 0.02, 0.05, -0.53, 0.065, 1.02, 0.06).rotation.z = -0.62;
      for (const s of sides)
        gem(
          o,
          s > 0 ? steel : 0xc5dbe8,
          0.3 + s * 0.15,
          0.44 - s * 0.19,
          -0.53,
          0.22,
          0.065,
          0.06,
        ).rotation.z = -0.62 - s * 0.35;
      break;
    case "cheesemaker":
      // An embroidered apron, a laced bodice and a whole cheese on a frame.
      bib(o, cream, trim);
      for (let i = -1; i <= 1; i++) {
        for (const s of sides)
          gem(
            o,
            trim,
            i * 0.12 + s * 0.028,
            -0.2,
            0.285 - Math.abs(i) * 0.02,
            0.034,
            0.05,
            0.02,
          ).rotation.z = s * 0.6;
        gem(o, 0xffc93f, i * 0.12, -0.16, 0.28, 0.03, 0.03, 0.02);
      }
      bow(o, trim, 0, 0.21, 0.25);
      for (const s of sides)
        box(o, brown, s * 0.23, 0.05, -0.26, 0.05, 0.72, 0.05);
      box(o, brown, 0, -0.22, -0.34, 0.52, 0.05, 0.24);
      cone(o, 0xffc23a, 0, 0.04, -0.36, 0.25, 0.2, 1, 12).rotation.x =
        Math.PI / 2;
      cone(o, 0xffdf7e, 0, 0.04, -0.375, 0.2, 0.2, 1, 12).rotation.x =
        Math.PI / 2;
      for (const [x, y, r] of [
        [-0.09, 0.1, 0.045],
        [0.08, 0.13, 0.032],
        [0.04, -0.03, 0.05],
        [-0.06, -0.06, 0.028],
      ])
        gem(o, 0xd98d1f, x, y, -0.47, r, r, 0.015);
      // A goat's bell at the hip.
      cone(o, brass, 0.3, -0.19, 0.16, 0.085, 0.14, 0.55, 8);
      gem(o, hide, 0.3, -0.27, 0.16, 0.03, 0.03, 0.03);
      break;
    case "potter":
      bib(o, cream, brown);
      bow(o, trim, 0, -0.12, -0.233);
      for (const [x, y, z, size] of [
        [-0.066, 0.021, 0.237, 0.047],
        [0.106, -0.103, 0.249, 0.05],
        [0.037, -0.161, 0.274, 0.019],
      ])
        bead(o, 0xc46532, x, y, z, size, size * 1.14, 0.021);
      form(
        o,
        0xb34d25,
        [
          [-0.227, 0, 0, -0.302],
          [-0.214, 0.127, 0.127, -0.302],
          [-0.083, 0.198, 0.198, -0.302],
          [0.039, 0.18, 0.18, -0.302],
          [0.104, 0.097, 0.097, -0.302],
          [0.183, 0.129, 0.129, -0.302],
          [0.183, 0.078, 0.078, -0.302],
        ],
        10,
      );
      cone(o, accent, 0, -0.044, -0.302, 0.199, 0.06, 0.96, 10);
      cone(o, hide, 0, 0.148, -0.302, 0.092, 0.039, 1, 10);
      break;
  }
}

export function makeOutfit(parent, person) {
  const hero = visibleGroup(parent);
  hero.scale.set(person.width * person.scale, person.scale, person.scale);
  const root = group(hero, 0, 0.94);
  const torso = group(root);
  const head = group(torso, 0, 0.674, 0.02);
  wardrobe(torso, person);
  bake(torso);
  const limbs = sides.map((s) => limbPair(root, torso, s, person));
  return { hero, root, torso, head, limbs };
}
