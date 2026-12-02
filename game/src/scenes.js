// Sunpetal Hollow — preset garden scenes. A normal visit starts from
// the cover garden (mixed stages, can in hand). A `?scene=` query
// re-arranges the same live state so screenshots can show the garden
// at different moments: watering, harvest time, and autumn.

import { cropById } from "./config.js";
import { createGarden } from "./state.js";

function setPlot(state, index, cropId, growth, moisture) {
  state.plots[index] = { cropId, growth, moisture, sparkle: 0 };
}

function emptyPlot(state, index, moisture) {
  state.plots[index] = { cropId: null, growth: 0, moisture, sparkle: 0 };
}

export function applyScene(state, name) {
  if (name === "watering") {
    state.day = 5;
    state.weather = "Sunny";
    state.tool = "can";
    state.coins = 58;
    setPlot(state, 0, "sunpetal", 2, 90);
    setPlot(state, 1, "sunpetal", 1, 85);
    setPlot(state, 2, "moonmelon", 2, 80);
    setPlot(state, 3, "embercarrot", 2, 75);
    setPlot(state, 4, "dewberry", 1, 88);
    setPlot(state, 5, "sunpetal", 0, 70);
    setPlot(state, 6, "frostkale", 2, 82);
    setPlot(state, 7, "moonmelon", 3, 78);
    setPlot(state, 8, "embercarrot", 3, 92);
    setPlot(state, 9, "dewberry", 2, 86);
    setPlot(state, 10, "sunpetal", 2, 95);
    emptyPlot(state, 11, 60);
    state.message = "Watering round! Every damp bed grows tonight.";
    return state;
  }
  if (name === "harvest") {
    state.day = 8;
    state.weather = "Sunny";
    state.tool = "seed";
    state.coins = 96;
    state.earned = 54;
    state.harvest = { sunpetal: 5, embercarrot: 3, moonmelon: 2, dewberry: 1, frostkale: 4 };
    setPlot(state, 0, "sunpetal", 2, 55);
    setPlot(state, 1, "moonmelon", 4, 50);
    setPlot(state, 2, "dewberry", 5, 48);
    setPlot(state, 3, "sunpetal", 2, 52);
    setPlot(state, 4, "embercarrot", 3, 60);
    setPlot(state, 5, "frostkale", 3, 45);
    setPlot(state, 6, "moonmelon", 4, 58);
    setPlot(state, 7, "sunpetal", 2, 62);
    setPlot(state, 8, "dewberry", 5, 40);
    setPlot(state, 9, "embercarrot", 3, 55);
    setPlot(state, 10, "frostkale", 3, 50);
    emptyPlot(state, 11, 45);
    state.message = "Ripe everywhere! Click a glowing crop to harvest it.";
    return state;
  }
  if (name === "autumn") {
    state.day = 17;
    state.weather = "Cloudy";
    state.tool = "can";
    state.coins = 134;
    state.earned = 88;
    state.harvest = { sunpetal: 3, embercarrot: 6, moonmelon: 1, dewberry: 4, frostkale: 5 };
    setPlot(state, 0, "embercarrot", 3, 65);
    setPlot(state, 1, "frostkale", 3, 70);
    setPlot(state, 2, "dewberry", 4, 60);
    setPlot(state, 3, "embercarrot", 1, 55);
    setPlot(state, 4, "frostkale", 2, 68);
    setPlot(state, 5, "dewberry", 2, 62);
    setPlot(state, 6, "embercarrot", 3, 72);
    setPlot(state, 7, "frostkale", 1, 58);
    setPlot(state, 8, "dewberry", 3, 66);
    setPlot(state, 9, "embercarrot", 2, 60);
    setPlot(state, 10, "frostkale", 3, 74);
    emptyPlot(state, 11, 50);
    state.message = "Autumn rewards ember carrots and frost kale — plant for the season!";
    return state;
  }
  // Cover: the opening garden, every growth stage on show.
  state.day = 3;
  state.weather = "Sunny";
  state.tool = "can";
  state.coins = 42;
  setPlot(state, 0, "sunpetal", 0, 70);
  setPlot(state, 1, "sunpetal", 1, 62);
  setPlot(state, 2, "moonmelon", 2, 55);
  setPlot(state, 3, "embercarrot", 3, 48);
  setPlot(state, 4, "dewberry", 1, 66);
  setPlot(state, 5, "sunpetal", 2, 58);
  setPlot(state, 6, "frostkale", 2, 44);
  setPlot(state, 7, "moonmelon", 4, 52);
  setPlot(state, 8, "embercarrot", 0, 72);
  setPlot(state, 9, "dewberry", 3, 60);
  setPlot(state, 10, "sunpetal", 2, 68);
  emptyPlot(state, 11, 40);
  state.message = "Welcome to Sunpetal Hollow! Plant, water, harvest, sell.";
  return state;
}

export function sceneFromQuery(query) {
  const params = new URLSearchParams(query);
  return params.get("scene") ?? params.get("shot") ?? "cover";
}

export function freshStateForScene(name) {
  return applyScene(createGarden(), name);
}

export function cropName(id) {
  return cropById(id)?.name ?? id;
}
