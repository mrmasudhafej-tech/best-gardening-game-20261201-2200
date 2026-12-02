// Sunpetal Hollow — pure garden rules: planting, watering, growth,
// harvest, selling and the turning of days. No drawing and no DOM here,
// so the rules can be checked on their own.

import { CROPS, DAYS_PER_SEASON, SEASONS, cropById, seasonOfDay } from "./config.js";

export const PLOT_COUNT = 12;
export const MOISTURE_NEED = 30;
export const WATER_AMOUNT = 45;
export const DRY_LOSS = 35;

export function createGarden() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    plots.push({ cropId: null, growth: 0, moisture: 55, sparkle: 0 });
  }
  return {
    day: 3,
    coins: 42,
    seeds: { sunpetal: 4, embercarrot: 3, moonmelon: 2, dewberry: 2, frostkale: 3 },
    harvest: { sunpetal: 2, embercarrot: 1, moonmelon: 0, dewberry: 0, frostkale: 1 },
    plots,
    tool: "can",
    selectedCrop: "sunpetal",
    cursor: 0,
    weather: "Sunny",
    message: "Welcome to Sunpetal Hollow! Plant, water, harvest, sell.",
    seasonGoal: 120,
    earned: 0,
  };
}

export function growthStage(plot) {
  if (!plot.cropId) return -1;
  const crop = cropById(plot.cropId);
  if (plot.growth >= crop.days) return 4;
  if (plot.growth >= crop.days * 0.75) return 3;
  if (plot.growth >= crop.days * 0.5) return 2;
  if (plot.growth >= 1) return 1;
  return 0;
}

export function isRipe(plot) {
  return growthStage(plot) === 4;
}

export function seasonMatches(crop, dayNumber) {
  return crop.seasons.includes(seasonOfDay(dayNumber));
}

export function plantSeed(state, plotIndex, cropId) {
  const plot = state.plots[plotIndex];
  const crop = cropById(cropId);
  if (!plot || !crop || plot.cropId) return false;
  if ((state.seeds[cropId] ?? 0) <= 0) {
    state.message = `No ${crop.name} seeds left — buy more with B.`;
    return false;
  }
  state.seeds[cropId] -= 1;
  plot.cropId = cropId;
  plot.growth = 0;
  plot.moisture = Math.max(plot.moisture, 40);
  state.message = `Planted ${crop.name}. Water it with the can!`;
  return true;
}

export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return false;
  plot.moisture = Math.min(100, plot.moisture + WATER_AMOUNT);
  plot.sparkle = 1;
  state.message = plot.cropId
    ? `Watered the ${cropById(plot.cropId).name}. Soil stays damp overnight.`
    : "Watered bare soil. Plant a seed here and it will drink.";
  return true;
}

export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !isRipe(plot)) return false;
  const crop = cropById(plot.cropId);
  state.harvest[plot.cropId] = (state.harvest[plot.cropId] ?? 0) + 1;
  plot.cropId = null;
  plot.growth = 0;
  plot.moisture = 45;
  state.message = `Harvested ${crop.name}! Sell it with S, or keep growing.`;
  return true;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop || state.coins < crop.seedCost) {
    state.message = `Not enough coins for ${crop ? crop.name : "that"} seeds.`;
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.message = `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

export function sellHarvest(state) {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const held = state.harvest[crop.id] ?? 0;
    total += held * crop.sellPrice;
    count += held;
    state.harvest[crop.id] = 0;
  }
  if (count === 0) {
    state.message = "Nothing harvested to sell yet.";
    return 0;
  }
  state.coins += total;
  state.earned += total;
  state.message = `Sold ${count} harvest for ${total} coins! Goal: ${state.seasonGoal} earned this season.`;
  return total;
}

export function rollWeather(randomValue) {
  if (randomValue < 0.25) return "Rainy";
  if (randomValue < 0.45) return "Cloudy";
  return "Sunny";
}

export function endDay(state, randomValue = Math.random()) {
  state.weather = rollWeather(randomValue);
  if (state.weather === "Rainy") {
    for (const plot of state.plots) plot.moisture = Math.min(100, plot.moisture + 60);
  }
  for (const plot of state.plots) {
    if (!plot.cropId) {
      plot.moisture = Math.max(0, plot.moisture - DRY_LOSS);
      continue;
    }
    const crop = cropById(plot.cropId);
    if (plot.moisture >= MOISTURE_NEED) {
      // In-season crops grow every damp day; out-of-season crops grow
      // only on even days, so the season choice is a real trade-off.
      const inSeason = seasonMatches(crop, state.day);
      if (inSeason || state.day % 2 === 0) plot.growth += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - DRY_LOSS);
    plot.sparkle = 0;
  }
  state.day += 1;
  const season = seasonOfDay(state.day);
  const dayIn = ((state.day - 1) % DAYS_PER_SEASON) + 1;
  state.message =
    state.weather === "Rainy"
      ? `Day ${state.day} — ${season}, rain watered every bed!`
      : `Day ${state.day} — ${season}, day ${dayIn}. ${state.weather} skies. Water thirsty beds!`;
  return state.weather;
}

export function seasonIndex(dayNumber) {
  return Math.floor((dayNumber - 1) / DAYS_PER_SEASON) % SEASONS.length;
}
