import * as T from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { bake, group, piece } from "./model.js";

// Positions are local to the head. The courier faces +Z.
function facets(parent, tint, vertices, smooth = false) {
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  if (smooth) g = mergeVertices(g);
  g.computeVertexNormals();
  return piece(parent, g, tint);
}

// An ear grows out of the side of the cheek. The lip slopes back toward
// the hair, then folds in again so the inner ear is recessed even in profile.
export function ears(head, skin) {
  for (const side of [-1, 1]) {
    const outline = [
      [0.057, 0.047],
      [0.026, 0.086],
      [-0.022, 0.091],
      [-0.062, 0.061],
      [-0.068, 0.011],
      [-0.044, -0.05],
      [-0.015, -0.083],
      [0.022, -0.078],
      [0.052, -0.039],
    ];
    const ring = (x, size) =>
      outline.map(([depth, height]) => [
        side * (x - 0.17 * depth * size),
        -0.063 + height * size,
        -0.033 + size * (depth - 0.18 * height),
      ]);
    const root = ring(0.36, 1.17),
      edge = ring(0.422, 1),
      rim = ring(0.44, 0.77),
      inside = ring(0.435, 0.5);
    const bowl = [side * 0.416, -0.057, -0.03];
    const shell = [],
      hollow = [];
    // The two halves need opposite winding so the openings face outward.
    const triangle = (list, a, b, c) =>
      list.push(...a, ...(side > 0 ? c : b), ...(side > 0 ? b : c));
    for (let i = 0; i < outline.length; i++) {
      const j = (i + 1) % outline.length;
      for (const [a, b] of [
        [root, edge],
        [edge, rim],
        [rim, inside],
      ]) {
        triangle(shell, a[i], a[j], b[i]);
        triangle(shell, a[j], b[j], b[i]);
      }
      triangle(hollow, inside[i], inside[j], bowl);
    }
    facets(head, skin, shell, true);
    facets(head, 0xf6a96b, hollow, true);
  }
}

const shade = 0xb38141,
  honey = 0xe8ae54,
  straw = 0xf4c469,
  ochre = 0xd59d4d;

// A single crown, with a high hairline above the eyebrows and a low nape.
function crown(head) {
  const vertices = [];
  const cut = (i) => {
    const a = (i * Math.PI) / 8,
      x = Math.sin(a),
      z = Math.cos(a);
    const fringe = T.MathUtils.smoothstep(z, -0.45, 0.82);
    return [
      [0.025, 0.597, -0.055],
      [0.293 * x, 0.497, 0.282 * z - 0.053],
      [0.409 * x, 0.343, 0.384 * z - 0.042],
      [0.425 * x, 0.1 + 0.171 * fringe, 0.394 * z - 0.036],
      [0.378 * x, -0.094 + 0.344 * fringe, 0.34 * z - 0.04],
      [0.306 * x, -0.174 + 0.393 * fringe, 0.31 * z - 0.048],
    ];
  };
  for (let i = 0; i < 16; i++) {
    const a = cut(i),
      b = cut(i + 1);
    for (let k = 1; k < a.length; k++) {
      vertices.push(...a[k], ...b[k], ...a[k - 1]);
      if (k > 1) vertices.push(...b[k], ...b[k - 1], ...a[k - 1]);
    }
  }
  facets(head, ochre, vertices);
}

// Cut across the corners of each lock to soften the tips but keep the
// broad, flat planes on either side of the ridge.
function lock(parent, tint, outward, ridge, outline) {
  const n = new T.Vector3(...outward).normalize();
  const front = new T.Vector3(...ridge);
  const back = front.clone().addScaledVector(n, -0.205).toArray();
  const vertices = [];
  const edge = outline.flatMap((point, i) => {
    const a = new T.Vector3(...point);
    const b = new T.Vector3(...outline[(i + 1) % outline.length]);
    return [a.clone().lerp(b, 0.15).toArray(), b.lerp(a, 0.15).toArray()];
  });
  for (let i = 0; i < edge.length; i++) {
    const a = edge[i],
      b = edge[(i + 1) % edge.length];
    const u = new T.Vector3(...a).sub(front),
      v = new T.Vector3(...b).sub(front);
    if (u.cross(v).dot(n) > 0)
      vertices.push(...a, ...b, ...ridge, ...b, ...a, ...back);
    else vertices.push(...b, ...a, ...ridge, ...a, ...b, ...back);
  }
  facets(parent, tint, vertices);
}

function backLocks(head) {
  // Stack the lower layer under the tips of the crown. Vary the height
  // and sweep along the back so the centre of the part stays off-axis.
  for (let i = -3; i <= 3; i++) {
    const a = Math.PI + i * 0.425;
    const at = (offset, y, r) => {
      // Sweep both ends back behind the upper ear rim.
      const angle =
        Math.PI + T.MathUtils.clamp(a + offset - Math.PI, -1.39, 1.39);
      return [r * Math.sin(angle), y, r * Math.cos(angle) - 0.045];
    };
    const out = [Math.sin(a), 0.2, Math.cos(a)];
    const y = -0.238 + 0.019 * Math.abs(i) + 0.023 * Math.sin(i * 4);
    lock(head, i % 2 ? 0xcd9347 : 0xc68c45, out, at(0.027, -0.016, 0.478), [
      at(-0.29, 0.122, 0.427),
      at(0.11, 0.28, 0.412),
      at(0.347, 0.083, 0.429),
      at(0.263, y + 0.094, 0.444),
      at(0.084, y, 0.387),
      at(-0.246, y + 0.085, 0.407),
    ]);
    const direction = i > 0 ? 1 : -1;
    lock(
      head,
      [honey, 0xe1a652, 0xeeb85f][(i + 3) % 3],
      out,
      at(0.041, 0.233, 0.516),
      [
        at(-0.353, 0.317, 0.421),
        at(-0.23, 0.512, 0.255),
        at(0.197, 0.51, 0.262),
        at(0.357, 0.31, 0.421),
        at(0.303, 0.099, 0.485),
        at(
          direction * 0.14,
          -0.008 + 0.043 * Math.sin(i * 2.58),
          Math.abs(i) === 3 ? 0.462 : 0.508,
        ),
        at(-0.278, 0.093, 0.467),
      ],
    );
  }
}
export function hair(parent) {
  const head = group(parent);
  crown(head);
  backLocks(head);
  for (const s of [-1, 1]) {
    const side = (color, ridge, outline) => {
      const mirror = ([x, y, z]) => [s * x, y, z];
      lock(head, color, [s, 0.26, 0.28], mirror(ridge), outline.map(mirror));
    };
    // A short temple lock in front of the ear and swept leaves behind it.
    side(
      shade,
      [0.426, 0.111, 0.168],
      [
        [0.313, 0.235, 0.251],
        [0.422, 0.287, 0.076],
        [0.453, 0.078, 0.006],
        [0.393, -0.056, 0.128],
        [0.349, 0.044, 0.207],
      ],
    );
    side(
      0xcf9646,
      [0.487, 0.095, -0.181],
      [
        [0.423, 0.243, 0.057],
        [0.455, 0.26, -0.221],
        [0.483, 0.071, -0.312],
        [0.509, -0.052, -0.305],
        [0.459, 0.012, -0.169],
        [0.438, 0.05, -0.038],
      ],
    );
    side(
      ochre,
      [0.509, 0.168, -0.114],
      [
        [0.341, 0.371, 0.166],
        [0.406, 0.404, -0.121],
        [0.467, 0.246, -0.265],
        [0.548, 0.058, -0.33],
        [0.492, 0.074, -0.171],
        [0.445, 0.1, 0.046],
        [0.385, 0.125, 0.198],
      ],
    );
    side(
      honey,
      [0.502, 0.29, 0.032],
      [
        [0.222, 0.51, 0.166],
        [0.339, 0.473, -0.127],
        [0.485, 0.335, -0.173],
        [0.519, 0.217, -0.248],
        [0.487, 0.201, -0.063],
        [0.395, 0.212, 0.172],
        [0.312, 0.28, 0.277],
      ],
    );
  }
  // The bangs spread from a high side part. Keep the longest tip between the brows.
  const forward = [0, 0.34, 1];
  lock(
    head,
    honey,
    forward,
    [-0.328, 0.348, 0.323],
    [
      [-0.058, 0.519, 0.128],
      [-0.254, 0.47, 0.086],
      [-0.453, 0.357, 0.155],
      [-0.503, 0.169, 0.172],
      [-0.318, 0.163, 0.288],
      [-0.205, 0.282, 0.354],
    ],
  );
  lock(
    head,
    straw,
    forward,
    [-0.206, 0.312, 0.431],
    [
      [0.103, 0.509, 0.159],
      [-0.15, 0.488, 0.246],
      [-0.296, 0.355, 0.31],
      [-0.413, 0.132, 0.258],
      [-0.314, 0.088, 0.285],
      [-0.116, 0.222, 0.403],
      [0.085, 0.374, 0.383],
    ],
  );
  lock(
    head,
    honey,
    forward,
    [0.281, 0.32, 0.399],
    [
      [0.043, 0.507, 0.127],
      [0.252, 0.486, 0.214],
      [0.417, 0.324, 0.189],
      [0.474, 0.171, 0.209],
      [0.363, 0.111, 0.264],
      [0.198, 0.193, 0.362],
      [0.094, 0.276, 0.401],
    ],
  );
  lock(
    head,
    0xf1b755,
    forward,
    [0.107, 0.349, 0.504],
    [
      [-0.097, 0.391, 0.47],
      [0.1, 0.538, 0.156],
      [0.235, 0.453, 0.309],
      [0.194, 0.334, 0.424],
      [0.081, 0.16, 0.427],
      [-0.072, 0.071, 0.375],
      [-0.082, 0.228, 0.453],
    ],
  );
  // Upturned side tuft and the little bent cowlick.
  lock(
    head,
    honey,
    [-0.45, 0.7, 0.5],
    [-0.342, 0.425, 0.176],
    [
      [-0.097, 0.533, -0.056],
      [-0.318, 0.418, -0.108],
      [-0.52, 0.453, 0.065],
      [-0.456, 0.32, 0.169],
      [-0.286, 0.302, 0.252],
      [-0.165, 0.392, 0.273],
    ],
  );
  lock(
    head,
    straw,
    [0, 0.73, 0.73],
    [-0.011, 0.632, -0.035],
    [
      [0.075, 0.543, -0.103],
      [0.049, 0.622, -0.09],
      [-0.043, 0.683, -0.056],
      [-0.153, 0.698, -0.019],
      [-0.089, 0.601, 0.011],
      [0.017, 0.532, 0.04],
    ],
  );
  // A relative blend shape keeps the roots in place. The exposed ends
  // fan out and the cowlick bends farther than the short temple locks.
  const locks = bake(head);
  const geometry = locks.geometry;
  const positions = geometry.attributes.position;
  const bend = new T.BufferAttribute(new Float32Array(positions.count * 3), 3);
  const { smoothstep } = T.MathUtils;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      y = positions.getY(i),
      z = positions.getZ(i);
    const tuft = smoothstep(y, 0.56, 0.7);
    const tip =
      smoothstep(Math.hypot(x, z), 0.33, 0.49) * (1 - smoothstep(y, 0.06, 0.5));
    bend.setXYZ(
      i,
      0.045 * x * tip - 0.02 * tuft,
      0.045 * tip + 0.071 * tuft,
      0.057 * z * tip - 0.043 * tuft,
    );
  }
  geometry.morphAttributes.position = [bend];
  geometry.morphTargetsRelative = true;
  locks.updateMorphTargets();
  return locks;
}
