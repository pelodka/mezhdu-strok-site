"use strict";

window.setupOverviewLabels = function ({host, viewport, renderedNodes, people, state, navigate, kovalchukIds}) {
  // The first visible family member is the tack for the label and its actual
  // navigation target. At other zoom levels the original cards take over.
  const branches = [
    ["Антон и Ирина", ["P-0001", "P-0002"], "below"],
    ["Ковальчуки", kovalchukIds, "below"],
    ["Мязины", ["P-0014", "P-0015", "P-0010"], "below"],
    ["Колодкины", ["P-0091", "P-0012", "P-0100"], "below"],
    ["Нестеренко", ["P-0156", "P-0135", "P-0009"], "above"],
    ["Шишовы", ["P-0061", "P-0024", "P-0026"], "above"],
    ["Марьясовы", ["P-0006", "P-0022"], "right"],
    ["Карнаух", ["P-0151", "P-0137", "P-0138"], "above"],
    ["Смирновы", ["P-0038", "P-0028", "P-0037"], "above"],
    ["Коренковы", ["P-0086"], "right"],
    ["Плоховы", ["P-0087","P-0089"], "below"],
    ["Фомичевы", ["P-0023","P-0098"], "left"]
  ];
  const storyPeople = [...people.keys()].filter(id => {
    const component = renderedNodes.get(id)?.dataset.component;
    return component != null && component !== "0";
  });
  if (storyPeople.length) branches.splice(2, 0, ["Из семейных рассказов и схем", storyPeople, "below"]);
  // Album portraits stay readable in screen coordinates even when a whole
  // generation fits under a fingertip. The thread lands on the person's pin.
  const album = [
    ["P-0003", "Елизавета", "above"], ["P-0010", "Алексей", "below"],
    ["P-0005", "Галина", "above"], ["P-0006", "Владимир", "below"]
  ];
  const portraits = album.flatMap(([id, label, direction]) => {
    const person = people.get(id);
    return person?.portrait ? [[label, [id], direction, person]] : [];
  });
  const tags = [...branches, ...portraits].map(([label, ids, direction, person]) => {
    const tag = document.createElement("span");
    const button = document.createElement("button");
    const thread = document.createElement("i"), tack = document.createElement("i");
    tag.className = "map-tag";
    if (ids === storyPeople) tag.classList.add("map-story-people");
    button.type = "button";
    button.textContent = label;
    if (person) {
      tag.classList.add("map-album-portrait");
      const image = document.createElement("img");
      image.src = person.portrait.src;
      image.alt = "";
      image.draggable = false;
      button.prepend(image);
      button.setAttribute("aria-label", "Открыть карточку. " + person.name);
    }
    thread.className = "map-tag-thread";
    tack.className = "map-tag-tack";
    thread.setAttribute("aria-hidden", "true");
    tack.setAttribute("aria-hidden", "true");
    button.addEventListener("click", () => navigate(person ? person.id : "pin-" + button.dataset.person, button));
    tag.append(thread, tack, button);
    host.append(tag);
    return {ids, direction, tag, button, thread, tack, portrait: Boolean(person)};
  });
  host.hidden = true;
  host.setAttribute("role", "group");
  host.setAttribute("aria-label", "Люди и семейные ветви на общем виде");
  const clamp = (number, min, max) => Math.max(min, Math.min(max, number));
  const overlap = (a, b) => a.x < b.x+b.w+5 && b.x < a.x+a.w+5 && a.y < b.y+b.h+5 && b.y < a.y+a.h+5;
  let pending = false;

  function draw() {
    pending = false;
    if (!(state.scale < 0.24) || !viewport.clientWidth) {host.hidden = true; return;}
    host.hidden = false;
    const origin = host.getBoundingClientRect(), view = viewport.getBoundingClientRect();
    const left = view.left-origin.left + viewport.clientLeft + 5, top = view.top-origin.top + viewport.clientTop + 5;
    const right = left + viewport.clientWidth - 10, bottom = top + viewport.clientHeight - 10;
    const compact = viewport.clientWidth < 520;
    // Read dimensions after exposing all the buttons, then position them in one
    // pass. A tag without a visible tack never occupies a place in the tab order.
    for (const t of tags) t.tag.hidden = false;
    const visible = [];
    for (const t of tags) {
      for (const id of t.ids) {
        const card = renderedNodes.get(id);
        if (!card) continue;
        const bounds = card.getBoundingClientRect();
        const x = bounds.left-origin.left + bounds.width/2, y = bounds.top-origin.top + Math.min(4,bounds.height/3);
        if (x < left || x > right || y < top || y > bottom) continue;
        t.tag.dataset.printBranch = card.dataset.printBranch;
        visible.push({t, id, x, y, w:t.button.offsetWidth, h:t.button.offsetHeight});
        break;
      }
    }
    visible.sort((a, b) => Number(b.t.portrait) - Number(a.t.portrait));
    const occupied = [], shown = new Set();
    for (const {t, id, x, y, w, h} of visible) {
      if (w > right-left || h > bottom-top) continue;
      const candidates = [];
      function offer(rawX, rawY, rank = 0) {
        const box = {x:clamp(rawX,left,right-w), y:clamp(rawY,top,bottom-h), w, h};
        if (occupied.some(prior => overlap(box,prior))) return;
        const sx = clamp(x,box.x,box.x+w), sy = clamp(y,box.y,box.y+h);
        const length = Math.hypot(sx-x,sy-y);
        if (length < 5) return;
        if (visible.some(p => p.x > box.x-3 && p.x < box.x+w+3 && p.y > box.y-3 && p.y < box.y+h+3)) return;
        candidates.push({box, sx, sy, length, cost:length + rank*6 + Math.abs(rawX-box.x)/3 + Math.abs(rawY-box.y)/3});
      }
      const directions = [t.direction, ...["above","below","left","right"].filter(d => d !== t.direction)];
      for (const gap of compact ? [9,25,46,75,108,148,189] : [13,31,54,74,108,146]) {
        directions.forEach((dir, rank) => {
          const horizontal = dir === "left" || dir === "right";
          const rawX = horizontal ? (dir === "left" ? x-w-gap : x+gap) : x-w/2;
          const rawY = horizontal ? y-h/2 : (dir === "above" ? y-h-gap : y+gap);
          offer(rawX,rawY,rank);
        });
      }
      // A free space may be diagonally offset from the tack when the centre
      // column is full of portraits. Try the margins and the edges of labels.
      if (!candidates.length) {
        const xs = [left, right-w, x-w/2], ys = [top, bottom-h, y-h/2];
        for (const prior of occupied) {
          xs.push(prior.x-w-6, prior.x+prior.w+6);
          ys.push(prior.y-h-6, prior.y+prior.h+6);
        }
        for (const px of xs) for (const py of ys) offer(px,py);
      }
      if (!candidates.length) continue;
      const {box,sx,sy,length} = candidates.reduce((best,c) => c.cost < best.cost ? c : best);
      occupied.push(box);
      shown.add(t);
      const label = renderedNodes.get(id).getAttribute("aria-label") || "";
      t.button.title = label.replace(/^Открыть карточку[. ]*/u,"").trim();
      t.button.dataset.person = id;
      t.button.style.transform = `translate(${box.x}px,${box.y}px)`;
      t.tack.style.transform = `translate(${x}px,${y}px)`;
      t.thread.style.width = length + "px";
      t.thread.style.transform = `translate(${x}px,${y}px) rotate(${Math.atan2(sy-y,sx-x)}rad)`;
    }
    for (const t of tags) t.tag.hidden = !shown.has(t);
  }
  function refresh() {
    if (pending || (!(state.scale < 0.24) && host.hidden)) return;
    pending = true;
    requestAnimationFrame(draw);
  }
  viewport.addEventListener("scroll", refresh, {passive:true});
  new ResizeObserver(refresh).observe(viewport);
  if (document.fonts) document.fonts.ready.then(refresh);
  refresh();
  return refresh;
};
