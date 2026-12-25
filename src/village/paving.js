import * as T from "three";
import { ground, lotusGateX } from "../terrain.js";
import { bake, group, piece } from "../model.js";

// A small repeatable stone pattern replaces thousands of transparent seams
// and individual paving meshes. Generate it once, including mipmaps for iPad.
function cobbles() {
  const size = 512,
    data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size; i++)
    for (let j = 0; j < size; j++) {
      const row = i >> 5,
        offset = j + 32 * (row % 2);
      const x = Math.abs((offset % 64) - 31.5),
        y = Math.abs((i % 32) - 15.5);
      const k = (row * 17 + ((offset >> 6) % 8) * 7 + row * row) % 19;
      const d = Math.min(32 - x, 16 - y, (44 - (k % 5) - x - y) * 0.707);
      const light =
        d <= 0.85 ? 184 : d < 1.8 ? (i % 32 < 16 ? 254 : 205) : 235 + k;
      data.set([light, light, light, 255], (i * size + j) * 4);
    }
  const map = new T.DataTexture(data, size, size);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

const path = 0xebc99e,
  square = 0xf4d7ad,
  gutter = 0xad8779,
  edge = 0xf3ce8b,
  lane = 0xd9b89e,
  court = 0xd4ab8b;
function tint(x, z) {
  // Teal and gold bands lead across the castle road and down the far side
  // of the hill to the offset northern gate. No extra draw calls.
  if (x > 3 && z < -24) {
    const d = Math.min(
      Math.hypot(Math.max(0, x - lotusGateX), z + 27),
      Math.hypot(x - lotusGateX, Math.max(0, z + 27)),
    );
    if (d < 2) return path;
    if (d < 2.5) return 0x328885;
    if (d < 3) return edge;
  }
  // Broad, patterned courts replace the narrow gate lanes. The east
  // uses warm harvest tiles and the western well has cool slate edges.
  if (Math.abs(x) > 27 && Math.abs(z) < 9) {
    const d = Math.hypot(Math.abs(x) - 34.5, z);
    if (d < 6.8) {
      if (d > 5.9) return x > 0 ? 0xbc643a : 0x39777e;
      if (d > 5.2) return edge;
      return (Math.floor(x) + Math.floor(z)) % 2 ? 0xfce0ad : 0xeec68a;
    }
  }
  if (z > 1 && z < 26 && Math.abs(x) < 4 && Math.abs(x) > 2.5)
    return Math.floor(z) % 2 ? 0xcd784a : 0xf3b849;
  x = Math.abs(x);
  const y = Math.abs(z);
  // Soft garden courts behind the inns and along the perimeter wall.
  if ((x > 38 && y > 4) || (y > 37 && x > 4) || (x + y > 60 && y > 24))
    return 0;
  if (
    (x >= 24 && x < 31 && Math.abs(y - 9) < 2) ||
    (x >= 25 && x < 30 && Math.abs(y - 26) < 2)
  )
    return 0;
  if (x >= 16 && x < 23 && ((y > 26 && z < 0) || y > 35)) return 0;
  if (
    (x > 8 && x <= 13 && y > 3 && y < 7) ||
    (x > 9 && x <= 13 && z >= 8 && z < 25)
  )
    return 0;
  const market = Math.max(x - 11, Math.abs(z + 10) - 7);
  const fountain = Math.hypot(x, z - 13.35) - 6;
  if (market < 0 || fountain < 0) {
    const d = Math.min(market, fountain);
    return d > -0.6 && x > 3 ? edge : square;
  }
  if (z < -29 && x < 15) return y < 30 && x >= 3 ? gutter : square;
  const d = Math.min(
    x - 0.5,
    y - 1,
    Math.abs(x - 14.5) + 0.5,
    Math.abs(x - 27.5) + 0.5,
    Math.abs(y - 27) + 0.5,
  );
  if (d < 2.5) return path;
  if (d < 3) return gutter;
  if (d < 3.5) return edge;
  return x > 29 || z > 29 ? court : lane;
}

export function makePaving(scene) {
  const stone = [],
    green = [],
    color = [],
    uv = [];
  const hue = new T.Color();
  function cell(x, z, w) {
    const c = tint(x + w * 0.5, z + w * 0.5);
    hue.set(c || 0x98b746);
    const list = c ? stone : green;
    for (const [u, v] of [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ]) {
      const a = x + u * w,
        b = z + v * w;
      list.push(a, ground(a, b), b);
      if (c) {
        color.push(hue.r, hue.g, hue.b);
        uv.push(a / 6.4, -b / 6.4);
      }
    }
  }
  for (let x = -44; x < 44; x++)
    for (let z = -44; z < 44; z++) {
      if (
        x >= 42 ||
        x < -42 ||
        z >= 42 ||
        (z < -42 && Math.abs(x + 0.5 - lotusGateX) < 3) ||
        Math.abs(x + 0.5) + Math.abs(z + 0.5) > 69
      )
        continue;
      if (z < -21 && Math.abs(x + 0.5) < 23)
        for (let j = 0; j < 4; j++)
          cell(x + 0.5 * (j % 2), z + 0.5 * Math.floor(j / 2), 0.5);
      else cell(x, z, 1);
    }
  for (const data of [stone, green]) {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(data, 3));
    if (data === stone) {
      geo.setAttribute("color", new T.Float32BufferAttribute(color, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    }
    geo.computeVertexNormals();
    const mesh = new T.Mesh(
      geo,
      new T.MeshStandardMaterial(
        data === stone
          ? { map: cobbles(), vertexColors: true, roughness: 1 }
          : { color: 0x92b849 },
      ),
    );
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  const inlay = group(scene);
  // Small garden details stay in the same static draw as the inlays.
  const leaf = new T.OctahedronGeometry(1);
  for (let i = 1; i < 1350; i++) {
    const x = 41.9 * Math.sin(13.183 * i),
      z = 41.9 * Math.cos(8.855 * i);
    if (Math.abs(x) + Math.abs(z) > 65.5 || tint(x, z)) continue;
    const y = ground(x, z);
    for (const s of [-1, 1])
      piece(
        inlay,
        leaf,
        s === 1 ? 0x548733 : 0x68a62c,
        x + s * 0.057,
        y + 0.089,
        z,
        0.062,
        0.174,
        0.089,
      ).rotation.z = -s * 0.58;
    if (i % 3 === 0)
      piece(
        inlay,
        leaf,
        [0xffb72e, 0xfff8d4, 0xf77958, 0xc786e6][i % 4],
        x,
        y + 0.208,
        z,
        0.103,
        0.095,
        0.1,
      ).rotation.y = i;
  }
  const circle = new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2);
  for (const [r, y, c] of [
    [2.65, 0.005, 0xa57352],
    [2.49, 0.008, 0xeac17e],
    [2.32, 0.011, 0xf6dab0],
    [1.83, 0.014, 0xefad4a],
    [1.69, 0.017, 0x327173],
    [1.53, 0.02, 0x215266],
  ]) {
    piece(inlay, circle, c, 0, y, -10, r, 1, r);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    for (const side of [-1, 1]) {
      const shape = new T.Shape([
        new T.Vector2(),
        new T.Vector2(0.22 * side, 0.531),
        new T.Vector2(0, i % 2 ? 1.04 : 1.565),
      ]);
      piece(
        inlay,
        new T.ShapeGeometry(shape).rotateX(-Math.PI / 2),
        side > 0 ? 0xffe4a2 : 0xe49737,
        0,
        0.023,
        -10,
      ).rotation.y = a;
    }
  }
  for (const [r, y, c] of [
    [3.83, 0.004, 0xbd7f52],
    [3.68, 0.007, 0xffd891],
    [3.51, 0.01, 0x47a794],
    [3.34, 0.013, 0xfcd593],
    [3.18, 0.016, 0xf4d7b4],
  ])
    piece(inlay, circle, c, 0, y, 13.35, r, 1, r);
  bake(inlay, { cast: false });
  return inlay;
}
