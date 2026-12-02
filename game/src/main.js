// Sunpetal Hollow — entry point: canvas setup, the animation loop,
// mouse and keyboard wiring, particles, and the self-test hook that
// proves the rules run in a real browser (?selftest=1).

import { CANVAS_HEIGHT, CANVAS_WIDTH } from "./config.js";
import { createGarden, endDay, harvestPlot, plantSeed, waterPlot } from "./state.js";
import { drawGarden, plotRect } from "./render.js";
import { canvasPoint, handleCanvasClick, handleKey, plotAtPoint } from "./input.js";
import { playSound, toggleMute } from "./audio.js";
import { applyScene, sceneFromQuery } from "./scenes.js";

const canvas = document.getElementById("game");
const statusLine = document.getElementById("status");
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
const ctx = canvas.getContext("2d");

const state = applyScene(createGarden(), sceneFromQuery(window.location.search));
let hoverPlot = -1;
let particles = [];
let lastFrame = performance.now();

const effects = {
  sound(name) {
    playSound(name);
  },
  toggleMute() {
    toggleMute();
    state.message = "Sound toggled.";
  },
  burst(plotIndex, kind) {
    const r = plotRect(plotIndex);
    for (let i = 0; i < 10; i += 1) {
      particles.push({
        x: r.x + 20 + Math.random() * (r.w - 40),
        y: r.y + 20 + Math.random() * (r.h - 40),
        vy: kind === "water" ? 1.6 : -0.7,
        life: 26 + Math.random() * 14,
        kind,
      });
    }
  },
};

function updateStatus() {
  const ripe = state.plots.filter((p) => p.cropId && p.growth >= 4).length;
  statusLine.textContent = `Day ${state.day}, ${state.coins} coins, ${ripe} ripe crops. ${state.message}`;
}

function frame(now) {
  const elapsed = now - lastFrame;
  lastFrame = now;
  particles = particles
    .map((p) => ({ ...p, y: p.y + p.vy * (elapsed / 16), life: p.life - elapsed / 16 }))
    .filter((p) => p.life > 0);
  for (const plot of state.plots) {
    if (plot.sparkle > 0) plot.sparkle = Math.max(0, plot.sparkle - elapsed / 900);
  }
  drawGarden(ctx, state, hoverPlot, now, particles);
  updateStatus();
  requestAnimationFrame(frame);
}

canvas.addEventListener("mousemove", (event) => {
  const point = canvasPoint(canvas, event);
  hoverPlot = plotAtPoint(point.x, point.y);
});

canvas.addEventListener("mouseleave", () => {
  hoverPlot = -1;
});

canvas.addEventListener("click", (event) => {
  const point = canvasPoint(canvas, event);
  handleCanvasClick(state, point.x, point.y, effects);
  updateStatus();
});

window.addEventListener("keydown", (event) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(event.key)) {
    event.preventDefault();
  }
  handleKey(state, event.key, effects);
  updateStatus();
});

// Exposed for play-testing: the live state, never a network call.
window.__garden = { state, plotRect };

runSelfTest();
requestAnimationFrame(frame);

function runSelfTest() {
  if (!new URLSearchParams(window.location.search).has("selftest")) return;
  const results = [];
  const test = createGarden();
  results.push(["plant", plantSeed(test, 0, "sunpetal")]);
  results.push(["water", waterPlot(test, 0)]);
  results.push(["grow-two-days", endDay(test, 0.9), endDay(test, 0.9)]);
  results.push(["stage-after-two-sunny-days", test.plots[0].growth]);
  results.push(["harvest-ripe", harvestPlot(test, 0)]);
  results.push(["harvest-count", test.harvest.sunpetal]);
  document.title = `SELFTEST ${results.map(([k, v]) => `${k}=${v}`).join(" ")}`;
  statusLine.textContent = document.title;
}
