"use strict";

(() => {
  const data = window.KINSHIP_BOARD;
  const cards = document.getElementById("cards");
  if (!data || !Array.isArray(data.people)) {
    const message = document.createElement("p");
    message.className = "noscript";
    message.textContent = "Не удалось загрузить семейное дерево. Обновите страницу.";
    cards.append(message);
    return;
  }

  const people = new Map(data.people.map(person => [person.id, person]));
  const clues = new Map(data.clues.map(clue => [clue.id, clue]));
  const searchHistory = [
    {title:"Исключённые версии", status:"Ruled out"},
    {title:"Без совпадения в проверенном источнике", status:"No match in source"}
  ];
  const archived = new Set(data.clues.filter(clue => searchHistory.some(group => group.status === clue.status)).map(clue => clue.id));
  const antonBranches = [
    {ink:"maryasov", title:"Марьясовы", ids:["P-0006","P-0022","P-0001"]},
    {ink:"myazin", title:"Мязины", ids:["P-0010","P-0005","P-0017","P-0015","P-0016","P-0014","P-0018"], childrenOf:["P-0015"]},
    {ink:"nesterenko", title:"Нестеренко", ids:["P-0003","P-0135","P-0136","P-0143","P-0009","P-0126","P-0127","P-0128"], childrenOf:["P-0136","P-0135"]},
    {ink:"karnaukh", title:"Карнаух", ids:["P-0007","P-0137","P-0144","P-0155","P-0151"], childrenOf:["P-0137"]},
    {ink:"fomichev", title:"Фомичевы и родные Татьяны", ids:["P-0023","P-0098","P-0124","P-0125"]}
  ];
  const relationships = data.relationships;
  const accountTypes = new Set(["schoolmate-of", "maternal-relative-of"]);
  const panel = document.getElementById("detail-panel");
  const panelContent = document.getElementById("panel-content");
  const backButton = document.getElementById("panel-back");
  const canvas = document.getElementById("canvas");
  const linksLayer = document.getElementById("threads");
  const viewport = document.getElementById("viewport");
  const extent = document.getElementById("extent");
  const baseWidth = 1960;
  const baseHeight = 1070;
  const familyIds = ["P-0001","P-0002","P-0084","P-0085"];
  const chartPeople = new Set(data.people.filter(person => person.onIrinaChart).map(person => person.id));
  const kovalchukIds = [...chartPeople].filter(id => people.get(id).surname === "Ковальчук");
  // Ink follows the nearest labelled branch on the registered tree. People outside
  // those connected families keep the archive ink. No new kinship edges are drawn.
  const branchInks = assignBranchInks();
  function assignBranchInks() {
    const inks = new Map(familyIds.map(id => [id,"family"]));
    const groups = [...antonBranches,
      {ink:"kolodkin", ids:["P-0012","P-0091","P-0100","P-0101","P-0011","P-0102"]},
      {ink:"shishov", ids:["P-0004","P-0024","P-0026","P-0061"]},
      {ink:"smirnov", ids:["P-0025","P-0028","P-0038",...kovalchukIds]},
      {ink:"korenkov", ids:["P-0086"]},
      {ink:"plokhov", ids:["P-0087","P-0088"]}
    ];
    const queue = [];
    for (const {ink,ids} of groups) {
      for (const id of ids) {
        if (inks.has(id) || !people.has(id)) continue;
        inks.set(id,ink);
        queue.push(id);
      }
    }
    for (const id of queue) {
      for (const other of relatives(id).keys()) {
        if (inks.has(other)) continue;
        inks.set(other,inks.get(id));
        queue.push(other);
      }
    }
    return inks;
  }
  function slot(id,x,y,width,tilt,style = "") { return {id,x,y,width,tilt,style}; }
  // These are preferred edges of the person card, never positions on the wall.
  const questionStyles = {};
  const facsimiles = {};
  const roles = {
    "P-0145":"Сестра Алексея Мязина", "P-0146":"Двоюродная сестра Галины",
    "P-0156":"Брат Лаврентия",
    "P-0153":"Сестра Лаврентия",
    "P-0154":"Сестра Лаврентия",
    "P-0155":"Сестра Акулины",
    "P-0151":"Брат Акулины", "P-0152":"Брат Лаврентия",
    "P-0147":"Брат Лаврентия", "P-0149":"Брат Лаврентия",
    "P-0148":"Брат Акулины", "P-0150":"Брат Акулины",
    "P-0144":"Прапрабабушка Антона",
    "P-0143":"Прапрабабушка Антона",
    "P-0001": "Отец Тимофея и Ильи", "P-0002": "Супруга Антона", "P-0003": "Бабушка Антона",
    "P-0004": "Бабушка Ирины", "P-0005": "Мать Антона", "P-0006": "Отец Антона",
    "P-0010": "Дед Антона", "P-0011": "Мать Ирины", "P-0012": "Дед Ирины",
    "P-0007":"Прабабушка Антона", "P-0008":"Из воспоминаний Антона", "P-0142":"Из рукописи Галины", "P-0009":"Сестра бабушки",
    "P-0126":"Сестра Надежды", "P-0127":"Дочь Надежды", "P-0128":"Внучка Надежды", "P-0129":"Родственник Антона по матери",
    "P-0013":"Брат деда", "P-0014":"Брат деда",
    "P-0015":"Прадед Антона", "P-0016":"Прабабушка Антона", "P-0017":"Прапрадед Антона",
    "P-0018":"Брат деда", "P-0019":"Брат деда", "P-0020":"Брат деда",
    "P-0021":"Сестра деда", "P-0022":"Брат Антона по отцу", "P-0161":"Мать Кирилла", "P-0023":"Отчим Антона",
    "P-0098":"Сестра Антона по матери", "P-0124":"Сын Александра Фомичева", "P-0125":"Племянница Антона",
    "P-0084":"Сын Антона и Ирины", "P-0085":"Сын Антона и Ирины"
  };
  // A find can appear in several records. Its own link opens the first one, with the paper unfolded.
  const finds = new Map([
    ["forge", {ids:["P-0017","P-0015","shikhan-forge"], title:"Кузница Андрея", create:() => window.FamilyForge.create()}],
    ["elena-press", {ids:["P-0011"], title:"Газетные вырезки", create:() => window.FamilySchoolPrint.createClippings()}],
    ["school", {ids:["P-0011"], title:"Школьный проект об английском чае", create:() => window.FamilySchoolPrint.create()}],
    ...window.FamilyStoryPrints.catalog.map(({key, people, title}) => [key, {
      ids: people, title, create: () => window.FamilyStoryPrints.create(key)
    }]),
  ]);
  const irinaButton = document.getElementById("locate-irina");
  const sectionSelect = document.getElementById("irina-sections");
  const readingLinks = {
    "P-0008": {title:"Другое упоминание имени", id:"P-0142", label:"Нэлли из рукописи Галины"},
    "P-0142": {title:"Другое упоминание имени", id:"P-0008", label:"Нелли из воспоминаний Антона"},
    "P-0123": {title:"На соседней карточке схемы", id:"P-0122", label:"Слева от фотографии ребёнка, кадры 5 и 15"},
    "P-0122": {title:"На соседнем кадре схемы", id:"P-0123", label:"Подпись на кадре 5"}
  };
  const directAncestors = new Map();
  const irinaGroups = [];
  const state = {scale:1, worldWidth:baseWidth, worldHeight:baseHeight, view:"home", materials:false, indexQuery:"", group:[], groupIndex:0, branchTitle:"", highlighted:new Set()};
  const renderedNodes = new Map();
  const wordThreads = window.FamilyWordThreads?.make({canvas,linksLayer,people,relationships,renderedNodes});
  let drawRequest = 0;
  let treeBounds;
  let refreshOverview;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const forcedColors = window.matchMedia("(forced-colors: active)");
  const mapLabels = document.getElementById("map-labels");
  let sheetOpener;
  let flight = 0;
  let overviewStrike;
  let sheetPull;
  let impression;
  let closePending = false;
  let animateNext = false;
  let trail = [];
  let trailStep = 0;
  const trailBar = document.getElementById("trail-bar");
  let materialHeight;
  const layerButton = document.getElementById("material-layer");
  function element(tag, className, content) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (content != null) item.textContent = content;
    return item;
  }
  function button(label, className, onClick) {
    const item = element("button", className, label);
    item.type = "button";
    item.addEventListener("click", onClick);
    return item;
  }
  function relatives(id, fromAccounts = false) {
    const found = new Map();
    for (const relation of relationships) {
      if (accountTypes.has(relation.type) !== fromAccounts) continue;
      if (relation.from !== id && relation.to !== id) continue;
      const relative = relation.from === id ? relation.to : relation.from;
      if (people.has(relative) && !found.has(relative)) found.set(relative, relation);
    }
    return found;
  }
  function relationLabel(relation, currentId) {
    const outward = relation.from === currentId;
    const labels = {
      "stepfather-of": outward ? "Пасынок" : "Отчим",
      "parent-of": outward ? "Ребёнок" : "Родитель",
      "grandmother-of": outward ? "Внук или внучка" : "Бабушка",
      "grandfather-of": outward ? "Внук или внучка" : "Дед",
      "spouse-of": "Супруги", "sibling-of": "Брат или сестра", "half-sibling-of": "Общий родитель",
      "second-cousin-of": "Троюродное родство",
      "schoolmate-of": "Учились в одной школе в Бугуруслане",
      "maternal-relative-of": "Родство по материнской линии Антона"
    };
    return labels[relation.type] || "Родственная связь";
  }
  // Match current descriptive labels so a newly identified name appears automatically.
  const pinNames = new Map([
    ["Младшая сестра Виктора Мязина", "Имя неизвестно"],
    ["Валентина, жена Виктора Мязина", "Валентина"],
    ["Константин, сын Виктора Мязина", "Константин"],
    ["Второй сын Виктора Мязина", "Имя неизвестно"],
    ["Нина, дочь Василия Мязина", "Нина"],
    ["Надежда, сестра Алексея Мязина", "Надежда"],
    ["Карнаух, дед Пика", "Карнаух «Пика»"]
  ]);
  function displayName(person) {
    return person.name.replace(/\s*\([^)]*\)\s*$/u, "").trim();
  }
  function printedName(person, tag, className, full = false) {
    const base = displayName(person);
    const title = full ? person.name : base;
    const node = element(tag, className, title);
    if (person.surname && base.endsWith(" " + person.surname)) {
      const surname = element("span", "name-surname", person.surname);
      surname.style.setProperty("--surname-length", person.surname.length);
      const given = base.slice(0, -person.surname.length);
      node.replaceChildren(full ? element("span", "name-given", given) : given, surname);
      if (title.length > base.length) node.append(element("span", "name-qualifier", title.slice(base.length)));
    }
    return node;
  }
  function personRole(person) {
    if (roles[person.id]) return roles[person.id];
    if (directAncestors.has(person.id)) return "Предок Ирины";
    return chartPeople.has(person.id) ? "Семейная схема" : "Родственник";
  }
  function photoElement(person, isDetail = false) {
    const portrait = person.portrait;
    const wrapper = element(isDetail ? "figure" : "span", isDetail ? "detail-photo" : "image-area");
    wrapper.classList.add("source-portrait", portrait.fullImage ? "published-portrait" : "family-portrait");
    const image = element("img");
    image.src = portrait.src;
    image.alt = portrait.alt;
    const original = portrait.albumImage || portrait.fullImage;
    if (isDetail && original) {
      const view = element("a", "portrait-view");
      view.href = original;
      view.target = "_blank";
      view.rel = "noopener";
      view.title = "Открыть фотографию крупнее";
      view.append(image);
      wrapper.append(view);
    } else {
      wrapper.append(image);
    }
    const caption = element(isDetail ? "figcaption" : "span", isDetail ? "" : "image-note");
    caption.append(element("span", "portrait-credit", isDetail ? portrait.credit : portrait.label || "Семейный архив"));
    wrapper.append(caption);
    return wrapper;
  }
  function personImprint(person) {
    const record = element("div", "person-imprint");
    if (person.portrait) record.append(photoElement(person, true));
    const facts = element("dl", "facts");
    for (const [label, value] of [["Рождение", person.birth], ["Смерть", person.death], ["Места", person.places]]) {
      if (!value) continue;
      const line = element("div");
      line.append(element("dt", "fact-dt", label), element("dd", "fact-dd", value));
      facts.append(line);
    }
    if (facts.childElementCount) record.append(facts);
    return record.childElementCount ? record : null;
  }
  function statusText(clue) {
    return clue.statusLabel || data.statusLabels?.[clue.status] || "Материал исследования";
  }
  function pinCard(item, index) {
    const person = people.get(item.id);
    const clue = clues.get(item.id);
    if (!person && !clue) return null;
    const pinName = person && pinNames.get(person.name);
    const pinPerson = pinName ? {...person, name: pinName} : person;
    const photo = person && item.style === "photo" && person.portrait;
    let className = "card ";
    className += person ? (photo ? "photo-card" : "person-card") : "sticky-card";
    if (item.style === "lead") className += " lead-person";
    if (item.style === "family") className += " family-member";
    if (item.style === "elder" || item.id === "P-0017") className += " elder";
    if (item.style === "document") className += " document";
    if (clue?.status === "Open question") className += " open-question";
    if (clue?.status === "Family account") className += " family-account";
    if (clue && index % 2 === 0) className += " alt-paper";
    if (clue?.status === "Ruled out") className += " rejected";
    if (clue?.status === "No match in source") className += " unsuccessful";
    const card = button(null, className, event => navigate(item.id, event.currentTarget));
    card.dataset.id = item.id;
    if (person) card.dataset.printBranch = branchInks.get(person.id) || "archive";
    if (person?.surname) card.dataset.surnameInitial = Array.from(person.surname)[0];
    if (clue?.status === "Open question" && clue.people.length) card.dataset.attachedTo = clue.people[0];
    card.style.setProperty("--x", item.x + "px");
    card.style.setProperty("--y", item.y + "px");
    card.style.setProperty("--w", item.width + "px");
    card.style.setProperty("--tilt", item.tilt + "deg");
    card.setAttribute("aria-label", pinPerson ? "Открыть карточку. " + pinPerson.name : "Открыть зацепку. " + clue.title + ". " + statusText(clue));
    card.setAttribute("aria-haspopup", "dialog");
    if (photo) card.append(photoElement(person));
    if (facsimiles[item.id]) {
      const image = element("img","facsimile");
      image.src = facsimiles[item.id].src;
      image.alt = facsimiles[item.id].alt;
      const crop = element("span","facsimile-window");
      crop.append(image);card.append(crop);
    }
    const copy = element("span", photo ? "photo-copy" : "card-copy");
    if (person) {
      if (person.portrait && !photo) {
        card.classList.add("has-portrait-thumb");
        const thumb = element("img","portrait-thumb");
        thumb.src = person.portrait.src;
        thumb.alt = person.portrait.alt;
        thumb.title = person.portrait.credit;
        copy.append(thumb);
      }
      copy.append(printedName(pinPerson, "span", "card-title"));
      if (item.style === "family") {
        const year = person.birth?.match(/\b\d{4}\b/u)?.[0];
        if (year) copy.append(element("span","family-year",year));
      }
      if (item.style !== "family") {
        const dates = [person.birth && "Род. " + person.birth];
        if (chartPeople.has(person.id) && !roles[person.id] && person.death) dates.push("Ум. " + person.death);
        const printedDates = dates.filter(Boolean).join(" · ");
        if (printedDates) copy.append(element("span", "chart-dates", printedDates));
      }
    } else {
      copy.append(element("span", "status", statusText(clue)));
      copy.append(element("span", "card-title", clue.title));
      // The pin carries its title and status. Its evidence and full wording live in the drawer.
    }
    const pin = element("span", "pin");
    pin.setAttribute("aria-hidden", "true");
    card.append(copy, pin);
    return card;
  }
  function drawThreads() {
    drawRequest = 0;
    linksLayer.replaceChildren();
    document.getElementById("thread-tips").replaceChildren();
    if (!canvas.clientWidth || renderedNodes.size < 2) return;

    const bounds = canvas.getBoundingClientRect();
    const scale = bounds.width / canvas.offsetWidth;
    const boxes = new Map();
    const rows = new Map();
    for (const [id, node] of renderedNodes) {
      if (node.hidden || !node.offsetWidth) continue;
      const rect = node.getBoundingClientRect();
      const left = (rect.left - bounds.left) / scale;
      const top = (rect.top - bounds.top) / scale;
      const box = {id, left, top, right:left + rect.width / scale, bottom:top + rect.height / scale,
        cx:left + rect.width / scale / 2, cy:top + rect.height / scale / 2, row:node.offsetTop};
      boxes.set(id, box);
      if (!people.has(id)) continue;
      const row = rows.get(box.row) || {top:Infinity, bottom:-Infinity};
      row.top = Math.min(row.top, box.top);
      row.bottom = Math.max(row.bottom, box.bottom);
      rows.set(box.row, row);
    }
    // The story controls share the board coordinate system with the family pins.
    const storyBoxes = [];
    for (const pin of cards.querySelectorAll(".tree-story-pin[data-owner]")) {
      if (!pin.offsetWidth || getComputedStyle(pin).visibility === "hidden") continue;
      const rect = pin.getBoundingClientRect();
      storyBoxes.push({
        left:(rect.left - bounds.left) / scale, right:(rect.right - bounds.left) / scale,
        top:(rect.top - bounds.top) / scale, bottom:(rect.bottom - bounds.top) / scale
      });
    }
    const obstacles = [...boxes.values(), ...storyBoxes];
    const knot = document.getElementById("family-knot");
    knot.hidden = true;
    const orderedRows = [...rows.keys()].sort((a,b) => a-b);
    function free(a, b) {
      if (a.x === b.x && a.y === b.y) return true;
      const x1 = Math.min(a.x,b.x), x2 = Math.max(a.x,b.x);
      const y1 = Math.min(a.y,b.y), y2 = Math.max(a.y,b.y);
      return !obstacles.some(box => x1 < box.right - .1 && x2 > box.left + .1 &&
        y1 < box.bottom - .1 && y2 > box.top + .1);
    }
    function clearPath(points) {
      return points.slice(1).every((end, i) => free(points[i], end));
    }
    // Try the direct elbow, then use a free passage beside a card or between levels.
    function route(a, b) {
      if ((a.x === b.x || a.y === b.y) && free(a,b)) return [a,b];
      const elbows = [[a,{x:a.x,y:b.y},b], [a,{x:b.x,y:a.y},b]];
      const short = elbows.find(clearPath);
      if (short) return short;
      const middleX = (a.x+b.x)/2, middleY = (a.y+b.y)/2;
      const options = [];
      for (const x of new Set([middleX,...obstacles.flatMap(box => [box.left-6,box.right+6])])) {
        options.push({cost:Math.abs(x-a.x)+Math.abs(x-b.x)+Math.abs(a.y-b.y), path:[a,{x,y:a.y},{x,y:b.y},b]});
      }
      for (const y of new Set([middleY,...obstacles.flatMap(box => [box.top-6,box.bottom+6])])) {
        options.push({cost:Math.abs(y-a.y)+Math.abs(y-b.y)+Math.abs(a.x-b.x), path:[a,{x:a.x,y},{x:b.x,y},b]});
      }
      return options.sort((u,v) => u.cost-v.cost).find(option => clearPath(option.path))?.path;
    }
    function draw(points, fromIds, toIds, kind, curve) {
      if (!points?.length) return;
      const path = document.createElementNS("http://www.w3.org/2000/svg","path");
      path.setAttribute("d", curve || points.map((p,i) => (i ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1)).join(" "));
      path.setAttribute("class", kind);
      path.dataset.from = fromIds[0];
      path.dataset.to = toIds[0];
      if (fromIds.length > 1) path.dataset.parents = fromIds.join(" ");
      if (toIds.length > 1) path.dataset.children = toIds.join(" ");
      linksLayer.append(path);
    }

    // Reserve separate tracks for unrelated families when their spans overlap.
    const tracks = [];
    function lane(lo, hi, x1, x2) {
      const mid = (lo+hi)/2, half = Math.max(0,(hi-lo)/2-4);
      const candidates = [mid];
      for (let gap=7;gap<=half;gap+=7) candidates.push(mid-gap,mid+gap);
      const l = Math.min(x1,x2), r = Math.max(x1,x2);
      const clear = candidates.filter(y => free({x:l,y},{x:r,y}));
      const y = clear.find(y => tracks.every(t => Math.abs(t.y-y) >= 6 || t.r+5 < l || t.l-5 > r)) ?? clear[0] ?? mid;
      tracks.push({l,r,y});
      return y;
    }
    function rowSpace(box, below) {
      const i = orderedRows.indexOf(box.row);
      if (i < 0) return below ? [box.bottom+5,box.bottom+28] : [box.top-28,box.top-5];
      const row = rows.get(box.row);
      const neighbor = rows.get(orderedRows[i+(below ? 1 : -1)]);
      if (below) return [row.bottom+5, neighbor ? neighbor.top-5 : row.bottom+35];
      return [neighbor ? neighbor.bottom+5 : row.top-35, row.top-5];
    }
    function edge(box, below, fraction = .5) {
      const y = below ? box.bottom : box.top;
      const choices = [fraction,.35,.65,.2,.8,.1,.9].map(value => box.left+(box.right-box.left)*value);
      const x = choices.find(x => obstacles.every(o => o.id === box.id || x <= o.left || x >= o.right || y <= o.top || y >= o.bottom));
      return {x:x ?? choices[0], y};
    }
    // A long link first leaves each card's own rank, so it can follow an aisle past intervening ranks.
    function connect(a, b, kind) {
      if (!a || !b) return;
      const same = a.row === b.row;
      if (same && kind.includes("kin-spouse")) {
        const [l,r] = a.cx<b.cx ? [a,b] : [b,a];
        const y = (Math.max(l.top,r.top)+Math.min(l.bottom,r.bottom))/2;
        const across = [{x:l.right,y},{x:r.left,y}];
        if (free(...across)) {draw(across,[a.id],[b.id],kind);return;}
      }
      const belowA = a.cy<b.cy && !same, belowB = b.cy<a.cy && !same;
      const start = edge(a,belowA), end = edge(b,belowB);
      const first = lane(...rowSpace(a,belowA),start.x,end.x);
      const last = same ? first : lane(...rowSpace(b,belowB),start.x,end.x);
      const p = {x:start.x,y:first}, q = {x:end.x,y:last};
      const path1=route(start,p), path2=route(p,q), path3=route(q,end);
      const path = path1 && path2 && path3 ? [...path1,...path2.slice(1),...path3.slice(1)] : route(start,end);
      draw(path,[a.id],[b.id],kind);
    }

    const parentIds = new Map();
    for (const relation of relationships) {
      if (relation.type !== "parent-of") continue;
      if (!parentIds.has(relation.to)) parentIds.set(relation.to,new Set());
      parentIds.get(relation.to).add(relation.from);
    }
    const families = new Map();
    for (const [childId, registered] of parentIds) {
      const child = boxes.get(childId);
      if (!child) continue;
      // Keep children from different unions distinct even when a parent is outside the view.
      const all = [...registered].sort();
      const parents = all.map(id => boxes.get(id)).filter(Boolean);
      if (!parents.length) continue;
      const key = all.join(" ") + "/" + child.row;
      if (!families.has(key)) families.set(key,{parents,children:[]});
      families.get(key).children.push(child);
    }
    const unions = new Map();
    for (const family of families.values()) {
      for (const parent of family.parents) {
        if (!unions.has(parent.id)) unions.set(parent.id,[]);
        unions.get(parent.id).push(family);
      }
    }
    for (const family of families.values()) {
      const {parents,children} = family;
      if (!parents.every(p => p.row < children[0].row)) {
        for (const p of parents) for (const c of children) connect(p,c,"family-thread kin-parent");
        continue;
      }
      const parentsHere = parents.map(box => {
        const own = unions.get(box.id);
        const fraction = own.length === 1 ? .5 : .27+.46*own.indexOf(family)/(own.length-1);
        return {id:box.id,...edge(box,true,fraction)};
      });
      const childrenHere = children.map(box => ({id:box.id,...edge(box,false)}));
      const ports = [...parentsHere,...childrenHere];
      const x1 = Math.min(...ports.map(p=>p.x)), x2 = Math.max(...ports.map(p=>p.x));
      const y = lane(...rowSpace(children[0],false),x1,x2);
      const from = parents.map(p=>p.id), to = children.map(c=>c.id);
      // One visible knot joins the four central cards. The paths carry only the
      // parent and child links present in this family in the register.
      if (parents.length === 2 && children.length === 2 &&
          familyIds.slice(0,2).every(id=>from.includes(id)) && familyIds.slice(2).every(id=>to.includes(id))) {
        const top = Math.max(...parentsHere.map(p=>p.y)), bottom = Math.min(...childrenHere.map(c=>c.y));
        const joint = {x:(x1+x2)/2,y:(top+bottom)/2};
        const clear = !obstacles.some(o=>!familyIds.includes(o.id) && o.right>x1 && o.left<x2 && o.bottom>top && o.top<bottom);
        if (clear && bottom-top>48) {
          const spring = (bottom-top)*.28;
          for (const p of parentsHere)
            draw([p,joint],[p.id],to,"family-thread kin-parent central-cord",
              `M ${p.x} ${p.y} C ${p.x} ${p.y+spring} ${joint.x} ${joint.y-spring*.6} ${joint.x} ${joint.y}`);
          for (const c of childrenHere)
            draw([joint,c],from,[c.id],"family-thread kin-parent central-cord",
              `M ${joint.x} ${joint.y} C ${joint.x} ${joint.y+spring*.6} ${c.x} ${c.y-spring} ${c.x} ${c.y}`);
          knot.hidden = false;
          knot.style.left = joint.x+"px"; knot.style.top = joint.y+"px";
          continue;
        }
      }
      // A single horizontal bus is shared only by registered children of this exact parent set.
      const stops = [...new Set(ports.map(p=>p.x))].sort((a,b) => a-b);
      for (let i=1;i<stops.length;i++) {
        draw(route({x:stops[i-1],y},{x:stops[i],y}),from,to,"family-thread kin-parent kin-bus");
      }
      for (const p of parentsHere) draw(route(p,{x:p.x,y}),[p.id],to,"family-thread kin-parent");
      for (const c of childrenHere) draw(route({x:c.x,y},c),from,[c.id],"family-thread kin-parent");
    }

    const relationStyles = {
      "spouse-of": "family-thread kin-spouse",
      "second-cousin-of": "family-thread kin-secondary kin-cousin"
    };
    for (const r of relationships) {
      if (r.type === "parent-of") continue;
      const kind = accountTypes.has(r.type) ? "family-thread kin-secondary account-thread" :
        relationStyles[r.type] || "family-thread kin-secondary";
      connect(boxes.get(r.from),boxes.get(r.to),kind);
    }
    for (const clue of data.clues) {
      const note = boxes.get(clue.id);
      if (!note) continue;
      for (const id of clue.people) {
        const owner = boxes.get(id);
        if (!owner) continue;
        // A question attached to the edge already has its tack physically on its owner's card.
        if (renderedNodes.get(clue.id).dataset.attachedTo === id &&
            Math.min(note.right,owner.right) > Math.max(note.left,owner.left) &&
            Math.min(note.bottom,owner.bottom) > Math.max(note.top,owner.top)) continue;
        connect(owner,note,"clue-thread");
      }
    }
    if (state.highlighted.size) highlight(state.highlighted);
    wordThreads?.index(boxes, storyBoxes);
  }

  function requestThreads() {
    if (!drawRequest) drawRequest = requestAnimationFrame(drawThreads);
  }
  window.addEventListener("family:story-layout", () => {
    if (state.materials) positionQuestions();
    requestThreads();
  });
  function overlap(a, b, margin = 0) {
    return Math.max(0, Math.min(a.right, b.right + margin) - Math.max(a.left, b.left - margin)) *
      Math.max(0, Math.min(a.bottom, b.bottom + margin) - Math.max(a.top, b.top - margin));
  }
  function positionQuestions() {
    const scale = canvas.getBoundingClientRect().width / state.worldWidth;
    const occupied = [...renderedNodes.values()].filter(card => !card.dataset.attachedTo && !card.hidden);
    occupied.push(...cards.querySelectorAll(".district:not([hidden]), .tree-story-pin[data-owner]:not([hidden])"));
    const notes = [...renderedNodes.values()].filter(card => card.dataset.attachedTo);
    for (const note of notes) {
      if (note.hidden) continue;
      const owner = renderedNodes.get(note.dataset.attachedTo);
      const anchor = owner.querySelector('.question-anchor');
      const pin = note.querySelector('.pin');
      const title = owner.querySelector('.card-title').getBoundingClientRect();
      const otherCards = occupied.filter(card => card !== owner).map(card => card.getBoundingClientRect());
      const wall = canvas.getBoundingClientRect();
      const preferred = questionStyles[note.dataset.id]?.edge || "right";
      const edges = [...new Set([preferred, "right", "left", "bottom", "top"])];
      let best;
      for (const edge of edges) {
        const side = edge === "left" || edge === "right";
        for (const fraction of [.75, .25, .5]) {
          // The marker belongs to the rotated person card. The tack belongs to the
          // separately rotated note. Align their screen centres after both rotations.
          anchor.style.left = side ? (edge === "left" ? "6px" : "calc(100% - 6px)") : (fraction * 100) + "%";
          anchor.style.top = side ? (fraction * 100) + "%" : (edge === "top" ? "7px" : "calc(100% - 7px)");
          const pinLeft = side ? (edge === "left" ? "calc(100% - 8px)" : "8px") : (fraction * 100) + "%";
          const pinTop = edge === "top" ? "calc(100% - 16px)" : "3px";
          note.style.setProperty("--pin-left",pinLeft);
          note.style.setProperty("--pin-top",pinTop);
          note.style.setProperty("--x","0px");
          note.style.setProperty("--y","0px");
          const target = anchor.getBoundingClientRect();
          const tack = pin.getBoundingClientRect();
          const x = (target.x - tack.x - tack.width / 2) / scale;
          const y = (target.y - tack.y - tack.height / 2) / scale;
          note.style.setProperty("--x",x + "px");
          note.style.setProperty("--y",y + "px");
          const box = note.getBoundingClientRect();
          if (box.left < wall.left + 6 * scale || box.right > wall.right - 6 * scale || box.top < wall.top + 6 * scale) continue;
          const score = otherCards.reduce((total, rect) => total + overlap(box,rect,14 * scale),0) +
            overlap(box,title) * 2;
          if (!best || score < best.score) best = {score,x,y,pinLeft,pinTop};
          if (score === 0) break;
        }
        if (best?.score === 0) break;
      }
      if (best) {
        note.style.setProperty("--x",best.x + "px");
        note.style.setProperty("--y",best.y + "px");
        note.style.setProperty("--pin-left",best.pinLeft);
        note.style.setProperty("--pin-top",best.pinTop);
      }
      occupied.push(note);
      state.worldHeight = Math.max(state.worldHeight,(note.getBoundingClientRect().bottom-wall.top)/scale+20);
    }
    canvas.style.height = state.worldHeight + "px";
  }
  function prepareIrinaGroups() {
    const generations = new Map();
    const queue = ["P-0002"];
    directAncestors.set("P-0002",0);
    for (let i = 0; i < queue.length; i++) {
      const child = queue[i];
      for (const relation of relationships) {
        if (relation.to !== child) continue;
        const distance = {"parent-of":1, "grandmother-of":2, "grandfather-of":2}[relation.type];
        if (!distance) continue;
        const depth = directAncestors.get(child) + distance;
        if ((directAncestors.get(relation.from) ?? Infinity) <= depth) continue;
        directAncestors.set(relation.from,depth);
        queue.push(relation.from);
      }
    }
    for (const [id, depth] of directAncestors) {
      if (depth === 0) continue;
      if (!generations.has(depth)) generations.set(depth,[]);
      generations.get(depth).push(id);
    }
    const labels = ["","Родители","Бабушки и дедушки","Прабабушки и прадедушки","Прапрабабушки и прапрадедушки"];
    for (const [depth, ids] of [...generations].sort((a,b)=>a[0]-b[0])) {
      irinaGroups.push({title:labels[depth] || `На ${depth} поколений старше Ирины`, ids, depth});
    }
    // Side branches form connected families after the direct line is set aside.
    // A source can also show names whose link to the direct line remains unresolved.
    const remaining = new Set([...chartPeople].filter(id => !familyIds.includes(id) && !directAncestors.has(id)));
    const kovalchuks = kovalchukIds.filter(id => remaining.delete(id));
    if (kovalchuks.length) irinaGroups.push({title:"Ковальчуки", ids:kovalchuks});
    const smallerFamilies = [];
    const unlinked = [];
    for (const first of remaining) {
      const component = [first];
      remaining.delete(first);
      let relativeOnChart;
      for (const id of component) {
        for (const other of relatives(id).keys()) {
          if (directAncestors.has(other)) relativeOnChart ??= id;
          if (remaining.delete(other)) component.push(other);
        }
      }
      if (!relativeOnChart) {
        unlinked.push(...component.filter(id=>chartPeople.has(id)));
      } else if (component.length <= 2) {
        smallerFamilies.push(...component);
      } else {
        const person = people.get(relativeOnChart);
        irinaGroups.push({title:displayName(person) + " и родные", ids:component});
      }
    }
    if (smallerFamilies.length) irinaGroups.push({title:"Другие родственники Ирины", ids:smallerFamilies});
    if (unlinked.length) irinaGroups.push({title:"Место в родословной уточняется", ids:unlinked});
    const branchIds = new Set(irinaGroups.flatMap(group=>group.ids));
    const notes = data.clues.filter(clue=>!archived.has(clue.id) && clue.status !== "Open question" && clue.people.some(id=>branchIds.has(id)));
    if (notes.length) irinaGroups.push({title:"Источники и зацепки", ids:notes.map(clue=>clue.id)});
  }
  function addStrip(label,x,y,className,onClick) {
    const strip = onClick ? button(label,className,onClick) : element("span",className,label);
    strip.style.left = x + "px";
    strip.style.top = y + "px";
    cards.append(strip);
  }
  function addPin(item,index) {
    const card = pinCard(item,index);
    cards.append(card);
    renderedNodes.set(item.id,card);
    return card;
  }
  function fillIrinaMenu() {
    const overview = element("option","","Все поколения ветви");
    overview.value = "all";
    sectionSelect.append(overview);
    let category;
    irinaGroups.forEach((group,index) => {
      const label = group.depth ? "Поколения" : "Боковые ветви и материалы";
      if (category?.label !== label) {
        category = element("optgroup");
        category.label = label;
        sectionSelect.append(category);
      }
      const option = element("option","",group.title);
      option.value = String(index);
      category.append(option);
    });
  }
  function setMaterials(visible) {
    state.materials = visible;
    layerButton?.setAttribute("aria-pressed",String(visible));
    for (const node of cards.querySelectorAll(".sticky-card, .material-heading")) node.hidden = !visible;
    state.worldHeight = visible ? materialHeight : treeBounds.height;
    canvas.style.height = state.worldHeight + "px";
    if (visible) positionQuestions();
    resizeExtent(state.scale);
    requestThreads();
  }
  function renderWall() {
    prepareIrinaGroups();
    fillIrinaMenu();
    treeBounds = window.KinshipLayout.build({people, relationships, familyIds});
    state.worldWidth = treeBounds.width;
    state.worldHeight = treeBounds.height;
    canvas.style.width = state.worldWidth + "px";
    canvas.style.height = state.worldHeight + "px";
    const tilts = [-.9,.55,-.35,.85,.15];
    let index = 0;
    for (const [id,place] of treeBounds.positions) {
      const person = people.get(id);
      const central = familyIds.includes(id);
      const style = central ? "family" : person.portrait && ["P-0006","P-0010"].includes(id) ? "photo" : "";
      const card = addPin(slot(id,place.x,place.y,central ? 224 : 210,tilts[index % tilts.length],style),index++);
      card.dataset.generation = place.generation;
      card.dataset.component = place.component;
    }
    const unplaced = treeBounds.components.find(component => !component.connectedToFamily);
    if (unplaced) addStrip("Из семейных рассказов и схем",unplaced.left,unplaced.top-48,"district");
    const documents = data.clues.filter(clue => !archived.has(clue.id) && clue.status !== "Open question");
    const left = Math.min(...familyIds.map(id => treeBounds.positions.get(id).x));
    const perRow = Math.max(1,Math.min(7,Math.floor((state.worldWidth-left-50)/250)));
    addStrip("Семейные документы",left,treeBounds.height+20,"district material-heading");
    documents.forEach((clue,i) => {
      addPin(slot(clue.id,left+(i%perRow)*250,treeBounds.height+85+Math.floor(i/perRow)*195,195,tilts[i%tilts.length],facsimiles[clue.id] ? "document" : ""),i);
    });
    materialHeight = treeBounds.height + 100 + Math.ceil(documents.length/perRow)*195;
    for (const clue of data.clues.filter(item => item.status === "Open question")) {
      const owner = renderedNodes.get(clue.people[0]);
      if (!owner.querySelector(".question-anchor")) owner.append(element("span","question-anchor"));
      const {width,tilt} = questionStyles[clue.id] || {width:165,tilt:2};
      addPin(slot(clue.id,0,0,width,tilt),index++);
    }
    setMaterials(false);
  }

  function fittedScale() {
    return Math.min(viewport.clientWidth/state.worldWidth,viewport.clientHeight/state.worldHeight,2);
  }
  function resizeExtent(scale) {
    state.scale = Math.max(Math.min(.08,fittedScale()),Math.min(2.5,scale));
    const width = Math.max(viewport.clientWidth,Math.ceil(state.worldWidth*state.scale));
    const height = Math.max(viewport.clientHeight,Math.ceil(state.worldHeight*state.scale));
    extent.style.width = width + "px";
    extent.style.height = height + "px";
    canvas.style.left = Math.max(0,(width-state.worldWidth*state.scale)/2) + "px";
    canvas.style.top = Math.max(0,(height-state.worldHeight*state.scale)/2) + "px";
    canvas.style.transform = "scale(" + state.scale + ")";
    canvas.style.setProperty("--tree-scale",state.scale);
    const miniature = state.scale < .24;
    if (canvas.classList.contains("overview-scale") !== miniature) {
      canvas.classList.toggle("overview-scale",miniature);
      // The visible branch locators carry keyboard navigation at this scale.
      for (const pin of renderedNodes.values()) {
        if (miniature) pin.tabIndex = -1;
        else pin.removeAttribute("tabindex");
      }
    }
    wordThreads?.zoom(state.scale);
    refreshOverview?.();
    document.getElementById("magnification").textContent = Math.round(state.scale*100) + "%";
    document.getElementById("zoom-out").disabled = state.scale <= Math.min(fittedScale(),.1);
    document.getElementById("zoom-in").disabled = state.scale >= 2.49;
  }
  function worldAt(screenX,screenY) {
    return {x:(viewport.scrollLeft+screenX-canvas.offsetLeft)/state.scale,
      y:(viewport.scrollTop+screenY-canvas.offsetTop)/state.scale};
  }
  function anchorAt(point,x=viewport.clientWidth/2,y=viewport.clientHeight/2) {
    viewport.scrollLeft = canvas.offsetLeft + point.x*state.scale-x;
    viewport.scrollTop = canvas.offsetTop + point.y*state.scale-y;
  }
  function zoom(scale,x=viewport.clientWidth/2,y=viewport.clientHeight/2,anchor=worldAt(x,y)) {
    stopFlight();
    state.view = "custom";
    resizeExtent(Math.max(fittedScale()*.78,scale));
    anchorAt(anchor,x,y);
  }
  function highlight(ids) {
    state.highlighted = new Set(ids);
    for (const [id,card] of renderedNodes) card.classList.toggle("highlighted",state.highlighted.has(id));
    const familyView = state.highlighted.size === familyIds.length && familyIds.every(id=>state.highlighted.has(id));
    const gleams = document.getElementById("thread-tips");
    gleams.replaceChildren();
    for (const path of linksLayer.querySelectorAll("[data-from]")) {
      const from = (path.dataset.parents || path.dataset.from).split(" ");
      const to = (path.dataset.children || path.dataset.to).split(" ");
      const first = from.some(id=>state.highlighted.has(id)), last = to.some(id=>state.highlighted.has(id));
      path.classList.toggle("highlighted-thread",familyView ? first && last : first || last);
      const joins = (a,b) => (from.includes(a) && to.includes(b)) || (from.includes(b) && to.includes(a));
      path.classList.toggle("on-trail",trail.some((id,i)=>i>0 && joins(trail[i-1],id)));
      const currentEdge = trailStep>0 && joins(trail[trailStep-1],trail[trailStep]);
      path.classList.toggle("trail-step",currentEdge);
      if (currentEdge && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const light = document.createElementNS("http://www.w3.org/2000/svg","path");
        light.setAttribute("class","running-fibre");
        light.setAttribute("d",path.getAttribute("d"));
        light.setAttribute("pathLength","1");
        light.style.animationDirection = from.includes(trail[trailStep-1]) ? "normal":"reverse";
        gleams.append(light);
      }
    }
    wordThreads?.select();
  }
  // A short second impression lands at the same coordinates as the ink on the pin.
  // The marks live outside the card so photos, names and pointer targets stay clear.
  function settleFrame(arrivalPin) {
    if (reducedMotion.matches || forcedColors.matches || panel.open) return;
    if (!arrivalPin && state.view === "all") {
      const labels = mapLabels.querySelectorAll(".map-tag:not([hidden]) button");
      overviewStrike = Array.from(labels, (label, index) => label.animate([
        {translate:"0 5px", boxShadow:"-4px 2px var(--print-red), 4px -2px var(--print-blue)"},
        {translate:"0 0", offset:.68}, {}
      ], {duration:240, delay:Math.min(index,7)*16, easing:"ease-out"}));
      return;
    }
    if (canvas.classList.contains("overview-scale")) return;
    const pins = arrivalPin ? [arrivalPin] : [...state.highlighted].map(id=>renderedNodes.get(id));
    // Keep a grouped arrival attached to its actual plates. A rectangle around a
    // whole family could otherwise enclose several unrelated people.
    const origin = canvas.getBoundingClientRect();
    for (const pin of pins.slice(0,4)) {
      if (!pin || pin.hidden) continue;
      const box = pin.getBoundingClientRect();
      const mark = element("span","arrival-register");
      mark.setAttribute("aria-hidden","true");
      mark.dataset.printBranch = pin.dataset.printBranch || "archive";
      mark.style.left = (box.left-origin.left)/state.scale+"px";
      mark.style.top = (box.top-origin.top)/state.scale+"px";
      mark.style.width = box.width/state.scale+"px";
      mark.style.height = box.height/state.scale+"px";
      mark.style.setProperty("--cut-unit",1/state.scale+"px");
      mark.addEventListener("animationend", event=>{
        if (event.animationName === "register-release") mark.remove();
      });
      canvas.append(mark);
    }
  }
  function stopFlight() {
    if (flight) cancelAnimationFrame(flight);
    flight = 0;
    clearImpression();
  }
  function clearImpression() {
    for (const mark of canvas.querySelectorAll(".arrival-register")) mark.remove();
    overviewStrike?.forEach(strike=>strike.cancel());
    overviewStrike = undefined;
    sheetPull?.cancel();
    sheetPull = undefined;
    impression?.remove();
    impression = undefined;
  }
  reducedMotion.addEventListener("change", event=>{ if (event.matches) clearImpression(); });
  forcedColors.addEventListener("change", event=>{ if (event.matches) clearImpression(); });
  // A paper moving in screen coordinates must settle before its geometry changes.
  window.addEventListener("resize", clearImpression);
  panel.addEventListener("wheel", clearImpression, {passive:true});
  panel.addEventListener("touchmove", clearImpression, {passive:true});
  function frameView(target, scale) {
    stopFlight();
    const smooth = animateNext && !reducedMotion.matches;
    animateNext = false;
    if (!smooth) { resizeExtent(scale); anchorAt(target); return; }
    const start = worldAt(viewport.clientWidth/2,viewport.clientHeight/2);
    const startScale = state.scale;
    const distance = Math.hypot(start.x-target.x,start.y-target.y);
    // Pull back only when both ends are details. The overview has its own
    // scale boundary, so travelling into or out of it takes a single zoom.
    const pullback = Math.min(scale,startScale) >= .34 ? Math.min(.38,distance*startScale/(viewport.clientWidth*4)) : 0;
    const duration = Math.min(540,275+distance*.045), began = performance.now();
    function advance(time) {
      const t = reducedMotion.matches ? 1 : Math.min(1,(time-began)/duration);
      const u = t*t*(3-2*t);
      const intermediate = Math.exp(Math.log(startScale)*(1-u)+Math.log(scale)*u);
      resizeExtent(intermediate*(1-pullback*Math.sin(Math.PI*u)));
      anchorAt({x:start.x+(target.x-start.x)*u,y:start.y+(target.y-start.y)*u});
      if (t < 1) flight = requestAnimationFrame(advance);
      else {
        // The overview's labels take layout on the next frame.
        flight = requestAnimationFrame(()=>{ flight = 0; settleFrame(); });
      }
    }
    flight = requestAnimationFrame(advance);
  }
  function fitWall() {
    state.view="all"; state.group=[]; document.getElementById("next-pin").hidden=true;
    closeSections();
    highlight([]);frameView({x:state.worldWidth/2,y:state.worldHeight/2},fittedScale());
  }
  function closeSections() {
    sectionSelect.hidden = true;
    irinaButton.setAttribute("aria-expanded","false");
  }
  function locateFamily() {
    locate(familyIds);
    state.view = "family";
    state.group = [];
    document.getElementById("next-pin").hidden = true;
  }
  function openIrinaGroup(index) {
    const parents = Math.max(0,irinaGroups.findIndex(group=>group.depth === 1));
    const direct = irinaGroups.filter(group=>group.depth).flatMap(group=>group.ids);
    if (index == null) index = parents;
    if (index === "all" && direct.length) {
      locate(direct);
      sectionSelect.value = "all";
      sectionSelect.hidden = false;
      irinaButton.setAttribute("aria-expanded","true");
      return;
    }
    const group = irinaGroups[index];
    if (group?.ids.some(id => clues.has(id))) setMaterials(true);
    if (!group) {
      locate(["P-0004","P-0012"]);
      return;
    }
    sectionSelect.value = String(index);
    sectionSelect.hidden = false;
    irinaButton.setAttribute("aria-expanded","true");
    // Begin at a readable handful of cards. The next button walks the whole group.
    const visible = Math.max(1,Math.min(4,Math.floor(viewport.clientWidth / 230)));
    locate(group.ids.slice(0,visible),true);
    state.group = group.ids;
    state.groupIndex = Math.min(visible,group.ids.length-1);
    document.getElementById("next-pin").hidden = group.ids.length <= visible;
  }
  function locate(ids,keepGroup=false,readableStop) {
    const nodes=ids.map(id=>renderedNodes.get(id)).filter(Boolean);
    if (!nodes.length) return;
    if (!keepGroup) {
      closeSections();
      state.group=ids;state.groupIndex=0;
      document.getElementById("next-pin").hidden=ids.length<2;
    }
    const left=Math.min(...nodes.map(n=>n.offsetLeft))-26;
    const top=Math.min(...nodes.map(n=>n.offsetTop))-32;
    const right=Math.max(...nodes.map(n=>n.offsetLeft+n.offsetWidth))+26;
    const bottom=Math.max(...nodes.map(n=>n.offsetTop+n.offsetHeight))+35;
    const scale=Math.min(1.45,viewport.clientWidth/(right-left),viewport.clientHeight/(bottom-top));
    if (readableStop && scale < .68 && nodes.length > 1) return locate([readableStop]);
    state.view = "custom";
    frameView({x:(left+right)/2, y:(top+bottom)/2},Math.max(fittedScale(),scale));
    highlight(ids);
  }
  function entryList(title, entries) {
    if (!entries.length) return;
    const list = element("ul", "related-list");
    for (const [id, name, label, relation] of entries) {
      const li = element("li");
      const link = button(name, "", () => navigate(id));
      link.dataset.entry = id;
      const clue = clues.get(id);
      if (people.has(id)) link.dataset.printBranch = branchInks.get(id) || "archive";
      if (clue) link.dataset.evidenceState = clue.status;
      if (relation) li.dataset.kinship = relation.type;
      if (label) link.append(element("small", "", label));
      li.append(link);
      list.append(li);
    }
    panelContent.append(element("h3", "", title), list);
  }
  function visiblePaper(node) {
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const bounds = canvas.contains(node) ? viewport.getBoundingClientRect() : null;
    const left = Math.max(0, bounds?.left ?? 0, rect.left);
    const top = Math.max(0, bounds?.top ?? 0, rect.top);
    const right = Math.min(innerWidth, bounds?.right ?? innerWidth, rect.right);
    const bottom = Math.min(innerHeight, bounds?.bottom ?? innerHeight, rect.bottom);
    if (right > left && bottom > top) return new DOMRect(left, top, right-left, bottom-top);
  }
  function unfoldFromPin(origin, heading) {
    // Register the title block to the visible paper on the board. The second
    // beat unrolls the remainder of the sheet along a diagonal printing edge.
    const sheet = panel.getBoundingClientRect();
    const title = heading.getBoundingClientRect();
    const kind = panelContent.querySelector(".detail-kind")?.getBoundingClientRect() || title;
    const l = Math.max(0, title.left - sheet.left - 4), t = Math.max(0, kind.top - sheet.top - 4);
    const r = Math.min(sheet.width, title.right - sheet.left + 4), b = Math.min(sheet.height, title.bottom - sheet.top + 4);
    if (r <= l || b <= t) return;
    const scale = Math.min(1, origin.width/(r-l), origin.height/(b-t));
    const x = origin.left + origin.width/2 - sheet.left - (l+r)*scale/2;
    const y = origin.top + origin.height/2 - sheet.top - (t+b)*scale/2;
    const slant = Math.min(56, sheet.width*.11);
    const fold = element("span", "sheet-press-edge");
    fold.setAttribute("aria-hidden", "true");
    fold.inert = true;
    fold.style.setProperty("--fold-start", b+"px");
    fold.style.setProperty("--fold-depth", slant+"px");
    panel.append(fold);
    const first = `polygon(${l}px ${t}px, ${r}px ${t}px, ${r}px ${b}px, ${l}px ${b}px)`;
    const last = "polygon(0 0,100% 0,100% 100%,0 100%)";
    sheetPull = panel.animate([
      {transform:`translate(${x}px,${y}px) scale(${scale})`, clipPath:first, easing:"cubic-bezier(.27,.72,.24,1)"},
      {offset:.56, transform:"none", clipPath:`polygon(0 0,100% 0,100% ${b+slant}px,0 ${b}px)`, easing:"cubic-bezier(.2,.8,.25,1)"},
      {transform:"none", clipPath:last}
    ], {duration:430});
    sheetPull.onfinish = sheetPull.oncancel = () => fold.remove();
  }
  function openPanel(title, origin) {
    panel.setAttribute("aria-label", title);
    const wasOpen = panel.open;
    if (!wasOpen) panel.showModal();
    panel.scrollTop = 0;
    const heading = panelContent.querySelector("h2");
    if (!heading || reducedMotion.matches || forcedColors.matches) return;
    const paper = origin || (!wasOpen && sheetOpener !== viewport && visiblePaper(sheetOpener));
    if (!wasOpen && paper) {
      unfoldFromPin(paper, heading);
    } else {
      // A neighbouring record turns in place. Navigation and scroll remain live.
      const shift = panel.dataset.pullDirection === "back" ? -13 : 13;
      sheetPull = heading.animate([
        {transform:`translateX(${shift}px)`, clipPath:`inset(0 ${shift > 0 ? "14% 0 0" : "0 0 14%"})`},
        {transform:"none", clipPath:"inset(0)"}
      ], {duration:210, easing:"cubic-bezier(.2,.65,.25,1)"});
    }
    const stamp = element("span", "sheet-ink-pull");
    stamp.setAttribute("aria-hidden", "true");
    stamp.inert = true;
    stamp.addEventListener("animationend", () => stamp.remove(), {once:true});
    heading.append(stamp);
    impression = stamp;
  }
  function returnImpression(from, target) {
    if (!from || !target || target === viewport || flight || reducedMotion.matches || forcedColors.matches) return;
    const to = visiblePaper(target);
    if (!to) return;
    // Print the destination at its natural proportions. Moving a title between
    // two differently shaped sheets must never stretch its letters.
    const mark = element("span", "return-impression");
    mark.dataset.printBranch = target.dataset.printBranch || "archive";
    mark.setAttribute("aria-hidden", "true");
    mark.inert = true;
    const name = target.querySelector(".name-surname")?.textContent || target.querySelector(".card-title")?.textContent || target.getAttribute("aria-label") || target.textContent.trim();
    mark.append(element("span", "", name));
    Object.assign(mark.style, {left:to.left+"px", top:to.top+"px", width:to.width+"px", height:to.height+"px"});
    document.body.append(mark);
    impression = mark;
    const scale = Math.min(3, from.width/to.width, from.height/to.height);
    const x = from.left + from.width/2 - to.left - to.width*scale/2;
    const y = from.top + from.height/2 - to.top - to.height*scale/2;
    sheetPull = mark.animate([
      {transform:`translate(${x}px,${y}px) scale(${scale})`, opacity:.94, easing:"cubic-bezier(.28,.65,.26,1)"},
      {offset:.78, transform:"none", opacity:1}, {transform:"none", opacity:0}
    ], {duration:300});
    sheetPull.onfinish = () => mark.remove();
  }
  function showEntry(id, unfolded, origin) {
    const person = people.get(id);
    const clue = clues.get(id);
    if (!person && !clue) return;
    if (person) panel.dataset.printBranch = branchInks.get(id) || "archive";
    else delete panel.dataset.printBranch;
    highlight([id]);
    panelContent.replaceChildren();
    const kind = element("span", "detail-kind", person ? personRole(person) : statusText(clue));
    if (clue) kind.dataset.evidenceState = clue.status;
    panelContent.append(kind);
    const heading = person ? printedName(person, "h2", "", true) : element("h2", "", clue.title);
    heading.tabIndex = -1;
    panelContent.append(heading);
    const identity = person && personImprint(person);
    if (identity && !unfolded) panelContent.append(identity);
    for (const [key, find] of finds) {
      if (!find.ids.includes(id)) continue;
      const sheet = find.create(id);
      sheet.dataset.discovery = key;
      if (key === "elena-press" && clues.has("student-trio")) {
        const archive = button("Вырезки в семейном архиве ↗", "panel-action", event => navigate("student-trio", event.currentTarget));
        sheet.append(archive);
      }
      if (sheet.tagName === "DETAILS") sheet.open = unfolded === key || key === "forge";
      panelContent.append(sheet);
    }
    if (person) {
      if (identity && unfolded) panelContent.append(identity);
      wordThreads?.memoriesFor(id,panelContent);

      const focus = button("Показать на доске", "panel-action", () => {
        navigate("pin-" + id);
      });
      const actions = element("div","person-actions");
      actions.append(focus);
      if (id !== familyIds[0] && routeToPerson(id).length > 1)
        actions.append(button("Нить от Антона","panel-route",()=>navigate("thread-"+id)));
      panelContent.append(actions);
      const family = Array.from(relatives(id), ([relativeId, relation]) =>
        [relativeId, people.get(relativeId).name, relationLabel(relation, id), relation]);
      entryList("Родственные связи", family);
      const accounts = Array.from(relatives(id, true), ([other, relation]) =>
        [other, people.get(other).name, relationLabel(relation, id), relation]);
      entryList("Из семейных воспоминаний", accounts);
      if (person.notes) panelContent.append(element("p", "detail-text", person.notes));
      const reading = readingLinks[id];
      if (reading && people.has(reading.id)) {
        entryList(reading.title, [[reading.id, people.get(reading.id).name, reading.label]]);
      }
      const leads = data.clues.filter(clue => clue.people.includes(id));
      const clueRow = clue => [clue.id, clue.title, statusText(clue)];
      entryList("Документы и зацепки", leads.filter(clue => !archived.has(clue.id)).map(clueRow));
      entryList("История проверки", leads.filter(clue => archived.has(clue.id)).map(clueRow));
    } else {
      panelContent.append(element("p", "detail-text", clue.text));
      if (renderedNodes.has(id)) panelContent.append(button("Показать на доске","panel-action",()=>navigate("pin-" + id)));
      entryList("Связанные люди", clue.people.filter(p => people.has(p)).map(p => [p, people.get(p).name, personRole(people.get(p))]));
    }
    openPanel(person ? person.name : clue.title, origin);
    const discovery = unfolded && panelContent.querySelector('[data-discovery="' + CSS.escape(unfolded) + '"]');
    const control = discovery && discovery.querySelector("summary, button");
    (control || heading).focus({preventScroll:true});
    if (control) control.scrollIntoView({block:"nearest"});
  }
  function openDirectory(title) {
    delete panel.dataset.printBranch;
    panelContent.replaceChildren();
    const heading = element("h2", "", title);
    heading.tabIndex = -1;
    panelContent.append(heading);
    openPanel(title);
    heading.focus({preventScroll:true});
  }
  function showBranches() {
    openDirectory("Ветви Антона");
    for (const group of antonBranches) {
      const section = element("details","branch-directory");
      section.open = state.branchTitle === group.title;
      section.append(element("summary", "", group.title));
      const list = element("ul","related-list");
      const ids = new Set(group.ids);
      for (const relation of relationships) {
        if (relation.type === "parent-of" && group.childrenOf?.includes(relation.from)) ids.add(relation.to);
      }
      for (const id of ids) {
        const person = people.get(id);
        if (!person) continue;
        const row = element("li");
        const link = button(person.name, "", () => {
          state.branchTitle = group.title;
          navigate(id);
        });
        link.dataset.entry = id;
        link.dataset.printBranch = branchInks.get(id) || "archive";
        link.append(element("small","",personRole(person)));
        row.append(link);
        list.append(row);
      }
      section.append(list);
      panelContent.append(section);
    }
  }
  function normalize(text) {
    return String(text || "").toLocaleLowerCase("ru").replace(/ё/g, "е").match(/[\p{L}\p{N}]+/gu) || [];
  }
  function indexRows() {
    return data.people.map(person => {
      const role = personRole(person);
      const nameWords = normalize(person.name);
      const years = [person.birth, person.death].join(" ").match(/\d{4}/g) || [];
      const words = [...nameWords, ...normalize(role), ...normalize(person.places), ...years];
      return {person, role, nameWords, words};
    }).sort((a,b) => a.person.name.localeCompare(b.person.name, "ru"));
  }
  function searchPeople(rows, terms) {
    if (!terms.length) return rows;
    const matches = [];
    for (const row of rows) {
      if (!terms.every(term => row.words.some(word => word.includes(term)))) continue;
      let score = 0;
      for (const term of terms) {
        if (row.nameWords.includes(term)) score += 3;
        else if (row.nameWords.some(word => word.startsWith(term))) score += 2;
        else if (row.nameWords.some(word => word.includes(term))) score += 1;
      }
      matches.push({row, score});
    }
    return matches.sort((a,b) => b.score - a.score).map(match => match.row);
  }
  function showIndex(restoreQuery = false) {
    delete panel.dataset.printBranch;
    if (!restoreQuery) state.indexQuery = "";
    panelContent.replaceChildren();
    const tracing = routeId() === "trace";
    const title = tracing ? "К кому провести нить?" : "Указатель имён";
    panelContent.append(element("h2", "", title));
    const search = element("input", "index-search");
    search.type = "search";
    search.placeholder = "Имя, родство, место или год";
    search.setAttribute("aria-label", search.placeholder);
    search.value = state.indexQuery;
    const results = element("ul", "index-list");
    const empty = element("p", "empty-index", "Совпадений нет.");
    panelContent.append(search, results, empty);
    const rows = indexRows();
    const updateResults = () => {
      state.indexQuery = search.value;
      const terms = normalize(search.value);
      results.replaceChildren();
      const matches = searchPeople(rows, terms).filter(row => !tracing ||
        (row.person.id !== familyIds[0] && treeBounds.positions.get(row.person.id).component === treeBounds.positions.get(familyIds[0]).component));
      for (const {person, role} of matches) {
        const entry = element("li");
        const link = button(person.name, "", () => navigate(tracing ? "thread-"+person.id : person.id));
        link.dataset.entry = person.id;
        link.dataset.printBranch = branchInks.get(person.id) || "archive";
        const detail = [role];
        if (person.birth) detail.push("р. " + person.birth);
        if (person.death && terms.some(term => /^\d{4}$/.test(term) && person.death.includes(term))) {
          detail.push("ум. " + person.death);
        }
        link.append(element("small", "", detail.join(" · ")));
        entry.append(link);
        results.append(entry);
      }
      empty.hidden = results.childElementCount > 0;
    };
    search.addEventListener("input", updateResults);
    updateResults();
    openPanel(title);
    search.focus({preventScroll:true});
  }

  document.getElementById("open-index").addEventListener("click", () => navigate("index"));
  document.getElementById("panel-search").addEventListener("click", () => navigate("index"));
  document.getElementById("panel-close").addEventListener("click",closeSheet);
  panel.addEventListener("cancel",event=>{event.preventDefault();closeSheet();});
  backButton.addEventListener("click",() => history.back());
  document.getElementById("anton-branches").addEventListener("click",() => navigate("anton"));
  panel.addEventListener("click", event => {
    if (event.target !== panel) return;
    const bounds = panel.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeSheet();
  });
  document.getElementById("fit-all").addEventListener("click",()=>navigate("all"));
  document.getElementById("zoom-in").addEventListener("click",()=>zoom(state.scale*1.32));
  document.getElementById("zoom-out").addEventListener("click",()=>zoom(state.scale/1.32));
  document.getElementById("locate-couple").addEventListener("click",()=>navigate("family"));
  irinaButton.addEventListener("click",()=>navigate("irina"));
  sectionSelect.addEventListener("change",()=>{ animateNext = true; openIrinaGroup(sectionSelect.value); });
  document.getElementById("next-pin").addEventListener("click",()=>{
    if (!state.group.length) return;
    animateNext = true;
    locate([state.group[state.groupIndex]],true);
    state.groupIndex=(state.groupIndex+1)%state.group.length;
  });
  viewport.addEventListener("keydown",event=>{
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (trail.length && ["ArrowLeft","ArrowRight"].includes(event.key)) {
      event.preventDefault(); moveTrail(event.key === "ArrowLeft" ? -1 : 1); return;
    }
    const steps={ArrowLeft:[-120,0],ArrowRight:[120,0],ArrowUp:[0,-100],ArrowDown:[0,100]};
    if (steps[event.key]) { event.preventDefault();stopFlight();viewport.scrollBy(...steps[event.key]); }
    if (["+","=","-"].includes(event.key)) {event.preventDefault();zoom(state.scale*(event.key==="-"?1/1.25:1.25));}
    if (event.key==="Home") {event.preventDefault();navigate("all");}
  });
  function pointInViewport(event) {
    const bounds = viewport.getBoundingClientRect();
    return {x:event.clientX-bounds.left-viewport.clientLeft, y:event.clientY-bounds.top-viewport.clientTop};
  }
  viewport.addEventListener("wheel",event=>{
    if (!(event.ctrlKey||event.metaKey)) { stopFlight(); return; }
    event.preventDefault();
    const point = pointInViewport(event);
    zoom(state.scale*Math.exp(-event.deltaY*.01),point.x,point.y);
  },{passive:false});
  const pointers = new Map();
  let drag=null,pinch=null,suppressClick=false;
  function touchGeometry() {
    const [a,b]=[...pointers.values()];
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.hypot(a.x-b.x,a.y-b.y)||1};
  }
  // Portraits belong to draggable cards. A native image drag would cancel the pan.
  viewport.addEventListener("dragstart",event=>{if (event.target instanceof HTMLImageElement) event.preventDefault();});
  viewport.addEventListener("pointerdown",event=>{
    if (event.button!==0) return;
    stopFlight();
    const point = pointInViewport(event);
    pointers.set(event.pointerId,point);
    if (pointers.size===1) {
      suppressClick=false;drag={...point,left:viewport.scrollLeft,top:viewport.scrollTop};
    } else if (pointers.size===2) {
      const mid=touchGeometry();pinch={...mid,scale:state.scale,world:worldAt(mid.x,mid.y)};suppressClick=true;
    }
  });
  viewport.addEventListener("pointermove",event=>{
    if (!pointers.has(event.pointerId)) return;
    const point = pointInViewport(event);
    pointers.set(event.pointerId,point);
    if (pointers.size===2 && pinch) {
      const mid=touchGeometry();zoom(pinch.scale*mid.span/pinch.span,mid.x,mid.y,pinch.world);return;
    }
    if (!drag || pinch) return;
    const dx=point.x-drag.x,dy=point.y-drag.y;
    if (Math.hypot(dx,dy)<5 && !suppressClick) return;
    suppressClick=true;viewport.setPointerCapture(event.pointerId);viewport.classList.add("dragging");
    viewport.scrollTo(drag.left-dx,drag.top-dy);
  });
  function pointerEnd(event) {
    pointers.delete(event.pointerId); if (pointers.size<2) pinch=null;
    if (!pointers.size) {drag=null;viewport.classList.remove("dragging");}
    else {const [point]=pointers.values();drag={...point,left:viewport.scrollLeft,top:viewport.scrollTop};}
  }
  window.addEventListener("pointerup",pointerEnd);window.addEventListener("pointercancel",pointerEnd);
  viewport.addEventListener("click",event=>{if(suppressClick&&event.detail){event.preventDefault();event.stopPropagation();suppressClick=false;}},true);
  renderWall();
  refreshOverview = window.setupOverviewLabels({host:document.getElementById("map-labels"),viewport,renderedNodes,people,state,navigate,kovalchukIds});
  function routeToPerson(target) {
    const first = familyIds[0], parents = new Map([[first,null]]), queue = [first];
    for (const current of queue) {
      if (current === target) break;
      const neighbors = [...relatives(current)].sort((a,b) => {
        const rank = rel => rel.type === "parent-of" ? 0 : rel.type === "spouse-of" ? 1 : 2;
        return rank(a[1]) - rank(b[1]);
      });
      for (const [next] of neighbors) if (!parents.has(next)) {
        parents.set(next,current);
        queue.push(next);
      }
    }
    if (!parents.has(target)) return [];
    const result = [];
    for (let id=target; id; id=parents.get(id)) result.unshift(id);
    return result;
  }
  function clearTrail() {
    for (const id of trail) renderedNodes.get(id)?.classList.remove("trail-card","current-stop");
    if (trail.length) document.getElementById("thread-tips").replaceChildren();
    if (trail.length) linksLayer.querySelectorAll(".on-trail,.trail-step").forEach(p=>p.classList.remove("on-trail","trail-step"));
    trail = [];
    trailStep = 0;
    trailBar.hidden = true;
    window.dispatchEvent(new CustomEvent("atlas-scene",{detail:null}));
    canvas.classList.remove("following-thread");
  }
  function followTrail(id, step) {
    const path = routeToPerson(id);
    if (!path.length) { locate([id]); return; }
    const entering = !trail.length;
    const oldFocus = document.activeElement;
    trail = path;
    trailStep = Math.max(0,Math.min(path.length-1,Number.isInteger(step) ? step : 0));
    const current = path[trailStep], person = people.get(current);
    const here = renderedNodes.get(current);
    canvas.style.setProperty("--lit-x",(here.offsetLeft+here.offsetWidth/2)+"px");
    canvas.style.setProperty("--lit-y",(here.offsetTop+here.offsetHeight/2)+"px");
    for (const key of path) {
      renderedNodes.get(key).classList.add("trail-card");
      renderedNodes.get(key).classList.toggle("current-stop",key === current);
    }
    canvas.classList.add("following-thread");
    trailBar.hidden = false;
    document.getElementById("trail-count").textContent = (trailStep+1) + " / " + path.length;
    const nameButton = document.getElementById("trail-name");
    nameButton.textContent = person.name;
    nameButton.setAttribute("aria-label","Открыть карточку. " + person.name);
    document.getElementById("trail-prev").disabled = trailStep === 0;
    document.getElementById("trail-next").disabled = trailStep === path.length-1;
    const previousId = path[trailStep-1];
    const edge = previousId && relatives(previousId).get(current);
    window.dispatchEvent(new CustomEvent("atlas-scene",{detail:{
      person, role:personRole(person), destination:id, step:trailStep, total:path.length,
      destinationName:people.get(id).name, previousId, previousName:people.get(previousId)?.name,
      relation:edge && relationLabel(edge,previousId)
    }}));
    const frame = previousId ? [previousId,current] : path.slice(0,2);
    locate(frame,false,current);
    state.view = "trail";
    state.group = [];
    document.getElementById("next-pin").hidden = true;
    highlight([current]);
    if (entering || (trailBar.contains(oldFocus) && (oldFocus.disabled || oldFocus.hidden))) {
      nameButton.focus({preventScroll:true});
    }
  }
  function moveTrail(delta) {
    const next = Math.max(0,Math.min(trail.length-1,trailStep+delta));
    if (!trail.length || next === trailStep) return;
    animateNext = true;
    history.replaceState({...history.state,step:next},"");
    followTrail(trail.at(-1),next);
  }
  document.getElementById("family-knot").addEventListener("click",()=>navigate("trace"));
  window.addEventListener("family:focus-person",event=>{
    const id=event.detail?.id;
    if (people.has(id)) navigate("pin-"+id);
  });
  document.getElementById("trail-picker").addEventListener("click",()=>navigate("trace"));
  document.getElementById("trail-prev").addEventListener("click",()=>moveTrail(-1));
  document.getElementById("trail-next").addEventListener("click",()=>moveTrail(1));
  trailBar.addEventListener("keydown",event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === "Escape") {
      event.preventDefault();
      navigate("pin-"+trail[trailStep]);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      moveTrail(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  document.getElementById("trail-name").addEventListener("click",()=>navigate(trail[trailStep]));
  document.getElementById("trail-exit").addEventListener("click",()=>navigate("pin-"+trail[trailStep]));
  function routeId() { return window.location.hash.slice(1) || "family"; }
  const titles = {trace:"Нить родства",index:"Указатель имён",anton:"Ветви Антона"};
  function findByRoute(id) { return id?.startsWith("find-") ? finds.get(id.slice(5)) : undefined; }
  function titleFor(id) { return titles[id] || findByRoute(id)?.title || people.get(id)?.name || clues.get(id)?.title; }
  function isSheet(id) { return Boolean(titleFor(id)); }
  function rememberScreen() {
    const previous = history.state || {};
    const map = {scale:state.scale, center:worldAt(viewport.clientWidth/2,viewport.clientHeight/2), view:state.view,
      materials:state.materials, group:state.group, groupIndex:state.groupIndex,
      section:sectionSelect.hidden ? null : sectionSelect.value, highlighted:[...state.highlighted]};
    history.replaceState({...previous,map,query:state.indexQuery,branch:state.branchTitle,
      scroll:panel.scrollTop, focus:document.activeElement?.dataset.entry || null},"");
  }
  function navigate(id, opener, storyPerson) {
    const previous = routeId();
    animateNext = !isSheet(id);
    if (id === previous) {
      if (storyPerson) history.replaceState({...history.state, storyPerson}, "");
      openLocation(false, opener);
      return;
    }
    rememberScreen();
    const depth = isSheet(id) ? (history.state?.depth || 0)+1 : 0;
    history.pushState({depth, previous, storyPerson}, "", "#" + id);
    openLocation(false, opener);
  }
  window.addEventListener("family:open-board-story", event => {
    const {kind, person, key, trigger} = event.detail || {};
    if (kind !== "find" && kind !== "school") return;
    const storyKey = kind === "school" ? "school" : key;
    const find = finds.get(storyKey);
    if (find) navigate("find-" + storyKey, trigger, find.ids.includes(person) ? person : find.ids[0]);
  }, {capture:true});
  function closeSheet() {
    if (closePending) return;
    closePending = true;
    if (history.state?.depth) history.go(-history.state.depth);
    else navigate("family");
  }
  function openLocation(restore, opener) {
    const id = routeId(), saved = history.state || {};
    closePending = false;
    panel.dataset.pullDirection = restore ? "back" : "forward";
    let departure;
    if (panel.open && !isSheet(id) && !reducedMotion.matches && !forcedColors.matches) {
      const heading = panelContent.querySelector("h2")?.getBoundingClientRect();
      const bar = panel.querySelector(".drawer-top").getBoundingClientRect();
      departure = heading && heading.top >= bar.bottom - 1 && heading.top < innerHeight ? heading : bar;
    }
    stopFlight();
    const origin = visiblePaper(opener);
    if (!panel.open && isSheet(id)) {
      sheetOpener = opener || (document.activeElement?.matches("button,a[href],#viewport") ? document.activeElement : null);
    }
    clearTrail();
    if (isSheet(id)) {
      if (restore) {
        state.indexQuery = saved.query || "";
        state.branchTitle = saved.branch || "";
      }
      if (id === "index" || id === "trace") showIndex(restore);
      else if (id === "anton") showBranches();
      else {
        const find = findByRoute(id);
        const entry = find ? (find.ids.includes(saved.storyPerson) ? saved.storyPerson : find.ids[0]) : id;
        if (clues.has(entry) && !archived.has(entry) && !state.materials) setMaterials(true);
        if (!origin && renderedNodes.has(entry)) locate([entry]);
        showEntry(entry, find && id.slice(5), origin);
      }
      const backTitle = titleFor(saved.previous);
      backButton.hidden = !backTitle;
      if (backTitle) backButton.textContent = "← " + backTitle;
      document.getElementById("panel-search").hidden = id === "index" || id === "trace";
      if (restore) {
        const trigger = [...panelContent.querySelectorAll("[data-entry]")].find(button=>button.dataset.entry === saved.focus);
        trigger?.focus({preventScroll:true});
        panel.scrollTop = saved.scroll || 0;
      }
      return;
    }
    if (panel.open) panel.close();
    if (id.startsWith("thread-") && people.has(id.slice(7))) {
      followTrail(id.slice(7),saved.step);
    } else if (restore && saved.map) {
      const map = saved.map;
      if (state.materials !== map.materials) setMaterials(map.materials);
      if (map.section !== null) openIrinaGroup(map.section); else closeSections();
      state.group = map.group;
      state.groupIndex = map.groupIndex;
      state.view = map.view;
      const nextPin = document.getElementById("next-pin");
      nextPin.hidden = !map.section || map.group.length < 2;
      resizeExtent(map.scale);
      anchorAt(map.center);
      highlight(map.highlighted);
    } else if (id === "all") fitWall();
    else if (id === "irina") openIrinaGroup();
    else if (id.startsWith("pin-") && renderedNodes.has(id.slice(4))) {
      const item = id.slice(4);
      if (clues.has(item)) setMaterials(true);
      locate([item]);
      renderedNodes.get(item).focus({preventScroll:true});
    } else locateFamily();
    if (restore && sheetOpener?.isConnected && !sheetOpener.hidden) {
      sheetOpener.focus({preventScroll:true});
      returnImpression(departure, sheetOpener);
    } else if (departure && id.startsWith("pin-")) {
      returnImpression(departure, renderedNodes.get(id.slice(4)));
    }
    sheetOpener = null;
  }
  // A directly linked sheet still closes onto the family board in this tab.
  const initial = routeId();
  if (isSheet(initial) && !history.state?.depth) {
    history.replaceState({depth:0},"","#family");
    locateFamily();
    if (archived.has(initial)) {
      history.pushState({depth:1,previous:"family"},"","#history");
      history.pushState({depth:2,previous:"history"},"","#"+initial);
    } else history.pushState({depth:1,previous:"family"},"","#"+initial);
  }
  openLocation(Boolean(history.state?.map));
  window.addEventListener("popstate",()=>openLocation(true));
  document.addEventListener("keydown",event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || document.querySelector("#sister-table[open], #evidence-reader[open], #memory-reader[open]")) return;
    const editable = event.target.closest("input,textarea,select,[contenteditable=true]");
    if ((event.key === "/" && !editable && !event.metaKey && !event.ctrlKey) ||
        ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
      event.preventDefault();
      if (routeId() === "index") panelContent.querySelector("input")?.focus(); else navigate("index");
    }
  });
  new ResizeObserver(()=>{
    if (state.view === "home") locateFamily();
    else if (state.view === "family") locateFamily();
    else if (state.view === "all") fitWall();
    else if (state.view === "trail" && trail.length) followTrail(trail.at(-1),trailStep);
    else {const point=worldAt(viewport.clientWidth/2,viewport.clientHeight/2);resizeExtent(state.scale);anchorAt(point);}
    requestThreads();
  }).observe(viewport);
  if(document.fonts) document.fonts.ready.then(() => {
    if (state.materials) positionQuestions();
    if (state.view === "all") fitWall();
    requestThreads();
  });
})();
