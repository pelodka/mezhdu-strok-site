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

/* Two prints share one fold, reached from either person or the story link. */
(() => {
  "use strict";
  const story = window.FamilyStoryCatalog.find(item => item.key === "philosophy");
  const panel = document.getElementById("panel-content");
  if (!story || !panel) return;
  const pages = {
    front: "На втором курсе я жил у бабушки. Утром у меня пересдача по философии, а я в ней профан. Пытаюсь разобраться и засыпаю.",
    back: "Я уже сплю, а бабушка всё читает мне учебник вслух. Может, хоть так усвоится."
  };
  let reader, plate, turn, words, stage, fold, returnTo;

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
  function showSide(side) {
    stage.dataset.leaf = side === "back" ? "1" : "0";
    for (const passage of words.children) passage.hidden = passage.dataset.side !== side;
    turn.textContent = side === "back" ? "Вернуть страницу" : "Укрыть страницей";
    plate.setAttribute("aria-label", turn.textContent);
  }

  function buildReader() {
    reader = element("dialog", "philosophy-reader");
    reader.id = "philosophy-reader";
    reader.setAttribute("aria-labelledby", "philosophy-title");
    const header = element("header", "philosophy-head");
    const byline = element("span", "philosophy-byline", "Антон Марьясов");
    byline.append(element("b", "", "1998"));
    header.append(byline);
    const close = element("button", "philosophy-close", "Закрыть ×");
    close.type = "button";
    close.addEventListener("click", () => reader.close());
    header.append(close);
    stage = element("div", "philosophy-spread");
    plate = element("button", "philosophy-plate");
    plate.type = "button";
    plate.dataset.side = "front";
    plate.setAttribute("aria-controls", "philosophy-passage");
    const art = element("span", "philosophy-art");
    const front = element("img", "philosophy-front");
    front.src = "board-assets/philosophy-before.webp";
    front.alt = "Антон за учебником. Страницы складываются в лестницу.";
    const back = photo("Страницы переходят в одеяло. Бабушка читает, пока Антон спит.");
    back.className = "philosophy-back";
    front.draggable = back.draggable = false;
    const canvas = element("canvas");
    canvas.hidden = true;
    canvas.setAttribute("aria-hidden", "true");
    art.append(back, front, canvas);
    turn = element("span", "philosophy-turn");
    plate.append(art, turn);
    const leaf = element("div", "philosophy-leaf");
    const title = element("h2", "", story.title);
    title.id = "philosophy-title";
    words = element("p", "philosophy-passage");
    words.id = "philosophy-passage";
    words.setAttribute("aria-live", "polite");
    words.setAttribute("aria-atomic", "true");
    for (const [side, text] of Object.entries(pages)) {
      const passage = element("span", "", text);
      passage.dataset.side = side;
      passage.hidden = side !== "front";
      words.append(passage);
    }
    leaf.append(title, words);
    stage.append(plate, leaf);
    reader.append(header, stage);
    document.body.append(reader);
    if (window.PhilosophyFold) {
      fold = window.PhilosophyFold.mount({button:plate, front, back, canvas, onChange:showSide});
    } else {
      const select = side => { plate.dataset.side = side; showSide(side); };
      plate.addEventListener("click", () => select(plate.dataset.side === "front" ? "back" : "front"));
      fold = {reset: () => select("front")};
    }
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
    reader.showModal();
    fold.reset();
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
