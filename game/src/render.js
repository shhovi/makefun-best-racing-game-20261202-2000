// Canvas rendering: grass, kerbs, asphalt, the chequered finish line, skid
// marks, cars with distinct silhouettes, and a camera that leads the player.
import { TRACK_WIDTH } from "./config.js";

function tracePath(ctx, samples, offset) {
  ctx.beginPath();
  samples.forEach((s, i) => {
    const x = s.x + s.nx * offset, y = s.y + s.ny * offset;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.closePath();
}

function drawTrack(ctx, track) {
  const s = track.samples;
  ctx.fillStyle = "#2e6b34";
  ctx.fillRect(0, 0, track.worldW, track.worldH);
  ctx.fillStyle = "#35773c";
  for (let i = 0; i < 46; i++) {
    const gx = (i * 613) % track.worldW, gy = (i * 389) % track.worldH;
    ctx.beginPath(); ctx.arc(gx, gy, 60 + (i % 5) * 22, 0, Math.PI * 2); ctx.fill();
  }
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.strokeStyle = "#d8453a"; ctx.lineWidth = TRACK_WIDTH + 26;
  tracePath(ctx, s, 0); ctx.stroke();
  ctx.strokeStyle = "#f2f0e9"; ctx.lineWidth = TRACK_WIDTH + 12;
  tracePath(ctx, s, 0); ctx.stroke();
  ctx.strokeStyle = "#39414d"; ctx.lineWidth = TRACK_WIDTH;
  tracePath(ctx, s, 0); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 3;
  ctx.setLineDash([26, 30]);
  tracePath(ctx, s, 0); ctx.stroke();
  ctx.setLineDash([]);
  const f = s[0];
  ctx.save();
  ctx.translate(f.x, f.y); ctx.rotate(f.angle);
  const cell = 15;
  for (let r = 0; r < 2; r++) for (let c = -5; c < 5; c++) {
    ctx.fillStyle = (r + c) % 2 === 0 ? "#f5f5f5" : "#14181f";
    ctx.fillRect(-cell + r * cell, c * cell, cell, cell);
  }
  ctx.restore();
  ctx.fillStyle = "#ffd23f";
  ctx.font = "bold 26px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("START / FINISH", f.x, f.y - TRACK_WIDTH / 2 - 26);
}

function drawCar(ctx, car) {
  ctx.save();
  ctx.translate(car.x, car.y); ctx.rotate(car.angle);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(3, 5, 26, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#14181f";
  [[-15, -13], [13, -13], [-15, 9], [13, 9]].forEach(([x, y]) => ctx.fillRect(x, y, 10, 5));
  ctx.fillStyle = car.style.body;
  ctx.beginPath();
  ctx.moveTo(26, 0); ctx.lineTo(16, -11); ctx.lineTo(-8, -12); ctx.lineTo(-22, -8);
  ctx.lineTo(-24, 0); ctx.lineTo(-22, 8); ctx.lineTo(-8, 12); ctx.lineTo(16, 11);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = car.style.stripe;
  ctx.fillRect(-20, -3, 42, 6);
  ctx.fillStyle = "#bfe3ff";
  ctx.beginPath(); ctx.ellipse(2, 0, 9, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = car.style.stripe;
  ctx.fillRect(-26, -12, 5, 24);
  if (car.isPlayer) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(-7, -40); ctx.lineTo(7, -40); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function render(ctx, view, state) {
  const { track, cars, player, camera } = state;
  ctx.save();
  ctx.translate(view.w / 2, view.h / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);
  drawTrack(ctx, track);
  ctx.strokeStyle = "rgba(10,10,12,0.5)"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (const car of cars) {
    if (car.skid.length < 2) continue;
    ctx.beginPath();
    car.skid.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
    ctx.stroke();
  }
  [...cars].sort((a, b) => a.y - b.y).forEach((car) => drawCar(ctx, car));
  ctx.restore();
  if (player.driftAmount > 0.4) {
    ctx.fillStyle = "rgba(255,210,63,0.9)";
    ctx.font = "bold 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DRIFT!", view.w / 2, view.h - 96);
  }
}
