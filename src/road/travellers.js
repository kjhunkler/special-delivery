import * as T from "three";
import { cast } from "../folk/cast.js";
import { makeResident } from "../folk/resident.js";
import { poseResident, residentStride } from "../folk/gestures.js";
import { group, visibleGroup, cone, box, piece, bake } from "../model.js";
import { ground } from "../terrain.js";
import { parcel, panel } from "../village/details.js";
import { radius, track } from "../cart.js";

// The wagons have different liveries, pennants and stacks of tied parcels.
// Only make a model the first time its owner comes into view.
const liveries = [
  ["Saffron", 0x17658d, 0xffc43d],
  ["Lark", 0x80307e, 0xffae4e],
  ["Indigo", 0x287851, 0xfab6c5],
  ["Copper", 0x94282d, 0xffcc61],
  ["Clay", 0x344789, 0x82f2de],
  ["Sorrel", 0x982957, 0xc4e67c],
  ["Fern", 0x147d79, 0xffc36e],
  ["Garnet", 0xb16c1c, 0x99d6ec],
];
const rim = new T.TorusGeometry(radius - 0.047, 0.052, 5, 18);
const oak = 0x874327,
  cream = 0xffdf9f;
function build(parent, id) {
  const [name, cloth, accent] = liveries[id % liveries.length];
  const person = {
    ...cast.find((r) => r.name === name),
    name: "Traveller " + id,
    cloth,
    accent,
    scale: 1,
    width: 1,
  };
  const root = visibleGroup(parent),
    rig = makeResident(root, person);
  const cart = group(root),
    wheels = group(cart);
  for (const s of [-1, 1]) {
    const x = s * track;
    piece(wheels, rim, 0x353549, x, 0, 0).rotation.y = Math.PI / 2;
    for (let i = 0; i < 5; i++)
      box(wheels, oak, x, 0, 0, 0.067, 0.81, 0.069).rotation.x =
        (i * Math.PI) / 5;
    cone(wheels, accent, x, 0, 0, 0.119, 0.23, 1, 9).rotation.z = Math.PI / 2;
    box(cart, oak, s * 0.49, 0.167, 0.77, 0.079, 0.081, 2.06).rotation.x =
      -0.141;
    box(cart, cream, s * 0.49, 0.29, 1.69, 0.099, 0.099, 0.28);
    for (let j = 0; j < 3; j++) {
      box(
        cart,
        j === 1 ? cloth : oak,
        s * 0.59,
        0.23 + j * 0.146,
        0,
        0.082,
        0.14,
        1.39,
      );
      box(
        cart,
        j === 1 ? cloth : oak,
        0,
        0.23 + j * 0.146,
        s * 0.65,
        1.14,
        0.14,
        0.08,
      );
    }
    for (const v of [-1, 1])
      box(cart, accent, s * 0.6, 0.38, v * 0.6, 0.105, 0.59, 0.112);
  }
  box(cart, oak, 0, 0.1, 0, 1.24, 0.15, 1.32);
  box(cart, oak, 0, 0, 0, 1.64, 0.1, 0.1);
  box(cart, oak, -0.53, 0.98, -0.54, 0.045, 1.87, 0.045);
  panel(
    cart,
    cloth,
    [
      [-0.54, 1.91],
      [0.1, 1.91],
      [-0.02, 1.74],
      [0.1, 1.55],
      [-0.54, 1.55],
    ],
    -0.54,
    0.03,
  );
  for (const s of [-1, 1])
    box(
      cart,
      accent,
      -0.29,
      1.73,
      -0.525 + s * 0.019,
      0.15,
      0.15,
      0.011,
    ).rotation.z = 0.785;
  parcel(cart, 0, 0.23, 0, 1.1, 0.63, 1.07, cream, cloth);
  parcel(cart, -0.15, 0.86, 0.07, 0.76, 0.35, 0.65, cloth, accent);
  bake(cart);
  bake(wheels);
  return { root, rig, cart, wheels, person };
}
export function makeTravellers(scene, merchants) {
  const actors = new Map();
  return (p, camera, time) => {
    for (const m of merchants) {
      const d = Math.hypot(p.x - m.x, p.z - m.z);
      let actor = actors.get(m.id);
      if (d > 43) {
        if (actor) actor.root.visible = false;
        continue;
      }
      if (!actor) {
        actor = build(scene, m.id);
        actors.set(m.id, actor);
      }
      const { root, rig, cart, wheels, person } = actor;
      root.visible = true;
      const thanks = m.mood === "thanks",
        help = m.mood === "help";
      const { hero, limbs } = rig;
      cart.position.set(
        m.axle.x,
        ground(m.axle.x, m.axle.z) + radius,
        m.axle.z,
      );
      cart.rotation.y = m.yaw;
      wheels.rotation.x = m.travel / radius;
      hero.position.set(m.x, ground(m.x, m.z), m.z);
      const toward = Math.atan2(p.x - m.x, p.z - m.z);
      hero.rotation.y = thanks ? toward : m.yaw;
      const walk = m.speed / 2.15;
      const state = {
        person,
        walk,
        time,
        phase: m.travel * residentStride,
        look: 0,
        tilt: 0,
        gesture: help
          ? "startle"
          : thanks
            ? m.time < 1.65
              ? "bow"
              : "wave"
            : "idle",
        progress: help
          ? 0.34 + 0.25 * Math.sin(m.time * 4)
          : thanks
            ? m.time < 1.65
              ? m.time / 1.65
              : (m.time - 1.65) / 1.75
            : 0,
      };
      poseResident(rig, state);
      if (!thanks && !help) {
        rig.torso.rotation.set(0.14 + 0.055 * walk, 0, 0);
        for (const { shoulder, elbow } of limbs) {
          shoulder.rotation.set(0.72, 0, Math.sign(shoulder.position.x) * 0.29);
          elbow.rotation.set(-0.73, 0, 0);
        }
      }
      if (help) {
        rig.torso.rotation.x -= m.hit * 0.35;
        rig.face.show(m.hit > 0.6 ? "surprise" : "worried");
      }
      rig.sign(
        {
          gesture: help ? "startle" : thanks ? "wave" : "idle",
          progress: 0.48 + 0.11 * Math.sin(time * 5),
          person,
          attention: 1,
        },
        d,
      );
      // Avoid eclipsing the courier when a wagon passes the camera.
      const dx = camera.position.x - p.x,
        dz = camera.position.z - p.z;
      for (const obj of [hero, cart]) {
        const x = obj.position.x - p.x,
          z = obj.position.z - p.z;
        const t = (x * dx + z * dz) / (dx * dx + dz * dz || 1);
        obj.visible = !(
          t > 0.06 &&
          t < 1.1 &&
          Math.hypot(x - dx * t, z - dz * t) < 0.8
        );
      }
    }
  };
}
