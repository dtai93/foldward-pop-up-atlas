// Win by waking 3 hearts and towing the sun home; lose to a torn hull or by
// stranding with no fuel for the next route.
import { INK, CREAM, GOLD, font, rr, pill } from './paper.js';
import { routeCost } from './atlas.js';
import { towDawnHome, flipVoyageFlipbook } from './core.js';

export function checkEndings(G) {
  if (G.wokenCount >= 3) return 'win';
  if (G.hull <= 0) return 'hull';
  const here = G.planets[G.current];
  if (here.woken) {
    const cheapest = Math.min(...G.planets.map((p, i) =>
      p.woken || i === G.current ? Infinity : routeCost(G.current, i)));
    if (G.fuel < cheapest) return 'fuel';
  }
  return null;
}
export function pickEnding(G) {
  if (G.endKind !== 'win') return G.endKind;
  if (G.stats.listens >= G.stats.opens) return 'LISTEN';
  if (G.stats.peeks >= 6) return 'LEAVE';
  return 'WAKE';
}
export function drawEndScene(ctx, G, t) {
  ctx.fillStyle = 'rgba(36,26,77,.62)';
  ctx.fillRect(0, 240, 1280, 560);
  if (G.endKind === 'win') towDawnHome(ctx, G, t);
  const x = 290, y = 330, w = 700, h = 300;
  ctx.save();
  ctx.shadowColor = 'rgba(20,12,40,.55)'; ctx.shadowOffsetY = 12;
  rr(ctx, x, y, w, h, 22); ctx.fillStyle = CREAM; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 22); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  const title = G.endKind === 'win' ? '☀ THE SUN COMES HOME'
    : G.endKind === 'hull' ? 'THE PAPER HULL TORE' : 'STRANDED BETWEEN PAGES';
  const sub = G.endKind === 'win'
    ? `Three hearts woken. Ending: ${pickEnding(G)}. The atlas is warm again.`
    : G.endKind === 'hull'
      ? 'The little ship folds itself flat and drifts, still bookmarked.'
      : 'No fuel for the next route. MOTE keeps the lantern lit.';
  font(ctx, 44); ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText(title, x + w / 2, y + 78);
  font(ctx, 24, 700); ctx.fillStyle = '#5b4a73';
  ctx.fillText(sub, x + w / 2, y + 126);
  font(ctx, 27); ctx.fillStyle = INK;
  ctx.fillText(`CODEX ${G.codex.size}/24 · SAMPLES ${G.banked} · DAY ${G.day}`, x + w / 2, y + 182);
  flipVoyageFlipbook(ctx, G, x + 54, y + 202);
  pill(ctx, x + w - 176, y + 222, '↻ FLY AGAIN  (R)', GOLD, INK, 25, 'center');
  ctx.textAlign = 'left';
  G.hotspots.push({ x: x + w - 346, y: y + 222, w: 340, h: 52, act: 'restart' });
}
