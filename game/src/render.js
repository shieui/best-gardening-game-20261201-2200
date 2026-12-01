// Sunny Hollow Garden — rendering: every plant, bed, panel and the watering can
// in hand is drawn in code on one canvas. No image files anywhere.
import {
  BED_NAMES, CANVAS_H, CANVAS_W, CROP_BY_ID, DAYS_PER_SEASON, FOOTER, GARDEN, GOAL_COINS,
  HEADER_H, PLOTS_PER_BED, SEASONS, SEASON_CROPS, SIDEBAR, TOOLS, WEATHERS,
} from './config.js';
import { dayLabel, growthStage, harvestCount, isRipe, seasonOf, totalHarvestValue } from './state.js';

export const BED_W = 424;
export const BED_H = 262;
export const BED_GAP = 16;
export const PLOT_W = 128;
export const PLOT_H = 100;

export function bedRect(bed) {
  const col = bed % 2;
  const row = Math.floor(bed / 2);
  return {
    x: GARDEN.x + 4 + col * (BED_W + BED_GAP),
    y: GARDEN.y + 4 + row * (BED_H + BED_GAP),
    w: BED_W,
    h: BED_H,
  };
}

export function plotRect(index) {
  const bed = Math.floor(index / PLOTS_PER_BED);
  const slot = index % PLOTS_PER_BED;
  const b = bedRect(bed);
  const col = slot % 3;
  const row = Math.floor(slot / 3);
  return {
    x: b.x + 8 + col * (PLOT_W + 8),
    y: b.y + 30 + row * (PLOT_H + 8),
    w: PLOT_W,
    h: PLOT_H,
  };
}

// ---- small drawing helpers -------------------------------------------------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, angle, len, wid, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, wid / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function fruitCircle(ctx, x, y, r, color, shade) {
  ctx.fillStyle = shade || color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

function coinIcon(ctx, x, y, r) {
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#8a6508';
  ctx.font = `bold ${Math.round(r * 1.1)}px Trebuchet MS, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', x, y + 1);
}

// ---- plants ----------------------------------------------------------------

/** Draw one crop at a growth stage, centred at (x, y) — the soil line. */
export function drawPlant(ctx, crop, stage, x, y, scale, t) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (stage === 0) {
    // A fresh sprout: two tiny leaves on a mound.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(0, 2, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    leaf(ctx, 0, 0, -0.9, 12, 5, crop.leaf);
    leaf(ctx, 0, 0, -2.2, 12, 5, crop.leaf);
    ctx.restore();
    return;
  }
  if (crop.shape === 'stalk') {
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3, -26 * (stage / 2), 0, -30 - 14 * stage);
    ctx.stroke();
    leaf(ctx, 0, -18, -1.1, 26, 9, crop.leaf);
    leaf(ctx, 0, -26, -2.0, 26, 9, crop.leaf);
    leaf(ctx, 0, -34, -0.6, 24, 8, crop.leaf);
    leaf(ctx, 0, -34, -2.6, 24, 8, crop.leaf);
    if (stage >= 2) {
      ctx.fillStyle = '#7ed957';
      ctx.beginPath();
      ctx.ellipse(8, -26 - 6 * stage, 7, 13, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 3) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(8, -32, 8, 15, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a90c';
      ctx.fillRect(3, -46, 10, 4);
    }
  } else if (crop.shape === 'vine') {
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-6, -20, 2, -22 - 12 * stage);
    ctx.stroke();
    leaf(ctx, -2, -14, -1.2, 18, 8, crop.leaf);
    leaf(ctx, 2, -24, -2.0, 18, 8, crop.leaf);
    leaf(ctx, 0, -30, -0.7, 16, 7, crop.leaf);
    if (stage >= 2) {
      const n = crop.id === 'pea' ? 3 : 2;
      for (let i = 0; i < n; i += 1) {
        const fx = -12 + i * 12;
        const fy = -18 - 10 * stage + (i % 2) * 6;
        if (crop.id === 'pea') {
          ctx.fillStyle = crop.fruit;
          ctx.beginPath();
          ctx.ellipse(fx, fy, 5, 9, 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          fruitCircle(ctx, fx, fy, 7, crop.fruit);
        }
      }
    }
    if (stage === 3) {
      fruitCircle(ctx, 12, -30, 9, crop.fruit);
      fruitCircle(ctx, -14, -34, 8, crop.fruit);
    }
  } else if (crop.shape === 'root') {
    leaf(ctx, 0, -4, -0.7, 20, 7, crop.leaf);
    leaf(ctx, 0, -4, -1.6, 22, 7, crop.leaf);
    leaf(ctx, 0, -4, -2.5, 20, 7, crop.leaf);
    leaf(ctx, 0, -4, -3.4, 16, 6, crop.leaf);
    if (stage >= 2) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, 2, 8 + stage * 2, 6 + stage * 2, 0, 0, Math.PI);
      ctx.fill();
    }
    if (stage === 3) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 9, 0, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-6, 4);
      ctx.lineTo(6, 4);
      ctx.stroke();
    }
  } else if (crop.shape === 'melon') {
    leaf(ctx, -8, -2, -1.0, 24, 12, crop.leaf);
    leaf(ctx, 8, -2, -2.1, 24, 12, crop.leaf);
    leaf(ctx, 0, -6, -1.6, 26, 12, crop.leaf);
    if (stage >= 2) {
      const r = stage === 3 ? 17 : 11;
      fruitCircle(ctx, 4, -2, r, crop.fruit);
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(4, -2, r * 0.6, -0.6, 0.9);
      ctx.stroke();
    }
  } else if (crop.shape === 'cap') {
    ctx.fillStyle = crop.stem;
    ctx.fillRect(-4, -14 - 4 * stage, 8, 16 + 4 * stage);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(0, -14 - 4 * stage, 12 + 3 * stage, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#e63946';
    fruitCircle(ctx, -5, -18 - 4 * stage, 2.5, '#e63946');
    fruitCircle(ctx, 5, -20 - 4 * stage, 2.5, '#e63946');
    fruitCircle(ctx, 0, -24 - 4 * stage, 2.5, '#e63946');
  } else {
    // bush: a layered leaf rosette.
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i - 2) * 0.55;
      leaf(ctx, 0, -2, a, 16 + stage * 7, 9 + stage * 2, i % 2 ? crop.leaf : crop.fruit);
    }
    if (stage === 3) {
      fruitCircle(ctx, 0, -10, 6, crop.fruit);
    }
  }
  ctx.restore();
  if (stage === 3) {
    // A ripe crop glows gold so the player can spot it at a glance.
    const pulse = 0.5 + 0.3 * Math.sin(t / 300);
    ctx.save();
    ctx.strokeStyle = `rgba(242,183,5,${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y - 14 * s, 26 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawWeed(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#2f6b1e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 5, 0);
    ctx.quadraticCurveTo(i * 7, -14, i * 9, -18 - Math.abs(i));
    ctx.stroke();
  }
  ctx.fillStyle = '#ff5d8f';
  ctx.beginPath();
  ctx.arc(0, -16, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSlug(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x + Math.sin(t / 500) * 2, y);
  ctx.fillStyle = '#9b5de5';
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9b5de5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -5);
  ctx.lineTo(-8, -12);
  ctx.moveTo(-2, -6);
  ctx.lineTo(-3, -13);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-8, -13, 2, 0, Math.PI * 2);
  ctx.arc(-3, -14, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || -0.35);
  ctx.scale(scale || 1, scale || 1);
  // Body
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, -16, -14, 34, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#3576b8';
  roundRect(ctx, -16, 4, 34, 8, 4);
  ctx.fill();
  // Spout
  ctx.strokeStyle = '#3576b8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(16, -6);
  ctx.quadraticCurveTo(32, -10, 38, -22);
  ctx.stroke();
  ctx.fillStyle = '#3576b8';
  ctx.beginPath();
  ctx.arc(39, -24, 5, 0, Math.PI * 2);
  ctx.fill();
  // Handle
  ctx.strokeStyle = '#2f639a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-16, -2, 10, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  roundRect(ctx, -12, -11, 26, 6, 3);
  ctx.fill();
  ctx.restore();
}

function drawDroplets(ctx, x, y, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(80,160,255,0.85)';
  for (let i = 0; i < 4; i += 1) {
    const fall = ((t / 14 + i * 17) % 46);
    const dx = x + (i - 1.5) * 7;
    ctx.beginPath();
    ctx.ellipse(dx, y + fall, 2.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- header ----------------------------------------------------------------

function drawWeatherIcon(ctx, x, y, weather, t) {
  if (weather === 'sunny') {
    ctx.fillStyle = '#ffd23d';
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2b705';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + t / 2000;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16);
      ctx.lineTo(x + Math.cos(a) * 21, y + Math.sin(a) * 21);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(x - 8, y + 2, 8, 0, Math.PI * 2);
    ctx.arc(x + 2, y - 3, 10, 0, Math.PI * 2);
    ctx.arc(x + 10, y + 2, 8, 0, Math.PI * 2);
    ctx.fill();
    if (weather === 'rainy') {
      ctx.strokeStyle = '#4a90d9';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x + i * 8, y + 12);
        ctx.lineTo(x + i * 8 - 2, y + 18);
        ctx.stroke();
      }
    }
  }
}

function drawCalendar(ctx, state, x, y) {
  const season = seasonOf(state);
  ctx.save();
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#5a4632';
  ctx.fillText(season.name.toUpperCase(), x, y - 12);
  for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
    const cx = x + (d - 1) * 34;
    const isToday = d === state.day;
    const isPast = d < state.day;
    ctx.fillStyle = isToday ? season.color : isPast ? '#e8dcc8' : '#fffdf5';
    ctx.strokeStyle = isToday ? season.color : '#c9b48f';
    ctx.lineWidth = isToday ? 2.5 : 1.5;
    roundRect(ctx, cx, y, 30, 30, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isToday ? '#fff' : '#5a4632';
    ctx.font = `bold ${isToday ? 15 : 13}px Trebuchet MS, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(String(d), cx + 15, y + 16);
    if (isToday) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(cx + 15, y + 24);
      ctx.lineTo(cx + 19, y + 28);
      ctx.lineTo(cx + 11, y + 28);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawHeader(ctx, state, t) {
  const season = seasonOf(state);
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(0, 0, CANVAS_W, HEADER_H);
  ctx.fillStyle = season.color;
  ctx.fillRect(0, HEADER_H - 5, CANVAS_W, 5);
  // Title with a little sun.
  drawWeatherIcon(ctx, 40, 34, 'sunny', t);
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 26px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Sunny Hollow Garden', 62, 32);
  ctx.font = '12px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#8a7a5f';
  ctx.fillText('plant · water · harvest', 64, 56);
  // Coins.
  coinIcon(ctx, 372, 34, 15);
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 22px Trebuchet MS, sans-serif';
  ctx.fillText(String(state.coins), 394, 34);
  ctx.font = '12px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#8a7a5f';
  ctx.fillText('coins', 394, 56);
  // Day + season.
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 17px Trebuchet MS, sans-serif';
  ctx.fillText(dayLabel(state), 478, 28);
  ctx.font = '13px Trebuchet MS, sans-serif';
  ctx.fillStyle = season.color;
  ctx.fillText(`Season ${state.season + 1} of 4`, 478, 52);
  // Calendar strip.
  drawCalendar(ctx, state, 600, 24);
  // Weather.
  drawWeatherIcon(ctx, 872, 34, state.weather, t);
  ctx.fillStyle = '#5a4632';
  ctx.font = '13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(WEATHERS[state.weather].name, 872, 60);
  // End Day button.
  const bx = 1000;
  const by = 12;
  ctx.fillStyle = state.yearDone ? '#b9b09a' : '#e07b39';
  roundRect(ctx, bx, by, 150, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px Trebuchet MS, sans-serif';
  ctx.fillText(state.yearDone ? 'Year Over' : 'End Day  ▶', bx + 75, by + 23);
  ctx.fillStyle = '#8a7a5f';
  ctx.font = '11px Trebuchet MS, sans-serif';
  ctx.fillText('or press Space', bx + 75, 62);
  // Mute note.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8a7a5f';
  ctx.fillText(state.muted ? 'muted (M)' : 'sound on (M)', 1256, 14);
}

export const END_DAY_BUTTON = { x: 1000, y: 12, w: 150, h: 44 };

// ---- garden ----------------------------------------------------------------

function drawPlot(ctx, state, index, t) {
  const plot = state.plots[index];
  const r = plotRect(index);
  const crop = plot.cropId ? CROP_BY_ID[plot.cropId] : null;
  const wet = plot.moisture / 100;
  // Soil: darker and richer when wet.
  const soilTop = plot.withered ? '#8a6d4b' : `rgb(${Math.round(122 + 40 * (1 - wet))},${Math.round(86 + 28 * (1 - wet))},${Math.round(52 + 18 * (1 - wet))})`;
  ctx.fillStyle = soilTop;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  // Tilled furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 4) * i);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * i);
    ctx.stroke();
  }
  // Dry soil cracks and a thirsty badge — only for a planted crop.
  if (plot.moisture < 30 && crop && !plot.withered) {
    ctx.strokeStyle = 'rgba(60,35,15,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(r.x + 30, r.y + 14);
    ctx.lineTo(r.x + 38, r.y + 26);
    ctx.lineTo(r.x + 34, r.y + 38);
    ctx.moveTo(r.x + 90, r.y + 60);
    ctx.lineTo(r.x + 84, r.y + 74);
    ctx.stroke();
    // Thirsty badge.
    ctx.fillStyle = '#4a90d9';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 14, r.y + 14, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', r.x + r.w - 14, r.y + 15);
  }
  // Moisture bar along the bottom of the plot.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, r.x + 8, r.y + r.h - 10, r.w - 16, 5, 2);
  ctx.fill();
  ctx.fillStyle = wet > 0.4 ? '#4a90d9' : '#e07b39';
  roundRect(ctx, r.x + 8, r.y + r.h - 10, (r.w - 16) * wet, 5, 2);
  ctx.fill();
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h - 22;
  if (plot.withered && crop) {
    // A withered plant: brown and drooping.
    ctx.strokeStyle = '#7a5a33';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 8);
    ctx.quadraticCurveTo(cx - 8, cy - 10, cx - 14, cy - 4);
    ctx.stroke();
    ctx.fillStyle = '#a08050';
    leaf(ctx, cx - 10, cy - 6, -1.4, 16, 7, '#a08050');
    leaf(ctx, cx + 4, cy - 10, -2.2, 14, 6, '#8a6d3f');
    ctx.fillStyle = '#5a4632';
    ctx.font = 'bold 11px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('withered', cx, r.y + 16);
  } else if (crop) {
    drawPlant(ctx, crop, growthStage(plot, crop), cx, cy, 1.2, t);
    if (isRipe(plot, crop)) {
      ctx.fillStyle = '#f2b705';
      roundRect(ctx, cx - 52, r.y + 5, 104, 17, 8);
      ctx.fill();
      ctx.fillStyle = '#4a3520';
      ctx.font = 'bold 11px Trebuchet MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('RIPE — harvest!', cx, r.y + 14);
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = '12px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', cx, r.y + r.h / 2 - 6);
  }
  if (plot.weed) drawWeed(ctx, r.x + 22, r.y + r.h - 18, t);
  if (plot.pest) drawSlug(ctx, r.x + r.w - 26, r.y + r.h - 16, t);
  // Hover highlight + held-tool ghost.
  if (state.hoverPlot === index) {
    ctx.strokeStyle = state.selected.kind === 'seed' ? '#7ed957' : '#fff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
    ctx.stroke();
  }
}

function drawGarden(ctx, state, t) {
  const season = seasonOf(state);
  ctx.fillStyle = season.grass;
  ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);
  // Grass tufts and flowers for texture.
  ctx.fillStyle = season.grassDark;
  for (let i = 0; i < 26; i += 1) {
    const gx = GARDEN.x + ((i * 137) % GARDEN.w);
    const gy = GARDEN.y + ((i * 89) % GARDEN.h);
    ctx.beginPath();
    ctx.ellipse(gx, gy, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (state.season === 3) {
    // Winter snow drifts.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 12; i += 1) {
      const sx = GARDEN.x + ((i * 211) % GARDEN.w);
      const sy = GARDEN.y + ((i * 131) % GARDEN.h);
      ctx.beginPath();
      ctx.ellipse(sx, sy, 26, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let b = 0; b < 4; b += 1) {
    const r = bedRect(b);
    ctx.fillStyle = '#a9743f';
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
    ctx.fill();
    ctx.fillStyle = '#8a5a2e';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(BED_NAMES[b], r.x + 10, r.y + 15);
    for (let p = 0; p < PLOTS_PER_BED; p += 1) drawPlot(ctx, state, b * PLOTS_PER_BED + p, t);
  }
}

// ---- sidebar ---------------------------------------------------------------

function drawSeedCard(ctx, state, crop, x, y, w, h, selected) {
  const owned = state.seedInv[crop.id] || 0;
  ctx.fillStyle = selected ? '#e8f5d8' : '#fffdf5';
  ctx.strokeStyle = selected ? '#4da33a' : '#d8c9a3';
  ctx.lineWidth = selected ? 3 : 1.5;
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.stroke();
  drawPlant(ctx, crop, 3, x + 30, y + h - 12, 0.62, 0);
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(crop.name, x + 56, y + 16);
  ctx.font = '12px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#8a7a5f';
  ctx.fillText(`${crop.days} days · sells ${crop.price}c`, x + 56, y + 34);
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`x${owned}`, x + w - 52, y + 16);
  // Buy button.
  ctx.fillStyle = state.coins >= crop.cost ? '#4da33a' : '#b9b09a';
  roundRect(ctx, x + w - 46, y + h - 26, 38, 20, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`+${crop.cost}c`, x + w - 27, y + h - 15);
}

function drawSidebar(ctx, state, t) {
  const season = seasonOf(state);
  const x = SIDEBAR.x;
  const w = SIDEBAR.w;
  // Seed pouch.
  let y = SIDEBAR.y;
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, x, y, w, 204, 12);
  ctx.fill();
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 15px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SEED POUCH — ${season.name}`, x + 14, y + 20);
  ctx.font = '11px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#8a7a5f';
  ctx.fillText('click a seed, then a plot · click + to buy', x + 14, y + 38);
  const crops = SEASON_CROPS(state.season);
  crops.forEach((crop, i) => {
    drawSeedCard(ctx, state, crop, x + 10, y + 48 + i * 52, w - 20, 46,
      state.selected.kind === 'seed' && state.selected.cropId === crop.id);
  });
  // Harvest basket.
  y = SIDEBAR.y + 212;
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, x, y, w, 148, 12);
  ctx.fill();
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 15px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('HARVEST BASKET', x + 14, y + 20);
  const entries = Object.entries(state.harvestInv).filter(([, n]) => n > 0);
  if (entries.length === 0) {
    ctx.font = '12px Trebuchet MS, sans-serif';
    ctx.fillStyle = '#8a7a5f';
    ctx.textAlign = 'left';
    ctx.fillText('Nothing harvested yet — ripe crops glow gold.', x + 14, y + 52);
  } else {
    entries.slice(0, 3).forEach(([id, n], i) => {
      const crop = CROP_BY_ID[id];
      drawPlant(ctx, crop, 3, x + 30, y + 46 + i * 26, 0.42, 0);
      ctx.fillStyle = '#4a3520';
      ctx.font = '13px Trebuchet MS, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${crop.name}  x${n}`, x + 52, y + 46 + i * 26);
      ctx.textAlign = 'right';
      ctx.fillText(`${crop.price * n}c`, x + w - 92, y + 46 + i * 26);
    });
    if (entries.length > 3) {
      ctx.fillStyle = '#8a7a5f';
      ctx.font = '12px Trebuchet MS, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`+${entries.length - 3} more kinds`, x + 14, y + 46 + 3 * 26);
    }
  }
  const value = totalHarvestValue(state);
  ctx.fillStyle = value > 0 ? '#e07b39' : '#b9b09a';
  roundRect(ctx, x + w - 108, y + 112, 96, 26, 7);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(value > 0 ? `Sell all · ${value}c` : 'Sell all', x + w - 60, y + 126);
  // Tools + goal.
  y = SIDEBAR.y + 368;
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, x, y, w, 180, 12);
  ctx.fill();
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 15px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('TOOLS IN HAND', x + 14, y + 20);
  const tools = [TOOLS.water, TOOLS.trowel, TOOLS.harvest];
  tools.forEach((tool, i) => {
    const tx = x + 10 + i * 108;
    const active = state.selected.kind === tool.id;
    ctx.fillStyle = active ? '#dbeafe' : '#f4ead2';
    ctx.strokeStyle = active ? '#4a90d9' : '#d8c9a3';
    ctx.lineWidth = active ? 3 : 1.5;
    roundRect(ctx, tx, y + 34, 100, 56, 9);
    ctx.fill();
    ctx.stroke();
    if (tool.id === 'water') drawWateringCan(ctx, tx + 50, y + 56, 0.8, -0.3);
    if (tool.id === 'trowel') {
      ctx.strokeStyle = '#8a7a5f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(tx + 38, y + 76);
      ctx.lineTo(tx + 58, y + 50);
      ctx.stroke();
      ctx.fillStyle = '#b9b09a';
      ctx.beginPath();
      ctx.moveTo(tx + 58, y + 50);
      ctx.lineTo(tx + 68, y + 56);
      ctx.lineTo(tx + 62, y + 66);
      ctx.closePath();
      ctx.fill();
    }
    if (tool.id === 'harvest') {
      ctx.fillStyle = '#c98f4e';
      ctx.beginPath();
      ctx.ellipse(tx + 50, y + 66, 18, 10, 0, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#e63946';
      fruitCircle(ctx, tx + 42, y + 58, 5, '#e63946');
      fruitCircle(ctx, tx + 54, y + 54, 5, '#ffd23d');
      fruitCircle(ctx, tx + 60, y + 60, 5, '#7ed957');
    }
    ctx.fillStyle = active ? '#1e5a8a' : '#5a4632';
    ctx.font = `bold ${active ? 12 : 11}px Trebuchet MS, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(tool.name, tx + 50, y + 82);
    if (active) {
      ctx.fillStyle = '#4a90d9';
      roundRect(ctx, tx + 58, y + 36, 40, 14, 7);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px Trebuchet MS, sans-serif';
      ctx.fillText('IN HAND', tx + 78, y + 44);
    }
  });
  // Goal progress.
  const earned = state.stats.earned;
  const pct = Math.min(1, earned / GOAL_COINS);
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Goal: earn ${GOAL_COINS} coins before Winter ends`, x + 14, y + 112);
  ctx.fillStyle = '#e8dcc8';
  roundRect(ctx, x + 14, y + 124, w - 28, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#4da33a';
  roundRect(ctx, x + 14, y + 124, (w - 28) * pct, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.font = '12px Trebuchet MS, sans-serif';
  ctx.fillText(`Earned ${earned}c · Harvested ${state.stats.harvested} · Planted ${state.stats.planted}`, x + 14, y + 156);
}

export const SELL_BUTTON = { x: SIDEBAR.x + SIDEBAR.w - 108, y: SIDEBAR.y + 212 + 112, w: 96, h: 26 };

// ---- footer, cursor, overlays ----------------------------------------------

function drawFooter(ctx, state) {
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(FOOTER.x, FOOTER.y, FOOTER.w, FOOTER.h);
  ctx.fillStyle = '#5a4632';
  ctx.font = '14px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const hint = state.selected.kind === 'seed'
    ? 'Click an empty plot to plant. Click the + button on a seed card to buy more.'
    : TOOLS[state.selected.kind].hint;
  ctx.fillText(state.message, FOOTER.x + 12, FOOTER.y + 16);
  ctx.fillStyle = '#8a7a5f';
  ctx.font = '12px Trebuchet MS, sans-serif';
  ctx.fillText(`Keys: 1 water · 2 trowel · 3 harvest · Space end day · M mute    —    ${hint}`, FOOTER.x + 12, FOOTER.y + 40);
}

function drawCursorTool(ctx, state, t) {
  if (!state.mouse.inside) return;
  const { x, y } = state.mouse;
  if (state.selected.kind === 'water') {
    drawWateringCan(ctx, x, y - 6, 1, -0.35);
    if ((state.wateringFx && Date.now() - state.wateringFx < 700) || state.demoDroplets) {
      drawDroplets(ctx, x + 34, y + 2, t);
    }
  } else if (state.selected.kind === 'seed' && state.selected.cropId) {
    const crop = CROP_BY_ID[state.selected.cropId];
    ctx.fillStyle = '#f4ead2';
    ctx.strokeStyle = '#8a7a5f';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x - 14, y - 26, 28, 34, 4);
    ctx.fill();
    ctx.stroke();
    drawPlant(ctx, crop, 1, x, y + 2, 0.6, 0);
  } else if (state.selected.kind === 'trowel') {
    ctx.strokeStyle = '#8a7a5f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 12);
    ctx.lineTo(x + 8, y - 10);
    ctx.stroke();
    ctx.fillStyle = '#b9b09a';
    ctx.beginPath();
    ctx.moveTo(x + 8, y - 10);
    ctx.lineTo(x + 20, y - 4);
    ctx.lineTo(x + 12, y + 6);
    ctx.closePath();
    ctx.fill();
  } else if (state.selected.kind === 'harvest') {
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 18, 10, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#e63946';
    fruitCircle(ctx, x - 8, y - 2, 5, '#e63946');
    fruitCircle(ctx, x + 4, y - 6, 5, '#ffd23d');
    fruitCircle(ctx, x + 10, y, 5, '#7ed957');
  }
}

function drawParticles(ctx, state, dt) {
  for (const p of state.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 220 * dt;
    if (p.life <= 0) continue;
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  state.particles = state.particles.filter((p) => p.life > 0);
}

function drawFloats(ctx, state, dt) {
  ctx.save();
  ctx.font = 'bold 16px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  for (const f of state.floats) {
    f.life -= dt * 0.8;
    f.y -= 30 * dt;
    if (f.life <= 0) continue;
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
  state.floats = state.floats.filter((f) => f.life > 0);
}

function drawYearOver(ctx, state) {
  ctx.fillStyle = 'rgba(40,30,15,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 340, 180, 600, 320, 16);
  ctx.fill();
  ctx.fillStyle = '#4a3520';
  ctx.font = 'bold 30px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Year in the Garden', 640, 240);
  ctx.font = '17px Trebuchet MS, sans-serif';
  ctx.fillText(`You earned ${state.stats.earned} coins from ${state.stats.harvested} harvests.`, 640, 290);
  ctx.fillText(`Planted ${state.stats.planted} crops · watered ${state.stats.watered} times · pulled ${state.stats.weedsPulled} weeds.`, 640, 320);
  ctx.fillText(state.stats.earned >= GOAL_COINS ? 'Goal reached — a master gardener!' : `Goal was ${GOAL_COINS} coins — plant earlier and water daily next year!`, 640, 350);
  ctx.fillStyle = '#4da33a';
  roundRect(ctx, 540, 400, 200, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px Trebuchet MS, sans-serif';
  ctx.fillText('Play Again  (R)', 640, 425);
}

// ---- top-level render ------------------------------------------------------

export function render(ctx, state, t, dt) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#f7f3e8';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawHeader(ctx, state, t);
  drawGarden(ctx, state, t);
  drawSidebar(ctx, state, t);
  drawFooter(ctx, state);
  drawParticles(ctx, state, dt);
  drawFloats(ctx, state, dt);
  drawCursorTool(ctx, state, t);
  if (state.yearDone) drawYearOver(ctx, state);
  // Screen-reader status.
  const status = document.getElementById('status');
  if (status) {
    status.textContent = `${seasonOf(state).name}, ${dayLabel(state)}, ${WEATHERS[state.weather].name}. Coins ${state.coins}. ${state.message}`;
  }
}
