// A grassy rise on the castle road. Keep the first few steps flat and
// taper the sides to meet the outer meadow without an abrupt edge.
export function ground(x, z) {
  const u = Math.abs(z + 9) / 7.5;
  const v = Math.max(0, Math.abs(x) - 5) / 10;
  if (u >= 1 || v >= 1) return 0;
  return 0.5 * (1 + Math.cos(Math.PI * u)) * (1 + Math.cos(Math.PI * v));
}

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

export function clearRails(p, radius = 0.38) {
  if (p.y > 0.94) return;
  for (const [a, b] of rails) {
    if (
      p.z > a.z + radius ||
      p.z < b.z - radius ||
      Math.abs(a.x - p.x) > radius + 0.44
    )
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
    if (d < radius) {
      if (d < 0.001) p.x += radius;
      else {
        p.x += x * (radius / d - 1);
        p.z += z * (radius / d - 1);
      }
    }
  }
}
