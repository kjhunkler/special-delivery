import { MathUtils } from "three";

// The castle stands on a rise at the north end of town. The market,
// homes, fountain and perimeter streets have level foundations.
export function ground(x, z) {
  if (z >= -21 || Math.abs(x) >= 23) return 0;
  const { smoothstep } = MathUtils;
  const start = 21 + 4.25 * smoothstep(Math.abs(x), 12.6, 17);
  return (
    2.35 *
    smoothstep(-z, start, 31) *
    (1 - smoothstep(Math.abs(x), 15, 23)) *
    (1 - smoothstep(-z, 38, 42))
  );
}

export function constrainWalls(p, radius = 0.4) {
  const edge = 42 - radius;
  // The tower bases on either side form a short passage. At both ends a
  // traveller outside the opening slides along the wall instead of
  // snapping through.
  const side = Math.sign(p.x),
    x = Math.abs(p.x);
  if (x > edge) {
    const width = 2.45 - radius;
    const far = 45.325 + radius;
    if (x >= far) return;
    const overlap = Math.abs(p.z) - width;
    if (overlap <= 0) return;
    if (overlap < Math.min(x - edge, far - x)) {
      p.z = Math.sign(p.z) * width;
      return;
    }
    if (x > (edge + far) * 0.5) {
      p.x = side * far;
      return;
    }
  }
  p.x = MathUtils.clamp(p.x, -edge, edge);
  p.z = MathUtils.clamp(p.z, -edge, edge);
  // A unit of clearance along the 45-degree faces is sqrt(2) in x+z.
  const extra = Math.abs(p.x) + Math.abs(p.z) - 66 + Math.SQRT2 * radius;
  if (extra > 0) {
    p.x -= (Math.sign(p.x) * extra) / 2;
    p.z -= (Math.sign(p.z) * extra) / 2;
  }
}
