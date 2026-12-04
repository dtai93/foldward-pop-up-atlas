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
  G.flipbook.slice(-6).forEach((snap, i) => {
    rr(ctx, x + i * 54, y, 46, 58, 6);
    ctx.fillStyle = CREAM; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    font(ctx, 17); ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.fillText(snap.planet.slice(0, 4), x + i * 54 + 23, y + 26);
    ctx.fillText(`D${snap.day}`, x + i * 54 + 23, y + 47);
    ctx.textAlign = 'left';
  });
}
export function towDawnHome(ctx, G, t) {
  // the newborn sun trails the ship on its string, warming grey paper gold
  drawSunOnString(ctx, 330 + Math.sin(t * 0.8) * 10, 128, 34, t);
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
  pill(ctx, 330, 592, `${G.wokenCount} of 3 woken`, GOLD, INK, 27, 'center');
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
