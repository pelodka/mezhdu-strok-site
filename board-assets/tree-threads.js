/* A marriage bond has two printed rails. The registered centreline remains
   the geometry for the board's routing, selection, words and keyboard links. */
(() => {
  "use strict";
  const ink = document.getElementById("threads");
  if (!ink) return;
  const field = ink.closest("#canvas");
  const ns = "http://www.w3.org/2000/svg";
  const railsFor = new WeakMap();
  const point = (x,y) => x.toFixed(2) + " " + y.toFixed(2);

  function overviewScale() {
    if (!field.classList.contains("overview-scale")) return 0;
    return Math.max(.02,Number(field.style.getPropertyValue("--tree-scale")) || .12);
  }
  let scale = overviewScale();
  function doubleRule(path) {
    const d = path.getAttribute("d") || "";
    // Board marriages are routed as M/L polylines. Other shapes keep the
    // original single rule until their actual routing geometry is available.
    if (/[^ML\d\s,.-]/i.test(d)) return;
    const coordinates = d.match(/-?\d+(?:\.\d+)?/g) || [];
    const points = [];
    for (let i=0; i+1<coordinates.length; i+=2) {
      const x = Number(coordinates[i]), y = Number(coordinates[i+1]);
      const previous = points.at(-1);
      if (!previous || x!==previous.x || y!==previous.y) points.push({x,y});
    }
    if (points.length<2) return;
    const normals = [];
    let length = 0;
    for (let i=1; i<points.length; i++) {
      const dx = points[i].x-points[i-1].x, dy = points[i].y-points[i-1].y;
      const run = Math.hypot(dx,dy);
      normals.push({x:-dy/run,y:dx/run});
      length += run;
    }
    // Intersect adjacent offsets at each elbow so both rules follow the turn.
    const offsets = points.map((p,i)=>{
      const a = normals[Math.max(0,i-1)], b = normals[Math.min(normals.length-1,i)];
      const divisor = 1+a.x*b.x+a.y*b.y;
      return divisor<.2 ? b : {x:(a.x+b.x)/divisor,y:(a.y+b.y)/divisor};
    });
    let group = railsFor.get(path);
    if (!group) {
      group = document.createElementNS(ns,"g");
      group.setAttribute("class","marriage-rules");
      group.setAttribute("aria-hidden","true");
      group.append(document.createElementNS(ns,"path"),document.createElementNS(ns,"path"));
      railsFor.set(path,group);
      path.after(group);
    }
    // At a distance the physical gap on the paper would disappear. Hold the
    // two tracks apart in screen pixels once the couple spans enough pixels.
    const spread = scale ? 1.35/scale : 1.8;
    group.classList.toggle("overview-pair",Boolean(scale && length*scale>=5));
    [-spread,spread].forEach((side,index)=>{
      const rail = group.children[index];
      rail.setAttribute("d",points.map((p,i)=>(i?"L":"M")+point(p.x+offsets[i].x*side,p.y+offsets[i].y*side)).join(" "));
      rail.setAttribute("pathLength",length.toFixed(2));
    });
    copyWordGaps(path);
  }
  function copyWordGaps(path) {
    const rails=railsFor.get(path);
    if (!rails) return;
    const gaps=path.style.getPropertyValue("--word-gaps");
    if (gaps) rails.style.setProperty("--marriage-gaps",gaps);
    else rails.style.removeProperty("--marriage-gaps");
  }
  const board = field.closest(".board-frame");
  const cards = document.getElementById("cards");
  const locators = document.getElementById("map-labels");
  const questions = new Set((window.KINSHIP_BOARD?.clues || [])
    .filter(note => ["Open question", "Probable match"].includes(note.status))
    .map(note => note.id));
  const symbols = document.createElementNS(ns, "defs");
  function terminal(id, shape, hollow = false) {
    const marker = document.createElementNS(ns, "marker");
    marker.id = id;
    marker.setAttribute("viewBox", "0 0 16 16");
    marker.setAttribute("refX", "15");
    marker.setAttribute("refY", "8");
    marker.setAttribute("markerWidth", "15");
    marker.setAttribute("markerHeight", "15");
    marker.setAttribute("markerUnits", "userSpaceOnUse");
    marker.setAttribute("orient", "auto");
    const cut = document.createElementNS(ns, "path");
    cut.setAttribute("d", shape);
    cut.setAttribute("class", hollow ? "open-cut" : "arrow-cut");
    marker.append(cut);
    symbols.append(marker);
  }
  terminal("thread-child-cut", "M1 1 L15 8 L1 15 L5 8 Z");
  terminal("thread-question-cut", "M1.5 8 L8 2 L14.5 8 L8 14 Z", true);
  // The router also draws horizontal collectors and parent-to-junction feeders.
  // Only print an arrow when the registered child's paper actually meets the line.
  function markTerminals(paths) {
    if (!ink.contains(symbols)) ink.prepend(symbols);
    const boardRect = field.getBoundingClientRect();
    const zoom = boardRect.width / field.offsetWidth;
    if (!zoom) return;
    const childRects = new Map();
    for (const path of paths) {
      if (path.classList.contains("clue-thread")) {
        path.classList.toggle("question-thread", questions.has(path.dataset.to));
        continue;
      }
      if (!path.classList.contains("kin-parent") || path.classList.contains("kin-bus") || path.dataset.children) continue;
      const childId = path.dataset.to;
      if (!childRects.has(childId)) {
        const child = cards.querySelector(`.card[data-id="${CSS.escape(childId)}"]`);
        childRects.set(childId, child?.getBoundingClientRect());
      }
      const rect = childRects.get(childId);
      const end = (path.getAttribute("d") || "").match(/(-?[\d.]+)[,\s]+(-?[\d.]+)\s*$/);
      if (!rect || !end) continue;
      const x = boardRect.left + Number(end[1]) * zoom;
      const y = boardRect.top + Number(end[2]) * zoom;
      // The short distance between a feeder and a child row can be just five
      // board units. Keep the tolerance in board coordinates at tiny zooms.
      const tolerance = 0.6 * zoom + 0.002;
      path.classList.toggle("to-child-card", x >= rect.left - tolerance && x <= rect.right + tolerance &&
        (Math.abs(y - rect.top) <= tolerance || Math.abs(y - rect.bottom) <= tolerance));
    }
  }
  const pull = document.createElementNS(ns, "g");
  pull.classList.add("thread-pull");
  const noPull = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  // A short second impression leaves the physical edge under the pointer. A
  // shared family rail never sends an apparent signal across unrelated pins.
  function pullFrom(card, paths) {
    if (noPull.matches || !card) return;
    const bounds = ink.getBoundingClientRect(), rect = card.getBoundingClientRect();
    const zoom = bounds.width / field.offsetWidth;
    if (!zoom) return;
    const touches = p => {
      const x = bounds.left + p.x * zoom, y = bounds.top + p.y * zoom;
      return x >= rect.left - zoom && x <= rect.right + zoom &&
        y >= rect.top - zoom && y <= rect.bottom + zoom;
    };
    const drawn = new Set();
    for (const path of paths) {
      if (path.dataset.wordInk !== undefined || path.classList.contains("kin-bus")) continue;
      const length = path.getTotalLength();
      if (length < 16) continue;
      const start = touches(path.getPointAtLength(0));
      if (!start && !touches(path.getPointAtLength(length))) continue;
      const reach = Math.min(58, length);
      const steps = Math.ceil(reach / 3);
      const samples = [];
      for (let i = 0; i <= steps; i++) {
        const at = reach * i / steps;
        const p = path.getPointAtLength(start ? at : length - at);
        samples.push((i ? "L" : "M") + point(p.x, p.y));
      }
      const d = samples.join(" ");
      if (drawn.has(d)) continue;
      drawn.add(d);
      const stroke = document.createElementNS(ns, "path");
      stroke.setAttribute("d", d);
      stroke.setAttribute("pathLength", "1");
      pull.append(stroke);
    }
    if (pull.childElementCount) ink.append(pull);
  }
  const targets = ".card[data-id], .map-tag button[data-person]";
  let hovered = null;
  let focused = null;
  let selected = null;
  let frame = 0;
  let redraw = false;
  let marked = [];

  function schedule(redrawn = false) {
    redraw ||= redrawn;
    if (!frame) frame = requestAnimationFrame(markNeighbors);
  }
  function markNeighbors() {
    frame = 0;
    const target = hovered || focused;
    const overview = field.classList.contains("overview-scale");
    const valid = target && !field.classList.contains("following-thread") &&
      !target.closest("[hidden]") && target.matches(".map-tag button") === overview;
    const id = valid ? target.dataset.person || target.dataset.id : null;
    if (id === selected && !redraw) return;
    selected = id;
    redraw = false;
    for (const node of marked) node.removeAttribute("data-thread-proof");
    marked = [];
    delete field.dataset.threadProof;
    field.style.removeProperty("--thread-proof-ink");
    pull.replaceChildren();
    pull.remove();
    if (!id) return;

    const ref = CSS.escape(id);
    const paths = ink.querySelectorAll(`:scope > path:is([data-from="${ref}"],[data-to="${ref}"],[data-parents~="${ref}"],[data-children~="${ref}"])`);
    if (!paths.length) return;
    const endpoints = new Set([id]);
    for (const path of paths) {
      // The family rail is shared. Only its opposite side establishes a
      // neighbor; people grouped beside the selected pin are not endpoints.
      const parents = (path.dataset.parents || path.dataset.from).split(" ");
      const children = (path.dataset.children || path.dataset.to).split(" ");
      for (const other of parents.includes(id) ? children : parents) endpoints.add(other);
      path.dataset.threadProof = "";
      marked.push(path);
    }
    for (const card of cards.querySelectorAll(".card[data-id]")) {
      if (!endpoints.has(card.dataset.id)) continue;
      card.dataset.threadProof = card.dataset.id === id ? "origin" : "end";
      marked.push(card);
    }
    const origin = cards.querySelector('.card[data-thread-proof="origin"]');
    if (origin && !overview) {
      const pigment = getComputedStyle(origin).getPropertyValue("--branch-ink").trim();
      if (pigment) field.style.setProperty("--thread-proof-ink", pigment);
      pullFrom(origin, paths);
    }
    field.dataset.threadProof = id;
  }
  const targetAt = element => element?.closest?.(targets) || null;
  board.addEventListener("pointerover", event => {
    if (event.pointerType === "touch" || event.buttons) return;
    hovered = targetAt(event.target);
    schedule();
  });
  board.addEventListener("pointerout", event => {
    if (!hovered || hovered === targetAt(event.relatedTarget)) return;
    hovered = null;
    schedule();
  });
  board.addEventListener("pointerdown", () => {hovered = focused = null; schedule();});
  board.addEventListener("focusin", event => {
    focused = event.target.matches(":focus-visible") ? targetAt(event.target) : null;
    hovered = null;
    schedule();
  });
  board.addEventListener("focusout", () => {focused = null; schedule();});
  // Panning can give a focused overview label a different visible anchor.
  new MutationObserver(() => { if (hovered || focused) schedule(); })
    .observe(locators, {subtree:true, attributes:true, attributeFilter:["data-person","hidden"]});
  // Selection is inherited in CSS from the immediately preceding registered
  // path. Only actual changes of shape or word placement require JS.
  const observer=new MutationObserver(records=>{
    const shapes=new Set(), spacing=new Set(), terminals=new Set();
    for (const record of records) {
      if (record.type==="childList") {
        if (record.target!==ink) continue;
        if (selected && [...record.addedNodes, ...record.removedNodes].some(node => node.matches?.("path[data-from]"))) schedule(true);
        for (const node of record.addedNodes) {
          if (node.nodeType===1 && node.matches("path.kin-spouse")) shapes.add(node);
          if (node.matches?.("path.kin-parent,path.clue-thread")) terminals.add(node);
        }
      } else if (record.target.matches("path.kin-spouse")) {
        (record.attributeName==="d" ? shapes : spacing).add(record.target);
      } else if (record.attributeName === "d" && record.target.matches("path.kin-parent")) terminals.add(record.target);
    }
    shapes.forEach(doubleRule);
    spacing.forEach(copyWordGaps);
    if (terminals.size) markTerminals(terminals);
  });
  observer.observe(ink,{childList:true,attributes:true,subtree:true,attributeFilter:["d","style"]});
  ink.querySelectorAll("path.kin-spouse").forEach(doubleRule);
  markTerminals(ink.querySelectorAll("path.kin-parent,path.clue-thread"));
  new MutationObserver(()=>{
    if (selected || focused || hovered) schedule();
    const next=overviewScale();
    if (next===scale) return;
    scale=next;
    ink.querySelectorAll("path.kin-spouse").forEach(doubleRule);
  }).observe(field,{attributes:true,attributeFilter:["class","style"]});

  const key = document.querySelector(".tree-line-key");
  if (!key) return;
  const trigger = key.querySelector("summary");
  document.addEventListener("pointerdown",event=>{
    if (key.open && !key.contains(event.target)) key.open=false;
  });
  key.addEventListener("keydown",event=>{
    if (event.key==="Escape" && key.open) {
      event.preventDefault();key.open=false;trigger.focus();
    }
  });
})();
