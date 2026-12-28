import { doors, streetStep } from "../village/doors.js";
import * as T from "three";
import { visibleGroup, piece, bake } from "../model.js";
import { ground } from "../terrain.js";
import { clearVillage } from "../village/layout.js";
import { items } from "./collection.js";
import { makeProp } from "./props.js";

const reach = 2.55;
const shard = new T.OctahedronGeometry();
const light = new T.MeshBasicMaterial({ vertexColors: true, fog: false });
function twinkle() {
  const o = new T.Group();
  for (const [x, y, size] of [
    [0, 0, 1],
    [-0.34, 0.12, 0.4],
    [0.3, -0.15, 0.32],
  ]) {
    for (const [tint, s, z] of [
      [0xa85221, 1.18, 0],
      [0xffc326, 1, 0.024],
      [0xfffcdc, 0.63, 0.048],
    ]) {
      const k = size * s;
      piece(o, shard, tint, x, y, z, 0.099 * k, 0.308 * k, 0.016);
      piece(o, shard, tint, x, y, z, 0.224 * k, 0.104 * k, 0.016);
    }
  }
  const star = bake(o, { cast: false, receive: false });
  star.material = light;
  return star;
}
const glint = twinkle();
function makeBurst() {
  const spark = new T.Group();
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4,
      r = 0.66 + (0.58 * (i % 4)) / 3;
    piece(
      spark,
      shard,
      [0xffe257, 0xfffff3, 0x63ffde][i % 3],
      r * Math.sin(a),
      0.87 * Math.cos(i * 11),
      r * Math.cos(a),
      0.045,
      0.118,
      0.045,
    ).rotation.z = i * 1.35;
  }
  bake(spark, { cast: false, receive: false }).material = light;
  return spark;
}

// Both wings pivot at the body. Six butterflies share a single draw.
function butterflies() {
  const wing = new T.Group();
  piece(wing, shard, 0x43245e, 0.084, 0, 0.045, 0.115, 0.026, 0.117);
  piece(wing, shard, 0xffac2d, 0.083, 0.009, 0.042, 0.091, 0.03, 0.088);
  piece(wing, shard, 0xf8545d, 0.065, 0, -0.069, 0.08, 0.021, 0.084);
  piece(wing, shard, 0x46213d, 0, 0, 0, 0.023, 0.025, 0.12);
  const wings = new T.InstancedMesh(bake(wing).geometry, light, 12);
  wings.frustumCulled = false;
  const joint = new T.Object3D();
  function fly(t) {
    wings.visible = t < 5;
    if (!wings.visible) return;
    for (let i = 0; i < 6; i++) {
      const age = Math.max(0, t - i * 0.073);
      const a = age * (1.9 + i * 0.12) + 2.4 * i,
        r = Math.min(1, age * 1.85) * (0.9 + 0.39 * Math.sin(3 * age + i));
      joint.position.set(
        r * Math.sin(a),
        1.1 + 0.55 * age + 0.24 * Math.sin(a * 2),
        r * Math.cos(a),
      );
      joint.scale.setScalar(Math.min(1, age * 4, 5 - t));
      for (let j = 0; j < 2; j++) {
        joint.rotation.set(
          0,
          a + Math.PI / 2 + j * Math.PI,
          0.23 + 0.91 * Math.sin(age * 29 + i),
          "YXZ",
        );
        joint.updateMatrix();
        wings.setMatrixAt(i * 2 + j, joint.matrix);
      }
    }
    wings.instanceMatrix.needsUpdate = true;
  }
  return { wings, fly };
}

// Test against the same wall and furniture colliders as movement. In the
// castle two nearby objects can actually be in different rooms.
function reachable(p, item, clear) {
  const q = {};
  for (let i = 1; i < 6; i++) {
    const x = p.x + ((item.x - p.x) * i) / 6,
      z = p.z + ((item.z - p.z) * i) / 6;
    q.x = x;
    q.z = z;
    clear(q, 0.1);
    if (Math.abs(x - q.x) > 0.02 || Math.abs(z - q.z) > 0.02) return false;
  }
  return true;
}
export function makeDiscoveries(scene, album) {
  const entrances = [
    { x: 30.05, z: 69.1, id: "peaks-6" },
    ...doors.map((door) => ({
      ...streetStep(door),
      id: items.find((i) => i.room === door.id).id,
    })),
  ].map((spot) => {
    const star = glint.clone();
    return { ...spot, star };
  });
  const entries = items.map((item) => ({ item, at: -Infinity }));
  const burst = makeBurst();
  const swarm = butterflies();
  let time = 0,
    active,
    bloomAt = -Infinity,
    burstAt = -Infinity;
  function create(parent, item) {
    const holder = visibleGroup(parent);
    holder.position.set(item.x, item.room ? 0 : ground(item.x, item.z), item.z);
    const prop = makeProp(holder, item.kind, item.color);
    prop.root.rotation.y = item.yaw;
    const star = glint.clone();
    holder.add(star);
    return { holder, prop, star };
  }
  function update(dt, p, camera, visit, inside) {
    time += dt;
    active = undefined;
    for (const { x, z, id, star } of entrances) {
      star.visible =
        !inside &&
        Math.hypot(p.x - x, p.z - z) < (id === "peaks-6" ? 6 : 13) &&
        !album.has({ id });
      if (star.visible) {
        if (!star.parent) scene.add(star);
        star.position.set(
          x,
          ground(x, z) + 1.65 + 0.15 * Math.sin(time * 3),
          z,
        );
        star.quaternion.copy(camera.quaternion);
      }
    }
    let best = reach * reach;
    const room = inside ? (visit?.door.id ?? "post") : undefined;
    for (const entry of entries) {
      const { item } = entry;
      const x = item.x - p.x,
        z = item.z - p.z;
      const d = x * x + z * z;
      if (
        room !== item.room ||
        d > 26 * 26 ||
        (!item.room &&
          !item.landmark &&
          item.id !== "town-0" &&
          album.has(item) &&
          time - entry.at > 2)
      ) {
        if (entry.holder) entry.holder.visible = false;
        continue;
      }
      if (!entry.holder)
        Object.assign(entry, create(visit?.scene ?? scene, item));
      const { holder, prop, star } = entry;
      holder.visible = true;
      const near =
        d <= best && reachable(p, item, visit?.clear ?? clearVillage);
      if (near) {
        active = entry;
        best = d;
      }
      const found = album.has(item);
      const age = time - entry.at;
      prop.update(time, age, found, near);
      // Uncover small souvenirs on approach instead of lining the road
      // and cave paths with the same props found in town.
      if (item.landmark) prop.root.visible = false;
      else if (!item.room && item.id !== "town-0") {
        prop.root.visible = d < 49 && (!found || age < 2);
        prop.root.scale.setScalar(1 - T.MathUtils.smoothstep(d, 25, 49));
      }
      star.visible = !found && !!(item.room || item.landmark || d < 100);
      if (!found) {
        const wave = Math.sin(time * 3.5 + item.x);
        star.quaternion.copy(camera.quaternion);
        star.position.y = 1.72 + 0.11 * wave;
        star.scale.setScalar(
          (near ? 1.2 : 1) *
            (0.93 + 0.13 * wave) *
            Math.min(1, (676 - d) / 180),
        );
      }
    }
    swarm.fly(time - bloomAt);
    const k = (time - burstAt) / 1.3;
    burst.visible = k < 1;
    if (burst.visible) {
      burst.scale.setScalar(
        (0.3 + 1.1 * Math.sin(k * Math.PI * 0.72)) * Math.min(1, 4 - 4 * k),
      );
      burst.position.y = 0.81 + 1.48 * Math.sin(k * 2.3);
      burst.rotation.y = k * 2;
    }
  }
  // Only close objects offer the hand. A tap on one farther away turns
  // the camera towards it without offering a reward or changing a quest.
  function touched(picker, p) {
    const low = new T.Vector3(),
      high = new T.Vector3(),
      hit = new T.Vector3();
    let best = Infinity,
      target;
    for (const { holder, item } of entries) {
      if (!holder?.visible || Math.hypot(p.x - item.x, p.z - item.z) > 12)
        continue;
      low.copy(holder.position);
      low.y += 0.23;
      high.copy(low);
      high.y += album.has(item) ? 0.87 : 1.55;
      if (picker.ray.distanceSqToSegment(low, high, hit) > 0.6 ** 2) continue;
      const d = hit.distanceToSquared(picker.ray.origin);
      if (d < best) {
        target = item;
        best = d;
      }
    }
    return target;
  }
  function play() {
    if (!active || time - active.at < 1.15) return;
    if (
      active.item.id === "royal-4" &&
      !album.has(active.item) &&
      items.some(
        (i) => i.area === "royal" && i.room !== "castle" && !album.has(i),
      )
    )
      return { locked: true };
    active.at = burstAt = time;
    active.holder.add(burst);
    const { item } = active;
    if (item.kind === "bloom") {
      active.holder.add(swarm.wings);
      bloomAt = time;
    }
    return { item, paid: album.find(item) };
  }
  // Keep the courier's boots out of small props. Only the closest one
  // can be touched in a step. Never alter a cart path or block a jump.
  function avoid(p, clear) {
    if (!active || active.item.landmark || p.y > 0.81) return;
    const { item } = active;
    const dx = p.x - item.x,
      dz = p.z - item.z;
    if (dx * dx + dz * dz >= 0.78 ** 2) return;
    const d = Math.hypot(dx, dz);
    p.x = item.x + 0.78 * (d ? dx / d : Math.sin(item.yaw));
    p.z = item.z + 0.78 * (d ? dz / d : Math.cos(item.yaw));
    clear(p);
  }
  return {
    avoid,
    update,
    play,
    touched,
    get near() {
      return active?.item;
    },
  };
}
