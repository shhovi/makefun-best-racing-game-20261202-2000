// Car physics: bicycle-style velocity split into forward and sideways parts,
// so grip, drifting and grass slowdown all read through the motion.
import { HANDLING, TRACK_WIDTH } from "./config.js";
import { nearestSample, lateralOffset } from "./track.js";

export function makeCar(style, isPlayer) {
  return {
    style, isPlayer,
    x: 0, y: 0, angle: 0, vx: 0, vy: 0,
    idx: 0, progress: 0, lap: 1, finished: false, finishTime: 0,
    lapStart: 0, bestLap: 0, lastLap: 0, offTrack: false,
    skid: [], driftAmount: 0,
  };
}

export function placeOnGrid(car, track, slot) {
  const s = track.samples;
  const back = slot * 5 + 4;
  const i = ((s.length - back) % s.length + s.length) % s.length;
  const lat = (slot % 2 === 0 ? -34 : 34);
  car.x = s[i].x + s[i].nx * lat;
  car.y = s[i].y + s[i].ny * lat;
  car.angle = s[i].angle;
  car.idx = i;
  car.progress = -back;
  car.vx = 0; car.vy = 0;
}

export function stepCar(car, input, track, dt, raceTime) {
  const fx = Math.cos(car.angle), fy = Math.sin(car.angle);
  let fwd = car.vx * fx + car.vy * fy;
  let side = -car.vx * fy + car.vy * fx;
  const speed = Math.hypot(car.vx, car.vy);

  car.idx = nearestSample(track, car.x, car.y, car.idx);
  const lat = lateralOffset(track, car.idx, car.x, car.y);
  car.offTrack = Math.abs(lat) > TRACK_WIDTH / 2 - 6;

  const steerAuthority = Math.min(1, Math.abs(fwd) / 120) * (fwd < 0 ? -1 : 1);
  car.angle += input.steer * HANDLING.steerRate * steerAuthority * dt * (input.drift ? 1.35 : 1);

  if (input.throttle > 0) fwd += HANDLING.engine * input.throttle * dt;
  if (input.brake > 0) {
    if (fwd > 8) fwd -= HANDLING.brake * input.brake * dt;
    else fwd = Math.max(-HANDLING.reverseMax, fwd - HANDLING.engine * 0.55 * dt);
  }
  const top = car.offTrack ? HANDLING.offTrackTop : HANDLING.topSpeed;
  const drag = car.offTrack ? HANDLING.offTrackDrag : HANDLING.drag;
  fwd -= fwd * drag * dt * (Math.abs(fwd) > top ? 2.2 : 0.35);
  if (fwd > top) fwd = Math.max(top, fwd - 300 * dt);

  const grip = input.drift ? HANDLING.driftGrip : HANDLING.grip;
  side -= side * Math.min(1, grip * dt);
  car.driftAmount = Math.min(1, Math.abs(side) / 130);

  const nfx = Math.cos(car.angle), nfy = Math.sin(car.angle);
  car.vx = nfx * fwd - nfy * side;
  car.vy = nfy * fwd + nfx * side;
  car.x += car.vx * dt;
  car.y += car.vy * dt;

  const m = track.samples.length;
  const prev = car.idx;
  car.idx = nearestSample(track, car.x, car.y, car.idx);
  let delta = car.idx - prev;
  if (delta > m / 2) delta -= m;
  if (delta < -m / 2) delta += m;
  car.progress += delta;
  if (car.progress >= m) {
    car.progress -= m;
    car.lastLap = raceTime - car.lapStart;
    if (car.lap > 0 && (car.bestLap === 0 || car.lastLap < car.bestLap)) car.bestLap = car.lastLap;
    car.lapStart = raceTime;
    car.lap += 1;
  }
  if (speed > 60 && car.driftAmount > 0.25) {
    car.skid.push({ x: car.x - nfx * 14, y: car.y - nfy * 14, a: 0.5 });
    if (car.skid.length > 220) car.skid.shift();
  }
  return speed;
}

export function resetToTrack(car, track) {
  const s = track.samples[car.idx];
  car.x = s.x; car.y = s.y; car.angle = s.angle;
  car.vx = Math.cos(s.angle) * 60; car.vy = Math.sin(s.angle) * 60;
}

export function speedKmh(car) {
  return Math.round(Math.hypot(car.vx, car.vy) * 0.62);
}
