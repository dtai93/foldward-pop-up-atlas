// MOTE, the paper moth, scouts one hidden flap and glows beside it.
import { GOLD } from './paper.js';

export function moteScoutGap(G) {
  const planet = G.planets[G.current];
  let best = null;
  planet.strata.forEach((s, i) => {
    for (const side of ['left', 'right']) {
      const f = s[side];
      if (f.state !== 'closed' && f.state !== 'peeked') continue;
      const score = (f.rare ? 100 : 0) + f.value * 4 - i;
      if (!best || score > best.score) best = { stratum: i, side, score };
    }
  });
  G.mote = best ? { stratum: best.stratum, side: best.side } : null;
  G.moteText = motePointSecret(G);
  return G.mote;
}
export function motePointSecret(G) {
  if (!G.mote) return 'MOTE: nothing left hidden here.';
  return `MOTE: something behind the ${G.mote.side} flap, layer ${G.mote.stratum + 1}.`;
}
export function drawMote(ctx, x, y, t) {
  const bob = Math.sin(t * 3.1) * 6;
  const flap = Math.sin(t * 14) * 0.55;
  ctx.save(); ctx.translate(x, y + bob);
  ctx.fillStyle = '#ffe9a8'; // solid paper halo, PNG-light
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fill();
  ctx.fillStyle = '#f7ead2'; ctx.strokeStyle = 'rgba(43,33,64,.5)'; ctx.lineWidth = 2;
  for (const s of [-1, 1]) {
    ctx.save(); ctx.rotate(s * (0.5 + flap));
    ctx.beginPath(); ctx.ellipse(s * 17, -4, 19, 10, s * 0.5, 0, 7);
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.ellipse(0, 2, 6, 13, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, -9);
    ctx.quadraticCurveTo(s * 10, -20, s * 16, -17); ctx.stroke();
  }
  ctx.restore();
}
