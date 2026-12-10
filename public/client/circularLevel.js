// Angles are measured clockwise from twelve o'clock. The end may exceed 360°
// so that an arc can cross twelve o'clock without becoming a full circle.
export function circularArc(item) {
  const start = Number(item.levelMinDegree);
  const end = Number(item.levelMaxDegree);
  const min = Number.isFinite(start) && start >= 0 && start < 360 ? start : 0;
  const max = Number.isFinite(end) && end > min && end <= min + 360 ? end : min + 360;
  return { start: min, span: max - min, direction: item.fillDirection === "counterclockwise" ? -1 : 1 };
}

export function circularRatio(item, value) {
  const min = Number.isFinite(Number(item.min)) ? Number(item.min) : 0;
  const max = Number.isFinite(Number(item.max)) ? Number(item.max) : 100;
  return max > min ? Math.max(0, Math.min(1, (Number(value) - min) / (max - min))) : 0;
}

export function circularPaint(item, value) {
  const { start, span, direction } = circularArc(item);
  const filled = Math.min(span, Math.max(0, circularRatio(item, value) * span));
  const fill = item.levelFillColor || "#ED3229";
  const empty = item.levelEmptyColor || "#D9D3CC";
  const gradient = direction === 1
    ? `conic-gradient(from ${start}deg, ${fill} 0deg ${filled}deg, ${empty} ${filled}deg ${span}deg, transparent ${span}deg)`
    : `conic-gradient(from ${start - span}deg, ${empty} 0deg ${span - filled}deg, ${fill} ${span - filled}deg ${span}deg, transparent ${span}deg)`;
  return { gradient, angle: start + direction * filled };
}

export function circularPointerAngle(box, event) {
  return (Math.atan2(event.clientY - box.top - box.height / 2,
    event.clientX - box.left - box.width / 2) * 180 / Math.PI + 450) % 360;
}

export function circularDragValue(item, gesture, angle) {
  const { span, direction } = circularArc(item);
  const delta = ((angle - gesture.lastAngle + 540) % 360) - 180;
  gesture.lastAngle = angle;
  gesture.progress = Math.max(0, Math.min(span, gesture.progress + direction * delta));
  const min = Number.isFinite(Number(item.min)) ? Number(item.min) : 0;
  const max = Number.isFinite(Number(item.max)) ? Number(item.max) : 100;
  const step = max > min ? (max - min) / 100 : 1;
  return Math.max(min, Math.min(max, min + Math.round(gesture.progress / span * (max - min) / step) * step));
}
