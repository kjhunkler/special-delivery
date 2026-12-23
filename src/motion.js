import { MathUtils } from "three";
import { clearRails } from "./meadow.js";

export function direction(x, y, yaw) {
  const m = Math.max(1, Math.hypot(x, y));
  return [
    (x * Math.cos(yaw) + y * Math.sin(yaw)) / m,
    (y * Math.cos(yaw) - x * Math.sin(yaw)) / m,
  ];
}
export function move(p, x, z) {
  const a = p.x + x,
    b = p.z + z,
    k = Math.max(1, Math.hypot(a, b) / 18);
  p.x = a / k;
  p.z = b / k;
}

const runSpeed = 4.6,
  greetingDuration = 2.35,
  rollTime = 0.48,
  hitTime = 0.36;
export function makeMotion(p) {
  const state = {
    time: 0,
    phase: 0,
    speed: 0,
    air: 0,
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
    greet(yaw) {
      if (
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
      state.aiming = angle !== null && roll <= 0;
      if (state.aiming) state.facing = desired = angle;
    },
    action(name) {
      if (roll > 0) return;
      if (name === "jump" && p.y === 0) vy = 6.6;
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
      if (moving && !roll && !hit && !state.aiming) desired = Math.atan2(x, z);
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
      vx = MathUtils.damp(vx, moving ? x * runSpeed : 0, rate, dt);
      vz = MathUtils.damp(vz, moving ? z * runSpeed : 0, rate, dt);
      const oldX = p.x,
        oldZ = p.z;
      if (roll > 0) {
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
          clearRails(p);
        }
      } else move(p, vx * dt, vz * dt);
      state.roll = roll > 0 ? 1 - roll / rollTime : 0;
      const airborne = p.y > 0;
      p.y = Math.max(0, p.y + vy * dt - 9 * dt * dt);
      vy = p.y === 0 ? 0 : vy - 18 * dt;
      if (airborne && p.y === 0) state.landing = 1;
      state.air = MathUtils.damp(state.air, p.y > 0 ? 1 : 0, 20, dt);
      clearRails(p);
      move(p, 0, 0);
      const travel = Math.hypot(p.x - oldX, p.z - oldZ);
      const speed = roll ? 0 : Math.min(1, travel / (runSpeed * dt));
      state.speed = MathUtils.damp(state.speed, speed, 20, dt);
      if (!roll && p.y === 0)
        state.phase += (travel * 2.94) / Math.sqrt(Math.max(0.15, speed));
      hit = Math.max(0, hit - dt);
      chain = Math.max(0, chain - dt);
      if (hit === 0 && buffered) attack();
      state.hit = hit > 0 ? 1 - hit / hitTime : 0;
    },
  };
}
