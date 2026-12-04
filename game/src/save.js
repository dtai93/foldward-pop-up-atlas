// Meta progress only: endings unlocked and best codex survive between runs.
const KEY = 'foldward-meta-v1';
export function loadMeta() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* storage may be off; the run still plays */ }
  return { endings: [], bestCodex: 0, secondReading: [] };
}
export function saveRun(G) {
  try {
    const meta = loadMeta();
    meta.bestCodex = Math.max(meta.bestCodex, G.codex.size);
    window.localStorage.setItem(KEY, JSON.stringify(meta));
    return meta;
  } catch { return { endings: [], bestCodex: G.codex.size, secondReading: [] }; }
}
export function recordEnding(G, ending) {
  try {
    const meta = loadMeta();
    if (ending && !meta.endings.includes(ending)) meta.endings.push(ending);
    meta.bestCodex = Math.max(meta.bestCodex, G.codex.size);
    window.localStorage.setItem(KEY, JSON.stringify(meta));
    return meta;
  } catch { return { endings: ending ? [ending] : [], bestCodex: G.codex.size, secondReading: [] }; }
}
