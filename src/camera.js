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

const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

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
  let focus = null,
    remaining = 0,
    stick,
    course = heading,
    travel = 0;
  let inputAngle = 0,
    forwardX = 0,
    forwardZ = 0;
  function override() {
    manual = 1.4;
    focus = null;
    stick = undefined;
    travel = 0;
  }
  return {
    // Movement is camera-relative. A correction must not turn a held stick
    // into a curve, so adopt the new view when the player redirects the stick.
    movementYaw(inputX, inputZ) {
      const amount = Math.hypot(inputX, inputZ);
      const angle = Math.atan2(inputX, -inputZ);
      if (
        manual ||
        amount < 0.18 ||
        stick === undefined ||
        Math.abs(wrap(angle - stick)) > 0.2
      ) {
        course = yaw;
        stick = amount < 0.18 ? undefined : angle;
        travel = 0;
      }
      inputAngle = angle;
      forwardX = stick === undefined ? 0 : Math.sin(angle - course);
      forwardZ = stick === undefined ? 0 : -Math.cos(angle - course);
      return course;
    },
    holdOrbit: override,
    orbit(dx, dy) {
      override();
      targetYaw -= dx * 0.008;
      targetPitch = MathUtils.clamp(targetPitch + dy * 0.005, 0.07, 0.96);
    },
    jolt(amount) {
      shake = Math.max(shake, amount);
    },
    // Contact is a new sword or slam hit, never the proximity-based aim
    // candidate. Keep that particular enemy until the player disengages.
    assist(p, contact, dt, state = {}, travelEnabled = false) {
      manual = Math.max(0, manual - dt);
      if (focus) remaining -= dt;
      if (contact && !manual) {
        focus = contact;
        remaining = 2.4;
      }
      let dx = 0,
        dz = 0,
        d = 0;
      if (focus) {
        dx = focus.x - p.x;
        dz = focus.z - p.z;
        d = Math.hypot(dx, dz);
        const away = forwardX * dx + forwardZ * dz < -0.18 * d;
        if (
          away ||
          state.roll ||
          state.pull ||
          remaining <= 0 ||
          d > 8 ||
          focus.health <= 0 ||
          focus.act === "gone" ||
          focus.aggro === false
        ) {
          focus = null;
          // Discard pending automatic rotation on the very first escape frame.
          targetYaw = yaw;
        }
      }
      engaged = MathUtils.damp(engaged, focus ? 1 : 0, focus ? 3.4 : 3.8, dt);
      let lookX = 0,
        lookZ = 0;
      if (focus) {
        travel = 0;
        const lean = d ? Math.min(1.5, d * 0.3) / d : 0;
        lookX = dx * lean;
        lookZ = dz * lean;
        if (d >= 1.1) {
          const off = wrap(Math.atan2(-dx, -dz) - targetYaw);
          const excess = Math.max(0, Math.abs(off) - 0.42);
          targetYaw +=
            Math.sign(off) *
            Math.min(2.5 * dt, excess * (1 - Math.exp(-2.3 * dt)));
        }
      } else if (
        travelEnabled &&
        !manual &&
        stick !== undefined &&
        state.speed > 0.45 &&
        !state.aiming &&
        !state.roll &&
        !state.hit &&
        !state.lunge &&
        !state.slam &&
        !state.scare &&
        !state.pull
      ) {
        travel += dt;
        const ease = MathUtils.smoothstep(travel, 0.32, 0.85);
        // Show a little more of the path, even running straight ahead.
        lookX = 0.95 * ease * forwardX;
        lookZ = 0.95 * ease * forwardZ;
        // A short diagonal nudge only. Never swivel around for a backstep.
        const offset = inputAngle;
        if (
          Math.abs(offset) < 1.36 &&
          Math.abs(wrap(targetYaw - course)) < 0.26
        ) {
          const correction = MathUtils.clamp(Math.abs(offset) - 0.22, 0, 0.24);
          const goal = course - Math.sign(offset) * correction;
          targetYaw = MathUtils.damp(targetYaw, goal, 1.6 * ease, dt);
        }
      } else travel = 0;
      leanX = MathUtils.damp(leanX, lookX, 3.6, dt);
      leanZ = MathUtils.damp(leanZ, lookZ, 3.6, dt);
    },
    get yaw() {
      return yaw;
    },
    face(p, goal) {
      override();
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
