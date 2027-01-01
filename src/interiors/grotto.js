import * as T from "three";
import { group, rock, bake, box } from "../model.js";

export function makeGrotto() {
  const scene = new T.Scene();
  scene.background = new T.Color(0x12304e);
  scene.add(new T.HemisphereLight(0xa9ffff, 0x9984cd, 2));
  const glow = new T.PointLight(0x47edff, 32, 12);
  glow.position.set(0, 2, 2);
  scene.add(glow);
  const floor = group(scene);
  rock(floor, 0x446784, 0, -0.53, 0, 6, 0.55, 6);
  box(floor, 0x4aceea, 0, 0, 4.4, 2.4, 0.06, 1.6);
  bake(floor);
  const walls = [];
  const opening = group(scene, 0, 0, -4.5);
  for (let i = 0; i < 11; i++) {
    const a = (i - 5) * 0.3;
    rock(
      opening,
      0x8972e3,
      1.68 * Math.sin(a),
      3.15 * Math.cos(a),
      0,
      0.39,
      0.5,
      0.51,
    );
  }
  bake(opening);
  const shaft = new T.Mesh(
    new T.CircleGeometry(1.48, 24),
    new T.MeshBasicMaterial({ color: 0x391878 }),
  );
  shaft.position.set(0, 0, -4.47);
  shaft.scale.y = 2;
  scene.add(shaft);
  for (let i = 1; i < 20; i++) {
    if (Math.abs(i - 10) < 2) continue;
    const a = (i * Math.PI) / 10,
      x = 5 * Math.sin(a),
      z = 5 * Math.cos(a);
    const wall = group(scene, x, 0, z);
    rock(wall, i % 2 ? 0x314564 : 0x253b5b, 0, 1, 0, 1.35, 3 + (i % 3), 1.3);
    for (let j = -1; j <= 1; j++) {
      const gem = new T.Mesh(
        new T.OctahedronGeometry(),
        new T.MeshStandardMaterial({
          color: 0x8ceaff,
          emissive: i % 2 ? 0x15718c : 0x512b86,
          flatShading: true,
        }),
      );
      gem.position.set(-x * 0.26 + j * 0.31, 0.55, -z * 0.26);
      gem.scale.set(0.24, 1.2 - 0.55 * Math.abs(j), 0.24);
      gem.rotation.z = j * -0.38;
      wall.add(gem);
    }
    walls.push(wall);
  }
  return {
    scene,
    spawn: { x: 0, z: 2.6 },
    exit: { x: 0, z: 4.4 },
    leaving: (p) => p.z > 4 && Math.abs(p.x) < 1.1,
    clear(p) {
      if (p.z > 3 && Math.abs(p.x) < 1.1) {
        p.z = Math.min(p.z, 4.25);
        return;
      }
      const k = Math.max(1, Math.hypot(p.x, p.z) / 3.45);
      p.x /= k;
      p.z /= k;
    },
    update(camera, time, p) {
      glow.intensity = 34 + 5 * Math.sin(time * 2);
      for (const wall of walls)
        wall.visible =
          wall.position.x * (camera.position.x - p.x) +
            wall.position.z * (camera.position.z - p.z) <
          12;
    },
  };
}
