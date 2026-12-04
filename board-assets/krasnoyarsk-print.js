(() => {
  "use strict";

  let presses = 0;
  function create({compact = false} = {}) {
    const uid = "krasnoyarsk-press-" + ++presses;
    const ref = name => "url(#" + uid + "-" + name + ")";
    const figure = document.createElement("figure");
    figure.className = "krasnoyarsk-print";
    figure.innerHTML = `
      <button class="kp-press" type="button" aria-label="Прокатать лист и прочитать газетную строку">
        <svg class="kp-scene" viewBox="${compact ? '0 38 520 282' : '0 0 520 350'}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
          <defs>
            <pattern id="${uid}-dots" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)">
              <circle cx="2.3" cy="2.2" r="1.55" fill="#252127"/>
            </pattern>
            <pattern id="${uid}-rule" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
              <path d="M2 0v13M5 0v13" fill="none" stroke="#f0c985" stroke-width="1.2"/>
            </pattern>
            <clipPath id="${uid}-exit"><path d="M145 129 516 167 516 348 129 348Z"/></clipPath>
            <clipPath id="${uid}-roller"><path d="M150 61 364 120Q380 128 371 146L361 153 141 92Z"/></clipPath>
          </defs>
          <path fill="#ffdc9d" d="M0 0h520v350H0z"/>
          <path fill="#ea5338" d="M0 0h264L0 248z"/>
          <path fill="${ref("dots")}" d="M0 0h213L0 196z" opacity=".68"/>
          <path fill="#2e4386" d="M277 0h243v136L473 114 497 64 400 92 445 39 329 64 370 24 254 44z"/>
          <path fill="#232026" d="M0 298 181 225l339 51v74H0z"/>
          <path fill="#c44431" d="M0 322 163 276l169 23-110 51H0z"/>
          <path fill="${ref("rule")}" d="m0 338 129-37 103 17-101 32H0z"/>
          <g fill="none" stroke="#292028" stroke-width="2">
            <path d="m335 63 54-13m-45 19 35-8m84 40 48 6"/>
            <path d="M7 266 43 253m-33 20 18-6"/>
          </g>
          <!-- Rear housing and the delivery bed sit behind the moving sheet. -->
          <path fill="#29252a" d="m128 119 187-18 115 69-19 76-205-17-113-49z"/>
          <path fill="#314883" d="m279 134 69-15 65 52-14 38-76-8z"/>
          <path fill="#f8ca86" d="m342 130 56 42-4 8-62-46z"/>
          <path fill="#d45a34" d="m170 185 243 33 69 89-276-16z" stroke="#221e24" stroke-width="4"/>
          <path fill="#28262b" d="m213 274 278 31-22 17-253-24z"/>
          <g clip-path="${ref("exit")}">
            <g transform="matrix(1 .108 -.12 1 220 144)">
              <g class="kp-sheet-motion">
                <path d="M2 2 281 1l-2 145-15 6-23-3-31 2-30-2-25 3-34-3-33 2-15-2-30 2-48-4z" fill="#242128" transform="translate(-1 4)"/>
                <path d="M0 0h277l-2 144-12 4-25-2-29 2-30-2-27 3-31-3-33 2-15-2-30 2-47-4z" fill="#ffedc8" stroke="#322b2b" stroke-width="2"/>
                <path fill="#e9cb94" d="m0 0 277 0-1 17-240-2L-1 27z"/>
                <g fill="#242128" font-family="Arial Black, Arial, sans-serif" font-weight="900">
                  <text x="15" y="44" font-size="27" letter-spacing="-1.9">ПОЛИТЕХНИК</text>
                </g>
                <path d="M15 50h242m-242 4h242" stroke="#252128" stroke-width="1.6"/>
                <text x="16" y="66" fill="#573d32" font-size="9.5" font-family="Arial, sans-serif" font-weight="700" letter-spacing=".8">6 ФЕВРАЛЯ 1980 · № 5 (570)</text>
                <path fill="#ecb896" d="M11 76h249l-3 47-249 0z"/>
                <path d="M13 123h243" stroke="#a13229" stroke-width="1.7"/>
                <g class="kp-impression" fill="#262027">
                  <text x="17" y="106" font-family="Georgia, serif" font-size="32" font-weight="700" letter-spacing="-1.65">Г. Марьясова</text>
                  <text x="19" y="119" font-family="Arial, sans-serif" font-weight="800" font-size="9" letter-spacing="1.15">ГРУППА ЭМ69-1</text>
                </g>
                <g fill="none" stroke="#997e5b" stroke-width="1.3"><path d="M13 131h93m8 0h56m8 0h68M13 136h68m12 0h57"/></g>
              </g>
            </g>
          </g>
          <!-- Two diagonal cylinders share the same axis as the driving wheel. -->
          <path fill="#272329" stroke="#262027" stroke-width="5" d="m130 100 219 58q21-1 24-20t-12-26L149 52q-30-5-34 18t15 30z"/>
          <path fill="#d65734" d="m151 58 211 59q8 3 11 13L148 70z"/>
          <path fill="#fbba71" d="m151 61 214 59-1 4-215-58z"/>
          <g clip-path="${ref("roller")}">
            <g class="kp-cylinder-lines" stroke="#e66b41" stroke-width="2">
              <path d="m173 69-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36m24-33-14 36"/>
            </g>
          </g>
          <path fill="#2a262b" d="m139 105 212 55q17 4 17 16t-17 12l-223-57z"/>
          <path fill="#6984a3" d="m152 116 201 54 5 5-211-55z"/>
          <ellipse cx="140" cy="77" rx="24" ry="26" fill="#314782" stroke="#29272a" stroke-width="4"/>
          <ellipse cx="137" cy="77" rx="13" ry="16" fill="#f3c68a" stroke="#29272a" stroke-width="4"/>
          <path fill="#26252a" stroke="#242126" stroke-width="5" stroke-linejoin="round" d="m20 274 13-13 11-101 44-48 39-10 16-31 20 6 7 53 38 24 14 119 22 10-2 12-57 1-10-70-42-7-38 3-15 51 14 7-6 11-75-7z"/>
          <path fill="#304783" d="m35 260 13-85 40-41 56-16 48 32 11 58-21-17-42-26-47 7-41 31z"/>
          <path fill="#7d93a3" d="m47 169 44-44 50-15-9 11-40 14z"/>
          <path fill="#ed6540" d="m179 201 14 4 14 66-5 9-13-8z"/>
          <path fill="${ref("rule")}" d="m32 260 17-47 22-9 11 11-20 45z"/>
          <g transform="translate(113 173)">
            <g class="kp-flywheel">
              <circle r="55" fill="#29252a" stroke="#f5c58a" stroke-width="3.2"/>
              <circle r="46" fill="#2e4481" stroke="#e85f3b" stroke-width="7"/>
              <circle r="37" fill="#f3b779" stroke="#222027" stroke-width="4"/>
              <g fill="#292329">
                <path d="m-33-10 32 3 17-27 7 4L7-2l30 13-3 7L3 7l-9 29-8-1 5-32-27-5z"/>
                <circle r="12"/>
              </g>
              <circle r="5" fill="#f7d28f"/>
              <circle cx="23" cy="-28" r="5.4" fill="#e45130" stroke="#272329" stroke-width="2"/>
              <path d="M-47-7a47 47 0 0 1 23-33m50 80a47 47 0 0 1-22 6" fill="none" stroke="#ffdb9c" stroke-width="2.5"/>
            </g>
          </g>
          <g fill="none" stroke="#f7bd78" stroke-width="2" stroke-linecap="round">
            <path d="m25 273 41 4m-39 1 30 3m139 1 28 3m-25 2 16 2m-95-170 17-3"/>
          </g>
        </svg>
        <span class="kp-command"><span class="kp-rotor" aria-hidden="true">↻</span><span class="kp-action">Прокатать лист</span></span>
      </button>
      <figcaption class="kp-caption">
        <span>По воспоминаниям семьи, Галина училась в Красноярском политехническом институте.</span>
        <span class="kp-reading"></span>
      </figcaption>`;

    const button = figure.querySelector(".kp-press");
    const action = figure.querySelector(".kp-action");
    const reading = figure.querySelector(".kp-reading");
    window.FamilyPrintInteraction.bind(button, {
      statusHost: figure,
      result: 'На листе — «Г. Марьясова», группа ЭМ69-1. Вероятно, это Галина.',
      play(done) {
        if (!button.animate) { done(); return; }
        figure.classList.remove("kp-printed");
        const motions = [];
        function animate(selector, frames, duration) {
          motions.push(figure.querySelector(selector).animate(frames, {
            duration, easing: "cubic-bezier(.25,.65,.28,1)", fill: "both"
          }));
        }
        animate(".kp-flywheel", [{transform:"rotate(-16deg)"}, {transform:"rotate(344deg)"}], 990);
        animate(".kp-cylinder-lines", [{transform:"translate(-8px,-2px)"}, {transform:"translate(12px,3px)"}], 900);
        animate(".kp-sheet-motion", [{transform:"translateY(-41px)"}, {transform:"translateY(0)"}], 1010);
        animate(".kp-impression", [{opacity:0, offset:0}, {opacity:0, offset:.19}, {opacity:1, offset:.68}, {opacity:1}], 1010);
        Promise.all(motions.map(animation => animation.finished)).then(done, done);
        return () => motions.forEach(animation => animation.cancel());
      },
      finish() {
        figure.classList.add("kp-printed");
        if (reading.textContent) return;
        action.textContent = "Прокатать ещё раз";
        button.setAttribute("aria-label", "Прокатать газетный лист ещё раз");
        reading.textContent = "6 февраля 1980 года в списке первокурсников группы ЭМ69-1 напечатано «Г. Марьясова». Вероятно, это Галина. В газете дан только инициал.";
      }
    });
    return figure;
  }
  window.FamilyKrasnoyarskPrint = {create};
})();
