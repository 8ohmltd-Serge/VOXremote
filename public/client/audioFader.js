// Console-style audio taper. Marks occupy deliberately unequal lengths of the
// track; interpolation is in dB, while the existing API stores linear gain.
// Position zero is a hard mute, distinct from the smallest audible gain.
export const MIX_FADER_MARKS = Object.freeze([
  { position: 1, db: -60 },
  { position: 70, db: -50 },
  { position: 140, db: -40 },
  { position: 285, db: -30 },
  { position: 435, db: -20 },
  { position: 580, db: -15 },
  { position: 710, db: -10 },
  { position: 850, db: 0 },
  { position: 1000, db: 20 * Math.log10(2) }
]);
const BUS_FADER_MARKS = Object.freeze([
  { position: 1, db: -96 },
  { position: 35, db: -60 },
  ...MIX_FADER_MARKS.slice(1)
]);
// A listening control cannot boost, so its full track covers mute to unity.
const VOLUME_FADER_MARKS = MIX_FADER_MARKS.slice(0, -1).map(({ position, db }) =>
  ({ position: Math.round(1 + (position - 1) * 999 / 849), db }));

const clamp = (value, min, max) => Math.max(min, Math.min(max, Number(value) || 0));
const roundGain = (value) => Math.round(value * 10000) / 10000;

function interpolate(value, marks, xKey, yKey) {
  if (value <= marks[0][xKey]) return marks[0][yKey];
  for (let index = 1; index < marks.length; index++) {
    const high = marks[index], low = marks[index - 1];
    if (value <= high[xKey])
      return low[yKey] + (value - low[xKey]) / (high[xKey] - low[xKey]) * (high[yKey] - low[yKey]);
  }
  return marks.at(-1)[yKey];
}

export function faderToMixPercent(position) {
  const value = clamp(position, 0, 1000);
  if (value === 0) return 0;
  return roundGain(100 * 10 ** (interpolate(value, MIX_FADER_MARKS, 'position', 'db') / 20));
}

export function mixPercentToFader(percent) {
  if (Number(percent) <= 0) return 0;
  const db = 20 * Math.log10(clamp(percent, 0.1, 200) / 100);
  return Math.round(interpolate(db, MIX_FADER_MARKS, 'db', 'position'));
}

export function faderToBusDb(position) {
  const value = clamp(position, 1, 1000);
  return Math.round(interpolate(value, BUS_FADER_MARKS, 'position', 'db') * 2) / 2;
}

export function busDbToFader(db) {
  return Math.round(interpolate(clamp(db, -96, 20 * Math.log10(2)),
    BUS_FADER_MARKS, 'db', 'position'));
}

export function faderToVolume(position) {
  const value = clamp(position, 0, 1000);
  return value === 0 ? 0 : 10 ** (interpolate(value, VOLUME_FADER_MARKS, 'position', 'db') / 20);
}

export function volumeToFader(volume) {
  if (Number(volume) <= 0) return 0;
  const db = 20 * Math.log10(clamp(volume, 0.001, 1));
  return Math.round(interpolate(db, VOLUME_FADER_MARKS, 'db', 'position'));
}

export function gainDbLabel(ratio) {
  if (Number(ratio) <= 0) return '−∞ dB';
  const db = 20 * Math.log10(Number(ratio));
  const rounded = Math.abs(db) < 0.05 ? 0 : Math.round(db * 10) / 10;
  return `${rounded > 0 ? '+' : ''}${String(rounded).replace('-', '−')} dB`;
}
