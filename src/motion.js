import { MathUtils } from "three";
import { ground, constrainWalls } from "./terrain.js";
import { clearVillage } from "./village/layout.js";

export function direction(x, y, yaw) {
  const m = Math.max(1, Math.hypot(x, y));
  return [
    (x * Math.cos(yaw) + y * Math.sin(yaw)) / m,
    (y * Math.cos(yaw) - x * Math.sin(yaw)) / m,
  ];
}
export function move(p, x, z) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x, z) / 0.45));
  for (let i = 0; i < steps; i++) {
    p.x += x / steps;
    p.z += z / steps;
    constrainWalls(p);
  }
}

// Radians of the leg cycle per unit travelled at full speed.
export const strideRate = 2.94;
const runSpeed = 4.6,
  jumpSpeed = 6.6,
  greetingDuration = 2.35,
  rollTime = 0.48,
  hitTime = 0.36;
export function makeMotion(p, cart, clear = clearVillage) {
  const state = {
    time: 0,
    phase: 0,
    speed: 0,
    air: 0,
    rise: 0,
    hair: 0,
    pull: 0,
    effort: 0,
    reverse: false,
    incline: 0,
    bank: 0,
    landing: 0,
    roll: 0,
    hit: 0,
    combo: 0,
    turn: 0,
    facing: Math.PI,
    aiming: false,
    wave: 0,
    waveTurn: 0,
  };
  let greetingEnd = 0;
  let vx = 0,
    vz = 0,
    vy = 0,
    hairVelocity = 0,
    roll = 0,
    hit = 0,
    chain = 0,
    buffered = false;
  let desired = state.facing;
  function attack() {
    state.combo = chain > 0 ? (state.combo + 1) % 3 : 0;
    hit = hitTime;
    chain = 0.73;
    buffered = false;
  }
  return {
    state,
    stop(facing) {
      vx = vz = vy = roll = hit = chain = greetingEnd = 0;
      state.speed =
        state.wave =
        state.roll =
        state.hit =
        state.air =
        state.rise =
          0;
      desired = state.facing = facing;
      buffered = state.aiming = false;
    },
    get primary() {
      if (cart?.held) return "drop";
      if (cart && !roll && !hit && !vy && !p.y && !state.aiming && cart.near(p))
        return "pickup";
      return "attack";
    },
    greet(yaw) {
      if (
        cart?.held ||
        roll ||
        hit ||
        vy ||
        p.y ||
        state.aiming ||
        state.wave ||
        state.speed > 0.07
      )
        return;
      const angle = yaw - state.facing;
      state.waveTurn = Math.atan2(Math.sin(angle), Math.cos(angle));
      greetingEnd = state.time + greetingDuration;
    },
    aim(angle) {
      state.aiming = angle !== null && roll <= 0 && !cart?.held;
      if (state.aiming) state.facing = desired = angle;
    },
    action(name) {
      if (roll > 0) return;
      if (cart?.held) {
        if (name === "drop") cart.drop();
        return;
      }
      if (name === "pickup" && cart && !vy && !p.y && !hit && cart.near(p)) {
        cart.pickup(p, state.facing);
        vx = vz = 0;
        greetingEnd = chain = 0;
        state.aiming = buffered = false;
        return;
      }
      if (name === "jump" && p.y === 0) {
        vy = jumpSpeed;
        state.landing = 0;
        hairVelocity = -28;
      }
      if (name === "roll" && p.y === 0) {
        roll = rollTime;
        state.facing = desired;
        hit = chain = 0;
        state.aiming = buffered = false;
      }
      if (name === "attack") {
        if (hit <= 0) attack();
        else if (hit < 0.23) buffered = true;
      }
    },
    advance(dt, inputX, inputY, yaw) {
      if (dt <= 0) return;
      const [x, z] = direction(inputX, inputY, yaw);
      const moving = Math.hypot(x, z) > 0.07;
      state.time += dt;
      if (moving || state.aiming || roll || hit || vy) greetingEnd = 0;
      const remaining = greetingEnd - state.time;
      state.wave = MathUtils.smoothstep(
        Math.min(remaining, greetingDuration - remaining),
        0,
        0.32,
      );
      state.landing = Math.max(0, state.landing - 5 * dt);
      const pulling = cart?.held;
      if (moving && !roll && !hit && !state.aiming && !pulling)
        desired = Math.atan2(x, z);
      const diff = desired - state.facing;
      const angle = Math.atan2(Math.sin(diff), Math.cos(diff));
      state.facing += angle * (1 - Math.exp(-19 * dt));
      state.turn = MathUtils.damp(
        state.turn,
        MathUtils.clamp(angle * 1.7, -1, 1),
        13,
        dt,
      );
      const rate = moving ? 16 : 26;
      vx = MathUtils.damp(vx, moving && !pulling ? x * runSpeed : 0, rate, dt);
      vz = MathUtils.damp(vz, moving && !pulling ? z * runSpeed : 0, rate, dt);
      const oldX = p.x,
        oldZ = p.z,
        rolling = roll > 0;
      if (pulling) {
        desired = state.facing = cart.advance(p, dt, x, z);
      } else if (rolling) {
        // Integrate the easing curve over this frame to make travel independent of FPS.
        const a = roll / rollTime;
        roll = Math.max(0, roll - dt);
        const b = roll / rollTime;
        const distance = 4.15 * (a * a * (3 - 2 * a) - b * b * (3 - 2 * b));
        // Keep each sample shorter than the collision radius, even at 20 fps.
        const steps = Math.ceil(distance / 0.25);
        for (let i = 0; i < steps; i++) {
          move(
            p,
            (distance * Math.sin(state.facing)) / steps,
            (distance * Math.cos(state.facing)) / steps,
          );
          clear(p);
        }
      } else move(p, vx * dt, vz * dt);
      state.roll = roll > 0 ? 1 - roll / rollTime : 0;
      const airborne = p.y > 0;
      p.y = Math.max(0, p.y + vy * dt - 9 * dt * dt);
      vy = p.y === 0 ? 0 : vy - 18 * dt;
      state.rise = vy / jumpSpeed;
      if (airborne && p.y === 0) {
        state.landing = 1;
        hairVelocity = -43;
      }
      state.air = MathUtils.damp(state.air, p.y > 0 ? 1 : 0, 20, dt);
      if (cart) {
        if (!pulling) {
          cart.advance(p, dt, x, z);
          cart.avoid(p);
        }
        state.pull = cart.lift;
        state.effort = cart.effort;
        state.reverse = cart.reversing;
      }
      clear(p);
      const gx = (ground(p.x + 0.1, p.z) - ground(p.x - 0.1, p.z)) * 5;
      const gz = (ground(p.x, p.z + 0.1) - ground(p.x, p.z - 0.1)) * 5;
      state.incline = gx * Math.sin(state.facing) + gz * Math.cos(state.facing);
      state.bank = gx * Math.cos(state.facing) - gz * Math.sin(state.facing);
      // Keep the underlying stride ready for the exit. A dodge's extra
      // distance should never trigger a footstep on its last frame.
      const travel = rolling
        ? Math.hypot(vx, vz) * dt
        : Math.hypot(p.x - oldX, p.z - oldZ);
      const speed = Math.min(1, travel / (runSpeed * dt));
      state.speed = MathUtils.damp(state.speed, speed, 20, dt);
      if (!rolling && p.y === 0)
        state.phase +=
          ((state.reverse ? -1 : 1) *
            travel *
            strideRate *
            (1 + 0.18 * state.pull)) /
          Math.sqrt(Math.max(0.15, speed));

      // Spring the tips just behind the stride. Short integration steps keep
      // the same restrained response on lower frame rates and on landing.
      const target = rolling
        ? 0
        : p.y > 0
          ? 0.26 - 0.32 * state.rise
          : -0.56 * state.speed * Math.cos(2 * state.phase);
      const steps = Math.ceil(dt * 120);
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        hairVelocity += (1000 * (target - state.hair) - 28 * hairVelocity) * h;
        state.hair += hairVelocity * h;
      }
      hit = Math.max(0, hit - dt);
      chain = Math.max(0, chain - dt);
      if (hit === 0 && buffered) attack();
      state.hit = hit > 0 ? 1 - hit / hitTime : 0;
    },
  };
}
