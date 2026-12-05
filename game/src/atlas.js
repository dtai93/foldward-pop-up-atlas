// The pop-up star atlas: thumb-tabbed pages, die-cut windows with each
// planet's stratified model beneath, fuel cost printed on every route line.
import { INK, CREAM, GOLD, PANEL, STRATA_COLORS, font, rr, shade, pill, dashedLine, paperPanel } from './paper.js';
import { createRng, hashSeed } from './seed.js';
import { generatePlanetStrata } from './planet.js';
import { buildSpeciesPool } from './discovery.js';
import { drawPaperStarship } from './ship.js';
import { drawMote } from './mote.js';

export const PLANET_DEFS = [
  { name: 'ORISON', biomes: ['rain', 'crystal', 'city', 'whale'],
    colors: ['#2a9d8f', '#f27059', '#b83a5e', '#f2b33d'] },
  { name: 'VESPER', biomes: ['city', 'rain', 'whale', 'crystal'],
    colors: STRATA_COLORS.slice() },
  { name: 'TALLOW', biomes: ['crystal', 'whale', 'rain', 'city'],
    colors: ['#f2b33d', '#b83a5e', '#f27059', '#2a9d8f'] },
  { name: 'MIREL', biomes: ['whale', 'city', 'crystal', 'rain'],
    colors: ['#b83a5e', '#2a9d8f', '#f2b33d', '#f27059'] },
];
export const WINDOW_X = [48, 272, 496, 720];
export const WINDOW = { y: 356, w: 192, h: 240 };
export const BAND_PLANETS = [668, 802, 936, 1070];

export function generateStarAtlas(seed) {
  const pool = buildSpeciesPool();
  const planets = PLANET_DEFS.map((def, i) => {
    const rng = createRng(hashSeed(seed, i + 11));
    return {
      name: def.name, biomes: def.biomes, colors: def.colors,
      strata: generatePlanetStrata(rng, def, pool),
      depthDone: 0, woken: false, visited: false,
      secondReading: false, marginNotes: [], // v3: replay with pencil notes
    };
  });
  return { planets, speciesPool: pool };
}
export function routeCost(from, to) {
  if (from === to) return 0;
  const dx = Math.abs(WINDOW_X[to] - WINDOW_X[from]);
  return 6 + Math.round(dx / 18); // neighbours cost 18 fuel
}
// v2 FOLD-TO-JUMP: drag the atlas page corner until two planets touch.
// The crease is shorter than the printed route, so folding halves the fuel
// (a neighbouring jump drops from 18 to 9) at the cost of one deliberate
// fold action: press F, then pick the destination planet.
export function creaseFuelCost(from, to) {
  if (from === to) return 0;
  return Math.max(6, Math.ceil(routeCost(from, to) / 2));
}
export function foldAtlasPage(G, to) {
  G.fold = {
    from: G.current, to, crease: Math.abs(to - G.current),
    cost: creaseFuelCost(G.current, to), routeCost: routeCost(G.current, to),
  };
  return G.fold;
}
export function chartRoute(G, to, byFold = false) {
  const cost = byFold ? creaseFuelCost(G.current, to) : routeCost(G.current, to);
  return { to, cost, byFold, affordable: G.fuel >= cost };
}

// A stratified planet model seen through a die-cut window in the page.
export function drawPlanetThroughWindow(ctx, planet, x, y, w, h, t, big = false) {
  ctx.save();
  rr(ctx, x, y, w, h, 16); ctx.clip();
  ctx.fillStyle = '#2b1c4e'; ctx.fillRect(x, y, w, h); // flat: PNG-light
  const cx = x + w / 2, cy = y + h / 2 + 8, rx = w * 0.44, ry = h * 0.42;
  const baseY = cy + ry;
  // paper stars behind the planet so the window reads as deep space,
  // not a bell-shaped diagram on a flat page
  ctx.fillStyle = CREAM;
  for (const [sx, sy, sr] of [[24, 34, 3], [w - 30, 48, 2.5], [38, h - 42, 2.5], [w - 42, h - 58, 3]])
    { ctx.beginPath(); ctx.arc(x + sx, y + sy, sr, 0, 7); ctx.fill(); }
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, 7);
  ctx.clip();
  planet.strata.forEach((s, i) => {
    const top = cy - ry + (ry * 2 / 4) * i;
    ctx.fillStyle = s.color;
    ctx.fillRect(cx - rx, top, rx * 2, ry * 2 / 4 + 2);
    // flap doors, left and right, opened ones dark
    for (const side of ['left', 'right']) {
      const fx = side === 'left' ? cx - rx + 12 : cx + 8;
      ctx.fillStyle = s[side].state === 'opened' ? shade(s.color, -70) : shade(s.color, 34);
      rr(ctx, fx, top + 6, rx - 20, ry * 2 / 4 - 12, 7); ctx.fill();
    }
  });
  // terminator: the unlit paper edge of the sphere
  ctx.fillStyle = 'rgba(36,26,77,.34)';
  ctx.beginPath(); ctx.ellipse(cx + rx * 0.62, cy, rx * 0.42, ry, 0, 0, 7); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#7fc97f';
  ctx.beginPath(); ctx.ellipse(cx, cy - ry + 5, rx * 0.72, 13, 0, Math.PI, 0); ctx.fill();
  // golden heart
  const pulse = 1 + Math.sin(t * 3.4) * 0.08;
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(cx, baseY - 20, (big ? 17 : 14) * pulse, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.restore();
  // cut edge: dashed scissors line + inner shadow
  rr(ctx, x, y, w, h, 16);
  ctx.strokeStyle = 'rgba(43,33,64,.75)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.save(); ctx.setLineDash([7, 7]);
  rr(ctx, x - 7, y - 7, w + 14, h + 14, 20);
  ctx.strokeStyle = 'rgba(43,33,64,.4)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.restore();
}

// FOLD-TO-JUMP preview: the page corner folds along a bright diagonal
// crease until the destination planet touches the docked one.
export function drawFoldPreview(ctx, G, t) {
  if (!G.fold || G.fold.to === G.current) return;
  const fromCx = WINDOW_X[G.fold.from] + WINDOW.w / 2;
  const toCx = WINDOW_X[G.fold.to] + WINDOW.w / 2;
  const midX = (fromCx + toCx) / 2;
  const top = WINDOW.y + 6, bottom = WINDOW.y + WINDOW.h - 6;
  ctx.save();
  // lifted page flap, narrow enough that both planets stay readable
  ctx.fillStyle = 'rgba(247,234,210,.88)';
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(midX - 18, top); ctx.lineTo(midX + 86, bottom); ctx.lineTo(midX - 86, bottom);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(201,184,217,.65)';
  ctx.beginPath();
  ctx.moveTo(midX - 18, top); ctx.lineTo(midX + 86, bottom); ctx.lineTo(midX + 10, bottom);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b83a5e'; ctx.lineWidth = 6; ctx.setLineDash([14, 8]);
  ctx.beginPath(); ctx.moveTo(midX - 18, top); ctx.lineTo(midX + 86, bottom); ctx.stroke();
  ctx.setLineDash([]);
  for (const [px, planet] of [[midX - 40, G.planets[G.fold.from]], [midX + 40, G.planets[G.fold.to]]]) {
    ctx.save();
    ctx.beginPath(); ctx.arc(px, WINDOW.y + 70, 40, 0, 7); ctx.clip();
    planet.strata.forEach((st, k) => {
      ctx.fillStyle = st.color;
      ctx.fillRect(px - 40, WINDOW.y + 30 + k * 20, 80, 21);
    });
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(px, WINDOW.y + 70, 40, 0, 7); ctx.stroke();
  }
  font(ctx, 23); ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText('FOLD-TO-JUMP', midX, WINDOW.y + 134);
  ctx.textAlign = 'left';
  ctx.restore();
  pill(ctx, midX, WINDOW.y + 144, `-${G.fold.cost} FUEL BY FOLD`, '#b83a5e', CREAM, 24, 'center');
  pill(ctx, midX + 52, WINDOW.y + 190, `ROUTE -${G.fold.routeCost}`, CREAM, INK, 20, 'center');
}

// DAWN LINE: the towed newborn sun crosses the atlas; grey paper planets
// turn colour behind it and the sleeping paper city's windows light up.
export function drawDawnLine(ctx, G, t) {
  if (!G.wokenCount) return;
  const x0 = PANEL.x + 40, x1 = PANEL.x + PANEL.w - 40;
  const y0 = WINDOW.y + 196, y1 = WINDOW.y - 30;
  ctx.save();
  ctx.strokeStyle = 'rgba(233,185,73,.55)'; ctx.lineWidth = 18; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.setLineDash([16, 10]);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  const sunX = G.shot ? 648 : x0 + ((t * 36) % (x1 - x0));
  const sunY = y0 + (y1 - y0) * ((sunX - x0) / (x1 - x0));
  drawSunOnString(ctx, sunX, sunY - 18, 27, t);
  pill(ctx, sunX + 92, sunY - 58, 'DAWN LINE', GOLD, INK, 22, 'center');
  // city windows lighting one by one on the planet ahead of the dawn
  ctx.fillStyle = '#ffd97a';
  for (let i = 0; i < 7; i++) {
    const wx = WINDOW_X[3] + 42 + (i % 4) * 30;
    const wy = WINDOW.y + 132 + Math.floor(i / 4) * 34;
    if (G.shot || i < (Math.floor(t * 2) % 8)) ctx.fillRect(wx, wy, 13, 16);
  }
}

export function cutAtlasWindows(ctx, G, t) {
  paperPanel(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, CREAM);
  // Header owns the top row alone. ATLAS SEED / ENDINGS already sit in the
  // title band, so they are not repeated here to collide with the title.
  font(ctx, 30); ctx.fillStyle = INK;
  ctx.fillText(G.foldMode ? 'FOLD THE PAGE — pick a planet' : 'STAR ATLAS — pick a route',
    PANEL.x + 26, PANEL.y + 42);
  // Route arcs from the docked planet to each other window, fuel cost
  // printed on a pill above the DESTINATION window: pill centres are a full
  // window apart, so the two -18 FUEL pills can never overlap each other,
  // the header, or the ship (which sits inside its own window).
  const fromCx = WINDOW_X[G.current] + WINDOW.w / 2;
  G.planets.forEach((planet, i) => {
    if (i === G.current) return;
    const toCx = WINDOW_X[i] + WINDOW.w / 2;
    ctx.save();
    ctx.strokeStyle = '#7a4a8c'; ctx.lineWidth = 4; ctx.setLineDash([2, 12]);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(fromCx, WINDOW.y);
    ctx.quadraticCurveTo((fromCx + toCx) / 2, WINDOW.y - 58, toCx, WINDOW.y);
    ctx.stroke(); ctx.restore();
    const cost = routeCost(G.current, i);
    // keep the far pill clear of the folded "?" planet in the corner
    const pillCx = Math.min(toCx, PANEL.x + PANEL.w - 144);
    pill(ctx, pillCx, WINDOW.y - 48, `-${cost} FUEL`,
      G.fuel >= cost ? GOLD : '#c9b8d9', INK, 23, 'center');
  });
  G.planets.forEach((planet, i) => {
    const x = WINDOW_X[i];
    drawPlanetThroughWindow(ctx, planet, x, WINDOW.y, WINDOW.w, WINDOW.h, t);
    font(ctx, 27); ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.fillText(planet.name, x + WINDOW.w / 2, WINDOW.y + WINDOW.h + 36);
    font(ctx, 22, 700); ctx.fillStyle = '#7a4a8c';
    const sub = planet.woken ? '☀ HEART WOKEN' : `layers ${planet.depthDone}/4`;
    ctx.fillText(sub, x + WINDOW.w / 2, WINDOW.y + WINDOW.h + 64);
    ctx.textAlign = 'left';
    if (i === G.current) {
      ctx.strokeStyle = GOLD; ctx.lineWidth = 6;
      rr(ctx, x - 12, WINDOW.y - 12, WINDOW.w + 24, WINDOW.h + 24, 22); ctx.stroke();
      // ship docked on the planet inside its die-cut window, clear of text
      drawPaperStarship(ctx, x + WINDOW.w / 2, WINDOW.y + 52, 0.44, 0, t);
      pill(ctx, x + WINDOW.w / 2, WINDOW.y + WINDOW.h - 46, '▼ DESCEND', '#2a9d8f', CREAM, 22, 'center');
    }
    G.hotspots.push({ x: x - 8, y: WINDOW.y - 52, w: WINDOW.w + 16, h: WINDOW.h + 76, act: 'planet', index: i });
  });
  drawDawnLine(ctx, G, t);
  drawFoldPreview(ctx, G, t);
  // a folded, uncharted planet tucked at the page's top-right corner,
  // clear of the header, the route pills and the log column
  ctx.save(); ctx.translate(884, 292); ctx.rotate(0.24);
  ctx.fillStyle = '#c9b8d9'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-28, 24); ctx.lineTo(0, -30); ctx.lineTo(28, 24);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = shade('#c9b8d9', -34);
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(28, 24); ctx.lineTo(3, 24); ctx.closePath(); ctx.fill();
  font(ctx, 30); ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText('?', 0, 19); ctx.restore(); ctx.textAlign = 'left';
  if (G.mote) drawMote(ctx, WINDOW_X[G.current] + WINDOW.w - 16, WINDOW.y + 30, t);
}

// Small planets on a dotted route across the space band; current one ringed.
export function drawRouteBand(ctx, G, t) {
  for (let i = 0; i < 3; i++)
    dashedLine(ctx, BAND_PLANETS[i] + 40, 104, BAND_PLANETS[i + 1] - 40, 104, 'rgba(247,234,210,.8)', 4);
  G.planets.forEach((planet, i) => {
    const cx = BAND_PLANETS[i], cy = 104, r = 37;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
    planet.strata.forEach((s, k) => {
      ctx.fillStyle = s.color;
      ctx.fillRect(cx - r, cy - r + (2 * r / 4) * k, 2 * r, 2 * r / 4 + 1);
    });
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    if (planet.woken) {
      ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, 7); ctx.fill();
    }
    if (i === G.current) {
      ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.arc(cx, cy, r + 11, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (G.mode === 'atlas' && !G.flyAnim)
        drawPaperStarship(ctx, cx + 52, cy - 42, 0.34, 0.5, t, false);
    }
    font(ctx, 22, 700); ctx.fillStyle = CREAM; ctx.textAlign = 'center';
    ctx.fillText(planet.name, cx, cy + r + 26);
    ctx.textAlign = 'left';
  });
  if (G.flyAnim) {
    const k = Math.min(1, (G.time - G.flyAnim.t0) / 0.9);
    const x = BAND_PLANETS[G.flyAnim.from] +
      (BAND_PLANETS[G.flyAnim.to] - BAND_PLANETS[G.flyAnim.from]) * k;
    const y = 104 - Math.sin(k * Math.PI) * 46;
    drawPaperStarship(ctx, x, y - 30, 0.42, G.flyAnim.to > G.flyAnim.from ? 1.1 : -1.1, t, false);
    if (G.wokenCount > 0) drawSunOnString(ctx, x - 70, y + 16, 20, t);
  } else if (G.wokenCount > 0 && G.mode === 'atlas') {
    drawSunOnString(ctx, BAND_PLANETS[G.current] - 84, 66, 20, t);
  }
  pill(ctx, 869, 172, `ROUTE ${G.current + 1}/4`, GOLD, INK, 24, 'center');
}
export function drawSunOnString(ctx, x, y, r, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(247,234,210,.85)'; ctx.lineWidth = 3; ctx.setLineDash([2, 8]);
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + r + 46, y - 34);
  ctx.quadraticCurveTo(x + r + 16, y - 6, x + r * 0.7, y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,217,122,.28)'; // flat halo disc, PNG-light
  ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, 7); ctx.fill();
  ctx.fillStyle = GOLD; ctx.strokeStyle = '#c98f1f'; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.25;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a) * r * 1.45, y + Math.sin(a) * r * 1.45);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.1, 2.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.32, y - r * 0.1, 2.6, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y + r * 0.12, r * 0.38, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.restore();
}
// Thumb-index tabs down the right page edge, one per planet with its
// progress. The tabs live in the gutter between log column and canvas edge
// (x 1204..1256) and the label is two short lines ("VESPER" / "2/4"), so
// nothing is clipped and the progress always reads.
export function drawThumbTabs(ctx, G) {
  G.planets.forEach((planet, i) => {
    const y = 256 + i * 112, x = 1204;
    ctx.save();
    ctx.shadowColor = 'rgba(20,12,40,.4)'; ctx.shadowOffsetX = -4;
    rr(ctx, x, y, 52, 104, 12);
    ctx.fillStyle = i === G.current ? GOLD : planet.colors[0];
    ctx.fill(); ctx.restore();
    rr(ctx, x, y, 52, 104, 12);
    ctx.strokeStyle = 'rgba(43,33,64,.55)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save();
    ctx.translate(x + 26, y + 52); ctx.rotate(-Math.PI / 2);
    font(ctx, 21); ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.fillText(planet.name, 0, -5);
    ctx.fillText(`${planet.depthDone}/4`, 0, 19);
    ctx.restore(); ctx.textAlign = 'left';
    G.hotspots.push({ x, y, w: 52, h: 104, act: 'planet', index: i });
  });
}
