// Field-guide plates: every find is pressed, numbered and named by the seeded
// species generator. Rare finds pop the page up under a gold foil ribbon.
import { INK, CREAM, GOLD, font, rr } from './paper.js';
import { drawSpecimenIcon } from './biomes.js';

export const SPECIES_NOUNS = {
  whale: ['Lantern-Whale', 'Fossil Leviathan', 'Ribbon Eel', 'Glass Krill', 'Choir Ray', 'Anchor Turtle'],
  rain: ['Umbrella Moth', 'Upward Trout', 'Cloud Shepherd', 'Reverse Heron', 'Puddle Comet', 'Monsoon Snail'],
  crystal: ['Listening Crystal', 'Echo Bell', 'Tuning Fox', 'Geode Owl', 'Resonance Crab', 'Quiet Prism'],
  city: ['Paper Mayor', 'Window Cat', 'Folded Tram', 'Sleeping Librarian', 'Chimney Bat', 'Origami Guard'],
};
export const CODEX_TOTAL = 24;

export function buildSpeciesPool() {
  const pool = [];
  for (const biome of Object.keys(SPECIES_NOUNS))
    SPECIES_NOUNS[biome].forEach((noun, i) =>
      pool.push({ id: `${biome}-${i}`, biome, noun }));
  return pool;
}
export function nameNewSpecies(rng, planetName, biome) {
  const noun = rng.pick(SPECIES_NOUNS[biome]);
  const pretty = planetName.charAt(0) + planetName.slice(1).toLowerCase();
  return `${pretty} ${noun}`;
}
export function speciesName(planetName, species) {
  const pretty = planetName.charAt(0) + planetName.slice(1).toLowerCase();
  return `${pretty} ${species.noun}`;
}
export function updateCodex(G, speciesId) {
  const isNew = !G.codex.has(speciesId);
  G.codex.add(speciesId);
  return isNew;
}
// Press a find into the field log as a numbered plate; returns the plate.
export function discoverSpecimen(G, planet, flap) {
  const species = flap.species;
  const isNew = updateCodex(G, species.id);
  const plate = {
    num: G.plates.length + 1,
    name: speciesName(planet.name, species),
    biome: species.biome,
    day: G.day,
    rare: !!flap.rare,
  };
  G.plates.push(plate);
  return { plate, isNew, firstSighting: isNew && flap.rare };
}
export function plateLabel(plate) {
  return `PLATE ${String(plate.num).padStart(2, '0')} - ${plate.name} - pressed Day ${plate.day}`;
}
export function pressSpecimenPlate(ctx, plate, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(20,12,40,.35)'; ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 8); ctx.fillStyle = '#fff6e3'; ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 8); ctx.strokeStyle = plate.rare ? GOLD : 'rgba(43,33,64,.4)';
  ctx.lineWidth = plate.rare ? 4 : 2.5; ctx.stroke();
  drawSpecimenIcon(ctx, plate.biome, x + w / 2, y + h / 2 - 4, Math.min(w, h) / 130, '#7a4a8c');
  font(ctx, 21); ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.fillText(String(plate.num).padStart(2, '0'), x + w / 2, y + h - 7);
  ctx.textAlign = 'left';
}
// Gold foil FIRST SIGHTING ribbon; scale pops in, then holds, then lifts
// away. Sized and placed (x 232..768, y 255..329 at full pop) to clear the
// AT RISK pill, the ship, and both chamber headers below it.
export function playFirstSightingPop(ctx, G, t) {
  if (!G.pop) return;
  const age = G.shot ? 0.55 : t - G.pop.t0;
  if (age > 2.6) { G.pop = null; return; }
  const pop = age < 0.35 ? 0.6 + (age / 0.35) * 0.5 : age < 0.55 ? 1.1 - (age - 0.35) * 0.5 : 1;
  const cx = 500, cy = 292;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop); ctx.rotate(-0.03);
  ctx.shadowColor = 'rgba(20,12,40,.5)'; ctx.shadowOffsetY = 10;
  rr(ctx, -220, -37, 440, 74, 14); ctx.fillStyle = GOLD; ctx.fill();
  ctx.shadowColor = 'transparent';
  rr(ctx, -220, -37, 440, 74, 14); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  // ribbon tails
  ctx.fillStyle = '#c98f1f';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 220, -24); ctx.lineTo(s * 268, -10); ctx.lineTo(s * 244, 6);
    ctx.lineTo(s * 268, 27); ctx.lineTo(s * 220, 27); ctx.closePath(); ctx.fill();
  }
  font(ctx, 36); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('★ FIRST SIGHTING ★', 0, -10);
  font(ctx, 24, 700); ctx.fillText(G.pop.name, 0, 22);
  ctx.restore(); ctx.textAlign = 'left';
}
