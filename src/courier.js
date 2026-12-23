import * as T from "three";
import { bake, box, form, group, oval, soft, sweep } from "./model.js";

const skin = 0xffb578,
  blush = 0xec835d,
  hair = 0xb47732,
  leather = 0x693528,
  edging = 0x49232a,
  brass = 0xffbb44,
  cream = 0xffebbb,
  scarf = 0xce2931,
  teal = 0x147880,
  deep = 0x144e61;
const colors = [0xc68e3d, 0xe4ad51, 0xd39b48, 0xecbd64, 0xd59d48];

function makeHead(torso) {
  const head = group(torso, 0, 0.674, 0.02);
  form(
    head,
    skin,
    [
      [-0.341, 0, 0, 0.087],
      [-0.32, 0.15, 0.165, 0.074],
      [-0.268, 0.277, 0.264, 0.052],
      [-0.17, 0.361, 0.32, 0.027],
      [-0.036, 0.39, 0.354, 0.011],
      [0.13, 0.388, 0.365],
      [0.305, 0.32, 0.303],
      [0.39, 0.13, 0.16],
      [0.4, 0, 0],
    ],
    28,
  );
  const eyes = [];
  for (const s of [-1, 1]) {
    oval(head, skin, 0.386 * s, -0.061, 0.002, 0.086, 0.111, 0.069);
    oval(head, blush, 0.418 * s, -0.065, 0.053, 0.045, 0.069, 0.018);
    const eye = group(head, 0.155 * s, -0.032, 0.332);
    eye.rotation.y = 0.36 * s;
    eyes.push(eye);
    oval(eye, 0x44242b, 0, 0.007, 0, 0.083, 0.114, 0.03);
    oval(eye, 0xfff8e1, 0, -0.004, 0.006, 0.079, 0.103, 0.031);
    oval(eye, 0x29202a, -0.004 * s, 0.001, 0.03, 0.059, 0.091, 0.022);
    oval(eye, 0x317677, -0.004 * s, -0.009, 0.038, 0.052, 0.076, 0.019);
    oval(eye, 0x1d1e2c, -0.004 * s, 0.012, 0.05, 0.042, 0.062, 0.014);
    oval(eye, 0xffffff, -0.022, 0.047, 0.063, 0.018, 0.022, 0.009);
    oval(eye, 0xffefcf, 0.022, -0.032, 0.058, 0.008, 0.008, 0.005);
    sweep(
      head,
      0x915327,
      [
        [0.073 * s, 0.11, 0.353],
        [0.151 * s, 0.139, 0.333],
        [0.228 * s, 0.123, 0.297],
      ],
      [0.008, 0.023, 0.003],
    );
    const cheek = oval(
      head,
      0xf98d69,
      0.237 * s,
      -0.15,
      0.275,
      0.068,
      0.03,
      0.014,
    );
    cheek.rotation.y = s * 0.65;
    for (let i = 0; i < 3; i++)
      oval(
        head,
        0xb96036,
        s * (0.208 + 0.034 * i),
        -0.13 + 0.019 * (i % 2),
        0.302 - 0.024 * i,
        0.009,
        0.009,
        0.01,
      );
  }
  oval(head, 0xf8a06b, 0, -0.124, 0.355, 0.041, 0.033, 0.036);
  sweep(
    head,
    0x743832,
    [
      [-0.084, -0.197, 0.329],
      [-0.03, -0.217, 0.329],
      [0.04, -0.216, 0.327],
      [0.097, -0.188, 0.323],
    ],
    [0.004, 0.012, 0.011, 0.004],
  );
  // A darker undercut shows between the two overlapping layers of swept locks.
  oval(head, hair, 0, 0.139, -0.102, 0.44, 0.424, 0.397);
  oval(head, 0xd29a43, 0, 0.269, -0.04, 0.423, 0.33, 0.427);
  const at = (a, y, r) => [r * Math.sin(a), y, r * Math.cos(a) - 0.047];
  for (let i = 0; i < 17; i++) {
    const a = (i * 2 * Math.PI) / 17,
      front = Math.cos(a);
    const y =
      front > 0.62
        ? 0.125 + 0.065 * Math.sin(a * 5)
        : -0.17 + 0.092 * front + 0.045 * Math.sin(7 * a);
    const lock = [
      at(a - 0.8, 0.497, 0.145),
      at(a - 0.42, 0.354, 0.323),
      at(a - 0.12, 0.205 + y * 0.32, 0.399),
      at(a + 0.12, y + 0.065, 0.419),
      at(a + 0.19, y, 0.443),
    ];
    sweep(
      head,
      front < 0 ? [0xb37831, 0xc88c3a, 0xd39e49][i % 3] : colors[i % 5],
      lock,
      [0.086, 0.128, 0.137, 0.084, 0.001],
      12,
      10,
    );
  }
  for (let i = 0; i < 14; i++) {
    const a = (i * 2 * Math.PI) / 14 + 0.1;
    const tip = 0.148 + 0.12 * Math.cos(a) + 0.056 * Math.sin(5 * a);
    const curl = [
      [-0.111, 0.532, -0.054],
      at(a - 0.79, 0.524, 0.18),
      at(a - 0.43, 0.42, 0.363),
      at(a - 0.15, tip + 0.103, 0.432),
      at(a + 0.08, tip, 0.473),
    ];
    sweep(
      head,
      colors[(i + 2) % 5],
      curl,
      [0.062, 0.118, 0.128, 0.085, 0],
      12,
      10,
    );
  }
  // Off-centre fringe and cowlick.
  sweep(
    head,
    0xe9b654,
    [
      [-0.26, 0.405, 0.191],
      [-0.161, 0.403, 0.352],
      [0.011, 0.283, 0.443],
      [0.075, 0.132, 0.436],
    ],
    [0.063, 0.146, 0.099, 0],
    14,
    10,
  );
  sweep(
    head,
    0xf1c46d,
    [
      [-0.042, 0.483, -0.04],
      [-0.095, 0.629, -0.081],
      [0.011, 0.703, -0.114],
      [0.166, 0.691, -0.126],
    ],
    [0.067, 0.082, 0.047, 0],
  );
  sweep(
    head,
    0xd29a43,
    [
      [-0.043, 0.466, 0],
      [-0.137, 0.598, -0.06],
      [-0.257, 0.637, -0.084],
    ],
    [0.082, 0.066, 0],
  );
  return { head, eyes };
}

function outfit(torso) {
  form(torso, teal, [
    [-0.294, 0],
    [-0.29, 0.374, 0.253],
    [-0.19, 0.348, 0.221],
    [-0.086, 0.292, 0.197],
    [0.09, 0.321, 0.221],
    [0.207, 0.336, 0.212],
    [0.276, 0.27, 0.19],
    [0.326, 0.166, 0.145],
    [0.33, 0],
  ]);
  form(torso, deep, [
    [-0.293, 0.378, 0.255],
    [-0.227, 0.36, 0.241],
  ]);
  form(torso, 0xefaf46, [
    [-0.261, 0.373, 0.253],
    [-0.24, 0.369, 0.248],
  ]);
  form(torso, leather, [
    [-0.178, 0.351, 0.234],
    [-0.054, 0.313, 0.218],
  ]);
  soft(torso, brass, 0, -0.12, 0.23, 0.16, 0.103, 0.031);
  soft(torso, leather, 0, -0.12, 0.249, 0.105, 0.057, 0.02);
  for (const s of [-1, 1]) {
    const strap = soft(
      torso,
      0x71341e,
      0.006,
      0.081,
      0.208 * s,
      0.106,
      0.696,
      0.046,
    );
    strap.rotation.z = 0.821;
    const piping = soft(
      torso,
      0xe19547,
      -0.022,
      0.049,
      0.233 * s,
      0.011,
      0.664,
      0.008,
    );
    piping.rotation.z = 0.821;
  }
  soft(torso, brass, -0.104, 0.185, 0.24, 0.121, 0.073, 0.031).rotation.z =
    0.82;
  // The knot and brass brooch hold the scarf clear of the pouch.
  oval(torso, scarf, 0, 0.329, -0.022, 0.375, 0.131, 0.291);
  oval(torso, 0xf54932, 0, 0.37, 0.014, 0.356, 0.092, 0.276).rotation.z = 0.1;
  oval(torso, 0xad2030, -0.246, 0.296, -0.203, 0.137, 0.111, 0.119);
  oval(torso, brass, 0.017, 0.271, 0.271, 0.073, 0.074, 0.029);
  oval(torso, deep, 0.017, 0.271, 0.293, 0.047, 0.048, 0.013);
  const tails = [];
  for (let i = 0; i < 2; i++) {
    const tail = group(torso, -0.239, 0.302, -0.24);
    tails.push(tail);
    // A folded, tapered scarf tail with a gold stripe near its tip.
    const length = i ? 0.45 : 0.63;
    for (let j = 0; j < 7; j++) {
      const t = j / 7;
      soft(
        tail,
        j === 5 ? 0xffbc54 : i ? scarf : 0xf9412a,
        -0.035 * Math.sin(5 * t),
        -length * (t + 0.07),
        -0.042 * Math.sin(t * 4),
        0.126 + 0.055 * t,
        length * 0.19,
        0.049,
      ).rotation.z = 0.18 * Math.cos(t * 5);
    }
  }
  const bag = group(torso, 0.184, -0.104, -0.321);
  soft(bag, edging, 0, -0.012, 0, 0.579, 0.444, 0.199);
  soft(bag, 0x9c4928, 0, -0.021, -0.026, 0.549, 0.416, 0.193);
  // A rolled map, leather gussets and stitched saddle flap.
  const map = group(bag, 0.021, 0.208, -0.032);
  map.rotation.z = -0.06;
  const roll = form(
    map,
    cream,
    [
      [-0.327, 0],
      [-0.327, 0.056],
      [0.327, 0.056],
      [0.327, 0],
    ],
    12,
  );
  roll.rotation.z = Math.PI * 0.5;
  for (const s of [-1, 1]) {
    soft(map, leather, 0.179 * s, 0, 0, 0.053, 0.119, 0.114);
    soft(bag, leather, 0.255 * s, -0.023, -0.091, 0.041, 0.361, 0.072);
    oval(bag, brass, 0.233 * s, 0.129, -0.178, 0.022, 0.022, 0.013);
  }
  soft(bag, leather, 0, 0.063, -0.122, 0.582, 0.254, 0.082);
  soft(bag, 0xcd692e, 0, 0.076, -0.133, 0.571, 0.23, 0.077);
  for (let i = 0; i < 11; i++)
    box(bag, 0xffbd71, (i - 5) * 0.044, -0.019, -0.173, 0.024, 0.009, 0.009);
  soft(bag, edging, 0, -0.018, -0.18, 0.114, 0.265, 0.043);
  soft(bag, brass, 0, -0.049, -0.206, 0.15, 0.112, 0.027);
  soft(bag, 0x7d3c23, 0, -0.049, -0.222, 0.102, 0.065, 0.008);
  box(bag, brass, 0, -0.037, -0.229, 0.018, 0.074, 0.009);
  return { bag, tails };
}

function limbPair(root, torso, s) {
  const hip = group(root, s * 0.158, -0.17, 0);
  const knee = group(hip, 0, -0.326, 0);
  const ankle = group(knee, 0, -0.297, 0);
  form(hip, 0x30314c, [
    [-0.39, 0],
    [-0.345, 0.115, 0.125],
    [-0.213, 0.131, 0.156],
    [-0.056, 0.158, 0.163],
    [0.046, 0.142, 0.15],
    [0.061, 0],
  ]);
  oval(knee, 0x373a57, 0, 0, 0.006, 0.117, 0.116, 0.123);
  form(knee, 0x82402a, [
    [-0.33, 0.119, 0.123],
    [-0.21, 0.11, 0.121],
    [-0.055, 0.138, 0.14],
    [-0.045, 0],
  ]);
  form(knee, leather, [
    [-0.142, 0.147, 0.149],
    [-0.063, 0.151, 0.153],
    [-0.061, 0],
  ]);
  form(knee, 0xb36937, [
    [-0.081, 0.153, 0.155],
    [-0.045, 0.156, 0.157],
    [-0.042, 0.12],
  ]);
  soft(knee, brass, s * 0.14, -0.106, 0.037, 0.02, 0.056, 0.081);
  soft(ankle, edging, 0, -0.087, 0.047, 0.266, 0.082, 0.406);
  soft(ankle, leather, 0, -0.029, 0.05, 0.263, 0.159, 0.396);
  oval(ankle, 0x924828, 0, -0.02, 0.109, 0.138, 0.092, 0.151);
  soft(ankle, 0x5d3027, 0, 0.024, 0.088, 0.26, 0.059, 0.141);
  const shoulder = group(torso, s * 0.351, 0.199, 0);
  const elbow = group(shoulder, 0, -0.284, 0);
  const hand = group(elbow, 0, -0.252, 0);
  oval(shoulder, cream, 0, -0.096, 0, 0.139, 0.182, 0.147);
  form(shoulder, 0xe0b677, [
    [-0.251, 0.113, 0.13],
    [-0.193, 0.13, 0.149],
  ]);
  form(shoulder, deep, [
    [-0.236, 0.12, 0.14],
    [-0.212, 0.13, 0.151],
  ]);
  oval(elbow, skin, 0, -0.035, 0, 0.093, 0.149, 0.096);
  form(elbow, leather, [
    [-0.229, 0.094],
    [-0.11, 0.112],
    [-0.104, 0],
  ]);
  form(elbow, brass, [
    [-0.148, 0.112],
    [-0.122, 0.114],
  ]);
  oval(hand, skin, 0, -0.022, 0, 0.103, 0.124, 0.111);
  oval(hand, skin, -s * 0.069, 0.003, 0.065, 0.061, 0.077, 0.065);
  return { hip, knee, ankle, shoulder, elbow, hand };
}

export function makeCourier(scene) {
  const hero = group(scene),
    root = group(hero, 0, 0.94),
    torso = group(root);
  const { head, eyes } = makeHead(torso);
  const { bag, tails } = outfit(torso);
  const limbs = [-1, 1].map((s) => limbPair(root, torso, s));
  const sword = group(limbs[0].hand, 0, 0, 0.096);
  soft(sword, leather, 0, 0, -0.112, 0.075, 0.075, 0.357);
  soft(sword, brass, 0, 0, 0.038, 0.386, 0.079, 0.092);
  soft(sword, 0xe8b96c, 0, 0, 0.484, 0.148, 0.07, 0.873);
  soft(sword, 0xffdb8e, 0, 0.031, 0.493, 0.081, 0.021, 0.844);
  soft(sword, 0x90613e, 0, -0.036, 0.474, 0.026, 0.016, 0.749);
  // Collect joints before baking so traversal never mutates its own children.
  const joints = [];
  hero.traverse((m) => {
    if (m.isGroup) joints.push(m);
  });
  for (const joint of joints) bake(joint);
  sword.visible = false;
  return { hero, root, torso, head, eyes, limbs, bag, tails, sword };
}
