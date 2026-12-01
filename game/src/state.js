// Sunny Hollow Garden — game state: what a garden is, and how to make a fresh one.
import { BEDS, CROPS, DAYS_PER_SEASON, PLOTS_PER_BED, SEASONS, START_COINS } from './config.js';

/** A mulberry32 seeded random, so screenshot scenes are reproducible. */
export function makeRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One plot: empty soil, or a crop growing in it. */
export function emptyPlot() {
  return { cropId: null, growth: 0, moisture: 55, weed: false, pest: false, withered: false, plantedDay: 0 };
}

export function createGameState(seed = 20261201) {
  const rand = makeRandom(seed);
  const plots = [];
  for (let b = 0; b < BEDS; b += 1) {
    for (let p = 0; p < PLOTS_PER_BED; p += 1) plots.push(emptyPlot());
  }
  const seedInv = {};
  for (const crop of CROPS) seedInv[crop.id] = 0;
  seedInv.pea = 2; seedInv.carrot = 2; seedInv.radish = 2;
  return {
    rand,
    coins: START_COINS,
    season: 0,
    day: 1,
    weather: 'sunny',
    plots,
    seedInv,
    harvestInv: {},
    selected: { kind: 'water', cropId: null },
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, sold: 0, weedsPulled: 0 },
    yearDone: false,
    message: 'Welcome to Sunny Hollow! Pick a seed, plant it, water it, and harvest when ripe.',
    messageAt: 0,
    mouse: { x: 640, y: 360, inside: false },
    hoverPlot: -1,
    particles: [],
    floats: [],
    muted: false,
    startedAt: Date.now(),
  };
}

export function seasonOf(state) {
  return SEASONS[state.season];
}

export function dayLabel(state) {
  return `Day ${state.day} of ${DAYS_PER_SEASON}`;
}

/** Growth stage 0..3 of a plot's crop: 0 seed, 1 sprout, 2 growing, 3 ripe. */
export function growthStage(plot, crop) {
  if (!crop) return -1;
  if (plot.growth >= crop.days) return 3;
  const f = plot.growth / crop.days;
  if (f < 0.25) return 0;
  if (f < 0.55) return 1;
  return 2;
}

export function isRipe(plot, crop) {
  return crop !== null && plot.growth >= crop.days && !plot.withered;
}

export function totalHarvestValue(state) {
  let total = 0;
  for (const [id, count] of Object.entries(state.harvestInv)) {
    const crop = CROPS.find((c) => c.id === id);
    if (crop) total += crop.price * count;
  }
  return total;
}

export function harvestCount(state) {
  return Object.values(state.harvestInv).reduce((a, b) => a + b, 0);
}
