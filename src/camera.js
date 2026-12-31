import { MathUtils } from "three";
import { ground } from "./terrain.js";

export const views = {
  outdoor: {
    distance: 7.85,
    portrait: 8.55,
    height: 1.56,
    focus: 2.34,
    pitch: 0.247,
  },
  // Higher and closer, to see over the tunnel walls.
  deep: {
    distance: 7.5,
    portrait: 8.4,
    height: 1.6,
    focus: 2.1,
    pitch: 0.38,
  },
  indoor: {
    distance: 5.05,
    portrait: 5.5,
    height: 1.43,
    focus: 1.87,
    pitch: 0.15,
  },
};

export function followCamera(camera, view = views.outdoor, heading = 0) {
  let pitch = view.pitch,
    yaw = heading,
    targetYaw = heading,
    targetPitch = pitch;
  let x,
    z,
    rise = 0,
    ferryView = 0,
    glideView = 0,
    distance = view.distance;
  // In a fight: how far drawn back, the lean toward the foe, how long the
  // player's own dragging has priority, and the shake of a heavy blow.
  let engaged = 0,
    leanX = 0,
    leanZ = 0,
    manual = 0,
    shake = 0,
    time = 0;
  return {
    orbit(dx, dy) {
      manual = 1.4;
      targetYaw -= dx * 0.008;
      targetPitch = MathUtils.clamp(targetPitch + dy * 0.005, 0.07, 0.96);
    },
    jolt(amount) {
      shake = Math.max(shake, amount);
    },
    // Bring the foe into view beyond the courier. Leave a wide dead zone,
    // since the walking stick turns with the camera.
    assist(p, foe, dt) {
      manual = Math.max(0, manual - dt);
      engaged = MathUtils.damp(engaged, foe ? 1 : 0, foe ? 3.4 : 1.6, dt);
      const dx = foe ? foe.x - p.x : 0,
        dz = foe ? foe.z - p.z : 0;
      const d = Math.hypot(dx, dz);
      const lean = d ? Math.min(1.5, d * 0.3) / d : 0;
      leanX = MathUtils.damp(leanX, dx * lean, 3.6, dt);
      leanZ = MathUtils.damp(leanZ, dz * lean, 3.6, dt);
      if (!foe || manual || d < 1.1) return;
      const delta = Math.atan2(-dx, -dz) - targetYaw;
      const off = Math.atan2(Math.sin(delta), Math.cos(delta));
      const excess = Math.max(0, Math.abs(off) - 0.42);
      targetYaw += Math.sign(off) * excess * (1 - Math.exp(-2.3 * dt));
    },
    get yaw() {
      return yaw;
    },
    face(p, goal) {
      const delta = Math.atan2(p.x - goal.x, p.z - goal.z) - yaw;
      targetYaw = yaw + Math.atan2(Math.sin(delta), Math.cos(delta));
      targetPitch = view.pitch;
    },
    update(p, dt, elevation = 0, pull = 0, ferry = 0, glide) {
      const follow = (a, b, rate) => MathUtils.damp(a, b, rate, dt);
      // Snap on restore, never pan from the centre to a distant checkpoint.
      if (x === undefined || Math.hypot(x - p.x, z - p.z) > 2) {
        x = p.x;
        z = p.z;
        rise = elevation;
        distance = camera.aspect < 1 ? view.portrait : view.distance;
      }
      x = follow(x, p.x, 17);
      z = follow(z, p.z, 17);
      rise = follow(rise, elevation + p.y * 0.36, 8);
      ferryView = follow(ferryView, ferry, 5);
      glideView = follow(glideView, glide ? 1 : 0, 6);
      if (glide && !manual) {
        const diff = glide.heading + Math.PI - targetYaw;
        targetYaw +=
          Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 8));
      }
      pitch = follow(
        pitch,
        targetPitch +
          0.3 * glideView +
          0.5 * ferryView +
          0.093 * pull +
          0.085 * engaged,
        13,
      );
      yaw = follow(yaw, targetYaw, 23);
      distance = follow(
        distance,
        20 * ferryView +
          (camera.aspect < 1 ? 10 : 5.3) * glideView +
          (camera.aspect < 1 ? view.portrait : view.distance) +
          0.83 * pull +
          1.35 * engaged,
        9,
      );
      const d = distance * Math.cos(pitch);
      time += dt;
      shake = Math.max(0, shake - dt * 1.7);
      const jolt = shake * shake * 0.5;
      const cx = x + leanX + jolt * Math.sin(time * 71),
        cy = jolt * Math.sin(time * 83 + 1),
        cz = z + leanZ + jolt * Math.sin(time * 67 + 2);
      camera.position.set(
        cx + d * Math.sin(yaw),
        view.height + distance * Math.sin(pitch) + rise + cy,
        cz + d * Math.cos(yaw),
      );
      // Skim over a slope behind the courier instead of dipping into it.
      const { position } = camera;
      position.y = Math.max(position.y, ground(position.x, position.z) + 0.7);
      camera.lookAt(
        cx,
        view.focus + 4 * ferryView + rise - 0.37 * pull + cy,
        cz,
      );
    },
  };
}
