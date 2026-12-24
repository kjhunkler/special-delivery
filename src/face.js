import * as T from "three";
import { form } from "./model.js";

// Paint each expression once, with a common nose, cheek and eye line.
// Coordinates are in thousandths of a world unit, positive down the face.
function paintFace(mood, skin) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d");
  c.fillStyle = skin;
  c.fillRect(0, 0, 256, 256);
  c.translate(128, 128);
  c.scale(0.256, 0.256);
  c.lineCap = "round";
  c.lineJoin = "round";
  const ink = "#402023";
  function oval(x, y, w, h, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  function curve(x, y, cx, cy, endX, endY, width, color = ink) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(cx, cy, endX, endY);
    c.stroke();
  }
  const happy = mood === "joy",
    focused = mood === "focus",
    scared = mood === "scared";
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    oval(231, 132, 69, happy ? 48 : 37, happy ? "#f77e56" : "#fb9460");
    if (scared) curve(92, -112, 150, -150, 208, -92, 23, "#794024");
    else if (focused) curve(89, -55, 153, -82, 212, -90, 23, "#794024");
    else {
      const y = happy ? -99 : -84;
      curve(101, y, 156, y - 27, 205, y - 5, 22, "#794024");
    }
    if (happy) {
      // Upturned crescent with soft tips and a thicker centre.
      c.fillStyle = ink;
      c.beginPath();
      c.moveTo(72, 47);
      c.bezierCurveTo(87, -44, 202, -44, 222, 47);
      c.quadraticCurveTo(223, 61, 208, 51);
      c.quadraticCurveTo(151, 8, 85, 53);
      c.quadraticCurveTo(70, 62, 72, 47);
      c.fill();
    } else if (scared) {
      oval(152, 18, 62, 74, "#fff8e6");
      oval(146, 22, 25, 31, ink);
    } else if (mood === "tuck") {
      curve(205, 0, 154, 18, 103, 29, 21);
      curve(103, 29, 154, 32, 205, 50, 21);
    } else if (mood === "blink") {
      curve(105, 33, 151, 53, 202, 32, 17);
    } else {
      curve(152, focused ? 13 : -13, 152, 20, 152, focused ? 49 : 66, 50);
    }
    c.restore();
  }
  if (happy) {
    const mouth = new Path2D();
    mouth.moveTo(-104, 149);
    mouth.quadraticCurveTo(0, 164, 104, 149);
    mouth.bezierCurveTo(86, 300, -86, 300, -104, 149);
    mouth.closePath();
    c.fillStyle = "#5b2021";
    c.fill(mouth);
    c.save();
    c.clip(mouth);
    oval(0, 259, 73, 43, "#f57660");
    c.fillStyle = "#fff4d9";
    c.beginPath();
    c.roundRect(-79, 131, 158, 53, 16);
    c.fill();
    c.restore();
    c.strokeStyle = ink;
    c.lineWidth = 9;
    // Reuse the mouth outline for a crisp edge at gameplay size.
    c.stroke(mouth);
  } else if (mood === "tuck") oval(0, 205, 33, 34, ink);
  else if (scared) {
    // A wobbly open mouth.
    oval(0, 214, 62, 45, ink);
    oval(0, 236, 38, 19, "#f57660");
  } else if (focused) curve(-58, 203, -12, 189, 59, 199, 17);
  else curve(-91, 182, 0, 267, 91, 182, 18);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

export function expressionFor({
  roll,
  landing,
  air,
  hit,
  aiming,
  time,
  wave,
  effort,
  scare = 0,
  slam,
  lunge,
  recoil,
}) {
  if (scare > 0.12) return "scared";
  if (slam || lunge || recoil > 0.2) return "focus";
  if (roll > 0 || landing > 0.45) return "tuck";
  if (hit > 0 || aiming || effort > 0.58) return "focus";
  if (air > 0.08 || wave > 0.06) return "joy";
  if (time % 3.83 > 3.69) return "blink";
  return "smile";
}

export function makeFace(head, skin) {
  const surface = form(
    head,
    skin,
    [
      [-0.345, 0, 0, 0.087],
      [-0.328, 0.169, 0.184, 0.078],
      [-0.29, 0.279, 0.274, 0.057],
      [-0.201, 0.364, 0.331, 0.032],
      [-0.103, 0.402, 0.35, 0.024],
      [0.014, 0.411, 0.361, 0.016],
      [0.164, 0.401, 0.369],
      [0.305, 0.331, 0.303],
      [0.39, 0.13, 0.16],
      [0.4, 0, 0],
    ],
    32,
  );
  // The artwork lives on the skin itself. Leave the back of the head blank.
  const g = surface.geometry,
    pos = g.attributes.position;
  const uv = [];
  for (let i = 0; i < pos.count; i++) {
    uv.push(0.5 + pos.getX(i), pos.getZ(i) > 0.08 ? 0.5 + pos.getY(i) : 0);
  }
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  surface.material = new T.MeshStandardMaterial({
    color: skin,
    roughness: 0.9,
  });
  surface.name = "Face";
  surface.castShadow = surface.receiveShadow = true;
  const maps = new Map();
  const base = "#" + new T.Color(skin).getHexString();
  return {
    surface,
    show(mood) {
      if (surface.userData.mood === mood) return;
      surface.userData.mood = mood;
      if (typeof document === "undefined") return;
      if (!maps.has(mood)) maps.set(mood, paintFace(mood, base));
      surface.material.color.set(0xffffff);
      surface.material.map = maps.get(mood);
    },
  };
}
