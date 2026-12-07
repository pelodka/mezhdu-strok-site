/* A sheet folded about a diagonal crease. The poster under it stays still;
   the ink on the reverse travels with the reflected piece of paper. */
(() => {
  "use strict";
  const nx = Math.cos(Math.PI / 6), ny = Math.sin(Math.PI / 6);
  const clamp = number => Math.max(0, Math.min(1, number));
  const smooth = t => t * t * (3 - 2 * t);
  const dot = p => p.x * nx + p.y * ny;

  function halfPlane(points, crease, sign) {
    const kept = [];
    let a = points[points.length - 1];
    for (const b of points) {
      const da = (dot(a) - crease) * sign, db = (dot(b) - crease) * sign;
      if ((da > 0) !== (db > 0)) {
        const t = da / (da - db);
        kept.push({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
      }
      if (db > 0) kept.push(b);
      a = b;
    }
    return kept;
  }

  function polygon(ctx, points) {
    ctx.beginPath();
    points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath();
  }

  function reflect(ctx, crease) {
    ctx.transform(1 - 2*nx*nx, -2*nx*ny, -2*nx*ny, 1 - 2*ny*ny, 2*crease*nx, 2*crease*ny);
  }

  // Typeset on the *back* of the plate. The two reflections make the words
  // readable when the reader turns the sheet toward them.
  function printReverse(width, height, dpr, blanket) {
    const paper = document.createElement("canvas");
    paper.width = Math.ceil(width * dpr);
    paper.height = Math.ceil(height * dpr);
    const ctx = paper.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.fillStyle = "#f2d39b";
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.scale(width, height);
    // Wide, imperfect bands echo the block-printed folds of Anton's blanket.
    for (let i = -5; i < 12; i++) {
      const y = i * .112;
      ctx.fillStyle = i % 4 === 0 ? "#23213c" : "#203d83";
      ctx.beginPath();
      ctx.moveTo(-.05,y+.36);
      ctx.bezierCurveTo(.29,y+.55,.51,y-.18,1.05,y-.09);
      ctx.lineTo(1.05,y-.036);
      ctx.bezierCurveTo(.57,y-.13,.28,y+.65,-.05,y+.43);
      ctx.fill();
    }
    ctx.restore();
    if (blanket.naturalWidth) {
      const w = blanket.naturalWidth, h = blanket.naturalHeight;
      ctx.save();
      ctx.globalAlpha = .26;
      ctx.globalCompositeOperation = "soft-light";
      ctx.drawImage(blanket, w*.43, h*.73, w*.51, h*.20, 0, 0, width, height);
      ctx.restore();
    }
    // Halftone remains in paper coordinates, including at a stationary fold.
    const spacing = Math.max(4, width / 130);
    const dots = new Path2D();
    for (let y = 0, row = 0; y < height; y += spacing, row++) {
      for (let x = row % 2 * spacing / 2; x < width; x += spacing) {
        const radius = spacing * (.09 + .12 * x / width);
        dots.moveTo(x + radius, y);
        dots.arc(x, y, radius, 0, Math.PI*2);
      }
    }
    ctx.fillStyle = "rgba(26,24,43,.23)";
    ctx.fill(dots);
    ctx.translate(width * .78, height * .72);
    reflect(ctx, 0);
    ctx.rotate(-.075);
    const u = width / 100;
    ctx.scale(u, u);
    ctx.fillStyle = "#eece99";
    polygon(ctx, [{x:-17,y:-6.2},{x:19.2,y:-6.7},{x:18.4,y:7.7},{x:-18,y:7.9}]);
    ctx.fill();
    ctx.fillStyle = "#db4128";
    ctx.fillRect(-17, -6.2, 1.1, 14.1);
    ctx.textAlign = "left";
    ctx.fillStyle = "#252038";
    ctx.font = '900 4.8px "Arial Black", Arial, sans-serif';
    ctx.fillText("Я УЖЕ", -14.4, -.25);
    ctx.font = '1000 10.8px "Arial Black", Arial, sans-serif';
    ctx.fillStyle = "#d54023";
    ctx.fillText("СПАЛ", -14.25, 7.55);
    ctx.fillStyle = "#202c54";
    ctx.fillText("СПАЛ", -14.6, 7.15);
    return paper;
  }

  function printTiming(t) {
    // Briefly let the reader see the message printed on the underside.
    if (t < .31) return .34 * smooth(t / .31);
    if (t < .61) return .34 + .105 * (t - .31) / .3;
    return .445 + .555 * smooth((t - .61) / .39);
  }

  function mount({button, front, back, canvas, onChange}) {
    const ctx = canvas.getContext("2d");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const events = new AbortController();
    const listen = (target, type, handler) => target.addEventListener(type, handler, {signal: events.signal});
    let sheet, width = 0, height = 0, ratio = 1;
    let progress = 0, side = 0, destination = 0, frame = 0, gesture = null, swallowClick = false;

    function paint() {
      button.style.setProperty("--fold-progress", progress.toFixed(4));
      if (!ctx || !width || !height || !front.complete || !front.naturalWidth ||
          !back.complete || !back.naturalWidth || progress >= 1) {
        canvas.hidden = true;
        return;
      }
      if (!sheet) sheet = printReverse(width, height, ratio, back);
      canvas.hidden = false;
      const reach = width*nx + height*ny;
      const ear = Math.min(36, width*.056);
      const crease = (reach - ear) * (1 - progress);
      const corners = [{x:0,y:0},{x:width,y:0},{x:width,y:height},{x:0,y:height}];
      const flat = halfPlane(corners, crease, -1);
      const lifting = halfPlane(corners, crease, 1);
      const turned = lifting.map(p => {
        const distance = 2 * (dot(p) - crease);
        return {x:p.x - nx*distance, y:p.y - ny*distance};
      });
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.drawImage(back, 0, 0, width, height);
      ctx.save();
      polygon(ctx, flat);
      ctx.clip();
      ctx.drawImage(front, 0, 0, width, height);
      ctx.restore();
      const lift = Math.sin(progress * Math.PI);
      ctx.save();
      polygon(ctx, turned);
      ctx.shadowColor = "rgba(24,20,47,.56)";
      ctx.shadowBlur = ratio * (2.5 + lift * width * .013);
      ctx.shadowOffsetY = ratio * (1 + lift * width * .01);
      ctx.fillStyle = "#25213d";
      ctx.fill();
      ctx.restore();

      ctx.save();
      polygon(ctx, turned);
      ctx.clip();
      ctx.save();
      reflect(ctx, crease);
      ctx.drawImage(sheet, 0, 0, width, height);
      ctx.restore();
      const curl = 5 + lift * Math.min(40, width * .043);
      const fold = ctx.createLinearGradient(nx*crease, ny*crease, nx*(crease-curl), ny*(crease-curl));
      fold.addColorStop(0, "rgba(47,30,50,.54)");
      fold.addColorStop(.12, "rgba(255,242,195,.73)");
      fold.addColorStop(.42, "rgba(248,220,166,.24)");
      fold.addColorStop(1, "rgba(245,218,167,0)");
      ctx.fillStyle = fold;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      polygon(ctx, turned);
      ctx.lineWidth = Math.max(1, width / 800);
      ctx.strokeStyle = "rgba(30,29,54,.7)";
      ctx.stroke();
    }

    function resize() {
      const bounds = canvas.parentElement.getBoundingClientRect();
      const density = Math.min(2, window.devicePixelRatio || 1);
      if (!bounds.width || !bounds.height) return;
      if (width !== bounds.width || height !== bounds.height || ratio !== density) {
        width = bounds.width;
        height = bounds.height;
        ratio = density;
        canvas.width = Math.ceil(width*ratio);
        canvas.height = Math.ceil(height*ratio);
        sheet = null;
      }
      paint();
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function finish(next) {
      stop();
      side = destination = progress = next;
      button.dataset.side = next ? "back" : "front";
      delete button.dataset.turning;
      paint();
      onChange(button.dataset.side);
    }

    function settle(next, deliberate = false) {
      stop();
      destination = next;
      const start = progress, distance = Math.abs(next - start);
      if (motion.matches || !ctx || !width || !front.naturalWidth || !back.naturalWidth || distance < .002) {
        finish(next);
        return;
      }
      button.dataset.turning = "true";
      const duration = deliberate && distance > .96 ? 1050 : (160 + distance*500);
      const began = performance.now();
      function animate(now) {
        const t = clamp((now - began) / duration);
        if (t >= 1) { finish(next); return; }
        const timing = deliberate && distance > .96 ? printTiming(t) : 1 - (1-t)**3;
        progress = start + (next - start)*timing;
        paint();
        frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
    }

    function disposeGesture() {
      const id = gesture?.id;
      gesture = null;
      if (id !== undefined && button.hasPointerCapture(id)) button.releasePointerCapture(id);
    }

    function down(e) {
      if (!e.isPrimary || e.button !== 0 || gesture) return;
      swallowClick = false;
      gesture = {id:e.pointerId, x:e.clientX, y:e.clientY, moved:false, scrolling:false};
      button.setPointerCapture(e.pointerId);
    }

    function move(e) {
      if (!gesture || e.pointerId !== gesture.id || gesture.scrolling || !width) return;
      const dx = gesture.x - e.clientX, dy = gesture.y - e.clientY;
      if (!gesture.moved) {
        if (Math.hypot(dx, dy) < 7) return;
        if (e.pointerType === "touch" && Math.abs(dy) > 1.35 * Math.abs(dx)) {
          gesture.scrolling = true;
          return;
        }
        gesture.moved = true;
        gesture.start = progress;
        stop();
        button.dataset.turning = "true";
      }
      gesture.next = clamp(gesture.start + (dx + dy*.46) / (width*.94));
      if (!motion.matches) {
        progress = gesture.next;
        paint();
      }
    }

    function up(e, cancelled = false) {
      if (!gesture || e.pointerId !== gesture.id) return;
      const {moved, scrolling, start, next} = gesture;
      disposeGesture();
      swallowClick = moved || scrolling || cancelled;
      if (!moved) return;
      const largeTurn = Math.abs(next - start) > .26;
      settle(cancelled ? side : largeTurn ? Number(next > start) : Number(next >= .5));
    }

    function reset() {
      disposeGesture();
      swallowClick = false;
      finish(0);
      resize();
    }

    listen(button, "pointerdown", down);
    listen(button, "pointermove", move);
    listen(button, "pointerup", up);
    listen(button, "pointercancel", e => up(e, true));
    listen(button, "lostpointercapture", e => up(e, true));
    listen(button, "dragstart", e => e.preventDefault());
    listen(button, "click", e => {
      if (e.detail && swallowClick) { swallowClick = false; return; }
      settle(destination === 1 ? 0 : 1, true);
    });
    listen(motion, "change", () => { if (motion.matches && frame) finish(destination); });
    listen(front, "load", resize);
    listen(back, "load", resize);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas.parentElement);
    reset();
    return {reset, destroy() { disposeGesture(); stop(); observer.disconnect(); events.abort(); }};
  }

  window.PhilosophyFold = {mount};
})();
