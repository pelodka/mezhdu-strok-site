(() => {
  "use strict";

  // The cords and city buttons share this print coordinate system.
  const width = 600;
  const height = 400;
  const ink = "#152f4c";
  const blue = "#134a77";
  const paper = "#f1d9ab";
  const knot = [156, 144];
  const stops = [
    {city: "Ачинск", label: "Отъезд", x: 294, y: 87, memory: "Галина и маленький Антон жили у отца Володи. Володя приезжал по выходным. Когда Галина сказала, что уезжает в Тулу, он решил ехать с ними."},
    {city: "Тула", label: "Домой", x: 373, y: 302, memory: "Домой вернулись втроём. Семья поселилась в квартире, на которую обменяли воркутинскую. Галина пошла работать в исследовательскую лабораторию политехнического института."}
  ];
  const asset = document.currentScript?.src;
  const coverURL = asset ? new URL("galina-parcel.webp", asset).href : "board-assets/galina-parcel.webp";
  const held = new WeakMap();

  function element(tag, name, label) {
    const node = document.createElement(tag);
    node.className = name;
    if (label) node.textContent = label;
    return node;
  }

  function action(name, label) {
    const node = element("button", name, label);
    node.type = "button";
    return node;
  }

  function clamp(value) {
    return Math.min(1, Math.max(0, value));
  }

  function ease(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }

  // Sample each path by arc length. The loose end of the same cord can
  // sweep out the journey without its loops suddenly popping into straight lines.
  function sampleCord(first, curves) {
    const points = [first];
    const distance = [0];
    let start = first;
    for (const [ax, ay, bx, by, cx, cy] of curves) {
      for (let step = 1; step <= 24; step++) {
        const t = step / 24;
        const q = 1 - t;
        const x = q ** 3 * start[0] + 3 * q ** 2 * t * ax + 3 * q * t ** 2 * bx + t ** 3 * cx;
        const y = q ** 3 * start[1] + 3 * q ** 2 * t * ay + 3 * q * t ** 2 * by + t ** 3 * cy;
        const prev = points[points.length - 1];
        distance.push(distance[distance.length - 1] + Math.hypot(x - prev[0], y - prev[1]));
        points.push([x, y]);
      }
      start = [cx, cy];
    }
    const total = distance[distance.length - 1];
    let j = 1;
    return Array.from({length: 190}, (_, i) => {
      const target = total * i / 189;
      while (j < distance.length - 1 && distance[j] < target) j++;
      const f = (target - distance[j - 1]) / (distance[j] - distance[j - 1] || 1);
      return points[j - 1].map((v, k) => v + (points[j][k] - v) * f);
    });
  }

  const bound = sampleCord([knot[0] - 48, knot[1] + 58], [
    [-38, 50, -10, 15, 4, 2], [20, -33, 72, -56, 69, -38],
    [70, -18, 4, 20, -3, -1], [-17, -9, -64, -73, -71, -49],
    [-76, -15, -21, 9, 5, 0], [32, -8, 4, 26, -9, 17],
    [-13, 7, 0, -2, 12, 6], [39, 24, 36, 49, 67, 61]
  ].map(values => values.map((n, i) => n + knot[i % 2])));
  const [departure, arrival] = stops;
  const released = sampleCord([departure.x, departure.y], [
    [departure.x - 55, 121, 439, 143, 403, 192],
    [375, 228, 281, 215, 307, 258],
    [318, 277, 358, 283, arrival.x, arrival.y]
  ]);

  function coarsePaper() {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 112;
    const ctx = tile.getContext("2d");
    if (!ctx) return null;
    let seed = 379;
    const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 1650; i++) {
      const x = random() * 112;
      const y = random() * 112;
      ctx.fillStyle = i % 4 ? "rgba(60,39,15,.10)" : "rgba(255,253,225,.55)";
      ctx.fillRect(x, y, .5 + random() * 2, .6 + random() * 1.1);
    }
    return tile;
  }

  function mount(container, scene) {
    held.get(container)?.();
    const root = element("section", "gl-luggage");
    root.lang = "ru";
    root.setAttribute("aria-label", scene.title);
    const plate = element("div", "gl-plate");
    const canvas = element("canvas", "gl-print");
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    const portrait = element("figure", "gl-portrait");
    if (scene.photo) {
      const image = element("img", "gl-portrait-photo");
      image.src = scene.photo;
      image.alt = "Альбомный портрет Елизаветы Лаврентьевны";
      image.decoding = "async";
      portrait.append(image, element("figcaption", "gl-portrait-credit", scene.credit));
    }
    const opener = action("gl-untie");
    opener.setAttribute("aria-label", "Развязать узел и открыть путь из Ачинска домой в Тулу");
    opener.setAttribute("aria-expanded", "false");
    const cue = element("span", "gl-cue");
    cue.append(element("span", "", "Из Ачинска"), element("strong", "", "в Тулу"));
    const instruction = element("span", "gl-gesture", "Развязать узел ↗");
    opener.append(cue, instruction);
    const controls = element("div", "gl-stops");
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Из Ачинска в Тулу");
    const info = element("div", "gl-info");
    const memory = element("p", "gl-memory");
    memory.setAttribute("aria-live", "polite");
    memory.setAttribute("aria-atomic", "true");
    for (const stop of stops) {
      const line = element("span", "gl-memory-line");
      line.append(element("strong", "gl-memory-city", stop.city + ". "), element("span", "gl-memory-text", stop.memory));
      memory.append(line);
    }
    const replay = action("gl-replay", "↶  Снова завязать");
    info.append(memory, replay);

    let active = 0;
    const buttons = stops.map((stop, i) => {
      const button = action("gl-stop");
      button.append(element("small", "", stop.label), element("span", "", stop.city));
      button.style.left = (stop.x / width * 100) + "%";
      button.style.top = (stop.y / height * 100) + "%";
      button.style.setProperty("--gl-angle", (i ? 3 : -5) + "deg");
      button.addEventListener("click", () => select(i));
      button.addEventListener("keydown", e => {
        const index = {ArrowRight:i + 1, ArrowDown:i + 1, ArrowLeft:i - 1, ArrowUp:i - 1, Home:0, End:stops.length - 1}[e.key];
        if (index === undefined) return;
        e.preventDefault();
        const next = (index + stops.length) % stops.length;
        select(next);
        buttons[next].focus({preventScroll:true});
      });
      controls.append(button);
      return button;
    });
    function select(index) {
      active = index;
      buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
      [...memory.children].forEach((line, i) => line.setAttribute("aria-hidden", String(i !== index)));
    }
    plate.append(canvas, portrait, controls, opener);
    root.append(plate, info);
    container.append(root);
    select(0);

    const cover = new Image();
    const grain = ctx && coarsePaper();
    const pattern = grain && ctx.createPattern(grain, "repeat");
    let progress = 0;
    let target = 0;
    let frame = 0;
    let dead = false;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");

    function drawPaper() {
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, width, height);
      // A dark strip holds the loose album portrait. Two tracks are cut
      // into the red edge, carrying the marks of the closed parcel across.
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(width + 3, 28); ctx.lineTo(width + 3, 404);
      ctx.lineTo(512, 404); ctx.lineTo(583, 47); ctx.closePath(); ctx.clip();
      ctx.fillStyle = "#c9472f"; ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = ink; ctx.lineWidth = 3;
      for (let y = 16; y < 425; y += 18) {
        ctx.beginPath(); ctx.moveTo(489, y + 12); ctx.lineTo(623, y - 22); ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.moveTo(-20, -5); ctx.lineTo(232, -5);
      ctx.lineTo(246, 126); ctx.lineTo(239, 206);
      ctx.lineTo(246, 303); ctx.lineTo(231, 410); ctx.lineTo(-20, 410);
      ctx.fill();
      ctx.strokeStyle = "#b56547";
      ctx.lineWidth = 1;
      for (let y = 14; y < height; y += 11) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(15 + (y % 17), y - 5);
        ctx.stroke();
      }
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, width, height);
      }
    }

    function fallbackParcel() {
      ctx.fillStyle = "#cf422c";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = paper;
      ctx.beginPath();
      ctx.moveTo(64, 139); ctx.quadraticCurveTo(169, 64, 356, 93);
      ctx.lineTo(524, 173); ctx.lineTo(506, 314); ctx.lineTo(345, 366);
      ctx.lineTo(58, 308); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = blue;
      for (let i = -75; i < 680; i += 23) {
        ctx.lineWidth = i % 3 === 0 ? 8 : 3;
        ctx.beginPath(); ctx.moveTo(i, 40);
        ctx.quadraticCurveTo(i - 93, 212, i + 28, 384); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(62, 205); ctx.quadraticCurveTo(246, 182, 346, 257);
      ctx.lineTo(524, 200); ctx.stroke();
    }

    function drawBundle(t) {
      const split = ease((t - .37) / .48);
      if (split >= 1) return;
      ctx.save();
      ctx.globalAlpha = 1 - ease((t - .36) / .49);
      ctx.translate(-42 * split, 45 * split);
      ctx.rotate(-.06 * split);
      if (cover.complete && cover.naturalWidth > 0) {
        const scale = Math.max(width / cover.naturalWidth, height / cover.naturalHeight);
        const sw = width / scale, sh = height / scale;
        const sx = (cover.naturalWidth - sw) / 2, sy = (cover.naturalHeight - sh) / 2;
        // Tug the printed fibres themselves before the sheet opens. Moving
        // adjacent strips by different amounts loosens the big blue knot.
        if (t > 0 && t < .4) {
          const pulse = Math.sin(Math.PI * t / .4);
          for (let y = 0; y < height; y += 5) {
            const band = Math.exp(-((y - knot[1]) ** 2) / 1800);
            const shift = (y - knot[1]) * .48 * pulse * band;
            ctx.drawImage(cover, sx, sy + y / scale, sw, 5 / scale,
              shift - .5, y, width + 1, 5.3);
          }
          ctx.restore();
          return;
        }
        for (let i = 0; i < 3; i++) {
          const h = height / 3, fromY = i * h;
          ctx.drawImage(cover, sx, sy + fromY / scale, sw, h / scale,
            split * [-74, 38, -125][i], fromY + split * [-48, 9, 96][i], width, h + .2);
        }
      } else fallbackParcel();
      ctx.restore();
    }

    function drawCord(t) {
      const opacity = cover.complete && cover.naturalWidth && t < .23 ? ease(t / .18) : 1;
      ctx.save();
      ctx.globalAlpha = opacity;
      const path = new Path2D();
      for (let i = 0; i < bound.length; i++) {
        const u = i / (bound.length - 1);
        const f = ease((t - .06 - u * .19) / .66);
        const wave = Math.sin(f * Math.PI) * Math.sin(u * Math.PI);
        const x = bound[i][0] + (released[i][0] - bound[i][0]) * f + Math.sin(5 * u - 3 * t) * 62 * wave;
        const y = bound[i][1] + (released[i][1] - bound[i][1]) * f - 67 * wave;
        if (i) path.lineTo(x, y); else path.moveTo(x, y);
      }
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = ink; ctx.lineWidth = 9 - 2 * t; ctx.stroke(path);
      ctx.strokeStyle = "#34789a"; ctx.lineWidth = 4 - t; ctx.stroke(path);
      ctx.strokeStyle = paper; ctx.lineWidth = 1.5; ctx.setLineDash([2, 6]);
      ctx.stroke(path);
      if (t > .8) {
        const i = Math.floor(released.length * .52);
        const [x, y] = released[i];
        const [nextX, nextY] = released[i + 1];
        ctx.translate(x, y); ctx.rotate(Math.atan2(nextY - y, nextX - x));
        ctx.globalAlpha = ease((t - .8) / .2);
        ctx.beginPath();
        ctx.moveTo(-6, -7); ctx.lineTo(3, 0); ctx.lineTo(-6, 7);
        ctx.setLineDash([]); ctx.strokeStyle = ink; ctx.lineWidth = 6; ctx.stroke();
        ctx.strokeStyle = paper; ctx.lineWidth = 2.5; ctx.stroke();
      }
      ctx.restore();
    }

    function draw() {
      if (!ctx || dead) return;
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      drawPaper();
      drawBundle(progress);
      drawCord(progress);
    }

    function fit() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const scale = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(rect.width * scale);
      canvas.height = Math.round(rect.height * scale);
      draw();
    }

    function layers(ready) {
      controls.hidden = !ready;
      portrait.hidden = !ready || !scene.photo;
      opener.hidden = ready;
      replay.inert = !ready;
      root.classList.toggle("gl-revealed", ready);
    }
    layers(false);

    function move(to, keyboard) {
      cancelAnimationFrame(frame);
      const from = progress;
      target = to;
      root.classList.add("gl-moving");
      opener.setAttribute("aria-expanded", String(Boolean(to)));
      if (!to) {
        layers(false);
        if (keyboard) opener.focus({preventScroll:true});
        select(0);
      }
      const started = performance.now();
      const duration = reduce.matches ? 0 : (to ? 1250 : 700) * Math.abs(to - from);
      function tick(now) {
        if (dead || target !== to) return;
        const f = duration && !reduce.matches ? clamp((now - started) / duration) : 1;
        progress = from + (to - from) * f;
        draw();
        if (to && progress >= .64 && controls.hidden) {
          layers(true);
          if (keyboard) buttons[active].focus({preventScroll:true});
        }
        if (f < 1) frame = requestAnimationFrame(tick);
        else root.classList.remove("gl-moving");
      }
      tick(started);
    }
    opener.addEventListener("click", e => { if (!target) move(1, e.detail === 0); });
    replay.addEventListener("click", e => move(0, e.detail === 0));
    cover.onload = draw;
    cover.src = coverURL;
    const resize = new ResizeObserver(fit);
    resize.observe(plate);
    fit();
    const cleanup = () => {
      dead = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      cover.onload = null;
      root.remove();
      if (held.get(container) === cleanup) held.delete(container);
    };
    held.set(container, cleanup);
    return cleanup;
  }
  window.GalinaLuggage = {mount};
})();
