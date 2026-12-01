// Sunny Hollow Garden — input: mouse and keyboard, mapped onto beds and panels.
import { CROP_BY_ID, SEASON_CROPS, TOOLS } from './config.js';
import { applyToPlot, buySeed, endDay, sellHarvest, setMessage } from './rules.js';
import { burst, addFloat } from './rules.js';
import { playCoin, playDay, playError, playHarvest, playPlant, playSeason, playWater, setMuted } from './audio.js';
import { END_DAY_BUTTON, SELL_BUTTON, bedRect, plotRect } from './render.js';
import { createGameState, seasonOf } from './state.js';
import { SIDEBAR } from './config.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function plotAt(state, x, y) {
  for (let i = 0; i < state.plots.length; i += 1) {
    if (inside(x, y, plotRect(i))) return i;
  }
  return -1;
}

function seedCardAt(state, x, y) {
  const crops = SEASON_CROPS(state.season);
  for (let i = 0; i < crops.length; i += 1) {
    const card = { x: SIDEBAR.x + 10, y: SIDEBAR.y + 48 + i * 52, w: SIDEBAR.w - 20, h: 46 };
    if (inside(x, y, card)) {
      const buy = { x: card.x + card.w - 46, y: card.y + card.h - 26, w: 38, h: 20 };
      return { crop: crops[i], buy: inside(x, y, buy) };
    }
  }
  return null;
}

function toolAt(state, x, y) {
  const tools = [TOOLS.water, TOOLS.trowel, TOOLS.harvest];
  for (let i = 0; i < tools.length; i += 1) {
    const r = { x: SIDEBAR.x + 10 + i * 108, y: SIDEBAR.y + 368 + 34, w: 100, h: 56 };
    if (inside(x, y, r)) return tools[i];
  }
  return null;
}

function selectSeed(state, cropId) {
  state.selected = { kind: 'seed', cropId };
  const crop = CROP_BY_ID[cropId];
  setMessage(state, `${crop.name} seeds in hand — click an empty plot to plant. ${crop.days} days to ripe, sells for ${crop.price} coins.`);
}

function selectTool(state, toolId) {
  state.selected = { kind: toolId, cropId: null };
  setMessage(state, TOOLS[toolId].hint);
}

function handleEndDay(state) {
  if (state.yearDone) return;
  const before = state.season;
  endDay(state);
  if (state.season !== before && !state.yearDone) playSeason();
  else playDay();
}

export function handleClick(state, x, y) {
  // End Day button.
  if (inside(x, y, END_DAY_BUTTON)) {
    handleEndDay(state);
    return;
  }
  // Year-over restart.
  if (state.yearDone) {
    if (inside(x, y, { x: 540, y: 400, w: 200, h: 48 })) {
      const fresh = createGameState((Math.random() * 1e9) | 0);
      Object.assign(state, fresh);
      setMessage(state, 'A new year in Sunny Hollow! Plant your first seeds.');
    }
    return;
  }
  // Sell button.
  if (inside(x, y, SELL_BUTTON)) {
    const total = sellHarvest(state);
    if (total > 0) {
      playCoin();
      const r = SELL_BUTTON;
      addFloat(state, r.x + r.w / 2, r.y - 8, `+${total} coins`, '#e07b39');
      burst(state, r.x + r.w / 2, r.y, '#f2b705', 12);
    } else playError();
    return;
  }
  // Seed cards (select or buy).
  const card = seedCardAt(state, x, y);
  if (card) {
    if (card.buy) {
      if (buySeed(state, card.crop.id)) playCoin();
      else playError();
    } else selectSeed(state, card.crop.id);
    return;
  }
  // Tool buttons.
  const tool = toolAt(state, x, y);
  if (tool) {
    selectTool(state, tool.id);
    return;
  }
  // Garden plots.
  const plotIndex = plotAt(state, x, y);
  if (plotIndex >= 0) {
    const r = plotRect(plotIndex);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const kind = state.selected.kind;
    const ok = applyToPlot(state, plotIndex);
    if (ok) {
      if (kind === 'seed') {
        playPlant();
        burst(state, cx, cy, '#7ed957', 8);
      } else if (kind === 'water') {
        playWater();
        state.wateringFx = Date.now();
        burst(state, cx, cy - 10, '#4a90d9', 10);
      } else if (kind === 'harvest') {
        playHarvest();
        addFloat(state, cx, r.y + 6, '+1 harvest', '#2f7d2c');
        burst(state, cx, cy, '#ffd23d', 10);
      } else if (kind === 'trowel') {
        playPlant();
        burst(state, cx, cy, '#8a7a5f', 6);
      }
    } else {
      // A failed action still explains itself in the footer; only buzz when it was a real miss.
      if (kind === 'harvest') playError();
    }
  }
}

export function handleMove(state, x, y) {
  state.mouse.x = x;
  state.mouse.y = y;
  state.mouse.inside = true;
  state.hoverPlot = plotAt(state, x, y);
}

export function handleKey(state, key) {
  const k = key.toLowerCase();
  if (k === '1') selectTool(state, 'water');
  else if (k === '2') selectTool(state, 'trowel');
  else if (k === '3') selectTool(state, 'harvest');
  else if (k === ' ') {
    handleEndDay(state);
  } else if (k === 'm') {
    state.muted = !state.muted;
    setMuted(state.muted);
    setMessage(state, state.muted ? 'Sound off.' : 'Sound on.');
  } else if (k === 'r' && state.yearDone) {
    const fresh = createGameState((Math.random() * 1e9) | 0);
    Object.assign(state, fresh);
    setMessage(state, 'A new year in Sunny Hollow! Plant your first seeds.');
  } else if (k === 'escape') {
    selectTool(state, 'water');
  }
  // Number keys 4-6 pick this season's seeds.
  const seedIndex = ['4', '5', '6'].indexOf(k);
  if (seedIndex >= 0) {
    const crops = SEASON_CROPS(state.season);
    if (crops[seedIndex]) selectSeed(state, crops[seedIndex].id);
  }
}

export { bedRect };
