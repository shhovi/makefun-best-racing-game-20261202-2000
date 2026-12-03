// Rival drivers: aim at a point on the racing line ahead, brake for curvature,
// and ease off or push on so the field stays close without teleporting.
import { HANDLING } from "./config.js";

export function aiInput(car, track, player, rng) {
  const s = track.samples, m = s.length;
  const speed = Math.hypot(car.vx, car.vy);
  const look = Math.round(10 + speed * 0.055);
  const target = s[(car.idx + look) % m];
  const tx = target.x + target.nx * target.line;
  const ty = target.y + target.ny * target.line;
  let want = Math.atan2(ty - car.y, tx - car.x) - car.angle;
  while (want > Math.PI) want -= 2 * Math.PI;
  while (want < -Math.PI) want += 2 * Math.PI;
  const steer = Math.max(-1, Math.min(1, want * 2.4));

  let curveAhead = 0;
  for (let k = 4; k < 30; k += 3) curveAhead = Math.max(curveAhead, Math.abs(s[(car.idx + k) % m].curve));
  let targetSpeed = HANDLING.topSpeed * car.style.skill * (1 - Math.min(0.62, curveAhead * 1.5));

  const gap = (car.lap - player.lap) * m + (car.progress - player.progress);
  if (gap < -160) targetSpeed *= 1.045;
  if (gap > 220) targetSpeed *= 0.975;

  const wobble = Math.sin(car.idx * 0.11 + car.style.skill * 40) * 0.02;
  return {
    steer: steer + wobble,
    throttle: speed < targetSpeed ? 1 : 0,
    brake: speed > targetSpeed + 26 ? 1 : 0,
    drift: Math.abs(want) > 0.85 && speed > 210,
    seedJitter: rng(),
  };
}
