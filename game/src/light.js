// LIGHT-TABLE LISTEN: hold L and the page is lit from behind, so silhouettes
// of what sits behind each closed flap show through the paper.
import { INK, GOLD, PANEL, pill } from './paper.js';
import { flapRect, drawFlapContents, drawRiskTag } from './planet.js';

export function holdPageToLight(G, on) {
  if (on && !G.listening) G.stats.listens += 1;
  G.listening = !!on;
  return G.listening;
}
export function revealSilhouettes(ctx, G, t) {
  if (!G.listening) return;
  const planet = G.planets[G.current];
  ctx.save();
  ctx.beginPath();
  ctx.rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h); ctx.clip();
  // Flat warm wash + one flat glow disc (no radial gradient: that alone
  // blew the listen shot past 450 KB).
  ctx.fillStyle = 'rgba(255,196,86,.14)';
  ctx.fillRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
  ctx.fillStyle = 'rgba(255,236,180,.16)';
  ctx.beginPath();
  ctx.arc(PANEL.x + PANEL.w / 2, PANEL.y + PANEL.h / 2, 300, 0, 7); ctx.fill();
  // Silhouettes show through closed and peeked flaps, lifted above the
  // compact risk strip; the strip is repainted last on solid cream, so
  // neither the silhouette nor the tag ever paints over the other.
  const closed = [];
  planet.strata.forEach((s, i) => {
    for (const side of ['left', 'right']) {
      const flap = s[side];
      if (flap.state === 'closed' || flap.state === 'peeked')
        closed.push({ flap, r: flapRect(i, side) });
    }
  });
  // Pass 1: silhouettes, centred 20px above each flap's risk strip and
  // bleeding a little past the flap's top edge like a shadow through paper.
  // The clip ends exactly at the strip's top edge, so no silhouette blob
  // ever sits behind or over the strip tag repainted in pass 2.
  for (const { flap, r } of closed) {
    ctx.save();
    ctx.beginPath(); ctx.rect(r.x, r.y - 40, r.w, r.h + 4); ctx.clip();
    ctx.globalAlpha = 0.9;
    drawFlapContents(ctx, flap, r, t, true, r.h / 2 - 56);
    ctx.restore();
  }
  // Pass 2: flap outlines + solid risk strips on top of every silhouette.
  for (const { flap, r } of closed) {
    if (flap.crease) pill(ctx, r.x + r.w / 2 + 34, r.y + 2, `CREASE x${flap.crease} — TEARS FASTER`, INK, '#ffd97a', 16, 'center');
    if (flap.pinned) pill(ctx, r.x + 8, r.y + 2, 'PINNED', GOLD, INK, 16);
    ctx.strokeStyle = 'rgba(43,33,64,.65)'; ctx.lineWidth = 3;
    ctx.strokeRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6);
    drawRiskTag(ctx, flap, r, true);
  }
  ctx.restore();
  // Short banner in the free sky strip right of the ship: clear of the
  // ship, the AT RISK pill (left) and the DEPTH pill (right).
  pill(ctx, 590, PANEL.y + 12, '◉ LISTENING', GOLD, INK, 24, 'center');
}
