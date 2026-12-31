import * as T from "three";
import { group, box, rock, bake, piece } from "../model.js";
import { origin, extent, clearReach } from "./map.js";

const { sin, cos, PI } = Math;
const clamp = (v) => Math.min(1, Math.max(-1, v));
export const launchAngle = PI / 4;
export function launch(p, c, alt) {
  p.x = c.launch.x;
  p.z = c.launch.z;
  return { alt, heading: launchAngle, bank: 0, speed: 8, time: 0, tilt: 0 };
}
export function soar(g, p, dt, stick, dive) {
  g.time += dt;
  // The ramp clears the floating island before the pilot takes the controls.
  const free = Math.min(1, Math.max(0, (g.time - 0.8) * 3));
  const lerp = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k));
  g.tilt = lerp(g.tilt, clamp(dive) * free, 3.2);
  g.speed = lerp(g.speed, 10.8 + 3.4 * g.tilt, 2.6);
  g.bank = lerp(g.bank, clamp(stick) * 0.83 * free, 5);
  // Bank into a coordinated turn, with extra lift lost on tight turns.
  g.heading -= (dt * 12 * Math.tan(g.bank)) / g.speed;
  p.x += dt * g.speed * sin(g.heading);
  p.z += dt * g.speed * cos(g.heading);
  const descent =
    1.86 +
    1.3 * Math.max(0, g.tilt) +
    0.54 * Math.abs(g.bank) +
    0.32 * Math.min(0, g.tilt);
  g.alt = Math.max(0, g.alt - dt * (descent * free - 0.9 * (1 - free)));
  // Bend back toward the interior at the edge of the playable coastline.
  const offset = p.x - origin;
  if (Math.abs(offset) > extent - 16 || Math.abs(p.z) > extent - 16) {
    const angle = Math.atan2(-offset, -p.z) - g.heading;
    g.heading += clamp(Math.atan2(sin(angle), cos(angle)) * 4) * dt * 2.6;
  }
  if (g.alt < 7) clearReach(p, 0.65);
}
const navy = 0x153955,
  gold = 0xffae22,
  milk = 0xfff6d8;
const body = new T.MeshStandardMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  roughness: 0.76,
});
function wing(parent) {
  const o = group(parent);
  for (const s of [-1, 1]) {
    // Tensioned fabric between the swept leading edges and keel.
    const point = (t, u) => [
      s * (4.7 * t),
      2.68 - 0.41 * t + 0.23 * sin(u * PI),
      1.94 - 3.37 * t - u * (2.96 - 2.41 * t),
    ];
    for (let strip = 0; strip < 6; strip++) {
      const vertices = [];
      for (let j = 0; j < 8; j++) {
        const a = strip / 6,
          b = (strip + 1) / 6,
          c = j / 8,
          d = (j + 1) / 8;
        vertices.push(
          ...point(a, c),
          ...point(b, c),
          ...point(b, d),
          ...point(a, c),
          ...point(b, d),
          ...point(a, d),
        );
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
      g.computeVertexNormals();
      piece(o, g, [0xf6462d, gold, milk, 0x0ca5ae, 0x0a829b, navy][strip]);
    }
    const rod = box(o, navy, s * 2.35, 2.48, 0.255, 5.8, 0.095, 0.104);
    rod.rotation.set(0, s * 0.622, -s * 0.071, "YXZ");
    box(o, navy, s * 0.44, 1.93, 0.52, 0.06, 1.64, 0.06).rotation.z = s * 0.42;
    box(o, gold, s * 0.43, 1.2, 0.52, 0.25, 0.088, 0.09);
  }
  box(o, navy, 0, 2.61, 0.46, 0.099, 0.115, 3.13);
  box(o, navy, 0, 1.2, 0.52, 1.61, 0.068, 0.074);
  rock(o, gold, 0, 2.68, 1.94, 0.174, 0.14, 0.17);
  bake(o).material = body;
  return o;
}
export function hangar(root) {
  const o = wing(root);
  return (p, f) => {
    o.visible = f.up && !f.moving;
    if (!o.visible) return;
    const at = f.glide ? p : f.here.launch;
    o.position.set(at.x, f.alt, at.z);
    o.rotation.set(
      f.glide?.tilt * 0.15 || 0,
      f.glide?.heading ?? launchAngle,
      f.glide?.bank ?? 0,
      "YXZ",
    );
  };
}
