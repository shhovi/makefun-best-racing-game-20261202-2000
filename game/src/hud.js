// Heads-up display: lap counter, position, speed readout, race clock,
// a live leaderboard, a track minimap, countdown lights and result screens.
import { TOTAL_LAPS } from "./config.js";
import { speedKmh } from "./car.js";

export function formatTime(sec) {
  if (!sec || sec <= 0) return "--:--.-";
  const m = Math.floor(sec / 60), s = sec - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, "0")}`;
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(10,16,26,0.78)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.stroke();
}

export function drawHud(ctx, view, state) {
  const { player, order, raceTime, phase, count } = state;
  ctx.textBaseline = "top";
  panel(ctx, 18, 18, 250, 104);
  ctx.fillStyle = "#ffd23f"; ctx.font = "bold 30px system-ui, sans-serif"; ctx.textAlign = "left";
  ctx.fillText(`LAP ${Math.min(player.lap, TOTAL_LAPS)} / ${TOTAL_LAPS}`, 34, 30);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 22px system-ui, sans-serif";
  const pos = order.indexOf(player) + 1;
  ctx.fillText(`POS ${pos} / ${order.length}`, 34, 66);
  ctx.font = "16px system-ui, sans-serif"; ctx.fillStyle = "#bcd0e8";
  ctx.fillText(`BEST ${formatTime(player.bestLap)}`, 140, 70);

  panel(ctx, view.w - 218, 18, 200, 104);
  ctx.textAlign = "right"; ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px system-ui, sans-serif";
  ctx.fillText(`${speedKmh(player)}`, view.w - 92, 30);
  ctx.font = "bold 18px system-ui, sans-serif"; ctx.fillStyle = "#ffd23f";
  ctx.fillText("km/h", view.w - 34, 52);
  ctx.font = "16px system-ui, sans-serif"; ctx.fillStyle = "#bcd0e8";
  ctx.fillText(formatTime(raceTime), view.w - 34, 86);

  panel(ctx, 18, 140, 196, 24 + order.length * 24);
  ctx.textAlign = "left"; ctx.font = "bold 15px system-ui, sans-serif";
  order.forEach((car, i) => {
    ctx.fillStyle = car.style.body;
    ctx.fillRect(32, 154 + i * 24, 12, 12);
    ctx.fillStyle = car.isPlayer ? "#ffd23f" : "#e8eef7";
    ctx.fillText(`${i + 1}. ${car.style.name}`, 52, 152 + i * 24);
  });

  drawMinimap(ctx, view, state);

  if (phase === "countdown") {
    ctx.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = count > i ? "#ff4b3e" : "rgba(255,255,255,0.25)";
      ctx.beginPath(); ctx.arc(view.w / 2 - 60 + i * 60, 120, 22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 34px system-ui, sans-serif";
    ctx.fillText(count >= 3 ? "GO!" : "GET READY", view.w / 2, 160);
  }
  if (player.offTrack && phase === "race") {
    ctx.textAlign = "center"; ctx.fillStyle = "#ffb35c"; ctx.font = "bold 20px system-ui, sans-serif";
    ctx.fillText("OFF TRACK — grass slows you down", view.w / 2, 60);
  }
}

function drawMinimap(ctx, view, state) {
  const { track, cars } = state;
  const w = 210, h = 156, x = view.w - w - 18, y = view.h - h - 18;
  panel(ctx, x, y, w, h);
  const sx = w / track.worldW, sy = h / track.worldH;
  ctx.strokeStyle = "#8fb6dd"; ctx.lineWidth = 3; ctx.beginPath();
  track.samples.forEach((s, i) => { const px = x + s.x * sx, py = y + s.y * sy; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
  ctx.closePath(); ctx.stroke();
  for (const car of cars) {
    ctx.fillStyle = car.style.body;
    ctx.beginPath(); ctx.arc(x + car.x * sx, y + car.y * sy, car.isPlayer ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawTitle(ctx, view) {
  ctx.fillStyle = "rgba(8,13,22,0.55)"; ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd23f"; ctx.font = "bold 64px system-ui, sans-serif";
  ctx.fillText("DRIFTLINE GP", view.w / 2, view.h / 2 - 150);
  ctx.fillStyle = "#ffffff"; ctx.font = "22px system-ui, sans-serif";
  ctx.fillText("3 laps · 5 rivals · one chequered flag", view.w / 2, view.h / 2 - 78);
  ctx.font = "18px system-ui, sans-serif"; ctx.fillStyle = "#bcd0e8";
  ctx.fillText("WASD / arrows drive · Space drifts · R resets to track", view.w / 2, view.h / 2 - 40);
  ctx.fillText("Brake early for the hairpin. Grass is slow.", view.w / 2, view.h / 2 - 12);
  ctx.fillStyle = "#ffd23f"; ctx.font = "bold 26px system-ui, sans-serif";
  ctx.fillText("Press ENTER to race", view.w / 2, view.h / 2 + 34);
}

export function drawResults(ctx, view, state) {
  ctx.fillStyle = "rgba(8,13,22,0.72)"; ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd23f"; ctx.font = "bold 52px system-ui, sans-serif";
  ctx.fillText("FINISH!", view.w / 2, 90);
  const pos = state.order.indexOf(state.player) + 1;
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 28px system-ui, sans-serif";
  ctx.fillText(`You finished P${pos} of ${state.order.length}`, view.w / 2, 156);
  ctx.font = "20px system-ui, sans-serif"; ctx.textAlign = "left";
  state.order.forEach((car, i) => {
    const y = 214 + i * 36;
    ctx.fillStyle = car.style.body; ctx.fillRect(view.w / 2 - 210, y + 2, 16, 16);
    ctx.fillStyle = car.isPlayer ? "#ffd23f" : "#e8eef7";
    const time = car.finished ? formatTime(car.finishTime) : `+${Math.max(0, Math.round((state.order[0].progressTotal - car.progressTotal) / 8))}s`;
    ctx.fillText(`${i + 1}. ${car.style.name}`, view.w / 2 - 180, y);
    ctx.textAlign = "right"; ctx.fillText(time, view.w / 2 + 210, y); ctx.textAlign = "left";
  });
  ctx.textAlign = "center"; ctx.fillStyle = "#bcd0e8"; ctx.font = "18px system-ui, sans-serif";
  ctx.fillText(`Your best lap ${formatTime(state.player.bestLap)} · total ${formatTime(state.player.finishTime)}`, view.w / 2, 214 + state.order.length * 36 + 16);
  ctx.fillStyle = "#ffd23f"; ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText("Press ENTER to race again", view.w / 2, 214 + state.order.length * 36 + 56);
}
