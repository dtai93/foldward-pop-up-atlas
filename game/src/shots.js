// Staged screenshot states behind ?shot=cover|atlas|listen|core&seed=4471.
// Each is a frame reachable in real play, frozen at a good animation moment:
// mid-descent on Vesper, day 4, with the heart beating down.
function stageVesper(G) {
  const vesper = G.planets[1];
  G.current = 1;
  G.day = 4;
  G.fuel = 62; G.hull = 78; G.heat = 41;
  G.banked = 3; G.unbanked = 5;
  G.endingsUnlocked = 1;
  G.wokenCount = 1;
  G.planets[0].woken = true;
  G.planets[0].visited = true;
  G.planets[0].depthDone = 4;
  vesper.visited = true;
  vesper.depthDone = 2;
  const whale = G.speciesPool.find((s) => s.id === 'whale-0');
  const set = (i, side, state, kind, value, tear, species = null, rare = false) => {
    Object.assign(vesper.strata[i][side],
      { state, kind, value, tear, species, rare, biome: vesper.strata[i].biome });
  };
  set(0, 'left', 'opened', 'cache', 2, 20);
  set(0, 'right', 'sealed', 'specimen', 2, 25);
  set(1, 'left', 'sealed', 'echo', 1, 30);
  set(1, 'right', 'opened', 'specimen', 3, 30);
  set(2, 'left', 'opened', 'relic', 5, 40, whale, true);
  set(2, 'right', 'sealed', 'cache', 6, 40);
  set(3, 'left', 'closed', 'specimen', 5, 40);
  set(3, 'right', 'closed', 'cache', 8, 35);
  // v2 systems visible on the cover frame, all reachable in real play:
  // a pinned flap that refused the seal, crease scars from an earlier
  // descent, and the whale flap flipped to its reverse-side star map.
  Object.assign(vesper.strata[1].left, { state: 'closed', pinned: true, crease: 2 });
  Object.assign(vesper.strata[2].left, { reverse: 'echo', reverseSeen: true, crease: 1 });
  G.pinsLeft = 2;
  vesper.strata.forEach((st, i) => { if (i !== 2) { st.left.reverse = null; st.right.reverse = null; } });
  G.pinsMax = 3;
  G.fold = null;
  G.foldMode = false;
  G.flipbook = [
    { day: 1, planet: 'ORISON', label: 'bank', codex: 2 },
    { day: 2, planet: 'ORISON', label: 'wake', codex: 4 },
    { day: 3, planet: 'VESPER', label: 'bank', codex: 6 },
    { day: 4, planet: 'VESPER', label: 'wake', codex: 7 },
  ];
  G.codex = new Set(['crystal-1', 'rain-0', 'whale-0', 'city-1', 'whale-3', 'rain-4', 'crystal-4']);
  G.plates = [
    { num: 5, name: 'Orison Echo Bell', biome: 'crystal', day: 2, rare: false },
    { num: 6, name: 'Vesper Umbrella Moth', biome: 'rain', day: 3, rare: false },
    { num: 7, name: 'Vesper Lantern-Whale', biome: 'whale', day: 4, rare: true },
  ];
  G.log = [
    { day: 3, text: 'Folded to VESPER' },
    { day: 3, text: 'Pin held layer 2' },
    { day: 4, text: 'PLATE 07 - Vesper Lantern-Whale' },
    { day: 4, text: 'Reverse read. 3 beats.' },
  ];
  G.depth = 3;
  G.heartbeat = 3;
  G.focusSide = 'left';
  G.mote = { stratum: 3, side: 'left' };
  G.moteText = 'MOTE: something behind the left flap, layer 4.';
  G.mode = 'planet';
  G.listening = false;
  G.pop = null;
  G.toast = null;
}
export function stageShot(name, G) {
  G.shot = true;
  stageVesper(G);
  if (name === 'atlas') {
    G.mode = 'atlas';
    G.depth = 0;
    G.unbanked = 0;
    G.heat = 33;
    G.foldMode = true;
    G.fold = { from: 1, to: 2, crease: 1, cost: 9, routeCost: 18 };
    G.log = [
      { day: 3, text: 'Folded to VESPER' },
      { day: 4, text: 'PLATE 07 - Vesper Lantern-Whale' },
      { day: 4, text: 'Dawn line lit' },
      { day: 4, text: 'Fold TALLOW -9' },
    ];
  } else if (name === 'listen') {
    const vesper = G.planets[1];
    vesper.strata[2].left.state = 'closed';
    vesper.strata[2].left.reverseSeen = false;
    Object.assign(vesper.strata[2].left, { pinned: true, crease: 2 });
    vesper.strata[2].right.state = 'closed';
    vesper.strata[2].right.kind = 'cache';
    vesper.strata[1].left.pinned = false;
    Object.assign(vesper.strata[1].right, { reverse: 'echo', reverseSeen: true });
    G.listening = true;
    G.heartbeat = 1;
    G.log = [
      { day: 4, text: 'Page to the light' },
      { day: 4, text: 'Pin holds whale layer' },
      { day: 4, text: 'Crease x2 tears faster' },
      { day: 4, text: 'Heart is waking. 1 beat left.' },
    ];
    G.mote = { stratum: 2, side: 'left' };
    G.moteText = 'MOTE: something behind the left flap, layer 3.';
  } else if (name === 'core') {
    G.mode = 'core';
    G.depth = 4;
    G.heartbeat = 2;
    G.glyphs = null;
    G.chosenGlyph = -1;
    G.pop = { name: 'Vesper Lantern-Whale', t0: 0 };
    G.log = [
      { day: 2, text: 'ORISON woke, dawn lit' },
      { day: 3, text: 'Folded to VESPER' },
      { day: 4, text: 'PLATE 07 - Vesper Lantern-Whale' },
      { day: 4, text: 'Flipbook: choose memory' },
    ];
  }
  return G;
}
