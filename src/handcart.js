import * as T from "three";
import { group, box, soft, cone, oval, bake, piece, form } from "./model.js";
import { ground } from "./terrain.js";
import { gripZ, gripHeight, radius, track } from "./cart.js";

const walnut = 0x693321,
  oak = 0xb9632d,
  maple = 0xe99644,
  iron = 0x394052,
  brass = 0xffc15b,
  teal = 0x12706b,
  linen = 0xffdf98;
const sides = [-1, 1];

function wheel(parent, side) {
  const hub = group(parent, side * track, 0, 0);
  for (const [r, width, color] of [
    [radius - 0.035, 0.035, iron],
    [radius - 0.089, 0.055, oak],
    [radius - 0.128, 0.021, maple],
  ]) {
    piece(hub, new T.TorusGeometry(r, width, 8, 24), color).rotation.y =
      Math.PI / 2;
  }
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    const y = Math.cos(a),
      z = Math.sin(a);
    box(
      hub,
      i % 2 ? maple : oak,
      0,
      0.211 * y,
      0.211 * z,
      0.073,
      0.282,
      0.057,
    ).rotation.x = a;
    oval(hub, brass, side * 0.048, 0.361 * y, 0.361 * z, 0.018, 0.024, 0.024);
  }
  for (const [x, r, h, c] of [
    [0, 0.133, 0.23, walnut],
    [0.107, 0.11, 0.05, brass],
    [0.14, 0.068, 0.044, iron],
  ]) {
    cone(hub, c, side * x, 0, 0, r, h, 1, 12).rotation.z = Math.PI / 2;
  }
  bake(hub);
  return hub;
}

function cargo(bed) {
  // Slatted parcel with crossed binding, tied seed sack and a rolled blanket.
  const crate = group(bed, -0.242, 0.382, 0.135);
  crate.rotation.y = -0.08;
  soft(crate, 0xc77b36, 0, 0, 0, 0.57, 0.53, 0.61);
  for (const s of sides) {
    box(crate, maple, 0, 0.258, s * 0.26, 0.58, 0.052, 0.08);
    box(crate, walnut, s * 0.185, 0, 0, 0.055, 0.56, 0.625);
  }
  box(crate, 0x783c21, 0, 0, 0, 0.587, 0.565, 0.05);
  soft(crate, brass, 0, 0.286, 0, 0.111, 0.033, 0.089);
  bake(crate);
  const sack = group(bed, 0.264, 0.162, 0.105);
  sack.rotation.z = -0.14;
  form(
    sack,
    0xf1c474,
    [
      [0, 0],
      [0.03, 0.236],
      [0.21, 0.284],
      [0.391, 0.228],
      [0.485, 0.085],
      [0.59, 0.15],
      [0.614, 0],
    ],
    12,
  );
  cone(sack, walnut, 0, 0.491, 0, 0.111, 0.052, 1);
  for (const s of sides) {
    oval(sack, 0x6c9130, s * 0.064, 0.561, 0, 0.083, 0.174, 0.04).rotation.z =
      -s * 0.83;
    box(
      sack,
      0xb6853f,
      s * 0.092,
      0.464,
      0.081,
      0.04,
      0.119,
      0.037,
    ).rotation.z = s * 0.61;
  }
  bake(sack);
  cone(bed, teal, 0, 0.356, -0.365, 0.188, 0.99, 1, 14).rotation.z =
    Math.PI / 2;
  for (const s of sides) {
    cone(bed, linen, s * 0.322, 0.356, -0.365, 0.2, 0.072, 1).rotation.z =
      Math.PI / 2;
  }
}

export function makeHandcart(scene) {
  const axle = group(scene),
    bed = group(axle);
  const wheels = sides.map((s) => wheel(axle, s));
  box(bed, iron, 0, 0, 0, 1.58, 0.093, 0.11);
  for (let i = -2; i <= 2; i++)
    box(bed, i % 2 ? oak : maple, i * 0.245, 0.094, 0, 0.24, 0.11, 1.24);
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const y = 0.21 + j * 0.145;
      box(bed, j === 1 ? 0xc87333 : oak, s * 0.58, y, 0, 0.07, 0.134, 1.21);
      box(bed, j === 1 ? oak : 0xd37a35, 0, y, s * 0.61, 1.22, 0.134, 0.074);
    }
    box(bed, maple, s * 0.582, 0.58, 0, 0.101, 0.062, 1.29);
    box(bed, maple, 0, 0.58, s * 0.609, 1.25, 0.062, 0.095);
    for (const end of sides) {
      const x = s * 0.55,
        z = end * 0.59;
      box(bed, walnut, x, 0.339, z, 0.131, 0.61, 0.135);
      soft(bed, brass, x, 0.617, z, 0.145, 0.078, 0.155);
      for (const y of [0.171, 0.5]) {
        box(bed, iron, x, y, z, 0.136, 0.083, 0.15);
        oval(bed, brass, x, y, end * 0.668, 0.031, 0.031, 0.019);
      }
    }
    // Shafts pass beside the hips, with wrapped grips and brass stops.
    box(bed, walnut, s * 0.501, 0.052, 0.625, 0.092, 0.097, 2.334);
    box(bed, maple, s * 0.501, 0.088, 1.06, 0.098, 0.036, 0.83);
    soft(bed, 0x633629, s * 0.501, 0.052, gripZ, 0.123, 0.121, 0.327);
    for (let j = -2; j <= 2; j++)
      box(
        bed,
        0x9c5232,
        s * 0.501,
        0.052,
        gripZ + j * 0.048,
        0.125,
        0.126,
        0.014,
      ).rotation.x = 0.11;
    for (const z of [gripZ - 0.16, gripZ + 0.16])
      soft(bed, brass, s * 0.501, 0.052, z, 0.14, 0.142, 0.042);
    box(bed, walnut, s * 0.5, -0.131, 0.785, 0.091, 0.399, 0.099);
    box(bed, iron, s * 0.5, -0.315, 0.785, 0.103, 0.066, 0.135);
  }
  // A wax-sealed letter marks the back of the delivery cart.
  soft(bed, teal, 0, 0.367, -0.668, 0.602, 0.418, 0.064);
  soft(bed, linen, 0, 0.37, -0.709, 0.435, 0.267, 0.028);
  for (const s of sides)
    box(
      bed,
      0xbb7136,
      s * 0.098,
      0.418,
      -0.727,
      0.247,
      0.021,
      0.014,
    ).rotation.z = s * 0.56;
  oval(bed, 0xda3d25, 0, 0.354, -0.746, 0.069, 0.069, 0.022);
  cargo(bed);
  bake(bed);

  const marker = group(scene);
  for (const s of sides) {
    soft(marker, 0x924619, s * 0.116, 0, 0, 0.326, 0.141, 0.104).rotation.z =
      s * 0.62;
    soft(
      marker,
      0xffdf59,
      s * 0.116,
      0.043,
      0.027,
      0.33,
      0.119,
      0.115,
    ).rotation.z = s * 0.62;
  }
  bake(marker, { cast: false, receive: false });
  const grips = sides.map(() => new T.Vector3());
  return (cart, p, time, camera, near) => {
    const { x, z, yaw, lift } = cart;
    const dx = Math.cos(yaw) * track,
      dz = -Math.sin(yaw) * track;
    const left = ground(x - dx, z - dz),
      right = ground(x + dx, z + dz);
    const slope =
      (ground(x + 0.25 * Math.sin(yaw), z + 0.25 * Math.cos(yaw)) -
        ground(x - 0.25 * Math.sin(yaw), z - 0.25 * Math.cos(yaw))) *
      2;
    const y = radius * Math.hypot(1, slope) + (left + right) / 2 + 0.012;
    axle.position.set(x, y, z);
    axle.rotation.set(0, yaw, Math.atan2(right - left, 2 * track), "YZX");
    const under = ground(x + Math.sin(yaw) * 0.785, z + Math.cos(yaw) * 0.785);
    const parked = Math.atan2(y - 0.348 - under, 0.785);
    const rise = ground(p.x, p.z) + gripHeight - y;
    const raised =
      Math.atan2(0.052, gripZ) -
      Math.asin(
        T.MathUtils.clamp(rise / Math.hypot(0.052, gripZ), -0.95, 0.95),
      );
    // Keep the yoke nearly level across a side slope as the axle tilts.
    bed.rotation.set(
      T.MathUtils.lerp(parked, raised, lift),
      0,
      -axle.rotation.z * 0.7 * lift,
      "ZXY",
    );
    for (let i = 0; i < 2; i++) {
      wheels[i].rotation.x = cart.wheels[i];
      if (lift > 0)
        bed.localToWorld(grips[i].set(sides[i] * 0.501, 0.052, gripZ));
    }
    marker.visible = !cart.held && !near && Math.hypot(p.x - x, p.z - z) < 13;
    marker.quaternion.copy(camera.quaternion);
    marker.position.set(x, y + 1.23 + 0.074 * Math.sin(time * 3.6), z);
    return grips;
  };
}
