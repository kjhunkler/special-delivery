import * as T from "three";
import { bake, box } from "../model.js";
import { ground } from "../terrain.js";
import { makeHerd } from "./herd.js";
import { animalModel, heartGeometry, poseAnimal } from "./animal-models.js";

const { smoothstep } = T.MathUtils;
const hearts = 6,
  heartTime = 1.7;

export function makeAnimals(scene, camera, player, motion, cart, onVoice) {
  const herd = makeHerd();
  // Instancing needs its own copy of the shared vertex-colored paint.
  const swatch = new T.Group();
  box(swatch, 0xffffff);
  const paint = bake(swatch).material.clone();

  // One batch per moving part and kind. Only animals in view are filled in.
  const flocks = new Map();
  for (const a of herd.animals) {
    if (!flocks.has(a.kind)) flocks.set(a.kind, []);
    flocks.get(a.kind).push(a);
  }
  const batches = [...flocks].map(([kind, animals]) => {
    const model = animalModel(kind);
    const parts = {};
    for (const [name, geometry, each] of [
      ["body", model.body, 1],
      ["head", model.head, 1],
      ["lids", model.lids, 1],
      ["leg", model.leg, model.wing ? 2 : 4],
      ["tail", model.tailPart, 1],
      ["wing", model.wingPart, 2],
    ]) {
      if (!geometry) continue;
      const mesh = new T.InstancedMesh(geometry, paint, animals.length * each);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.name = kind + " " + name;
      mesh.count = 0;
      mesh.visible = mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      // Taps are tested against the whole animal instead.
      mesh.raycast = () => {};
      mesh.setColorAt(0, new T.Color());
      mesh.instanceColor.setUsage(T.DynamicDrawUsage);
      scene.add(mesh);
      parts[name] = mesh;
    }
    const tints = animals.map(
      (a) =>
        new T.Color(
          (a.baby && model.young) || model.tints[a.index % model.tints.length],
        ),
    );
    return { animals, model, parts, meshes: Object.values(parts), tints };
  });

  const love = new T.InstancedMesh(
    heartGeometry(),
    new T.MeshStandardMaterial({
      color: 0xff4964,
      emissive: 0xc81f45,
      emissiveIntensity: 0.5,
      roughness: 0.6,
    }),
    hearts,
  );
  love.name = "Hearts";
  love.visible = love.frustumCulled = false;
  love.raycast = () => {};
  love.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(love);
  let floating = [];

  const frustum = new T.Frustum(),
    projection = new T.Matrix4(),
    bounds = new T.Sphere(),
    spin = new T.Quaternion(),
    up = new T.Vector3(0, 1, 0),
    point = new T.Vector3(),
    size = new T.Vector3(),
    matrix = new T.Matrix4();
  let quiet = 4,
    seed = 417;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const away = (a) => Math.hypot(a.x - player.x, a.z - player.z);
  function speak(a) {
    a.talk = 0.8;
    onVoice?.(a.kind, away(a));
  }

  function tap(picker) {
    const bottom = new T.Vector3(),
      top = new T.Vector3(),
      hit = new T.Vector3();
    let nearest = Infinity,
      selected;
    for (const { animals, model } of batches)
      for (const a of animals) {
        if (!a.visible || away(a) > 16) continue;
        bottom.set(a.x, ground(a.x, a.z) + a.y + 0.15, a.z);
        top.copy(bottom).y += Math.max(0.1, model.top * a.scale - 0.4);
        const reach = Math.max(0.55, a.radius * 0.95);
        if (picker.ray.distanceSqToSegment(bottom, top, hit) > reach ** 2)
          continue;
        const distance = hit.distanceTo(picker.ray.origin);
        if (distance < nearest) {
          nearest = distance;
          selected = a;
        }
      }
    if (!selected) return false;
    const blockers = [];
    scene.traverseVisible((o) => {
      if (o.isMesh && !o.isSkinnedMesh && o.name !== "Face") blockers.push(o);
    });
    const front = picker.intersectObjects(blockers, false)[0];
    if (front && front.distance < nearest - 0.6) return false;
    herd.greet(selected);
    motion.greet(Math.atan2(selected.x - player.x, selected.z - player.z));
    speak(selected);
    quiet = Math.max(quiet, 5);
    floating = floating.filter((h) => h.a !== selected).slice(1 - hearts);
    floating.push({ a: selected, time: 0 });
    return true;
  }

  function chatter(dt) {
    quiet -= dt;
    if (quiet > 0) return;
    const near = herd.animals.filter((a) => a.act !== "nap" && away(a) < 14);
    quiet = near.length ? 7 + 6 * random() : 1;
    if (near.length) speak(near[Math.floor(random() * near.length)]);
  }

  function drawHearts(dt) {
    for (const h of floating) h.time += dt;
    floating = floating.filter((h) => h.time < heartTime);
    love.count = floating.length;
    love.visible = floating.length > 0;
    floating.forEach(({ a, time }, i) => {
      const t = time / heartTime;
      const pop = smoothstep(t, 0, 0.16) * smoothstep(1 - t, 0, 0.2);
      const scale = Math.max(0.001, pop * (0.42 + 0.05 * Math.sin(time * 14)));
      point.set(
        a.x,
        ground(a.x, a.z) +
          a.y +
          animalModel(a.kind).top * a.scale +
          0.4 +
          0.55 * t,
        a.z,
      );
      const yaw = Math.atan2(camera.position.x - a.x, camera.position.z - a.z);
      spin.setFromAxisAngle(up, yaw + 0.35 * Math.sin(time * 5));
      love.setMatrixAt(i, matrix.compose(point, spin, size.setScalar(scale)));
    });
    if (floating.length) love.instanceMatrix.needsUpdate = true;
  }

  function update(dt) {
    herd.advance(dt, player, motion.state, cart);
    if (dt > 0) chatter(dt);
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    const cx = camera.position.x - player.x,
      cz = camera.position.z - player.z;
    for (const { animals, model, parts, meshes, tints } of batches) {
      for (const mesh of meshes) mesh.count = 0;
      let nearest = Infinity;
      for (const a of animals) {
        a.talk = Math.max(0, (a.talk ?? 0) - dt);
        const x = a.x - player.x,
          z = a.z - player.z,
          d = Math.hypot(x, z);
        const floor = ground(a.x, a.z);
        const t = (x * cx + z * cz) / (cx * cx + cz * cz || 1);
        // Don't let a horse fill the lens or cover the courier.
        const behind =
          model.top * a.scale > 1.1 &&
          t > 0 &&
          t < 1.15 &&
          Math.hypot(x - t * cx, z - t * cz) < 0.35 + a.radius * 0.6;
        bounds.center.set(a.x, floor + a.y + (model.top * a.scale) / 2, a.z);
        bounds.radius = Math.max(model.top * a.scale, a.spec.reach) * 0.95;
        a.visible =
          !behind && d < 60 && (d < 7 || frustum.intersectsSphere(bounds));
        if (!a.visible) continue;
        nearest = Math.min(nearest, d);
        const tint = tints[a.index];
        poseAnimal(a, floor, (part, m) => {
          const mesh = parts[part];
          mesh.setMatrixAt(mesh.count, m);
          mesh.setColorAt(mesh.count++, tint);
        });
      }
      for (const mesh of meshes) {
        mesh.visible = mesh.count > 0;
        if (!mesh.visible) continue;
        mesh.castShadow = nearest < 19 && mesh !== parts.lids;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
    }
    drawHearts(dt);
  }
  return { update, tap, animals: herd.animals };
}
