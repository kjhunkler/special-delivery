import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Build solid shapes in joint-local space. bake() turns all rigid details on
// the same joint into a single, vertex-colored draw, leaving child joints free.
export function group(parent, x = 0, y = 0, z = 0) {
  const joint = new T.Group();
  joint.position.set(x, y, z);
  parent.add(joint);
  return joint;
}
const paint = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.85,
});
const cube = new T.BoxGeometry();
const rounded = new RoundedBoxGeometry(1, 1, 1, 1, 0.18);
const globe = new T.SphereGeometry(1, 14, 10);
const poly = new T.DodecahedronGeometry(1, 0);
export function piece(
  parent,
  geometry,
  tint,
  x = 0,
  y = 0,
  z = 0,
  w = 1,
  h = 1,
  d = 1,
) {
  const mesh = new T.Mesh(geometry, paint);
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  mesh.userData.tint = tint;
  parent.add(mesh);
  return mesh;
}
export const oval = (o, c, ...dims) => piece(o, globe, c, ...dims);
export const rock = (o, c, ...dims) => piece(o, poly, c, ...dims);
export const box = (o, c, ...dims) => piece(o, cube, c, ...dims);
export const soft = (o, c, ...dims) => piece(o, rounded, c, ...dims);
const cylinders = new Map();
export function cone(o, c, x, y, z, radius, height, top = 0, n = 10) {
  const key = n + ":" + top;
  if (!cylinders.has(key))
    cylinders.set(key, new T.CylinderGeometry(top, 1, 1, n));
  return piece(o, cylinders.get(key), c, x, y, z, radius, height, radius);
}

function rings(count, sides, at) {
  const pos = [],
    index = [];
  for (let i = 0; i < count; i++)
    for (let k = 0; k < sides; k++) {
      pos.push(...at(i, (2 * Math.PI * k) / sides));
      if (i === 0) continue;
      const a = (i - 1) * sides + k,
        b = (i - 1) * sides + ((k + 1) % sides);
      index.push(a, b, a + sides, b, b + sides, a + sides);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}
// Horizontal cross sections, bottom to top: height, width radius, depth radius, forward offset.
export function form(parent, color, profile, sides = 20) {
  const geo = rings(profile.length, sides, (i, a) => {
    const [y, w, d = w, z = 0] = profile[i];
    return [Math.sin(a) * w, y, Math.cos(a) * d + z];
  });
  return piece(parent, geo, color);
}
// Taper a lock of hair, seam or branch along a 3D spline.
export function sweep(parent, color, points, radii, segments = 9, sides = 8) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const { normals, binormals } = curve.computeFrenetFrames(segments, false);
  const geo = rings(segments + 1, sides, (i, a) => {
    const t = i / segments,
      u = t * (radii.length - 1),
      k = Math.floor(u);
    const r = T.MathUtils.lerp(radii[k], radii[k + 1] ?? radii[k], u - k);
    return curve
      .getPointAt(t)
      .addScaledVector(normals[i], r * Math.cos(a))
      .addScaledVector(binormals[i], r * Math.sin(a))
      .toArray();
  });
  return piece(parent, geo, color);
}

export function bake(joint, { cast = true, receive = true } = {}) {
  const parts = joint.children.filter((m) => m.isMesh);
  if (!parts.length) return;
  let vertices = 0,
    indices = 0;
  for (const { geometry: g } of parts) {
    vertices += g.attributes.position.count;
    indices += g.index?.count ?? g.attributes.position.count;
  }
  const positions = new Float32Array(vertices * 3),
    normals = new Float32Array(vertices * 3),
    colors = new Float32Array(vertices * 3);
  const faces =
    vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
  const v = new T.Vector3(),
    tint = new T.Color(),
    matrix = new T.Matrix3();
  let offset = 0,
    cursor = 0;
  for (const mesh of parts) {
    mesh.updateMatrix();
    const {
      index,
      attributes: { position, normal },
    } = mesh.geometry;
    matrix.getNormalMatrix(mesh.matrix);
    tint.set(mesh.userData.tint);
    for (let i = 0; i < position.count; i++) {
      const j = (offset + i) * 3;
      v.fromBufferAttribute(position, i)
        .applyMatrix4(mesh.matrix)
        .toArray(positions, j);
      v.fromBufferAttribute(normal, i)
        .applyNormalMatrix(matrix)
        .toArray(normals, j);
      tint.toArray(colors, j);
    }
    for (let i = 0; i < (index?.count ?? position.count); i++)
      faces[cursor++] = offset + (index ? index.getX(i) : i);
    offset += position.count;
  }
  const geometry = new T.BufferGeometry();
  for (const [name, data] of [
    ["position", positions],
    ["normal", normals],
    ["color", colors],
  ])
    geometry.setAttribute(name, new T.BufferAttribute(data, 3));
  geometry.setIndex(new T.BufferAttribute(faces, 1));
  const batch = new T.Mesh(geometry, paint);
  batch.castShadow = cast;
  batch.receiveShadow = receive;
  joint.remove(...parts);
  joint.add(batch);
  return batch;
}
