// FOLDWARD — a pop-up atlas of strange planets. Fly a paper starship between
// pop-up planets, open each world layer by layer, name what you find, bank
// your samples before the heart beats out, and tow a newborn sun home.
//
// ?seed=N fixes the atlas (default 4471). ?shot=cover|atlas|listen|core
// stages that reachable frame, frozen, for screenshots.
import { W, H, drawSpaceBand } from './paper.js';
import { createRng, hashSeed } from './seed.js';
import { generateStarAtlas, chartRoute, foldAtlasPage, cutAtlasWindows, drawRouteBand, drawThumbTabs } from './atlas.js';
import { drawPlanetCrossSection, peekBehindFlap, openStratumFlap, stratumOpened, pinFlapOpen, flipFlapReverse } from './planet.js';
import { holdPageToLight, revealSilhouettes } from './light.js';
import { discoverSpecimen, playFirstSightingPop } from './discovery.js';
import { tickCoreHeartbeat, applyHeatDamage, applyTear } from './hazards.js';
import { flyToPlanet, landOnSurface, returnToShip, bankSamples } from './ship.js';
import { reachPlanetHeart, wakeMemory, drawCoreChamber, snapshotVoyage } from './core.js';
import { moteScoutGap } from './mote.js';
import { checkEndings, pickEnding, drawEndScene } from './endings.js';
import { loadMeta, saveRun, recordEnding } from './save.js';
import { addLog, drawTitleBand, drawFieldLog, drawResourceBar, drawToast } from './hud.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const SEED = Number.isInteger(seedParam) ? seedParam : 4471;
const SHOT = params.get('shot');
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

export function createGame(seed, meta = { endings: [], bestCodex: 0 }) {
  const { planets, speciesPool } = generateStarAtlas(seed);
  const G = {
    seed, planets, speciesPool,
    rng: createRng(hashSeed(seed, 999)),
    mode: 'atlas', endKind: null, shot: false,
    current: 0, depth: 0, focusSide: 'left',
    day: 1, fuel: 110, hull: 100, heat: 18,
    banked: 0, unbanked: 0,
    codex: new Set(), plates: [], log: [],
    heartbeat: 6, heartbeatMax: 6,
    listening: false, mote: null, moteText: '',
    pop: null, toast: null, flyAnim: null, glyphs: null, chosenGlyph: -1,
    wokenCount: 0, endingsUnlocked: meta.endings.length,
    stats: { listens: 0, opens: 0, peeks: 0, leaves: 0 }, // tendency: WAKE/LISTEN/LEAVE
    flipbook: [], fold: null, foldMode: false,
    pinsLeft: 3, pinsMax: 3,
    time: 0, coreT0: 0, hotspots: [], hint: '',
  };
  planets[0].visited = true;
  addLog(G, 'Atlas opened. Pick a route.');
  moteScoutGap(G);
  return G;
}
let G = createGame(SEED, loadMeta());

function narrate(text, toastToo = true) {
  addLog(G, text);
  if (toastToo) G.toast = { text, t0: G.time };
  if (status) status.textContent = text;
}
function toast(text) {
  G.toast = { text, t0: G.time };
  if (status) status.textContent = text;
}
function endCheck() {
  const end = checkEndings(G);
  if (!end) return false;
  G.endKind = end;
  G.mode = 'end';
  const meta = recordEnding(G, pickEnding(G));
  G.endingsUnlocked = meta.endings.length;
  narrate(end === 'win' ? 'Three hearts woken. Tow the sun home!'
    : end === 'hull' ? 'The paper hull tore.' : 'Stranded: no fuel for a route.', false);
  return true;
}
function contentsText(flap) {
  return {
    specimen: 'A specimen sleeps behind the paper.',
    relic: 'Something rare and glowing!',
    cache: 'A cache of bright samples.',
    echo: 'Only an echo, worth 1 sample.',
    vent: 'A heat vent. Opening it will hurt.',
  }[flap.kind];
}
function moveDepth(dir) {
  if (G.mode !== 'planet') return;
  const planet = G.planets[G.current];
  if (dir > 0) {
    if (G.depth === 4) {
      if (!stratumOpened(planet, 3)) { toast('Open a layer 4 flap to reach the heart.'); return; }
      reachPlanetHeart(G);
      G.coreT0 = G.time;
      narrate(`${planet.name}'s heart is open. Choose a memory.`);
      return;
    }
    if (G.depth >= 1 && !stratumOpened(planet, G.depth - 1)) {
      toast(`Open a layer ${G.depth} flap first — it is the way down.`);
      return;
    }
    G.depth += 1;
    toast(`Layer ${G.depth}: ${planet.strata[G.depth - 1].biome === 'rain' ? 'upside-down rain'
      : planet.strata[G.depth - 1].biome === 'whale' ? 'fossil whale sea'
      : planet.strata[G.depth - 1].biome === 'crystal' ? 'listening crystal cave'
      : 'sleeping paper city'}. Heartbeat ${G.heartbeat}.`);
  } else if (G.depth === 1) {
    const banked = returnToShip(G);
    narrate(banked > 0 ? `Banked ${banked} samples at the ship. Safe.`
      : 'Back at the ship. Nothing to bank.');
    moteScoutGap(G);
    endCheck();
  } else if (G.depth > 1) {
    G.depth -= 1;
    toast(`Layer ${G.depth}. Heartbeat ${G.heartbeat}.`);
  }
}
function goToStratum(stratum) {
  // The lift can reach a layer only through opened layers above it.
  for (let i = 0; i < stratum; i++)
    if (!stratumOpened(G.planets[G.current], i)) return false;
  G.depth = stratum + 1;
  return true;
}
function doPeek(stratum, side) {
  const planet = G.planets[G.current];
  const flap = planet.strata[stratum][side];
  if (flap.state === 'sealed') { toast('Sealed for this descent. Bank and return to reset it.'); return; }
  if (flap.state === 'opened') {
    if (flipFlapReverse(G, stratum, side))
      narrate('REVERSE SIDE: a star map on the back of the paper. +2 at risk.');
    else toast(flap.reverseSeen ? 'Reverse side already read.' : 'Already opened and pressed.');
    return;
  }
  if (G.depth !== stratum + 1) {
    if (goToStratum(stratum)) { G.focusSide = side; toast(`Lift to layer ${stratum + 1}. Click the flap to peek.`); }
    else toast('Open a flap above to make a way down.');
    return;
  }
  G.focusSide = side;
  if (flap.state === 'peeked') { doOpen(stratum, side); return; }
  peekBehindFlap(planet, stratum, side);
  G.stats.peeks += 1;
  applyHeatDamage(G, 1);
  toast(`Peek (+1 heat): ${contentsText(flap)} Click again to open.`);
  endCheck();
}
function doOpen(stratum, side) {
  const planet = G.planets[G.current];
  const flap = planet.strata[stratum][side];
  if (flap.state === 'sealed') { toast('Sealed for this descent.'); return; }
  if (flap.state === 'opened') { toast('Already opened.'); return; }
  if (G.depth !== stratum + 1) {
    if (goToStratum(stratum)) { G.focusSide = side; toast(`Lift to layer ${stratum + 1}.`); }
    else toast('Open a flap above to make a way down.');
    return;
  }
  G.focusSide = side;
  openStratumFlap(planet, stratum, side);
  G.stats.opens += 1;
  applyHeatDamage(G, 3 + flap.depth);
  let torn = false;
  if (G.rng.chance(flap.tear / 100)) {
    const dmg = applyTear(G, flap);
    torn = true;
    narrate(`The flap tore! Hull -${dmg}.`, false);
  }
  if (flap.kind === 'specimen' || flap.kind === 'relic') {
    const { plate, isNew, firstSighting } = discoverSpecimen(G, planet, flap);
    G.unbanked += flap.value;
    narrate(`PLATE ${String(plate.num).padStart(2, '0')} - ${plate.name} (+${flap.value} at risk)`);
    if (firstSighting) G.pop = { name: plate.name, t0: G.time };
    else if (!isNew) toast(`${plate.name} — already in the codex.`);
    saveRun(G);
  } else if (flap.kind === 'vent') {
    applyHeatDamage(G, 14);
    G.hull = Math.max(0, G.hull - 4);
    narrate('A heat vent bursts through the flap! Hull -4, heat surges.');
  } else {
    G.unbanked += flap.value;
    narrate(flap.kind === 'cache'
      ? `Sample cache: +${flap.value} at risk. Bank or push?`
      : `An echo, pressed flat: +1 at risk.`);
  }
  if (torn) toast(`Torn flap! +${G.unbanked} at risk, heartbeat ${G.heartbeat - 1}.`);
  const beat = tickCoreHeartbeat(G);
  if (beat.collapsed) {
    narrate(beat.lost > 0
      ? `The heart beat out — layers collapsed, ${beat.lost} samples lost!`
      : 'The heart beat out — layers collapsed. Nothing was at risk.');
    moteScoutGap(G);
  } else {
    moteScoutGap(G);
    if (G.heartbeat === 1) toast('Heartbeat 1! Bank now or lose it all.');
  }
  endCheck();
}
function doPin(stratum, side) {
  const flap = G.planets[G.current].strata[stratum][side];
  if (flap.pinned) { toast('That flap is already pinned open.'); return; }
  if (pinFlapOpen(G, stratum, side))
    narrate(`Bookmark pin set: layer ${stratum + 1} ${side} flap cannot be sealed. Pins left ${G.pinsLeft}.`);
  else toast(G.pinsLeft <= 0 ? 'No bookmark pins left.' : 'Only a closed flap can be pinned.');
}
function clickPlanet(index) {
  if (G.mode === 'planet') { // thumb tab while below: only the current page is open
    if (index !== G.current) toast('Bank at the ship (B) before charting a route.');
    return;
  }
  if (G.mode !== 'atlas') return;
  const planet = G.planets[index];
  if (index === G.current) {
    landOnSurface(G);
    G.mode = 'planet';
    moteScoutGap(G);
    narrate(planet.woken ? `${planet.name} hums, awake. Open what remains.`
      : `Landed on ${planet.name}. Descend with ↓ or click a flap.`);
    return;
  }
  const byFold = G.foldMode;
  if (byFold) foldAtlasPage(G, index);
  const route = chartRoute(G, index, byFold);
  if (!route.affordable) {
    toast(`Not enough fuel: ${planet.name} needs ${route.cost}, you have ${G.fuel}.`);
    endCheck();
    return;
  }
  if (G.unbanked > 0) { bankSamples(G); }
  flyToPlanet(G, index, route.cost);
  G.mode = 'flying';
  G.foldMode = false;
  narrate(byFold
    ? `FOLD-TO-JUMP: the page creases, ${planet.name} touches home (-${route.cost} fuel by fold).`
    : `Flying to ${planet.name} (-${route.cost} fuel).`, false);
}
function bankAndAtlas() {
  if (G.mode === 'core') {
    G.mode = 'planet'; G.depth = 4; G.stats.leaves += 1;
    toast('You leave the heart sleeping, for now.');
    return;
  }
  if (G.mode !== 'planet') return;
  const banked = returnToShip(G);
  snapshotVoyage(G, 'bank');
  G.mode = 'atlas';
  narrate(banked > 0 ? `Banked ${banked} samples. Chart the next route.`
    : 'Back at the atlas. Chart the next route.');
  moteScoutGap(G);
  endCheck();
}
function chooseGlyph(index) {
  if (G.mode !== 'core') return;
  const glyph = wakeMemory(G, index);
  if (!glyph) { G.mode = 'atlas'; return; }
  const banked = bankSamples(G);
  snapshotVoyage(G, 'wake');
  G.depth = 0;
  G.heartbeat = G.heartbeatMax;
  narrate(`${G.planets[G.current].name} wakes remembering ${glyph.name.toLowerCase()}. ${G.wokenCount} of 3 woken.`);
  if (banked > 0) toast(`Heart-light banks your ${banked} samples.`);
  if (!endCheck()) { G.mode = 'atlas'; moteScoutGap(G); }
}
function restart() {
  const meta = loadMeta();
  G = createGame(SEED, meta);
  narrate('A fresh atlas, folded from the same seed.', false);
}
function handleHotspot(h, shiftKey) {
  if (h.act === 'flap') { if (shiftKey) doOpen(h.stratum, h.side); else doPeek(h.stratum, h.side); }
  else if (h.act === 'planet') clickPlanet(h.index);
  else if (h.act === 'ship') bankAndAtlas();
  else if (h.act === 'glyph') chooseGlyph(h.index);
  else if (h.act === 'restart') restart();
}

function updateHint() {
  G.hint = G.shot && G.mode === 'atlas' ? 'F fold-to-jump · click planet to fly · dawn line tows the sun'
    : G.shot ? 'Peek · open · flip reverse · N pin · L listen · B bank'
    : G.mode === 'atlas' ? (G.foldMode
      ? 'FOLD-TO-JUMP armed: click a planet, pay the crease'
      : 'Click a planet to fly · F fold-to-jump · click yours to descend')
    : G.mode === 'core' ? 'Click a memory glyph, or press 1-3'
    : G.mode === 'end' ? 'Press R to fly again'
    : 'Peek · open · flip reverse · N pin · L listen · B bank';
}
function render(t) {
  G.hotspots = [];
  updateHint();
  drawSpaceBand(ctx, G.seed, t);
  drawTitleBand(ctx, G);
  drawRouteBand(ctx, G, t);
  if (G.mode === 'planet') {
    drawPlanetCrossSection(ctx, G, t);
    revealSilhouettes(ctx, G, t);
  } else if (G.mode === 'core') {
    drawCoreChamber(ctx, G, t);
  } else {
    cutAtlasWindows(ctx, G, t);
  }
  drawFieldLog(ctx, G);
  drawThumbTabs(ctx, G);
  drawResourceBar(ctx, G);
  playFirstSightingPop(ctx, G, t);
  drawToast(ctx, G, t);
  if (G.mode === 'end') drawEndScene(ctx, G, t);
}

let view = { scale: 1, ox: 0, oy: 0 };
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
}
window.addEventListener('resize', resize);
resize();

if (SHOT) {
  stageShot(SHOT, G);
  let painted = 0;
  const paint = () => {
    resize();
    render(1.7);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const dpr = canvas.width / rect.width;
    const x = ((e.clientX - rect.left) * dpr - view.ox) / view.scale;
    const y = ((e.clientY - rect.top) * dpr - view.oy) / view.scale;
    for (let i = G.hotspots.length - 1; i >= 0; i--) {
      const h = G.hotspots[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        handleHotspot(h, e.shiftKey);
        return;
      }
    }
    if (G.mode === 'planet' && x > 24 && x < 924 && y > 256 && y < 696) {
      // click above/below the lift to ride it
      moveDepth(y < 420 && G.depth > 0 ? -1 : 1);
    }
  });
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (e.repeat) return;
    if (k === 'l' && G.mode === 'planet') holdPageToLight(G, true);
    else if (k === 'arrowdown' || k === 's') moveDepth(1);
    else if (k === 'arrowup' || k === 'w') moveDepth(-1);
    else if (k === 'arrowleft' || k === 'a') G.focusSide = 'left';
    else if (k === 'arrowright' || k === 'd') G.focusSide = 'right';
    else if (k === 'p' && G.mode === 'planet' && G.depth >= 1) doPeek(G.depth - 1, G.focusSide);
    else if ((k === 'o' || k === 'enter' || k === ' ') && G.mode === 'planet' && G.depth >= 1)
      doOpen(G.depth - 1, G.focusSide);
    else if (k === 'n' && G.mode === 'planet' && G.depth >= 1)
      doPin(G.depth - 1, G.focusSide);
    else if (k === 'f' && G.mode === 'atlas') {
      G.foldMode = !G.foldMode;
      if (G.foldMode) {
        const to = (G.current + 1) % G.planets.length;
        foldAtlasPage(G, to);
        toast(`Fold-to-jump armed: ${G.planets[to].name} by crease -${G.fold.cost} fuel. Click any planet.`);
      } else { G.fold = null; toast('Page unfolded. Normal routes.'); }
    }
    else if (k === 'b' || k === 'escape') bankAndAtlas();
    else if (['1', '2', '3'].includes(k)) chooseGlyph(Number(k) - 1);
    else if (k === 'r' && G.mode === 'end') restart();
  });
  window.addEventListener('keyup', (e) => {
    if (e.key.toLowerCase() === 'l') holdPageToLight(G, false);
  });
  let last = performance.now();
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    G.time += dt;
    if (G.mode === 'flying' && G.flyAnim && G.time - G.flyAnim.t0 > 0.95) {
      G.flyAnim = null;
      landOnSurface(G);
      G.mode = 'planet';
      moteScoutGap(G);
      narrate(`Landed on ${G.planets[G.current].name}. The layers wait below.`);
      endCheck();
    }
    render(G.time);
  };
  requestAnimationFrame(frame);
  if (status) status.textContent = 'FOLDWARD. Click a planet to fly, click yours to descend.';
}
