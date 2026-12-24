import * as T from "three";
import { bake, piece } from "../model.js";
import { leaf } from "../village/crops.js";
import { beam } from "../village/details.js";
import { islands } from "./trails.js";

const { PI, sin, cos, atan2 } = Math;
const { smoothstep, lerp, clamp } = T.MathUtils;
const round = new T.IcosahedronGeometry();
const cheeks = 0xff8065,
  eyes = 0xffedb1,
  ink = 0x231c37;
const hopTime = 0.73;
// Numbers around each bank, like the hours on a clock. A small open
// pocket of water just beyond each landing is reserved for a lily pad.
const homes = [
  [0, 1],
  [0, 7],
  [1, 3],
  [2, 6],
  [3, 8],
  [4, 0],
  [5, 10],
  [6, 3],
  [7, 9],
].map(([index, hour]) => {
  const { x, z, r } = islands[index],
    yaw = (hour * PI) / 6;
  return {
    yaw,
    x: x + sin(yaw) * (r - 0.38),
    z: z + cos(yaw) * (r - 0.38),
    padX: x + sin(yaw) * (r + 1.56),
    padZ: z + cos(yaw) * (r + 1.56),
  };
});
export const nearFrog = (x, z) =>
  homes.some((o) => (x - o.padX) ** 2 + (z - o.padZ) ** 2 < 2.36 ** 2);

// The same frog is painted lime or lagoon blue by the instance colour.
// Separate batches for the gold belly and for eyes that close independently.
function body(o) {
  piece(o, round, 0xdbebcf, 0, 0.25, -0.11, 0.52, 0.39, 0.59);
  piece(o, round, 0xffffff, 0, 0.51, 0.16, 0.63, 0.44, 0.51);
  for (const s of [-1, 1]) {
    piece(o, round, 0xffffff, 0.34 * s, 0.81, 0.24, 0.262, 0.292, 0.28);
    piece(
      o,
      round,
      0xb4dab4,
      0.49 * s,
      0.22,
      -0.2,
      0.26,
      0.23,
      0.4,
    ).rotation.x = 0.21;
    piece(o, leaf, 0xf2ffce, 0.5 * s, 0.074, -0.12, 0.21, 0.105, 0.43);
    piece(
      o,
      leaf,
      0xdbfeff,
      0.24 * s,
      0.215,
      0.33,
      0.114,
      0.235,
      0.112,
    ).rotation.z = 0.19 * s;
    piece(o, round, 0xf6ffde, 0.28 * s, 0.066, 0.44, 0.137, 0.085, 0.197);
  }
  for (let j = 0; j < 4; j++)
    piece(
      o,
      leaf,
      0x86bdc5,
      0.24 * sin(j * 1.9),
      0.59 - j * 0.052,
      -0.35 - j * 0.084,
      0.093,
      0.05,
      0.085,
    );
}
function face(o) {
  piece(o, round, 0xffdf87, 0, 0.26, 0.37, 0.36, 0.24, 0.26);
  for (const s of [-1, 1]) {
    piece(o, round, cheeks, 0.341 * s, 0.5, 0.555, 0.104, 0.057, 0.053);
    piece(o, leaf, ink, 0.079 * s, 0.63, 0.638, 0.029, 0.026, 0.027);
    beam(o, ink, 0, 0.485, s * 0.177, 0.54, 0.656, 0.035, 0.031);
  }
}
function gaze(o) {
  for (const s of [-1, 1]) {
    piece(o, round, eyes, 0.326 * s, 0, 0.46, 0.205, 0.211, 0.137);
    piece(o, round, ink, 0.31 * s, 0.007, 0.542, 0.146, 0.166, 0.112);
    piece(
      o,
      leaf,
      0xffffff,
      0.31 * s - 0.034,
      0.07,
      0.647,
      0.059,
      0.059,
      0.027,
    );
  }
}
function batch(parent, build) {
  const o = new T.Group();
  build(o);
  const { geometry, material } = bake(o, { cast: false });
  const mesh = new T.InstancedMesh(geometry, material, homes.length);
  mesh.frustumCulled = false;
  parent.add(mesh);
  return mesh;
}

export function makeFrogs(parent, water) {
  const skin = batch(parent, body),
    throat = batch(parent, face),
    eyesMesh = batch(parent, gaze);
  const pads = batch(parent, (o) => {
    const pad = new T.CircleGeometry(1, 18, 0.21, 2 * PI - 0.42).rotateX(
      -PI / 2,
    );
    piece(o, pad, 0x277146, 0, 0, 0, 1.09, 1, 1.06);
    piece(o, pad, 0x77aa41, 0, 0.016, 0, 1, 1, 0.98);
    const vein = new T.PlaneGeometry(0.79, 0.024).rotateX(-PI / 2);
    for (let i = 0; i < 7; i++) {
      const a = 0.55 + 0.85 * i;
      piece(
        o,
        vein,
        0xa3c83b,
        0.49 * cos(a),
        0.023,
        -0.49 * sin(a),
      ).rotation.y = a;
    }
  });
  const wave = new T.InstancedMesh(
    new T.RingGeometry(0.957, 1, 26).rotateX(-PI / 2),
    new T.MeshBasicMaterial({
      color: 0xadffe8,
      transparent: true,
      opacity: 0.77,
      depthWrite: false,
    }),
    homes.length * 2,
  );
  wave.name = "Lily ripples";
  wave.frustumCulled = false;
  parent.add(wave);
  const dummy = new T.Object3D(),
    lime = new T.Color(0x85ed45),
    blue = new T.Color(0x26bde8);
  const frogs = homes.map(({ yaw, padX, padZ }, i) => {
    dummy.position.set(padX, water + 0.039, padZ);
    dummy.rotation.y = yaw;
    dummy.updateMatrix();
    pads.setMatrixAt(i, dummy.matrix);
    return { heading: yaw + PI, away: false, start: -99 };
  });
  pads.computeBoundingSphere();
  pads.frustumCulled = true;
  const actors = [skin, throat, eyesMesh, wave];
  function ring(o, r) {
    if (r < 1.05 || r > 1.89) return;
    dummy.position.set(o.padX, water + 0.025, o.padZ);
    dummy.scale.setScalar(r);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    wave.setMatrixAt(wave.count++, dummy.matrix);
  }
  let last = 0;
  return (p, time) => {
    const dt = clamp(time - last, 0, 0.05);
    last = time;
    for (const mesh of actors) mesh.count = 0;
    for (let i = 0; i < homes.length; i++) {
      const o = homes[i],
        state = frogs[i];
      const dx = p.x - o.x,
        dz = p.z - o.z,
        d2 = dx * dx + dz * dz;
      if (d2 > 25 * 25) {
        state.away = false;
        state.start = -99;
        continue;
      }
      if (
        time - state.start > hopTime + 0.55 &&
        (state.away ? d2 > 9 * 9 : d2 < 4.2 * 4.2)
      ) {
        state.start = time;
        state.away = !state.away;
      }
      const age = time - state.start,
        t = clamp((age - 0.14) / (hopTime - 0.14), 0, 1);
      const jump = 4 * t * (1 - t),
        phase = time * 3.6 + i * 2.7;
      const u = state.away ? t : 1 - t;
      const x = lerp(o.x, o.padX, u),
        z = lerp(o.z, o.padZ, u);
      const look =
        age < hopTime
          ? o.yaw + (state.away ? 0 : PI)
          : d2 < 10 * 10
            ? atan2(p.x - x, p.z - z)
            : o.yaw + PI + 0.3 * sin(phase * 0.4);
      const diff = look - state.heading;
      state.heading += atan2(sin(diff), cos(diff)) * (1 - Math.exp(-dt * 12));
      const squash =
        0.31 *
        (age < 0.14
          ? sin((PI * age) / 0.14)
          : sin(PI * clamp((age - hopTime) / 0.18, 0, 1)));
      const sy = 1 - squash + 0.04 * sin(phase) - jump * 0.13;
      const y = lerp(0.018, water + 0.059, u) + jump * 1.27;
      dummy.position.set(x, y, z);
      dummy.rotation.set(-0.47 * sin(2 * PI * t), state.heading, 0, "YXZ");
      dummy.scale.set(1 + 0.23 * squash, sy, 1 + jump * 0.28);
      dummy.updateMatrix();
      const slot = skin.count++;
      skin.setColorAt(slot, i % 2 ? blue : lime);
      skin.setMatrixAt(slot, dummy.matrix);
      dummy.scale.y += 0.045 * sin(phase + 1);
      dummy.updateMatrix();
      throat.setMatrixAt(throat.count++, dummy.matrix);
      const lift = 0.837 * sy;
      dummy.translateY(lift);
      dummy.scale.y =
        sy *
        (0.07 +
          0.93 *
            smoothstep(
              Math.abs(((time + i * 1.36) % 3.71) - 1.86),
              0.026,
              0.136,
            ));
      dummy.updateMatrix();
      eyesMesh.setMatrixAt(eyesMesh.count++, dummy.matrix);
      if (state.away) {
        const radius = 1.07 + (age - hopTime) * 1.19;
        ring(o, radius);
        ring(o, radius - 0.37);
      }
    }
    for (const mesh of actors) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true;
    }
    if (skin.visible) skin.instanceColor.needsUpdate = true;
  };
}
