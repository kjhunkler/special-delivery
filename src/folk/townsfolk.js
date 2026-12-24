import * as T from "three";
import { ground } from "../terrain.js";
import { makeRoutines } from "./routines.js";
import { makeResident } from "./resident.js";
import { poseResident } from "./gestures.js";

const { smoothstep, clamp } = T.MathUtils;

export function makeTownsfolk(scene, camera, player, motion, cart) {
  const routines = makeRoutines();
  const people = routines.residents.map((r) => ({
    r,
    rig: makeResident(scene, r.person),
  }));
  let focus,
    blend = 0;
  const target = new T.Vector3(),
    normal = new T.Quaternion(),
    frustum = new T.Frustum(),
    projection = new T.Matrix4(),
    bounds = new T.Sphere(new T.Vector3(), 2.5);

  function cancel() {
    if (focus) focus.remaining = 0;
  }

  // Generous finger targets, including hats. Test actual foreground
  // geometry only on a potential hit, never as part of the frame loop.
  function tap(picker) {
    const bottom = new T.Vector3(),
      top = new T.Vector3(),
      hit = new T.Vector3();
    let nearest = Infinity,
      selected;
    for (const { r, rig } of people) {
      if (!rig.hero.visible || Math.hypot(r.x - player.x, r.z - player.z) > 16)
        continue;
      const height = rig.crown * r.person.scale;
      bottom.copy(rig.hero.position);
      top.copy(bottom);
      bottom.y += 0.32;
      top.y += height - 0.19;
      if (
        picker.ray.distanceSqToSegment(bottom, top, hit) >
        (0.69 * r.person.scale) ** 2
      )
        continue;
      const distance = hit.distanceTo(picker.ray.origin);
      if (distance < nearest) {
        nearest = distance;
        selected = r;
      }
    }
    if (!selected) return false;
    const blockers = [];
    scene.traverseVisible((o) => {
      if (o.isMesh && !o.isSkinnedMesh && o.name !== "Face") blockers.push(o);
    });
    const front = picker.intersectObjects(blockers, false)[0];
    if (front && front.distance < nearest - 0.45) return false;
    routines.greet(selected);
    motion.greet(Math.atan2(selected.x - player.x, selected.z - player.z));
    if (!cart.held && motion.state.speed < 0.07) {
      focus = { r: selected, remaining: selected.attention };
    }
    return true;
  }

  // A deliberate tap brings the face closer without moving the camera
  // through a building or changing the direction of the movement stick.
  function frameGreeting(dt) {
    if (!focus) return;
    const { speed, hit, roll, aiming, air } = motion.state;
    if (speed > 0.07 || hit || roll || aiming || air > 0.05 || cart.held)
      cancel();
    const { r } = focus;
    focus.remaining -= dt;
    blend = clamp(blend + (focus.remaining > 0.46 ? 2.25 : -3.2) * dt, 0, 1);
    const weight = smoothstep(blend, 0, 1);
    normal.copy(camera.quaternion);
    target.set(r.x, ground(r.x, r.z) + 1.48 * r.person.scale, r.z);
    camera.lookAt(target);
    camera.quaternion.slerp(normal, 1 - weight);
    const zoom = clamp(
      (camera.position.distanceTo(target) * 0.24) / r.person.scale,
      1,
      3.2,
    );
    camera.zoom = 1 + weight * (zoom - 1);
    camera.updateProjectionMatrix();
    if (!blend && focus.remaining <= 0.46) focus = null;
  }

  function update(dt) {
    routines.advance(dt, player, motion.state, cart, focus?.r, camera.position);
    frameGreeting(dt);
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    const dx = camera.position.x - player.x,
      dz = camera.position.z - player.z;
    for (const { r, rig } of people) {
      const x = r.x - player.x,
        z = r.z - player.z;
      const d = Math.hypot(x, z);
      const t = (x * dx + z * dz) / (dx * dx + dz * dz || 1);
      const behind =
        t > 0 && t < 1 && Math.hypot(x - t * dx, z - t * dz) < 0.82;
      const { hero, body, face } = rig;
      hero.position.set(r.x, ground(r.x, r.z), r.z);
      // Keep offscreen routines running but skip the pose and face upload
      // unless the resident can be seen or casts a nearby shadow.
      bounds.center.copy(hero.position).y += 1.6;
      hero.visible = !behind && (d < 19 || frustum.intersectsSphere(bounds));
      if (!hero.visible) continue;
      hero.rotation.y = r.yaw;
      body.castShadow = face.surface.castShadow = d < 19;
      poseResident(rig, r);
      rig.sign(r, d);
    }
  }
  function resetFocus() {
    focus = null;
    blend = 0;
    camera.zoom = 1;
    camera.updateProjectionMatrix();
  }
  return {
    tap,
    update,
    cancel,
    resetFocus,
    farmer: routines.farmer,
    celebrate: () => routines.celebrate(player, camera.position),
  };
}
