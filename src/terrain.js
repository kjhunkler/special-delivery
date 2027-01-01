import { MathUtils } from "three";
import { inMine, prismHeight } from "./wild/prism-map.js";
import { slope } from "./peaks/slopes.js";

// The north passage sits alongside the keep instead of passing through it.
export const lotusGateX = 19;

// The castle stands on a rise at the north end of town. The market,
// homes, fountain and perimeter streets have level foundations. South of
// the sun gate the land climbs into the mountains.
export function ground(x, z) {
  // The deep roads are level, far off to the east.
  if (inMine(x)) return prismHeight(z);
  if (x > 200) return 0;
  if (z > 42) {
    // Beyond the original cliffs, ease onto the high viaduct. Its
    // approaches descend gently toward the orchards and forest.
    const d2 = x * x + z * z;
    if (d2 <= 109 ** 2) return slope(x, z);
    const h = 5 * MathUtils.smoothstep(z, 68, 111);
    return d2 >= 119 ** 2
      ? h
      : MathUtils.lerp(
          slope(x, z),
          h,
          MathUtils.smoothstep(Math.sqrt(d2), 109, 119),
        );
  }
  if (z >= -21 || Math.abs(x) >= 23) return 0;
  const { smoothstep } = MathUtils;
  const start = 21 + 4.25 * smoothstep(Math.abs(x), 12.6, 17);
  return (
    2.35 *
    smoothstep(-z, start, 31) *
    (1 - smoothstep(Math.abs(x), 15, x > 0 ? lotusGateX + 1 : 23)) *
    (1 - smoothstep(-z, 38, 42))
  );
}

export function constrainWalls(p, radius = 0.4) {
  const edge = 42 - radius;
  // The tower bases on either side of a gate form a short passage. At both
  // ends a traveller outside the opening slides along the wall instead of
  // snapping through.
  const vertical = Math.abs(p.z) > Math.abs(p.x);
  const along = vertical ? "z" : "x",
    across = vertical ? "x" : "z";
  const side = Math.sign(p[along]),
    out = Math.abs(p[along]);
  if (out > edge) {
    const centre = vertical && side < 0 ? lotusGateX : 0;
    const width = 2.45 - radius;
    const far = 45.325 + radius;
    if (out >= far) return;
    const lateral = p[across] - centre;
    const overlap = Math.abs(lateral) - width;
    if (overlap <= 0) return;
    if (overlap < Math.min(out - edge, far - out)) {
      p[across] = centre + Math.sign(lateral) * width;
      return;
    }
    if (out > (edge + far) * 0.5) {
      p[along] = side * far;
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
