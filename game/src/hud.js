// Title over the space band, the field log column, and the one-row resource
// bar. Numbers are always on screen: FUEL, HULL, HEAT, SAMPLES, CODEX.
import { INK, CREAM, GOLD, LOGP, BAR, font, fontBody, rr, pill, paperPanel, wrapText } from './paper.js';
import { pressSpecimenPlate } from './discovery.js';

export function addLog(G, text) {
  G.log.push({ day: G.day, text });
  if (G.log.length > 14) G.log.shift();
}
export function drawTitleBand(ctx, G) {
  font(ctx, 66); ctx.fillStyle = CREAM;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowOffsetY = 5;
  ctx.fillText('FOLDWARD', 32, 84);
  ctx.restore();
  font(ctx, 25); ctx.fillStyle = GOLD;
  ctx.fillText('A POP-UP ATLAS OF STRANGE PLANETS', 34, 126);
  font(ctx, 23, 700); ctx.fillStyle = 'rgba(247,234,210,.92)';
  ctx.fillText(`ATLAS SEED ${G.seed} · ENDINGS ${G.endingsUnlocked}/3 · DAY ${G.day}`, 34, 164);
  // No extra verb line here: the docked ship's nose rises into this strip.
  fontBody(ctx, 21, 700); ctx.fillStyle = 'rgba(247,234,210,.85)';
  ctx.textAlign = 'center';
  ctx.fillText(G.hint || '', 930, 240);
  ctx.textAlign = 'left';
}
export function drawFieldLog(ctx, G) {
  paperPanel(ctx, LOGP.x, LOGP.y, LOGP.w, LOGP.h, CREAM);
  // CODEX lives only in the resource bar below; in this narrow column it
  // would sit on top of the FIELD LOG title.
  font(ctx, 28); ctx.fillStyle = INK;
  ctx.fillText('FIELD LOG', LOGP.x + 20, LOGP.y + 40);
  ctx.fillStyle = GOLD; ctx.fillRect(LOGP.x + 20, LOGP.y + 52, LOGP.w - 40, 5);
  // Wrap first, then drop the oldest entry if the column would run into the
  // pasted plates (the staged shots fit all four entries in <= 10 lines).
  // The highlighted (last) entry is measured at the size/weight it is drawn
  // at, on a narrower wrap: measuring it at 700 then drawing at 800 let the
  // line run past the highlight box and touch the panel's right border.
  let entries = G.log.slice(-4).map((entry, idx, arr) => {
    const hot = idx === arr.length - 1;
    fontBody(ctx, hot ? 20 : 22, hot ? 800 : 700);
    return {
      entry,
      wrapped: wrapText(ctx, `DAY ${entry.day}  ${entry.text}`,
        hot ? LOGP.w - 52 : LOGP.w - 40),
    };
  });
  while (entries.length > 1 &&
         entries.reduce((n, e) => n + e.wrapped.length, 0) > 10) entries.shift();
  let y = LOGP.y + 82;
  entries.forEach(({ entry, wrapped }, idx) => {
    const hot = idx === entries.length - 1;
    fontBody(ctx, hot ? 20 : 22, hot ? 800 : 700);
    if (hot) {
      rr(ctx, LOGP.x + 10, y - 22, LOGP.w - 20, wrapped.length * 24 + 10, 10);
      ctx.fillStyle = 'rgba(233,185,73,.4)'; ctx.fill();
    }
    ctx.fillStyle = hot ? INK : '#4a3a63';
    wrapped.forEach((line) => { ctx.fillText(line, LOGP.x + 20, y); y += 24; });
    y += 7;
  });
  // the last three pressed plates, pasted in
  const plates = G.plates.slice(-3);
  const py = LOGP.y + LOGP.h - 84;
  plates.forEach((plate, i) => {
    pressSpecimenPlate(ctx, plate, LOGP.x + 12 + i * 80, py, 72, 68);
  });
}
// Fuel as the thickness of the atlas page stack, with the number beside it.
export function drawPageStackGauge(ctx, x, y, fuel) {
  const pages = Math.max(1, Math.round(fuel / 9));
  for (let i = 0; i < pages; i++) {
    ctx.fillStyle = i % 2 ? '#efe0c4' : CREAM;
    ctx.strokeStyle = 'rgba(43,33,64,.5)'; ctx.lineWidth = 1.6;
    const px = x + i * 3.4, py = y - i * 2.2;
    rr(ctx, px, py, 44, 34, 4); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = GOLD;
  rr(ctx, x + pages * 3.4 - 4, y - pages * 2.2 - 3, 48, 10, 4); ctx.fill();
}
export function drawResourceBar(ctx, G) {
  paperPanel(ctx, BAR.x, BAR.y, BAR.w, BAR.h, INK);
  drawPageStackGauge(ctx, BAR.x + 22, BAR.y + 20, G.fuel);
  font(ctx, 30); ctx.textBaseline = 'middle';
  const parts = [
    [`FUEL ${G.fuel}`, G.fuel <= 18 ? '#ff9a7a' : CREAM],
    [`HULL ${Math.round(G.hull)}%`, G.hull <= 30 ? '#ff9a7a' : CREAM],
    [`HEAT ${Math.round(G.heat)}`, G.heat >= 85 ? '#ff9a7a' : CREAM],
    [`SAMPLES ${G.banked}+${G.unbanked}`, G.unbanked > 0 ? GOLD : CREAM],
    [`CODEX ${G.codex.size}/24`, CREAM],
  ];
  let x = BAR.x + 108;
  parts.forEach(([text, color], i) => {
    ctx.fillStyle = color;
    ctx.fillText(text, x, BAR.y + BAR.h / 2 + 2);
    x += ctx.measureText(text).width;
    if (i < parts.length - 1) {
      ctx.fillStyle = 'rgba(247,234,210,.45)';
      ctx.fillText('  |  ', x, BAR.y + BAR.h / 2 + 2);
      x += ctx.measureText('  |  ').width;
    }
  });
  ctx.textBaseline = 'alphabetic';
}
export function drawToast(ctx, G, t) {
  if (!G.toast || G.shot) return;
  if (t - G.toast.t0 > 3.2) { G.toast = null; return; }
  pill(ctx, 474, 656, G.toast.text, INK, CREAM, 23, 'center');
}
