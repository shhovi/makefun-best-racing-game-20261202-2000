// The circuit: a closed spline through hand-placed corners, sampled into
// centreline points with headings, curvature and a racing line offset.
import { WORLD_W, WORLD_H } from "./config.js";

const CONTROL = [
  [420, 1420], [760, 1480], [1180, 1440], [1560, 1500], [1980, 1400],
  [2240, 1140], [2160, 820], [1880, 700], [1960, 430], [1640, 300],
  [1280, 430], [1050, 300], [720, 380], [560, 640], [800, 860],
  [640, 1120], [420, 1240],
];

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [
    0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}

export function buildTrack() {
  const pts = [];
  const n = CONTROL.length;
  const per = 26;
  for (let i = 0; i < n; i++) {
    const p0 = CONTROL[(i - 1 + n) % n], p1 = CONTROL[i], p2 = CONTROL[(i + 1) % n], p3 = CONTROL[(i + 2) % n];
    for (let j = 0; j < per; j++) pts.push(catmullRom(p0, p1, p2, p3, j / per));
  }
  const m = pts.length;
  const samples = pts.map((p, i) => {
    const q = pts[(i + 1) % m];
    const angle = Math.atan2(q[1] - p[1], q[0] - p[0]);
    return { x: p[0], y: p[1], angle, nx: -Math.sin(angle), ny: Math.cos(angle), curve: 0, line: 0 };
  });
  for (let i = 0; i < m; i++) {
    const a = samples[(i - 6 + m) % m].angle, b = samples[(i + 6) % m].angle;
    let d = b - a;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    samples[i].curve = d;
  }
  for (let i = 0; i < m; i++) {
    let sum = 0;
    for (let k = -14; k <= 14; k++) sum += samples[(i + k + m) % m].curve;
    samples[i].line = Math.max(-52, Math.min(52, -sum * 26));
  }
  let length = 0;
  for (let i = 0; i < m; i++) {
    const a = samples[i], b = samples[(i + 1) % m];
    a.seg = Math.hypot(b.x - a.x, b.y - a.y);
    a.dist = length;
    length += a.seg;
  }
  return { samples, length, worldW: WORLD_W, worldH: WORLD_H };
}

export function nearestSample(track, x, y, hint) {
  const s = track.samples, m = s.length;
  let best = hint, bestD = Infinity;
  for (let k = -30; k <= 30; k++) {
    const i = ((hint + k) % m + m) % m;
    const d = (s[i].x - x) ** 2 + (s[i].y - y) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  }
  if (bestD > 400 * 400) {
    for (let i = 0; i < m; i++) {
      const d = (s[i].x - x) ** 2 + (s[i].y - y) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    }
  }
  return best;
}

export function lateralOffset(track, idx, x, y) {
  const s = track.samples[idx];
  return (x - s.x) * s.nx + (y - s.y) * s.ny;
}
