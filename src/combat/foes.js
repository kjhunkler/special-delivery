// The kinds of foe. An ordinary swing of the sword takes one point of
// health. `reach` is how close they come before attacking, `windup` the
// warning before a blow in seconds, `area` the radius of the ground it
// covers. `far` foes keep their distance, `heavy` ones shrug off blows.
// `guard` says from where a shield stops ordinary swings.
const foe = (
  family,
  health,
  radius,
  speed,
  reach,
  windup,
  area,
  coins,
  rest,
) => ({
  family,
  health,
  radius,
  speed,
  reach,
  windup,
  area,
  coins,
  ...rest,
});
export const kinds = {
  // Small, nervous, slings acorns from a distance.
  slinger: foe("goblin", 4, 0.42, 2.9, 8, 0.85, 0.5, 4, { far: true }),
  // Small, quick, with a wooden club.
  scrapper: foe("goblin", 6, 0.45, 3.5, 1.75, 0.6, 1.15, 5),
  // Middling. A pot-lid shield stops swings from the front.
  guard: foe("goblin", 8, 0.55, 2.5, 1.9, 0.75, 1.25, 8, { guard: "front" }),
  // Small and round, lobs fizzing mushrooms.
  bomber: foe("goblin", 5, 0.48, 2.4, 7, 1, 2, 7, { far: true }),
  // Twice the courier's width, with a tree trunk for a club.
  brute: foe("goblin", 16, 1, 2, 2.6, 1.15, 2.5, 20, { heavy: true }),
  // A knee-high stone that curls up and bowls down a lane. Its strike is
  // the roll itself, `dash` units long.
  roller: foe("golem", 5, 0.5, 2.6, 6, 0.85, 0.75, 6, {
    dash: 7.5,
    strike: 0.6,
  }),
  // Pulls a rock from the ground and lobs it. It bursts where it lands.
  hurler: foe("golem", 8, 0.62, 1.9, 8.5, 1.1, 1.7, 9, { far: true }),
  // Crusted all over in crystal until a heavy blow cracks it open.
  crystal: foe("golem", 9, 0.65, 2.3, 2, 0.8, 1.5, 12, { guard: "all" }),
  // A walking boulder pile twice the courier's height.
  colossus: foe("golem", 20, 1.25, 1.6, 3, 1.35, 3.3, 28, { heavy: true }),
};
// These creatures borrow a combat style, but do not count toward a
// goblin or golem hunt. Keep guide destinations and credited kills in sync.
export const huntable = (breed) =>
  !["bone", "spider", "crab", "zombie"].includes(breed);
export const families = { goblin: "slinger", golem: "roller" };

// What a foe can be doing. `t` runs from 0 to 1 through every act that
// has a length, and is seconds elapsed for the others.
export const acts = {
  idle: 0,
  chase: 0,
  confused: 0,
  retreat: 0,
  // Spots the courier and hops in surprise.
  alert: 0.6,
  // Its length comes from the kind. The blow lands as it ends.
  windup: 1,
  strike: 0.28,
  recover: 0.8,
  hurt: 0.26,
  stunned: 1.8,
  // Topples over and vanishes in a puff.
  fall: 0.75,
  gone: 0,
};
