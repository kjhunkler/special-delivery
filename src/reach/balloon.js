import { hangar } from "./glider.js";
import * as T from "three";
import { group, box, cone, rock, bake, piece } from "../model.js";
import { dock, port, castles, height } from "./flights.js";
const red = 0xdb4137,
  cream = 0xfff1c3,
  gold = 0xffbc2b,
  wood = 0x833d27,
  blue = 0x145675;
const { sin, cos, PI } = Math;
function balloon(parent) {
  const o = group(parent);
  // Sew alternating gores over a tapered gas envelope.
  const bands = [
    [4.5, 0.92],
    [5.3, 1.24],
    [7, 2.7],
    [8.8, 3.57],
    [10.3, 3.86],
    [11.8, 3.52],
    [13.1, 2.65],
    [14, 1.33],
    [14.24, 0],
  ];
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8,
      vertices = [];
    function point(j, t) {
      const [y, r] = bands[j];
      const f = a + (t * PI) / 8;
      return [r * sin(f), y, r * cos(f)];
    }
    for (let j = 0; j < bands.length - 1; j++)
      for (const l of [0, 0.5]) {
        const u = point(j, l),
          v = point(j, l + 0.5),
          w = point(j + 1, l + 0.5),
          q = point(j + 1, l);
        vertices.push(...u, ...v, ...w, ...u, ...w, ...q);
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    g.computeVertexNormals();
    piece(o, g, i % 2 ? cream : red);
  }
  cone(o, gold, 0, 4.64, 0, 1.08, 0.36, 1, 16);
  cone(o, blue, 0, 4.4, 0, 0.95, 0.2, 1, 16);
  cone(o, gold, 0, 14, 0, 1.39, 0.32, 0.52, 16);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      box(o, wood, s * 0.77, 2.55, t * 0.77, 0.059, 4, 0.059);
      rock(o, cream, s * 0.92, 0.54, t * 0.62, 0.23, 0.34, 0.17);
    }
  for (let i = 0; i < 6; i++)
    box(
      o,
      i === 5 ? gold : i % 2 ? 0xa45528 : 0xcb7638,
      0,
      0.075 + i * 0.142,
      0,
      1.77,
      0.142,
      1.77,
    );
  for (const s of [-1, 1]) {
    box(o, wood, s * 0.63, 0.46, 0, 0.11, 0.9, 1.79);
    box(o, wood, 0, 0.46, s * 0.63, 1.79, 0.9, 0.11);
  }
  cone(o, blue, 0, 3.32, 0, 0.43, 0.23, 1.2);
  bake(o);
  const flame = group(o, 0, 3.45);
  cone(flame, gold, 0, 0.76, 0, 0.41, 1.63);
  cone(flame, cream, 0, 0.46, 0, 0.46, 0.94);
  bake(flame).material = new T.MeshBasicMaterial({ vertexColors: true });
  return { o, flame };
}
function star(o) {
  const path = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.51 : 1,
      a = (i * PI) / 5;
    path[i ? "lineTo" : "moveTo"](r * sin(a), r * cos(a));
  }
  path.closePath();
  piece(
    o,
    new T.ExtrudeGeometry(path, {
      depth: 0.18,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 1,
    }),
    gold,
  );
  rock(o, cream, 0, 0, 0.24, 0.27, 0.27, 0.13);
  bake(o).material = new T.MeshBasicMaterial({ vertexColors: true });
}
export function airfield(root) {
  const wing = hangar(root);
  const { o, flame } = balloon(root);
  const stars = castles.map((c) => {
    const obj = group(root, c.prize.x, 0, c.prize.z);
    star(obj);
    return obj;
  });
  const pad = group(root, port.x, 0, port.z);
  cone(pad, wood, 0, 0.03, 0, 2.35, 0.08, 1, 16);
  cone(pad, gold, 0, 0.08, 0, 2.1, 0.04, 1, 16);
  cone(pad, blue, 0, 0.105, 0, 1.88, 0.04, 1, 16);
  bake(pad);
  return (p, time, f) => {
    wing(p, f);
    const c = f.here,
      at = f.moving ? p : dock(c);
    o.position.set(at.x, f.moving ? f.alt : height(c, time) + 0.12, at.z);
    o.rotation.z = 0.023 * sin(time * 2);
    flame.scale.y = (f.moving ? 1.28 : 0.72) + 0.17 * sin(time * 16);
    stars.forEach((s, i) => {
      s.visible = !(f.stamps & (1 << i));
      s.rotation.y = time * 1.6;
      s.position.y = height(castles[i], time) + 1.83 + 0.22 * sin(time * 3);
    });
  };
}
