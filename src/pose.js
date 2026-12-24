import { MathUtils, Vector3 } from "three";
import { expressionFor } from "./face.js";
import { strideRate } from "./motion.js";

const { clamp, lerp, smoothstep } = MathUtils;
const sine = Math.sin;
const tau = 2 * Math.PI;

// Hip height through one shoulder roll, sampled at 5% intervals. Transfer
// support from boots to hand, over the tucked head and pack, then to boots.
const rollHeights = [
  0.909, 0.896, 0.873, 0.826, 0.781, 0.871, 1.026, 1.16, 1.19, 1.077, 0.807,
  0.579, 0.569, 0.59, 0.514, 0.59, 0.73, 0.816, 0.875, 0.9, 0.909,
];
function rollHeight(roll) {
  const sample = roll * (rollHeights.length - 1);
  const index = Math.floor(sample);
  const t = sample - index;
  const a = rollHeights[index],
    b = rollHeights[index + 1] ?? a;
  const incoming = (b - (rollHeights[index - 1] ?? b)) / 2;
  const outgoing = ((rollHeights[index + 2] ?? a) - a) / 2;
  return (
    lerp(a, b, smoothstep(t, 0, 1)) + t * (1 - t) * lerp(incoming, -outgoing, t)
  );
}

// Solve the two leg segments against the desired boot position. During a
// planted step the foot moves back through local space as the courier advances.
function step(limb, forward, down, pitch) {
  const a = 0.326,
    b = 0.297;
  const knee = Math.acos(
    clamp((forward ** 2 + down ** 2 - a * a - b * b) / (2 * a * b), -1, 1),
  );
  const thigh =
    -Math.atan2(forward, down) -
    Math.atan2(b * sine(knee), a + b * Math.cos(knee));
  limb.hip.rotation.x = thigh;
  limb.knee.rotation.x = knee;
  limb.ankle.rotation.x = pitch - thigh - knee;
}

// Center each stance at half a turn. The planted boot travels back at
// ground speed, rocking from heel to toe. The return arc starts and ends
// at that same speed so the leg can follow through without snapping.
function stride(limb, phase, speed, height, air, tuck, side, state) {
  const { pull, incline, bank } = state;
  const size = Math.sqrt(speed) / (1 + 0.18 * pull);
  const contact = lerp(1.55, 0.86 + 0.42 * pull, speed);
  const angle =
    MathUtils.euclideanModulo(phase + Math.PI + contact, tau) - contact;
  const swing = tau - 2 * contact;
  const t = Math.max(0, (angle - contact) / swing);
  let offset = -angle;
  let pitch =
    -0.14 * (1 - smoothstep(angle / contact, -1, -0.42)) +
    0.51 * smoothstep(angle / contact, 0.32, 1);
  if (t > 0) {
    offset =
      lerp(-contact, contact, smoothstep(t, 0, 1)) -
      swing * t * (1 - t) * (1 - 2 * t);
    pitch =
      lerp(0.51, -0.14, smoothstep(t, 0.27, 0.82)) +
      0.58 * sine(Math.PI * Math.min(1, t / 0.68)) ** 2;
  }
  pitch *= size * (1 - 0.44 * pull);
  const lift =
    sine(Math.PI * t) ** 2 *
    (0.176 + 0.044 * Math.cos(Math.PI * t)) *
    size *
    (1 - 0.38 * pull);
  // Rotate around the point of contact on the sole, not the ankle.
  const sole = pitch > 0 ? 0.25 : -0.156;
  const forward =
    (offset * size) / strideRate +
    0.128 * sine(pitch) +
    sole * (1 - Math.cos(pitch));
  const down =
    height -
    0.17 -
    0.128 * Math.cos(pitch) -
    sole * sine(pitch) -
    lift -
    (incline * forward + side * 0.158 * bank) * (1 - tuck);
  pitch -= Math.atan(incline);
  limb.ankle.rotation.z = Math.atan(bank) * (1 - tuck) * (1 - air);
  // Ease into extension on the forward swing so the knee stays soft
  // instead of locking at the reach limit of the two bones.
  const reach = Math.hypot(forward, down);
  const threshold = 0.621 - 0.04 * speed;
  const slack = 0.03 * speed;
  const extension =
    reach > threshold && slack > 0
      ? (threshold + slack * (1 - Math.exp((threshold - reach) / slack))) /
        reach
      : 1;
  step(
    limb,
    lerp(
      lerp(forward * extension, side * 0.225, air),
      0.113 + side * 0.077,
      tuck,
    ),
    lerp(
      lerp(down * extension, side > 0 ? 0.304 : 0.397, air),
      0.203 + side * 0.044,
      tuck,
    ),
    lerp(lerp(pitch, side > 0 ? 0.24 : 0.89, air), 0.82 - side * 0.25, tuck),
  );
}

// Aim the two arm segments at the actual grips as the cart pitches over the hill.
const localGrip = new Vector3();
function grasp(limb, torso, grip, pull) {
  const shoulder = limb.shoulder;
  const point = torso.worldToLocal(localGrip.copy(grip)).sub(shoulder.position);
  const a = 0.284,
    b = 0.252;
  const elbow = -Math.acos(
    clamp((point.lengthSq() - a * a - b * b) / (2 * a * b), -1, 1),
  );
  const arm =
    -Math.atan2(point.z, Math.hypot(point.x, point.y)) -
    Math.atan2(b * sine(elbow), a + b * Math.cos(elbow));
  shoulder.rotation.set(
    lerp(shoulder.rotation.x, arm, pull),
    shoulder.rotation.y * (1 - pull),
    lerp(shoulder.rotation.z, Math.atan2(point.x, -point.y), pull),
    "ZXY",
  );
  limb.elbow.rotation.x = lerp(limb.elbow.rotation.x, elbow, pull);
}

export function pose(rig, state, grips) {
  const { hero, root, torso, head, locks, face, limbs, bag, tails, sword } =
    rig;
  const {
    time,
    pull,
    effort,
    speed,
    air,
    landing,
    roll,
    hit,
    combo,
    facing,
    aiming,
    wave,
    waveTurn,
  } = state;
  const phase = state.phase;
  const curl = smoothstep(roll, 0, 0.26) * (1 - smoothstep(roll, 0.72, 1));
  const tuck = smoothstep(roll, 0.005, 0.28) * (1 - smoothstep(roll, 0.66, 1));
  const spin = smoothstep(roll, 0.045, 0.945);
  const brace = smoothstep(roll, 0, 0.18) * (1 - smoothstep(roll, 0.21, 0.32));
  const turn = state.turn * (1 - curl);
  const land =
    smoothstep(1 - landing, 0, 0.31) *
    smoothstep(landing, 0, 0.69) *
    (1 - curl);
  const flight = landing > 0 ? 0 : air * smoothstep(state.rise, -1, -0.35);
  const gait = speed * (1 - air) * (1 - curl);
  const sway = sine(phase + 0.39) * gait * (1 - 0.52 * pull);
  const breath = sine(time * 3.4);
  const strike = sine(hit * Math.PI);
  const side = combo === 1 ? -1 : 1;
  const swing = side * strike * (smoothstep(hit, 0, 0.7) * 2.35 - 1.04);
  const bounce = (1 - Math.cos(phase * 2)) * 0.045 * gait * (1 - 0.42 * pull);
  const rest = 0.909 + breath * 0.009 * (1 - speed);
  const height =
    rest +
    bounce -
    0.105 * gait -
    0.117 * land -
    0.12 * Math.hypot(state.bank, state.incline) * (1 - curl);
  // Greeting changes only the visual pose, preserving the player's heading.
  hero.rotation.y = facing + waveTurn * wave;
  root.rotation.set(
    spin * tau - Math.atan(state.incline) * tuck,
    0,
    0.35 * tuck,
  );
  root.position.x = 0.033 * Math.cos(phase) * gait;
  root.position.y = roll
    ? rollHeight(roll) *
        (1 + 0.5 * tuck * (state.incline ** 2 + state.bank ** 2)) +
      (height - rollHeights[0]) * (1 - curl)
    : height;
  locks.morphTargetInfluences[0] = clamp(state.hair, -1, 1) * (1 - curl);
  torso.position.y = -0.075 * tuck;
  torso.position.z = -0.052 * pull;
  const strain = lerp(
    0.19 * speed,
    0.075 + (state.reverse ? -0.14 : 0.2) * speed + 0.13 * effort,
    pull,
  );
  torso.rotation.set(
    lerp(strain + 0.21 * land, 1.03, curl) + 0.12 * strike,
    -0.174 * sway + swing - 0.48 * curl,
    -0.118 * turn + 0.036 * Math.cos(phase) * gait + 0.25 * tuck,
  );
  head.rotation.set(
    -0.67 * strain * (1 - curl) -
      0.14 * land +
      0.49 * curl +
      breath * 0.018 -
      0.14 * wave,
    0.115 * sine(time * 1.64) * (1 - speed) * (1 - curl) +
      0.139 * sway +
      0.46 * tuck +
      0.23 * turn -
      0.69 * swing,
    -0.028 * Math.cos(phase) * gait + 0.047 * turn + 0.115 * wave,
  );
  face.show(expressionFor(state));
  bag.rotation.set(
    0.021 + 0.079 * gait * sine(phase * 2 - 0.6) + 0.16 * air,
    -0.147 + 0.111 * sway,
    0.091 + 0.104 * gait * sine(phase - 0.5) - 0.13 * turn,
  );
  bag.position.y =
    -0.1 +
    0.032 * gait * sine(phase * 2 - 2.3) +
    0.022 * breath * (1 - speed) -
    0.035 * land;
  bag.position.x = 0.184 - 0.045 * gait;
  for (const [i, tail] of tails.entries()) {
    tail.rotation.set(
      lerp(
        0.42 +
          0.75 * speed +
          0.31 * air +
          0.146 * sine(time * 5 + i) +
          0.081 * sway,
        0.21,
        curl,
      ),
      0.27 * turn + 0.1 * sine(time * 6) * (1 - curl),
      lerp(
        -0.57 + i * 0.48 + 0.12 * sine(time * 4 + i),
        -0.08 + i * 0.19,
        curl,
      ),
    );
  }
  for (const [i, limb] of limbs.entries()) {
    const s = i ? 1 : -1,
      travel = phase + i * Math.PI;
    limb.hip.position.z = -0.16 * tuck;
    stride(limb, travel, gait, height, flight, tuck, s, state);
    const wind = sine(travel + 0.39) * gait;
    const clearBag = i ? 0.29 * smoothstep(wind, 0.08, 0.82) : 0;
    const arm =
      wind * 0.89 + 0.088 + 0.17 * gait - 0.39 * air - 0.26 * state.rise * air;
    limb.shoulder.rotation.set(
      lerp(arm, -1.36 + s * 0.32, curl) - 0.52 * brace,
      -s * (0.15 * gait + 0.27 * tuck),
      s *
        lerp(
          0.154 + 0.63 * air + 0.08 * gait + 0.037 * breath + clearBag,
          0.12,
          curl,
        ),
      "XYZ",
    );
    limb.elbow.rotation.x = lerp(
      -0.23 - 0.78 * gait + 0.23 * wind - 0.28 * air,
      -1.25 + s * 0.21 + 0.78 * brace,
      curl,
    );
  }
  const wavingArm = limbs[1];
  wavingArm.shoulder.rotation.z = lerp(
    wavingArm.shoulder.rotation.z,
    1.72,
    wave,
  );
  wavingArm.elbow.rotation.z = wave * (1.32 + 0.5 * sine(time * 13));
  if (pull && grips) {
    for (const [i, limb] of limbs.entries()) grasp(limb, torso, grips[i], pull);
  }
  const { charge = 0, lunge = 0, slam, recoil = 0, scare = 0 } = state;
  if (scare > 0) {
    // Thrown back with both hands up, then a shiver.
    const jolt = smoothstep(scare, 0.35, 0.95);
    const shiver = 0.05 * sine(time * 46) * scare;
    torso.rotation.x -= 0.38 * jolt;
    torso.rotation.z += shiver;
    head.rotation.x += 0.26 * jolt;
    head.rotation.y += shiver;
    for (const [i, limb] of limbs.entries()) {
      const s = i ? 1 : -1;
      limb.shoulder.rotation.x = lerp(limb.shoulder.rotation.x, -1.2, jolt);
      limb.shoulder.rotation.z = lerp(limb.shoulder.rotation.z, s * 0.7, jolt);
      limb.elbow.rotation.x = lerp(limb.elbow.rotation.x, -1.5, jolt);
    }
  }
  sword.visible = hit > 0 || aiming || lunge > 0 || slam || recoil > 0.02;
  if (sword.visible) {
    const arm = limbs[0],
      extend = aiming ? 0.82 : strike;
    arm.shoulder.rotation.x = lerp(arm.shoulder.rotation.x, -1.23, extend);
    arm.shoulder.rotation.z = lerp(arm.shoulder.rotation.z, -0.33, extend);
    arm.elbow.rotation.x = -0.44;
    sword.rotation.x = 1.19 + 0.19 * strike;
    sword.rotation.y = side * (hit - 0.5) * 0.85;
    if (aiming) {
      // Draw the blade back past the hip as the lunge builds.
      const pull = smoothstep(charge, 0.12, 0.9);
      const tremble = charge >= 1 ? 0.03 * sine(time * 60) : 0;
      torso.rotation.y -= 0.62 * pull;
      torso.rotation.x += 0.2 * pull;
      head.rotation.y += 0.58 * pull;
      root.position.y -= 0.05 * pull;
      arm.shoulder.rotation.x = lerp(arm.shoulder.rotation.x, 0.74, pull);
      arm.elbow.rotation.x = lerp(-0.44, -1.32, pull);
      sword.rotation.x = lerp(sword.rotation.x, 0.5, pull) + tremble;
      sword.rotation.y = 0.3 * pull;
    } else if (slam || lunge || recoil) {
      const down = slam ? 0 : 1;
      const stab = state.attack === "lunge" && !slam;
      const hold = slam || lunge ? 1 : smoothstep(recoil, 0, 0.5);
      const reach = stab ? -1.52 : lerp(-2.75, -0.86, down);
      arm.shoulder.rotation.x = lerp(arm.shoulder.rotation.x, reach, hold);
      arm.shoulder.rotation.z = lerp(arm.shoulder.rotation.z, -0.08, hold);
      arm.elbow.rotation.x = stab ? -0.06 : -0.3;
      sword.rotation.x = stab ? 1.52 : lerp(1.05, 1.52, down);
      sword.rotation.y = 0;
      torso.rotation.x += (stab ? 0.3 : slam ? -0.3 : 0.42) * hold;
      torso.rotation.y += (stab ? 0.45 : 0) * hold;
      head.rotation.x -= (stab ? 0.25 : slam ? -0.2 : 0.2) * hold;
      if (!stab) {
        const other = limbs[1];
        other.shoulder.rotation.x = lerp(
          other.shoulder.rotation.x,
          reach,
          hold,
        );
        other.shoulder.rotation.z = lerp(other.shoulder.rotation.z, -0.3, hold);
      }
    }
    sword.scale.setScalar(
      aiming || slam || lunge
        ? 1
        : recoil > 0.02 && !hit
          ? smoothstep(recoil, 0, 0.2)
          : smoothstep(Math.min(hit, 1 - hit), 0, 0.13),
    );
  }
}
