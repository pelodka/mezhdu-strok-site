(() => {
  "use strict";

  const catalog = window.FamilyStoryCatalog;
  const people = new Map(window.KINSHIP_BOARD.people.map(person => [person.id, person.name]));
  const album = new Map(window.GALINA_SCENES.map(scene => [scene.id, scene]));
  const toolbar = document.getElementById("open-stories");
  const cards = document.getElementById("cards");
  if (!catalog?.length || !cards || !toolbar) return;
  const covers = {
    wedding: "board-assets/galina-monday.webp",
    letters: "board-assets/galina-airmail.webp",
    suitcases: "board-assets/galina-parcel.webp"
  };
  const ownerStories = new Map();
  const pins = [];
  const typeLabels = {album:"Альбом", memory:"Рассказ", find:"Находка", school:"Школа", source:"Источник"};
  let returnTarget = toolbar;

  function node(tag, cls, text) {
    const element = document.createElement(tag);
    element.className = cls;
    if (text) element.textContent = text;
    return element;
  }
  function button(cls, label, handler) {
    const item = node("button", cls, label);
    item.type = "button";
    item.addEventListener("click", handler);
    return item;
  }
  function imageFor(story) {
    if (story.image) return story.image;
    if (story.kind === "album") return covers[story.key] || album.get(story.key)?.photo;
    return story.key === "birthday" ? "board-assets/mne-tozhe-14.webp" : undefined;
  }
  function thumb(story) {
    const url = imageFor(story);
    if (!url) return null;
    const img = node("img", "ts-thumb");
    img.src = url;
    img.alt = "";
    img.decoding = "async";
    return img;
  }

  const menu = node("dialog", "tree-story-menu");
  menu.id = "tree-story-menu";
  menu.setAttribute("aria-labelledby", "ts-title");
  const head = node("header", "ts-head");
  const heading = node("h2", "");
  heading.id = "ts-title";
  const close = button("ts-close", "Закрыть ×", () => menu.close());
  head.append(heading, close);
  const list = node("div", "ts-list");
  menu.append(head, list);
  document.body.append(menu);

  function activate(story, trigger) {
    if (menu.open) menu.close();
    if (story.kind === "memory") {
      window.dispatchEvent(new CustomEvent("family:read-memory", {detail:{key:story.key, trigger}}));
    } else {
      window.dispatchEvent(new CustomEvent("family:open-board-story", {
        detail:{kind:story.kind, key:story.key, person:story.owner, trigger}
      }));
    }
  }
  function choose(stories, trigger, owner) {
    returnTarget = trigger;
    heading.textContent = owner ? "Истории · " + people.get(owner) : "Семейные истории";
    list.replaceChildren();
    for (const story of stories) {
      const item = button("ts-story", "", () => activate(story, returnTarget));
      item.dataset.story = story.kind + "-" + story.key;
      const copy = node("span", "ts-copy");
      const names = [story.owner, ...story.people.filter(id => id !== story.owner)];
      const byline = names.slice(0, 2).map(id => people.get(id)).filter(Boolean).join(" · ");
      copy.append(node("strong", "ts-title", story.title), node("small", "ts-owner", byline));
      item.append(thumb(story) || node("span", "ts-type", typeLabels[story.kind]), copy);
      list.append(item);
    }
    menu.showModal();
    close.focus({preventScroll:true});
  }
  menu.addEventListener("click", event => { if (event.target === menu) menu.close(); });
  toolbar.addEventListener("click", () => choose(catalog, toolbar));

  for (const story of catalog) {
    if (!ownerStories.has(story.owner)) ownerStories.set(story.owner, []);
    ownerStories.get(story.owner).push(story);
  }
  for (const [id, stories] of ownerStories) {
    const owner = cards.querySelector('.card[data-id="' + CSS.escape(id) + '"]');
    if (!owner) continue;
    const first = stories.find(story => story.kind === "album" && story.key === "wedding") || stories[0];
    const wrapper = node("div", "tree-story-pin");
    wrapper.dataset.owner = id;
    const primary = button("tree-story-tab", "", () => activate(first, primary));
    primary.dataset.owner = id;
    primary.dataset.story = first.kind + "-" + first.key;
    primary.setAttribute("aria-haspopup", "dialog");
    primary.setAttribute("aria-label", first.title + ". " + people.get(id));
    primary.title = first.title;
    const mark = node("span", "ts-mark");
    mark.setAttribute("aria-hidden", "true");
    const icon = thumb(first);
    if (icon) mark.append(icon);
    primary.append(mark, node("span", "ts-tab-label", first.tab || first.title));
    wrapper.append(primary);
    if (stories.length > 1) {
      const more = button("ts-more", "+" + (stories.length - 1), () => choose(stories, more, id));
      more.setAttribute("aria-label", "Все истории · " + people.get(id));
      more.setAttribute("aria-haspopup", "dialog");
      more.title = "Все истории · " + people.get(id);
      wrapper.append(more);
    }
    owner.after(wrapper);
    pins.push({owner, wrapper});
  }
  let frame = 0;
  function position() {
    frame = 0;
    for (const {owner, wrapper} of pins) {
      wrapper.style.left = (owner.offsetLeft + 5) + "px";
      wrapper.style.top = (owner.offsetTop + owner.offsetHeight + 3) + "px";
    }
    window.dispatchEvent(new Event("family:story-layout"));
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(position); }
  const observer = new ResizeObserver(schedule);
  for (const {owner, wrapper} of pins) {
    observer.observe(owner);
    observer.observe(wrapper);
  }
  position();
  const url = new URL(location.href);
  if (url.searchParams.has("stories")) {
    url.searchParams.delete("stories");
    history.replaceState(history.state, "", url);
    choose(catalog, toolbar);
  }
})();

/* Anton's recollection is a two-page spread. Both people in the story open
   this same reader, including when a card is reached through a shared link. */
(() => {
  "use strict";
  const story = window.FamilyStoryCatalog.find(item => item.key === "philosophy");
  const panel = document.getElementById("panel-content");
  if (!story || !panel) return;
  const pages = [
    "Я на втором курсе. Живу у бабушки. Утром у меня пересдача по философии. Я в ней профан, ничего не понимаю. Готовлюсь к пересдаче и засыпаю.",
    "А бабушка продолжает читать мне учебник вслух, пока я сплю. Может, хоть так усвоится."
  ];
  let reader, turn, words, stage, returnTo;

  function element(tag, css, text) {
    const child = document.createElement(tag);
    if (css) child.className = css;
    if (text) child.textContent = text;
    return child;
  }
  function photo(alt) {
    const image = element("img");
    image.src = story.image;
    image.alt = alt;
    image.decoding = "async";
    return image;
  }
  function page(index) {
    stage.dataset.leaf = String(index);
    words.textContent = pages[index];
    turn.textContent = index ? "Перечитать ↶" : "Закрыть глаза";
  }

  function nightIllustration() {
    const art = element("span", "philosophy-art");
    art.append(photo("Иллюстрация к воспоминанию. Бабушка читает, пока Антон спит."));
    const shade = element("span", "philosophy-eyelids");
    shade.setAttribute("aria-hidden", "true");
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "philosophy-voice");
    svg.setAttribute("viewBox", "0 0 1000 650");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    // Broken strokes suggest type leaving the book without inventing a
    // passage or putting words in Elizabeth's mouth.
    const defs = document.createElementNS(ns, "defs");
    const curve = document.createElementNS(ns, "path");
    curve.id = "philosophy-voice-line";
    curve.setAttribute("d", "M317 462 C402 449 436 353 468 237 S566 68 675 112 S755 296 842 300");
    curve.setAttribute("pathLength", "100");
    defs.append(curve);
    svg.append(defs);
    for (const [i, dash] of ["1.7 1 .7 .9 2.6 1.2", ".4 1.2 1.5 .6 2 1.5"].entries()) {
      const line = document.createElementNS(ns, "use");
      line.setAttribute("href", "#philosophy-voice-line");
      line.setAttribute("stroke-dasharray", dash);
      line.setAttribute("transform", "translate(0 " + (i * 7) + ")");
      svg.append(line);
    }
    art.append(shade, svg);
    return art;
  }

  function buildReader() {
    reader = element("dialog", "philosophy-reader");
    reader.id = "philosophy-reader";
    reader.setAttribute("aria-labelledby", "philosophy-title");
    const header = element("header", "philosophy-head");
    header.append(element("span", "", "Антон Марьясов · 1998"));
    const close = element("button", "philosophy-close", "Закрыть ×");
    close.type = "button";
    close.addEventListener("click", () => reader.close());
    header.append(close);
    stage = element("div", "philosophy-spread");
    const plate = element("button", "philosophy-plate");
    plate.type = "button";
    plate.setAttribute("aria-controls", "philosophy-passage");
    plate.setAttribute("aria-labelledby", "philosophy-turn");
    plate.append(nightIllustration());
    turn = element("span", "philosophy-turn");
    turn.id = "philosophy-turn";
    plate.append(turn);
    plate.addEventListener("click", () => page(stage.dataset.leaf === "0" ? 1 : 0));
    const leaf = element("div", "philosophy-leaf");
    const title = element("h2", "", story.title);
    title.id = "philosophy-title";
    words = element("p", "philosophy-passage");
    words.id = "philosophy-passage";
    words.setAttribute("aria-live", "polite");
    words.setAttribute("aria-atomic", "true");
    leaf.append(title, words);
    stage.append(plate, leaf);
    reader.append(header, stage);
    document.body.append(reader);
    reader.addEventListener("close", () => {
      if (returnTo?.isConnected) returnTo.focus({preventScroll:true});
    });
    let onBackdrop;
    reader.addEventListener("pointerdown", event => { onBackdrop = event.target === reader; });
    reader.addEventListener("click", event => { if (onBackdrop && event.target === reader) reader.close(); });
  }
  function open(trigger) {
    if (!reader) buildReader();
    if (reader.open) return;
    returnTo = trigger;
    page(0);
    reader.showModal();
    reader.scrollTop = 0;
    stage.querySelector("button").focus({preventScroll:true});
  }
  function mountCard() {
    if (!story.people.includes(location.hash.slice(1)) || panel.querySelector(".philosophy-card")) return;
    const actions = panel.querySelector(".person-actions");
    if (!actions) return;
    const entry = element("button", "philosophy-card");
    entry.type = "button";
    entry.setAttribute("aria-haspopup", "dialog");
    const copy = element("span");
    copy.append(element("small", "", "Антон вспоминает · 1998"), element("strong", "", story.title));
    entry.append(photo(""), copy, element("span", "philosophy-arrow", "↗"));
    entry.addEventListener("click", () => open(entry));
    actions.before(entry);
  }
  new MutationObserver(mountCard).observe(panel, {childList:true});
  mountCard();
  window.addEventListener("family:read-memory", event => {
    if (event.detail?.key === story.key) open(event.detail.trigger);
  });
  function openLinkedStory() {
    const url = new URL(location.href);
    if (url.searchParams.get("memory") !== story.key) return;
    open(panel.querySelector(".philosophy-card") || document.getElementById("open-stories"));
    url.searchParams.delete("memory");
    try { history.replaceState(history.state, "", url); }
    catch (error) { if (error.name !== "SecurityError") throw error; }
  }
  if (document.readyState === "complete") openLinkedStory();
  else window.addEventListener("DOMContentLoaded", openLinkedStory, {once:true});
  window.addEventListener("popstate", () => { if (reader?.open) reader.close(); });
})();
