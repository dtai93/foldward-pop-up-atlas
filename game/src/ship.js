// The paper starship: a clear rocket silhouette whose tail is a bookmark
// ribbon marking the bank point on the surface.
import { INK, CREAM, GOLD, CORAL, pill } from './paper.js';
import { resetSealedFlaps } from './hazards.js';

export function drawPaperStarship(ctx, x, y, s, angle = 0, t = 0, ribbon = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s);
  // exhaust ribbon
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  const wig = Math.sin(t * 9) * 5;
  ctx.moveTo(-13, 52); ctx.quadraticCurveTo(-4 + wig, 84, 0, 104);
  ctx.quadraticCurveTo(6 + wig, 82, 13, 52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = CORAL;
  ctx.beginPath();
  ctx.moveTo(-7, 52); ctx.quadraticCurveTo(wig * 0.6, 76, 0, 88);
  ctx.quadraticCurveTo(4, 74, 7, 52); ctx.closePath(); ctx.fill();
  // fins
  ctx.fillStyle = CORAL; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  for (const sd of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sd * 20, 8); ctx.quadraticCurveTo(sd * 52, 34, sd * 50, 58);
    ctx.lineTo(sd * 20, 52); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // hull
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(30, -38, 27, 8);
  ctx.lineTo(24, 54); ctx.lineTo(-24, 54); ctx.lineTo(-27, 8);
  ctx.quadraticCurveTo(-30, -38, 0, -78);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // nose band + window
  ctx.fillStyle = CORAL;
  ctx.beginPath(); ctx.moveTo(-19, -44); ctx.quadraticCurveTo(0, -56, 19, -44);
  ctx.lineTo(22, -30); ctx.quadraticCurveTo(0, -42, -22, -30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2a9d8f'; ctx.beginPath(); ctx.arc(0, -8, 14, 0, 7); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.beginPath(); ctx.arc(-5, -14, 4.5, 0, 7); ctx.fill();
  // fold crease
  ctx.strokeStyle = 'rgba(43,33,64,.35)'; ctx.lineWidth = 2.5;
  ctx.setLineDash([5, 6]);
  ctx.beginPath(); ctx.moveTo(0, -74); ctx.lineTo(0, 52); ctx.stroke();
  ctx.setLineDash([]);
  if (ribbon) { // bookmark ribbon tail trailing from the hull
    ctx.fillStyle = '#b83a5e';
    ctx.beginPath();
    ctx.moveTo(18, 40); ctx.quadraticCurveTo(58, 66, 74, 108);
    ctx.lineTo(56, 104); ctx.lineTo(60, 124); ctx.quadraticCurveTo(38, 82, 12, 56);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
// The ribbon's end pins the bank point: reach it and samples are safe.
// The label is a solid pill left of the dotted ring (never bare pink text
// over a stratum), stacked under the AT RISK pill at the panel corner.
export function markBankPoint(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#b83a5e'; ctx.lineWidth = 5; ctx.setLineDash([2, 9]);
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 23 + Math.sin(t * 2.6) * 2, 0, 7); ctx.stroke();
  ctx.restore();
  pill(ctx, x - 138, y - 20, 'BANK', CREAM, '#b83a5e', 22);
}
export function burnFuel(G, cost) {
  if (G.fuel < cost) return false;
  G.fuel -= cost;
  return true;
}
export function flyToPlanet(G, to, cost) {
  if (!burnFuel(G, cost)) return false;
  G.flyAnim = { from: G.current, to, t0: G.time };
  G.current = to;
  G.day += 1;
  G.depth = 0;
  G.heat = Math.max(8, G.heat - 4);
  return true;
}
export function landOnSurface(G) {
  const planet = G.planets[G.current];
  planet.visited = true;
  G.depth = 0;
  G.heartbeat = G.heartbeatMax;
  resetSealedFlaps(planet);
}
export function bankSamples(G) {
  const amount = G.unbanked;
  G.banked += amount;
  G.unbanked = 0;
  return amount;
}
// Climb the plumb line back to the ship: bank, cool down, seals reset.
export function returnToShip(G) {
  G.depth = 0;
  const banked = bankSamples(G);
  G.heat = Math.max(8, G.heat - 8);
  G.heartbeat = G.heartbeatMax;
  const planet = G.planets[G.current];
  planet.strata.forEach((s, i) => {
    if (s.left.state === 'opened' || s.right.state === 'opened')
      planet.depthDone = Math.max(planet.depthDone, i + 1);
  });
  resetSealedFlaps(planet);
  return banked;
}
