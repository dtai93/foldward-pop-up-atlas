// The planet heart beats while you are below. At zero the open strata collapse
// and everything unbanked is lost: bank or push is the whole gamble.
export function scarFlapCrease(flap) {
  flap.crease = (flap.crease || 0) + 1;
  flap.tear = Math.min(85, flap.tear + 5); // creased paper tears faster (v2)
  return flap.crease;
}
export function resetSealedFlaps(planet) {
  for (const s of planet.strata)
    for (const side of ['left', 'right'])
      if (s[side].state === 'sealed' && !s[side].pinned) {
        s[side].state = 'closed';
        scarFlapCrease(s[side]);
      }
}
export function collapseOpenLayers(G) {
  const lost = G.unbanked;
  G.unbanked = 0;
  G.depth = 0;
  G.heat = Math.min(120, G.heat + 8);
  resetSealedFlaps(G.planets[G.current]);
  G.heartbeat = G.heartbeatMax;
  return lost;
}
// One beat per flap opened. Returns {collapsed, lost}.
export function tickCoreHeartbeat(G) {
  G.heartbeat -= 1;
  if (G.heartbeat > 0) return { collapsed: false, lost: 0 };
  return { collapsed: true, lost: collapseOpenLayers(G) };
}
export function applyHeatDamage(G, amount) {
  G.heat = Math.max(0, Math.min(120, G.heat + amount));
  let hullLost = 0;
  if (G.heat >= 85) { hullLost = 3; G.hull = Math.max(0, G.hull - hullLost); }
  return hullLost;
}
export function applyTear(G, flap) {
  const damage = 6 + flap.depth * 2;
  G.hull = Math.max(0, G.hull - damage);
  applyHeatDamage(G, 6);
  return damage;
}
