import { goods, bagSize } from "./goods.js";
import { installIcons } from "./goods-icons.js";

const $ = (q) => document.querySelector(q);
const picture = (id) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#${id}"/></svg>`;

// Coins and satchel, on screen and in the dialog. Touching something in the
// satchel closes it and points the footprints at whoever is waiting for it.
export function makeHud(orders, quest, sound, close) {
  installIcons();
  const purse = $("#purse"),
    bag = $("#bag"),
    slots = $(".slots"),
    cartload = $("#cartload"),
    mute = $("#sound");

  function restart(element, name) {
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
  }
  function slot(icon, label, order) {
    const element = document.createElement(order ? "button" : "span");
    if (icon) element.innerHTML = picture(icon);
    element.setAttribute("aria-label", label);
    if (!order) element.setAttribute("role", "img");
    else {
      element.classList.toggle("chosen", orders.tracked === order.id);
      element.onclick = () => {
        orders.track(order.id);
        close();
      };
    }
    return element;
  }
  function refresh(paid = 0) {
    for (const el of document.querySelectorAll(".coins"))
      el.textContent = orders.coins;
    purse.setAttribute("aria-label", orders.coins + " coins");
    if (paid) restart(purse, "paid");

    const held = orders.bag.map((o) =>
      slot("good-" + o.good, goods[o.good].label + " for " + o.to, o),
    );
    if (quest.stage === "seeds") held.unshift(slot("seeds", "Seed pouch"));
    [...$("#pips").children].forEach((pip, i) =>
      pip.classList.toggle("on", i < held.length),
    );
    bag.setAttribute(
      "aria-label",
      `Backpack, ${held.length} of ${bagSize} full`,
    );
    while (held.length < bagSize) held.push(slot(null, "Empty"));
    slots.replaceChildren(...held);

    const { load } = orders;
    cartload.hidden = !load;
    if (load) {
      cartload.innerHTML =
        picture("good-cart") + picture("good-" + load.good).repeat(load.count);
      cartload.setAttribute("role", "img");
      cartload.setAttribute(
        "aria-label",
        `Cart: ${load.count} ${goods[load.good].label} for ${load.to}`,
      );
    }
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
    for (const el of document.querySelectorAll(".coins"))
      el.textContent = orders.coins;
    restart(purse, "coin");
  }
  const fright = $("#fright");
  return {
    coin,
    scare: () => restart(fright, "shown"),
    refresh,
    full: () => restart(bag, "full"),
  };
}
