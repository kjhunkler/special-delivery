import { places } from "./places.js";
import { areaIcons, treasures } from "./icons.js";

// Slots are permanent save keys. Add new finds to the end of a page, never
// renumber old ones when moving a landmark or redrawing a souvenir.
const kinds = [
  "chest",
  "bloom",
  "stone",
  "mushroom",
  "dig",
  "bell",
  "shell",
  "nest",
];
const royal = [
  "nest",
  "mushroom",
  "bell",
  "bloom",
  "chest",
  "stone",
  "dig",
  "shell",
];
const regions = [
  ["town", "Castle town", 0xdb3952],
  ["farm", "Farmland", 0xff991d],
  ["forest", "Dark forest", 0x48bd78],
  ["peaks", "Mountain peaks", 0x5895e9],
  ["marsh", "Lantern Marsh", 0x25c5bf],
  ["road", "Caravan road", 0xd45d2c],
  ["caves", "Deep roads", 0xac73ef],
  ["royal", "Behind town doors", 0x9052cf],
];

export const pages = regions.map(([area, name, color]) => {
  const items = places
    .filter((p) => p.area === area)
    .map((p, i) => ({
      ...p,
      ...treasures[area][i],
      id: area + "-" + i,
      color,
      kind: (area === "royal" ? royal : kinds)[i],
    }));
  return { area, name, items, icon: areaIcons[area] };
});
export const items = pages.flatMap((page) => page.items);
const byId = new Map(items.map((item) => [item.id, item]));
export const pageFor = (item) => pages.find((page) => page.area === item.area);

export function makeCollection() {
  const found = new Set();
  let pin, latest;
  const has = (item) => found.has(item.id);
  const count = (page) => page.items.filter(has).length;
  return {
    has,
    count,
    get size() {
      return found.size;
    },
    get pin() {
      return pin;
    },
    get latest() {
      return latest;
    },
    find(item) {
      if (!item || byId.get(item.id) !== item || has(item)) return 0;
      if (!found.size) pin = item;
      found.add(item.id);
      latest = item;
      const page = pageFor(item);
      return count(page) === page.items.length ? 25 : 5;
    },
    toggle(item) {
      if (!item || !has(item)) return false;
      pin = pin === item ? undefined : item;
      return true;
    },
    snapshot() {
      return { found: [...found], pin: pin?.id };
    },
    restore(data) {
      found.clear();
      latest = undefined;
      if (Array.isArray(data?.found)) {
        for (const id of data.found) {
          if (!byId.has(id) || found.has(id)) continue;
          found.add(id);
          latest = byId.get(id);
        }
      }
      pin = found.has(data?.pin) ? byId.get(data.pin) : undefined;
    },
  };
}
