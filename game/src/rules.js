// Sunny Hollow Garden — the rules: planting, watering, harvesting, days and seasons.
import { CROP_BY_ID, CROPS, DAYS_PER_SEASON, SEASONS, WEATHERS } from './config.js';
import { emptyPlot, growthStage, isRipe } from './state.js';

export function setMessage(state, text) {
  state.message = text;
  state.messageAt = Date.now();
}

export function addFloat(state, x, y, text, color) {
  state.floats.push({ x, y, text, color: color || '#fff', life: 1 });
}

export function burst(state, x, y, color, n) {
  for (let i = 0; i < (n || 8); i += 1) {
    state.particles.push({
      x, y,
      vx: (state.rand() - 0.5) * 140,
      vy: -40 - state.rand() * 90,
      life: 0.6 + state.rand() * 0.5,
      max: 1,
      color,
      size: 2 + state.rand() * 3,
    });
  }
}

/** Plant the selected seed in a plot. Returns true when something was planted. */
export function plantCrop(state, plotIndex) {
  const plot = state.plots[plotIndex];
  const cropId = state.selected.cropId;
  if (state.selected.kind !== 'seed' || !cropId) return false;
  const crop = CROP_BY_ID[cropId];
  if (!crop || plot.cropId !== null) return false;
  if (crop.season !== state.season) {
    setMessage(state, `${crop.name} is a ${SEASONS[crop.season].name} crop — it will not grow in ${SEASONS[state.season].name}.`);
    return false;
  }
  if ((state.seedInv[cropId] || 0) <= 0) {
    setMessage(state, `No ${crop.name} seeds left — buy more from the Seed Pouch.`);
    return false;
  }
  state.seedInv[cropId] -= 1;
  plot.cropId = cropId;
  plot.growth = 0;
  plot.moisture = 65;
  plot.weed = false;
  plot.pest = false;
  plot.withered = false;
  plot.plantedDay = state.day;
  state.stats.planted += 1;
  setMessage(state, `Planted ${crop.name}. Water it every day and it will be ripe in ${crop.days} days.`);
  return true;
}

/** Water a plot: soil soaks up to full moisture. */
export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (plot.moisture >= 100) {
    setMessage(state, 'This soil is already soaked.');
    return false;
  }
  plot.moisture = 100;
  state.stats.watered += 1;
  return true;
}

/** Pick a ripe crop into the harvest basket. */
export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  const crop = plot.cropId ? CROP_BY_ID[plot.cropId] : null;
  if (!isRipe(plot, crop)) return false;
  state.harvestInv[crop.id] = (state.harvestInv[crop.id] || 0) + 1;
  state.stats.harvested += 1;
  state.stats.earned += crop.price;
  const keep = plotIndex;
  state.plots[keep] = emptyPlot();
  state.plots[keep].moisture = 45;
  setMessage(state, `Harvested a ${crop.name}! Worth ${crop.price} coins — sell it from the basket.`);
  return true;
}

/** Clear weeds, slugs and withered plants from a plot with the trowel. */
export function clearPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (plot.withered) {
    state.plots[plotIndex] = emptyPlot();
    state.stats.weedsPulled += 1;
    setMessage(state, 'Cleared the withered plant. The bed is ready for something new.');
    return true;
  }
  if (plot.weed || plot.pest) {
    const what = plot.pest ? 'slug' : 'weed';
    plot.weed = false;
    plot.pest = false;
    state.stats.weedsPulled += 1;
    setMessage(state, `Pulled the ${what}. The crop can breathe again.`);
    return true;
  }
  if (plot.cropId !== null) {
    state.plots[plotIndex] = emptyPlot();
    setMessage(state, 'Uprooted the crop. The bed is empty again.');
    return true;
  }
  return false;
}

/** Buy one seed of a crop with coins. */
export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return false;
  if (crop.season !== state.season) {
    setMessage(state, `${crop.name} seeds are only sold in ${SEASONS[crop.season].name}.`);
    return false;
  }
  if (state.coins < crop.cost) {
    setMessage(state, `Not enough coins — ${crop.name} seeds cost ${crop.cost}. Sell some harvest first.`);
    return false;
  }
  state.coins -= crop.cost;
  state.seedInv[cropId] = (state.seedInv[cropId] || 0) + 1;
  setMessage(state, `Bought 1 ${crop.name} seed for ${crop.cost} coins.`);
  return true;
}

/** Sell everything in the harvest basket. */
export function sellHarvest(state) {
  let total = 0;
  let count = 0;
  for (const [id, n] of Object.entries(state.harvestInv)) {
    const crop = CROP_BY_ID[id];
    if (!crop) continue;
    total += crop.price * n;
    count += n;
  }
  if (count === 0) {
    setMessage(state, 'Your basket is empty — harvest a ripe crop first.');
    return 0;
  }
  state.harvestInv = {};
  state.coins += total;
  state.stats.sold += count;
  setMessage(state, `Sold ${count} crops for ${total} coins!`);
  return total;
}

/** Roll tomorrow's weather. Rain is kind; sun is thirsty work. */
export function rollWeather(state) {
  const r = state.rand();
  state.weather = r < 0.45 ? 'sunny' : r < 0.75 ? 'cloudy' : 'rainy';
  return state.weather;
}

/**
 * End the day: crops grow where the soil is damp, soil dries by the weather,
 * weeds and slugs creep in, and the season turns after day 7.
 */
export function endDay(state, forcedWeather) {
  if (state.yearDone) return;
  const weather = forcedWeather || rollWeather(state);
  state.weather = weather;
  const dry = WEATHERS[weather].dry;
  let grew = 0;
  let ripeNow = 0;
  for (const plot of state.plots) {
    if (plot.cropId === null || plot.withered) {
      plot.moisture = Math.max(0, Math.min(100, plot.moisture - dry * 0.5));
      continue;
    }
    const crop = CROP_BY_ID[plot.cropId];
    const wasRipe = isRipe(plot, crop);
    if (plot.weed) {
      // A weed chokes the crop: no growth today.
    } else if (plot.moisture >= 40) {
      plot.growth += 1;
      grew += 1;
    } else if (plot.moisture > 0) {
      plot.growth += 0.25;
    }
    if (plot.pest) plot.growth = Math.max(0, plot.growth - 0.5);
    if (!wasRipe && isRipe(plot, crop)) ripeNow += 1;
    plot.moisture = Math.max(0, Math.min(100, plot.moisture - dry));
  }
  // Weeds and slugs creep in overnight.
  for (const plot of state.plots) {
    if (!plot.weed && state.rand() < 0.08) plot.weed = true;
    if (plot.cropId !== null && !plot.pest && growthStage(plot, CROP_BY_ID[plot.cropId]) >= 1 && state.rand() < 0.07) plot.pest = true;
  }
  state.day += 1;
  if (state.day > DAYS_PER_SEASON) {
    state.day = 1;
    state.season += 1;
    if (state.season >= SEASONS.length) {
      state.yearDone = true;
      setMessage(state, `The year is over! You earned ${state.stats.earned} coins from ${state.stats.harvested} harvests.`);
      return;
    }
    // Crops from the old season wither in the new one.
    let withered = 0;
    for (const plot of state.plots) {
      if (plot.cropId !== null && CROP_BY_ID[plot.cropId].season !== state.season) {
        plot.withered = true;
        withered += 1;
      }
    }
    const next = SEASONS[state.season];
    setMessage(state, `${next.name} has arrived! ${withered > 0 ? `${withered} out-of-season crop${withered > 1 ? 's' : ''} withered — clear them with the trowel.` : 'New seeds are in the Seed Pouch.'}`);
    return;
  }
  const weatherLine = weather === 'rainy' ? 'Rain soaked every bed — no watering needed today.'
    : weather === 'sunny' ? 'A hot sunny day — your beds will be thirsty.'
    : 'A mild cloudy day.';
  setMessage(state, `${weatherLine} ${grew > 0 ? `${grew} crop${grew > 1 ? 's' : ''} grew.` : ''} ${ripeNow > 0 ? `${ripeNow} crop${ripeNow > 1 ? 's are' : ' is'} ripe — harvest with the basket!` : ''}`.trim());
}

/** Apply the tool or seed the player is holding to a plot. */
export function applyToPlot(state, plotIndex) {
  const kind = state.selected.kind;
  if (kind === 'seed') return plantCrop(state, plotIndex);
  if (kind === 'water') return waterPlot(state, plotIndex);
  if (kind === 'trowel') return clearPlot(state, plotIndex);
  if (kind === 'harvest') return harvestPlot(state, plotIndex);
  return false;
}

/** Which crops the shop sells this season. */
export function shopCrops(state) {
  return CROPS.filter((c) => c.season === state.season);
}
