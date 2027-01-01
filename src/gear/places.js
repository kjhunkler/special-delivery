import { doors } from "../village/doors.js";
import { catalog } from "./catalog.js";
import { art } from "./art.js";
import { box, cone, bake, group, rock } from "../model.js";
import { ground } from "../terrain.js";
import * as T from "three";

import { counters } from "./sites.js";
export function echo(code) {
  let step = 0;
  return {
    get step() {
      return step;
    },
    press(n) {
      if (step === code.length) return false;
      if (code[step] !== n) {
        step = 0;
        return false;
      }
      return ++step === code.length;
    },
  };
}
function stand(scene, c) {
  const color = new T.Color(catalog[c.id].color).getHex();
  const o = group(scene, c.x, ground(c.x, c.z), c.z);
  const gold = 0xffbe49,
    wood = 0x74412e;
  if (!c.room && c.code) {
    for (let i = 0; i < 4; i++)
      cone(
        o,
        i % 2 ? gold : 0x344364,
        0,
        i * 0.23 + 0.12,
        0,
        1.06 - i * 0.12,
        0.26,
        0.9,
        8,
      );
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const x = Math.sin(a) * 1.06,
        z = Math.cos(a) * 1.06;
      cone(o, 0x324859, x, 0.63, z, 0.22, 1.32, 0.7, 5);
      rock(o, color, x, 1.36, z, 0.17, 0.33, 0.17);
    }
  } else if (!c.room) {
    box(o, wood, 0, 0.6, 0, 3.1, 1.15, 1.2);
    box(o, gold, 0, 1.16, 0, 3.3, 0.15, 1.4);
    for (const s of [-1, 1]) box(o, wood, s * 1.45, 1.8, 0, 0.13, 3.5, 0.13);
    for (let i = -3; i <= 3; i++) {
      box(
        o,
        i % 2 ? color : 0xffedc4,
        i * 0.5,
        3.38,
        0,
        0.5,
        0.19,
        2.1,
      ).rotation.x = 0.21;
      box(o, i % 2 ? color : 0xffedc4, i * 0.5, 3.05, 1, 0.5, 0.32, 0.13);
    }
    for (let i = -2; i <= 2; i++)
      cone(o, gold, i * 0.45, 1.29, 0.1, 0.18, 0.13 + 0.05 * i, 1, 10);
  }
  bake(o);
  // Reuse the backpack illustration on a camera-facing sign.
  const texture = new T.TextureLoader().load(
    "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(
        art(catalog[c.id]).replace(
          "<svg ",
          '<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" ',
        ),
      ),
  );
  texture.colorSpace = T.SRGBColorSpace;
  const sign = new T.Sprite(
    new T.SpriteMaterial({ map: texture, depthWrite: false }),
  );
  sign.scale.setScalar(c.room ? 1.1 : c.code ? 1.35 : 1.8);
  o.add(sign);
  return (p, time, gear) => {
    o.visible = Math.hypot(c.x - p.x, c.z - p.z) < 76;
    sign.visible = !gear.has(c.id);
    sign.position.y =
      (c.room ? 3.25 : c.code ? 2.25 : 2.1) + 0.14 * Math.sin(time * 3);
  };
}
const symbols = ["✦", "☾", "◆"];
export function makeCounters(scene, gear, orders, sound, save, close) {
  const display = counters.map((c) => {
    if (!c.room) return stand(scene, c);
    const d = doors.find((d) => d.id === c.room);
    return stand(scene, { ...c, x: d.x + d.sin * 1.45, z: d.z + d.cos * 1.45 });
  });
  const dialog = document.querySelector("dialog");
  const panel = document.createElement("section"),
    prompt = document.createElement("span");
  panel.id = "counter";
  prompt.id = "offer";
  prompt.hidden = panel.hidden = true;
  dialog.prepend(panel);
  document.body.append(prompt);
  let timer, last;
  dialog.addEventListener("close", () => {
    if (!dialog.classList.contains("trading")) return;
    clearTimeout(timer);
    dialog.classList.remove("trading");
    panel.hidden = true;
  });
  function open(c) {
    clearTimeout(timer);
    const item = catalog[c.id];
    dialog.classList.add("trading");
    panel.hidden = false;
    panel.innerHTML = `<small>${c.name} · ${item.slot}</small>${art(item)}<strong>${item.name}</strong><p>${item.tip}</p><div></div>`;
    const controls = panel.querySelector("div");
    function finish() {
      gear.equip(c.id);
      save();
      close();
    }
    if (!c.code) {
      controls.innerHTML = `<button ${item.price > orders.coins ? "disabled" : ""}>Buy & equip · <svg viewBox="0 0 64 64"><use href="#good-coin"/></svg> ${item.price}</button><p>${orders.coins} coins in purse</p>`;
      controls.firstChild.onclick = () => {
        if (gear.buy(c.id, orders)) finish();
      };
    } else {
      const lock = echo(c.code);
      controls.innerHTML =
        "<span></span><div>" +
        symbols
          .map((s, i) => `<button data-rune="${i}">${s}</button>`)
          .join("") +
        '</div><button aria-label="Replay pattern">↻</button>';
      const stones = Array.from(controls.querySelectorAll("[data-rune]"));
      const label = controls.firstChild,
        again = controls.lastChild;
      function glow(n) {
        const b = stones[n];
        b.animate(
          [
            {
              background: "#fff5ae",
              color: "#202545",
              transform: "translateY(-6px)",
            },
            { background: "#24364b", transform: "translateY(0)" },
          ],
          { duration: 430 },
        );
        sound.play("tap", { pitch: 1 + n * 0.15 });
      }
      function replay() {
        let j = 0;
        again.disabled = true;
        stones.forEach((b) => (b.disabled = true));
        label.textContent = "Watch the runes";
        const show = () => {
          if (j === c.code.length) {
            label.textContent = "Repeat the pattern";
            stones.forEach((b) => (b.disabled = false));
            again.disabled = false;
            return;
          }
          glow(c.code[j++]);
          timer = setTimeout(show, 610);
        };
        timer = setTimeout(show, 490);
      }
      stones.forEach(
        (b, i) =>
          (b.onclick = () => {
            glow(i);
            if (lock.press(i)) {
              gear.add(c.id);
              finish();
              return;
            }
            label.textContent = lock.step
              ? "✦ ".repeat(lock.step) + "· ".repeat(c.code.length - lock.step)
              : "Try again";
            if (!lock.step) {
              sound.play("full");
              replay();
            }
          }),
      );
      again.onclick = () => {
        lock.press(-1);
        replay();
      };
      replay();
    }
    dialog.showModal();
    panel.scrollTop = 0;
    sound.play("open");
  }
  return {
    open,
    update(p, time, c) {
      for (const draw of display) draw(p, time, gear);
      if (c !== last) {
        last = c;
        prompt.hidden = !c;
        if (c) prompt.textContent = (c.code ? "✦ " : "◆ ") + catalog[c.id].name;
      }
    },
  };
}
