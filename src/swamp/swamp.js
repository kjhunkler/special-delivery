import { fromLink, links } from "../road/map.js";
import * as T from "three";
import { bake, group, box, piece, cone } from "../model.js";
import { mount } from "../village/details.js";
import { leaf } from "../village/crops.js";
import { clearOfMouths } from "../caves/sites.js";
import { islands, paths } from "./trails.js";
import { fromBank } from "./marsh.js";
import { apothecary, boat, lantern, lotus } from "./landmarks.js";
import { willow, cypress, reeds, lilies } from "./foliage.js";
import { makeFrogs, nearFrog } from "./frogs.js";

const { PI, sin, cos, hypot, min, max } = Math;
const water = -0.26;

// Shallow mint around the landings fades to deep blue in the channels.
// Fixed vertex colours and scattered lines of light avoid a reflection pass.
function pool(parent) {
  const surface = new T.PlaneGeometry(82, 74, 38, 32)
    .rotateX(-PI / 2)
    .translate(0, water, -79);
  const colors = [],
    tint = new T.Color(),
    shoal = new T.Color(0x52c3ac),
    deep = new T.Color(0x1d5473);
  const p = surface.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    const fade = T.MathUtils.smoothstep(
      fromBank(x, z) + 0.67 * sin(i * 11),
      -0.5,
      7.5,
    );
    tint
      .copy(shoal)
      .lerp(deep, fade)
      .multiplyScalar(0.94 + 0.08 * sin(i * 3.16));
    colors.push(...tint.toArray());
  }
  surface.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const mesh = new T.Mesh(
    surface,
    new T.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 0.73,
    }),
  );
  mesh.receiveShadow = true;
  mesh.name = "Stillwater";
  parent.add(mesh);
  const shine = group(parent);
  const shard = new T.CircleGeometry(1, 4).rotateX(-PI / 2);
  for (let i = 0; i < 424; i++) {
    const x = 36 * sin(i * 7.4),
      z = -79 + 32 * cos(2.39 * i);
    if (fromBank(x, z) < 0.64) continue;
    piece(
      shine,
      shard,
      i % 3 ? 0x62d4cb : 0xb8eac7,
      x,
      water + 0.013,
      z,
      0.42 + 0.31 * cos(i),
      1,
      0.048,
    );
  }
  bake(shine, { cast: false });
  return (time) => (shine.position.x = 0.26 * sin(time * 0.52));
}

function boardwalk(parent) {
  const nail = new T.PlaneGeometry(0.088, 0.088).rotateX(-PI / 2);
  const planks = group(parent),
    lamps = [],
    posts = group(parent);
  const rim = [0x794639, 0x99543a, 0x92553e];
  // Boards run into the slightly raised moss banks at their ends.
  for (const { x1, z1, x2, z2, half } of paths) {
    const d = hypot(x2 - x1, z2 - z1),
      yaw = Math.atan2(x2 - x1, z2 - z1);
    const r = (x, z) => islands.find((o) => o.x === x && o.z === z)?.r ?? 0;
    const start = max(0, r(x1, z1) - 1.3),
      end = d - r(x2, z2) + 1.3;
    const n = Math.ceil((end - start) / 0.65),
      stride = (end - start) / n;
    mount(planks, x1, 0, z1, yaw, (w) => {
      box(
        w,
        0x503039,
        0,
        -0.19,
        (start + end) / 2,
        half * 2 - 0.19,
        0.21,
        end - start,
      );
      for (let i = 0; i < n; i++) {
        const z = start + stride * (i + 0.5);
        box(
          w,
          [0xc87946, 0xd99654, 0xdd9854, 0xcd8047][i % 4],
          0,
          -0.076,
          z,
          half * 2 + 0.105 * sin(i * 4),
          0.16,
          stride - 0.031,
        );
        for (const side of [-1, 1]) {
          piece(w, nail, rim[i % 3], side * (half - 0.32), 0.012, z);
        }
        if (
          (i === 1 || i === n - 2 || (i % 6 === 1 && n - i > 4)) &&
          !(z1 === -42 && z < 4.1)
        ) {
          for (const s of [-1, 1]) {
            const x = (half + 0.09) * s;
            if ((i === 1 && s === 1) || (i === n - 2 && s === -1)) {
              lamps.push({
                x: x1 + x * cos(yaw) + z * sin(yaw),
                z: z1 + z * cos(yaw) - x * sin(yaw),
                radius: 0.33,
                yaw,
              });
            } else {
              box(w, rim[i % 3], x, 0.17, z, 0.24, 1.06, 0.24);
              box(w, 0xffce75, x, 0.53, z, 0.28, 0.106, 0.28);
            }
          }
        }
      }
    });
  }
  bake(planks, { cast: false });
  const moss = new T.CircleGeometry(1, 20).rotateX(-PI / 2);
  for (const { x, z, r } of islands) {
    cone(posts, 0x6a5737, x, -0.22, z, r + 0.28, 0.31, 0.99, 20);
    cone(posts, 0x4a884b, x, -0.06, z, r + 0.27, 0.16, 0.956, 20);
    piece(posts, moss, 0x86ac4c, x, 0.026, z, r * 0.94, 1, r * 0.94);
    piece(posts, moss, 0xa2bb54, x, 0.032, z, r * 0.72, 1, r * 0.72);
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4,
        u = x + cos(a) * r * 0.9,
        v = z + sin(a) * r * 0.9;
      if (
        fromLink(links[0], u, v) < 2.9 ||
        fromBank(u, v) < -0.94 ||
        !clearOfMouths(u, v, 0.3)
      )
        continue;
      for (const s of [-1, 1])
        piece(
          posts,
          leaf,
          i % 2 ? 0x588d33 : 0xa9c642,
          u + s * 0.1,
          0.19,
          v,
          0.13,
          0.35,
          0.12,
        ).rotation.z = -s * 0.48;
      if (i % 3 === 1)
        piece(posts, leaf, 0xffb944, u, 0.52, v, 0.17, 0.156, 0.145);
    }
  }
  bake(posts, { cast: false });
  return lamps;
}

// Share each model in a single instanced batch. Compact only the visible
// instances into the front of the buffer and upload only when the set changes.
function scatter(parent, name, build, items, limit, cast = true) {
  const root = new T.Group();
  build(root);
  const model = bake(root);
  const mesh = new T.InstancedMesh(
    model.geometry,
    model.material,
    items.length,
  );
  mesh.name = name;
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  parent.add(mesh);
  model.geometry.computeBoundingSphere();
  for (const obj of items) {
    const { x, z, y = 0, yaw = 0, size = 1 } = obj;
    obj.matrix = new T.Matrix4()
      .makeRotationY(yaw)
      .scale(new T.Vector3(size, size, size))
      .setPosition(x, y, z);
    obj.bounds = model.geometry.boundingSphere.clone().applyMatrix4(obj.matrix);
  }
  const last = [];
  return (p, camera, frustum) => {
    let count = 0,
      changed = false;
    for (const obj of items) {
      const d2 = (obj.x - p.x) ** 2 + (obj.z - p.z) ** 2;
      if (
        d2 > limit * limit ||
        (d2 > 169 && !frustum.intersectsSphere(obj.bounds))
      )
        continue;
      if (obj.radius && d2 < 256 && obscures(obj, p, camera)) continue;
      if (last[count] !== obj) {
        mesh.setMatrixAt(count, obj.matrix);
        last[count] = obj;
        changed = true;
      }
      count++;
    }
    if (changed) mesh.instanceMatrix.needsUpdate = true;
    mesh.visible = count > 0;
    mesh.count = count;
  };
}
function obscures({ x, z, radius }, p, c) {
  const dx = c.x - p.x,
    dz = c.z - p.z;
  const t = min(
    1,
    ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1),
  );
  return (
    t > 0.01 &&
    hypot(x - p.x - t * dx, z - p.z - t * dz) < radius + 0.37 + 0.6 * t
  );
}

function gardens(parent, lamps) {
  const willows = [],
    pines = [],
    rushes = [],
    pads = [];
  const clear = (x, z) =>
    fromLink(links[0], x, z) > 5 &&
    hypot(x + 31.8, z + 76) > 6.4 &&
    hypot(x - 8, z + 103.5) > 8 &&
    hypot(x - 28.7, z + 55) > 5.3;
  for (let i = 0; i < 1100; i++) {
    const x = (((i * 0.7548777) % 1) - 0.5) * 72,
      z = -47 - ((i * 0.5698403) % 1) * 62;
    const gap = fromBank(x, z);
    if (gap < 0.47 || !clear(x, z) || nearFrog(x, z)) continue;
    if (!clearOfMouths(x, z, 0.8)) continue;
    if (gap > 3.26 && willows.every((w) => hypot(x - w.x, z - w.z) > 8.45)) {
      const size = min(0.82 + 0.27 * cos(i * 4), gap / 4.85);
      if (!clearOfMouths(x, z, 4.72 * size)) continue;
      willows.push({ x, z, yaw: i, size, radius: 4.72 * size });
    } else if (i % 4 === 0 && gap < 2.63) {
      rushes.push({ x, z, yaw: i, size: 0.86 + 0.19 * sin(i * 7) });
    } else if (i % 7 === 1 && gap > 1.5) {
      pads.push({
        x,
        z,
        y: water + 0.027 + 0.006 * sin(i),
        yaw: i,
        size: 0.78 + 0.24 * sin(i),
      });
    }
  }
  for (let i = 0; i < 70; i++) {
    const x = i < 44 ? (i % 2 ? 1 : -1) * (35 + 4 * sin(i)) : 3 * (i - 57);
    const z = i < 44 ? -48 - Math.floor(i * 0.5) * 3.05 : -111 + 3 * sin(i);
    if (!clear(x, z)) continue;
    const size = 1 + 0.45 * sin(i * 13);
    pines.push({ x, z, size, radius: 3.3 * size, yaw: i });
  }
  return [
    scatter(parent, "Trailing willows", willow, willows, 55),
    scatter(parent, "Blue cypresses", cypress, pines, 58, false),
    scatter(parent, "Cattails", reeds, rushes, 29, false),
    scatter(parent, "Lily pads", lilies, pads, 31, false),
    scatter(parent, "Pier lanterns", lantern, lamps, 45),
  ];
}

// Feathered discs, all facing the viewer. A single translucent draw
// per layer, with local movement and no extra lights or textures.
function haze(parent, lamps) {
  const dummy = new T.Object3D(),
    gold = new T.Color(0xffc253),
    mint = new T.Color(0x8cffcb);
  function layer(n, color, add) {
    const geo = new T.CircleGeometry(1, 10);
    const rgba = new Float32Array(geo.attributes.position.count * 4).fill(1);
    for (let i = 1; i < geo.attributes.position.count; i++) rgba[i * 4 + 3] = 0;
    geo.setAttribute("color", new T.BufferAttribute(rgba, 4));
    const batch = new T.InstancedMesh(
      geo,
      new T.MeshBasicMaterial({
        transparent: true,
        vertexColors: true,
        color,
        depthWrite: false,
        fog: !add,
        blending: add ? T.AdditiveBlending : T.NormalBlending,
      }),
      n,
    );
    batch.frustumCulled = false;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    parent.add(batch);
    return batch;
  }
  const mist = layer(29, 0xdcffeb, false),
    shine = layer(135 + lamps.length, 0xffffff, true);
  mist.material.opacity = 0.245;
  function put(batch, x, y, z, sx, sy, c) {
    dummy.position.set(x, y, z);
    dummy.scale.set(sx, sy, 1);
    dummy.updateMatrix();
    if (c) batch.setColorAt(batch.count, c);
    batch.setMatrixAt(batch.count++, dummy.matrix);
  }
  return (time, p, camera, flower) => {
    dummy.quaternion.copy(camera.quaternion);
    mist.count = shine.count = 0;
    for (let i = 0; i < 29; i++) {
      const x = 30 * sin(i * 2.9) + 4.7 * sin(time * 0.19 + i),
        z = -78 + 27 * cos(i * 1.72);
      const d = (x - p.x) ** 2 + (z - p.z) ** 2;
      if (d > 100 && d < 1900)
        put(
          mist,
          x,
          0.48 + 0.31 * cos(i + time * 0.27),
          z,
          8 + 0.12 * i,
          1.12 + 0.28 * sin(i * 2),
        );
    }
    for (const lamp of lamps) {
      const { x, z } = lamp;
      if (
        (x - p.x) ** 2 + (z - p.z) ** 2 < 890 &&
        !obscures(lamp, p, camera.position)
      )
        put(shine, x, 1.43, z, 0.88, 0.88, gold);
    }
    for (let i = 0; i < 130; i++) {
      const a = islands[i % islands.length],
        phase = i * 2.4;
      const x = a.x + sin(phase) * (a.r + 0.58) + 0.87 * sin(time * 0.69 + i),
        z = a.z + cos(phase) * (a.r + 0.58) + 0.72 * cos(time * 0.55 + i);
      if ((x - p.x) ** 2 + (z - p.z) ** 2 > 710) continue;
      const r = 0.105 + 0.062 * sin(time * 2.8 + i);
      put(
        shine,
        x,
        1.42 + 0.93 * cos(phase + time * 0.73),
        z,
        r,
        r,
        i % 2 ? mint : gold,
      );
    }
    if (p.z < -63 && flower.joint.visible)
      put(
        shine,
        flower.x,
        4.34 + 0.2 * sin(time * 1.3),
        flower.z,
        2.9,
        3.8,
        mint,
      );
    for (const batch of [mist, shine]) {
      batch.visible = batch.count > 0;
      batch.instanceMatrix.needsUpdate = true;
    }
    if (shine.instanceColor) shine.instanceColor.needsUpdate = true;
  };
}

export function makeSwamp(parent) {
  const land = group(parent);
  land.name = "Lantern marsh";
  const ripple = pool(land),
    lamps = boardwalk(land),
    frogs = makeFrogs(land, water),
    plants = gardens(land, lamps),
    fog = haze(land, lamps);
  function landmark(name, build, x, z, yaw, radius) {
    const joint = group(land, x, 0, z);
    joint.rotation.y = yaw;
    joint.name = name;
    build(joint);
    bake(joint);
    return { joint, x, z, radius };
  }
  const ferry = landmark("Saffron skiff", boat, 28.7, -55, -0.65, 3.2);
  const house = landmark("Apothecary", apothecary, -31.8, -75.5, PI / 2, 4.25);
  const flower = landmark("First lotus", lotus, 8, -103.5, 0, 5.42);
  const landmarks = [house, ferry, flower];
  const crystal = group(flower.joint, 0, 4.34, 0);
  piece(crystal, leaf, 0xabffed, 0, 0, 0, 0.73, 1.16, 0.73);
  for (let i = 0; i < 4; i++)
    piece(
      crystal,
      leaf,
      0xffc759,
      1.04 * sin((i * PI) / 2),
      -0.2,
      1.04 * cos((i * PI) / 2),
      0.17,
      0.44,
      0.17,
    );
  bake(crystal, { cast: false }).material = new T.MeshBasicMaterial({
    vertexColors: true,
  });
  const view = new T.Frustum(),
    vp = new T.Matrix4();
  return (p, camera, time = 0) => {
    const c = camera.position;
    view.setFromProjectionMatrix(
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    ferry.joint.position.y = 0.061 * sin(time * 1.9);
    ferry.joint.rotation.z = 0.042 * sin(time * 1.55);
    flower.joint.position.y = 0.056 * cos(time * 0.87);
    crystal.position.y = 4.34 + 0.2 * sin(time * 1.3);
    crystal.rotation.y = time * 0.69;
    for (const entry of landmarks) {
      entry.joint.visible = !obscures(entry, p, c);
    }
    ripple(time);
    frogs(p, time);
    fog(time, p, camera, flower);
    for (const update of plants) update(p, c, view);
  };
}
