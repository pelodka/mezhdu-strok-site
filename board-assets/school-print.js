(() => {
  'use strict';

  let edition = 0;

  function create({compact = false} = {}) {
    const id = 'school-tea-' + ++edition;
    const figure = document.createElement('figure');
    figure.className = 'school-print';
    figure.innerHTML = `
      <button type="button" class="sp-pour" aria-label="Налить чай" ${compact ? '' : `aria-controls="${id}-project" aria-expanded="false"`}>
        <svg class="sp-art" viewBox="0 0 520 264" aria-hidden="true" focusable="false">
          <defs>
            <pattern id="${id}-grain" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(-16)"><circle cx="1.2" cy="1.2" r="1.05" fill="#233d43"/></pattern>
            <pattern id="${id}-rule" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(27)"><path d="M1 0v7" stroke="#fbefd4" stroke-width="2"/></pattern>
          </defs>
          <path fill="#eddfbd" d="M0 0h520v264H0z"/>
          <path fill="#82b2a2" d="M295 0H520v190l-137 14c-53-34-96-82-88-204Z"/>
          <path fill="url(#${id}-grain)" opacity=".51" d="M351 0h169v100c-46 16-104 21-139 4-28-14-37-54-30-104Z"/>
          <path fill="#c34e34" d="m0 185 520-43v122H0z"/>
          <path fill="#283e45" d="m0 242 520-66v88H0z"/>
          <g class="sp-book">
            <path fill="#253941" d="m130 199 84-24 82 25q38-26 81-27l116 32-89 53-99-3-144 7-65-24z"/>
            <path fill="#dcab78" d="m133 205 82-24 83 26 84-25 98 27-85 43-90-5-133 8-64-18z"/>
            <path fill="#fff2cf" d="m126 198 85-26q39 4 84 28l8 44q-51-20-136-10l-56-5z"/>
            <path fill="#f0cf9e" d="m295 200 35-21q31-13 56-10l96 29-80 40c-38-2-73 1-99 6z"/>
            <path fill="none" stroke="#6a7671" stroke-width="1.65" d="M157 199q56-16 118 9m-127-1q65-18 130 9m-117 0q62-12 120 7m50-22 51-17m-56 26 70-20m-64 28 84-22m-31 25 47-16"/>
            <path fill="#c74a2d" d="m286 200 8-1 11 44-7 9-6-8z"/>
          </g>
          <path fill="#1d4247" opacity=".5" d="M273 222q79-16 161-8l22 5q-29 18-128 16z"/>
          <ellipse fill="#273d44" cx="348" cy="219" rx="69" ry="12"/>
          <ellipse fill="#f7d5a2" cx="346" cy="215.5" rx="66" ry="10"/>
          <path fill="none" stroke="#aa4534" stroke-width="2" d="M291 215q55 13 107-1"/>

          <g class="sp-pot">
            <path fill="none" stroke="#243b43" stroke-width="19" d="M112 87C59 49 37 79 55 111c9 16 27 31 53 37"/>
            <path fill="none" stroke="#edc99e" stroke-width="4" d="M93 76C60 59 44 79 59 104"/>
            <path fill="#243b43" d="M205 114q21 1 30-18l14-33 23-4-5 11q-4 45-29 67l-29 12z"/>
            <path fill="#ebd4a6" d="m229 119 13-21 12-29 9-2q-18 46-34 52z"/>
            <path fill="#d9623e" d="m251 63 24-7 3 6-26 7z"/>
            <path fill="#243b43" d="M110 76q28-10 84-5l5 11c23 10 36 34 31 59-5 30-24 47-55 52l-48-1c-30-8-47-27-48-46-1-26 9-43 26-60z"/>
            <path fill="#df744d" d="M110 87q37-11 83-4l11 8q-47-2-101 19z"/>
            <path fill="#edbc84" d="M88 139q32-17 70-22l-7 8q-29 6-64 22z"/>
            <path fill="url(#${id}-rule)" d="M91 151q51-26 130-26l-2 9q-63 2-122 29z"/>
            <path fill="#628f84" d="M99 168q63-30 116-24l-3 7q-52-3-107 24z"/>
            <path fill="#f6e7c6" d="M158 111q7-22 26-20-3 15-26 20zm3 1q21-10 30-3-14 13-30 3z"/>
            <path fill="#243b43" d="m107 79-4-7q8-6 17-6 14-18 50-18 10 2 17 11l11 2 5 8z"/>
            <path fill="#f1c596" d="M119 66q32-13 60-10l7 4q-38-2-67 6z"/>
            <path fill="#bd5137" stroke="#243b43" stroke-width="3.1" d="m147 50-2-7q-5-3-4-7c2-8 15-11 23-5q5 5-2 11l-1 6z"/>
            <path fill="#223740" d="m123 187 54-4 10 6-4 7-53 4-9-5z"/>
          </g>

          <path class="sp-stream" fill="none" stroke="#ad4b2c" stroke-width="5" stroke-linecap="round" pathLength="1" d="M298 107q23 4 28 25c3 12 1 32 9 49"/>
          <path fill="#233c43" d="M391 178c18-14 39-9 38 7s-19 28-40 25l5-10q17-1 22-12 4-11-16-4z"/>
          <path fill="#fbeac7" stroke="#283e45" stroke-width="3" d="M295 178q1 22 15 34 12 9 42 10 35 0 44-43z"/>
          <path fill="#59877d" d="M300 186q39 9 92-1l-2 8q-42 9-87-1z"/>
          <path fill="#d85b39" d="m320 199 5 3 6-2-1 5 5 3-7 1-3 5-2-5-6-2 5-3z"/>
          <path fill="none" stroke="#49605c" stroke-width="2" d="m351 211 17-5m-12 6 19-5"/>
          <ellipse fill="#f9dfb4" stroke="#293e45" stroke-width="3" cx="345" cy="178" rx="50" ry="8"/>
          <ellipse class="sp-tea" fill="#9d482d" cx="345" cy="179" rx="43" ry="4.2"/>
          <g class="sp-steam" fill="none" stroke="#f8e8c9" stroke-width="3.3" stroke-linecap="round"><path d="M349 164q-8-7 0-16 5-5 3-12m11 25q-3-5 3-12"/></g>
        </svg>
        <span class="sp-action">Налить чай</span>
      </button>
      <figcaption class="sp-caption">
        <p>Елена Михайловна Коренкова преподавала английский в тульской школе № 11.</p>
        <div class="sp-project" id="${id}-project" hidden>
          <p>В 2021–2022 учебном году в Варшаве её ученица взялась за историю английского чая. Для своего проекта десятиклассница разбирала и выражения со словом «чай». Елена Михайловна руководила её работой.</p>
        </div>
      </figcaption>`;
    const button = figure.querySelector('.sp-pour');
    const project = figure.querySelector('.sp-project');
    const parts = button.querySelectorAll('.sp-pot,.sp-stream,.sp-tea,.sp-steam');
    window.FamilyPrintInteraction.bind(button, {
      statusHost: figure,
      result: 'Чашка наполнена. В Варшаве Елена руководила школьным проектом об английском чае и идиомах.',
      play(done) {
        button.classList.remove('sp-poured');
        for (const part of parts) part.style.removeProperty('animation-name');
        // Commit the first pose before reapplying the CSS animation, including on a fast replay.
        button.getBoundingClientRect();
        button.classList.add('sp-poured');
        const motions = button.getAnimations?.({subtree:true}).filter(animation =>
          animation.animationName?.startsWith('school-print-')) || [];
        if (motions.length) Promise.all(motions.map(animation => animation.finished)).then(done, done);
        else done();
        return () => motions.forEach(animation => animation.cancel());
      },
      finish() {
        // Also keep the final pose when the system switches back from reduced motion.
        for (const part of parts) part.style.animationName = 'none';
        button.classList.add('sp-poured');
        if (!project.hidden) return;
        project.hidden = false;
        if (!compact) button.setAttribute('aria-expanded', 'true');
        button.setAttribute('aria-label', 'Налить чай ещё раз');
        button.querySelector('.sp-action').textContent = 'Налить ещё раз';
      }
    });
    return figure;
  }

  window.FamilySchoolPrint = {create};
})();
