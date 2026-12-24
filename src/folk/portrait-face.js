import * as T from "three";
import { makeFace } from "../face.js";

// Like the courier, put the artwork *on* the skin. The spectacles, eyelids
// and moustache all follow the cheek at the same depth, even in profile.
function draw(c, { skin, hair, style, role }, mood) {
  const hex = (color) => "#" + color.toString(16).padStart(6, "0");
  const ink = skin < 0xc00000 ? "#1b1019" : "#301b24";
  const brows =
    "#" + new T.Color(hair).lerp(new T.Color(ink), 0.38).getHexString();
  const brush = [
    "guard",
    "smith",
    "baker",
    "woodcutter",
    "guide",
    "miner",
    "lamplighter",
  ].includes(role);
  const round = role === "child" || role === "potter";
  const specs = ["bun", "peaked", "wizard", "frog"].includes(style);
  const rosy = mood === "shy" || mood === "joy" || mood === "laugh";
  const gasp = mood === "surprise";
  const unsure = mood === "worried" || mood === "shy";
  const grin = mood === "joy" || mood === "laugh";

  function oval(x, y, w, h, color, angle = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    c.fill();
  }
  function curve(x, y, cx, cy, endX, endY, width, color = ink) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(cx, cy, endX, endY);
    c.stroke();
  }
  c.fillStyle = hex(skin);
  c.fillRect(-500, -500, 1000, 1000);

  if (style === "stubble") {
    for (let i = -6; i <= 6; i++) {
      const x = i * 41,
        y = 284 - i * i * 3;
      curve(x, y, x + 1, y - 8, x + 4, y - 16, 9, "#331c2d88");
    }
  }
  if (specs) curve(-77, 45, 0, 21, 77, 45, 15);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    oval(
      226,
      123,
      rosy ? 82 : 64,
      rosy ? 47 : 35,
      rosy ? "#ff6561aa" : "#ff7b6266",
    );
    if (style === "lotus") {
      oval(230, 118, 11, 21, "#ffdb77");
      oval(195, 125, 7, 8, "#fff7cd");
      oval(265, 125, 7, 8, "#fff7cd");
    }
    if (
      ["straw", "buns", "feather", "puff", "headlamp", "edelweiss"].includes(
        style,
      )
    ) {
      for (const [x, y] of [
        [199, 117],
        [244, 106],
        [231, 141],
      ])
        oval(x, y, 9, 9, "#632920b8");
    }

    const lift = gasp || (mood === "curious" && side === 1);
    const y = lift ? -135 : specs ? -109 : -83;
    const arch = unsure ? 32 : mood === "proud" ? -24 : 0;
    curve(
      93,
      y - arch,
      148,
      y - (lift ? 39 : 22),
      212,
      y + arch,
      brush ? 32 : 20,
      brows,
    );
    const x = round ? 161 : 150;
    if (mood === "laugh" || (mood === "wink" && side === -1)) {
      curve(x + 53, -12, x + 20, 14, x - 41, 32, 22);
      curve(x - 41, 32, x + 20, 34, x + 57, 52, 22);
    } else if (mood === "joy") {
      curve(x - 56, 44, x, -38, x + 56, 44, 25);
    } else if (["sleep", "blink", "proud"].includes(mood)) {
      curve(x - 48, 21, x, mood === "proud" ? 42 : 67, x + 48, 21, 18);
    } else {
      const h = gasp ? 64 : mood === "shy" ? 35 : round ? 54 : brush ? 39 : 48;
      const gaze =
        x - side * (mood === "shy" ? 27 : mood === "curious" ? -20 : 0);
      const eyeY = mood === "shy" ? 46 : 20;
      oval(gaze, eyeY, gasp ? 38 : round ? 33 : 26, h, ink);
      oval(gaze - side * 7, eyeY - h * 0.47, 12, 13, "#fff7da");
      if (["wreath", "braid", "wrap", "bob", "lotus"].includes(style))
        curve(
          gaze + 12,
          eyeY - 15,
          gaze + 33,
          eyeY - 13,
          gaze + 47,
          eyeY - 33,
          12,
        );
    }
    if (specs) {
      curve(239, 8, 270, 5, 329, -4, 15);
      oval(150, 30, 90, 87, "#fff2ba22");
      c.strokeStyle = ink;
      c.lineWidth = 16;
      c.stroke();
      curve(84, -10, 93, -31, 120, -39, 9, "#fff8da");
    }
    if (style === "bun") curve(255, 68, 278, 73, 288, 66, 10, "#763b3577");
    if (style === "beard" || style === "toque" || style === "rushes") {
      curve(21, 123, 79, 144, 147, 110, 33, hex(hair));
      curve(47, 132, 128, 142, 156, 92, 17, hex(hair));
    }
    c.restore();
  }
  if (grin) {
    const wide = mood === "laugh" ? 126 : 99;
    c.beginPath();
    c.moveTo(-wide, 161);
    c.quadraticCurveTo(0, 179, wide, 161);
    c.bezierCurveTo(wide * 0.83, 303, -wide * 0.83, 303, -wide, 161);
    c.fillStyle = "#661f2d";
    c.fill();
    c.save();
    c.clip();
    oval(0, 269, 72, 42, "#ff8069");
    oval(0, 163, wide * 0.82, 29, "#fff9e7");
    c.restore();
  } else if (gasp || mood === "curious" || mood === "sleep") {
    oval(0, 205, gasp ? 49 : 24, gasp ? 54 : 22, ink);
    if (gasp) oval(0, 235, 31, 16, "#ef7d64");
  } else if (mood === "worried") curve(-63, 225, 0, 163, 63, 225, 18);
  else if (mood === "shy") curve(-45, 205, 0, 241, 45, 205, 16);
  else if (mood === "proud" || mood === "wink")
    curve(-75, 209, 22, 246, 100, 174, 19);
  else curve(-82, 186, 0, 258, 82, 186, 18);
}

export function portraitFace(head, person) {
  const { surface } = makeFace(head, person.skin);
  let ctx;
  if (typeof document !== "undefined") {
    // Reuse one 160² texture per villager. Repaint only when the expression
    // changes so adding expressions never increases the texture budget.
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 160;
    ctx = canvas.getContext("2d");
    ctx.translate(80, 80);
    ctx.scale(0.16, 0.16);
    ctx.lineCap = ctx.lineJoin = "round";
    surface.material.color.set(0xffffff);
    surface.material.map = new T.CanvasTexture(canvas);
    surface.material.map.colorSpace = T.SRGBColorSpace;
  }
  function show(mood) {
    if (surface.userData.mood === mood) return;
    surface.userData.mood = mood;
    if (!ctx) return;
    draw(ctx, person, mood);
    surface.material.map.needsUpdate = true;
  }
  show("smile");
  return { surface, show };
}
