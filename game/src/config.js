// Driftline GP tuning: race length, car handling and the rival roster.
export const TOTAL_LAPS = 3;
export const TRACK_WIDTH = 150;
export const WORLD_W = 2600;
export const WORLD_H = 1900;

export const PLAYER_STYLE = { body: "#ffd23f", stripe: "#1b2432", name: "YOU", skill: 0.97 };

export const RIVALS = [
  { name: "KOBALT", body: "#3fa7ff", stripe: "#0e2a47", skill: 0.985 },
  { name: "EMBER", body: "#ff6b4a", stripe: "#4a1708", skill: 0.965 },
  { name: "MINT", body: "#41d99a", stripe: "#0c3a28", skill: 0.945 },
  { name: "VIOLET", body: "#b07bff", stripe: "#311354", skill: 0.925 },
  { name: "PEARL", body: "#e8edf5", stripe: "#5b6a7d", skill: 0.905 },
];

export const HANDLING = {
  engine: 340,
  brake: 520,
  reverseMax: 90,
  topSpeed: 430,
  drag: 0.55,
  grip: 7.5,
  driftGrip: 2.1,
  steerRate: 2.9,
  offTrackDrag: 2.6,
  offTrackTop: 150,
};
