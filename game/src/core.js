// The planet heart: choose 1 of 3 memories, wake it, and a small sun rises on
// a string to be towed home across the atlas.
import { INK, CREAM, GOLD, PANEL, font, fontBody, rr, pill, wrapText } from './paper.js';
import { drawSpecimenIcon } from './biomes.js';
import { drawSunOnString } from './atlas.js';
import { drawPaperStarship } from './ship.js';

export const MEMORY_GLYPHS = [
  { id: 'song', name: 'WHALE SONG', biome: 'whale', text: 'It remembers the sea.' },
  { id: 'rain', name: 'FIRST RAIN', biome: 'rain', text: 'It remembers falling up.' },
  { id: 'bell', name: 'CITY BELL', biome: 'city', text: 'It remembers being home.' },
];
export function reachPlanetHeart(G) {
  G.mode = 'core';
  G.glyphs = MEMORY_GLYPHS;
  G.chosenGlyph = -1;
  return G.glyphs;
}
export function wakeMemory(G, glyphIndex) {
  const planet = G.planets[G.current];
  if (planet.woken) return null;
  planet.woken = true;
  planet.depthDone = 4;
  G.chosenGlyph = glyphIndex;
  G.wokenCount = G.planets.filter((p) => p.woken).length;
  return MEMORY_GLYPHS[glyphIndex];
}
export function snapshotVoyage(G, label) {
  G.flipbook.push({ day: G.day, planet: G.planets[G.current].name, label, codex: G.codex.size });
  return G.flipbook.length;
}
export function flipVoyageFlipbook(ctx, G, x, y) {
  const snaps = G.flipbook.slice(-5);
  if (!snaps.length) return;
  font(ctx, 19); ctx.fillStyle = CREAM;
  ctx.fillText('FLIPBOOK VOYAGE', x, y - 8);
  snaps.forEach((snap, i) => {
    const lift = i === snaps.length - 1 ? -7 : 0;
    ctx.save();
    ctx.translate(x + i * 62 + 27, y + 34 + lift);
    ctx.rotate((i - 2) * 0.035);
    rr(ctx, -27, -34, 54, 68, 7);
    ctx.fillStyle = i === snaps.length - 1 ? GOLD : CREAM; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    // tiny stratified planet on each flipbook page
    ctx.save();
    ctx.beginPath(); ctx.arc(0, -12, 16, 0, 7); ctx.clip();
    ['#f27059', '#f2b33d', '#2a9d8f', '#b83a5e'].forEach((c, k) => {
      ctx.fillStyle = c; ctx.fillRect(-16, -28 + k * 8, 32, 9);
    });
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -12, 16, 0, 7); ctx.stroke();
    font(ctx, 15); ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.fillText(snap.planet.slice(0, 4), 0, 20);
    ctx.fillText(`D${snap.day}`, 0, 36);
    ctx.restore();
  });
  ctx.textAlign = 'left';
}
export function towDawnHome(ctx, G, t) {
  // DAWN LINE: the newborn sun is towed across the atlas on its string;
  // grey paper turns gold behind it, city windows light one by one.
  const x0 = 70, x1 = 900, y0 = 286, y1 = 196;
  ctx.save();
  ctx.strokeStyle = 'rgba(233,185,73,.5)'; ctx.lineWidth = 30; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.setLineDash([16, 10]);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  const sunX = G.shot ? 430 : x0 + ((t * 42) % (x1 - x0));
  const sunY = y0 + (y1 - y0) * ((sunX - x0) / (x1 - x0));
  drawSunOnString(ctx, sunX, sunY - 16, 32, t);
  pill(ctx, sunX + 104, sunY - 64, 'DAWN LINE', GOLD, INK, 22, 'center');
}
export function drawCoreChamber(ctx, G, t) {
  const planet = G.planets[G.current];
  ctx.save();
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.clip();
  ctx.fillStyle = '#38245e'; ctx.fillRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
  // thin strata walls top and bottom, leaving the chamber itself clear
  // for the headers, the sun and the memory cards
  planet.strata.forEach((s, i) => {
    ctx.fillStyle = s.color;
    ctx.fillRect(PANEL.x, PANEL.y + i * 22, PANEL.w, 18);
    ctx.fillRect(PANEL.x, PANEL.y + PANEL.h - 18 - i * 22, PANEL.w, 18);
  });
  ctx.restore();
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18);
  ctx.strokeStyle = 'rgba(43,33,64,.5)'; ctx.lineWidth = 3; ctx.stroke();
  // AT RISK in the top-left corner, clear of the FIRST SIGHTING ribbon
  // (which spans x 232..768) and of the ship below it
  if (G.unbanked > 0)
    pill(ctx, PANEL.x + 14, PANEL.y + 10, `+${G.unbanked} AT RISK`, '#b83a5e', CREAM, 24);
  // the heart: a small sun rising on its string from the ship
  const rise = G.shot ? 0.72 : Math.min(1, Math.max(0, (t - (G.coreT0 || 0)) / 2.2));
  const sunY = 560 - rise * 114 + Math.sin(t * 1.6) * 5;
  ctx.strokeStyle = 'rgba(247,234,210,.9)'; ctx.lineWidth = 3.5;
  ctx.setLineDash([2, 10]); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(190, 400);
  ctx.quadraticCurveTo(260, 430, 330, sunY - 30); ctx.stroke();
  ctx.setLineDash([]);
  drawPaperStarship(ctx, 150, 380, 0.72, -0.4, t);
  drawSunOnString(ctx, 330, sunY, 54, t);
  pill(ctx, 366, 556, `${G.wokenCount} of 3 woken`, GOLD, INK, 27, 'center');
  flipVoyageFlipbook(ctx, G, 72, 606);
  font(ctx, 26); ctx.fillStyle = CREAM; ctx.textAlign = 'center';
  ctx.fillText(`${planet.name}'S HEART`, 330, 362);
  ctx.textAlign = 'left';
  // three memory glyphs to choose from: cards fully inside the panel,
  // name and wrapped description clear of the card's right edge
  font(ctx, 25); ctx.fillStyle = CREAM;
  ctx.fillText('CHOOSE A MEMORY', 584, 362);
  MEMORY_GLYPHS.forEach((glyph, i) => {
    const x = 584, y = 372 + i * 102, w = 324, h = 98;
    const chosen = G.chosenGlyph === i;
    ctx.save();
    ctx.shadowColor = 'rgba(20,12,40,.45)'; ctx.shadowOffsetY = 6;
    rr(ctx, x, y, w, h, 14);
    ctx.fillStyle = chosen ? GOLD : CREAM; ctx.fill();
    ctx.restore();
    rr(ctx, x, y, w, h, 14);
    ctx.strokeStyle = INK; ctx.lineWidth = chosen ? 5 : 3; ctx.stroke();
    drawSpecimenIcon(ctx, glyph.biome, x + 48, y + 50, 0.55, '#7a4a8c');
    font(ctx, 24); ctx.fillStyle = INK;
    ctx.fillText(`${i + 1}  ${glyph.name}`, x + 92, y + 38);
    // Smaller description on a tighter line grid, lifted clear of the card's
    // bottom edge: at 21px/23px the second line ("up." / "home.") was
    // clipped half-height by the card border.
    fontBody(ctx, 19, 700); ctx.fillStyle = '#5b4a73';
    wrapText(ctx, glyph.text, w - 108).forEach((line, k) => {
      ctx.fillText(line, x + 92, y + 62 + k * 20);
    });
    G.hotspots.push({ x, y, w, h, act: 'glyph', index: i });
  });
}
