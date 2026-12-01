// Sunny Hollow Garden — configuration: seasons, crops, layout and tuning.
// Every name, colour and number here is original to this game.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const HEADER_H = 76;
export const GARDEN = { x: 20, y: 92, w: 884, h: 548 };
export const SIDEBAR = { x: 920, y: 92, w: 340, h: 548 };
export const FOOTER = { x: 20, y: 648, w: 1240, h: 56 };

export const BEDS = 4;
export const PLOTS_PER_BED = 6;
export const DAYS_PER_SEASON = 7;
export const START_COINS = 40;
export const GOAL_COINS = 200;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', grass: '#8fce62', grassDark: '#79bd4e', sky: '#bfe8ff', accent: '#ff8fb3', leaf: '#4da33a' },
  { id: 'summer', name: 'Summer', color: '#f2b705', grass: '#6fbf3f', grassDark: '#5da832', sky: '#a5dcff', accent: '#ffcf3d', leaf: '#2f8f2a' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', grass: '#c9a24b', grassDark: '#b28a3c', sky: '#ffd9a8', accent: '#e07b39', leaf: '#b35c1e' },
  { id: 'winter', name: 'Winter', color: '#7fb3d5', grass: '#dfe9ee', grassDark: '#c3d3dc', sky: '#d7e6f2', accent: '#7fb3d5', leaf: '#3e7d5b' },
];

export const WEATHERS = {
  sunny: { name: 'Sunny', dry: 45, icon: 'sun' },
  cloudy: { name: 'Cloudy', dry: 25, icon: 'cloud' },
  rainy: { name: 'Rainy', dry: -55, icon: 'rain' },
};

// Crops: three per season. cost = seed price, days = days to mature when watered,
// price = coins per harvested crop. shape picks the vector drawing in render.js.
export const CROPS = [
  { id: 'pea', name: 'Pea Pod', season: 0, cost: 2, days: 3, price: 6, shape: 'vine', leaf: '#3f9e3a', fruit: '#7ed957', stem: '#2f7d2c' },
  { id: 'carrot', name: 'Sunny Carrot', season: 0, cost: 3, days: 4, price: 9, shape: 'root', leaf: '#4da33a', fruit: '#ff8c42', stem: '#2f7d2c' },
  { id: 'radish', name: 'Blush Radish', season: 0, cost: 2, days: 2, price: 5, shape: 'root', leaf: '#58b368', fruit: '#ff5d8f', stem: '#2f7d2c' },
  { id: 'corn', name: 'Golden Corn', season: 1, cost: 4, days: 5, price: 14, shape: 'stalk', leaf: '#5da832', fruit: '#ffd23d', stem: '#3e8f2a' },
  { id: 'tomato', name: 'Ruby Tomato', season: 1, cost: 4, days: 4, price: 12, shape: 'vine', leaf: '#3f9e3a', fruit: '#e63946', stem: '#2f7d2c' },
  { id: 'melon', name: 'Sweet Melon', season: 1, cost: 5, days: 6, price: 20, shape: 'melon', leaf: '#4da33a', fruit: '#8fce62', stem: '#2f7d2c' },
  { id: 'pumpkin', name: 'Amber Pumpkin', season: 2, cost: 5, days: 6, price: 22, shape: 'melon', leaf: '#b35c1e', fruit: '#ff7b2f', stem: '#6b4423' },
  { id: 'turnip', name: 'Crisp Turnip', season: 2, cost: 3, days: 3, price: 8, shape: 'root', leaf: '#7fb069', fruit: '#f4f1de', stem: '#5a7d4a' },
  { id: 'mushroom', name: 'Moon Mushroom', season: 2, cost: 4, days: 4, price: 15, shape: 'cap', leaf: '#c9a24b', fruit: '#f7ede2', stem: '#e8dcc8' },
  { id: 'kale', name: 'Frost Kale', season: 3, cost: 3, days: 4, price: 11, shape: 'bush', leaf: '#2e7d5b', fruit: '#57cc99', stem: '#1f5c40' },
  { id: 'onion', name: 'Snow Onion', season: 3, cost: 2, days: 3, price: 7, shape: 'root', leaf: '#7fb069', fruit: '#fdf6e3', stem: '#5a7d4a' },
  { id: 'lettuce', name: 'Ice Lettuce', season: 3, cost: 2, days: 2, price: 5, shape: 'bush', leaf: '#a7e8a0', fruit: '#d8f3dc', stem: '#6fae6a' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));
export const SEASON_CROPS = (seasonIndex) => CROPS.filter((c) => c.season === seasonIndex);

export const TOOLS = {
  water: { id: 'water', name: 'Watering Can', key: '1', hint: 'Click a plot to water it' },
  trowel: { id: 'trowel', name: 'Trowel', key: '2', hint: 'Click a plot to pull weeds, slugs and withered plants' },
  harvest: { id: 'harvest', name: 'Harvest Basket', key: '3', hint: 'Click a ripe crop to pick it' },
};

export const BED_NAMES = ['Bed A — Sunny Row', 'Bed B — Shade Row', 'Bed C — Herb Row', 'Bed D — Berry Row'];
