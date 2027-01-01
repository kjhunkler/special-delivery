import { MathUtils } from "three";
import { ground } from "./terrain.js";
import { clearVillage } from "./village/layout.js";

export const drawLength = 1.85;
export const track = 0.76;
export const radius = 0.445;
export const gripZ = drawLength - 0.15;
export const gripHeight = 0.73;
// The length of the shafts stays fixed. As one end rises, their horizontal
// reach shortens. Refine the ground sample at the new contact point.
function reach(x, z, yaw) {
  const h = ground(x, z) + radius;
  let span = drawLength;
  for (let i = 0; i < 2; i++) {
    const rise =
      ground(x + span * Math.sin(yaw), z + span * Math.cos(yaw)) +
      gripHeight -
      h;
    span = 0.15 + Math.sqrt(gripZ ** 2 - rise ** 2);
  }
  return span;
}
const { clamp, damp, smoothstep } = MathUtils;
const angleBetween = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

function clear(x, z, r) {
  const point = { x, z, y: 0 };
  clearVillage(point, r);
  return point.x === x && point.z === z;
}

// Check the axle, shafts and courier together. Turning on the spot remains
// possible when forward movement is blocked.
export function fits(x, z, yaw) {
  const dx = drawLength * Math.sin(yaw),
    dz = drawLength * Math.cos(yaw);
  return (
    clear(x, z, 1.04) &&
    clear(x + dx * 0.53, z + dz * 0.53, 0.75) &&
    clear(x + dx, z + dz, 0.61)
  );
}

export function makeCart() {
  const cart = {
    x: 1.94,
    z: -2.78,
    yaw: -1.97,
    held: false,
    lift: 0,
    effort: 0,
    reversing: false,
    wheels: [0, 0],
    near(p) {
      return Math.hypot(p.x - cart.x, p.z - cart.z) < 2.48;
    },
    restore(saved) {
      if (
        !saved ||
        ![saved.x, saved.z, saved.yaw].every(Number.isFinite) ||
        !fits(saved.x, saved.z, saved.yaw)
      )
        return;
      cart.x = saved.x;
      cart.z = saved.z;
      cart.yaw = saved.yaw;
    },
    avoid(p) {
      if (p.y > 1 || cart.held) return;
      const dx = p.x - cart.x,
        dz = p.z - cart.z,
        d = Math.hypot(dx, dz);
      if (d >= 1.03) return;
      p.x = cart.x + 1.03 * (d ? dx / d : Math.sin(cart.yaw));
      p.z = cart.z + 1.03 * (d ? dz / d : Math.cos(cart.yaw));
    },
    pickup(p, facing) {
      if (cart.held || !cart.near(p)) return;
      const toward = Math.atan2(p.x - cart.x, p.z - cart.z);
      // Present the handles to a child approaching from either side.
      // Fall back to the parked heading beside a building.
      targetYaw = cart.yaw;
      if (
        Math.abs(angleBetween(toward, cart.yaw)) > 0.64 &&
        fits(cart.x, cart.z, toward)
      )
        targetYaw = toward;
      start = { x: p.x, z: p.z, yaw: cart.yaw, facing };
      elapsed = 0;
      velocity = 0;
      angular = 0;
      cart.held = true;
    },
    drop() {
      cart.held = false;
      cart.reversing = false;
      cart.effort = 0;
      velocity = angular = 0;
    },
    // Set the cart down somewhere else, still in hand if it was.
    place(x, z, yaw) {
      cart.x = x;
      cart.z = z;
      cart.yaw = targetYaw = yaw;
      velocity = angular = 0;
    },
    advance(p, dt, x, z, pace = 1) {
      if (!cart.held) {
        cart.lift = Math.max(0, cart.lift - 5 * dt);
        return;
      }
      if (elapsed < 0.32) {
        elapsed = Math.min(0.32, elapsed + dt);
        const t = smoothstep(elapsed, 0, 0.32);
        cart.lift = smoothstep(elapsed, 0.07, 0.32);
        cart.yaw = start.yaw + angleBetween(targetYaw, start.yaw) * t;
        const span = reach(cart.x, cart.z, targetYaw);
        p.x = MathUtils.lerp(start.x, cart.x + span * Math.sin(targetYaw), t);
        p.z = MathUtils.lerp(start.z, cart.z + span * Math.cos(targetYaw), t);
        return start.facing + angleBetween(targetYaw, start.facing) * t;
      }

      const input = Math.hypot(x, z);
      const forward = x * Math.sin(cart.yaw) + z * Math.cos(cart.yaw);
      // Pull in the direction of travel, or back up to push the cart.
      // Hysteresis prevents abrupt flips near the reversing threshold.
      if (input > 0.07)
        cart.reversing = forward < -(cart.reversing ? 0.62 : 0.88) * input;
      const sign = cart.reversing ? -1 : 1;
      const turn =
        input > 0.07
          ? angleBetween(Math.atan2(x * sign, z * sign), cart.yaw)
          : 0;
      const grade = (ground(p.x, p.z) - ground(cart.x, cart.z)) / drawLength;
      const power = (cart.reversing ? 2.55 : 3.72) * pace;
      const target =
        input > 0.07
          ? sign *
            power *
            input *
            Math.max(0, Math.cos(turn)) *
            clamp(1 - grade * sign * 0.95, 0.6, 1.19)
          : 0;
      velocity = damp(velocity, target, input > 0.07 ? 5.9 : 8.7, dt);
      angular = damp(angular, clamp(turn * 4, -2, 2) * input, 10, dt);
      if (Math.abs(velocity) < 0.01) velocity = 0;
      if (Math.abs(angular) < 0.005) angular = 0;
      const distance = velocity * dt,
        steer = angular * dt;
      function moveAxle(travel, delta) {
        const mid = cart.yaw + delta * 0.5;
        const ax = cart.x + travel * Math.sin(mid),
          az = cart.z + travel * Math.cos(mid);
        if (!fits(ax, az, cart.yaw + delta)) return false;
        const rise = ground(ax, az) - ground(cart.x, cart.z);
        cart.x = ax;
        cart.z = az;
        cart.yaw += delta;
        const arc = Math.sign(travel) * Math.hypot(travel, rise);
        cart.wheels[0] += (arc + track * delta) / radius;
        cart.wheels[1] += (arc - track * delta) / radius;
        return true;
      }
      if (!moveAxle(distance, steer)) {
        if (steer && moveAxle(0, steer)) velocity = 0;
        else {
          if (!moveAxle(distance, 0)) velocity = 0;
          angular = 0;
        }
      }
      const span = reach(cart.x, cart.z, cart.yaw);
      p.x = cart.x + span * Math.sin(cart.yaw);
      p.z = cart.z + span * Math.cos(cart.yaw);
      cart.effort = damp(
        cart.effort,
        clamp(grade * sign * 2.5, -1, 1) * input,
        7,
        dt,
      );
      return cart.yaw;
    },
  };
  let elapsed = 0,
    velocity = 0,
    angular = 0,
    start,
    targetYaw;
  return cart;
}
