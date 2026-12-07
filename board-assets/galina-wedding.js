(() => {
  "use strict";

  const poster = "board-assets/galina-monday.webp";
  const portraits = [
    {name:"Женщина слева", x:16, y:55, note:"Антон предполагает, что это его бабушка по матери, Елизавета Лаврентьевна Мязина."},
    {name:"Владимир Марьясов", x:35, y:46, note:"Жених. Антон назвал этот снимок свадебной фотографией своих родителей."},
    {name:"Галина Мязина", x:55, y:51, note:"Невеста с букетом. После свадьбы Галина стала Марьясовой."},
    {name:"Мужчина справа", x:82, y:46, note:"Антон узнал в нём своего деда. Кого из двух дедов он имел в виду, пока неизвестно."}
  ];

  function element(tag, cls, content) {
    const node = document.createElement(tag);
    node.className = cls;
    if (content) node.textContent = content;
    return node;
  }

  function button(cls, label) {
    const node = element("button", cls);
    node.type = "button";
    node.setAttribute("aria-label", label);
    return node;
  }

  function image(url, text, cls) {
    const node = element("img", cls);
    node.src = url;
    node.alt = text;
    node.draggable = false;
    return node;
  }

  function mount(container, scene) {
    if (!container || !scene?.photo) return;
    const root = element("section", "gw-root");
    root.setAttribute("aria-label", "Боковая дверь ЗАГСа");
    const stage = element("div", "gw-stage");
    const street = element("div", "gw-street");
    street.append(image(poster, "", "gw-facade"));
    const aperture = element("div", "gw-aperture");
    const print = element("div", "gw-print");
    print.append(image(scene.photo, "Свадебная фотография Галины и Владимира, переданная их сыном Антоном.", "gw-photo"));
    aperture.append(print);
    aperture.setAttribute("aria-hidden", "true");
    const leaf = element("div", "gw-shutter");
    leaf.append(element("div", "gw-leaf"));
    leaf.setAttribute("aria-hidden", "true");
    const entry = button("gw-enter", "Открыть боковую дверь и увидеть свадебную фотографию");
    entry.setAttribute("aria-expanded", "false");
    const handle = element("span", "gw-handle");
    const sign = element("span", "gw-sign", "С чёрного хода");
    sign.append(element("span", "gw-arrow", "↗"));
    entry.append(handle, sign);
    stage.append(street, aperture, leaf, entry);

    const notes = element("div", "gw-notes");
    const annotation = element("div", "gw-annotation");
    annotation.setAttribute("role", "status");
    annotation.setAttribute("aria-live", "polite");
    annotation.setAttribute("aria-atomic", "true");
    const back = button("gw-back", "Вернуться к плакату и закрыть дверь");
    back.append(element("span", "gw-back-icon", "↶"), document.createTextNode("К двери"));
    notes.append(annotation, back);
    root.append(stage, notes);
    container.replaceChildren(root);

    let opened = false;
    let selected = -1;
    const dots = portraits.map((person, index) => {
      const dot = button("gw-dot", person.name);
      dot.style.left = person.x + "%";
      dot.style.top = person.y + "%";
      dot.setAttribute("aria-pressed", "false");
      dot.tabIndex = -1;
      dot.append(element("span", "gw-cross"), element("span", "gw-name", person.name));
      dot.addEventListener("click", () => select(index));
      print.append(dot);
      return dot;
    });

    function select(index) {
      selected = selected === index ? -1 : index;
      dots.forEach((dot, i) => dot.setAttribute("aria-pressed", String(i === selected)));
      if (selected < 0) {
        annotation.replaceChildren(element("strong", "", "Кто на снимке?"), element("span", "", "Нажмите на отметку возле человека."));
        return;
      }
      const person = portraits[selected];
      annotation.replaceChildren(element("strong", "", person.name), element("span", "", person.note));
    }

    function showQuote() {
      annotation.replaceChildren(element("span", "gw-voice", "«…в понедельник мы уже расписывались в ЗАГСЕ с чёрного входа…»"), element("span", "gw-by", "Из воспоминаний Галины"));
    }

    function toggle(next) {
      opened = next;
      selected = -1;
      root.toggleAttribute("data-open", opened);
      entry.inert = opened;
      aperture.setAttribute("aria-hidden", String(!opened));
      entry.setAttribute("aria-expanded", String(opened));
      for (const dot of dots) dot.tabIndex = opened ? 0 : -1;
      back.hidden = !opened;
      if (opened) {
        select(-1);
        dots[0].focus({preventScroll:true});
        root.dispatchEvent(new CustomEvent("galina-wedding-reveal", {bubbles:true}));
      } else {
        dots.forEach(dot => dot.setAttribute("aria-pressed", "false"));
        showQuote();
        entry.focus({preventScroll:true});
      }
    }

    // Opening and returning stay inside this scene. The album owns its own history.
    entry.addEventListener("click", () => toggle(true));
    back.addEventListener("click", () => toggle(false));
    root.addEventListener("click", event => event.stopPropagation());
    root.addEventListener("keydown", event => {
      if (!opened) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        toggle(false);
        return;
      }
      if (!event.target.classList.contains("gw-dot")) return;
      const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
      if (!horizontal) return;
      event.preventDefault();
      event.stopPropagation();
      const step = event.key === "ArrowLeft" ? -1 : 1;
      dots[(dots.indexOf(event.target) + step + dots.length) % dots.length].focus();
    });

    // First paint must not steal focus from the album or start a transition.
    back.hidden = true;
    showQuote();
    return () => root.remove();
  }

  window.GalinaWedding = Object.freeze({mount});
})();
