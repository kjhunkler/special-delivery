// Tiny enamel keepsakes. All coordinates are on the same 64-unit square,
// with no gradients, references or IDs shared by repeated bag pictures.
const ink = "#452537",
  cream = "#fff1bf",
  milk = "#fffdfa",
  gold = "#ffc638",
  orange = "#f58931",
  red = "#ef4253",
  pink = "#ff96ab",
  peach = "#ffc18b",
  leaf = "#a8df44",
  pine = "#23ac72",
  mint = "#57e7be",
  aqua = "#97f2ff",
  sky = "#40adee",
  blue = "#4262c5",
  plum = "#9752d1",
  violet = "#d4adff",
  steel = "#8c9dc1",
  umber = "#9d563c",
  tan = "#df9661";
const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(2 2) scale(.9375)" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">${body}</g></svg>`;
const item = (name, body) => ({ name, svg: svg(body) });
const path = (fill, d) => `<path fill="${fill}" d="${d}"/>`;
const line = (d, color = ink, width = 3) =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}"/>`;
const oval = (fill, x, y, rx, ry = rx) =>
  `<ellipse fill="${fill}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
const box = (fill, x, y, w, h, r = 3) =>
  `<rect fill="${fill}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const paint = (body) => `<g stroke="none">${body}</g>`;
const dot = (...args) => paint(oval(...args));
const turn = (a, body) => `<g transform="rotate(${a} 32 32)">${body}</g>`;
const pair = (body) =>
  body + `<g transform="translate(64) scale(-1 1)">${body}</g>`;
const spin = (n, body) =>
  Array.from({ length: n }, (_, i) => turn((i * 360) / n, body)).join("");
const sparkle = (x, y, r) =>
  `<g transform="translate(${x} ${y}) scale(${r})" stroke="none" fill="${milk}"><path d="M0-1L.25-.25 1 0 .25 .25 0 1-.25 .25-1 0-.25-.25Z"/></g>`;
const eyes = (y, gap = 10) =>
  pair(dot(ink, 32 - gap, y, 3.1, 4) + dot(milk, 31 - gap, y - 1.5, 1.2));
const grin = (y, gap) =>
  eyes(y, gap) +
  line(`M28 ${y + 3}q4 5 8 0`) +
  pair(dot(red, 18, y + 6, 3.4, 1.9));
const muzzle = (y) => oval(cream, 32, y, 10, 7) + dot(ink, 32, y - 2, 4, 3);
const ears = (fill) =>
  pair(
    path(fill, "M11 30L10 9Q18 8 26 19Z") +
      paint(path(pink, "M14 23L13 14L21 19Z")),
  );
const bow =
  pair(path(red, "M32 32Q5 5 7 32T32 32Z") + line("M23 32L18 30")) +
  oval(gold, 32, 32, 7) +
  sparkle(30, 30, 3);
const jewel = (fill, shine) =>
  path(fill, "M6 24L18 10H46L58 24L32 56Z") +
  path(shine, "M6 24L18 10H46L58 24Z") +
  line("M20 24L29 10M44 24L35 10M20 24L32 56L44 24", ink, 2) +
  sparkle(18, 21, 8);
const star = path(
  gold,
  "M32 5L40 22L59 25L45 38L48 56L32 47L16 56L19 38L5 25L24 22Z",
);
const crystal =
  path(sky, "M32 4L47 19L43 46L32 59L21 46L17 19Z") +
  path(aqua, "M32 4L36 20L32 59L21 46L17 19Z") +
  sparkle(25, 22, 8);
const leaves = pair(
  path(pine, "M32 55Q12 57 7 36Q29 36 32 55Z") + line("M18 45L31 54", leaf),
);
const crown =
  path(gold, "M12 50L7 16L23 27L32 8L41 27L57 16L52 50Z") +
  box(orange, 11, 44, 42, 9) +
  path(red, "M32 24L39 32L32 41L25 32Z") +
  pair(dot(milk, 17, 35, 3)) +
  sparkle(30, 30, 4);
const cap = (top, spots) =>
  box(cream, 19, 23, 26, 33, 10) +
  path(top, "M6 29C7 19 17 6 32 6S57 19 58 29Q58 36 32 34Q6 36 6 29Z") +
  dot(spots, 25, 18, 7, 6) +
  dot(spots, 43, 24, 5) +
  dot(spots, 14, 28, 3) +
  eyes(44, 6);
const lotus =
  pair(path(pink, "M32 51Q9 53 6 26Q26 26 32 51Z")) +
  path(red, "M32 49Q13 30 32 8Q51 30 32 49Z") +
  path(gold, "M32 45Q23 35 32 26Q41 35 32 45Z") +
  oval(pine, 32, 51, 22, 6);
const wheel =
  spin(4, line("M32 9V55", umber, 5)) +
  oval("none", 32, 32, 25) +
  oval("none", 32, 32, 18) +
  line("M32 10.5A21.5 21.5 0 1 0 32.01 10.5", orange, 4) +
  oval(gold, 32, 32, 8) +
  dot(milk, 30, 30, 3);
const wings = (fill) =>
  pair(
    path(fill, "M31 31Q8 3 5 23Q5 35 30 35Z") +
      path(fill, "M30 34Q4 38 13 50Q23 57 30 34Z"),
  );
const feelers = pair(line("M32 23Q29 13 21 11") + dot(ink, 21, 11, 3));
const pinwheel =
  spin(4, path(red, "M32 32V6H50L40 24Z") + path(gold, "M32 32V6L23 22Z")) +
  oval(aqua, 32, 32, 6);

export const areaIcons = {
  town: svg(
    box(cream, 13, 23, 38, 32) +
      box(umber, 25, 34, 14, 21, 6) +
      path(red, "M5 30L32 7L59 30H47L32 19L17 30Z") +
      pair(box(sky, 16, 35, 6, 9, 1)) +
      dot(gold, 34, 46, 1.8),
  ),
  farm: svg(
    line("M32 20V57", pine, 5) +
      oval(gold, 32, 15, 6, 11) +
      [17, 30, 43]
        .map((y) => pair(path(gold, `M32 ${y + 13}q-16 0-17-16q16 0 17 16Z`)))
        .join(""),
  ),
  forest: svg(
    box(umber, 26, 37, 12, 21) +
      path(pine, "M32 6L12 33H19L7 49H57L45 33H52Z") +
      path(leaf, "M32 5L14 32L32 27L50 32Z"),
  ),
  peaks: svg(
    path(steel, "M5 49L28 8L41 30L49 20L59 49Z") +
      path(milk, "M15 30L28 8L41 30L32 26L27 33L23 26Z"),
  ),
  marsh: svg(lotus),
  road: svg(wheel),
  caves: svg(
    path(steel, "M7 51L10 24L25 11L44 14L56 30L57 51Z") +
      path(ink, "M17 51Q20 11 38 27L48 51Z") +
      path(aqua, "M19 53L15 39L22 33L28 41L25 53Z"),
  ),
  royal: svg(crown),
};
export const treasures = {
  town: [
    item(
      "Pocket mail dragon",
      pair(
        path(orange, "M21 21L13 5Q28 6 28 20Z") +
          path(pine, "M22 31L5 17L9 35L21 38Z"),
      ) +
        oval(mint, 32, 30, 21, 19) +
        grin(27) +
        box(cream, 15, 39, 34, 19) +
        line("M16 40L32 51L48 40") +
        oval(red, 32, 49, 4) +
        pair(oval(mint, 16, 41, 5, 4)),
    ),
    item("Festival pinwheel", turn(13, pinwheel)),
    item(
      "Silk ribbon",
      pair(path(pink, "M29 22L11 52L22 50L27 56L33 27Z")) + turn(-12, bow),
    ),
    item(
      "Clock tower watch",
      oval(gold, 32, 11, 7) +
        oval(orange, 32, 35, 23) +
        oval(cream, 32, 35, 17) +
        line("M32 23V35L41 40") +
        dot(red, 32, 35, 3),
    ),
    item(
      "Post horn",
      turn(
        -20,
        oval(gold, 28, 37, 17) +
          oval(cream, 28, 37, 10) +
          path(gold, "M6 23H30Q46 23 53 13V43Q46 31 30 31H6Z") +
          oval(orange, 53, 28, 5, 16) +
          line("M25 26H37", milk, 2),
      ),
    ),
    item(
      "Bluebird whistle",
      path(sky, "M54 27Q55 53 32 53Q14 52 6 28L26 33C19 3 54 1 54 27Z") +
        path(aqua, "M37 33Q16 29 13 40Q37 51 37 33Z") +
        path(gold, "M51 23L60 28L51 32Z") +
        dot(ink, 42, 22, 3),
    ),
    item(
      "Market kitten",
      ears(orange) +
        oval(orange, 32, 35, 24, 19) +
        line("M26 18L28 23M38 18L36 23") +
        pair(line("M7 34L14 36M8 43L15 41")) +
        eyes(33) +
        muzzle(43),
    ),
    item(
      "Toy guard",
      box(red, 17, 37, 30, 19) +
        box(peach, 14, 18, 36, 25, 10) +
        eyes(32, 8) +
        box(blue, 11, 9, 42, 16) +
        box(gold, 9, 21, 46, 6) +
        dot(gold, 32, 15, 4) +
        line("M23 47H41M23 52H41", gold, 2),
    ),
  ],
  farm: [
    item(
      "Hatchling",
      oval(gold, 32, 31, 22, 21) +
        path(gold, "M25 12Q20 1 32 11L41 6L39 13") +
        eyes(25) +
        path(orange, "M26 33L32 29L38 33L32 37Z") +
        path(
          milk,
          "M9 36L18 44L25 38L34 46L43 38L49 43L55 36Q53 58 32 58Q11 58 9 36Z",
        ),
    ),
    item(
      "Summer sunflower",
      spin(10, oval(gold, 32, 16, 6, 11)) +
        oval(umber, 32, 32, 14) +
        pair(line("M25 29L28 34M32 25L35 30M28 38L32 40", peach, 2)),
    ),
    item(
      "Giant strawberry",
      path(red, "M32 57C6 48 0 10 32 17C64 10 58 48 32 57Z") +
        path(
          leaf,
          "M10 13L25 14L33 5L38 14L54 12L41 21L47 28L32 23L19 28L22 21Z",
        ) +
        pair(line("M20 33V35M27 42V44", cream, 3)),
    ),
    item(
      "Marzipan piglet",
      pair(path(pink, "M13 29Q-2-2 27 16Z")) +
        oval(pink, 32, 34, 24, 20) +
        eyes(29, 12) +
        oval(peach, 32, 41, 12, 8) +
        pair(dot(ink, 28, 41, 2, 3)),
    ),
    item(
      "Honeybee",
      turn(
        15,
        feelers +
          wings(aqua) +
          oval(gold, 32, 35, 13, 20) +
          line("M21 40H43M24 48H40", ink, 5) +
          eyes(28, 6),
      ),
    ),
    item(
      "Straw friend",
      oval(peach, 32, 36, 20, 19) +
        pair(line("M17 31L8 39M19 40L11 45", orange, 5)) +
        grin(36) +
        box(gold, 17, 8, 30, 20, 6) +
        box(red, 17, 18, 30, 7) +
        box(gold, 6, 23, 52, 7),
    ),
    item(
      "Lucky clover",
      spin(
        4,
        path(pine, "M32 32C2 12 24 0 32 14C40 0 62 12 32 32Z") +
          line("M32 28L27 19", leaf),
      ) + dot(gold, 32, 32, 4),
    ),
    item(
      "Blackberry jam",
      box(plum, 13, 16, 38, 39, 7) +
        box(cream, 16, 28, 32, 20) +
        oval(plum, 32, 39, 7) +
        line("M31 33L37 30", pine) +
        path(red, "M14 9H50L55 23Q49 29 43 23Q32 29 21 23Q15 29 9 23Z") +
        line("M22 13L21 20M32 13V20M42 13L43 20", milk),
    ),
  ],
  forest: [
    item(
      "Bramble fox",
      ears(orange) +
        path(orange, "M6 37Q32-6 58 37L32 56Z") +
        path(cream, "M6 37Q23 32 32 48Q41 32 58 37L32 56Z") +
        eyes(31, 8) +
        dot(ink, 32, 48, 5, 4),
    ),
    item(
      "Giant acorn",
      turn(
        23,
        line("M32 20Q29 9 38 5", umber, 5) +
          path(tan, "M13 28Q12 49 32 58Q52 49 51 28Z") +
          path(umber, "M9 30Q7 12 32 12Q57 12 55 30Z") +
          line("M20 22L24 26M29 18L33 22M40 21L44 25", peach) +
          line("M20 36L24 44", cream),
      ),
    ),
    item("Polka cap", cap(red, cream)),
    item(
      "Sapphire butterfly",
      feelers +
        wings(sky) +
        pair(oval(aqua, 16, 23, 5, 4) + dot(pink, 20, 44, 4)) +
        oval(plum, 32, 32, 5, 15),
    ),
    item(
      "Sleepy owl",
      ears(umber) +
        oval(tan, 32, 34, 22, 23) +
        pair(
          oval(cream, 22, 29, 10) +
            line("M18 30Q22 34 26 30") +
            dot(umber, 25, 45, 2.5),
        ) +
        path(gold, "M27 36H37L32 42Z"),
    ),
    item(
      "Ember leaf",
      turn(
        30,
        path(
          orange,
          "M32 54Q5 50 12 28L19 32Q13 15 32 5Q51 15 45 32L52 28Q59 50 32 54Z",
        ) + line("M32 58V19M32 42L22 34M32 33L41 24"),
      ),
    ),
    item(
      "Dewdrop tonic",
      box(tan, 24, 6, 16, 13) +
        path(aqua, "M22 17H42V23C67 39 51 58 32 58S-3 39 22 23Z") +
        path(pine, "M11 37Q25 42 32 36Q40 31 53 37Q55 58 32 58Q9 58 11 37Z") +
        box(milk, 19, 14, 26, 7) +
        sparkle(23, 36, 9) +
        dot(mint, 39, 44, 4),
    ),
    item(
      "Oak fawn",
      pair(
        line("M25 27L17 15V6M17 16L9 12", umber, 5) +
          path(tan, "M23 32Q7 33 5 20Q18 18 23 32Z"),
      ) +
        oval(tan, 32, 37, 18, 20) +
        eyes(36, 8) +
        muzzle(47) +
        pair(dot(cream, 27, 25, 2.5)),
    ),
  ],
  peaks: [
    item(
      "Little yeti",
      path(
        milk,
        "M8 30Q8 6 32 8Q56 6 56 30L60 42L53 40L50 52L43 48L32 58L21 48L14 52L11 40L4 42Z",
      ) +
        oval(aqua, 32, 32, 18, 15) +
        grin(29, 8),
    ),
    item(
      "Frost star",
      spin(6, line("M32 32V6M23 12L32 20L41 12", blue, 6)) +
        spin(6, line("M32 32V6M23 12L32 20L41 12", aqua, 3)) +
        oval(milk, 32, 32, 6),
    ),
    item("Glacier shard", turn(16, crystal)),
    item(
      "Woolly mitten",
      turn(
        19,
        path(red, "M21 50L6 33Q7 18 20 29V18C20 2 50 2 50 18V50Z") +
          box(milk, 17, 44, 35, 12) +
          line("M35 19V37M26 28H44M29 22L41 34M41 22L29 34", cream, 3),
      ),
    ),
    item(
      "Crag goat",
      pair(
        path(tan, "M15 25Q7-3 27 20Z") + path(cream, "M26 29L5 22Q6 37 24 36Z"),
      ) +
        path(milk, "M13 32Q32-4 51 32L37 53L32 59L27 53Z") +
        eyes(30, 8) +
        muzzle(42),
    ),
    item(
      "Thunder puff",
      path(gold, "M29 31H50L26 59L29 45H18Z") +
        path(
          aqua,
          "M15 41C-3 40 4 18 17 22C19 3 45 3 46 22C61 16 67 42 49 41Z",
        ) +
        eyes(27, 9),
    ),
    item("Sunset opal", jewel(red, orange)),
    item(
      "Snow friend",
      oval(milk, 32, 36, 21) +
        eyes(33) +
        path(orange, "M29 37L43 42L29 43Z") +
        box(pine, 16, 10, 32, 14, 7) +
        oval(gold, 32, 9, 5) +
        box(red, 10, 20, 44, 7) +
        line("M26 49Q32 53 38 49"),
    ),
  ],
  marsh: [
    item(
      "Pond prince",
      oval(leaf, 32, 37, 25, 17) +
        pair(oval(leaf, 19, 24, 11) + oval(milk, 19, 24, 8)) +
        eyes(24, 13) +
        line("M20 39Q32 50 44 39") +
        pair(dot(pink, 15, 38, 4, 3)),
    ),
    item(
      "Firefly lantern",
      oval(gold, 32, 14, 9) +
        box(orange, 15, 22, 34, 31) +
        box(gold, 21, 22, 22, 31) +
        box(pine, 11, 17, 42, 8) +
        box(pine, 12, 49, 40, 8) +
        sparkle(32, 36, 10),
    ),
    item(
      "Lotus carp",
      turn(
        -24,
        path(orange, "M45 32L57 16V48Z") +
          oval(milk, 26, 32, 21, 15) +
          paint(
            path(orange, "M11 23Q25 12 33 21L20 34ZM25 44L44 29Q46 45 25 44Z"),
          ) +
          dot(ink, 15, 32, 3) +
          path(gold, "M28 31Q41 29 34 40Z"),
      ),
    ),
    item(
      "Spiral snail",
      path(mint, "M9 50L38 41Q36 17 51 22Q62 29 50 52H11Z") +
        line("M44 22L42 12M51 22L55 14") +
        dot(ink, 48, 31, 3) +
        oval(orange, 24, 34, 18) +
        line("M39 37C39 17 13 20 13 34S33 46 29 34Q27 30 23 34"),
    ),
    item(
      "Ribbon dragonfly",
      turn(
        24,
        wings(mint) +
          box(blue, 29, 17, 6, 42) +
          oval(pine, 32, 16, 9) +
          eyes(15, 4),
      ),
    ),
    item("Moon lily", lotus + sparkle(26, 25, 8)),
    item(
      "Reed skiff",
      path(umber, "M6 40H58L48 53H16Z") +
        path(milk, "M30 6V39H9Z") +
        path(red, "M35 14L54 35H35Z") +
        line("M19 46H39", gold),
    ),
    item(
      "Blush pearl",
      path(
        pink,
        "M32 52Q-5 38 9 21Q12 13 20 16Q32 1 44 16Q52 13 55 21Q69 38 32 52Z",
      ) +
        pair(line("M32 48L19 20")) +
        oval(milk, 32, 36, 13) +
        dot(violet, 36, 41, 5) +
        path(plum, "M5 40Q32 48 59 40Q32 71 5 40Z"),
    ),
  ],
  road: [
    item(
      "True north compass",
      oval(gold, 32, 32, 26) +
        oval(cream, 32, 32, 20) +
        path(sky, "M16 48L26 26L48 16L38 38Z") +
        path(red, "M26 26L48 16L38 38Z") +
        dot(ink, 32, 32, 3),
    ),
    item(
      "Seven league boot",
      path(umber, "M14 16H40L36 34Q59 33 55 52H11Z") +
        box(tan, 10, 10, 34, 11) +
        path(ink, "M10 49H55V55H10Z") +
        box(gold, 14, 29, 23, 7) +
        box(orange, 22, 27, 9, 11),
    ),
    item(
      "Toy wagon",
      box(tan, 9, 19, 46, 25) +
        line("M10 31H54M21 19V40M43 19V40") +
        box(red, 6, 15, 52, 8) +
        pair(oval(umber, 18, 46, 9) + dot(gold, 18, 46, 4)),
    ),
    item(
      "Travelling hat",
      turn(
        -12,
        path(blue, "M15 44L11 12H53L49 44Z") +
          box(red, 14, 32, 36, 12) +
          box(gold, 26, 30, 12, 14) +
          box(blue, 5, 43, 54, 9),
      ),
    ),
    item(
      "Mystery parcel",
      box(tan, 10, 19, 44, 36) +
        box(gold, 25, 19, 14, 36) +
        box(orange, 7, 15, 50, 10) +
        line("M32 25V53", red, 7) +
        `<g transform="translate(13 -4) scale(.6)">${bow}</g>`,
    ),
    item(
      "Trail pup",
      oval(peach, 32, 34, 22) +
        pair(oval(umber, 12, 26, 7, 16)) +
        eyes(30, 8) +
        box(pink, 27, 41, 10, 16, 5) +
        muzzle(41),
    ),
    item(
      "Treasure chart",
      path(cream, "M8 14L23 8L41 15L56 11V50L41 56L23 49L8 53Z") +
        line("M23 11V48M41 19V52", tan, 2) +
        line("M15 41L16 37M23 34L26 35M34 36L36 33") +
        line("M38 21L49 31M38 31L49 21", red, 4),
    ),
    item(
      "Chestnut pony",
      ears(tan) +
        path(tan, "M13 27Q32 1 51 27L45 49Q32 66 19 49Z") +
        path(umber, "M17 22Q29 3 47 16L31 27L32 20Z") +
        eyes(32, 9) +
        oval(peach, 32, 46, 14, 10) +
        pair(dot(ink, 26, 46, 2)),
    ),
  ],
  caves: [
    item(
      "Violet bat",
      pair(path(plum, "M29 34Q21 13 4 21Q10 29 6 40Q17 37 21 49L32 41Z")) +
        path(violet, "M16 12L28 22H36L48 12V36Q32 56 16 36Z") +
        eyes(31, 8) +
        pair(path(milk, "M25 37H30L27 43Z")),
    ),
    item(
      "Echo geode",
      path(steel, "M6 41L11 18L33 6L52 17L58 43L42 56L18 54Z") +
        path(plum, "M15 39L19 23L33 16L46 23L50 40L38 48L23 45Z") +
        path(violet, "M24 34L33 20L42 34L32 44Z") +
        sparkle(33, 30, 8),
    ),
    item(
      "Miner's lamp",
      path(gold, "M10 45Q8 12 32 12Q56 12 54 45Z") +
        box(orange, 6, 40, 52, 10) +
        box(orange, 26, 10, 12, 30) +
        oval(steel, 32, 29, 12) +
        oval(aqua, 32, 29, 8) +
        sparkle(31, 28, 6),
    ),
    item(
      "Stone pick",
      turn(
        42,
        box(umber, 28, 8, 8, 51) +
          path(steel, "M5 28Q21 5 42 14Q52 16 59 28L37 22H27Z") +
          box(gold, 24, 10, 16, 16) +
          line("M10 25L19 19", milk, 2),
      ),
    ),
    item(
      "Silk spider",
      pair(
        line("M21 30L10 19L12 10M19 33L6 27M18 36L6 42M24 41L15 51", ink, 4),
      ) +
        oval(plum, 32, 27, 16, 18) +
        path(pink, "M32 13L40 22L32 31L24 22Z") +
        oval(violet, 32, 41, 15, 12) +
        eyes(40, 6),
    ),
    item(
      "Friendly wisp",
      path(aqua, "M10 52V29C9 1 53 2 53 29V54L42 47L32 55L21 47L10 55Z") +
        grin(30) +
        sparkle(20, 20, 6),
    ),
    item("Glowcap", cap(blue, mint) + sparkle(23, 17, 7)),
    item(
      "Cinder sprite",
      path(
        orange,
        "M32 57Q3 55 10 24L18 31Q25 26 24 6Q39 9 42 26L50 17Q65 54 32 57Z",
      ) +
        path(gold, "M32 55Q13 52 22 35L28 38L34 24Q56 50 32 55Z") +
        eyes(42, 7),
    ),
  ],
  royal: [
    item(
      "Cherry cupcake",
      path(tan, "M12 31H52L46 55H18Z") +
        line("M24 38L26 51M32 38V51M40 38L38 51", cream) +
        path(pink, "M10 36Q4 25 16 24Q16 13 32 13Q48 13 48 24Q60 25 54 36Z") +
        line("M16 24H33", cream) +
        oval(red, 32, 12, 7) +
        dot(milk, 30, 10, 2),
    ),
    item(
      "Tiny planet",
      turn(
        -23,
        oval(plum, 32, 32, 19) +
          line("M20 22H37M31 40H46", violet, 4) +
          path(
            gold,
            "M14 27C-19 42 83 43 50 27C65 29 68 44 32 44S-1 29 14 27Z",
          ),
      ) +
        sparkle(24, 24, 7) +
        oval(gold, 49, 12, 4),
    ),
    item(
      "Starsteel blade",
      turn(
        40,
        box(umber, 27, 33, 10, 24) +
          path(aqua, "M24 36V16L32 3L40 16V36Z") +
          line("M32 13V32", milk) +
          box(gold, 15, 34, 34, 7) +
          oval(red, 32, 38, 6) +
          oval(gold, 32, 57, 4),
      ),
    ),
    item(
      "Moonlight rose",
      leaves +
        oval(red, 32, 26, 21, 19) +
        path(pink, "M15 19Q24 3 44 17Q35 39 15 19Z") +
        path(red, "M16 32Q25 13 48 26Q36 42 16 32Z") +
        sparkle(24, 19, 6),
    ),
    item("Sun crown", crown + pair(oval(red, 9, 16, 4)) + oval(aqua, 32, 8, 4)),
    item(
      "Champion's shield",
      path(gold, "M8 17L32 6L56 17Q57 49 32 58Q7 49 8 17Z") +
        path(blue, "M14 21L32 13L50 21Q50 42 32 51Q14 42 14 21Z") +
        `<g transform="translate(15 14) scale(.53)">${star}</g>`,
    ),
    item(
      "Book of spells",
      turn(
        -13,
        box(plum, 12, 8, 39, 48) +
          box(cream, 12, 45, 39, 11) +
          line("M20 10V43") +
          path(gold, "M34 14L38 23L47 27L38 31L34 40L30 31L22 27L30 23Z") +
          path(red, "M35 50H45V61L40 57L35 61Z"),
      ),
    ),
    item(
      "Dragon egg",
      path(mint, "M32 6C50 6 69 58 32 58S14 6 32 6Z") +
        path(
          pine,
          "M12 37L22 30L32 39L42 30L52 37V43L42 37L32 46L22 37L12 43Z",
        ) +
        dot(gold, 34, 23, 5) +
        sparkle(24, 18, 6),
    ),
  ],
};
