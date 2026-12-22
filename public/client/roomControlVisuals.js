import { panelText } from "./circularLevel.js?v=0.9.61";
import { controlColorInk, validControlColor } from "./controlColor.js";

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g,
  (char) => `&#${char.charCodeAt(0)};`);
const BORDER_STYLES = new Set(["solid", "double", "dashed", "dotted", "none"]);

export function roomControlBorderVars(item, selected = null) {
  const pick = (key) => selected?.[key] ?? item[key];
  const color = validControlColor(pick("borderColor")) ? pick("borderColor") : "var(--vx-line,#d9d3cc)";
  const radius = Number.isInteger(pick("borderRadius")) && pick("borderRadius") >= 0 && pick("borderRadius") <= 32 ? pick("borderRadius") : 8;
  const kind = BORDER_STYLES.has(pick("borderStyle")) ? pick("borderStyle") : "solid";
  const width = Number.isInteger(pick("borderWidth")) && pick("borderWidth") >= 0 && pick("borderWidth") <= 12 ? pick("borderWidth") : 1;
  const invisible = kind === "none" || width === 0 || validControlColor(color) && color.slice(7).toUpperCase() === "00";
  return `--control-border:${invisible ? "transparent" : color};--control-radius:${radius}px;` +
    `--control-border-style:${invisible ? "none" : kind};--control-border-width:${invisible ? 0 : kind === "double" ? Math.max(3, width) : width}px;`;
}

export function roomControlEffectiveItem(project, item) {
  const override = project.overrides?.[item.id];
  const visual = !item.states && item.visualState ? item.visualState : {};
  if (!override) return { ...item, ...visual };
  return { ...item, ...visual, ...(override.base ?? {}), ...(item.states ? { states: item.states.map((entry, index) => ({
    ...entry, ...(override.allStates ?? {}), ...(override.states?.[index] ?? {}) })) } : {}) };
}

export function roomControlPlace(item, prefix) {
  const number = (key, low, high) => { const value = Number(item[`${prefix}${key}`]);
    return Number.isFinite(value) ? Math.max(low, Math.min(high, value)) : 0; };
  if (item[`${prefix}AlignMode`] === "absolute") {
    return `position:absolute;left:${number("OffsetX", 0, 100)}%;top:${number("OffsetY", 0, 100)}%;right:auto;bottom:auto;transform:none;`;
  }
  const x = ["left", "center", "right"].includes(item[`${prefix}AlignX`]) ? item[`${prefix}AlignX`] : "center";
  const y = ["top", "center", "bottom"].includes(item[`${prefix}AlignY`]) ? item[`${prefix}AlignY`] : "center";
  const left = number("PaddingLeft", 0, 50), right = number("PaddingRight", 0, 50);
  const top = number("PaddingTop", 0, 50), bottom = number("PaddingBottom", 0, 50);
  return `position:absolute;left:${x === "left" ? `${left}%` : x === "right" ? "auto" : `${50 + (left - right) / 2}%`};` +
    `right:${x === "right" ? `${right}%` : "auto"};` +
    `top:${y === "top" ? `${top}%` : y === "bottom" ? "auto" : `${50 + (top - bottom) / 2}%`};` +
    `bottom:${y === "bottom" ? `${bottom}%` : "auto"};max-width:${100 - left - right}%;max-height:${100 - top - bottom}%;` +
    `text-align:${x};transform:translate(${x === "center" ? "-50%" : "0"},${y === "center" ? "-50%" : "0"});`;
}

export function roomControlIconSize(item) {
  return Number.isInteger(item.imageSize) && item.imageSize > 0 && item.imageSize <= 100
    ? `width:auto;height:${item.imageSize}%;max-width:100%;max-height:none;` : "";
}

export function roomControlTextEffect(item, selected = null) {
  const effect = selected?.textEffect ?? item.textEffect ?? "none";
  const color = validControlColor(selected?.textEffectColor ?? item.textEffectColor)
    ? selected?.textEffectColor ?? item.textEffectColor : "#000000B3";
  return effect === "shadow" ? `text-shadow:0 2px 4px ${color};`
    : effect === "outline" ? `text-shadow:-1px -1px 0 ${color},1px -1px 0 ${color},-1px 1px 0 ${color},1px 1px 0 ${color};`
      : effect === "glow" ? `text-shadow:0 0 6px ${color},0 0 12px ${color};` : "";
}

export function roomControlListItemHtml(item, entry) {
  const look = item.listItems?.find((candidate) => candidate.id === entry.id)?.states?.[Number(entry.enabled === true)] ?? null;
  const visual = { ...item, ...look };
  const flow = visual.imageAlignMode === "before-text";
  const color = validControlColor(look?.color) ? look.color : null;
  const ink = validControlColor(look?.fontColor) ? look.fontColor : color ? controlColorInk(color) : null;
  const style = `${roomControlBorderVars(item, look)}${roomControlTextEffect(item, look)}` +
    `${color ? `background-color:${color};` : ""}${ink ? `color:${ink};` : ""}` +
    `${Number.isInteger(look?.fontSize) ? `font-size:${look.fontSize}px;` : ""}`;
  const icon = /^data:image\/(png|webp);base64,[A-Za-z0-9+/]+=*$/.test(look?.icon ?? "")
    ? `<img class="room-control-icon" src="${escapeHtml(look.icon)}" alt="" style="${flow ? "" : roomControlPlace(visual, "image")}${roomControlIconSize(visual)}object-fit:${visual.imageScale ?? "contain"};">` : "";
  return `<button type="button" class="${flow ? "is-flow" : "is-placed"}" data-list-item-id="${escapeHtml(entry.id)}" aria-pressed="${entry.enabled === true}" style="${style}">${icon}<span${flow ? "" : ` style="${roomControlPlace(visual, "text")}"`}>${escapeHtml(panelText(entry.name))}</span></button>`;
}
