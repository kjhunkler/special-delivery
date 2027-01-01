// Original miniature enamel illustrations. Each item has a unique crest and
// silhouette. Keep these self-contained so they work on cards and shop signs.
const crests = [
  "M0 -9 -6 2 -1 1 -3 9 6 -3 1 -2Z",
  "M0 -8 7 0 0 8 -7 0Z",
  "M0 -9 2 -3 8 -5 5 0 8 5 2 3 0 9 -2 3 -8 5 -5 0 -8 -5 -2 -3Z",
  "M0 -9 3 -3 9 0 3 3 0 9 -3 3 -9 0 -3 -3Z",
  "M-8 -4 -5 5 5 5 8 -4 3 -1 0 -8 -3 -1Z",
  "M0 -9 Q-13 4 0 8 Q13 4 0 -9Z",
];
export function art(i) {
  const n = i.index,
    c = i.color;
  const path = (d, fill = c, stroke = "#211c38", width = 2) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const gem = (x, y, r = 12) =>
    `<g transform="translate(${x} ${y}) scale(${r / 12})">${path("M0 -14 12 -6 10 7 0 14 -10 7 -12 -6Z", "#f8bb48")}${path("M0 -11 9 -5 7 5 0 10 -7 5 -9 -5Z", c, "#593371", 1)}${path(crests[n], "#fffede", "none")}</g>`;
  let body = "";
  if (i.slot === "sword") {
    const w = [7, 11, 5, 10, 6, 9][n];
    const edge = [
      "L7 -21 4 -24 7 -36",
      "L11 -33 7 -42",
      "L5 -30 2 -42",
      "L8 -20 13 -29 8 -28 8 -38",
      "L6 -37",
      "L9 -26 13 -36 7 -33",
    ][n];
    body =
      path(
        `M-${w} 1 L-${w} -32 0 -48 ${edge
          .split(" ")
          .reduce(
            (a, s, k, list) =>
              k % 2 ? a : [s.replace("L", "") + " " + list[k + 1], ...a],
            [],
          )
          .join(" ")} ${w} 1Z`,
      ) +
      path(`M0 -43 -${w - 2} -30 -${w - 2} -4 0 -9Z`, "#fffceb", "none") +
      path("M-4 4H4V26H-4Z", "#85434a") +
      path("M-4 12 4 9M-4 18 4 15M-4 24 4 21", "none", "#ffbf56", 3) +
      path(
        "M-22 -10 -10 -3 0 -5 10 -3 22 -10 18 1 7 6 -7 6 -18 1Z",
        "#ffc85f",
      ) +
      path("M-17 -4 -7 0 7 0 17 -4", "none", "#fff7af") +
      gem(0, 1, 8) +
      gem(0, 29, 5);
    body = `<g transform="translate(39 57) rotate(43)">${body}</g>`;
  } else if (i.slot === "staff") {
    body =
      path("M-4 -20H4L2 40H-2Z", "#ab5c36") +
      path("M-1 -11V36", "none", "#ffbe62") +
      path("M-6 13 5 8M-5 20 5 15M-5 27 4 22", "none", c, 4) +
      path(
        [
          "M-3 -9Q-24 -20 -10 -35Q-11 -25 0 -29Q15 -39 8 -44Q31 -19 3 -9Z",
          "M-5 -10 -23 -34 -11 -29 -12 -43 0 -26 12 -43 11 -29 23 -34 5 -10Z",
          "M-4 -7 -19 -20 -18 -36 -10 -21 10 -21 18 -36 19 -20 4 -7Z",
          "M-4 -8 -22 -28 -9 -24 -14 -42 0 -31 14 -42 9 -24 22 -28 4 -8Z",
          "M-5 -8 Q-31 -29 0 -46 Q-14 -22 16 -25 L5 -8Z",
          "M-6 -7 Q-35 -19 -8 -44 Q-16 -15 0 -19 Q16 -15 8 -44 Q35 -19 6 -7Z",
        ][n],
        "#ffc456",
      ) +
      gem(0, -29, n === 1 || n === 3 ? 9 : 12) +
      gem(0, 39, 5);
    body = `<g transform="translate(45 52) rotate(36)">${body}</g>`;
  } else if (i.slot === "ring") {
    body =
      '<circle cx="48" cy="56" r="24" fill="none" stroke="#361f38" stroke-width="15"/><circle cx="48" cy="56" r="24" fill="none" stroke="#ec9238" stroke-width="11"/><circle cx="48" cy="55" r="23" fill="none" stroke="#ffe79a" stroke-width="5"/>' +
      path("M50 41 17 37 25 27 39 30 48 20 58 30 71 27 79 37Z", "#ffcc61") +
      gem(48, 29, 17) +
      gem(24, 53, 5) +
      gem(72, 53, 5);
    body = `<g transform="rotate(23 48 48)">${body}</g>`;
  } else {
    const boot =
      path("M22 27H58L54 55Q78 56 79 72H25L29 54Z", "#96503a") +
      path("M25 68 54 67Q57 52 72 59L79 68V76H24Z", "#ffcb69") +
      path("M19 22 60 19 62 32 22 38Z") +
      path("M26 51 54 42 55 50 27 59Z") +
      path("M24 27 56 24", "none", "#fff4bd", 3) +
      gem(44, 48, 10) +
      (i.jumps ? path("M35 49 6 33 12 45 6 44 14 56 30 60Z", "#fffbea") : "");
    body = `<g transform="translate(23 -7) scale(.81)">${boot}</g><g transform="translate(-4 7) scale(.94)">${boot}</g>`;
  }
  return `<svg viewBox="0 0 96 96" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="48" r="38" fill="${c}" opacity=".09"/><circle cx="48" cy="48" r="38" fill="none" stroke="${c}" opacity=".45" stroke-dasharray="1 6"/>${body}${path("M18 9 20 16 26 18 20 20 18 27 16 20 10 18 16 16ZM79 54 81 59 86 61 81 62 79 68 77 62 72 61 77 59Z", "#fff5b7", "none")}</svg>`;
}
