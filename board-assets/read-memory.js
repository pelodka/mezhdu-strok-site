(() => {
  "use strict";

  const stories = {
    birthday: {
      tab: "Антон",
      person: "P-0001",
      counterpart: "angren",
      jump: "Перейти к словам Галины о четырнадцати годах",
      author: "Антон Владимирович Марьясов",
      title: "День рождения",
      date: "1994 год",
      quote: "когда мне было 14 лет кирилл был у меня на дне рождении",
      context: "Антону исполнилось четырнадцать. Он помнит, что на праздник пришёл Кирилл, его брат по отцу. Сколько лет тогда было самому Кириллу, Антон не помнит.",
      provenance: "Записано со слов Антона. В семейном архиве хранится пересказ его воспоминания.",
    },
    angren: {
      tab: "Галина",
      person: "P-0005",
      counterpart: "birthday",
      jump: "Перейти к словам Антона о четырнадцати годах",
      author: "Галина Алексеевна Марьясова, урождённая Мязина",
      title: "Поездка в Ангрен",
      date: "Около 1971–1972 годов",
      quote: "мне где то было лет 14",
      context: "Галина приехала с родителями, Алексеем и Елизаветой, в Ангрен к деду Петру и бабушке Дуне. Она видела, как к бабушке приходили женщины, и попросила научить её помогать людям. Точный год поездки Галина не назвала.",
      provenance: "Семейное свидетельство Галины. Антон прислал рассказ матери 30 ноября 2026 года. В записи сохранена её орфография.",
    }
  };
  const narrow = window.matchMedia("(max-width: 680px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reader;
  let travellingMark;
  let markAnimation;
  let previousFocus;
  let previousOwner;
  let restoreOnClose = true;
  let selectedKey;
  const tabs = new Map();
  const entries = new Map();

  function element(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text) item.textContent = text;
    return item;
  }

  function selectStory(key) {
    selectedKey = key;
    for (const [storyKey, entry] of entries) {
      const selected = storyKey === key;
      const tab = tabs.get(storyKey);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      entry.hidden = narrow.matches && !selected;
      entry.dataset.selected = String(selected);
      if (narrow.matches) {
        entry.setAttribute("role", "tabpanel");
        entry.setAttribute("aria-labelledby", tab.id);
      } else {
        entry.removeAttribute("role");
        entry.setAttribute("aria-labelledby", "memory-title-" + storyKey);
      }
    }
  }

  function followAge(origin, nextKey) {
    const start = origin.getBoundingClientRect();
    const ink = getComputedStyle(origin);
    const fromInk = ink.getPropertyValue("--plate-ink").trim();
    const typeSize = ink.fontSize;
    selectStory(nextKey);
    const destination = entries.get(nextKey).querySelector(".memory-age");
    destination.focus({ preventScroll: true });
    destination.scrollIntoView({ block: "nearest", behavior: "instant" });
    markAnimation?.cancel();
    if (reducedMotion.matches || !travellingMark.animate) return;
    const end = destination.getBoundingClientRect();
    const page = travellingMark.parentElement.getBoundingClientRect();
    const x = rect => rect.left + rect.width / 2 - page.left;
    const y = rect => rect.top + rect.height / 2 - page.top;
    const at = (x, y, turn, size) => "translate(" + x + "px, " + y + "px) translate(-50%, -50%) rotate(" + turn + "deg) scale(" + size + ")";
    const direction = nextKey === "angren" ? 1 : -1;
    const halfway = (x(start) + x(end)) / 2 + (narrow.matches ? direction * 38 : 0);
    const midY = (y(start) + y(end)) / 2 - (narrow.matches ? 13 : 30);
    const toInk = getComputedStyle(destination).getPropertyValue("--plate-ink").trim();
    travellingMark.style.width = start.width + "px";
    travellingMark.style.height = start.height + "px";
    travellingMark.style.fontSize = typeSize;
    markAnimation = travellingMark.animate([
      {transform: at(x(start), y(start), 0, 1), background: fromInk, opacity: 1},
      {offset: .42, transform: at(halfway, midY, direction * -11, narrow.matches ? 2.15 : 2.6),
        background: "#211b1c", boxShadow: "-5px 2px #d33a23, 5px -2px #244697", opacity: 1},
      {offset: .82, transform: at(x(end), y(end) - 3, direction * 4, 1.19), background: toInk,
        boxShadow: "-2px 1px #d33a23, 2px -1px #244697", opacity: 1},
      {offset: .94, transform: at(x(end), y(end), 0, 1), background: toInk, opacity: 1},
      {transform: at(x(end), y(end), 0, 1), background: toInk, opacity: 0}
    ], {duration: 525, easing: "cubic-bezier(.3,.07,.28,1)"});
  }

  function buildStory(key, story) {
    const entry = element("article", "memory-entry");
    entry.id = "memory-entry-" + key;
    const head = element("header", "memory-entry-head");
    const heading = element("h3", "", story.title);
    heading.id = "memory-title-" + key;
    heading.tabIndex = -1;
    head.append(element("p", "memory-date", story.date), heading);

    const voice = element("figure", "memory-voice");
    const quote = element("blockquote");
    // Keep the speaker's spelling intact while marking the age shared by the accounts.
    const [before, after] = story.quote.split("14");
    const age = element("button", "memory-age", "14");
    age.type = "button";
    age.title = story.jump;
    age.setAttribute("aria-label", "14. " + story.jump);
    age.addEventListener("click", () => followAge(age, story.counterpart));
    quote.append("«" + before, age, after + "»");
    voice.append(quote, element("figcaption", "", story.author));

    const source = element("footer", "memory-source");
    const onTree = element("a", "memory-on-tree", story.tab + " на дереве");
    onTree.href = "#pin-" + story.person;
    onTree.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      restoreOnClose = false;
      reader.close();
      window.dispatchEvent(new CustomEvent("family:focus-person", {detail: {id: story.person}}));
      if (location.hash === onTree.hash) event.preventDefault();
    });
    const links = element("div", "memory-source-links");
    links.append(onTree);
    source.append(element("p", "", story.provenance), links);
    entry.append(head, voice, element("p", "memory-context", story.context), source);
    entries.set(key, entry);
    return entry;
  }

  function buildReader() {
    reader = element("dialog");
    reader.id = "memory-reader";
    reader.setAttribute("aria-labelledby", "memory-title");
    const page = element("div", "memory-page");
    const top = element("div", "memory-top");
    const title = element("h2", "memory-poster-title", "Мне тоже 14");
    title.id = "memory-title";
    const close = element("button", "memory-close", "Закрыть");
    close.type = "button";
    const cross = element("span", "", "×");
    cross.setAttribute("aria-hidden", "true");
    close.append(cross);
    close.addEventListener("click", () => reader.close());
    top.append(title, close);
    const content = element("div", "memory-content");
    const plate = element("figure", "memory-poster");
    const image = element("img");
    image.width = 1536;
    image.height = 1024;
    image.alt = "На красной половине плаката двое за столом и торт со свечами «14». На синей пассажир смотрит на горы из окна. Обе сцены соединяет большое число 14.";
    image.src = "board-assets/mne-tozhe-14.webp";
    const intro = element("figcaption", "memory-intro", "Мать и сын вспоминают свои четырнадцать лет. Нажмите «14» в цитате, чтобы перейти к другому рассказу.");
    plate.append(image, intro);
    const voices = element("div", "memory-stories");
    const tabList = element("div", "memory-tabs");
    tabList.setAttribute("role", "tablist");
    tabList.setAttribute("aria-label", "Выбрать рассказ");
    const spread = element("div", "memory-spread");
    for (const [key, story] of Object.entries(stories)) {
      const tab = element("button", "", story.tab);
      tab.type = "button";
      tab.id = "memory-tab-" + key;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "memory-entry-" + key);
      tab.addEventListener("click", () => selectStory(key));
      tabs.set(key, tab);
      tabList.append(tab);
      spread.append(buildStory(key, story));
    }
    tabList.addEventListener("keydown", event => {
      const keys = [...tabs.keys()];
      const index = keys.indexOf(selectedKey);
      let next;
      if (event.key === "ArrowLeft") next = (index - 1 + keys.length) % keys.length;
      else if (event.key === "ArrowRight") next = (index + 1) % keys.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = keys.length - 1;
      else return;
      event.preventDefault();
      selectStory(keys[next]);
      tabs.get(selectedKey).focus();
    });
    let swipe;
    spread.addEventListener("pointerdown", event => {
      swipe = null;
      if (narrow.matches && event.isPrimary && event.pointerType === "touch" &&
          !event.target.closest("a, button")) {
        swipe = {x: event.clientX, y: event.clientY, id: event.pointerId};
      }
    });
    spread.addEventListener("pointercancel", () => { swipe = null; });
    spread.addEventListener("pointerup", event => {
      if (!swipe || event.pointerId !== swipe.id) return;
      const dx = event.clientX - swipe.x, dy = event.clientY - swipe.y;
      swipe = null;
      if (Math.abs(dx) < 52 || Math.abs(dx) < Math.abs(dy) * 1.8 || !window.getSelection()?.isCollapsed) return;
      const next = dx < 0 ? "angren" : "birthday";
      if (next === selectedKey) return;
      selectStory(next);
      tabs.get(next).focus({preventScroll: true});
    });
    travellingMark = element("span", "memory-travelling-mark", "14");
    travellingMark.setAttribute("aria-hidden", "true");
    voices.append(tabList, spread);
    content.append(plate, voices);
    page.append(top, content, travellingMark);
    reader.append(page);
    document.body.append(reader);
    let backdropPress = false;
    reader.addEventListener("pointerdown", event => { backdropPress = event.target === reader; });
    reader.addEventListener("click", event => {
      if (event.target === reader && backdropPress) reader.close();
    });
    reader.addEventListener("close", () => {
      markAnimation?.cancel();
      if (!reader.open && restoreOnClose) {
        const owner = previousOwner && document.querySelector('.card[data-id="' + CSS.escape(previousOwner) + '"]');
        const focus = previousFocus?.isConnected ? previousFocus :
          document.querySelector("#detail-panel[open] #panel-close") || owner || document.getElementById("viewport");
        focus?.focus({ preventScroll: true });
      }
    });
    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) markAnimation?.cancel();
    });
    narrow.addEventListener("change", () => {
      const focused = document.activeElement;
      const formerlyFocusedEntry = focused?.closest(".memory-entry");
      selectStory(selectedKey);
      if (!reader.open) return;
      if (narrow.matches && formerlyFocusedEntry?.hidden) tabs.get(selectedKey).focus();
      if (!narrow.matches && tabList.contains(focused)) {
        entries.get(selectedKey).querySelector("h3").focus({ preventScroll: true });
      }
    });
  }

  function openMemory(key, trigger) {
    if (!Object.hasOwn(stories, key)) return;
    if (!reader) buildReader();
    if (!reader.open) {
      restoreOnClose = true;
      previousFocus = trigger instanceof Element && typeof trigger.focus === "function" ? trigger : document.activeElement;
      previousOwner = previousFocus?.closest("[data-owner]")?.dataset.owner;
      selectStory(key);
      reader.showModal();
    } else {
      selectStory(key);
    }
    reader.scrollTop = 0;
    const focus = narrow.matches ? tabs.get(key) : entries.get(key).querySelector("h3");
    focus.focus({ preventScroll: true });
  }
  window.addEventListener("family:read-memory", event => openMemory(event.detail?.key, event.detail?.trigger));
  function openLinkedMemory() {
    const url = new URL(location.href);
    const key = url.searchParams.get("memory");
    if (!Object.hasOwn(stories, key)) return;
    const pin = /^#pin-(P-\d+)$/.exec(url.hash);
    const trigger = pin && document.querySelector('.card[data-id="' + pin[1] + '"]');
    openMemory(key, trigger || document.getElementById("viewport"));
    url.searchParams.delete("memory");
    try {
      history.replaceState(history.state, "", url);
    } catch (error) {
      // Some browsers restrict rewriting the query of a local file URL.
      if (error.name !== "SecurityError") throw error;
    }
  }
  if (document.readyState === "loading" || document.readyState === "interactive") {
    document.addEventListener("DOMContentLoaded", openLinkedMemory, {once: true});
  } else {
    openLinkedMemory();
  }
  window.addEventListener("popstate", () => {
    if (reader?.open) {
      restoreOnClose = false;
      reader.close();
    }
  });
})();
