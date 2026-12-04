/* The family print and small woodcuts are registered to pins in board coordinates. */
(() => {
  "use strict";
  const field = document.getElementById("canvas");
  const cards = document.getElementById("cards");
  const portrait = id => cards?.querySelector('.card[data-id="'+id+'"]');
  const anton = portrait("P-0001"), irina = portrait("P-0002");
  if (!field || !anton || !irina) return;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("press-overprint");
  svg.setAttribute("aria-hidden","true");
  svg.setAttribute("focusable","false");
  svg.setAttribute("viewBox","0 0 1180 1040");
  svg.setAttribute("width","1180");
  svg.setAttribute("height","1040");
  // Leave the interior unprinted for small letters. Broad shapes bleed beyond
  // the fold like the two plates of the 14 poster, independently of kinship.
  svg.innerHTML = `<defs>
    <pattern id="press-rastral" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-15)">
      <circle cx="3" cy="3" r="1.65" fill="#243a8e"/>
    </pattern>
    <pattern id="press-red-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(27)">
      <path d="M0 0V8" stroke="#bd351e" stroke-width="2.3"/>
    </pattern>
  </defs>
  <g transform="translate(0 177) scale(1 .82)">
  <path fill="url(#press-red-hatch)" d="M-85 133 230 26 171 51 64 205-65 386Z"/>
  <path fill="#ce3921" d="M-80 129 209 24 39 177-42 327Z"/>
  <path fill="#23212b" d="m-72 152 222-90-195 126Z"/>
  <path fill="url(#press-rastral)" d="M1010 5h224v294l-79-42-199-180Z"/>
  <path fill="#263e94" d="m1127 2 107 5v214l-37-40-117-76Z"/>
  <path fill="#e8cc9b" d="m1025 67 181 73-84-56Z"/>
  <path fill="#c53822" d="m-30 787 51-18 245 202 84 69H-30Z"/>
  <path fill="url(#press-red-hatch)" d="m-42 721 349 272 128 47H332L-42 788Z"/>
  <path fill="#233d91" d="m888 1040 325-322v322Z"/>
  <path fill="url(#press-rastral)" d="m775 1040 430-330-28 74-242 256Z"/>
  <path fill="#27212b" d="m1015 1040 198-211v30l-159 181Z"/>
  </g>
  <g transform="translate(1195 664) rotate(-23)" fill="none" stroke="var(--print-blue)">
    <path d="M-126 77Q-211 -92 -52 -158Q29 -194 104 -132" stroke-width="33"/>
    <path d="M-108 63Q-178 -75 -45 -137Q32 -170 92 -117" stroke-width="5"/>
    <path d="M-93 54Q-153 -65 -37 -118Q20 -145 78 -104" stroke-width="7"/>
    <path d="M-77 44Q-125 -54 -29 -98Q25 -121 69 -85" stroke-width="3"/>
  </g>
  <path fill="url(#press-red-hatch)" d="M-66 575 46 505l75-25-91 70 67-28-102 90Z"/>`;
  field.prepend(svg);

  // Each impression has an ink block, a second-colour pass, a screen and a
  // few carved cuts. The shapes are board ornaments, independent of links.
  const blocks = [
    {branch: "myazin", pin: "P-0014", dx: -65, dy: 125, width: 304},
    {
      branch: "nesterenko", pin: "P-0156", dx: 6, dy: -167, width: 276,
      // A fanned album, with empty photo corners cut into the open page.
      ink: "M44 29 157 13 195 80 79 105Z M75 108 198 83 203 87 79 114Z",
      flash: "M32 42 43 34 75 104 64 104Z M53 27 151 14 159 23 55 37Z",
      screen: "M59 42 151 27 184 77 85 96Z",
      cut: "M73 53 69 45 86 42 M144 36 152 35 158 44 M161 74 169 72 164 63 M94 76 99 84 108 82"
    },
    {
      branch: "karnaukh", pin: "P-0151", dx: -76, dy: -99, width: 186,
      // A split pen nib and the soft cut it leaves in a sheet.
      ink: "M37 99Q74 70 82 47L108 42 150 18 169 36 128 68 124 76Q88 77 37 99Z",
      flash: "M144 17 181 6 199 14 171 36Z M32 108Q82 81 154 80 194 79 215 83 130 79 67 101Z",
      screen: "M23 104Q75 83 119 79L144 79 89 96Z M159 12 177 1 209 4 193 14Z",
      cut: "M42 96Q72 78 96 61 M96 62Q91 55 99 53 106 52 105 58 104 64 98 62 M112 48 145 28"
    },
    {
      branch: "maryasov", pin: "P-0006", dx: 180, dy: -150, width: 259,
      // A folded newspaper. The blocks reproduce rhythm without false text.
      ink: "M48 28 165 15 184 72 85 96 69 95Z M81 102 188 76 192 84 82 110 33 81 29 73Z",
      flash: "M26 65 47 37 73 94 54 85Z M65 34 145 24 148 30 68 42Z",
      screen: "M65 48 100 43 116 74 83 81Z M126 41 153 37 162 58 136 64Z",
      cut: "M108 45 121 42 M111 51 124 48 M115 57 127 54 M117 63 131 60 M92 86 164 69 M94 91 147 78"
    },
    {
      branch: "kolodkin", pin: "P-0091", dx: -35, dy: -155, width: 304,
      // A few breaking waves, cut as a single irregular silhouette.
      ink: "M13 73Q42 66 62 43 76 28 93 31 81 38 82 47 85 57 100 50 117 42 132 26 145 15 163 18 145 26 147 39 153 51 171 40 187 30 211 19 187 41 166 54 148 65 133 58 122 51 126 39 112 57 92 65 73 73 66 61 63 55 68 48 49 69 13 73Z",
      flash: "M30 85Q72 78 97 67 116 59 122 54 104 75 76 83 51 90 30 85Z M127 75Q155 80 196 55 177 76 150 84 135 86 127 83Z",
      screen: "M36 96Q75 93 114 78T185 70Q122 107 66 108Z M169 29 192 15 215 11 190 25Z",
      cut: "M52 60Q68 48 73 41 M99 57Q117 46 128 34 M151 54 168 47"
    },
    {
      branch: "shishov", pin: "P-0061", dx: -96, dy: -104, width: 199,
      // Isolated contours taken from the visual language of a relief map.
      ink: "M20 80Q35 74 52 52T97 38Q118 42 138 25T190 18Q162 17 144 33T96 46Q76 42 63 58T20 80Z M34 96Q62 87 81 65 91 57 109 59 135 64 161 44 185 25 215 28 184 32 166 50 135 78 108 68 91 65 76 79 58 93 34 96Z",
      flash: "M12 70Q29 61 47 41T91 25Q119 31 143 12 127 37 98 33 75 27 58 42 37 67 12 70Z M99 103Q118 98 129 91 148 83 171 85 147 89 129 101T99 103Z",
      screen: "M64 108Q95 80 120 80 142 86 166 66 192 47 218 47 186 66 166 83 142 92 120 89 103 89 81 108Z",
      cut: "M44 71 54 61 M81 43 90 42 M127 63 142 58 M166 48 175 40"
    },
    {
      branch: "smirnov", pin: "P-0038", dx: 0, dy: -156, width: 284,
      // Nested notches form a solid woven zigzag with a loose running edge.
      ink: "M14 79 76 30 110 53 167 12 203 35 183 49 167 38 110 80 77 57 36 89Z",
      flash: "M33 91 78 59 111 83 169 42 183 52 112 101 78 76 47 99Z",
      screen: "M51 101 79 81 111 104 185 54 200 63 112 117 78 94 62 106Z M14 65 72 19 81 23 26 66Z",
      cut: "M36 74 74 44 M92 51 111 63 M142 43 168 24"
    },
    {
      branch: "korenkov", pin: "P-0086", dx: 33, dy: -141, width: 218,
      // A globe in a crescent cradle.
      ink: "M81 21C111 -1 158 11 165 47 171 73 153 96 121 100 91 102 67 81 67 56 66 42 72 30 81 21Z",
      flash: "M155 14Q191 42 166 80 151 102 127 106L129 110 153 113 153 118 88 117 89 112 115 108 116 104Q156 103 171 73 184 43 155 14Z",
      screen: "M24 69 76 47 74 70 27 83Z M160 28 205 12 193 22 166 38Z",
      cut: "M97 21Q83 50 106 86 M116 15Q101 47 134 88 M133 17Q130 42 155 67 M75 43Q111 53 156 32 M77 62Q112 70 160 48 M90 81Q126 83 157 65"
    },
    {
      branch: "fomichev", pin: "P-0125", dx: -117, dy: 103, width: 235,
      ink: "M25 86 53 65 75 71 77 50 112 30 128 36 127 23 161 9 185 17 159 32 141 28 139 46 109 64 88 60 86 79 51 101Z",
      flash: "M37 102 85 79 91 64 109 68 143 48 147 32 159 37 189 20 199 25 162 50 153 47 149 56 111 83 98 79 89 92 54 111Z",
      screen: "M92 100 111 88 145 69 153 60 166 55 190 43 181 63 146 83 126 88 109 105Z",
      cut: "M49 84 67 77 M90 53 108 42 M147 23 156 19"
    },
    {
      branch: "plokhov", pin: "P-0089", dx: -53, dy: 118, width: 252,
      ink: "M28 88 67 37 128 18 82 51 43 96Z M70 96 109 51 164 32 127 58 87 102Z M114 103 151 66 194 51 168 73 130 109Z",
      flash: "M38 92 82 52 99 40 58 93Z M82 100 123 60 143 51 105 98Z M133 104 171 75 191 67 151 101Z",
      screen: "M25 76 45 37 77 25 54 51Z M152 100 194 74 209 69 182 94Z",
      cut: "M59 65 73 49 M104 74 120 60 M148 83 161 73"
    },
    {
      branch: "archive", pin: "P-0008", dx: -80, dy: -158, width: 287,
      // Uneven paper fore-edges, left open against the board.
      ink: "M27 75 156 35 197 43 67 88Z M34 88 69 94 193 54 199 61 71 103 33 94Z",
      flash: "M24 96 69 107 194 66 207 73 73 118 22 105Z M36 68 131 32 159 31 70 62Z",
      screen: "M44 65 139 26 176 29 81 64Z",
      cut: "M52 77 122 55 M70 80 169 49 M75 95 117 81"
    }
  ];

  // The little arrow is printed into the block. Only the illustrated area catches a click.
  const doors = {myazin: ["forge", "Открыть рассказ о кузнице Мязиных"]};

  function carve(plate, block, pinId, make) {
    const patternId = "woodcut-screen-" + pinId;
    const definitions = plate.appendChild(make("defs"));
    const pattern = definitions.appendChild(make("pattern"));
    pattern.id = patternId;
    pattern.setAttribute("width", "5");
    pattern.setAttribute("height", "5");
    pattern.setAttribute("patternUnits", "userSpaceOnUse");
    pattern.setAttribute("patternTransform", "rotate(-19)");
    const dot = pattern.appendChild(make("circle"));
    dot.setAttribute("cx", "2.5");
    dot.setAttribute("cy", "2.5");
    dot.setAttribute("r", "1.45");
    dot.setAttribute("fill", "var(--branch-ink)");
    for (const [shape, fill] of [[block.ink, "var(--branch-ink)"], [block.flash, "var(--branch-flash)"], [block.screen, "url(#" + patternId + ")"]]) {
      const path = plate.appendChild(make("path"));
      path.classList.add(shape === block.flash ? "cut-second-ink" : "cut-impression");
      path.setAttribute("d", shape);
      path.setAttribute("fill", fill);
    }
    const cut = plate.appendChild(make("path"));
    cut.setAttribute("d", block.cut);
    cut.setAttribute("fill", "none");
    cut.setAttribute("stroke", "var(--woodcut-cut)");
    cut.setAttribute("stroke-width", "1.85");
    cut.setAttribute("stroke-linecap", "round");
  }

  function impression(block, anchor, width, dx, dy) {
    const make = tag => document.createElementNS(svg.namespaceURI, tag);
    const plate = make("svg");
    plate.classList.add("branch-woodcut");
    plate.dataset.printBranch = block.branch;
    plate.setAttribute("viewBox", "0 0 228 125");
    plate.setAttribute("width", width);
    plate.setAttribute("height", Math.round(width * 125 / 228));
    plate.setAttribute("aria-hidden", "true");
    plate.setAttribute("focusable", "false");
    plate.style.left = (anchor.offsetLeft + dx) + "px";
    plate.style.top = (anchor.offsetTop + dy) + "px";
    if (block.ink) carve(plate, block, anchor.dataset.id, make);
    const door = doors[block.branch];
    if (door) {
      plate.removeAttribute("aria-hidden");
      plate.setAttribute("role", "group");
      const link = make("a");
      link.classList.add("woodcut-door");
      link.setAttribute("href", "#find-" + door[0]);
      link.setAttribute("aria-label", door[1]);
      const title = make("title");
      title.textContent = door[1];
      const hit = make("rect");
      hit.setAttribute("x", "28");
      hit.setAttribute("y", "19");
      hit.setAttribute("width", "174");
      hit.setAttribute("height", "84");
      hit.setAttribute("fill", "transparent");
      const tab = make("path");
      tab.setAttribute("d", "m159 80 39-5 5 25-39 6Z");
      tab.setAttribute("fill", "#fff1c8");
      tab.setAttribute("stroke", "var(--branch-ink)");
      tab.setAttribute("stroke-width", "2");
      const arrow = make("path");
      arrow.setAttribute("d", "m173 97 15-13m-13 2 14-2-1 12");
      arrow.setAttribute("stroke", "var(--branch-ink)");
      arrow.setAttribute("stroke-width", "3.2");
      arrow.setAttribute("fill", "none");
      if (door[0] === "forge") {
        window.FamilyForge.addBellows(plate, hit);
        const arrowHit = make("rect");
        arrowHit.setAttribute("x", "157");
        arrowHit.setAttribute("y", "72");
        arrowHit.setAttribute("width", "50");
        arrowHit.setAttribute("height", "39");
        arrowHit.setAttribute("fill", "transparent");
        link.append(title,arrowHit,tab,arrow);
      } else {
        link.append(title,hit,tab,arrow);
      }
      plate.append(link);
    }
    field.insertBefore(plate, svg);
  }

  const style = document.createElementNS(svg.namespaceURI, "style");
  style.textContent = `
    .canvas .branch-woodcut {position:absolute;z-index:-1;pointer-events:none;opacity:.79;--woodcut-cut:var(--print-paper,#f6e6c3)}
    .canvas.overview-scale .branch-woodcut {opacity:.66;--woodcut-cut:#202333}
    .canvas.following-thread .branch-woodcut {opacity:.16}
    .canvas .woodcut-door {pointer-events:all;cursor:pointer;outline:none}
    .canvas .branch-woodcut:has(.woodcut-door:is(:hover,:focus-visible)) {opacity:1;filter:drop-shadow(3px 2px var(--branch-flash))}
    .canvas .woodcut-door:focus-visible rect {stroke:var(--branch-ink);stroke-width:2;stroke-dasharray:5 3}
    .canvas:is(.overview-scale,.following-thread) .woodcut-door {display:none}
    @media (prefers-reduced-motion:no-preference) {
      .branch-woodcut:has(.woodcut-door:is(:hover,:focus-visible)) > .cut-second-ink {transform-box:fill-box;transform-origin:50% 85%;animation:ink-lift .46s ease-out}
      .branch-woodcut[data-print-branch="kolodkin"] {--ink-shift:translate(-5px,-7px) skewX(-12deg)}
      .branch-woodcut[data-print-branch="myazin"] {--ink-shift:translate(0,4px) scale(1.05,.86)}
      .branch-woodcut[data-print-branch="maryasov"] {--ink-shift:translate(3px,-4px) rotate(7deg)}
      .branch-woodcut[data-print-branch="nesterenko"] {--ink-shift:rotate(-10deg)}
      .branch-woodcut[data-print-branch="shishov"] {--ink-shift:scale(1.12)}
      @keyframes ink-lift {40% {transform:var(--ink-shift)}}
      .woodcut-door path {transition:transform .17s ease-out}
      .woodcut-door:is(:hover,:focus-visible) path {transform:translate(3px,-3px)}
    }
    @media (forced-colors:active) {.canvas .branch-woodcut {display:none}}
  `;
  svg.prepend(style);
  for (const block of blocks) {
    const pins = [...cards.querySelectorAll('.card[data-print-branch="' + block.branch + '"]')];
    const anchor = pins.find(pin => pin.dataset.id === block.pin) || pins[0];
    if (!anchor) continue;
    impression(block, anchor, block.width, block.dx, block.dy);
    // Wide families also leave a smaller impression at the distant end.
    const farthest = pins.reduce((far, pin) =>
      Math.abs(pin.offsetLeft - anchor.offsetLeft) > Math.abs(far.offsetLeft - anchor.offsetLeft) ? pin : far, anchor);
    if (Math.abs(farthest.offsetLeft - anchor.offsetLeft) > 2800) {
      impression(block, farthest, Math.round(block.width * .64), 2, -105);
    }
  }

  function register() {
    const centre = (anton.offsetLeft + anton.offsetWidth/2 + irina.offsetLeft + irina.offsetWidth/2)/2;
    svg.style.left = Math.round(centre-590)+"px";
    svg.style.top = (anton.offsetTop-289)+"px";
  }
  register();
  new ResizeObserver(register).observe(anton);
  new ResizeObserver(register).observe(irina);

})();
