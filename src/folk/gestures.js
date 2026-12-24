import { MathUtils } from "three";

const { clamp, lerp, smoothstep } = MathUtils;
const { sin, cos, PI } = Math;
const tau = PI * 2;
export const residentStride = 6.3; // Radians per unit travelled at model scale.
export const durations = {
  idle: 0,
  wave: 2.3,
  bow: 2.4,
  cheer: 1.95,
  laugh: 2.1,
  shy: 2.6,
  salute: 2.2,
  startle: 1.6,
  ponder: 3,
  dance: 3.1,
  doze: 4.4,
  clap: 2.4,
  wink: 1.65,
  work: 1.5,
};

// Touch down and lift off at ground speed. A cubic brings the swinging
// foot back around, while the other boot takes the weight of the body.
function step(limb, phase, walk, height, lift, incline, bank) {
  const angle = MathUtils.euclideanModulo(phase + PI / 2, tau) - PI / 2;
  const swing = Math.max(0, angle / PI - 0.5);
  const forward =
    ((-angle + tau * smoothstep(swing, 0, 1)) * walk) / residentStride;
  const arc = sin(PI * swing) ** 2 * walk;
  const down =
    height -
    0.17 -
    0.128 * Math.sqrt(1 + incline ** 2 + bank ** 2) -
    lift -
    0.11 * arc -
    forward * incline -
    limb.hip.position.x * bank;
  const a = 0.326,
    b = 0.297;
  const knee = Math.acos(
    clamp((forward ** 2 + down ** 2 - a * a - b * b) / (2 * a * b), -1, 1),
  );
  const thigh =
    -Math.atan2(forward, down) - Math.atan2(b * sin(knee), a + b * cos(knee));
  limb.hip.rotation.x = thigh;
  limb.knee.rotation.x = knee;
  limb.ankle.rotation.set(
    -thigh - knee - Math.atan(incline) + 0.16 * arc + lift,
    0,
    Math.atan(bank / Math.sqrt(1 + incline ** 2)),
  );
}

// In mirrored shoulder space, negative pitch brings the hand forward
// and positive roll raises the elbow away from the body.
function arm(limb, weight, pitch, roll, bend, sweep = 0) {
  const side = Math.sign(limb.shoulder.position.x);
  const shoulder = limb.shoulder.rotation;
  const elbow = limb.elbow.rotation;
  shoulder.x = lerp(shoulder.x, pitch, weight);
  shoulder.z = lerp(shoulder.z, side * roll, weight);
  elbow.x = lerp(elbow.x, bend, weight);
  elbow.z = lerp(elbow.z, side * sweep, weight);
}

function hop(t, start, end) {
  const u = clamp((t - start) / (end - start), 0, 1);
  return 4 * u * (1 - u);
}

export function poseResident(rig, state) {
  const { root, torso, head, face, limbs } = rig;
  const {
    time,
    phase,
    walk,
    look,
    tilt,
    gesture,
    progress: t,
    person: { role, width = 1 },
    incline = 0,
    bank: crossSlope = 0,
  } = state;
  // The torso and leg spacing vary in width between residents.
  const bank = crossSlope * width;
  const child = role === "child",
    guard = role === "guard",
    elder = role === "elder";
  const breath = sin(time * (child ? 3.9 : elder ? 2.25 : 3.1));
  const swing = sin(phase) * walk;
  const sway = sin(time * 1.63) * (1 - walk);
  const rest = 0.907 + 0.008 * breath;
  let height =
    lerp(rest, 0.853 + 0.045 * cos(phase) ** 2, walk) -
    0.158 * Math.abs(bank) -
    0.24 * Math.abs(incline) * walk;
  let lean = (elder ? 0.105 : guard ? -0.035 : 0.01) + 0.085 * walk;
  let turn = 0.14 * swing + 0.22 * look;
  let roll =
    (role === "bard" ? 0.08 : guard ? 0.009 : 0.027) * sway +
    0.048 * cos(phase) * walk;
  let nod = tilt - 0.7 * lean + 0.02 * breath;
  let gaze = look - turn + 0.083 * sway;
  let tip = -0.46 * roll,
    jump = 0,
    tuck = 0,
    skip = 0;
  let mood = "smile";
  const blink = time % (elder ? 4.73 : child ? 2.93 : 3.87) < 0.135;
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1;
    const { shoulder, elbow } = limbs[i];
    shoulder.rotation.set(
      0.13 + side * swing * (child ? 0.62 : guard ? 0.48 : 0.39),
      0,
      side * ((role === "smith" ? 0.36 : 0.27) + 0.025 * breath),
      "ZXY",
    );
    elbow.rotation.set(
      (guard ? -0.15 : -0.35) - (child ? 0.48 : 0.18) * walk,
      0,
      0,
    );
  }

  const [right, left] = limbs;
  const w = smoothstep(t, 0, 0.19) * smoothstep(1 - t, 0, 0.22);
  const active = w > 0.55;
  // Different silhouettes even while waiting. Release a resting pose
  // before bringing the arms around for a gesture, or swinging on a step.
  const still = (1 - walk) * (1 - w);
  if (
    role === "baker" ||
    role === "bard" ||
    role === "smith" ||
    role === "lamplighter"
  )
    arm(left, still, 0.16, 0.83, -1.6, -1.18);
  if (elder || role === "tailor" || role === "guardian")
    for (const limb of limbs) arm(limb, still, -0.61, -0.23, -1.24, -0.88);
  if (role === "merchant" || role === "florist" || role === "apothecary")
    arm(right, still, -0.27, 0.41, -1.65 + 0.14 * breath, 0.06);
  if (child)
    for (const limb of limbs)
      arm(limb, still, 0.34 * sway, 0.37 + 0.06 * breath, -0.43);
  switch (gesture) {
    case "wave": {
      const wave = sin(tau * (child ? 5 : 4) * t);
      roll += 0.115 * w;
      tip += 0.09 * w;
      turn -= 0.14 * w;
      nod -= 0.055 * w;
      arm(left, w, -0.43, 1.73 + 0.09 * wave, -0.31, 1.29 + 0.47 * wave);
      if (active) mood = t < 0.66 ? "joy" : "wink";
      break;
    }
    case "bow": {
      const dip = smoothstep(t, 0.13, 0.43) * smoothstep(1 - t, 0.17, 0.52);
      lean += 0.67 * dip;
      nod += 0.18 * dip;
      height -= 0.049 * dip;
      arm(right, w, -0.84, -0.33, -1.43, -1.04);
      arm(left, w, 0.67, 0.35, -0.21);
      if (active) mood = dip > 0.35 ? "blink" : "proud";
      break;
    }
    case "cheer": {
      const reach = smoothstep(t, 0.13, 0.29) * smoothstep(1 - t, 0, 0.33);
      jump = 0.31 * hop(t, 0.19, 0.47);
      tuck = 0.26 * jump;
      height -= 0.12 * hop(t, 0, 0.19) + 0.085 * hop(t, 0.47, 0.65);
      nod -= 0.21 * reach;
      for (const limb of limbs) {
        arm(limb, w, 0.32, 0.49, -1.25);
        arm(limb, reach, -0.35, 2.39, -0.24, 0.22 + 0.13 * sin(tau * 4 * t));
      }
      if (active) mood = t < 0.22 ? "surprise" : "joy";
      break;
    }
    case "laugh": {
      const chuckle = sin(tau * 5 * t) * w;
      lean += 0.16 * w + 0.13 * chuckle;
      nod -= 0.23 * w - 0.08 * chuckle;
      height -= 0.028 * (w + chuckle);
      roll -= 0.085 * w;
      arm(right, w, -0.73, -0.23, -1.55, -1.04);
      arm(left, w, 0.16, 0.83, -1.6, -1.18);
      if (active) mood = "laugh";
      break;
    }
    case "shy":
      turn -= 0.4 * w;
      gaze += 0.35 * w * smoothstep(t, 0.32, 0.65);
      nod += 0.18 * w;
      tip -= 0.24 * w;
      height -= 0.055 * w;
      for (const limb of limbs) arm(limb, w, -1.47, 0.21, -1, -0.86);
      if (active) mood = t < 0.71 ? "shy" : "joy";
      break;
    case "salute":
      lean -= 0.04 * w;
      nod -= 0.065 * w;
      arm(right, w, -0.68, 2.25, -0.68, 1.1);
      arm(left, w, 0.16, 0.83, -1.6, -1.18);
      if (active) mood = t < 0.68 ? "proud" : "wink";
      break;
    case "startle":
      jump = 0.125 * hop(t, 0.11, 0.32);
      tuck = 0.47 * jump;
      height -= 0.075 * hop(t, 0.32, 0.57);
      lean -= 0.19 * w;
      nod += 0.13 * w;
      for (const limb of limbs) arm(limb, w, -0.79, 1.02, -1.04, 0.62);
      if (active) mood = t < 0.51 ? "surprise" : "worried";
      break;
    case "ponder":
      tip += 0.26 * w;
      gaze += 0.29 * w * sin(tau * t);
      nod -= 0.11 * w;
      arm(right, w, -1.79, -0.09, -0.69, -1.09);
      arm(left, w, 0.16, 0.83, -1.6, -1.18);
      if (active) mood = t < 0.73 ? "curious" : "surprise";
      break;
    case "dance": {
      const beat = sin(tau * 3 * t);
      skip = beat * w * (1 - smoothstep(walk, 0, 0.15));
      height -= 0.074 * w * (1 - beat ** 2);
      turn += 0.31 * cos(tau * 3 * t) * w;
      roll -= 0.24 * beat * w;
      tip += 0.08 * beat * w;
      arm(right, w, -0.55, 1.36 + 0.77 * beat, -0.65, 0.76);
      arm(left, w, -0.55, 1.36 - 0.77 * beat, -0.65, 0.76);
      if (active) mood = beat > 0 ? "joy" : "laugh";
      break;
    }
    case "doze":
      nod += (0.31 + 0.097 * sin(tau * 2 * t)) * w;
      tip += 0.24 * w;
      lean += 0.115 * w;
      height -= 0.035 * w;
      if (active) mood = "sleep";
      break;
    case "clap": {
      const open = (1 + cos(5 * tau * t)) / 2;
      height -= 0.033 * w * (1 - open);
      nod -= 0.07 * w * open;
      for (const limb of limbs)
        arm(limb, w, -0.99, -0.35 + 0.47 * open, -1.01, -1.09 + 0.98 * open);
      if (active) mood = t < 0.55 ? "joy" : "laugh";
      break;
    }
    case "work": {
      // Two busy strokes over whatever is on the bench.
      const stroke = (1 - cos(tau * 2 * t)) / 2;
      lean += (0.17 + 0.08 * (1 - stroke)) * w;
      nod += 0.16 * w;
      height -= 0.03 * w * (1 - stroke);
      if (role === "apothecary") {
        // Iris stirs in circles with one hand, cupping the mixture with the other.
        const stir = sin(tau * 2 * t);
        turn += 0.1 * stir * w;
        arm(right, w, -1.05 - 0.29 * stroke, -0.16 + 0.19 * stir, -0.58, -0.76);
        arm(left, w, -0.62, -0.16, -0.89, -0.92);
      } else if (role === "guardian") {
        // Luma gathers an armful of flowers and brings the bouquet to her face.
        const open = sin(Math.PI * t) ** 2;
        lean -= 0.24 * open * w;
        for (const limb of limbs)
          arm(limb, w, -0.52 - 0.85 * open, 0.81 - 1.04 * open, -0.82, -0.68);
      } else {
        arm(right, w, -0.75 - 0.95 * stroke, 0.16, -0.85 - 0.45 * stroke, -0.2);
        arm(left, w, -0.82, 0.05, -0.95, -0.55);
      }
      if (active) mood = "proud";
      break;
    }
    case "wink":
      roll += 0.13 * w;
      tip += 0.19 * w;
      turn += 0.17 * w;
      arm(right, w, -0.4, 1.44, -0.89, 1.69);
      arm(left, w, 0.16, 0.83, -1.6, -1.18);
      if (active) mood = t > 0.3 && t < 0.71 ? "wink" : "proud";
      break;
  }

  root.position.y = height + jump;
  torso.rotation.set(lean, turn, roll);
  head.rotation.set(nod, gaze, tip);
  // If nudged aside while dancing, finish the toe tap before stepping.
  const stride =
    gesture === "dance" ? smoothstep(walk, 0.15, 0.35) * walk : walk;
  step(
    right,
    phase,
    stride,
    height,
    tuck + 0.17 * Math.max(0, skip),
    incline,
    bank,
  );
  step(
    left,
    phase + PI,
    stride,
    height,
    tuck + 0.17 * Math.max(0, -skip),
    incline,
    bank,
  );
  face.show(!active && blink ? "blink" : mood);
}
