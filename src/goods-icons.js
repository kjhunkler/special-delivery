// One bold picture for each good and foe, for the HUD, speech bubbles and plaques.
// Plain fills only, so that copies on one page never share gradient ids.
const ink = "#57291b";
const draw = (inner, width = 3.5) =>
  `<g fill="none" stroke="${ink}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;
const path = (d, fill = "none", more = "") =>
  `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, color, width) =>
  path(d, "none", `stroke="${color}" stroke-width="${width}"`);
const dot = (x, y, r, fill, more = "") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const egg = (x, y, rx, ry, turn, fill, more = "") =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${turn} ${x} ${y})" ${more}/>`;
const bare = 'stroke="none"';

function blossom(x, y, fill) {
  const petals = [0, 1, 2, 3, 4].map((i) => {
    const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    return [x + 7 * Math.cos(a), y + 7 * Math.sin(a)].map((n) => n.toFixed(1));
  });
  return (
    petals.map(([a, b]) => dot(a, b, 5.4, fill)).join("") +
    petals.map(([a, b]) => dot(a, b, 4.2, fill, bare)).join("") +
    dot(x, y, 4.2, "#ffd23f", 'stroke-width="2"')
  );
}

function ear(turn) {
  let grains = "";
  for (const y of [35, 27, 19])
    for (const s of [-1, 1])
      grains += egg(32 + s * 5, y, 3.8, 6.4, s * 32, "#ffc93c");
  return `<g transform="rotate(${turn} 32 58)" stroke-width="2.5">${grains}${egg(32, 10, 3.8, 6.8, 0, "#ffc93c")}</g>`;
}

const goblinFace = draw(
  path(
    "M16 27Q8 14 1 14 2 34 16 41ZM48 27Q56 14 63 14 62 34 48 41Z",
    "#6db33f",
  ) +
    path(
      "M14 32Q8 24 5 19 7 31 14 37ZM50 32Q56 24 59 19 57 31 50 37Z",
      "#f2a08a",
      bare,
    ) +
    path(
      "M32 9C47 9 53 20 52 33 51 48 42 58 32 58S13 48 12 33C11 20 17 9 32 9Z",
      "#7cc748",
    ) +
    path("M27 10Q28 3 34 3 32 7 37 10", "#4c8a2c") +
    dot(23, 29, 6.5, "#ffe34d", 'stroke-width="2.5"') +
    dot(41, 29, 6.5, "#ffe34d", 'stroke-width="2.5"') +
    dot(24.5, 30, 2.6, ink, bare) +
    dot(39.5, 30, 2.6, ink, bare) +
    line("M16 21Q22 19 28 22M36 20Q42 14 48 17", ink, 4.5) +
    path("M29 37Q32 33 35 37", "none", 'stroke-width="3"') +
    path("M18 43Q31 47 47 37 45 52 33 52 22 52 18 43Z", "#7a2430") +
    path("M36 43 40 49 43 40Z", "#ffffff", 'stroke-width="1.5"'),
);

// The faces of foes. Each kind keeps one silhouette and one colour of its own.
const twice = (inner) =>
  inner + `<g transform="matrix(-1 0 0 1 64 0)">${inner}</g>`;
const earPair = (y, fill, k = 1) =>
  twice(
    `<g transform="translate(0 ${y})">${path(`M18 2Q${10 - 4 * k} ${-9 * k} 2 ${-10 * k} 2 ${8 * k} 17 14Z`, fill)}</g>`,
  );
const eyePair = (dx, y, r, fill = "#ffe34d", pupil = true) =>
  twice(
    dot(32 - dx, y, r, fill, 'stroke-width="2.5"') +
      (pupil ? dot(33 - dx, y + 0.5, r * 0.42, ink, bare) : ""),
  );
const glare = (dx, y, fill = "#8df6ff", k = 1) =>
  twice(
    path(
      `M${32 - dx - 6 * k} ${y - 4 * k}L${32 - dx + 6 * k} ${y}Q${32 - dx + 4 * k} ${y + 7 * k} ${32 - dx - 1 * k} ${y + 6 * k}T${32 - dx - 6 * k} ${y - 4 * k}Z`,
      fill,
      'stroke-width="2.5"',
    ),
  );

export const icons = {
  letter: draw(
    `<rect x="5" y="13" width="54" height="38" rx="5" fill="#fff0bd"/>` +
      path("M7 48 25 32M57 48 39 32", "none", 'stroke-width="2.5"') +
      path("M7 15 32 37 57 15", "#ffdf98") +
      dot(32, 35, 7.5, "#e8402f"),
  ),
  bread: draw(
    path(
      "M5 37C5 22 17 14 32 14S59 22 59 37Q59 50 50 50H14Q5 50 5 37Z",
      "#e2923c",
    ) +
      line("M11 42Q32 47 53 42", "#b9632d", 4) +
      line("M17 24 23 35M30 20 36 32M43 22 48 32", ink, 9) +
      line("M17 24 23 35M30 20 36 32M43 22 48 32", "#ffe6a8", 5),
  ),
  flowers: draw(
    path(
      "M23 38Q8 42 8 31 18 28 26 36M41 38Q56 42 56 31 46 28 38 36",
      "#5fae42",
    ) +
      path("M17 38H47L37 60H27Z", "#8f63d2") +
      path("M32 41 32 57", "none", 'stroke-width="2.5"') +
      blossom(18, 24, "#ff6f91") +
      blossom(46, 24, "#ff9a3d") +
      blossom(32, 15, "#fff4dc"),
  ),
  cloth: draw(
    path("M9 20V55Q14 60 20 55T32 55 43 55 53 53V20Z", "#19a89d") +
      line("M11 45Q16 49 21 45T32 45 43 45 51 44", "#ffd35c", 4) +
      [
        [18, 34],
        [31, 34],
        [44, 34],
      ]
        .map(([x, y]) => dot(x, y, 2.8, "#ffd35c", bare))
        .join("") +
      path("M14 6H50V26H14A10 10 0 0 1 14 6Z", "#2cc4b6") +
      egg(50, 16, 8, 10, 0, "#fff0c9") +
      path("M50 21Q46 18 47 14T53 14 51 18", "none", 'stroke-width="2.5"'),
  ),
  pot: draw(
    path("M17 23Q4 22 7 33T17 42M47 23Q60 22 57 33T47 42") +
      path(
        "M22 11 25 19C13 23 10 31 11 39 12 51 21 58 32 58S52 51 53 39C54 31 51 23 39 19L42 11Z",
        "#d9683a",
      ) +
      path("M12 32H52L53 42H11Z", "#ffcf6b", 'stroke-width="2.5"') +
      line("M15 39 20 35 26 39 32 35 38 39 44 35 49 39", "#a83c22", 3) +
      egg(32, 10, 12, 4.5, 0, "#8c3a20"),
  ),
  horseshoe: draw(
    line("M17 53C4 33 10 12 32 12S60 33 47 53", ink, 18) +
      line("M17 53C4 33 10 12 32 12S60 33 47 53", "#9db4c9", 11) +
      line("M14 24Q19 13 30 11", "#e4f0f7", 3) +
      [
        [13, 37],
        [15.5, 47],
        [51, 37],
        [48.5, 47],
        [21, 17],
        [43, 17],
      ]
        .map(([x, y]) => dot(x, y, 2.3, ink, bare))
        .join(""),
  ),
  potion: draw(
    path(
      "M25 14V26C14 30 9 37 9 44 9 54 19 59 32 59S55 54 55 44C55 37 50 30 39 26V14Z",
      "#d9f3ff",
    ) +
      path(
        "M12 40Q22 35 32 40T52 40C55 52 45 57 32 57S9 52 12 40Z",
        "#b04be0",
        bare,
      ) +
      line("M12 40Q22 35 32 40T52 40", "#e7a4ff", 3) +
      dot(23, 48, 3.4, "#f0c1ff", bare) +
      dot(34, 51, 2.4, "#f0c1ff", bare) +
      dot(41, 46, 3, "#f0c1ff", bare) +
      `<rect x="21" y="12" width="22" height="6" rx="3" fill="#d9f3ff"/>` +
      path("M25 12 24 4H40L39 12Z", "#c98645"),
  ),
  wheat: draw(
    line("M32 58 16 24M32 58V20M32 58 48 24", ink, 5) +
      line("M32 58 16 24M32 58V20M32 58 48 24", "#d99a2b", 2) +
      ear(-31) +
      ear(31) +
      ear(0) +
      path("M26 45H38L40 61H24Z", "#e5a730") +
      line("M26 49H38", "#d23c2c", 5),
  ),
  milk: draw(
    path(
      "M24 13V22Q15 28 15 37V54Q15 60 21 60H43Q49 60 49 54V37Q49 28 40 22V13Z",
      "#e3f5ff",
    ) +
      path(
        "M17 36Q24 32 32 36T47 36V54Q47 58 43 58H21Q17 58 17 54Z",
        "#ffffff",
        bare,
      ) +
      line("M17 36Q24 32 32 36T47 36", "#a9d3ea", 2.5) +
      path(
        "M17 41Q27 38 28 45T17 52ZM47 40Q38 40 39 46T47 49ZM29 58Q30 50 36 52T41 58Z",
        "#4a3a44",
        bare,
      ) +
      `<rect x="21" y="4" width="22" height="10" rx="4" fill="#3b86d8"/>`,
  ),
  egg: draw(
    egg(19, 28, 10, 14, -14, "#ffd9a8") +
      egg(45, 28, 10, 14, 14, "#e8f3f2") +
      egg(32, 25, 11.5, 16, 0, "#fff6df") +
      path("M4 36Q32 45 60 36 58 58 32 58T4 36Z", "#b5752f") +
      line("M13 45 24 51M27 46 39 52M52 44 42 50", "#f0bd62", 3.5),
  ),
  wool: draw(
    dot(31, 30, 24, "#ff8fb0") +
      line(
        "M13 19Q31 15 47 33M9 29Q29 25 40 44M12 40Q24 38 30 50",
        "#c94876",
        3.5,
      ) +
      line("M31 8Q48 15 51 29M22 10Q26 9 29 9", "#c94876", 3.5) +
      path("M30 54Q42 60 48 56T60 58", "none", 'stroke-width="7"') +
      line("M30 54Q42 60 48 56T60 58", "#ff8fb0", 3),
  ),
  mushroom: draw(
    path("M23 34Q25 46 20 54 21 60 32 60T44 54Q39 46 41 34Z", "#fff0d2") +
      path("M4 35C4 17 17 5 32 5S60 17 60 35Q46 42 32 41T4 35Z", "#e53e31") +
      [
        [31, 14, 5.5],
        [17, 25, 5],
        [46, 24, 5.5],
        [32, 31, 4.5],
      ]
        .map(([x, y, r]) => dot(x, y, r, "#fff7e6", bare))
        .join(""),
  ),
  carrot: draw(
    path(
      "M41 23Q28 12 39 5 45 9 44 17 50 5 58 6 59 14 47 20 55 19 59 25 52 36 41 23Z",
      "#4fae3b",
    ) +
      path(
        "M45 34C49 25 39 15 30 19 21 24 11 42 6 58 22 53 40 43 45 34Z",
        "#ff8a24",
      ) +
      line("M26 29 33 34M37 40 32 36M18 40 24 44", "#c9540f", 3.5),
  ),
  pumpkin: draw(
    path("M29 19Q31 10 24 7L31 3Q38 9 37 19Z", "#5c9b3a") +
      egg(17, 38, 13, 19, 0, "#f07c1b") +
      egg(47, 38, 13, 19, 0, "#f07c1b") +
      egg(24, 38, 12, 20, 0, "#ff9430") +
      egg(40, 38, 12, 20, 0, "#ff9430") +
      egg(32, 38, 9.5, 20.5, 0, "#ffa947"),
  ),
  apple: draw(
    path(
      "M32 20C24 12 7 15 7 34 7 48 17 60 25 59 29 58 35 58 39 59 47 60 57 48 57 34 57 15 40 12 32 20Z",
      "#e93a33",
    ) +
      line("M15 33Q15 25 21 23", "#ffb3a1", 5) +
      path("M32 21Q32 12 27 6", "none", 'stroke-width="5"') +
      path("M33 13Q37 2 52 5 48 17 33 13Z", "#62b344"),
  ),
  hay: draw(
    line(
      "M11 19 5 12M24 14 20 5M33 14 34 5M46 14 51 5M56 44 62 51M6 52 2 60M27 54 25 61M46 54 50 61",
      ink,
      6,
    ) +
      line(
        "M11 19 5 12M24 14 20 5M33 14 34 5M46 14 51 5M56 44 62 51M6 52 2 60M27 54 25 61M46 54 50 61",
        "#ffcf4a",
        2.5,
      ) +
      path("M5 25 17 14H59V41L48 54H5Z", "#ffcf4a") +
      path("M5 25 17 14H59L48 25Z", "#ffe27d", bare) +
      line(
        "M10 30 11 38M9 43 12 49M20 30 26 33M27 38 21 41M21 47 28 48M41 31 43 38M43 44 41 50M52 28 54 35M53 40 51 45M22 20 28 19M41 19 36 21",
        "#c98a1f",
        3,
      ) +
      line("M16 53V25L27 15M35 53V25L46 15", "#8a4a22", 3.5),
  ),
  wood: draw(
    [
      [15, 46],
      [38, 48],
      [26, 27],
    ]
      .map(
        ([x, y]) =>
          line(`M${x} ${y} ${x + 13} ${y - 12}`, ink, 23.5) +
          line(`M${x} ${y} ${x + 13} ${y - 12}`, "#a9622f", 16.5) +
          line(`M${x + 7} ${y - 14} ${x + 12} ${y - 18}`, "#c98645", 3),
      )
      .join("") +
      line("M26 14Q33 5 43 11L57 35Q60 43 54 49", ink, 9) +
      line("M26 14Q33 5 43 11L57 35Q60 43 54 49", "#ffd35c", 4) +
      [
        [15, 46],
        [38, 48],
        [26, 27],
      ]
        .map(
          ([x, y]) =>
            dot(x, y, 10.5, "#ffdf9e") +
            dot(x, y, 5.5, "none", 'stroke="#c98645" stroke-width="2.5"') +
            dot(x, y, 1.6, "#c98645", bare),
        )
        .join(""),
  ),
  berry: draw(
    path("M9 34C9 -4 55 -4 55 34", "none", 'stroke-width="8"') +
      line("M9 34C9 -4 55 -4 55 34", "#d99a4e", 3) +
      path("M41 23Q44 11 57 13 56 25 41 27Z", "#5fae42") +
      [
        [15, 32, "#3f6fd8"],
        [49, 32, "#e5383b"],
        [25, 23, "#e5383b"],
        [38, 23, "#3f6fd8"],
        [32, 34, "#4f83ee"],
      ]
        .map(
          ([x, y, c]) =>
            dot(x, y, 8, c) + dot(x - 2.5, y - 3, 2, "#ffffff", bare),
        )
        .join("") +
      path("M5 37H59L53 55Q52 60 46 60H18Q12 60 11 55Z", "#c98645") +
      line("M13 48H51", "#8a4a22", 3) +
      line("M21 42V46M32 42V46M43 42V46M26 51V55M38 51V55", "#f0bd62", 4),
  ),
  honey: draw(
    line("M43 17 57 4", ink, 8) +
      line("M43 17 57 4", "#c98645", 3.5) +
      path(
        "M14 21C5 30 5 43 12 52Q15 58 22 58H42Q49 58 52 52C59 43 59 30 50 21Z",
        "#f7dfae",
      ) +
      path(
        "M11 15H53Q56 24 51 27V34Q47 40 43 34V31Q40 27 36 31V43Q32 49 27 43V31Q24 27 21 30V34Q17 39 13 33V27Q8 23 11 15Z",
        "#ffb01f",
      ) +
      line("M17 20H33", "#fff0ae", 3.5),
  ),
  gem: draw(
    path("M15 9H49L61 25 32 60 3 25Z", "#e8265f") +
      path("M15 9H49L43 25H21Z", "#ff8fb3", bare) +
      path("M3 25 15 9 21 25ZM43 25 49 9 61 25Z", "#ff5b8c", bare) +
      path("M21 25H43L32 60Z", "#ff4a80", bare) +
      path(
        "M15 9H49L61 25 32 60 3 25ZM3 25H61M15 9 21 25 32 60 43 25 49 9",
        "none",
        'stroke-width="2.8"',
      ) +
      line("M21 14H33", "#ffffff", 4),
  ),
  cheese: draw(
    path(
      "M4 19V34C4 43 13 48 21 49V34L32 21 50 32V46C56 43 60 39 60 34V19Z",
      "#f2a51f",
    ) +
      path(
        "M32 20 50 31V46L32 35ZM32 20 20 33V48L32 35Z",
        "#ffe89a",
        'stroke-width="2.5"',
      ) +
      path(
        "M32 20 20 32C10 30 4 25 4 19 4 11 16 5 32 5S60 11 60 19C60 24 56 28 50 31Z",
        "#ffcf3f",
      ) +
      egg(17, 17, 4, 2.6, 0, "#d98a1c", bare) +
      egg(35, 11, 4.5, 2.6, 0, "#d98a1c", bare) +
      egg(49, 20, 3.5, 2.4, 0, "#d98a1c", bare) +
      path("M34 34 22 47V60Q38 64 53 58V45Z", "#ffe89a") +
      path("M34 34 22 47Q38 51 53 45Z", "#ffcf3f") +
      dot(31, 55, 3, "#d98a1c", bare) +
      dot(43, 53, 3.6, "#d98a1c", bare),
  ),
  coin: draw(
    dot(32, 32, 26, "#f0a41f") +
      dot(32, 32, 19.5, "#ffd84d", 'stroke="#c47a12" stroke-width="2.5"') +
      path(
        "M32 17 36.5 26.5 47 28 39.5 35 41.5 45.5 32 40.5 22.5 45.5 24.5 35 17 28 27.5 26.5Z",
        "#fff3b0",
        'stroke="#c47a12" stroke-width="2.5"',
      ),
  ),
  cart: draw(
    dot(37, 43, 13, "#b9632d") +
      line("M44 34H61", ink, 8) +
      line("M44 34H60", "#e99644", 3.5) +
      path("M3 14H50L46 37H8Z", "#e99644") +
      line("M7 22H47M8 29H46", "#a9521f", 3) +
      dot(25, 44, 15, "#d37a35") +
      dot(25, 44, 9.5, "#fff0c9", 'stroke-width="2.5"') +
      path("M25 35V53M16 44H34", "none", 'stroke-width="3"') +
      dot(25, 44, 3.5, "#ffc15b", 'stroke-width="2.5"'),
  ),
  goblin: goblinFace,
  swords: draw(
    [1, -1]
      .map(
        (side) =>
          `<g transform="translate(${side > 0 ? 0 : 64} 0) scale(${side} 1)">` +
          line("M50 50 58 58", ink, 9) +
          line("M50 50 58 58", "#a9522f", 4) +
          path("M5 5 17 8 49 40 40 49 8 17Z", "#e8c48a") +
          line("M11 11 41 41", "#b97a3c", 3) +
          line("M38 54 54 38", ink, 10) +
          line("M38 54 54 38", "#ffc93c", 5) +
          "</g>",
      )
      .join(""),
  ),
  bag: draw(
    path("M13 27C13 1 51 1 51 27", "none", 'stroke-width="9"') +
      line("M13 27C13 1 51 1 51 27", "#c98645", 3.5) +
      `<rect x="6" y="22" width="52" height="37" rx="8" fill="#b5642e"/>` +
      path("M6 29Q6 22 14 22H50Q58 22 58 29 55 45 32 45T6 29Z", "#dc8a44") +
      `<rect x="26" y="38" width="12" height="13" rx="3" fill="#ffd257"/>`,
  ),
  "foe-goblin": goblinFace,
  "foe-slinger": draw(
    earPair(35, "#9ccb3c") +
      dot(32, 39, 19, "#a9da45") +
      path(
        "M46 2C22 2 9 20 10 47Q14 52 19 47 17 31 32 27 47 31 45 47 50 52 54 47 55 29 41 14Q41 7 46 2Z",
        "#d2502f",
      ) +
      eyePair(7.5, 38, 5.5) +
      line("M25 49Q29 52 34 49", ink, 3) +
      `<g transform="translate(2 3) rotate(18 49 48) translate(8.8 8.6) scale(.82)">${egg(49, 52, 8, 9.5, 0, "#d98a3a")}${path("M38 48Q38 38 49 38T60 48Q49 52 38 48Z", "#7a4b2a")}${line("M49 38V34", ink, 4)}</g>`,
  ),
  "foe-scrapper": draw(
    earPair(37, "#5cb83f", 1.1) +
      path("M13 26H51V41Q50 59 32 59T13 41Z", "#6cc94c") +
      line("M50 20 62 15", ink, 10) +
      line("M50 20 61 15.5", "#8a5530", 4.5) +
      path("M13 25V13Q13 4 23 4H41Q51 4 51 13V25Z", "#9fb0c2") +
      line("M20 19V13Q20 10 24 10", "#e6f0f7", 3.5) +
      `<rect x="8" y="22" width="48" height="8" rx="4" fill="#6f8196"/>` +
      eyePair(9, 38, 5.5) +
      path(
        "M20 48Q32 52 44 47 43 55 32 55T20 48Z",
        "#7a2430",
        'stroke-width="2.5"',
      ) +
      path("M25 49.5 28 54 31 50ZM36 50 38 54 41 49Z", "#ffffff", bare),
  ),
  "foe-guard": draw(
    earPair(26, "#3f9f70") +
      path("M13 22H51V38Q48 57 32 57T13 38Z", "#4db884") +
      path("M11 24Q11 10 32 1 53 10 53 24Z", "#8794a3") +
      line("M20 17Q23 12 29 9", "#dfe8ef", 3.5) +
      eyePair(9, 31, 5.5) +
      line("M19 45 28 44", ink, 3.5) +
      dot(43, 45, 17, "#e08a35") +
      dot(43, 45, 10.5, "#ffc75a", 'stroke-width="2.5"') +
      dot(43, 45, 4, "#8794a3", 'stroke-width="2.5"'),
  ),
  "foe-bomber": draw(
    earPair(38, "#b9c23c", 0.9) +
      egg(32, 43, 20, 17, 0, "#d3da4e") +
      path("M7 25C7 9 19 2 32 2S57 9 57 25Q45 31 32 30T7 25Z", "#e53e31") +
      dot(18, 17, 4, "#fff7e6", bare) +
      dot(33, 10, 4.5, "#fff7e6", bare) +
      dot(47, 18, 4, "#fff7e6", bare) +
      line("M11 37H53", ink, 7) +
      twice(
        dot(22.5, 38, 9.5, "#8a5530") +
          dot(22.5, 38, 5.8, "#9be8ff", 'stroke-width="2"') +
          dot(20.5, 36, 1.8, "#ffffff", bare),
      ) +
      path("M23 51Q32 58 41 51", "#7a2430", 'stroke-width="3"'),
  ),
  "foe-brute": draw(
    twice(path("M10 25Q2 19 1 24 1 34 10 36Z", "#4c8a4c")) +
      path(
        "M20 6H44Q53 10 54 24L59 43Q58 60 32 60T5 43L10 24Q11 10 20 6Z",
        "#5f9d5a",
      ) +
      path("M26 7Q27 1 33 1T39 7", "#26331f") +
      eyePair(9, 27, 4.2) +
      path("M12 21 29 25H35L52 21 50 15 34 19H30L14 15Z", "#2f5836", bare) +
      line("M29 32Q32 35 35 32", ink, 3) +
      path("M12 43Q32 36 52 43L50 53Q32 58 14 53Z", "#7a2430") +
      twice(path("M12 50Q9 34 15 26 19 37 25 48 19 55 12 50Z", "#fff6d8")),
  ),
  "foe-golem": draw(
    path("M14 12 27 7 47 9 57 22 56 46 45 58 19 58 7 46 8 24Z", "#aaa9a6") +
      path("M14 12 27 7 47 9 57 22 40 21 26 24 8 24Z", "#cfcdc6", bare) +
      path(
        "M10 17Q14 4 31 5T53 14Q50 21 45 16 41 24 36 16 29 22 25 15 18 25 10 17Z",
        "#6fae3e",
      ) +
      glare(11, 32) +
      path("M20 46H44V51H20Z", "#5c5a5c", 'stroke-width="3"'),
  ),
  "foe-roller": draw(
    line("M3 25H12M1 38H9M4 51H13", ink, 7) +
      line("M3 25H12M1 38H9M4 51H13", "#fff0bd", 3) +
      dot(37, 34, 24, "#9aa5b5") +
      path("M20 24Q26 12 40 14 30 17 25 27Z", "#d3dce6", bare) +
      line("M47 12 43 18 49 21M22 48 28 46 30 52", "#5b6474", 3) +
      `<g transform="translate(5 1)">${glare(9, 32)}${line("M26 45Q32 42 38 45", ink, 3.5)}</g>`,
  ),
  "foe-hurler": draw(
    path("M17 7 28 2 43 3 49 11 43 21 22 22 14 15Z", "#8d8f98") +
      path("M17 7 28 2 43 3 34 9 22 11Z", "#c9ccd3", bare) +
      twice(
        line("M17 54 7 42 9 21", ink, 13) +
          line("M17 54 7 42 9 21", "#b98d5f", 6.5) +
          dot(11, 17, 7, "#d3a876"),
      ) +
      path("M21 30H43L50 39 47 60H17L14 39Z", "#d3a876") +
      glare(8.5, 41, "#8df6ff", 0.95) +
      line("M26 53H38", ink, 4),
  ),
  "foe-crystal": draw(
    path("M8 34 1 17 18 24ZM56 34 63 17 46 24Z", "#2f8df0") +
      path("M15 27 13 7 21 2 29 24ZM49 27 51 7 43 2 35 24Z", "#46b4ff") +
      path("M23 27V8L32 0 41 8V27Z", "#8be0ff") +
      line("M32 6V24", "#ffffff", 3) +
      path("M12 28 32 22 52 28 56 44 45 59H19L8 44Z", "#7b7f9e") +
      glare(10, 38, "#ffffff") +
      line("M25 51H39", ink, 4),
  ),
  "foe-colossus": draw(
    path("M14 60 16 34H48L50 60Z", "#74695f") +
      twice(
        path("M2 30 9 20 20 19 27 30 25 47 13 53 3 46Z", "#9b8d7e") +
          path(
            "M1 32Q-1 14 14 14T28 31Q24 36 21 30 17 40 12 31 6 41 1 32Z",
            "#5f9f38",
          ),
      ) +
      path("M24 9 29 5H37L42 10 43 25 37 31H27L21 25Z", "#b7a998") +
      glare(5.5, 15, "#ffb52e", 0.72) +
      line("M28 25H36", ink, 3) +
      line("M27 41 33 46 30 53", "#4b423c", 3.5),
  ),
  cave: draw(
    path("M3 60C3 34 14 20 32 20S61 34 61 60Z", "#8f86a8") +
      line("M10 45Q13 33 21 28M54 45Q51 36 47 32", "#beb6d2", 4) +
      path("M15 60C15 41 21 33 32 33S49 41 49 60Z", "#1f1a3a") +
      path("M22 60C22 50 25 45 32 45S42 50 42 60Z", "#3f58c9", bare) +
      path("M19 25 11 17 14 9 25 20ZM45 25 53 17 50 9 39 20Z", "#3d9bf5") +
      path("M23 28V11L32 2 41 11V28L32 33Z", "#5fd0ff") +
      path("M32 5V31L25 27V12Z", "#c9f4ff", bare) +
      path("M3 60H61", "none"),
  ),
  "way-castle": draw(
    path("M8 46 4 17 19 29 32 9 45 29 60 17 56 46Z", "#ffcf3a") +
      path("M8 44H56V57H8Z", "#f0a41f") +
      dot(7, 17, 4.5, "#ffe27d") +
      dot(32, 9, 5.5, "#ffe27d") +
      dot(57, 17, 4.5, "#ffe27d") +
      path("M32 24 38 33 32 42 26 33Z", "#e8322f", 'stroke-width="2.5"') +
      dot(20, 50.5, 3, "#4fb4ff", bare) +
      dot(32, 50.5, 3, "#e8322f", bare) +
      dot(44, 50.5, 3, "#4fb4ff", bare),
  ),
  "way-farm": draw(
    line("M32 58V30", ink, 8) +
      line("M32 58V30", "#d99a2b", 3.5) +
      path("M32 60Q14 59 9 44 26 43 32 60Z", "#6fb544") +
      [47, 34, 21]
        .map((y) =>
          [-1, 1]
            .map((s) => egg(32 + s * 10, y - 3, 6.5, 11, s * 36, "#ffc93c"))
            .join(""),
        )
        .join("") +
      egg(32, 13, 7, 10.5, 0, "#ffdc6b"),
  ),
  "way-forest": draw(
    path("M26 50H38V62H26Z", "#95592f") +
      path("M32 24 57 52H7Z", "#2f8a3f") +
      path("M32 13 51 38H13Z", "#3da34b") +
      path("M32 2 45 23H19Z", "#58bf5b") +
      line("M20 46 28 37M22 32 29 23", "#8bdc78", 3.5),
  ),
  "way-peaks": draw(
    path("M30 59 47 20 62 59Z", "#6d84a8") +
      path("M47 20 53 36 47 33 41 36Z", "#ffffff") +
      path("M2 59 25 5 50 59Z", "#8ba3c4") +
      path("M25 5 50 59H30L25 32Z", "#6b83a6", bare) +
      path("M25 5 36 29 30 26 25 34 19 27 14 31Z", "#ffffff") +
      path("M2 59 25 5 50 59Z"),
  ),
  "way-marsh": draw(
    egg(32, 51, 29, 10, 0, "#4fa65a") +
      twice(
        path("M31 49Q9 52 3 31 21 27 31 49Z", "#f06fae") +
          path("M32 49Q12 39 15 17 32 25 32 49Z", "#ff94c6"),
      ) +
      path("M32 50Q16 30 32 7 48 30 32 50Z", "#ffc4e0") +
      dot(32, 46, 5, "#ffd23f", 'stroke-width="2.5"'),
  ),
  cancel: draw(
    path("M23 13V8Q23 4 27 4H37Q41 4 41 8V13", "none", 'stroke-width="5"') +
      path("M11 21H53L49 56Q48 60 44 60H20Q16 60 15 56Z", "#e5483a") +
      `<rect x="6" y="12" width="52" height="10" rx="4" fill="#ff7a62"/>` +
      line("M24 32 40 49M40 32 24 49", "#ffffff", 7),
  ),
};

// Foes are named by their whole id, everything else is a good.
export const symbolId = (id) => (id.startsWith("foe-") ? id : "good-" + id);

export function installIcons(root = document.body) {
  const holder = document.createElement("div");
  holder.innerHTML =
    '<svg id="good-icons" width="0" height="0" style="position:absolute" aria-hidden="true">' +
    Object.entries(icons)
      .map(
        ([id, art]) =>
          `<symbol id="${symbolId(id)}" viewBox="0 0 64 64">${art}</symbol>`,
      )
      .join("") +
    "</svg>";
  const svg = holder.firstElementChild;
  root.append(svg);
  return svg;
}

// Safari only draws an svg to a canvas when it has its own pixel size.
export function iconUrl(id) {
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64">${icons[id]}</svg>`,
    )
  );
}
