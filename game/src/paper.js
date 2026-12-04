// Paper, ink and layout: warm indigo space, cream pages, gold foil. Space is the
// subject, paper is the art style, so every frame keeps the indigo band on top.
export const W = 1280, H = 800, BAND_H = 240;
export const PANEL = { x: 24, y: 256, w: 900, h: 440 };
// Log column leaves a 52px gutter at the right page edge for the thumb tabs
// (x 1204..1256, inside the canvas, aligned with the resource bar).
export const LOGP = { x: 940, y: 256, w: 252, h: 440 };
export const BAR = { x: 24, y: 712, w: 1232, h: 64 };
export const INK = '#2b2140';
export const CREAM = '#f7ead2';
export const GOLD = '#e9b949';
export const CORAL = '#f27059';
export const STRATA_COLORS = ['#f27059', '#f2b33d', '#2a9d8f', '#b83a5e'];

export function font(ctx, size, weight = 800) {
  ctx.font = `${weight} ${size}px "Arial Black", "Segoe UI", Arial, sans-serif`;
}
export function fontBody(ctx, size, weight = 700) {
  ctx.font = `${weight} ${size}px Arial, Helvetica, sans-serif`;
}
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function paperPanel(ctx, x, y, w, h, fill = CREAM) {
  ctx.save();
  ctx.shadowColor = 'rgba(20,12,40,.45)';
  ctx.shadowOffsetY = 8; ctx.shadowBlur = 0;
  rr(ctx, x, y, w, h, 18); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 18); ctx.strokeStyle = 'rgba(43,33,64,.35)';
  ctx.lineWidth = 3; ctx.stroke();
}
export function pill(ctx, x, y, text, fill, fg = INK, size = 24, align = 'left') {
  font(ctx, size);
  const w = ctx.measureText(text).width + 30;
  const px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  rr(ctx, px, y, w, size + 18, (size + 18) / 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(43,33,64,.4)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, px + w / 2, y + (size + 18) / 2 + 1);
  ctx.textAlign = 'left';
  return w;
}
export function dashedLine(ctx, x1, y1, x2, y2, color, width = 3) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.setLineDash([2, 11]); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.restore();
}
export function paperStar(ctx, x, y, r, color = '#f7ead2') {
  ctx.save(); ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = i % 2 ? r * 0.38 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
export function wrapText(ctx, text, maxW) {
  const words = text.split(' '); const lines = []; let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}
// The warm-indigo space band with cream paper stars; always on screen.
// Flat stepped bands + solid stars (no gradients / per-star alpha): the same
// paper look, but the PNG stays light enough for the 256 KiB shot budget.
export function drawSpaceBand(ctx, seed, t) {
  ctx.fillStyle = '#241a4d'; ctx.fillRect(0, 0, W, 96);
  ctx.fillStyle = '#32205e'; ctx.fillRect(0, 96, W, 82);
  ctx.fillStyle = '#402668'; ctx.fillRect(0, 178, W, H - 178);
  let a = (seed ^ 0x51ab) >>> 0;
  const rnd = () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
  for (let i = 0; i < 40; i++) {
    const x = rnd() * W, y = rnd() * (BAND_H + 24);
    if (i % 6 === 0) paperStar(ctx, x, y, 8, i % 12 === 0 ? GOLD : CREAM);
    else {
      ctx.fillStyle = i % 3 === 0 ? '#cbb8e8' : CREAM;
      ctx.beginPath(); ctx.arc(x, y, i % 4 === 0 ? 3 : 2, 0, 7); ctx.fill();
    }
  }
  // torn paper edge where space meets the atlas page
  ctx.fillStyle = '#efe0c4'; ctx.beginPath(); ctx.moveTo(0, BAND_H + 16);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, BAND_H + 8 + ((x * 37) % 13));
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
}
