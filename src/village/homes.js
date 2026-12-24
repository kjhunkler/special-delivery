import {
  Color,
  ExtrudeGeometry,
  OctahedronGeometry,
  PlaneGeometry,
  Shape,
} from "three";
import { box, cone, piece } from "../model.js";
import { beam, disc, mount, panel } from "./details.js";

const frame = 0x633329,
  oak = 0x95512c,
  honey = 0xffb434;
const sides = [-1, 1];

// Roof and shutter colours echo the market, with paler plaster down the lanes.
const styles = [
  {
    wall: 0xffda90,
    roof: 0xbb492c,
    paint: 0x337871,
    eave: 3.56,
    rise: 2.72,
    door: 0,
  },
  {
    wall: 0xffedca,
    roof: 0x3a5885,
    paint: 0xaa3740,
    eave: 5.72,
    rise: 2.25,
    door: -1.45,
    hip: true,
    balcony: true,
  },
  {
    wall: 0xfab075,
    roof: 0x994132,
    paint: 0x844325,
    eave: 5.37,
    rise: 2.49,
    door: 1.52,
    cross: true,
  },
  {
    wall: 0xffe5b4,
    roof: 0x267166,
    paint: 0x32624b,
    eave: 3.39,
    rise: 1.97,
    door: -1.48,
    hip: true,
    turret: true,
  },
  {
    wall: 0xffd8a8,
    roof: 0x85415b,
    paint: 0x46557a,
    eave: 5.63,
    rise: 2.99,
    door: 0,
    balcony: true,
  },
  {
    wall: 0xf4bf73,
    roof: 0xbc632d,
    paint: 0x72382c,
    eave: 3.79,
    rise: 2.23,
    door: 1.43,
    cross: true,
  },
];

// Inset paint and glazing only need an outward face. The frames, shutters,
// rails and sills carry the silhouette when the player approaches sideways.
const face = new PlaneGeometry(),
  bud = new OctahedronGeometry();
const pane = (o, c, x, y, z, w, h) => piece(o, face, c, x, y, z, w, h);
function windowBay(o, x, y, paint, flowers = false) {
  box(o, frame, x, y, 0.029, 1.18, 1.44, 0.13);
  pane(o, 0xffb144, x, y - 0.303, 0.106, 0.98, 0.605);
  pane(o, 0xffe092, x, y + 0.303, 0.106, 0.98, 0.599);
  pane(o, frame, x, y, 0.118, 0.071, 1.23);
  pane(o, frame, x, y, 0.12, 0.99, 0.079);
  box(o, oak, x, y - 0.709, 0.084, 1.39, 0.116, 0.232);
  if (!paint) return;
  for (const s of sides) {
    const a = x + s * 0.776;
    box(o, paint, a, y, 0.031, 0.336, 1.315, 0.101);
    for (const k of sides)
      pane(o, frame, a, y + k * 0.441, 0.092, 0.342, 0.079);
  }
  if (!flowers) return;
  box(o, oak, x, y - 0.737, 0.195, 1.389, 0.261, 0.275);
  pane(o, frame, x, y - 0.64, 0.344, 1.398, 0.059);
  for (let j = -2; j <= 2; j++) {
    const u = x + 0.252 * j,
      v = y - 0.554 + 0.05 * Math.cos(j * 3);
    piece(
      o,
      bud,
      j % 2 ? 0x30713a : 0x729632,
      u,
      v,
      0.239,
      0.203,
      0.202,
      0.141,
    ).rotation.z = j * 0.69;
    piece(
      o,
      bud,
      j % 2 ? 0xffe598 : 0xe94936,
      u + 0.034,
      v + 0.115,
      0.295,
      0.119,
      0.119,
      0.11,
    );
  }
}

const arch = new Shape();
arch.moveTo(-1, 0);
arch.lineTo(1, 0);
arch.absarc(0, 2.29, 1, 0, Math.PI);
arch.closePath();
const door = new ExtrudeGeometry(arch, {
  depth: 0.09,
  bevelEnabled: false,
  curveSegments: 4,
});
function stoop(o, x, paint) {
  piece(o, door, frame, x, 0, 0.061, 0.935, 0.904);
  piece(o, door, paint, x, 0, 0.142, 0.784, 0.858);
  for (let i = -2; i <= 2; i++) {
    const h = 1.958 + 0.85 * Math.sqrt(1 - (i * 0.346) ** 2);
    pane(o, 0x512832, x + i * 0.27, h / 2, 0.239, 0.021, h);
  }
  box(o, 0xe3c095, x, 0.034, 0.187, 1.923, 0.134, 0.45);
  for (const y of [0.53, 1.65]) {
    box(o, 0x3b2831, x - 0.543, y, 0.248, 0.628, 0.101, 0.056);
    piece(o, bud, honey, x - 0.271, y, 0.284, 0.057, 0.057, 0.044);
  }
  disc(o, frame, x, 2.19, 0.25, 0.328, 0.062, 8);
  disc(o, 0xffd669, x, 2.19, 0.288, 0.24, 0.032, 8);
  for (const s of sides)
    pane(o, oak, x, 2.19, 0.309, 0.056, 0.535).rotation.z = (s * Math.PI) / 4;
  piece(o, bud, honey, x + 0.538, 1.179, 0.305, 0.124, 0.137, 0.109);
}

function balcony(o) {
  box(o, frame, 0, 3.329, 0.196, 4.416, 0.176, 0.536);
  box(o, oak, 0, 4.096, 0.399, 4.377, 0.105, 0.124);
  for (let i = -6; i <= 6; i++)
    box(
      o,
      i % 3 === 0 ? frame : oak,
      i * 0.346,
      3.742,
      0.393,
      i % 3 === 0 ? 0.139 : 0.067,
      0.781,
      0.087,
    );
  for (const s of sides) {
    box(o, oak, s * 2.08, 4.096, 0.206, 0.13, 0.101, 0.408);
    box(o, honey, s * 2.08, 4.192, 0.397, 0.154, 0.104, 0.154);
  }
}

function walls(o, v) {
  const { eave, paint, wall, door: x } = v;
  const tall = eave > 5;
  box(o, wall, 0, eave / 2, -2.5, 6, eave, 5);
  box(o, 0xa7816b, 0, 0.111, -2.5, 6.08, 0.537, 5.08);
  for (const y of [0.41, eave]) box(o, frame, 0, y, -2.5, 6.156, 0.172, 5.162);
  if (tall) {
    box(o, frame, 0, 3.174, -2.5, 6.25, 0.237, 5.257);
    box(o, oak, 0, 3.32, -2.5, 6.29, 0.092, 5.306);
  }
  for (const s of sides) {
    for (const z of [-4.945, -0.055])
      box(o, frame, s * 2.944, eave / 2, z, 0.221, eave, 0.218);
    mount(o, s * 3, 0, -2.5, (s * Math.PI) / 2, (side) => {
      windowBay(side, -1.162, 1.834, paint);
      box(side, frame, 0, eave / 2, 0.038, 0.157, eave, 0.108);
      for (const k of sides)
        beam(
          side,
          frame,
          1.19 + k * 1.166,
          0.466,
          1.19 - k * 1.166,
          3.131,
          0.049,
          0.138,
          0.107,
        );
      if (tall) for (const k of sides) windowBay(side, k * 1.185, 4.365);
    });
  }
  mount(o, 0, 0, -5, Math.PI, (back) => {
    box(back, frame, 0, eave / 2, 0.066, 0.157, eave, 0.119);
    for (const s of sides) {
      windowBay(back, s * 1.483, 1.824, paint);
      if (tall) windowBay(back, s * 1.483, 4.346);
      else beam(back, frame, s * 2.063, 3.474, s * 2.906, 2.549, 0.062, 0.145);
    }
  });
  stoop(o, x, paint);
  if (x === 0) {
    for (const s of sides) windowBay(o, s * 1.936, 1.756, paint, !tall);
  } else {
    windowBay(o, -x, 1.823, paint, true);
    box(o, frame, 0, 1.619, 0.04, 0.179, 3.166, 0.132);
  }
  const beamY = tall ? 3.124 : eave - 0.042;
  for (const s of sides)
    beam(o, frame, s * 2.912, beamY - 0.659, s * 2.248, beamY, 0.071, 0.144);
  if (tall) {
    for (const s of sides) windowBay(o, s * 1.502, 4.374, paint);
    box(o, frame, 0, (eave + 3.34) / 2, 0.039, 0.168, eave - 3.34, 0.142);
    if (v.balcony) balcony(o);
    else
      for (const s of sides)
        beam(o, frame, s * 0.944, 3.361, 0, 4.434, 0.07, 0.146);
  }
}

// Flipping the ridge a quarter turn lets the same pitched roof and
// timbered end walls face either the main street or the side alley.
function gable(o, v, colors) {
  const { eave, rise, cross } = v,
    w = cross ? 2.5 : 3,
    d = cross ? 3 : 2.5;
  const slope = Math.atan(rise / w),
    run = w + 0.279;
  const ridge = eave + rise;
  panel(
    o,
    v.wall,
    [
      [-w, eave],
      [w, eave],
      [0, ridge],
    ],
    -d,
    2 * d,
  );
  for (const s of sides) {
    mount(o, 0, 0, s * d, s > 0 ? 0 : Math.PI, (end) => {
      box(end, frame, 0, eave + rise / 2, 0.054, 0.178, rise, 0.131);
      for (const k of sides) {
        beam(
          end,
          frame,
          k * (w + 0.237),
          eave - (0.237 * rise) / w,
          0,
          ridge,
          0.332,
          0.163,
          0.118,
        );
        beam(
          end,
          frame,
          k * w * 0.514,
          eave,
          0,
          eave + rise * 0.584,
          0.06,
          0.123,
        );
      }
      if (!cross || s > 0) {
        disc(end, frame, 0, eave + 0.892, 0.146, 0.498, 0.122, 10);
        disc(end, 0xffce68, 0, eave + 0.892, 0.208, 0.346, 0.059, 10);
        pane(end, oak, 0, eave + 0.892, 0.25, 0.693, 0.076);
        pane(end, oak, 0, eave + 0.892, 0.251, 0.08, 0.693);
      }
    });
    beam(
      o,
      frame,
      s * run,
      ridge - (run * rise) / w,
      0,
      ridge,
      0,
      0.158,
      d * 2 + 0.636,
    );
    for (let i = 0; i < 6; i++) {
      const x = ((i + 0.5) * run) / 6;
      box(
        o,
        colors[5 - i],
        x * s,
        ridge + 0.134 - (x * rise) / w,
        0,
        run / (6 * Math.cos(slope)) + 0.071,
        0.143,
        2 * d + 0.801,
      ).rotation.z = -s * (slope - 0.119);
    }
  }
  box(o, v.roof, 0, ridge + 0.177, 0, 0.324, 0.234, d * 2 + 0.845);
}

function hip(o, v, colors) {
  // A stack of four-sided frustums gives a tiled roof with a short ridge.
  for (let i = 0; i < 5; i++) {
    const r = 1 - i * 0.169,
      w = 3.392 * r,
      d = 2.885 * r;
    const layer = cone(
      o,
      colors[i],
      0,
      v.eave + ((i + 0.5) * v.rise) / 5,
      -2.5,
      1,
      v.rise / 5 + 0.073,
      1 - 0.201 / r,
      4,
    );
    layer.geometry = layer.geometry.clone().rotateY(Math.PI / 4);
    layer.scale.x = w * Math.SQRT2;
    layer.scale.z = d * Math.SQRT2;
  }
  box(o, v.roof, 0, v.eave + v.rise + 0.019, -2.5, 0.912, 0.203, 0.735);
}

function dormer(o, v, x) {
  const y = v.eave;
  panel(
    o,
    v.wall,
    [
      [x - 0.752, y],
      [x + 0.752, y],
      [x + 0.752, y + 1.204],
      [x, y + 1.828],
      [x - 0.752, y + 1.204],
    ],
    -2.029,
    1.869,
  );
  box(o, frame, x, y + 0.639, -0.106, 0.921, 0.878, 0.13);
  pane(o, 0xffdc7e, x, y + 0.639, -0.034, 0.713, 0.674);
  pane(o, oak, x, y + 0.639, -0.025, 0.082, 0.685);
  box(o, oak, x, y + 0.22, -0.056, 1.144, 0.108, 0.33);
  for (const s of sides) {
    box(o, frame, x + s * 0.682, y + 0.631, -0.11, 0.112, 1.237, 0.213);
    beam(
      o,
      v.roof,
      x + s * 0.936,
      y + 1.131,
      x,
      y + 1.893,
      -0.91,
      0.188,
      2.046,
    );
    beam(o, oak, x + s * 0.936, y + 1.106, x, y + 1.868, 0.134, 0.142, 0.07);
  }
  piece(o, bud, honey, x, y + 1.411, -0.067, 0.141, 0.15, 0.128);
}

function turret(o, v) {
  const x = 1.97,
    z = -1.061;
  cone(o, v.wall, x, 4.249, z, 1.212, 3.402, 1, 8);
  for (const y of [2.619, 3.129, 4.212, 5.845])
    cone(o, frame, x, y, z, 1.281, 0.168, 1, 8);
  for (let i = -1; i < 2; i++) {
    const a = ((2 * i + 1) * Math.PI) / 8;
    mount(
      o,
      x + 1.128 * Math.sin(a),
      5.09,
      z + 1.128 * Math.cos(a),
      a,
      (side) => {
        box(side, frame, 0, 0, 0, 0.584, 1.141, 0.124);
        pane(side, 0xffc64b, 0, 0, 0.066, 0.381, 0.899);
        pane(side, frame, 0, 0.109, 0.07, 0.414, 0.082);
      },
    );
  }
  cone(o, v.roof, x, 6.309, z, 1.448, 0.821, 0.567, 8);
  cone(o, 0x349071, x, 7.205, z, 0.98, 1.257, 0.07, 8);
  piece(o, bud, honey, x, 7.889, z, 0.171, 0.252, 0.171);
}

export function makeHome(o, variant = 0) {
  const v = styles[variant % styles.length];
  const colors = Array.from({ length: 6 }, (_, i) =>
    new Color(v.roof).multiplyScalar(0.791 + 0.112 * i),
  );
  walls(o, v);
  if (v.hip) hip(o, v, colors);
  else
    mount(o, 0, 0, -2.5, v.cross ? Math.PI / 2 : 0, (roof) =>
      gable(roof, v, colors),
    );
  if (v.hip) dormer(o, v, v.turret ? -1.353 : 0);
  if (v.cross) for (const s of sides) dormer(o, v, s * 1.397);
  if (v.turret) turret(o, v);
  else {
    const x = variant % 2 ? 1.777 : -1.775,
      z = v.cross ? -3.819 : -3.439,
      h = v.eave + v.rise + 0.42;
    box(o, 0xb56344, x, h - 1.568, z, 0.726, 3.236, 0.681);
    for (let j = 0; j < 5; j++) {
      pane(
        o,
        j % 2 ? 0x954236 : 0xd48856,
        x + 0.155 * Math.cos(j * 2.2),
        h - 0.533 - j * 0.242,
        z + 0.348,
        0.342,
        0.179,
      );
    }
    box(o, frame, x, h - 0.342, z, 0.836, 0.138, 0.791);
    box(o, 0xd38358, x, h, z, 0.945, 0.254, 0.914);
    box(o, 0x402637, x, h + 0.129, z, 0.594, 0.038, 0.564);
  }
}
