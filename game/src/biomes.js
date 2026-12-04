// Four biomes, one signature particle each, drawn as cut paper inside a stratum.
import { INK } from './paper.js';

export const BIOMES = {
  city:    { label: 'sleeping paper city',   noun: 'Paper City' },
  rain:    { label: 'upside-down rain',      noun: 'Rain' },
  whale:   { label: 'fossil whale sea',      noun: 'Whale Sea' },
  crystal: { label: 'listening crystal cave', noun: 'Crystal Cave' },
};

function seeded(seedOff) {
  let a = (seedOff * 2654435761) >>> 0 || 7;
  return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
}

export function drawBiomeLayer(ctx, biome, x, y, w, h, t, seedOff = 1, alpha = 1) {
  const rnd = seeded(seedOff + biome.length * 31);
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (biome === 'rain') { // rain that falls up
    ctx.strokeStyle = '#dff3ff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const px = x + rnd() * w, py = y + ((rnd() * h + t * 55) % h);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 5, py - 17); ctx.stroke();
      ctx.fillStyle = '#dff3ff'; ctx.beginPath(); ctx.arc(px - 6, py - 21, 3.4, 0, 7); ctx.fill();
    }
  } else if (biome === 'whale') { // fossil whale sea: rib arcs + bubbles
    ctx.strokeStyle = 'rgba(247,234,210,.85)'; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x + w * (0.22 + i * 0.14), y + h * 0.86, h * 0.52, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(220,245,255,.8)';
    for (let i = 0; i < 12; i++) {
      const px = x + rnd() * w, py = y + h - ((rnd() * h + t * 22) % h);
      ctx.beginPath(); ctx.arc(px, py, 2.5 + rnd() * 3.5, 0, 7); ctx.fill();
    }
  } else if (biome === 'crystal') { // listening crystals with sound arcs
    for (let i = 0; i < 7; i++) {
      const px = x + 24 + rnd() * (w - 48), ph = h * (0.35 + rnd() * 0.5), pw = 11 + rnd() * 9;
      ctx.fillStyle = i % 2 ? '#bde8ff' : '#8fd8e8';
      ctx.beginPath();
      ctx.moveTo(px - pw, y + h); ctx.lineTo(px, y + h - ph); ctx.lineTo(px + pw, y + h);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.5;
      const pulse = 8 + ((t * 26 + i * 13) % 20);
      ctx.beginPath(); ctx.arc(px, y + h - ph, pulse, -2.4, -0.7); ctx.stroke();
    }
  } else { // sleeping paper city: rooftops, lit windows, zzz
    for (let i = 0; i < 7; i++) {
      const bw = w / 7, bx = x + i * bw + 4, bh = h * (0.42 + rnd() * 0.42);
      ctx.fillStyle = 'rgba(43,33,64,.55)';
      ctx.fillRect(bx, y + h - bh, bw - 9, bh);
      ctx.beginPath();
      ctx.moveTo(bx - 3, y + h - bh); ctx.lineTo(bx + (bw - 9) / 2, y + h - bh - 15);
      ctx.lineTo(bx + bw - 6, y + h - bh); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd97a';
      for (let k = 0; k < 3; k++) if (rnd() > 0.35)
        ctx.fillRect(bx + 7 + rnd() * (bw - 24), y + h - bh + 9 + rnd() * (bh - 22), 6, 8);
    }
  }
  ctx.restore();
}

// A specimen icon per biome, also used as the light-table silhouette shape.
export function drawSpecimenIcon(ctx, biome, x, y, s, color, glow = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glow) { // flat halo disc instead of a blurred shadow: PNG-light
    ctx.fillStyle = 'rgba(255,233,168,.35)';
    ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.fill();
  }
  ctx.fillStyle = color; ctx.strokeStyle = color;
  if (biome === 'whale') {
    ctx.beginPath(); // whale body + tail fluke
    ctx.moveTo(-52, 6); ctx.quadraticCurveTo(-30, -26, 22, -20);
    ctx.quadraticCurveTo(52, -14, 54, 4); ctx.quadraticCurveTo(30, 24, -18, 20);
    ctx.quadraticCurveTo(-44, 16, -52, 6); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-50, 2); ctx.lineTo(-74, -20); ctx.lineTo(-68, 4); ctx.lineTo(-76, 22);
    ctx.closePath(); ctx.fill();
    // Fossil ribs + eye in cream when the whale is an ink silhouette, so
    // the shape reads as a whale instead of a solid black blob.
    ctx.strokeStyle = color === INK ? 'rgba(247,234,210,.8)' : color;
    ctx.lineWidth = 4; // fossil ribs
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(-6 + i * 15, 14, 17, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(38, -4, 4.5, 0, 7);
    ctx.fillStyle = color === INK ? '#f7ead2' : INK; ctx.fill();
  } else if (biome === 'rain') {
    ctx.beginPath(); // umbrella moth under upward rain
    ctx.arc(0, 2, 42, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 34);
    ctx.quadraticCurveTo(0, 46, 14, 42); ctx.stroke();
    ctx.lineWidth = 4;
    for (const dx of [-30, -12, 14, 32]) {
      ctx.beginPath(); ctx.moveTo(dx, -34); ctx.lineTo(dx - 4, -52); ctx.stroke();
    }
  } else if (biome === 'crystal') {
    for (const [dx, ph, pw] of [[-26, 44, 15], [2, 66, 19], [30, 38, 13]]) {
      ctx.beginPath();
      ctx.moveTo(dx - pw, 34); ctx.lineTo(dx, 34 - ph); ctx.lineTo(dx + pw, 34);
      ctx.closePath(); ctx.fill();
    }
    ctx.lineWidth = 4;
    for (const r of [20, 32]) { ctx.beginPath(); ctx.arc(2, -30, r, -2.5, -0.6); ctx.stroke(); }
  } else {
    ctx.fillRect(-40, -6, 34, 42); ctx.fillRect(2, -24, 38, 60); // paper houses
    ctx.beginPath(); ctx.moveTo(-45, -6); ctx.lineTo(-23, -28); ctx.lineTo(-1, -6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-3, -24); ctx.lineTo(21, -48); ctx.lineTo(45, -24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(-30, 8, 9, 11); ctx.fillRect(14, -8, 9, 11); ctx.fillRect(14, 14, 9, 11);
  }
  ctx.restore();
}
