// Keyboard and pointer driving input, plus one-shot keys for reset/restart.
export function makeInput(canvas) {
  const keys = new Set();
  const state = { steer: 0, throttle: 0, brake: 0, drift: false, reset: false, confirm: false };
  let pointerSteer = 0, pointerDown = false;

  addEventListener("keydown", (e) => {
    keys.add(e.code);
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    if (e.code === "KeyR") state.reset = true;
    if (e.code === "Enter" || e.code === "Space") state.confirm = true;
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  canvas.addEventListener("pointerdown", (e) => { pointerDown = true; pointerSteer = e.clientX < innerWidth / 2 ? -1 : 1; });
  canvas.addEventListener("pointermove", (e) => { if (pointerDown) pointerSteer = e.clientX < innerWidth / 2 ? -1 : 1; });
  addEventListener("pointerup", () => { pointerDown = false; pointerSteer = 0; });

  return {
    read() {
      const left = keys.has("ArrowLeft") || keys.has("KeyA");
      const right = keys.has("ArrowRight") || keys.has("KeyD");
      state.steer = (right ? 1 : 0) - (left ? 1 : 0) + pointerSteer;
      state.steer = Math.max(-1, Math.min(1, state.steer));
      state.throttle = (keys.has("ArrowUp") || keys.has("KeyW") || pointerDown) ? 1 : 0;
      state.brake = (keys.has("ArrowDown") || keys.has("KeyS")) ? 1 : 0;
      state.drift = keys.has("Space") || keys.has("ShiftLeft") || keys.has("ShiftRight");
      const out = { ...state };
      state.reset = false;
      state.confirm = false;
      return out;
    },
  };
}
