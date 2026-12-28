import { pages, pageFor, items } from "./collection.js";
import * as T from "three";

// A small picture of the thing to look for. The prize stays secret.
const clues = {
  tent: [
    "Goblin tent",
    '<path d="M6 52 32 9l26 43Z"/><path fill="#623c30" d="m22 52 10-25 10 25Z"/>',
  ],
  chest: [
    "Treasure chest",
    '<rect x="6" y="14" width="52" height="40" rx="9"/><path d="M7 31h50M16 15v38m32-38v38"/><rect x="26" y="26" width="12" height="13" rx="2" fill="#fff4c5"/>',
  ],
  bloom: [
    "Flower",
    '<path d="M32 55V32M32 53Q9 53 10 39q18 0 22 14Q37 38 54 39q0 14-22 14Z"/><path d="M31 11C44-5 52 12 46 17C66 23 52 37 44 33C42 49 23 47 23 34C6 42 2 21 17 19C9 9 24-1 31 11Z"/><circle cx="32" cy="23" r="7" fill="#ffe7a9"/>',
  ],
  stone: [
    "Rune stones",
    '<path d="m15 53-4-24 8-16 20-7 11 15 4 32Z"/><path fill="#fff4c5" d="m32 17 9 12-9 13-9-13Z"/>',
  ],
  mushroom: [
    "Mushroom",
    '<path d="M24 30q0 7-5 18c-6 14 32 14 26 0q-5-11-5-18Z"/><path d="M6 30C8 1 56 1 58 30q1 9-26 7Q5 39 6 30Z"/><g fill="#ffe9b8"><circle cx="20" cy="25" r="4"/><circle cx="34" cy="17" r="5"/><circle cx="45" cy="28" r="3"/></g>',
  ],
  dig: [
    "Buried treasure",
    '<path d="m35 36 11-19M41 14l5-9 12 7-5 9Z"/><path d="m26 44-3-14 6-4 17 9-8 12M4 55l5-10 7-2 8-8 12 5 5 6 12 1 6 8Z"/>',
  ],
  bell: [
    "Bell",
    '<circle cx="32" cy="48" r="9"/><circle cx="32" cy="12" r="6"/><path d="M9 48q8-10 8-21c0-19 30-19 30 0q0 11 8 21Z"/><path d="M14 40h36"/>',
  ],
  shell: [
    "Pearl shell",
    '<path d="M20 54C12 48-3 24 10 19Q11 8 22 12Q32 0 42 12Q53 8 54 19C67 24 52 48 44 54Z"/><path d="m10 19 17 30-5-37m32 7L37 49l5-37"/><circle cx="32" cy="42" r="11" fill="#fff4c5"/>',
  ],
  nest: [
    "Bird nest",
    '<ellipse cx="32" cy="28" rx="14" ry="21" fill="#fff4c5"/><path d="M6 33q10 6 26 6t26-6Q54 56 32 56T6 33Z"/><path d="M12 45q26 3 46-12M6 33q20 15 46 12"/>',
  ],
};
function clue(item) {
  return (
    '<svg viewBox="0 0 64 64" fill="#d4a777" stroke="#79513e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
    clues[item.landmark ?? item.kind][1] +
    "</svg>"
  );
}

// One texture for the worn pin. Ignore delayed image loads after a swap.
function makePin(bag) {
  const material = new T.MeshBasicMaterial();
  const badge = new T.Mesh(new T.PlaneGeometry(0.24, 0.24), material);
  badge.rotation.y = Math.PI;
  badge.position.set(0.161, 0.018, -0.205);
  badge.visible = false;
  bag.add(badge);
  let selected;
  return (item) => {
    if (selected === item) return;
    selected = item;
    badge.visible = false;
    material.map?.dispose();
    material.map = null;
    if (!item) return;
    const svg =
      '<svg width="128" height="128" viewBox="0 0 76 76" xmlns="http://www.w3.org/2000/svg"><circle cx="38" cy="38" r="35" fill="#fff1bd" stroke="#ffc038" stroke-width="5"/><g transform="translate(6 6)">' +
      item.svg.slice(item.svg.indexOf(">") + 1, -6) +
      "</g></svg>";
    const img = new Image();
    img.onload = () => {
      if (selected !== item) return;
      const texture = new T.Texture(img);
      texture.colorSpace = T.SRGBColorSpace;
      texture.needsUpdate = true;
      material.map = texture;
      material.alphaTest = 0.5;
      material.needsUpdate = true;
      badge.visible = true;
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };
}

export function makeAlbum(collection, bag, sound, save) {
  const $ = (s) => document.querySelector(s);
  const wear = makePin(bag),
    dialog = $("dialog"),
    book = $("#book"),
    album = $(".album"),
    pin = $("#pin"),
    stamps = $("#stamps"),
    find = $("#find");
  let current, chosen;
  function sync() {
    $("#book b").textContent = collection.size + "/" + items.length;
    book.classList.toggle("complete", collection.size === items.length);
    wear(collection.pin);
  }
  function select(item) {
    chosen = item;
    const found = collection.has(item);
    const name = found ? item.name : clues[item.landmark ?? item.kind][0];
    $("#item-title").textContent = name;
    $("#portrait").innerHTML = found ? item.svg : clue(item);
    $("#portrait").classList.toggle("unknown", !found);
    pin.hidden = !found;
    const pinned = collection.pin === item;
    pin.setAttribute("aria-pressed", String(pinned));
    pin.setAttribute(
      "aria-label",
      pinned ? "Unpin from satchel" : "Pin to satchel",
    );
    for (const [i, stamp] of [...stamps.children].entries()) {
      stamp.setAttribute("aria-pressed", String(current.items[i] === item));
      stamp.classList.toggle("worn", current.items[i] === collection.pin);
    }
  }
  pin.onclick = () => {
    if (!collection.toggle(chosen)) return;
    sound.play("tap");
    select(chosen);
    sync();
    save();
  };
  function show(page, item) {
    current = page;
    const count = collection.count(page);
    const complete = count === page.items.length;
    $("#region").innerHTML =
      page.icon +
      "<span>" +
      page.name +
      "<b>" +
      (complete ? "★ " : "") +
      count +
      " / " +
      page.items.length +
      "</b></span>";
    stamps.replaceChildren(
      ...page.items.map((entry) => {
        const button = document.createElement("button");
        const found = collection.has(entry);
        button.innerHTML = found ? entry.svg : clue(entry);
        button.className = found ? "collected" : "missing";
        button.setAttribute(
          "aria-label",
          found
            ? entry.name
            : "Look for " + clues[entry.landmark ?? entry.kind][0],
        );
        button.onclick = () => {
          select(entry);
          sound.play("tap");
        };
        return button;
      }),
    );
    select(item ?? page.items.find(collection.has) ?? page.items[0]);
    album.scrollTop = 0;
  }
  function turn(delta) {
    show(pages[(pages.indexOf(current) + pages.length + delta) % pages.length]);
    sound.play("open");
  }
  $("#previous-page").onclick = () => turn(-1);
  $("#next-page").onclick = () => turn(1);
  function read(open) {
    album.hidden = !open;
    dialog.classList.toggle("reading", open);
    book.setAttribute("aria-pressed", String(open));
    book.setAttribute(
      "aria-label",
      open ? "Back to deliveries" : "Keepsake album",
    );
    if (open) {
      const item = collection.latest ?? items[0];
      show(pageFor(item), item);
      book.classList.remove("new");
    }
  }
  book.onclick = () => {
    read(album.hidden);
    sound.play("open");
  };
  dialog.addEventListener("close", () => read(false));
  find.onanimationend = () => {
    find.hidden = true;
  };
  function reveal(item, paid) {
    sync();
    const page = pageFor(item);
    const count = collection.count(page);
    book.classList.add("new");
    find.innerHTML =
      "<div>" +
      item.svg +
      "</div><span>" +
      item.name +
      "<b>" +
      page.icon +
      count +
      "/" +
      page.items.length +
      ' <svg viewBox="0 0 64 64"><use href="#good-coin"/></svg>+' +
      paid +
      "</b></span>";
    find.classList.toggle("complete", count === page.items.length);
    find.hidden = true;
    void find.offsetWidth;
    find.hidden = false;
  }
  return { sync, reveal };
}
