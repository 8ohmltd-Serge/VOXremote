import { controlColorInk, validControlColor } from "./controlColor.js";
import { panelText, setPanelLevel, circularArc, circularDragValue, circularPaint, circularPointerAngle, circularRatio } from "./circularLevel.js?v=0.9.62";
import { roomControlBorderVars, roomControlEffectiveItem, roomControlIconSize,
  roomControlListItemHtml, roomControlPlace, roomControlTextEffect } from "./roomControlVisuals.js?v=0.9.62";

function paintRoomControlList(list, item, entries) {
  const activeId = list.contains(document.activeElement) ? document.activeElement.dataset.listItemId : null;
  const scrollTop = list.scrollTop, scrollLeft = list.scrollLeft;
  list.innerHTML = entries.map((entry) => roomControlListItemHtml(item, entry)).join("") ||
    '<span class="room-control-list-empty">Список пуст</span>';
  list.scrollTop = scrollTop; list.scrollLeft = scrollLeft;
  if (activeId) [...list.querySelectorAll("[data-list-item-id]")]
    .find((button) => button.dataset.listItemId === activeId)?.focus({ preventScroll: true });
}

export function createRoomControlNavigation(state, renderPage) {
  let returnFocusId = null;
  function close() {
    state.roomControlPopupId = null;
    if (state.activeTab !== "roomcontrol") return;
    renderPage();
    const id = returnFocusId;
    returnFocusId = null;
    if (id) requestAnimationFrame(() => document.querySelector(`[data-room-control-button="${CSS.escape(id)}"]`)?.focus());
  }
  function navigate(pageId, action = "navigate") {
    if (action === "popup-close") { close(); return; }
    const project = state.roomControl;
    const page = project?.panel.pages?.find((entry) => entry.id === pageId);
    if (!page) return;
    if ((action === "popup-open" || action === "popup-toggle") && page.type === "popup") {
      if (action === "popup-toggle" && state.roomControlPopupId === pageId) { close(); return; }
      returnFocusId = document.activeElement?.dataset?.roomControlButton ?? null;
      state.roomControlPopupId = pageId;
    } else if (action === "navigate") {
      state.roomControlPageId = pageId;
      sessionStorage.setItem(`vox-control-page:${state.profile.meetingId}:${project.roomId}:${project.version}`, pageId);
    }
    if (state.activeTab === "roomcontrol") renderPage();
    if (state.roomControlPopupId === pageId && page.type === "popup")
      requestAnimationFrame(() => document.querySelector(".room-control-popup button, .room-control-popup input")?.focus());
  }
  return { close, navigate };
}

function paintButton(button, item, value) {
  const selected = item.states?.find((entry) => entry.value === value ||
    typeof value === "boolean" && typeof entry.value === "number" && entry.value === Number(value));
  const hover = button.matches(":hover") ? item.hover : null;
  const label = button.querySelector("span");
  if (label) label.textContent = panelText(hover?.label || selected?.label || item.label, value);
  const detail = button.querySelector("small");
  if (detail) detail.textContent = !selected && item.type === "multistate" ? "Состояние неизвестно" : "";
  const source = hover?.icon || selected?.icon || item.icon;
  let image = button.querySelector("img.room-control-icon");
  if (!image && source) {
    image = document.createElement("img");
    image.className = "room-control-icon";
    image.alt = "";
    button.prepend(image);
  }
  if (image) {
    image.hidden = !source;
    if (source) image.src = source;
  }
  const visual = { ...item, ...selected, ...hover };
  const inFlow = visual.imageAlignMode === "before-text";
  button.classList.toggle("is-flow", inFlow);
  button.classList.toggle("is-placed", !inFlow);
  if (label) label.style.cssText = inFlow ? "" : roomControlPlace(visual, "text");
  if (image) image.style.cssText = `${inFlow ? "" : roomControlPlace(visual, "image")}${roomControlIconSize(visual)}object-fit:${visual.imageScale ?? "contain"};`;
  for (const [, key, value] of roomControlBorderVars(item, selected).matchAll(/(--[\w-]+):([^;]+);/g))
    button.style.setProperty(key, value);
  button.style.textShadow = roomControlTextEffect(item, hover ?? selected).match(/^text-shadow:(.*);$/)?.[1] ?? "";
  const color = validControlColor(hover?.color) ? hover.color : selected?.color;
  const fill = selected?.color;
  button.closest(".room-control-tile")?.classList.toggle("fill-passthrough", button.dataset.hit === "touch-on-fill" &&
    (!validControlColor(fill) || fill.length === 9 && fill.slice(7).toLowerCase() === "00"));
  const fontColor = hover?.fontColor || selected?.fontColor || item.fontColor;
  const fontSize = hover?.fontSize || selected?.fontSize || item.fontSize;
  if (validControlColor(color)) {
    button.style.setProperty("--control-state-color", color);
  } else {
    button.style.removeProperty("--control-state-color");
  }
  if (validControlColor(fontColor)) button.style.setProperty("--control-state-ink", fontColor);
  else if (validControlColor(color)) button.style.setProperty("--control-state-ink", controlColorInk(color));
  else button.style.removeProperty("--control-state-ink");
  button.style.fontSize = Number.isInteger(fontSize) ? `${fontSize}px` : "";
}

export function createRoomControlEvents(page, getState, notify, navigate) {
  const pressed = new Map();
  const specialPointers = new Map();
  const textTimers = new Map();
  const queues = new Map();
  const pendingFaders = new Map();
  function eventRoute() {
    const context = getState();
    if (!context.profile?.meetingId || !context.roomControl) return null;
    return { api: context.api, meetingId: context.profile.meetingId,
      version: context.roomControl.version, panelId: context.roomControlPanelId };
  }
  function send(controlId, state, payload, route = eventRoute()) {
    if (!route) return Promise.resolve();
    const task = () => route.api.post(`/control-core/meetings/${encodeURIComponent(route.meetingId)}/events`, {
      controlId, state, payload, expectedVersion: route.version, panelId: route.panelId
    });
    const next = (queues.get(controlId) ?? Promise.resolve()).catch(() => {}).then(task);
    queues.set(controlId, next);
    next.catch((error) => notify(error.message));
    return next;
  }
  function sendFader(controlId, value, route = eventRoute()) {
    if (!route) return Promise.resolve();
    const pending = pendingFaders.get(controlId);
    if (pending && pending.route.api === route.api && pending.route.meetingId === route.meetingId &&
        pending.route.version === route.version && pending.route.panelId === route.panelId) {
      pending.value = value;
      return pending.promise;
    }
    const item = { route, value, promise: null };
    const task = () => {
      if (pendingFaders.get(controlId) === item) pendingFaders.delete(controlId);
      return route.api.post(`/control-core/meetings/${encodeURIComponent(route.meetingId)}/events`, {
        controlId, state: "move", payload: item.value, expectedVersion: route.version, panelId: route.panelId
      });
    };
    const next = (queues.get(controlId) ?? Promise.resolve()).catch(() => {}).then(task);
    item.promise = next;
    pendingFaders.set(controlId, item);
    queues.set(controlId, next);
    next.catch((error) => notify(error.message));
    return next;
  }
  function end(id, allowNavigation = true) {
    const gesture = pressed.get(id);
    if (!gesture) return;
    clearTimeout(gesture.timer);
    pressed.delete(id);
    const eventState = gesture.held ? "holdrelease" : "release";
    const item = getState().roomControl?.panel.controls.find((control) => control.id === id);
    const action = item?.eventActions?.[eventState];
    void send(id, eventState, false, gesture.route);
    if (allowNavigation && ["navigate", "popup-open", "popup-close", "popup-toggle"].includes(action?.action)) {
      navigate(action.targetPageId, action.action);
    }
  }
  function begin(button, event) {
    const id = button.dataset.roomControlButton;
    if (pressed.has(id) || button.dataset.hit === "passthrough" ||
        event.type === "pointerdown" && event.button !== 0) return;
    event.preventDefault();
    const item = getState().roomControl?.panel.controls.find((control) => control.id === id);
    const action = item?.eventActions?.press ?? { action: item?.action, targetPageId: item?.targetPageId };
    const releaseAction = item?.eventActions?.release;
    if (action?.action === "none" && !["navigate", "popup-open", "popup-close", "popup-toggle"].includes(releaseAction?.action)) return;
    if (["navigate", "popup-open", "popup-close", "popup-toggle"].includes(action?.action)) {
      void send(id, "press", item?.type === "button" ? item.value ?? true : true);
      button.focus({ preventScroll: true });
      navigate(action.targetPageId, action.action);
      return;
    }
    if (event.pointerId !== undefined) button.setPointerCapture(event.pointerId);
    const gesture = { held: false, timer: null, button, route: eventRoute() };
    pressed.set(id, gesture);
    void send(id, "press", item?.type === "button" ? item.value ?? true : true, gesture.route);
    gesture.timer = setTimeout(() => {
      if (!pressed.has(id)) return;
      gesture.held = true;
      void send(id, "hold", item?.type === "button" ? item.value ?? true : true, gesture.route);
    }, 600);
  }
  function paintCompound(item, value) {
    for (const group of page.querySelectorAll(`[data-compound-id="${CSS.escape(item.id)}"]`)) {
      for (const button of group.querySelectorAll("[data-sub-id]")) {
        const enabled = Boolean(value && typeof value === "object" && value[button.dataset.subId]);
        const style = item.states?.[Number(enabled)] ?? {};
        const visual = { ...item, ...style };
        const flow = visual.imageAlignMode === "before-text";
        button.setAttribute("aria-pressed", String(enabled));
        button.classList.toggle("is-flow", flow);
        button.classList.toggle("is-placed", !flow);
        button.style.backgroundColor = validControlColor(style.color) ? style.color : "";
        button.style.color = validControlColor(style.fontColor) ? style.fontColor : "";
        button.style.fontSize = Number.isInteger(style.fontSize) ? `${style.fontSize}px` : "";
        for (const [, key, value] of roomControlBorderVars(item, style).matchAll(/(--[\w-]+):([^;]+);/g))
          button.style.setProperty(key, value);
        button.style.textShadow = roomControlTextEffect(item, style).match(/^text-shadow:(.*);$/)?.[1] ?? "";
        const label = button.querySelector("span");
        if (label) label.style.cssText = flow ? "" : roomControlPlace(visual, "text");
        const image = button.querySelector("img.room-control-icon");
        if (image) {
          const entry = (item.keys ?? item.buttons ?? []).find((candidate) => candidate.id === button.dataset.subId);
          const source = style.icon || entry?.icon;
          image.hidden = !source;
          if (source) image.src = source;
          image.style.cssText = `${flow ? "" : roomControlPlace(visual, "image")}${roomControlIconSize(visual)}object-fit:${visual.imageScale ?? "contain"};`;
        }
      }
    }
  }
  function paintCircular(control, item, value) {
    const raw = value && typeof value === "object" ? value.value : value;
    const min = Number.isFinite(Number(item.min)) ? Number(item.min) : 0;
    const current = Number.isFinite(Number(raw)) ? Number(raw) : min;
    const fill = validControlColor(item.levelFillColor) ? item.levelFillColor : "#ED3229";
    const empty = validControlColor(item.levelEmptyColor) ? item.levelEmptyColor : "#D9D3CC";
    const { gradient, angle } = circularPaint({ ...item, levelFillColor: fill, levelEmptyColor: empty }, current);
    control.querySelector(".room-control-circular-track").style.background = gradient;
    control.style.setProperty("--knob-angle", `${angle}deg`);
    control.setAttribute("aria-valuenow", String(current));
    control.querySelector(".room-control-circular-center span").textContent = panelText(item.label, current);
  }
  function moveSpecial(control, event) {
    const id = control.dataset.roomControlCircular ?? control.closest("[data-room-control-dpad]")?.dataset.roomControlDpad;
    const item = getState().roomControl?.panel.controls.find((entry) => entry.id === id);
    if (!item) return;
    let value;
    if (item.type === "circular-level") {
      const gesture = specialPointers.get(control);
      if (!gesture) return;
      value = circularDragValue(item, gesture, circularPointerAngle(control.getBoundingClientRect(), event));
      if (item.feedbackMode !== "channel") {
        setPanelLevel(getState().roomControl, item, value);
        page.querySelectorAll(`[data-room-control-circular="${CSS.escape(id)}"]`).forEach((node) => paintCircular(node, item, value));
      }
    } else if (control.dataset.roomControlDirection === "joystick") {
      const box = control.getBoundingClientRect(), radius = Math.max(1, Math.min(box.width, box.height) / 2);
      let x = (event.clientX - box.left - box.width / 2) / radius;
      let y = (box.top + box.height / 2 - event.clientY) / radius;
      const magnitude = Math.min(1, Math.hypot(x, y));
      if (Math.hypot(x, y) > 1) { x *= magnitude / Math.hypot(x, y); y *= magnitude / Math.hypot(x, y); }
      control.querySelector("span").style.transform = `translate(${x * 42}%,${-y * 42}%)`;
      value = { x: Number(x.toFixed(3)), y: Number(y.toFixed(3)), angle: Number(((Math.atan2(x, y) * 180 / Math.PI + 360) % 360).toFixed(1)), magnitude: Number(magnitude.toFixed(3)) };
    } else value = control.dataset.roomControlDirection;
    const gesture = specialPointers.get(control);
    if (gesture) gesture.value = value;
    if (!gesture || Date.now() - gesture.sentAt >= 40) {
      if (gesture) gesture.sentAt = Date.now();
      void send(id, "move", value, gesture?.route);
    }
  }
  page.addEventListener("click", (event) => {
    const listButton = event.target.closest("[data-room-control-list] [data-list-item-id]");
    if (listButton) {
      const listId = listButton.closest("[data-room-control-list]").dataset.roomControlList;
      const context = getState();
      const raw = context.roomControl?.panel.controls.find((entry) => entry.id === listId);
      if (!raw) return;
      if (raw.feedbackMode !== "channel") {
        const item = roomControlEffectiveItem(context.roomControl, raw);
        context.roomControl.state ??= {};
        const entries = context.roomControl.state?.[item.stateKey]?.items ?? item.listItems ?? [];
        const updated = entries.map((entry) => ({ id: entry.id, name: entry.name,
          enabled: entry.id === listButton.dataset.listItemId ? !entry.enabled : entry.enabled }));
        context.roomControl.state[item.stateKey] = { items: updated };
        page.querySelectorAll(`[data-room-control-list="${CSS.escape(listId)}"]`)
          .forEach((list) => paintRoomControlList(list, item, updated));
      }
      void send(listId, "press", { itemId: listButton.dataset.listItemId });
      return;
    }
    const button = event.target.closest("[data-room-control-sub]");
    if (!button) return;
    const context = getState();
    const item = context.roomControl?.panel.controls.find((entry) => entry.id === button.dataset.roomControlSub);
    if (!item || !["keypad", "updown"].includes(item.type)) return;
    const current = context.roomControl.state?.[item.stateKey];
    let payload;
    if (item.type === "keypad") {
      payload = { keyId: button.dataset.subId };
      if (item.feedbackMode !== "channel") {
        context.roomControl.state[item.stateKey] = { ...(current && typeof current === "object" ? current : {}),
          [payload.keyId]: !Boolean(current?.[payload.keyId]) };
      }
    } else {
      const base = Number(current && typeof current === "object" ? current.value : current);
      const step = button.dataset.subId === "up" ? item.step : -item.step;
      const value = button.dataset.subId === "stop" ? "stop" : Math.max(item.min,
        Math.min(item.max, Number(((Number.isFinite(base) ? base : item.min) + step).toFixed(8))));
      payload = { buttonId: button.dataset.subId, value };
      if (value !== "stop" && item.feedbackMode !== "channel") {
        context.roomControl.state[item.stateKey] = { ...(current && typeof current === "object" ? current : {}), value };
      }
    }
    if (item.feedbackMode !== "channel") paintCompound(item, context.roomControl.state[item.stateKey]);
    void send(item.id, "press", payload);
  });
  page.addEventListener("input", (event) => {
    const field = event.target.closest("[data-room-control-text]");
    if (field) {
      const id = field.dataset.roomControlText;
      clearTimeout(textTimers.get(id));
      textTimers.set(id, setTimeout(() => { textTimers.delete(id); void send(id, "change", field.value); }, 120));
      return;
    }
    const slider = event.target.closest("[data-room-control-slider]");
    if (slider) {
      const id = slider.dataset.roomControlSlider;
      const item = getState().roomControl?.panel.controls.find((entry) => entry.id === id);
      if (!item) return;
      slider.closest(".room-control-slider").querySelector("span").textContent =
        panelText(getState().roomControl.labels?.[id] ?? item.label, slider.value);
      if (item.feedbackMode !== "channel") setPanelLevel(getState().roomControl, item, Number(slider.value));
      void sendFader(id, Number(slider.value));
    }
  });
  page.addEventListener("pointerdown", (event) => {
    const backdrop = event.target.closest(".room-control-popup-backdrop.is-modal");
    if (backdrop && event.target === backdrop) {
      event.preventDefault();
      navigate(backdrop.dataset.roomControlPopupId, "popup-close");
      return;
    }
    const special = event.target.closest("[data-room-control-circular], [data-room-control-direction]");
    if (special && event.button === 0) {
      event.preventDefault(); special.setPointerCapture(event.pointerId);
      const id = special.dataset.roomControlCircular ?? special.closest("[data-room-control-dpad]")?.dataset.roomControlDpad;
      const item = getState().roomControl?.panel.controls.find((entry) => entry.id === id);
      const raw = getState().roomControl?.state?.[item?.stateKey];
      const initial = Number(raw && typeof raw === "object" ? raw.value : raw);
      const value = Number.isFinite(initial) ? initial : Number(item?.min) || 0;
      specialPointers.set(special, { pointerId: event.pointerId, sentAt: 0,
        value: item?.type === "circular-level" ? value : null,
        lastAngle: circularPointerAngle(special.getBoundingClientRect(), event),
        progress: item?.type === "circular-level" ? circularRatio(item, value) * circularArc(item).span : 0,
        id, type: item?.type, dpadMode: item?.dpadMode, route: eventRoute() });
      if (item?.type !== "circular-level") moveSpecial(special, event);
      return;
    }
    const button = event.target.closest("[data-room-control-button]");
    if (button) begin(button, event);
  });
  page.addEventListener("pointermove", (event) => {
    const special = event.target.closest("[data-room-control-circular], [data-room-control-direction]");
    if (specialPointers.get(special)?.pointerId === event.pointerId) moveSpecial(special, event);
  });
  function releaseSpecial(special, gesture) {
    specialPointers.delete(special);
    if (gesture.type === "circular-level") void send(gesture.id, "release", gesture.value, gesture.route);
    else if (gesture.type === "dpad") {
      special.querySelector("span")?.style.removeProperty("transform");
      void send(gesture.id, "stop", gesture.dpadMode === "joystick"
        ? { x: 0, y: 0, angle: 0, magnitude: 0 } : "stop", gesture.route);
    }
  }
  function finishSpecial(event) {
    const special = event.target.closest("[data-room-control-circular], [data-room-control-direction]");
    const gesture = specialPointers.get(special);
    if (gesture?.pointerId === event.pointerId) releaseSpecial(special, gesture);
  }
  function releaseAll() {
    for (const id of pressed.keys()) end(id, false);
    for (const [special, gesture] of specialPointers) releaseSpecial(special, gesture);
  }
  // Some views rerender pageContent without going through the app's renderPage.
  // Release detached controls even when their captured pointerup never bubbles.
  new MutationObserver(() => {
    for (const [id, gesture] of pressed) if (!page.contains(gesture.button)) end(id, false);
    for (const [special, gesture] of specialPointers) if (!page.contains(special)) releaseSpecial(special, gesture);
  }).observe(page, { childList: true, subtree: true });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) page.addEventListener(name, finishSpecial);
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
    page.addEventListener(name, (event) => {
      const button = event.target.closest("[data-room-control-button]");
      if (button) end(button.dataset.roomControlButton);
    });
  }
  page.addEventListener("keydown", (event) => {
    const modal = page.querySelector(".room-control-popup-backdrop.is-modal .room-control-popup");
    if (event.key === "Tab" && modal) {
      const focusable = [...modal.querySelectorAll("button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])")]
        .filter((node) => node.getClientRects().length);
      if (focusable.length) {
        const first = focusable[0], last = focusable.at(-1);
        if (!modal.contains(document.activeElement) || event.shiftKey && document.activeElement === first ||
            !event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
      return;
    }
    if (event.key === "Escape") {
      const popup = page.querySelector(".room-control-popup-backdrop");
      if (popup) {
        event.preventDefault();
        event.stopPropagation();
        navigate(popup.dataset.roomControlPopupId, "popup-close");
        return;
      }
    }
    const field = event.target.closest("[data-room-control-text]");
    if (field && event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      clearTimeout(textTimers.get(field.dataset.roomControlText));
      textTimers.delete(field.dataset.roomControlText);
      void send(field.dataset.roomControlText, "submit", field.value);
      return;
    }
    const circular = event.target.closest("[data-room-control-circular]");
    if (circular && ["ArrowLeft", "ArrowDown", "ArrowRight", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const id = circular.dataset.roomControlCircular;
      const context = getState();
      const item = context.roomControl?.panel.controls.find((entry) => entry.id === id);
      if (!item) return;
      const raw = context.roomControl.state?.[item.stateKey];
      const current = Number(raw?.value ?? raw ?? item.min);
      const value = event.key === "Home" ? item.min : event.key === "End" ? item.max
        : Math.max(item.min, Math.min(item.max, current + (["ArrowRight", "ArrowUp"].includes(event.key) ? 1 : -1)));
      if (item.feedbackMode !== "channel") {
        setPanelLevel(context.roomControl, item, value);
        page.querySelectorAll(`[data-room-control-circular="${CSS.escape(id)}"]`).forEach((node) => paintCircular(node, item, value));
      }
      void send(id, "release", value);
      return;
    }
    if (!["Enter", " "].includes(event.key) || event.repeat) return;
    const button = event.target.closest("[data-room-control-button]");
    if (button) begin(button, event);
  });
  page.addEventListener("keyup", (event) => {
    if (!["Enter", " "].includes(event.key)) return;
    const button = event.target.closest("[data-room-control-button]");
    if (button) { event.preventDefault(); end(button.dataset.roomControlButton); }
  });
  for (const name of ["pointerover", "pointerout"]) page.addEventListener(name, (event) => {
    const button = event.target.closest?.("[data-room-control-button]");
    if (!button || button.contains(event.relatedTarget)) return;
    const context = getState();
    const item = context.roomControl?.panel.controls.find((entry) => entry.id === button.dataset.roomControlButton);
    if (item) paintButton(button, item, context.roomControl.state?.[item.stateKey]);
  });
  return { send, paintCompound, releaseAll };
}

export function applyRoomControlPush(state, payload) {
  if (!payload || !state.roomControl || payload.roomId !== state.roomControl.roomId ||
      payload.version !== state.roomControl.version ||
      payload.panelId && payload.panelId !== state.roomControlPanelId) return;
  if (state.roomControl.localLevels?.has(payload.stateKey)) return;
  state.roomControl.state ??= {};
  state.roomControl.state[payload.stateKey] = payload.value;
  if (state.activeTab !== "roomcontrol") return;
  const item = state.roomControl.panel.controls.find((entry) => entry.id === payload.controlId);
  if (!item) return;
  if (item.type === "list") {
    const effective = roomControlEffectiveItem(state.roomControl, item);
    for (const list of document.querySelectorAll(`[data-room-control-list="${CSS.escape(item.id)}"]`)) {
      paintRoomControlList(list, effective, payload.value?.items ?? effective.listItems ?? []);
    }
    return;
  }
  if (["keypad", "updown"].includes(item.type)) {
    for (const group of document.querySelectorAll(`[data-compound-id="${CSS.escape(item.id)}"]`)) {
      for (const button of group.querySelectorAll("[data-sub-id]")) {
        const enabled = Boolean(payload.value && typeof payload.value === "object" && payload.value[button.dataset.subId]);
        const style = item.states?.[Number(enabled)] ?? {};
        button.setAttribute("aria-pressed", String(enabled));
        button.style.backgroundColor = validControlColor(style.color) ? style.color : "";
        button.style.color = validControlColor(style.fontColor) ? style.fontColor : "";
      }
    }
    return;
  }
  if (item.type === "circular-level") {
    for (const control of document.querySelectorAll(`[data-room-control-circular="${CSS.escape(item.id)}"]`)) {
      const raw = payload.value?.value ?? payload.value;
      const current = Number.isFinite(Number(raw)) ? Number(raw) : item.min;
      const fill = validControlColor(item.levelFillColor) ? item.levelFillColor : "#ED3229";
      const empty = validControlColor(item.levelEmptyColor) ? item.levelEmptyColor : "#D9D3CC";
      const { gradient, angle } = circularPaint({ ...item, levelFillColor: fill, levelEmptyColor: empty }, current);
      control.querySelector(".room-control-circular-track").style.background = gradient;
      control.style.setProperty("--knob-angle", `${angle}deg`);
      control.setAttribute("aria-valuenow", String(current));
      control.querySelector(".room-control-circular-center span").textContent = panelText(item.label, current);
    }
    return;
  }
  if (item.type === "text-input") {
    for (const field of document.querySelectorAll(`[data-room-control-text="${CSS.escape(item.id)}"]`)) {
      if (document.activeElement !== field) field.value = String(payload.value ?? "");
    }
    return;
  }
  for (const button of document.querySelectorAll(`[data-room-control-button="${CSS.escape(item.id)}"]`)) {
    button.setAttribute("aria-pressed", String(Boolean(payload.value)));
    paintButton(button, item, payload.value);
  }
  for (const slider of document.querySelectorAll(`[data-room-control-slider="${CSS.escape(item.id)}"]`)) {
    if (document.activeElement !== slider) slider.value = payload.value?.value ?? payload.value;
    slider.closest(".room-control-slider").querySelector("span").textContent =
      panelText(state.roomControl.labels?.[item.id] ?? item.label, slider.value);
  }
}
