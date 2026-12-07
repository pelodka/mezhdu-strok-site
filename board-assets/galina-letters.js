(() => {
  "use strict";

  const quote = "…он стал писать мне письма смешные и трогательные";
  const actions = ["Открыть конверт", "Вынуть фотографию", "Сложить обратно"];
  const descriptions = [
    "Графический конверт закрыт.",
    "Клапан отогнут. За видимый край можно потянуть вверх или нажать.",
    "На фотографии Галина, альбомная подпись «20 лет». Из её воспоминаний: «" + quote + "».",
  ];

  function mount(container, scene) {
    if (!container || !scene?.photo) return;
    const root = document.createElement("div");
    root.className = "gl-mail";
    const make = (tag, className, value) => {
      const node = document.createElement(tag);
      node.className = className;
      if (value) node.textContent = value;
      return node;
    };

    const action = make("button", "gl-action");
    action.type = "button";
    const stage = make("span", "gl-stage");
    stage.setAttribute("aria-hidden", "true");
    const back = make("span", "gl-shape gl-back");
    const shadow = make("span", "gl-shadow");
    const slip = make("span", "gl-photo-slip");
    const portrait = make("img", "gl-mail-portrait");
    portrait.alt = "";
    portrait.src = scene.photo;
    portrait.decoding = "async";
    portrait.draggable = false;
    const edge = make("span", "gl-photo-label", "20 лет");
    slip.append(portrait, edge);

    const front = make("span", "gl-shape gl-front");
    front.append(make("span", "gl-city", "Ижевск"));
    const flap = make("span", "gl-shape gl-flap");
    const note = make("span", "gl-note");
    note.append(make("span", "gl-byline", "Галина вспоминает"), make("span", "gl-words", "«" + quote + "»"));

    stage.append(shadow, back, slip, front, flap, note);
    const bar = make("span", "gl-bar");
    const label = make("span", "gl-label");
    const arrow = make("span", "gl-arrow");
    arrow.setAttribute("aria-hidden", "true");
    bar.append(label, arrow);
    action.append(stage, bar);
    const status = make("span", "gl-sr");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.setAttribute("aria-atomic", "true");
    root.append(action, status);
    container.append(root);

    let phase = 0;
    let pointer = null;
    let skipClickUntil = 0;
    function show(next, announce = true) {
      phase = next;
      root.dataset.phase = ["closed", "ajar", "drawn"][next];
      root.style.removeProperty("--gl-lift");
      label.textContent = actions[next];
      arrow.textContent = ["↗", "↑", "↶"][next];
      action.setAttribute("aria-label", actions[next]);
      if (announce) status.textContent = descriptions[next];
      if (next === 2) {
        root.dispatchEvent(new CustomEvent("galina-letters-open", {bubbles: true}));
      }
    }

    // A click (or native Enter/Space) works at every step. Dragging the exposed
    // photograph is an optional direct gesture and never captures the whole page.
    function click(event) {
      if (event.detail && performance.now() < skipClickUntil) {
        skipClickUntil = 0;
        return;
      }
      show((phase + 1) % 3);
    }
    function start(event) {
      if (phase !== 1 || !event.isPrimary || event.button !== 0 || !slip.contains(event.target)) return;
      pointer = {id: event.pointerId, y: event.clientY, distance: 0};
      slip.setPointerCapture(event.pointerId);
    }
    function move(event) {
      if (!pointer || pointer.id !== event.pointerId) return;
      pointer.distance = Math.max(0, pointer.y - event.clientY);
      const lift = Math.min(pointer.distance, stage.clientHeight * 0.22);
      root.style.setProperty("--gl-lift", "-" + lift + "px");
    }
    function finish(event) {
      if (!pointer || pointer.id !== event.pointerId) return;
      const pulled = pointer.distance >= Math.min(34, stage.clientHeight * 0.12);
      pointer = null;
      if (slip.hasPointerCapture(event.pointerId)) slip.releasePointerCapture(event.pointerId);
      root.style.removeProperty("--gl-lift");
      if (event.type === "pointerup" && pulled) {
        skipClickUntil = performance.now() + 400;
        show(2);
      }
    }
    action.addEventListener("click", click);
    slip.addEventListener("pointerdown", start);
    slip.addEventListener("pointermove", move);
    slip.addEventListener("pointerup", finish);
    slip.addEventListener("pointercancel", finish);
    show(0, false);
    return () => { root.remove(); };
  }

  window.GalinaLetters = {mount};
})();
