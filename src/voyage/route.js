import { gate, clearReach, inReach } from "../reach/map.js";
// Each chapter has its own coordinate range so the existing courier, combat,
// camera, gear and particles can keep using world-space positions.
const stop = (x, z, label, kind = "talk") => ({ x, z, label, kind });
const exit = (label) => stop(0, -45, label, "gate");
const battle = (name, theme, pack, waves, leader) => ({
  name,
  theme,
  pack,
  waves,
  leader,
  steps: [
    stop(0, 15, "Break the siege", "battle"),
    stop(0, -25, "Free the keeper", "cage"),
    exit("Follow the road"),
  ],
});
const crossing = (name, theme, course) => ({
  name,
  theme,
  sea: true,
  steps: [
    ...course.map(([x, z], i) => stop(x, z, "Sail to buoy " + (i + 1), "buoy")),
    stop(0, -275, "Make landfall", "dock"),
  ],
});
export const chapters = [
  {
    name: "Honeybell",
    theme: "gold",
    town: true,
    steps: [
      stop(-8, 28, "Meet the royal messenger"),
      stop(8, -18, "Collect the beacon flame", "lantern"),
      stop(-8, -32, "Seal the lantern"),
      exit("Take the pine road"),
    ],
  },
  battle(
    "Thornwood Pass",
    "pine",
    ["scrapper", "guard", "slinger", "bomber"],
    3,
    "brute",
  ),
  {
    name: "Copperwick",
    theme: "rust",
    town: true,
    steps: [
      stop(8, 27, "Find the shipwright"),
      stop(-8, 0, "Fetch sailcloth", "crate"),
      stop(8, -30, "Pick up the compass", "gem"),
      stop(-8, 14, "Give the crew supplies"),
      exit("Go to the coast"),
    ],
  },
  {
    name: "Gullwatch Cliffs",
    theme: "coast",
    steps: [
      stop(-8, 24, "Wake the lighthouse", "lantern"),
      stop(8, -10, "Meet the captain"),
      stop(0, -43, "Board the Sea Finch", "dock"),
    ],
  },
  crossing("The Sapphire Sea", "blue", [
    [-18, 3],
    [22, -42],
    [4, -91],
    [-32, -132],
    [-12, -182],
    [27, -235],
  ]),
  battle(
    "Palmfire Island",
    "palm",
    ["roller", "bomber", "scrapper", "guard"],
    4,
    "brute",
  ),
  crossing("The Shattered Straits", "storm", [
    [26, 0],
    [39, -44],
    [-12, -76],
    [-39, -112],
    [0, -149],
    [32, -181],
    [2, -215],
    [-27, -250],
  ]),
  {
    name: "The city of Solara",
    theme: "city",
    town: true,
    steps: [
      stop(-8, 31, "Show the harbor seal"),
      stop(8, 13, "Visit the glassmaker"),
      stop(-8, -26, "Collect the sun lens", "gem"),
      stop(8, -32, "Light the palace lamp", "lantern"),
      exit("Leave by the east gate"),
    ],
  },
  battle(
    "Cinder Gorge",
    "lava",
    ["roller", "crystal", "hurler", "guard"],
    4,
    "colossus",
  ),
  {
    name: "The Mirror Gardens",
    theme: "violet",
    steps: [
      stop(8, 24, "Light the dawn shrine", "lantern"),
      stop(-8, -26, "Light the dusk shrine", "lantern"),
      stop(-8, 16, "Light the moon shrine", "lantern"),
      stop(8, -22, "Light the star shrine", "lantern"),
      exit("Cross the frost line"),
    ],
  },
  battle(
    "Winterwall",
    "snow",
    ["crystal", "guard", "hurler", "scrapper", "roller"],
    5,
    "colossus",
  ),
  battle(
    "Nightfall Citadel",
    "night",
    ["brute", "bomber", "slinger", "roller", "guard", "crystal"],
    5,
    "colossus",
  ),
  {
    name: "The Far Beacon",
    theme: "dawn",
    steps: [
      stop(-8, 18, "Deliver the sun lens"),
      stop(0, -28, "Light the Far Beacon", "beacon"),
      stop(6, -17, "Build the castle portal", "build"),
      stop(6, -17, "Return to the castle", "portal"),
    ],
  },
].map((c, i) => ({ ...c, center: 800 + i * 200 }));
export const abroad = (p) => p.x >= 700;
export const final = chapters.length - 1;
export const castlePad = { x: 3.6, z: 4.5 };
export function clearVoyage(p, r = 0.4) {
  if (inReach(p)) return clearReach(p, r);
  const c = chapters[Math.round((p.x - 800) / 200)];
  if (!c) return;
  const w = (c.sea ? 55 : c.pack ? 23 : 10) - r;
  p.x = Math.max(c.center - w, Math.min(c.center + w, p.x));
  p.z = Math.max((c.sea ? -285 : -49) + r, Math.min(49 - r, p.z));
}
export function makeJourney(gear) {
  let stage = 0,
    index = 0,
    away = false;
  const ready = () =>
    ["ring", "staff", "boots", "sword"].every((k) => gear.has(k));
  return {
    ready,
    get stage() {
      return stage;
    },
    get index() {
      return index;
    },
    get away() {
      return away;
    },
    get chapter() {
      return chapters[stage];
    },
    get task() {
      return this.chapter.steps[index];
    },
    get built() {
      return this.task.kind === "portal";
    },
    get complete() {
      return this.built || this.task.kind === "build";
    },
    get goal() {
      if (this.built) return gate;
      return { x: this.chapter.center + this.task.x, z: this.task.z };
    },
    enter() {
      if (!ready()) return false;
      away = true;
      return true;
    },
    leave() {
      away = false;
    },
    advance() {
      if (!away || !ready() || this.built) return false;
      index++;
      if (index === this.chapter.steps.length) {
        stage++;
        index = 0;
      }
      return true;
    },
    snapshot() {
      return { stage, index, away };
    },
    restore(data) {
      stage = index = 0;
      away = false;
      if (
        !ready() ||
        !Number.isInteger(data?.stage) ||
        !Number.isInteger(data.index) ||
        !chapters[data.stage]?.steps[data.index]
      )
        return;
      stage = data.stage;
      index = data.index;
      away = data.away === true;
    },
    spawn() {
      const c = this.chapter;
      const prev = c.steps[index - 1];
      if (!prev) return { x: c.center, z: 40 };
      return { x: c.center + prev.x, z: prev.z + 4 };
    },
  };
}
