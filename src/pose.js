import { MathUtils } from "three";
import { expressionFor } from "./face.js";

const { clamp, lerp, smoothstep } = MathUtils;
const sine = Math.sin;
const tau = 2 * Math.PI;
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

export function pose(rig, state) {
  const { hero, root, torso, head, face, limbs, bag, tails, sword } = rig;
  const {
    time,
    phase,
    speed,
    air,
    landing,
    roll,
    hit,
    combo,
    turn,
    facing,
    aiming,
    wave,
    waveTurn,
  } = state;
  const gait = speed * (1 - air);
  const sway = sine(phase) * gait;
  const breath = sine(time * 3.4);
  const curl = smoothstep(Math.min(roll, 1 - roll), 0, 0.3);
  const spin = smoothstep(roll, 0.02, 0.98);
  const strike = sine(hit * Math.PI);
  const side = combo === 1 ? -1 : 1;
  const swing = side * strike * (smoothstep(hit, 0, 0.7) * 2.35 - 1.04);
  const bounce = (1 - Math.cos(phase * 2)) * 0.035 * gait;
  const rest = 0.909 + breath * 0.009 * (1 - speed);
  const height = rest + bounce - 0.068 * gait - 0.125 * landing;
  // Greeting changes only the visual pose, preserving the player's heading.
  hero.rotation.y = facing + waveTurn * wave;
  root.rotation.x = spin * tau;
  // Lift the hips around the tucked shoulders as the head passes under
  // the body. Spinning around a fixed waist would drive the hair underground.
  const shoulderAngle = root.rotation.x + 0.56;
  root.position.y = lerp(height, 0.979 - 0.438 * Math.cos(shoulderAngle), curl);
  torso.rotation.set(
    0.167 * speed + 0.18 * landing + 0.51 * curl + 0.12 * strike,
    0.153 * sway + swing,
    -0.118 * turn - 0.042 * sway,
  );
  head.rotation.set(
    -0.104 * speed -
      0.092 * landing +
      0.32 * curl +
      breath * 0.018 -
      0.14 * wave,
    0.115 * sine(time * 1.64) * (1 - speed) -
      0.109 * sway +
      0.23 * turn -
      0.69 * swing,
    0.032 * sway + 0.047 * turn + 0.115 * wave,
  );
  face.show(expressionFor(state));
  bag.rotation.set(
    0.021 + 0.079 * gait * sine(phase * 2 - 0.6) + 0.16 * air,
    -0.147 + 0.111 * sway,
    0.091 + 0.104 * gait * sine(phase - 0.5) - 0.13 * turn,
  );
  bag.position.y = -0.1 + bounce * 0.75 + 0.023 * breath - 0.035 * landing;
  for (const [i, tail] of tails.entries()) {
    tail.rotation.set(
      0.42 +
        0.75 * speed +
        0.31 * air +
        0.146 * sine(time * 5 + i) +
        0.081 * sway,
      0.27 * turn + 0.1 * sine(time * 6),
      -0.57 + i * 0.48 + 0.12 * sine(time * 4 + i),
    );
  }
  for (const [i, limb] of limbs.entries()) {
    const s = i ? 1 : -1,
      travel = phase + i * Math.PI;
    const lift = Math.max(0, Math.cos(travel));
    const stepSize = Math.sqrt(gait);
    const reach = 0.305 * stepSize * sine(travel);
    const drop = height - 0.298 - 0.171 * lift * stepSize;
    step(
      limb,
      lerp(lerp(reach, s * 0.245, air), 0.085, curl),
      lerp(lerp(drop, i ? 0.319 : 0.418, air), 0.185, curl),
      lerp(
        lerp(
          Math.max(0, -sine(travel)) * 0.68 * lift * stepSize,
          i ? 0.28 : 0.87,
          air,
        ),
        0.79,
        curl,
      ),
    );
    const wind = sine(travel) * gait;
    const arm = wind * 0.847 + 0.088 - 0.39 * air;
    limb.shoulder.rotation.set(
      lerp(arm, -1.32, curl),
      0,
      s * (0.154 + 0.63 * air + 0.11 * speed + 0.037 * breath),
    );
    limb.elbow.rotation.x = lerp(
      -0.23 - 0.63 * speed - 0.24 * wind,
      -1.3,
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
  sword.visible = hit > 0 || aiming;
  if (sword.visible) {
    const arm = limbs[0],
      extend = aiming ? 0.82 : strike;
    arm.shoulder.rotation.x = lerp(arm.shoulder.rotation.x, -1.23, extend);
    arm.shoulder.rotation.z = lerp(arm.shoulder.rotation.z, -0.33, extend);
    arm.elbow.rotation.x = -0.44;
    sword.rotation.x = 1.19 + 0.19 * strike;
    sword.rotation.y = side * (hit - 0.5) * 0.85;
    sword.scale.setScalar(
      aiming ? 1 : smoothstep(Math.min(hit, 1 - hit), 0, 0.13),
    );
  }
}
