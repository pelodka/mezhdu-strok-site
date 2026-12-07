/* The two-colour family print stays registered to the central couple. */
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

  function register() {
    const centre = (anton.offsetLeft + anton.offsetWidth/2 + irina.offsetLeft + irina.offsetWidth/2)/2;
    svg.style.left = Math.round(centre-590)+"px";
    svg.style.top = (anton.offsetTop-289)+"px";
  }
  register();
  new ResizeObserver(register).observe(anton);
  new ResizeObserver(register).observe(irina);

})();
