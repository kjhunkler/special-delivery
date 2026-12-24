import * as T from "three";
import { bake, cone, piece } from "../model.js";
import { disc } from "./details.js";

const pi = Math.PI,
  sides = [-1, 1];
export const leaf = new T.OctahedronGeometry();
const pumpkin = new T.IcosahedronGeometry();

// Repeat a crop model, including each coloured vegetable and leaf, with
// one draw per bed. The sphere around the bed lets the camera cull it.
export function sow(parent, build, place, { cast = true } = {}) {
  const root = new T.Group();
  build(root);
  const matrices = [];
  place((x, z, yaw = 0, scale = 1) => {
    const m = new T.Matrix4().makeRotationY(yaw);
    m.scale(new T.Vector3(scale, scale, scale));
    m.setPosition(x, 0, z);
    matrices.push(m);
  });
  const mesh = bake(root);
  const rows = new T.InstancedMesh(
    mesh.geometry,
    mesh.material,
    matrices.length,
  );
  matrices.forEach((matrix, i) => rows.setMatrixAt(i, matrix));
  rows.computeBoundingSphere();
  rows.castShadow = cast;
  rows.receiveShadow = true;
  parent.add(rows);
  return rows;
}

export function sunflower(o) {
  cone(o, 0x55802c, 0, 0.662, 0, 0.047, 1.36, 0.82, 5);
  for (const s of sides)
    piece(
      o,
      leaf,
      s > 0 ? 0x448235 : 0x69a620,
      0.16 * s,
      0.72 + 0.174 * s,
      0,
      0.127,
      0.333,
      0.11,
    ).rotation.z = -s * 1.12;
  for (let i = 0; i < 11; i++) {
    const a = (i * 2 * pi) / 11;
    piece(
      o,
      leaf,
      i % 2 ? 0xffd51b : 0xffab17,
      0.26 * Math.sin(a),
      1.302 + 0.26 * Math.cos(a),
      0,
      0.114,
      0.19,
      0.076,
    ).rotation.z = -a;
  }
  disc(o, 0x763716, 0, 1.302, 0.026, 0.218, 0.187, 10);
  disc(o, 0x9b511d, 0, 1.302, 0.128, 0.159, 0.046, 8);
}

export function wheat(o) {
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.138,
      h = 1 + 0.112 * i;
    piece(o, leaf, 0xc78f26, x, h * 0.434, 0, 0.037, h * 0.55, 0.043);
    piece(
      o,
      leaf,
      i ? 0xffc832 : 0xffdf5a,
      x,
      h * 0.933,
      0,
      0.097,
      0.247,
      0.072,
    ).rotation.z = -i * 0.259;
    piece(
      o,
      leaf,
      0xdda123,
      x + 0.097,
      h * 0.485,
      0,
      0.047,
      0.25,
      0.07,
    ).rotation.z = -0.59;
  }
}

export function carrots(o) {
  for (let j = 0; j < 6; j++) {
    const a = (j * pi) / 3;
    piece(
      o,
      leaf,
      j % 2 ? 0x498b3a : 0x78b532,
      0.235 * Math.sin(a),
      0.19,
      0.235 * Math.cos(a),
      0.125,
      0.128,
      0.264,
    ).rotation.y = a;
  }
  cone(o, 0xf37318, 0, 0.216, 0, 0.146, 0.332, 1.565, 7);
  for (let i = -1; i <= 1; i++)
    piece(
      o,
      leaf,
      i ? 0x66a531 : 0x468434,
      i * 0.078,
      0.511,
      0,
      0.088,
      0.27,
      0.074,
    ).rotation.z = -i * 0.469;
}

export function pumpkins(o) {
  for (let j = 0; j < 5; j++) {
    const a = (j * 2 * pi) / 5;
    piece(
      o,
      leaf,
      j % 2 ? 0x38783f : 0x679927,
      0.326 * Math.sin(a),
      0.133,
      0.326 * Math.cos(a),
      0.161,
      0.087,
      0.305,
    ).rotation.y = a;
    piece(
      o,
      pumpkin,
      j % 2 ? 0xff9311 : 0xfa6614,
      0.184 * Math.sin(a),
      0.396,
      0.184 * Math.cos(a),
      0.241,
      0.278,
      0.268,
    );
  }
  cone(o, 0x457539, 0, 0.704, 0, 0.073, 0.222, 0.67, 6).rotation.z = 0.27;
}

export function corn(o) {
  cone(o, 0x6b9a32, 0, 0.84, 0, 0.058, 1.68, 0.5, 5);
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4,
      y = 0.38 + i * 0.25;
    const blade = piece(
      o,
      leaf,
      i % 2 ? 0x4b8d35 : 0x83b83b,
      0.24 * Math.sin(a),
      y,
      0.24 * Math.cos(a),
      0.075,
      0.036,
      0.34,
    );
    blade.rotation.order = "YXZ";
    blade.rotation.set(-0.55, a, 0);
  }
  for (const s of sides) {
    piece(o, leaf, 0xffcf38, s * 0.12, 1.02 + s * 0.14, 0.04, 0.09, 0.24, 0.09);
    piece(o, leaf, 0x9cc654, s * 0.14, 0.9 + s * 0.14, 0.04, 0.11, 0.17, 0.1);
  }
  piece(o, leaf, 0xf0c25b, 0, 1.79, 0, 0.08, 0.24, 0.08);
}

// A handful of blossoms with the colours mixed inside one model.
export function wildflowers(o) {
  const colors = [0xff6fa3, 0xffc933, 0xb079e8, 0xfff3da];
  for (let i = 0; i < 4; i++) {
    const x = 0.27 * Math.sin(i * 1.7),
      z = 0.27 * Math.cos(i * 1.7),
      h = 0.36 + 0.09 * (i % 3);
    piece(o, leaf, 0x5f9c35, x, h * 0.5, z, 0.03, h * 0.5, 0.03);
    piece(o, leaf, 0x7db840, x + 0.08, h * 0.35, z, 0.1, 0.04, 0.05);
    piece(o, leaf, colors[i], x, h, z, 0.15, 0.05, 0.15).rotation.y = i;
    piece(
      o,
      leaf,
      i === 1 ? 0xa35a1c : 0xffb21f,
      x,
      h + 0.04,
      z,
      0.06,
      0.05,
      0.06,
    );
  }
}

export function tuft(o) {
  for (const s of sides)
    piece(
      o,
      leaf,
      s > 0 ? 0x6cae36 : 0x4b8d39,
      0.061 * s,
      0.096,
      0,
      0.067,
      0.171,
      0.071,
    ).rotation.z = -0.38 * s;
}

export function pine(o) {
  cone(o, 0x834122, 0, 0.19, 0, 0.043, 0.41, 0.83, 5);
  for (let j = 0; j < 3; j++)
    cone(
      o,
      [0x226549, 0x277c51, 0x44924b][j],
      0,
      0.377 + 0.194 * j,
      0,
      0.244 - j * 0.049,
      0.49,
      0,
      6,
    );
}
