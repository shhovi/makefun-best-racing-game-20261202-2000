// Driftline GP entry point: race state machine (title, countdown, race,
// results), fixed-step simulation, camera follow and the render loop.
import { TOTAL_LAPS, PLAYER_STYLE, RIVALS } from "./config.js";
import { buildTrack } from "./track.js";
import { makeCar, placeOnGrid, stepCar, resetToTrack } from "./car.js";
import { aiInput } from "./ai.js";
import { makeInput } from "./input.js";
import { render } from "./render.js";
import { drawHud, drawTitle, drawResults } from "./hud.js";
import { makeRng, shotFromUrl } from "./shots.js";
import { makeSound } from "./sound.js";
import { speedKmh } from "./car.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const input = makeInput(canvas);
const shot = shotFromUrl();
const rng = makeRng(shot ? shot.seed : 20261203);
const track = buildTrack();

const player = makeCar(PLAYER_STYLE, true);
const rivals = RIVALS.map((r) => makeCar(r, false));
const cars = [player, ...rivals];
const camera = { x: 0, y: 0, zoom: 1 };

let phase = "title";
let raceTime = 0;
let countdownT = 0;
let lastBeep = -1;
const sound = shot ? null : makeSound();
let order = [...cars];

function resetRace() {
  cars.forEach((car, i) => {
    placeOnGrid(car, track, i);
    car.lap = 1; car.finished = false; car.finishTime = 0;
    car.lapStart = 0; car.bestLap = 0; car.lastLap = 0; car.skid = [];
  });
  raceTime = 0;
  order = [...cars];
  camera.x = player.x; camera.y = player.y;
}

function raceOrder() {
  const m = track.samples.length;
  for (const car of cars) car.progressTotal = (car.lap - 1) * m + car.progress;
  return [...cars].sort((a, b) => b.progressTotal - a.progressTotal);
}

function step(dt) {
  if (phase === "countdown") {
    countdownT += dt;
    const tick = Math.floor(countdownT);
    if (sound && tick !== lastBeep && tick <= 3) { sound.beep(tick === 3); lastBeep = tick; }
    if (countdownT >= 3.2) { phase = "race"; raceTime = 0; cars.forEach((c) => { c.lapStart = 0; }); }
    return;
  }
  if (phase !== "race") return;
  raceTime += dt;
  const playerInput = shot ? aiInput(player, track, player, rng) : input.read();
  if (!shot && playerInput.reset) resetToTrack(player, track);
  stepCar(player, playerInput, track, dt, raceTime);
  for (const rival of rivals) stepCar(rival, aiInput(rival, track, player, rng), track, dt, raceTime);
  for (const car of cars) {
    if (!car.finished && car.lap > TOTAL_LAPS) {
      car.finished = true;
      car.finishTime = raceTime;
    }
  }
  order = raceOrder();
  if (player.finished) {
    phase = "results";
    statusEl.textContent = `Finished position ${order.indexOf(player) + 1}`;
  }
}

function frame(now, last) {
  const view = { w: canvas.width, h: canvas.height };
  const lookX = player.x + player.vx * 0.35, lookY = player.y + player.vy * 0.35;
  camera.x += (lookX - camera.x) * 0.08;
  camera.y += (lookY - camera.y) * 0.08;
  const speed = Math.hypot(player.vx, player.vy);
  camera.zoom = Math.max(0.72, Math.min(1.05, 1.08 - speed * 0.0007)) * (view.w / 1100);
  render(ctx, view, { track, cars, player, camera });
  if (phase === "title") drawTitle(ctx, view);
  else if (phase === "results") drawResults(ctx, view, { order, player });
  else drawHud(ctx, view, { player, order, raceTime, phase, count: Math.floor(countdownT), track, cars });
}

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
addEventListener("resize", resize);
resize();
resetRace();

if (shot) {
  phase = "countdown";
  const target = shot.shot === "start" ? 0 : shot.shot === "race" ? 26 : 400;
  let t = 0;
  const dt = 1 / 60;
  while (t < target && phase !== "results") { step(dt); t += dt; }
  if (shot.shot === "finish") {
    let guard = 0;
    while (phase !== "results" && guard++ < 60 * 240) step(dt);
  }
  camera.x = player.x; camera.y = player.y;
  frame(0, 0);
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    if (phase === "title" || phase === "results") {
      if (input.read().confirm) { resetRace(); phase = "countdown"; countdownT = 0; }
    } else {
      step(dt);
    }
    if (sound) sound.engine(speedKmh(player), phase === "race");
    frame(now, last);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
