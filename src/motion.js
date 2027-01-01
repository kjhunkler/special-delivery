import {
  swingSeconds as hitTime,
  chargeSeconds as chargeTime,
} from "./gear/catalog.js";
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
  lungeTime = 0.3;
// Holding an aim this long turns the release into a lunge.
export const minCharge = 0.3;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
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
    // What the sword is doing. The serial rises once for every blow, so
    // that each goblin feels it at most once.
    attack: "swing",
    swing: 0,
    charge: 0,
    lunge: 0,
    slam: false,
    recoil: 0,
    scare: 0,
  };
  let greetingEnd = 0;
  let vx = 0,
    vz = 0,
    vy = 0,
    hairVelocity = 0,
    roll = 0,
    hit = 0,
    chain = 0,
    buffered = false,
    lunge = 0,
    lungeReach = 0,
    lead = 0,
    pushX = 0,
    pushZ = 0,
    target = null,
    pace = 1;
  let airJump = 0,
    blade,
    feet,
    band,
    duration = hitTime;
  let desired = state.facing;
  // Turn a blow toward a foe in reach, unless the stick or aim points away.
  function lockOn(range, spread) {
    if (!target) return Infinity;
    const x = target.x - p.x,
      z = target.z - p.z,
      gap = Math.hypot(x, z) - target.radius;
    const angle = Math.atan2(x, z);
    if (gap > range || Math.abs(wrap(angle - desired)) > spread)
      return Infinity;
    desired = state.facing = angle;
    return gap;
  }
  function attack() {
    // A short step closes the gap that the last blow knocked open.
    const gap = lockOn(2.7, state.speed > 0.3 ? 1.5 : 3.2);
    lead = gap < 9 ? MathUtils.clamp(gap - 0.75, 0, 1.6) : 0;
    state.attack = "swing";
    state.swing++;
    state.combo = chain > 0 ? (state.combo + 1) % 3 : 0;
    duration = hitTime / (blade?.rate ?? 1);
    hit = duration;
    chain = 0.73;
    buffered = false;
  }
  function calm() {
    roll = hit = chain = lunge = lead = greetingEnd = 0;
    state.charge = state.lunge = state.recoil = 0;
    buffered = state.aiming = state.slam = false;
  }
  function slide(x, z) {
    // Keep each sample shorter than the collision radius, even at 20 fps.
    const steps = Math.ceil(Math.hypot(x, z) / 0.25);
    for (let i = 0; i < steps; i++) {
      move(p, x / steps, z / steps);
      clear(p);
    }
  }
  return {
    state,
    set outfit(value) {
      blade = value.sword;
      feet = value.boots;
      band = value.ring;
    },
    // The foe that blows home in on, as { x, z, radius }.
    set target(foe) {
      target = foe;
    },
    // How much faster than usual the ground carries the courier.
    set pace(value) {
      pace = value;
    },
    // Let go of an aimed sword. Reports whether it became a lunge.
    release() {
      const { aiming, charge } = state;
      this.aim(null);
      if (!aiming || charge < minCharge || p.y || cart?.held) return false;
      lockOn(7, 0.5);
      hit = chain = 0;
      buffered = false;
      lunge = lungeTime;
      lungeReach = 2 + 3.4 * charge;
      state.power = charge;
      state.attack = "lunge";
      state.swing++;
      return true;
    },
    // Knocked back by a goblin. It smarts and it's scary, nothing more.
    shove(x, z) {
      calm();
      const d = Math.hypot(x, z) || 1;
      pushX = (7.5 * x) / d;
      pushZ = (7.5 * z) / d;
      state.scare = 1;
      hairVelocity = -30;
    },
    stop(facing) {
      calm();
      vx = vz = vy = pushX = pushZ = state.scare = 0;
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
      if (
        cart &&
        !roll &&
        !lunge &&
        !hit &&
        !vy &&
        !p.y &&
        !state.aiming &&
        cart.near(p)
      )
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
      state.aiming =
        angle !== null &&
        roll <= 0 &&
        !lunge &&
        !state.slam &&
        state.scare < 0.6 &&
        !cart?.held;
      if (!state.aiming) state.charge = 0;
      if (state.aiming) state.facing = desired = angle;
    },
    action(name) {
      if (roll > 0 || lunge > 0 || state.slam || state.scare > 0.7) return;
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
      if (name === "jump" && (p.y === 0 || airJump + 1 < (feet?.jumps ?? 1))) {
        airJump = p.y > 0 ? airJump + 1 : 0;
        if (airJump) state.flap = (state.flap ?? 0) + 1;
        vy = jumpSpeed;
        state.landing = 0;
        hairVelocity = -28;
      }
      if (name === "roll" && p.y === 0) {
        roll = rollTime;
        state.facing = desired;
        hit = chain = state.charge = state.recoil = 0;
        state.aiming = buffered = false;
      }
      if (name === "attack" && p.y > 0) {
        // Hang for a moment, then drive the sword into the ground.
        state.slam = true;
        state.aiming = buffered = false;
        hit = chain = 0;
        vy = 2.6;
        lockOn(3.2, 3.2);
      } else if (name === "attack") {
        if (hit <= 0) attack();
        else if (hit < duration * 0.64) buffered = true;
      }
    },
    advance(dt, inputX, inputY, yaw) {
      if (dt <= 0) return;
      state.scare = Math.max(0, state.scare - dt / 1.1);
      state.recoil = Math.max(0, state.recoil - dt / 0.38);
      const rooted = lunge > 0 || state.recoil > 0.3 || state.scare > 0.72;
      const [x, z] = rooted ? [0, 0] : direction(inputX, inputY, yaw);
      if (state.aiming)
        state.charge = Math.min(
          1,
          state.charge + dt / (chargeTime * (blade?.charge ?? 1)),
        );
      const moving = Math.hypot(x, z) > 0.07;
      state.time += dt;
      if (moving || state.aiming || roll || hit || vy || lunge) greetingEnd = 0;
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
      vx = MathUtils.damp(
        vx,
        moving && !pulling ? x * runSpeed * pace : 0,
        rate,
        dt,
      );
      vz = MathUtils.damp(
        vz,
        moving && !pulling ? z * runSpeed * pace : 0,
        rate,
        dt,
      );
      const oldX = p.x,
        oldZ = p.z,
        rolling = roll > 0;
      if (pulling) {
        desired = state.facing = cart.advance(p, dt, x, z, pace);
      } else if (rolling) {
        // Integrate the easing curve over this frame to make travel independent of FPS.
        const a = roll / rollTime;
        roll = Math.max(0, roll - dt);
        const b = roll / rollTime;
        const distance =
          4.15 *
          (band?.stride ?? 1) *
          (feet?.stride ?? 1) *
          (a * a * (3 - 2 * a) - b * b * (3 - 2 * b));
        slide(
          distance * Math.sin(state.facing),
          distance * Math.cos(state.facing),
        );
      } else if (lunge > 0) {
        const a = lunge / lungeTime;
        lunge = Math.max(0, lunge - dt);
        const b = lunge / lungeTime;
        const distance = lungeReach * (a * a - b * b);
        slide(
          distance * Math.sin(state.facing),
          distance * Math.cos(state.facing),
        );
        if (!lunge) state.recoil = 0.55;
      } else {
        // Aiming slows the courier down to a careful step.
        const pace = state.aiming ? 0.55 : 1;
        move(p, vx * dt * pace, vz * dt * pace);
        if (lead > 0) {
          const close = Math.min(lead, dt * 9);
          lead -= close;
          slide(close * Math.sin(state.facing), close * Math.cos(state.facing));
        }
      }
      if (pushX || pushZ) {
        const k = (1 - Math.exp(-7 * dt)) / 7;
        slide(pushX * k, pushZ * k);
        pushX *= Math.exp(-7 * dt);
        pushZ *= Math.exp(-7 * dt);
        if (Math.hypot(pushX, pushZ) < 0.1) pushX = pushZ = 0;
      }
      state.lunge = lunge > 0 ? 1 - lunge / lungeTime : 0;
      state.roll = roll > 0 ? 1 - roll / rollTime : 0;
      const airborne = p.y > 0;
      const gravity = state.slam ? 62 : 18;
      p.y = Math.max(0, p.y + vy * dt - (gravity / 2) * dt * dt);
      vy = p.y === 0 ? 0 : vy - gravity * dt;
      state.rise = vy / jumpSpeed;
      if (airborne && p.y === 0) {
        state.landing = 1;
        hairVelocity = -43;
        if (state.slam) {
          state.slam = false;
          state.recoil = 1;
          state.attack = "slam";
          state.swing++;
        }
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
      const speed = Math.min(1, travel / (runSpeed * pace * dt));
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
      state.hit = hit > 0 ? 1 - hit / duration : 0;
    },
  };
}
