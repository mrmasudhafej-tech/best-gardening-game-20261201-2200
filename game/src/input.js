// Sunpetal Hollow — mouse and keyboard input. Canvas hit-testing maps
// every click to a plot, a seed row, a tool, or a button, and the
// keyboard mirrors every action so the game plays without a mouse.

import { CROPS, GARDEN, cropById } from "./config.js";
import { buySeed, endDay, harvestPlot, plantSeed, sellHarvest, waterPlot } from "./state.js";
import { plotRect } from "./render.js";

export function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function plotAtPoint(x, y) {
  for (let i = 0; i < 12; i += 1) {
    const r = plotRect(i);
    if (pointInRect(x, y, { x: r.x - 3, y: r.y - 3, w: r.w + 6, h: r.h + 6 })) return i;
  }
  return -1;
}

function seedRowAtPoint(x, y) {
  if (x < 24 || x > 244) return -1;
  const top = 184;
  for (let i = 0; i < CROPS.length; i += 1) {
    if (y >= top + i * 42 && y < top + i * 42 + 38) return i;
  }
  return -1;
}

export function handleCanvasClick(state, x, y, effects) {
  // End Day button (header, right).
  if (pointInRect(x, y, { x: 1080, y: 12, w: 184, h: 40 })) {
    endDay(state);
    effects.sound("day");
    return "end-day";
  }
  // Sell All button (harvest panel, below the crop lines).
  if (pointInRect(x, y, { x: 30, y: 518, w: 208, h: 28 })) {
    const total = sellHarvest(state);
    effects.sound(total > 0 ? "sell" : "deny");
    return "sell";
  }
  // Tool buttons.
  if (pointInRect(x, y, { x: 30, y: 604, w: 98, h: 52 })) {
    state.tool = "seed";
    state.message = "Trowel in hand — click a bed to plant the selected seed.";
    effects.sound("click");
    return "tool-seed";
  }
  if (pointInRect(x, y, { x: 138, y: 604, w: 98, h: 52 })) {
    state.tool = "can";
    state.message = "Watering can in hand — click a bed to water it.";
    effects.sound("click");
    return "tool-can";
  }
  const seedRow = seedRowAtPoint(x, y);
  if (seedRow >= 0) {
    state.selectedCrop = CROPS[seedRow].id;
    state.tool = "seed";
    state.message = `${CROPS[seedRow].name} selected. Click a bed to plant it.`;
    effects.sound("click");
    return "select-seed";
  }
  const plotIndex = plotAtPoint(x, y);
  if (plotIndex >= 0) {
    state.cursor = plotIndex;
    return actOnPlot(state, plotIndex, effects);
  }
  return "none";
}

export function actOnPlot(state, plotIndex, effects) {
  const plot = state.plots[plotIndex];
  if (plot.cropId && plot.growth >= cropById(plot.cropId).days) {
    if (harvestPlot(state, plotIndex)) {
      effects.burst(plotIndex, "sparkle");
      effects.sound("harvest");
      return "harvest";
    }
  }
  if (state.tool === "can") {
    waterPlot(state, plotIndex);
    effects.burst(plotIndex, "water");
    effects.sound("water");
    return "water";
  }
  if (plantSeed(state, plotIndex, state.selectedCrop)) {
    effects.burst(plotIndex, "sparkle");
    effects.sound("plant");
    return "plant";
  }
  effects.sound("deny");
  return "deny";
}

export function handleKey(state, key, effects) {
  const k = key.length === 1 ? key.toLowerCase() : key;
  const cols = GARDEN.plotsPerBed;
  if (k === "ArrowLeft") state.cursor = Math.max(0, state.cursor - 1);
  else if (k === "ArrowRight") state.cursor = Math.min(11, state.cursor + 1);
  else if (k === "ArrowUp") state.cursor = Math.max(0, state.cursor - cols);
  else if (k === "ArrowDown") state.cursor = Math.min(11, state.cursor + cols);
  else if (k === "Enter" || k === " ") {
    if (k === " ") return "none";
    return actOnPlot(state, state.cursor, effects);
  } else if (k === "t") {
    state.tool = state.tool === "can" ? "seed" : "can";
    state.message = state.tool === "can" ? "Watering can in hand." : "Trowel in hand.";
  } else if (k === "e") {
    endDay(state);
    effects.sound("day");
    return "end-day";
  } else if (k === "s") {
    const total = sellHarvest(state);
    effects.sound(total > 0 ? "sell" : "deny");
    return "sell";
  } else if (k === "b") {
    buySeed(state, state.selectedCrop);
    effects.sound("click");
    return "buy";
  } else if (k === "w") {
    waterPlot(state, state.cursor);
    effects.burst(state.cursor, "water");
    effects.sound("water");
    return "water";
  } else if (k === "m") {
    effects.toggleMute();
    return "mute";
  } else if (["1", "2", "3", "4", "5"].includes(k)) {
    state.selectedCrop = CROPS[Number(k) - 1].id;
    state.tool = "seed";
    state.message = `${CROPS[Number(k) - 1].name} selected.`;
  }
  return "none";
}

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}
