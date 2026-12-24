import * as T from "three";

// Small, hand-drawn signs rise and settle with the gestures. They share
// textures and respect scene depth, so they don't show through buildings.
const art = {
  heart: [
    "#ff4964",
    "M49 84C37 73 9 54 9 33C9 9 37 7 49 26C64 5 90 13 90 34C90 54 65 73 49 84Z",
    "M21 35Q21 24 32 24",
  ],
  star: [
    "#ffbf26",
    "M50 7L62 34L92 38L70 59L76 88L50 74L24 88L30 59L8 38L38 34Z",
    "M32 45L45 42L51 29",
  ],
  note: [
    "#32dad2",
    "M32 26L81 12V62C81 80 50 84 50 68C50 59 57 54 69 55V34L44 41V73C44 92 12 95 12 79C12 70 21 65 32 66Z",
    "M42 30L71 22",
  ],
  surprise: [
    "#ff8636",
    "M37 18Q37 4 50 6Q64 5 63 18L57 55Q50 63 43 55ZM40 79A10 10 0 1 0 60 79A10 10 0 1 0 40 79",
    "M46 17L47 32",
  ],
  thought: [
    "#71cfff",
    "M19 27C29 0 81 3 81 31C81 51 58 50 57 61L40 61C37 40 63 43 61 30C60 23 45 21 36 35ZM39 80A10 10 0 1 0 59 80A10 10 0 1 0 39 80",
    "M34 22Q45 12 59 17",
  ],
  bubbles: [
    "#aae7ff",
    "M20 75A9 9 0 1 0 38 75A9 9 0 1 0 20 75M35 34A25 25 0 1 0 85 34A25 25 0 1 0 35 34",
    "M46 34Q46 22 58 20",
  ],
  sparkle: [
    "#ffdb36",
    "M39 9Q44 40 68 47Q46 52 39 86Q33 54 9 47Q33 40 39 9ZM77 11L81 20L90 24L81 28L77 38L73 28L65 24L73 20ZM73 61L78 72L88 76L78 80L73 90L69 80L59 76L69 72Z",
    "M35 46L39 42",
  ],
};

const symbols = {
  wave: "heart",
  shy: "heart",
  laugh: "heart",
  dance: "note",
  clap: "note",
  cheer: "star",
  salute: "star",
  bow: "sparkle",
  wink: "sparkle",
  ponder: "thought",
  startle: "surprise",
  doze: "bubbles",
};
const maps = new Map();
function texture(symbol) {
  if (maps.has(symbol)) return maps.get(symbol);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const c = canvas.getContext("2d");
  c.scale(1.28, 1.28);
  c.lineJoin = c.lineCap = "round";
  const [color, shape, shine] = art[symbol];
  const path = new Path2D(shape);
  c.strokeStyle = "#492539";
  c.lineWidth = 12;
  c.stroke(path);
  c.strokeStyle = "#fff5cd";
  c.lineWidth = 7;
  c.stroke(path);
  c.fillStyle = color;
  c.fill(path);
  c.strokeStyle = "#fffadf";
  c.lineWidth = 5;
  c.stroke(new Path2D(shine));
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  maps.set(symbol, map);
  return map;
}

export function makeSign(hero, root, crown) {
  const material = new T.SpriteMaterial({ depthWrite: false });
  const sprite = new T.Sprite(material);
  sprite.visible = false;
  hero.add(sprite);
  return (r, distance) => {
    const t = r.progress;
    const symbol = symbols[r.gesture];
    sprite.visible =
      !!symbol &&
      distance < (r.attention > 0 && !r.partner ? 17 : 7) &&
      t > 0.1 &&
      t < 0.84 &&
      !r.next;
    if (!sprite.visible) return;
    if (typeof document !== "undefined") material.map = texture(symbol);
    const { smoothstep } = T.MathUtils;
    const pop = smoothstep(t, 0.1, 0.24) * smoothstep(0.84 - t, 0, 0.18);
    const size = (0.77 + 0.18 * Math.sin(t * Math.PI * 4)) * pop;
    sprite.scale.set(size / r.person.width, size, 1);
    const hop = Math.max(0, root.position.y - 0.92);
    sprite.position.y =
      crown + hop + 0.48 + 0.26 * t + 0.065 * Math.sin(t * 15);
    material.rotation = 0.19 * Math.sin(10 * t);
    material.opacity = pop;
  };
}
