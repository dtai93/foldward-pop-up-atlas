// The pop-up planet: a cross-section of 4 strata, each with a LEFT and a RIGHT
// flap. Opening one seals the other for this descent. This split, coloured,
// flapped planet is the signature image of the game.
import { INK, CREAM, GOLD, CORAL, PANEL, STRATA_COLORS, font, rr, shade, pill } from './paper.js';
import { drawBiomeLayer, drawSpecimenIcon } from './biomes.js';
import { drawPaperStarship, markBankPoint } from './ship.js';
import { drawMote } from './mote.js';

export const DOME = { cx: 474, baseY: 644, rx: 412, ry: 310, surfaceY: 336 };
export const STRATUM_TOPS = [344, 424, 504, 578];
export const STRATUM_H = [80, 80, 74, 66];

export function flapRect(stratum, side) {
  const y = STRATUM_TOPS[stratum] + 7, h = STRATUM_H[stratum] - 14;
  return side === 'left' ? { x: 100, y, w: 322, h } : { x: 526, y, w: 322, h };
}
export function depthY(depth) {
  if (depth <= 0) return DOME.surfaceY - 6;
  return STRATUM_TOPS[depth - 1] + STRATUM_H[depth - 1] / 2;
}

function makeFlap(rng, pool, biome, depth) {
  const roll = rng.next();
  let kind = 'cache';
  if (roll < 0.42) kind = 'specimen';
  else if (roll < 0.62) kind = 'cache';
  else if (roll < 0.78) kind = 'echo';
  else if (roll < 0.9) kind = depth >= 3 ? 'relic' : 'specimen';
  else kind = 'vent';
  const species = pool.filter((s) => s.biome === biome);
  const flap = {
    kind, depth, biome, state: 'closed',
    tear: Math.round((14 + depth * 7 + rng.range(0, 14)) / 5) * 5,
    value: 0, rare: kind === 'relic', species: null,
    crease: 0, pinned: false, // v2: crease memory + bookmark pins
    reverse: rng.chance(0.3) ? 'echo' : null, // v2: hidden reverse side
  };
  if (kind === 'specimen' || kind === 'relic') {
    flap.species = rng.pick(species);
    flap.value = kind === 'relic' ? 6 : depth + 1;
  } else if (kind === 'cache') flap.value = depth * 2;
  else if (kind === 'echo') flap.value = 1;
  return flap;
}
// Four strata, two flaps each; one side always holds a specimen worth finding.
export function generatePlanetStrata(rng, planetDef, pool) {
  return planetDef.biomes.map((biome, i) => {
    const left = makeFlap(rng, pool, biome, i + 1);
    const right = makeFlap(rng, pool, biome, i + 1);
    if (left.kind !== 'specimen' && left.kind !== 'relic' &&
        right.kind !== 'specimen' && right.kind !== 'relic') {
      const fix = rng.chance(0.5) ? left : right;
      fix.kind = 'specimen'; fix.value = i + 2;
      fix.species = rng.pick(pool.filter((s) => s.biome === biome));
    }
    return { biome, color: planetDef.colors[i], left, right };
  });
}
export function estimateFlapRisk(flap) {
  return { peekHeat: 1, tear: flap.tear, tag: `PEEK +1 HEAT / OPEN ${flap.tear}% TEAR` };
}
export function sealOppositeFlap(planet, stratum, side) {
  const other = planet.strata[stratum][side === 'left' ? 'right' : 'left'];
  // a bookmark pin holds its flap against the seal (v2)
  if (!other.pinned && (other.state === 'closed' || other.state === 'peeked'))
    other.state = 'sealed';
  return other;
}
// BOOKMARK PINS: scarce pins hold one flap open against the heartbeat seal,
// so both sides of a stratum can be explored in a single descent.
export function pinFlapOpen(G, stratum, side) {
  const flap = G.planets[G.current].strata[stratum][side];
  if (flap.pinned || flap.state === 'opened' || flap.state === 'sealed') return null;
  if ((G.pinsLeft ?? 0) <= 0) return null;
  flap.pinned = true;
  G.pinsLeft -= 1;
  return flap;
}
export function pinnedCount(G) {
  let n = 0;
  for (const p of G.planets) for (const s of p.strata)
    for (const side of ['left', 'right']) if (s[side].pinned) n += 1;
  return n;
}
// REVERSE SIDE: some flaps carry a hidden star-map illustration on the back
// of the paper. Flip an opened flap to read it for bonus samples.
export function flipFlapReverse(G, stratum, side) {
  const flap = G.planets[G.current].strata[stratum][side];
  if (flap.state !== 'opened' || !flap.reverse || flap.reverseSeen) return null;
  flap.reverseSeen = true;
  G.unbanked += 2;
  return flap;
}
export function peekBehindFlap(planet, stratum, side) {
  const flap = planet.strata[stratum][side];
  if (flap.state !== 'closed') return null;
  flap.state = 'peeked';
  return flap;
}
export function openStratumFlap(planet, stratum, side) {
  const flap = planet.strata[stratum][side];
  if (flap.state !== 'closed' && flap.state !== 'peeked') return null;
  flap.state = 'opened';
  sealOppositeFlap(planet, stratum, side);
  return flap;
}
export function stratumOpened(planet, stratum) {
  const s = planet.strata[stratum];
  return s.left.state === 'opened' || s.right.state === 'opened';
}

function drawFlapContents(ctx, flap, r, t, silhouette = false, dy = 0) {
  const cx = r.x + r.w / 2 + (flap.reverseSeen ? (r.x < 474 ? -72 : 72) : 0), cy = r.y + r.h / 2 + dy;
  if (flap.kind === 'vent') {
    ctx.fillStyle = silhouette ? INK : '#ff9a3d';
    for (let i = 0; i < 5; i++) {
      const fx = cx - 60 + i * 30, fh = 20 + ((i * 37) % 18) + Math.sin(t * 7 + i) * 4;
      ctx.beginPath(); ctx.moveTo(fx - 11, cy + 20);
      ctx.quadraticCurveTo(fx, cy + 20 - fh, fx + 11, cy + 20); ctx.fill();
    }
    return;
  }
  if (flap.kind === 'cache') {
    if (silhouette) {
      // One clear pile (mound + three coins) instead of six loose black
      // dots scattered across the flap.
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(cx, cy + 18, 54, 19, 0, Math.PI, 0);
      ctx.closePath(); ctx.fill();
      for (const [dx, dy] of [[-28, 0], [0, -12], [28, 0]]) {
        ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 13, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(247,234,210,.55)'; ctx.lineWidth = 2; ctx.stroke();
      }
      return;
    }
    ctx.fillStyle = GOLD;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(cx - 55 + i * 22, cy + 12 - (i % 2) * 16, 11, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c98f1f'; ctx.lineWidth = 3; ctx.stroke();
    }
    return;
  }
  if (flap.kind === 'echo') {
    ctx.strokeStyle = silhouette ? INK : '#dff3ff'; ctx.lineWidth = 5;
    for (const rad of [14, 27, 40]) {
      ctx.beginPath(); ctx.arc(cx, cy, rad, -0.9, 0.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, rad, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    }
    return;
  }
  drawSpecimenIcon(ctx, flap.biome, cx, cy, silhouette ? 0.9 : flap.rare ? 1.18 : 1.02,
    silhouette ? INK : flap.rare ? '#ffe9a8' : '#f7ead2', !silhouette);
}

// A brass bookmark pin through the flap corner, ribbon trailing.
function drawBookmarkPin(ctx, x, y) {
  ctx.fillStyle = '#b83a5e';
  ctx.beginPath();
  ctx.moveTo(x, y + 8); ctx.lineTo(x + 12, y + 34); ctx.lineTo(x + 22, y + 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 8, y, 13, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x + 8, y, 4.5, 0, 7); ctx.fill();
}
// CREASE MEMORY: reopened paper keeps its scars. Jagged crease lines plus
// a label, because creased flaps tear faster every descent.
function drawCreaseScars(ctx, flap, r, withLabel = true) {
  if (!flap.crease) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(43,33,64,.65)'; ctx.lineWidth = 3;
  for (let i = 0; i < Math.min(3, flap.crease + 1); i++) {
    const y = r.y + 12 + i * 16;
    ctx.beginPath(); ctx.moveTo(r.x + 18, y);
    for (let x = r.x + 58; x < r.x + r.w - 30; x += 44)
      ctx.lineTo(x, y + ((x / 44) % 2 ? 7 : -5));
    ctx.stroke();
  }
  ctx.restore();
  if (withLabel)
    pill(ctx, r.x + r.w / 2, r.y + r.h - 34,
      `CREASE x${flap.crease} — TEARS FASTER`, INK, '#ffd97a', 19, 'center');
}
// The hidden back of the paper: a cream star map with a dotted route.
function drawReverseSide(ctx, flap, r, side) {
  const w = 104, h = r.h - 6;
  const x = side === 'left' ? r.x + r.w - w - 8 : r.x + 8;
  const y = r.y + 3;
  ctx.save();
  ctx.shadowColor = 'rgba(20,12,40,.5)'; ctx.shadowOffsetX = side === 'left' ? 6 : -6;
  rr(ctx, x, y, w, h, 10); ctx.fillStyle = '#efe0c4'; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 10);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = INK;
  for (const [sx, sy] of [[18, 14], [48, 26], [82, 12], [98, 34], [30, 40]]) {
    ctx.beginPath(); ctx.arc(x + sx, y + sy, 3, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#b83a5e'; ctx.lineWidth = 3; ctx.setLineDash([5, 6]);
  ctx.beginPath(); ctx.moveTo(x + 18, y + 14);
  ctx.quadraticCurveTo(x + 58, y + 44, x + 98, y + 34); ctx.stroke();
  ctx.setLineDash([]);
  font(ctx, 15); ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText('REVERSE', x + w / 2, y + h - 18);
  ctx.fillText('SIDE', x + w / 2, y + h - 3);
  ctx.textAlign = 'left';
}

function drawFlap(ctx, G, planet, stratum, side, t) {
  const s = planet.strata[stratum];
  const flap = s[side];
  const r = flapRect(stratum, side);
  const focused = G.depth === stratum + 1 && G.focusSide === side;
  if (flap.state === 'opened') {
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fillStyle = shade(s.color, -72); ctx.fill();
    ctx.strokeStyle = 'rgba(43,33,64,.55)'; ctx.lineWidth = 3; ctx.stroke();
    drawBiomeLayer(ctx, s.biome, r.x + 6, r.y + 4, r.w - 12, r.h - 8, t, stratum * 7 + (side === 'left' ? 1 : 2), 0.5);
    drawFlapContents(ctx, flap, r, t);
    if (flap.reverseSeen) drawReverseSide(ctx, flap, r, side);
    else if (flap.reverse)
      pill(ctx, side === 'left' ? r.x + r.w - 8 : r.x + 8, r.y + r.h - 36,
        'FLIP: REVERSE?', GOLD, INK, 18, side === 'left' ? 'right' : 'left');
    drawCreaseScars(ctx, flap, r, false);
    if (flap.pinned) drawBookmarkPin(ctx, r.x + 18, r.y + 14);
    G.hotspots.push({ x: r.x, y: r.y, w: r.w, h: r.h, act: 'flap', stratum, side });
    // the flap itself, folded back against the stratum edge
    ctx.fillStyle = shade(s.color, 26);
    ctx.beginPath();
    const fx = side === 'left' ? r.x : r.x + r.w;
    ctx.moveTo(fx, r.y); ctx.lineTo(fx + (side === 'left' ? -34 : 34), r.y + r.h / 2);
    ctx.lineTo(fx, r.y + r.h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(43,33,64,.5)'; ctx.lineWidth = 2.5; ctx.stroke();
    if (flap.value > 0) pill(ctx, flap.reverseSeen ? r.x + 8 : r.x + r.w - 8, r.y + 6, `+${flap.value}`, GOLD, INK, 21, flap.reverseSeen ? 'left' : 'right');
    return;
  }
  // closed / peeked / sealed flap: a paper door with a dashed fold
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = flap.state === 'sealed' ? '#9b8fa8' : shade(s.color, 30);
  ctx.fill();
  ctx.strokeStyle = focused ? GOLD : 'rgba(43,33,64,.6)';
  ctx.lineWidth = focused ? 6 : 3; ctx.stroke();
  ctx.save();
  ctx.strokeStyle = 'rgba(43,33,64,.45)'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
  const foldX = side === 'left' ? r.x + 26 : r.x + r.w - 26;
  ctx.beginPath(); ctx.moveTo(foldX, r.y + 8); ctx.lineTo(foldX, r.y + r.h - 8); ctx.stroke();
  ctx.restore();
  // thumb notch
  ctx.fillStyle = 'rgba(43,33,64,.35)';
  ctx.beginPath();
  ctx.arc(side === 'left' ? r.x + r.w - 4 : r.x + 4, r.y + r.h / 2, 13, 0, 7); ctx.fill();
  if (flap.state === 'sealed') {
    // sealed paper still shows its fibres and the shadow of what sleeps
    // behind it — never a blank grey slab
    ctx.save();
    rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.clip();
    ctx.strokeStyle = 'rgba(247,234,210,.35)'; ctx.lineWidth = 2;
    for (let x = r.x - r.h; x < r.x + r.w; x += 26) {
      ctx.beginPath(); ctx.moveTo(x, r.y + r.h); ctx.lineTo(x + r.h, r.y); ctx.stroke();
    }
    ctx.globalAlpha = 0.34;
    drawFlapContents(ctx, flap, r, t, true);
    ctx.restore();
    drawCreaseScars(ctx, flap, r, true);
    if (flap.pinned) drawBookmarkPin(ctx, r.x + 18, r.y + 14);
    ctx.save(); ctx.translate(r.x + r.w / 2, r.y + r.h / 2 - 12); ctx.rotate(-0.06);
    font(ctx, 28); ctx.fillStyle = 'rgba(43,33,64,.82)'; ctx.textAlign = 'center';
    ctx.fillText(flap.pinned ? 'PINNED OPEN' : 'SEALED', 0, 10);
    ctx.restore(); ctx.textAlign = 'left';
    G.hotspots.push({ x: r.x, y: r.y, w: r.w, h: r.h, act: 'flap', stratum, side });
    return;
  }
  // On the light table, revealSilhouettes repaints each closed/peeked flap
  // with its silhouette and ONE compact strip tag. Drawing the peeked ghost
  // or the two-line tag here as well left the old tag's top line showing
  // above the strip ("PEEK +1 HEAT" ghosting behind the new strip).
  if (flap.state === 'peeked' && !G.listening) {
    ctx.save(); ctx.globalAlpha = 0.55;
    drawFlapContents(ctx, flap, r, t, true);
    ctx.restore();
  }
  if (!G.listening && !(flap.pinned && flap.crease)) drawRiskTag(ctx, flap, r);
  drawCreaseScars(ctx, flap, r, !G.listening);
  if (flap.pinned) {
    drawBookmarkPin(ctx, r.x + 18, r.y + 14);
    pill(ctx, r.x + 48, r.y + 4, 'PINNED', GOLD, INK, 18);
  }
  G.hotspots.push({ x: r.x, y: r.y, w: r.w, h: r.h, act: 'flap', stratum, side });
}

// Risk tag on every closed flap: "PEEK +1 HEAT / OPEN 40% TEAR", two chunky
// lines on a solid cream tag. On the light table (compact) it becomes a
// one-line strip along the flap's bottom edge, so the silhouette above it
// stays visible and the tag itself is never painted over.
export function drawRiskTag(ctx, flap, r, compact = false) {
  const tag = estimateFlapRisk(flap);
  const label = flap.state === 'peeked' ? `OPEN ${tag.tear}% TEAR` : 'PEEK +1 HEAT';
  const sub = flap.state === 'peeked' ? 'CLICK TO OPEN' : `OPEN ${tag.tear}% TEAR`;
  if (compact) {
    // one-line strip: short forms so the whole tag fits the flap width
    const cLabel = flap.state === 'peeked' ? label : 'PEEK +1';
    const cSub = flap.state === 'peeked' ? 'CLICK' : sub;
    const ty = r.y + r.h - 36;
    rr(ctx, r.x + 2, ty, r.w - 4, 32, 9);
    ctx.fillStyle = CREAM; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    font(ctx, 20);
    const lw = ctx.measureText(cLabel).width, sw = ctx.measureText(cSub).width;
    const sep = ' · ', sepw = ctx.measureText(sep).width;
    let x = r.x + r.w / 2 - (lw + sepw + sw) / 2;
    ctx.fillStyle = INK; ctx.fillText(cLabel, x, ty + 23); x += lw;
    ctx.fillText(sep, x, ty + 23); x += sepw;
    ctx.fillStyle = '#b83a5e'; ctx.fillText(cSub, x, ty + 23);
    return;
  }
  const tw = 224, tx = r.x + r.w / 2 - tw / 2, ty = r.y + r.h / 2 - 29;
  rr(ctx, tx, ty, tw, 58, 12);
  ctx.fillStyle = CREAM; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  font(ctx, 23); ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText(label, r.x + r.w / 2, ty + 25);
  font(ctx, 22, 700); ctx.fillStyle = '#b83a5e';
  ctx.fillText(sub, r.x + r.w / 2, ty + 50);
  ctx.textAlign = 'left';
}

// Weighted bob on a swaying string at the panel edge: "DEPTH 3".
export function dropPlumbLine(ctx, G, t) {
  const x = 892, top = 300, bobY = depthY(G.depth);
  const sway = Math.sin(t * 1.7) * 7;
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, top);
  ctx.quadraticCurveTo(x + sway, (top + bobY) / 2, x + sway, bobY); ctx.stroke();
  ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + sway, bobY + 14, 17, 0, 7); ctx.fill(); ctx.stroke();
  font(ctx, 22); ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText(String(G.depth), x + sway, bobY + 22);
  ctx.textAlign = 'left';
  pill(ctx, PANEL.x + PANEL.w - 14, PANEL.y + 12, `DEPTH ${G.depth}`, CREAM, INK, 24, 'right');
}

function drawExplorerLift(ctx, G, t) {
  const x = DOME.cx, y = depthY(G.depth);
  ctx.save();
  ctx.strokeStyle = 'rgba(43,33,64,.55)'; ctx.lineWidth = 3; ctx.setLineDash([3, 10]);
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, DOME.surfaceY - 16); ctx.lineTo(x, 640); ctx.stroke();
  ctx.restore();
  // lift platform + paper explorer with a lantern
  ctx.fillStyle = '#8a5a3b'; rr(ctx, x - 34, y + 22, 68, 10, 4); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - 8, 15, 0, 7); ctx.fill(); ctx.stroke(); // helmet
  ctx.fillStyle = '#2a9d8f'; ctx.beginPath(); ctx.arc(x, y - 8, 9, 0, 7); ctx.fill();
  ctx.fillStyle = CORAL;
  rr(ctx, x - 13, y + 6, 26, 18, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd97a'; // solid lantern halo, PNG-light
  ctx.beginPath(); ctx.arc(x + 26, y + 8, 20, 0, 7); ctx.fill();
  ctx.fillStyle = GOLD; rr(ctx, x + 20, y, 12, 16, 3); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
}

export function drawPlanetCrossSection(ctx, G, t) {
  const planet = G.planets[G.current];
  // die-cut window: cream page, cut edge, indigo depths behind the planet
  ctx.save();
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.clip();
  ctx.fillStyle = '#38245e'; ctx.fillRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
  // dome clip for the strata
  ctx.beginPath();
  ctx.ellipse(DOME.cx, DOME.baseY, DOME.rx, DOME.ry, 0, Math.PI, 0);
  ctx.lineTo(DOME.cx + DOME.rx, DOME.baseY + 52);
  ctx.lineTo(DOME.cx - DOME.rx, DOME.baseY + 52);
  ctx.closePath(); ctx.clip();
  planet.strata.forEach((s, i) => {
    ctx.fillStyle = s.color;
    ctx.fillRect(DOME.cx - DOME.rx, STRATUM_TOPS[i], DOME.rx * 2, STRATUM_H[i] + 2);
    drawBiomeLayer(ctx, s.biome, DOME.cx - DOME.rx + 30, STRATUM_TOPS[i],
      DOME.rx * 2 - 60, STRATUM_H[i], t, i * 13 + G.current, 0.45);
    ctx.fillStyle = 'rgba(43,33,64,.35)';
    ctx.fillRect(DOME.cx - DOME.rx, STRATUM_TOPS[i] + STRATUM_H[i] - 3, DOME.rx * 2, 3);
  });
  ctx.fillStyle = shade(STRATA_COLORS[3], -30);
  ctx.fillRect(DOME.cx - DOME.rx, 644, DOME.rx * 2, 60);
  ctx.restore();
  // surface crust + paper hills
  ctx.fillStyle = '#7fc97f';
  ctx.beginPath();
  ctx.ellipse(DOME.cx, DOME.surfaceY + 4, DOME.rx, 26, 0, Math.PI, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(43,33,64,.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#5da85d';
  for (const [hx, hs] of [[150, 30], [700, 38], [800, 24]]) {
    ctx.beginPath(); ctx.arc(hx, DOME.surfaceY - 2, hs, Math.PI, 0); ctx.fill();
  }
  // flaps
  planet.strata.forEach((s, i) => {
    drawFlap(ctx, G, planet, i, 'left', t);
    drawFlap(ctx, G, planet, i, 'right', t);
  });
  // golden core heart with heartbeat ring (flat gold, cream centre)
  const pulse = 1 + Math.sin(t * 3.4) * 0.07;
  ctx.save(); ctx.translate(DOME.cx, 648); ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(255,217,122,.4)';
  ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.fill();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(0, 0, 28, 0, 7); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(DOME.cx, 648, 66 + Math.sin(t * 3.4) * 4, 0, 7); ctx.stroke();
  // Heartbeat pill centred on the core's lower half: clear of both stratum-4
  // risk tags (which end at y 640, x <= 373 and x >= 575), so both tags read
  // in full and the ring still shows above the pill.
  pill(ctx, DOME.cx, 652, `HEARTBEAT ${Math.max(0, G.heartbeat)}`,
    G.heartbeat <= 1 ? '#b83a5e' : GOLD, G.heartbeat <= 1 ? CREAM : INK, 27, 'center');
  // ship docked on the surface, ribbon tail to the bank point; v2 ship is
  // ~1.35x the v1 silhouette so it survives the 250px cover gate
  drawPaperStarship(ctx, 292, 272, 1.24, -0.05, t);
  markBankPoint(ctx, 176, 336, t);
  G.hotspots.push({ x: 176, y: 162, w: 210, h: 190, act: 'ship' });
  pill(ctx, PANEL.x + 178, PANEL.y + 10,
    `PINS ${pinnedCount(G)}/${G.pinsMax ?? 3}`, GOLD, INK, 22);
  drawExplorerLift(ctx, G, t);
  dropPlumbLine(ctx, G, t);
  if (G.unbanked > 0)
    pill(ctx, PANEL.x + 14, PANEL.y + 10, `+${G.unbanked} AT RISK`, '#b83a5e', CREAM, 24);
  if (G.mote && G.mode === 'planet') {
    const r = flapRect(G.mote.stratum, G.mote.side);
    const f = planet.strata[G.mote.stratum][G.mote.side];
    if (f.state === 'closed' || f.state === 'peeked')
      drawMote(ctx, r.x + (G.mote.side === 'left' ? 24 : r.w - 24), r.y + 2, t);
  }
  // One short biome chip per stratum down the left edge (CITY / RAIN / SEA /
  // CAVE): each fits inside its own stratum band, so labels never collide
  // the way the full vertical nouns did.
  const CHIP = { city: 'CITY', rain: 'RAIN', whale: 'SEA', crystal: 'CAVE' };
  planet.strata.forEach((s, i) => {
    const cy = STRATUM_TOPS[i] + STRATUM_H[i] / 2;
    const chipH = Math.min(STRATUM_H[i] + 6, 74);
    rr(ctx, 28, cy - chipH / 2, 34, chipH, 9);
    ctx.fillStyle = CREAM; ctx.fill();
    ctx.strokeStyle = 'rgba(43,33,64,.55)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.save();
    ctx.translate(45, cy); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center';
    font(ctx, 21); ctx.fillStyle = INK;
    ctx.fillText(CHIP[s.biome], 0, 7);
    ctx.restore();
  });
  ctx.textAlign = 'left';
}
export { drawFlapContents };
