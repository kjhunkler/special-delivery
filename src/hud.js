import { flyCoins } from "./reward.js";
import { goods, bagSize } from "./goods.js";
import { installIcons } from "./goods-icons.js";

const $ = (q) => document.querySelector(q);
const picture = (id) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#${id}"/></svg>`;
const ticks = ({ got, count }) =>
  `<span class="ticks">${Array.from({ length: count }, (_, i) => `<i${i < got ? ' class="on"' : ""}></i>`).join("")}</span>`;

// Coins, requests and the satchel, on screen and in the dialog. Touching
// something in the satchel closes it and points the footprints that way.
// The small bin beside it gives the quest up, after a second touch.
export function makeHud({ orders, hunts, quest, sound, pick, cancel }) {
  installIcons();
  const purse = $("#purse"),
    bag = $("#bag"),
    slots = $(".slots"),
    work = $(".work"),
    board = $("#hunts"),
    mute = $("#sound");

  function restart(element, name) {
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
  }
  function card(html, label, type, id, chosen) {
    const element = document.createElement("div");
    if (!id) {
      element.innerHTML = html;
      element.setAttribute("role", "img");
      element.setAttribute("aria-label", label);
      return element;
    }
    const go = document.createElement("button"),
      bin = document.createElement("button");
    go.className = "go";
    go.innerHTML = html;
    go.setAttribute("aria-label", label);
    go.onclick = () => pick(type, id);
    element.classList.toggle("chosen", chosen);
    bin.className = "bin";
    bin.innerHTML = picture("good-cancel");
    bin.setAttribute("aria-label", "Cancel " + label);
    let timer;
    bin.onclick = () => {
      if (element.classList.contains("sure")) {
        clearTimeout(timer);
        return cancel(type, id);
      }
      for (const other of document.querySelectorAll(".sure"))
        other.classList.remove("sure");
      element.classList.add("sure");
      bin.setAttribute("aria-label", "Tap again to cancel " + label);
      sound.play("tap");
      timer = setTimeout(() => element.classList.remove("sure"), 3500);
    };
    element.append(go, bin);
    return element;
  }
  const foeLabel = (h) => `Defeat ${h.count} ${h.foe} for ${h.from}`;
  function drawHunts(moved = []) {
    board.replaceChildren(
      ...hunts.active.map((h) => {
        const row = document.createElement("div");
        row.innerHTML = picture(h.foe && "foe-" + h.foe) + ticks(h);
        row.setAttribute("role", "img");
        row.setAttribute("aria-label", `${foeLabel(h)}: ${h.got} so far`);
        row.classList.toggle("done", hunts.done(h));
        row.classList.toggle("moved", moved.includes(h));
        return row;
      }),
    );
  }
  let pending = 0;
  function balance() {
    for (const el of document.querySelectorAll(".coins"))
      el.textContent = orders.coins - pending;
    purse.setAttribute("aria-label", orders.coins + " coins");
  }
  function delivery(paid) {
    pending += paid;
    refresh();
    flyCoins(purse, paid, (n) => {
      pending -= n;
      coin();
      sound.play("coin-pick");
    });
  }
  function refresh(paid = 0) {
    balance();
    if (paid) restart(purse, "paid");

    const held = orders.bag.map((o) =>
      card(
        picture("good-" + o.good),
        goods[o.good].label + " for " + o.to,
        "order",
        o.id,
        orders.tracked === o.id,
      ),
    );
    if (quest.stage === "seeds")
      held.unshift(card(picture("seeds"), "Seed pouch", "seed", "seeds"));
    [...$("#pips").children].forEach((pip, i) =>
      pip.classList.toggle("on", i < held.length),
    );
    bag.setAttribute(
      "aria-label",
      `Backpack, ${held.length} of ${bagSize} full`,
    );
    while (held.length < bagSize) held.push(card("", "Empty"));
    slots.replaceChildren(...held);

    const { load } = orders;
    const rows = hunts.active.map((h) =>
      card(
        picture("foe-" + h.foe) + ticks(h),
        foeLabel(h),
        "hunt",
        h.id,
        hunts.tracked === h.id,
      ),
    );
    if (quest.stage === "waiting")
      rows.unshift(
        card(picture("letter"), "Post office visit", "seed", "waiting"),
      );
    if (load)
      rows.unshift(
        card(
          picture("good-cart") +
            picture("good-" + load.good).repeat(load.count),
          `Cart: ${load.count} ${goods[load.good].label} for ${load.to}`,
          "order",
          load.id,
          orders.tracked === load.id,
        ),
      );
    work.replaceChildren(...rows);
    drawHunts();
    $("#medal").toggleAttribute("hidden", quest.stage !== "delivered");
    mute.setAttribute("aria-pressed", String(!sound.muted));
  }
  mute.onclick = () => {
    sound.muted = !sound.muted;
    sound.unlock();
    sound.play("tap");
    refresh();
  };
  // Coins arrive in quick succession, so only touch what changes.
  function coin() {
    balance();
    restart(purse, "coin");
  }
  const fright = $("#fright");
  return {
    delivery,
    coin,
    drawHunts,
    scare: () => restart(fright, "shown"),
    refresh,
    full: () => restart(bag, "full"),
  };
}
