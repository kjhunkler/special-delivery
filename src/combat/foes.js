// Goblin kinds. An ordinary swing of the sword takes one point of health.
// `reach` is how close they come before attacking, `windup` the warning
// before a blow in seconds, `area` the radius of the ground it covers.
export const kinds = {
  // Small, nervous, slings acorns from a distance.
  slinger: {
    health: 4,
    radius: 0.42,
    speed: 2.9,
    reach: 8,
    windup: 0.85,
    area: 0.5,
    coins: 4,
  },
  // Small, quick, with a wooden club.
  scrapper: {
    health: 6,
    radius: 0.45,
    speed: 3.5,
    reach: 1.75,
    windup: 0.6,
    area: 1.15,
    coins: 5,
  },
  // Middling. A pot-lid shield stops swings from the front.
  guard: {
    health: 8,
    radius: 0.55,
    speed: 2.5,
    reach: 1.9,
    windup: 0.75,
    area: 1.25,
    coins: 8,
  },
  // Small and round, lobs fizzing mushrooms.
  bomber: {
    health: 5,
    radius: 0.48,
    speed: 2.4,
    reach: 7,
    windup: 1,
    area: 2,
    coins: 7,
  },
  // Twice the courier's width, with a tree trunk for a club.
  brute: {
    health: 16,
    radius: 1,
    speed: 2,
    reach: 2.6,
    windup: 1.15,
    area: 2.5,
    coins: 20,
  },
};

// What a goblin can be doing. `t` runs from 0 to 1 through every act that
// has a length, and is seconds elapsed for the others.
export const acts = {
  idle: 0,
  chase: 0,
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
