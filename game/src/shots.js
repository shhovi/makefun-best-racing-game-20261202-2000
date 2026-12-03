// Deterministic screenshot setups: a fixed seed drives the rival jitter and
// each shot fast-forwards the same simulation to a named race moment.
export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

export function shotFromUrl() {
  const q = new URLSearchParams(location.search);
  const shot = q.get("shot");
  if (!shot) return null;
  return { shot, seed: Number(q.get("seed") || 1) };
}
