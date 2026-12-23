// Leave gates open at the bend and halfway up the road. Shared by the
// collision solver and the mesh builder so a visible opening is passable.
export const rails = [];
for (const side of [-1, 1]) {
  const post = (i) => ({ x: side * (4.4 + Math.sin(i * 0.38)), z: 12 - 2 * i });
  for (let i = 0; i < 15; i++) {
    if (i === 5 || i === 6 || i === 11) continue;
    rails.push([post(i), post(i + 1)]);
  }
}

export function clearRails(p) {
  if (p.y > 0.94) return;
  for (const [a, b] of rails) {
    if (p.z > a.z + 0.38 || p.z < b.z - 0.38 || Math.abs(a.x - p.x) > 0.82)
      continue;
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const t = Math.min(
      1,
      Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz)),
    );
    const x = p.x - a.x - t * dx,
      z = p.z - a.z - t * dz,
      d = Math.hypot(x, z);
    if (d < 0.38) {
      if (d < 0.001) p.x += 0.38;
      else {
        p.x += x * (0.38 / d - 1);
        p.z += z * (0.38 / d - 1);
      }
    }
  }
}
