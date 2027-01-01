import { art } from "./art.js";
import { slots, all, matchups } from "./catalog.js";
import "./wardrobe.css";
export function makeWardrobe(gear, sound, save) {
  const panel = document.createElement("section"),
    toast = document.createElement("div");
  panel.id = "outfit";
  toast.id = "loot";
  toast.setAttribute("role", "status");
  document.querySelector(".pack header").after(panel);
  document.body.append(toast);
  const pack = panel.parentNode;
  let selected,
    start,
    ignore = 0;
  const group = (slot) => all.filter((i) => i.slot === slot);
  const owned = (slot) => group(slot).filter((i) => gear.has(i.id));
  function render() {
    panel.innerHTML =
      '<div class="kit">' +
      slots
        .map((slot) => {
          const list = owned(slot),
            item = gear.current[slot],
            n = group(slot).length;
          const arrow = (d) =>
            `<button data-step="${d}" aria-label="${d < 0 ? "Previous" : "Next"} ${slot}" ${list.length < 2 ? "disabled" : ""}>${d < 0 ? "‹" : "›"}</button>`;
          return `<div class="piece" style="--tone:${item?.color ?? "#9cb6b8"}" data-slot="${slot}" aria-current="${selected === slot}">
 <button class="inspect" aria-expanded="${slot === selected}"><small>${slot} · ${list.length}/${n}</small>${art(item ?? group(slot)[0])}<strong>${item?.name ?? "Find gear"}</strong></button>
 ${arrow(-1)}${arrow(1)}</div>`;
        })
        .join("") +
      "</div>";
    if (selected) {
      const pair = (i) => matchups[i.element];
      const stats = (i) =>
        [
          i.slot === "sword"
            ? `${i.power} dmg · ${(0.36 / (i.rate ?? 1)).toFixed(2)}s swing · ${(0.85 * (i.charge ?? 1)).toFixed(2)}s charge`
            : i.slot === "staff"
              ? i.power + " dmg · " + i.radius + " range"
              : "",
          pair(i)
            ? "+ " +
              pair(i)[0] +
              "s   /   − " +
              (pair(i)[1] === "bone" ? "skeletons" : pair(i)[1] + "s")
            : "",
        ]
          .filter(Boolean)
          .join("<br>")
          .replace("+ bones", "+ skeletons");
      panel.insertAdjacentHTML(
        "beforeend",
        '<div class="rack">' +
          group(selected)
            .map((i) => {
              const have = gear.has(i.id),
                wear = gear.current[selected] === i;
              return `<button data-id="${i.id}" style="--tone:${i.color}" aria-pressed="${wear}" ${!have ? "disabled" : ""}>${art(i)}<span><strong>${i.name}</strong><br>${i.tip}<small>${stats(i)}</small>${have ? "" : "<em>◆ " + i.hint + "</em>"}</span><b>${wear ? "✓" : have ? "＋" : ""}</b></button>`;
            })
            .join("") +
          "</div>",
      );
    }
  }
  function wear(i) {
    if (!i || !gear.equip(i.id)) return;
    sound.play("take");
    render();
    save();
  }
  function cycle(slot, d) {
    const list = owned(slot);
    if (list.length > 1)
      wear(
        list[
          (list.indexOf(gear.current[slot]) + d + list.length) % list.length
        ],
      );
  }
  panel.onpointerdown = (e) => {
    const tile = e.target.closest(".piece");
    if (!tile) return;
    start = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      slot: tile.dataset.slot,
    };
    e.target.setPointerCapture(e.pointerId);
  };
  panel.onpointercancel = () => (start = null);
  panel.onpointerup = (e) => {
    if (start?.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(e.clientY - start.y)) {
      ignore = performance.now() + 300;
      cycle(start.slot, dx < 0 ? 1 : -1);
    }
    start = null;
  };
  panel.onclick = (e) => {
    if (performance.now() < ignore) return;
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.id) return wear(all.find((i) => i.id === b.dataset.id));
    const slot = b.closest(".piece").dataset.slot;
    if (b.dataset.step) return cycle(slot, Number(b.dataset.step));
    selected = selected === slot ? null : slot;
    render();
    sound.play("tap");
    pack.scrollTop = panel.offsetTop - 10;
  };
  function reward(i) {
    toast.innerHTML =
      art(i) + "<span>Gear unlocked<br><strong>" + i.name + "</strong></span>";
    toast.animate(
      [
        { opacity: 0, transform: "translate(-50%,24px) scale(.8)" },
        { opacity: 1, transform: "translate(-50%,0)", offset: 0.12 },
        { opacity: 1, offset: 0.85 },
        { opacity: 0 },
      ],
      { duration: 3300 },
    );
    sound.play("medal");
  }
  return {
    refresh() {
      selected = null;
      render();
      pack.scrollTop = 0;
    },
    reward,
  };
}
