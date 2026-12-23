import * as T from "three";
import {
  scene,
  hero,
  body,
  head,
  arms,
  legs,
  shade,
  aim,
  swing,
} from "./world.js";
import { direction, move } from "./motion.js";
import { save, start } from "./save.js";
const $ = (q) => document.querySelector(q),
  canvas = $("canvas"),
  dialog = $("dialog"),
  stick = $("#stick");
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
const camera = new T.PerspectiveCamera(51, 1, 0.07, 125);
function resize() {
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
resize();
addEventListener("resize", resize);
const p = hero.position,
  keys = new Set(),
  pointers = new Map();
let yaw = 0,
  pitch = 0.26,
  dx = 0,
  dy = 0,
  facing = Math.PI,
  roll = 0,
  hit = 0,
  vy = 0,
  phase = 0,
  aiming = false,
  combo = 0,
  chain = 0;
function reset() {
  keys.clear();
  pointers.clear();
  dx = dy = 0;
  aiming = false;
  stick.removeAttribute("style");
  stick.firstElementChild.removeAttribute("style");
  $("#attack").classList.remove("held");
}
function action(type) {
  if (type === "bag") {
    reset();
    save();
    dialog.showModal();
    return;
  }
  if (roll > 0) return;
  if (type === "jump" && p.y === 0) vy = 6.6;
  if (type === "roll" && p.y === 0) {
    roll = 0.48;
    hit = 0;
  }
  if (type === "attack" && hit < 0.14) {
    combo = chain > 0 ? (combo + 1) % 3 : 0;
    chain = 0.72;
    hit = 0.34;
  }
}
$("#close").onclick = () => dialog.close();
$("#bag").onclick = () => action("bag");
window.onpointerdown = (e) => {
  if (dialog.open) return;
  const x = e.clientX,
    y = e.clientY,
    type =
      e.target.closest("button")?.id ||
      (x < innerWidth / 2 ? "move" : "camera");
  if (type === "bag" || [...pointers.values()].some((v) => v.type === type))
    return;
  e.target.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x, y, type });
  if (type === "move")
    Object.assign(stick.style, {
      left: x + "px",
      top: y + "px",
      opacity: 0.85,
    });
  if (type === "attack") $("#attack").classList.add("held");
  if (type === "jump" || type === "roll") action(type);
};
window.onpointermove = (e) => {
  const v = pointers.get(e.pointerId);
  if (!v) return;
  const x = e.clientX - v.x,
    y = e.clientY - v.y;
  if (v.type === "camera") {
    yaw -= x * 0.008;
    pitch = T.MathUtils.clamp(pitch + y * 0.005, 0.03, 0.92);
    v.x = e.clientX;
    v.y = e.clientY;
  }
  if (v.type === "move") {
    const r = stick.clientWidth * 0.37;
    [dx, dy] = direction(x / r, y / r, 0);
    stick.firstElementChild.style.transform =
      "translate(" + dx * r + "px," + dy * r + "px)";
  }
  if (v.type === "attack") {
    aiming = Math.hypot(x, y) > 12;
    if (aiming) facing = yaw + Math.atan2(x, y);
  }
};
window.onpointerup = window.onpointercancel = (e) => {
  const v = pointers.get(e.pointerId);
  if (!v) return;
  pointers.delete(e.pointerId);
  if (v.type === "move") {
    dx = dy = 0;
    stick.removeAttribute("style");
    stick.firstElementChild.removeAttribute("style");
  }
  if (v.type === "attack") {
    aiming = false;
    $("#attack").classList.remove("held");
    if (e.type === "pointerup") action("attack");
  }
};
onkeydown = (e) => {
  if (dialog.open || e.repeat) return;
  keys.add(e.code);
  const type = {
    Space: "jump",
    KeyJ: "attack",
    KeyB: "bag",
    ShiftLeft: "roll",
  }[e.code];
  if (type) {
    e.preventDefault();
    action(type);
  }
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => {
  reset();
  save();
};
document.onvisibilitychange = onblur;
addEventListener("pagehide", save);
start(p).catch(() => ($("#status").textContent = "Playing locally"));
setInterval(save, 2500);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js");
let last = performance.now();
function frame(t) {
  const dt = dialog.open ? 0 : Math.min(0.05, (t - last) / 1000);
  last = t;
  let [x, z] = direction(
    dx + keys.has("KeyD") - keys.has("KeyA"),
    dy + keys.has("KeyS") - keys.has("KeyW"),
    yaw,
  );
  const speed = Math.hypot(x, z);
  if (roll > 0) {
    x = 2 * Math.sin(facing);
    z = 2 * Math.cos(facing);
  } else if (speed > 0.06 && !aiming && hit <= 0) facing = Math.atan2(x, z);
  move(p, x * dt * 4.6, z * dt * 4.6);
  vy -= 18 * dt;
  p.y = Math.max(0, p.y + dt * vy);
  if (!p.y) vy = 0;
  hero.rotation.y = facing;
  shade.position.set(p.x, 0.064, p.z);
  phase += dt * speed * 13;
  const stride = p.y ? 0.52 : Math.sin(phase) * speed * 0.75;
  body.position.y =
    0.88 + Math.abs(stride) * 0.09 + Math.sin(t * 0.003) * 0.015;
  head.rotation.y = 0.065 * Math.sin(t * 0.002);
  legs[0].rotation.x = stride;
  legs[1].rotation.x = -stride;
  arms[0].rotation.x = -stride;
  arms[1].rotation.x = stride;
  body.rotation.x = roll > 0 ? Math.PI * 2 * (1 - roll / 0.48) : 0;
  if (roll > 0) body.position.y += 0.24;
  aim.visible = aiming;
  swing.visible = hit > 0;
  if (hit > 0) {
    const arc = Math.sin((hit / 0.34) * Math.PI);
    arms[1].rotation.x = -arc * 1.65;
    body.rotation.y = (combo === 1 ? -1 : 1) * arc * 1.25;
    swing.rotation.z = (hit / 0.34 - 0.5) * 2.8 - 0.99 * 0.5;
    swing.scale.setScalar(arc * (combo === 2 ? 1.3 : 1));
  } else body.rotation.y = 0;
  roll -= dt;
  hit -= dt;
  chain -= dt;
  const distance = camera.aspect < 1 ? 5.5 : 4.7,
    d = distance * Math.cos(pitch);
  camera.position.set(
    p.x + d * Math.sin(yaw),
    1.43 + distance * Math.sin(pitch) + p.y * 0.5,
    p.z + d * Math.cos(yaw),
  );
  camera.lookAt(p.x, 1.29 + p.y * 0.5, p.z);
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(frame);
