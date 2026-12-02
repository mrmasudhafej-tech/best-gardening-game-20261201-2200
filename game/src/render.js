// Sunpetal Hollow — all canvas drawing: beds, crops at every stage,
// the gardener holding the watering can, the seed and harvest
// inventory, and the season calendar strip.

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CROPS,
  DAYS_PER_SEASON,
  GARDEN,
  PALETTE,
  SEASONS,
  SEASON_COLOURS,
  cropById,
  dayInSeason,
  seasonOfDay,
} from "./config.js";
import { growthStage, isRipe, seasonMatches } from "./state.js";

export function plotRect(index) {
  const bed = Math.floor(index / GARDEN.plotsPerBed);
  const col = index % GARDEN.plotsPerBed;
  const plotWidth = (GARDEN.bedWidth - 30) / GARDEN.plotsPerBed;
  return {
    x: GARDEN.left + 15 + col * plotWidth,
    y: GARDEN.top + bed * (GARDEN.bedHeight + GARDEN.bedGap) + 12,
    w: plotWidth - 10,
    h: GARDEN.bedHeight - 24,
    bed,
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCropPlant(ctx, cx, baseY, crop, stage, sway, size) {
  const s = size;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  if (stage === 0) {
    ctx.fillStyle = "#fff3c4";
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(dx, -10, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.soilWet;
    ctx.fillRect(-20, -5, 40, 4);
    ctx.restore();
    return;
  }
  // Stem, leaning gently with the breeze.
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 6, -s * 0.5, sway * 8, -s);
  ctx.stroke();
  const leafY = -s * 0.45;
  for (const side of [-1, 1]) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(side * 14, leafY + (stage >= 2 ? -8 : 0), 16, 8, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 1) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-8, -s * 0.3, 10, 6, -0.4, 0, Math.PI * 2);
    ctx.ellipse(8, -s * 0.3, 10, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (stage === 2) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.75, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (stage === 3) {
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(sway * 8, -s - 6, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.7, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  // Stage 4: ripe — each crop shows its own fruit or flower.
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.7, 26, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  if (crop.id === "sunpetal") {
    ctx.fillStyle = crop.petal;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(sway * 8 + Math.cos(a) * 15, -s - 6 + Math.sin(a) * 15, 9, 6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#8a5a00";
    ctx.beginPath();
    ctx.arc(sway * 8, -s - 6, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === "moonmelon") {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(sway * 8, -s * 0.55, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2e8b74";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sway * 8, -s * 0.55, 20, 0.3, Math.PI - 0.3);
    ctx.stroke();
  } else if (crop.id === "embercarrot") {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(sway * 8 - 16, -s * 0.45);
    ctx.lineTo(sway * 8 + 16, -s * 0.45);
    ctx.lineTo(sway * 8, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(sway * 8 + dx, -s * 0.5, 5, 12, dx * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === "dewberry") {
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-14, -8], [0, -16], [14, -8], [-7, 2], [7, 2]]) {
      ctx.beginPath();
      ctx.arc(sway * 8 + dx, -s * 0.6 + dy, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(sway * 8 - 16, -s * 0.6 - 10, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = crop.fruit;
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.ellipse(sway * 8 + dx, -s * 0.6, 11, 17, dx * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#c0392b";
  roundRect(ctx, -22, -18, 44, 34, 7);
  ctx.fill();
  ctx.fillStyle = "#e74c3c";
  roundRect(ctx, -22, -18, 44, 12, 7);
  ctx.fill();
  ctx.strokeStyle = "#7b241c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-22, -6);
  ctx.lineTo(-40, -22);
  ctx.lineTo(-48, -14);
  ctx.stroke();
  ctx.fillStyle = "#7b241c";
  ctx.beginPath();
  ctx.arc(-48, -14, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7b241c";
  ctx.beginPath();
  ctx.arc(22, 0, 10, -1.2, 1.2);
  ctx.stroke();
  ctx.restore();
}

export function drawGardener(ctx, x, y, tool, time) {
  const bob = Math.sin(time / 450) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // Straw hat.
  ctx.fillStyle = "#e8c96a";
  ctx.beginPath();
  ctx.ellipse(0, -58, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-18, -76, 36, 20);
  ctx.fillStyle = "#c0392b";
  ctx.fillRect(-18, -62, 36, 6);
  // Head and smile.
  ctx.fillStyle = "#f2c89b";
  ctx.beginPath();
  ctx.arc(0, -44, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2b2118";
  ctx.beginPath();
  ctx.arc(-6, -46, 2, 0, Math.PI * 2);
  ctx.arc(6, -46, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2b2118";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -40, 7, 0.2, Math.PI - 0.2);
  ctx.stroke();
  // Apron and boots.
  ctx.fillStyle = "#3e7cb1";
  roundRect(ctx, -20, -26, 40, 34, 8);
  ctx.fill();
  ctx.fillStyle = "#5b3a1e";
  ctx.fillRect(-20, 6, 16, 8);
  ctx.fillRect(4, 6, 16, 8);
  // The watering can, held in hand when it is the active tool.
  if (tool === "can") {
    drawWateringCan(ctx, 34, -16, 0.9, -0.25);
    ctx.strokeStyle = "#f2c89b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(18, -18);
    ctx.lineTo(30, -14);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#8b5a2b";
    ctx.fillRect(26, -30, 6, 26);
    ctx.fillStyle = "#95a5a6";
    ctx.beginPath();
    ctx.moveTo(22, -30);
    ctx.lineTo(36, -30);
    ctx.lineTo(29, -44);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCalendar(ctx, state) {
  const x0 = 16;
  const y0 = 74;
  const cellW = 38;
  const cellH = 36;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x0 - 8, y0 - 24, SEASONS.length * DAYS_PER_SEASON * cellW + 16, cellH + 34, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("SEASON CALENDAR", x0, y0 - 8);
  ctx.font = "12px sans-serif";
  ctx.fillText(`Today: Day ${state.day} · ${seasonOfDay(state.day)} ${dayInSeason(state.day)}/${DAYS_PER_SEASON} · ${state.weather}`, x0 + 190, y0 - 8);
  let day = 1;
  for (let s = 0; s < SEASONS.length; s += 1) {
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const x = x0 + (s * DAYS_PER_SEASON + d) * cellW;
      const isToday = day === state.day;
      const isPast = day < state.day;
      ctx.fillStyle = isToday ? SEASON_COLOURS[SEASONS[s]] : isPast ? "#e6ddc9" : "#fdf6e3";
      ctx.fillRect(x + 1, y0, cellW - 2, cellH);
      ctx.strokeStyle = "#c9a86a";
      ctx.strokeRect(x + 1, y0, cellW - 2, cellH);
      if (d === 0) {
        ctx.fillStyle = PALETTE.ink;
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(SEASONS[s].slice(0, 3).toUpperCase(), x + 4, y0 + 12);
      }
      ctx.fillStyle = isToday ? "#ffffff" : PALETTE.ink;
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(d + 1), x + cellW / 2, y0 + 28);
      if (isToday) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 1, y0, cellW - 2, cellH);
      }
      day += 1;
    }
  }
  ctx.textAlign = "left";
}

function drawInventory(ctx, state, hover) {
  const x0 = 16;
  const y0 = 132;
  const w = 236;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x0, y0, w, 428, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 16px sans-serif";
  ctx.fillText("🌱 SEED POUCH", x0 + 14, y0 + 28);
  ctx.font = "12px sans-serif";
  ctx.fillText("Click a seed, then a bed. B buys.", x0 + 14, y0 + 46);
  let y = y0 + 52;
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const selected = state.selectedCrop === crop.id;
    if (selected) {
      ctx.fillStyle = "#ffe9a8";
      roundRect(ctx, x0 + 8, y - 4, w - 16, 38, 8);
      ctx.fill();
    }
    ctx.fillStyle = crop.petal;
    ctx.beginPath();
    ctx.arc(x0 + 28, y + 14, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = "bold 13px sans-serif";
    ctx.fillText(`${i + 1} · ${crop.name}`, x0 + 46, y + 12);
    ctx.font = "12px sans-serif";
    ctx.fillText(`Seeds: ${state.seeds[crop.id] ?? 0} · ${crop.seedCost}c · ${crop.days}d`, x0 + 46, y + 28);
    ctx.fillText(seasonMatches(crop, state.day) ? "★ in season" : "○ off-season", x0 + 168, y + 12);
    y += 42;
  }
  const hy = y + 2;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.beginPath();
  ctx.moveTo(x0 + 12, hy);
  ctx.lineTo(x0 + w - 12, hy);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 16px sans-serif";
  ctx.fillText("🧺 HARVEST BASKET", x0 + 14, hy + 24);
  ctx.font = "12px sans-serif";
  let hy2 = hy + 40;
  for (const crop of CROPS) {
    ctx.fillText(`${crop.name}: ${state.harvest[crop.id] ?? 0} × ${crop.sellPrice}c`, x0 + 14, hy2);
    hy2 += 16;
  }
  ctx.fillStyle = "#2e7d32";
  roundRect(ctx, x0 + 14, hy2 + 2, w - 28, 28, 8);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SELL ALL  (S)", x0 + w / 2, hy2 + 21);
  ctx.textAlign = "left";
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "11px sans-serif";
  ctx.fillText(`Earned: ${state.earned}c / ${state.seasonGoal}c goal`, x0 + 14, hy2 + 42);
}

function drawTools(ctx, state) {
  const x0 = 16;
  const y0 = 566;
  const w = 236;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x0, y0, w, 138, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 15px sans-serif";
  ctx.fillText("TOOLS  (T toggles)", x0 + 14, y0 + 26);
  const tools = [
    { id: "seed", label: "Trowel + Seeds" },
    { id: "can", label: "Watering Can" },
  ];
  tools.forEach((tool, i) => {
    const bx = x0 + 14 + i * 108;
    const by = y0 + 38;
    ctx.fillStyle = state.tool === tool.id ? "#ffe9a8" : "#f3ead3";
    roundRect(ctx, bx, by, 98, 52, 8);
    ctx.fill();
    ctx.strokeStyle = state.tool === tool.id ? "#b8860b" : PALETTE.panelEdge;
    ctx.stroke();
    if (tool.id === "can") drawWateringCan(ctx, bx + 49, by + 22, 0.55, 0);
    else {
      ctx.fillStyle = "#8b5a2b";
      ctx.fillRect(bx + 46, by + 14, 5, 22);
      ctx.fillStyle = "#95a5a6";
      ctx.beginPath();
      ctx.moveTo(bx + 42, by + 14);
      ctx.lineTo(bx + 56, by + 14);
      ctx.lineTo(bx + 49, by + 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.ink;
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(tool.label, bx + 49, by + 46);
    ctx.textAlign = "left";
  });
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "12px sans-serif";
  ctx.fillText("Arrows move · Enter acts · E ends day", x0 + 14, y0 + 112);
  ctx.fillText("Click a ripe crop to harvest it.", x0 + 14, y0 + 128);
}

export function drawGarden(ctx, state, hoverPlot, time, particles) {
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Soft grass tufts for texture.
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 40; i += 1) {
    const gx = (i * 173) % CANVAS_WIDTH;
    const gy = 640 + ((i * 89) % 60);
    ctx.fillRect(gx, gy, 26, 4);
  }
  // Header.
  ctx.fillStyle = "#3d5a2e";
  ctx.fillRect(0, 0, CANVAS_WIDTH, 64);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("🌻 Sunpetal Hollow", 16, 40);
  ctx.font = "16px sans-serif";
  ctx.fillText(`Coins: ${state.coins}c`, 330, 40);
  ctx.fillText(`Day ${state.day} · ${seasonOfDay(state.day)}`, 470, 40);
  ctx.fillText(`Weather: ${state.weather}`, 640, 40);
  ctx.fillStyle = state.weather === "Rainy" ? "#7fb3d5" : "#ffd23f";
  ctx.beginPath();
  ctx.arc(800, 32, 14, 0, Math.PI * 2);
  ctx.fill();
  // End Day button.
  ctx.fillStyle = "#f2b134";
  roundRect(ctx, 1080, 12, 184, 40, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 16px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("END DAY  (E)", 1172, 38);
  ctx.textAlign = "left";

  drawCalendar(ctx, state);
  drawInventory(ctx, state, hoverPlot);
  drawTools(ctx, state);

  // Beds, with their number in the clear strip at the foot of each bed.
  for (let bed = 0; bed < 3; bed += 1) {
    const bedY = GARDEN.top + bed * (GARDEN.bedHeight + GARDEN.bedGap);
    ctx.fillStyle = PALETTE.bedWood;
    roundRect(ctx, GARDEN.left, bedY, GARDEN.bedWidth, GARDEN.bedHeight, 12);
    ctx.fill();
    ctx.fillStyle = "#d8c49a";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`BED ${bed + 1}`, GARDEN.left + GARDEN.bedWidth - 10, bedY + GARDEN.bedHeight - 4);
    ctx.textAlign = "left";
  }
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    const r = plotRect(i);
    const wet = plot.moisture >= 30;
    ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soilDry;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    // Moisture bar.
    ctx.fillStyle = "#e8dcc3";
    ctx.fillRect(r.x + 8, r.y + r.h - 16, r.w - 16, 7);
    ctx.fillStyle = PALETTE.water;
    ctx.fillRect(r.x + 8, r.y + r.h - 16, (r.w - 16) * (plot.moisture / 100), 7);
    ctx.fillStyle = "#ffffff";
    ctx.font = "10px sans-serif";
    ctx.fillText(plot.moisture >= 30 ? "💧 damp" : "🏜 dry", r.x + 10, r.y + r.h - 20);
    const stage = growthStage(plot);
    if (stage >= 0) {
      const crop = cropById(plot.cropId);
      const sway = Math.sin(time / 600 + i) * 0.35;
      drawCropPlant(ctx, r.x + r.w / 2, r.y + r.h - 34, crop, stage, sway, 46);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      const label = stage === 4 ? "READY!" : ["seed", "sprout", "leafy", "budding"][stage];
      ctx.fillText(`${crop.name} · ${label}`, r.x + r.w / 2, r.y + 18);
      ctx.textAlign = "left";
      if (isRipe(plot)) {
        ctx.strokeStyle = "#ffd23f";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(r.x + r.w / 2, r.y + r.h - 52, 42, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = "#e8dcc3";
      ctx.font = "13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("empty bed", r.x + r.w / 2, r.y + r.h / 2 - 6);
      ctx.fillText("click to plant", r.x + r.w / 2, r.y + r.h / 2 + 12);
      ctx.textAlign = "left";
    }
    if (hoverPlot === i || state.cursor === i) {
      ctx.strokeStyle = hoverPlot === i ? "#ffffff" : "#ffd23f";
      ctx.lineWidth = hoverPlot === i ? 3 : 2;
      ctx.setLineDash(state.cursor === i && hoverPlot !== i ? [6, 4] : []);
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Water droplets and sparkles.
  for (const p of particles) {
    ctx.fillStyle = p.kind === "sparkle" ? "#fff176" : PALETTE.water;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.kind === "sparkle" ? 3 : 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // The gardener, watering can in hand, at the foot of the beds.
  drawGardener(ctx, 1150, 640, state.tool, time);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "13px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(state.tool === "can" ? "Watering can ready" : "Trowel ready", 1150, 668);
  ctx.textAlign = "left";

  // Message line.
  ctx.fillStyle = "rgba(43,33,24,0.85)";
  roundRect(ctx, 268, 668, 792, 34, 8);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "14px sans-serif";
  ctx.fillText(state.message.slice(0, 92), 282, 690);
}
