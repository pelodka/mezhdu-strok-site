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
