(() => {
  "use strict";

  const scenes = window.GALINA_SCENES;
  const panel = document.getElementById("panel-content");
  if (!panel || !Array.isArray(scenes) || !scenes.length) return;

  const prints = {wedding: "board-assets/galina-monday.webp", letters: "board-assets/galina-airmail.webp", suitcases: "board-assets/galina-parcel.webp"};
  const players = {wedding: window.GalinaWedding, letters: window.GalinaLetters, suitcases: window.GalinaLuggage};
  const labels = {wedding: "ЗАГС", letters: "Письма", suitcases: "Домой в Тулу"};
  let unmountCard;
  let unmountSpread;
  const owners = new Set(scenes.flatMap(scene => scene.people || []));
  const personNames = new Map((window.KINSHIP_BOARD?.people || []).map(person => [person.id, person.name]));
  const dialog = document.createElement("dialog");
  dialog.className = "ga-dialog";
  dialog.setAttribute("aria-labelledby", "ga-title");
  let active = 0;
  let opener;
  let nextPerson;
  let waitingForBack = false;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function button(className, label, onClick) {
    const node = el("button", className, label);
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  }
  function photo(src, alt) {
    const node = el("img");
    node.src = src;
    node.alt = alt;
    node.decoding = "async";
    return node;
  }
  function link(text, url) {
    const node = el("a", "", text);
    node.href = url;
    node.target = "_blank";
    node.rel = "noopener";
    return node;
  }

  function mountPortraitPicker(figure, owner) {
    const extras = scenes.filter(scene => scene.additionalPortraitOf === owner);
    const view = figure?.querySelector(".portrait-view");
    if (!extras.length || !view) return;
    const image = view.querySelector("img");
    const credit = figure.querySelector(".portrait-credit");
    const choices = [
      {src:image.src, url:view.href, alt:image.alt, credit:credit.textContent, title:"Первый портрет"},
      ...extras.map(scene => ({src:scene.photo, url:scene.photo, alt:scene.alt, credit:scene.credit, title:"Второй портрет"}))
    ];
    const picker = el("div", "portrait-picker");
    picker.setAttribute("role", "group");
    picker.setAttribute("aria-label", "Портреты Галины в 20 лет");
    for (const [index, item] of choices.entries()) {
      const choice = button("portrait-choice", item.title, () => {
        image.src = item.src;
        image.alt = item.alt;
        view.href = item.url;
        credit.textContent = item.credit;
        for (const tab of picker.children) tab.setAttribute("aria-pressed", String(tab === choice));
      });
      choice.setAttribute("aria-pressed", String(index === 0));
      picker.append(choice);
    }
    figure.querySelector("figcaption").append(picker);
  }

  // The poster lives with the family cards. Opening a card alone never opens the album.
  function mountPoster() {
    const owner = location.hash.slice(1);
    const heading = panel.querySelector("h2");
    if (panel.querySelector(".ga-card-story")) return;
    unmountCard?.();
    unmountCard = undefined;
    if (!heading || !owners.has(owner)) return;
    const related = scenes.filter(scene => scene.people?.includes(owner));
    const first = related.find(scene => scene.pictured?.includes(owner)) || related[0];
    const choices = [first, ...related.filter(scene => scene !== first && players[scene.id])];
    let current = first;
    const card = el("section", "ga-card-story");
    card.setAttribute("aria-label", "Истории из семейного альбома");
    const stage = el("div", "ga-card-stage");
    const selector = el("div", "ga-scene-choices");
    selector.setAttribute("role", "group");
    selector.setAttribute("aria-label", "Выбрать историю");
    const switches = choices.map(scene => {
      const control = button("ga-choice", labels[scene.id] || scene.title, () => select(scene));
      selector.append(control);
      return control;
    });
    const entry = button("ga-entry ga-book-link", "Развернуть альбом ↗", () => openAlbum(entry, scenes.indexOf(current)));
    entry.setAttribute("aria-haspopup", "dialog");
    const footer = el("div", "ga-card-footer");
    const dateStamp = el("span", "ga-card-date");
    footer.append(dateStamp, entry);
    if (choices.length > 1) card.append(selector);
    card.append(stage, footer);
    const imprint = panel.querySelector(".person-imprint");
    const figure = imprint?.querySelector(".detail-photo");
    mountPortraitPicker(figure, owner);
    (figure ? imprint : heading).after(card);

    function select(scene) {
      current = scene;
      unmountCard?.();
      unmountCard = undefined;
      stage.replaceChildren();
      for (const [index, control] of switches.entries()) {
        control.setAttribute("aria-pressed", String(choices[index] === scene));
      }
      dateStamp.textContent = scene.date || "";
      entry.setAttribute("aria-label", "Развернуть альбом. " + scene.title);
      if (players[scene.id]) {
        unmountCard = players[scene.id].mount(stage, scene);
      } else {
        const portrait = button("ga-card-portrait", "", () => openAlbum(portrait, scenes.indexOf(scene)));
        portrait.append(photo(scene.photo, ""), el("span", "", scene.title));
        stage.append(portrait);
      }
    }
    select(first);
  }
  const observer = new MutationObserver(mountPoster);
  observer.observe(panel, {childList:true});
  mountPoster();

  const bar = el("header", "ga-bar");
  bar.append(el("span", "", "Альбом Галины и Владимира"));
  const close = button("ga-close", "Закрыть ×", requestClose);
  bar.append(close);
  const spread = el("div", "ga-spread");
  const left = el("div", "ga-photo-leaf");
  const picture = button("ga-picture", "", reveal);
  picture.setAttribute("aria-controls", "ga-story");
  const fig = el("figure", "ga-figure");
  const caption = el("figcaption", "ga-caption");
  const interactive = el("div", "ga-interactive");
  fig.append(picture, interactive, caption);
  left.append(fig);
  const right = el("article", "ga-paper-leaf");
  const date = el("p", "ga-date");
  const title = el("h2", "ga-title");
  title.id = "ga-title";
  const pull = button("ga-pull", "Прочитать воспоминание ↗", reveal);
  pull.setAttribute("aria-controls", "ga-story");
  const story = el("div", "ga-story");
  story.id = "ga-story";
  const resources = el("div", "ga-resources");
  const people = el("div", "ga-people");
  right.append(date, title, pull, story, resources, people);
  spread.append(left, right);
  const nav = el("nav", "ga-strip");
  nav.setAttribute("aria-label", "Листы альбома");
  const prev = button("ga-step", "←", () => turn(active - 1));
  const next = button("ga-step", "→", () => turn(active + 1));
  prev.setAttribute("aria-label", "Предыдущая фотография");
  next.setAttribute("aria-label", "Следующая фотография");
  const thumbs = el("div", "ga-thumbs");
  const tabs = scenes.map((scene, index) => {
    const tab = button("ga-tab", "", () => turn(index));
    tab.setAttribute("aria-label", scene.title);
    tab.title = scene.title;
    const im = photo(prints[scene.id] || scene.photo, "");
    im.loading = "lazy";
    tab.append(im);
    thumbs.append(tab);
    return tab;
  });
  nav.append(prev, thumbs, next);
  const announce = el("div", "ga-sr");
  announce.setAttribute("role", "status");
  const wrap = el("div", "ga-book");
  wrap.append(bar, spread, nav, announce);
  dialog.append(wrap);
  document.body.append(dialog);

  function openAlbum(trigger, index = 0, fromTree = false) {
    if (dialog.open) return;
    opener = trigger;
    history.pushState({...history.state, familyAlbum:scenes[index].id, treeAlbum:fromTree}, "", location.href);
    show(index);
  }
  function show(index) {
    if (!dialog.open) dialog.showModal();
    turn(index);
    close.focus({preventScroll:true});
  }
  function turn(index) {
    if (!scenes[index]) return;
    const scene = scenes[index];
    spread.scrollTop = 0;
    unmountSpread?.();
    unmountSpread = undefined;
    interactive.replaceChildren();
    const player = players[scene.id];
    interactive.hidden = !player;
    picture.hidden = Boolean(player);
    dialog.classList.toggle("ga-staged", Boolean(player));
    dialog.dataset.chapter = scene.id;
    if (player) unmountSpread = player.mount(interactive, scene);
    active = index;
    dialog.dataset.ink = String(index % 3);
    dialog.classList.remove("ga-read");
    const pictured = (scene.pictured || []).map(id => personNames.get(id)).filter(Boolean);
    const frame = photo(scene.photo, scene.alt || (pictured.length ? "На фотографии: " + pictured.join(", ") : "Снимок из семейного альбома"));
    picture.replaceChildren(frame);
    picture.setAttribute("aria-label", scene.caption || scene.testimony ? "Открыть воспоминание — " + scene.title : "Открыть фотографию крупнее");
    picture.setAttribute("aria-expanded", "false");
    caption.textContent = scene.credit || "";
    caption.hidden = scene.id === "suitcases"; // This plate captions the portrait when the parcel opens.
    date.textContent = scene.date || "";
    date.hidden = !scene.date;
    title.textContent = scene.title;
    story.replaceChildren();
    for (const paragraph of scene.caption?.split("\n\n") || []) story.append(el("p", "", paragraph));
    for (const para of String(scene.testimony || "").split(/\n+/).filter(Boolean)) {
      story.append(el("p", "ga-quote", para));
    }
    story.hidden = true;
    pull.hidden = !scene.caption && !scene.testimony;
    pull.setAttribute("aria-expanded", "false");
    pull.textContent = scene.caption || scene.testimony ? "Прочитать воспоминание ↗" : "Прочитать подпись ↗";
    resources.replaceChildren(link("Фотография крупнее ↗", scene.photo));
    if (scene.sourceUrl) resources.append(link("Источник снимка ↗", scene.sourceUrl));
    if (scene.testimonyUrl) resources.append(link("Источник рассказа ↗", scene.testimonyUrl));
    people.replaceChildren();
    for (const id of scene.people || []) {
      const name = personNames.get(id);
      if (name && id !== location.hash.slice(1)) {
        const label = id === "P-0157" ? name + " (отец Владимира)" : id === "P-0159" ? name + " (брат Владимира)" : name;
        people.append(button("ga-person", label, () => { nextPerson = id; requestClose(); }));
      }
    }
    if (people.childElementCount) people.prepend(el("p", "ga-people-label", "Участники рассказа"));
    prev.disabled = index === 0;
    next.disabled = index === scenes.length - 1;
    tabs.forEach((tab, i) => {
      if (index === i) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    });
    if (history.state?.familyAlbum && history.state.familyAlbum !== scene.id) {
      history.replaceState({...history.state, familyAlbum:scene.id}, "", location.href);
    }
    announce.textContent = scene.title + ". Фотография " + (index + 1) + " из " + scenes.length;
  }
  function reveal(event) {
    if (pull.hidden) { resources.querySelector("a").click(); return; }
    const opened = story.hidden;
    story.hidden = !opened;
    dialog.classList.toggle("ga-read", opened);
    pull.setAttribute("aria-expanded", String(opened));
    picture.setAttribute("aria-expanded", String(opened));
    picture.setAttribute("aria-label", (opened ? "Свернуть текст — " : "Раскрыть текст — ") + scenes[active].title);
    pull.textContent = opened ? "Свернуть текст ↑" : (scenes[active].caption || scenes[active].testimony) ? "Прочитать воспоминание ↗" : "Прочитать подпись ↗";
    if (opened && event?.currentTarget === picture) {
      const page = spread.getBoundingClientRect();
      const line = pull.getBoundingClientRect();
      if (line.top >= page.bottom) {
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        spread.scrollBy({top:line.top-page.top, behavior:reduced ? "instant" : "smooth"});
      }
    }
  }
  function dismiss() {
    if (!dialog.open) return;
    unmountSpread?.();
    unmountSpread = undefined;
    dialog.close();
    const id = nextPerson;
    nextPerson = null;
    requestAnimationFrame(() => {
      if (id) {
        const tile = document.querySelector('#cards [data-id="' + CSS.escape(id) + '"]');
        if (tile) tile.click();
        else location.hash = id;
      } else if (opener?.isConnected) opener.focus({preventScroll:true});
      else panel.querySelector(".ga-entry")?.focus({preventScroll:true});
    });
  }
  function requestClose() {
    if (waitingForBack) return;
    if (history.state?.familyAlbum) { waitingForBack = true; history.back(); }
    else dismiss();
  }
  dialog.addEventListener("cancel", event => { event.preventDefault(); requestClose(); });
  dialog.addEventListener("click", event => { if (event.target === dialog) requestClose(); });
  dialog.addEventListener("keydown", event => {
    // Keep the board's own shortcuts behind the native dialog.
    event.stopPropagation();
    if (event.target.closest(".ga-interactive") || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowRight") { event.preventDefault(); turn(active + 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); turn(active - 1); }
  });
  // A shared link explicitly selects a spread. Remove the launch parameter so Back returns to the person.
  function openLinkedSpread() {
    const url = new URL(location.href);
    const id = url.searchParams.get("album");
    const index = scenes.findIndex(scene => scene.id === id);
    if (index < 0 || !owners.has(location.hash.slice(1))) return;
    mountPoster();
    const trigger = panel.querySelector(".ga-entry");
    if (!trigger) return;
    url.searchParams.delete("album");
    history.replaceState(history.state, "", url);
    openAlbum(trigger, index);
  }
  if (document.readyState === "loading" || !panel.querySelector("h2")) {
    window.addEventListener("DOMContentLoaded", openLinkedSpread, {once:true});
  } else openLinkedSpread();
  window.addEventListener("family:open-board-story", event => {
    const {kind, key, trigger} = event.detail || {};
    if (kind !== "album") return;
    const index = scenes.findIndex(scene => scene.id === key);
    if (index >= 0) openAlbum(trigger, index, true);
  });
  window.addEventListener("popstate", () => {
    waitingForBack = false;
    const index = scenes.findIndex(scene => scene.id === history.state?.familyAlbum);
    if (index >= 0 && (history.state?.treeAlbum || owners.has(location.hash.slice(1)))) {
      if (!history.state?.treeAlbum) opener = panel.querySelector(".ga-entry");
      show(index);
    } else dismiss();
  });
})();
