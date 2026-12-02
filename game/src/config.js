// Sunpetal Hollow — crop, season and palette definitions.
// Every number the garden rules use lives here, so tuning the game
// never means hunting through the drawing or input code.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
export const DAYS_PER_SEASON = 7;
export const SEASON_COLOURS = {
  Spring: "#7ec850",
  Summer: "#f2b134",
  Autumn: "#e07a3f",
  Winter: "#7fb3d5",
};

export const CROPS = [
  {
    id: "sunpetal",
    name: "Sunpetal",
    days: 2,
    seedCost: 4,
    sellPrice: 9,
    seasons: ["Spring", "Summer"],
    petal: "#ffd23f",
    leaf: "#3e9b4f",
    fruit: "#ff9f1c",
    blurb: "Fast and cheerful. Pays back in two days.",
  },
  {
    id: "embercarrot",
    name: "Ember Carrot",
    days: 3,
    seedCost: 6,
    sellPrice: 15,
    seasons: ["Autumn", "Winter"],
    petal: "#ff6b35",
    leaf: "#2f7d4f",
    fruit: "#ff6b35",
    blurb: "Slow in summer, splendid in the cold.",
  },
  {
    id: "moonmelon",
    name: "Moonmelon",
    days: 4,
    seedCost: 10,
    sellPrice: 26,
    seasons: ["Summer"],
    petal: "#4ecdc4",
    leaf: "#2e8b74",
    fruit: "#7ef0d4",
    blurb: "Four days, one big payday. Loves summer.",
  },
  {
    id: "dewberry",
    name: "Dewberry",
    days: 5,
    seedCost: 12,
    sellPrice: 34,
    seasons: ["Spring", "Autumn"],
    petal: "#9b5de5",
    leaf: "#4a7c59",
    fruit: "#7b2d8e",
    blurb: "The patient crop. Five days, richest harvest.",
  },
  {
    id: "frostkale",
    name: "Frost Kale",
    days: 3,
    seedCost: 5,
    sellPrice: 13,
    seasons: ["Winter", "Autumn"],
    petal: "#a8e6cf",
    leaf: "#5aa9a0",
    fruit: "#d8f3dc",
    blurb: "Hardy leaves that shrug off frost.",
  },
];

export const PALETTE = {
  grass: "#8fce6b",
  grassDark: "#74b957",
  soil: "#7a4a2b",
  soilDry: "#a9805a",
  soilWet: "#5d361d",
  bedWood: "#8b5a2b",
  panel: "#fff8e7",
  panelEdge: "#c9a86a",
  ink: "#2b2118",
  water: "#3fa7d6",
};

export const GARDEN = {
  left: 268,
  top: 138,
  bedWidth: 792,
  bedHeight: 168,
  bedGap: 14,
  plotsPerBed: 4,
};

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? null;
}

export function seasonOfDay(dayNumber) {
  const index = Math.floor((dayNumber - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[index];
}

export function dayInSeason(dayNumber) {
  return ((dayNumber - 1) % DAYS_PER_SEASON) + 1;
}
