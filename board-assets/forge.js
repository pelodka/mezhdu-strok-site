/* A woodcut in motion, based on the family sketch of Andrey and Pyotr (pp. 10–11). */
(() => {
  "use strict";
  const ns = "http://www.w3.org/2000/svg";
  const duration = 3010;
  const blows = [1190, 1820, 2260];
  const hammerAngles = [
    [0,12], [600,12], [960,32], [1080,30], [1190,0], [1270,13],
    [1380,8], [1580,24], [1710,25], [1820,0], [1895,11],
    [1990,6], [2125,20], [2260,0], [2340,10], [2510,6], [2820,15]
  ];
  let serial = 0;
  const mix = (a,b,t) => a+(b-a)*t;
  function ease(time,start,end) {
    const t = Math.max(0,Math.min(1,(time-start)/(end-start)));
    return t*t*(3-2*t);
  }
  function valueAt(keys,time) {
    for (let i=1;i<keys.length;i++) {
      if (time <= keys[i][0]) return mix(keys[i-1][1],keys[i][1],ease(time,keys[i-1][0],keys[i][0]));
    }
    return keys.at(-1)[1];
  }
  const named = (root,name) => root.querySelector(".forge-"+name);
  function engraving(mini) {
    const id = "forge-cut-"+(++serial);
    const art = document.createElementNS(ns,"svg");
    art.classList.add("forge-plate");
    if (mini) art.classList.add("forge-mini");
    art.setAttribute("viewBox","0 0 512 267");
    art.setAttribute("aria-hidden","true");
    art.setAttribute("focusable","false");
    art.innerHTML = `
      <defs>
        <pattern id="${id}-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(29)">
          <path d="M1 0v8" stroke="#e4a477" stroke-width="1.1"/>
        </pattern>
        <pattern id="${id}-dots" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".85" fill="#fac192"/>
        </pattern>
      </defs>
      <g class="forge-interior">
        <path fill="#29273a" d="M0 0h512v267H0z"/>
        <path fill="#3b3241" d="m0 0 208 0-57 28-93 118L0 179zm255 0h143l-93 48-91 42z"/>
        <path fill="url(#${id}-hatch)" opacity=".54" d="m122 0 52 0L26 173 2 176zM313 0h71l-90 48-41 15z"/>
        <path fill="#593b40" d="m0 178 512-51v140H0z"/>
        <path fill="#a65039" d="m0 213 512-66v12L0 236z"/>
        <path fill="url(#${id}-dots)" opacity=".7" d="m0 245 512-67v9L6 267H0z"/>
      </g>
      <g class="forge-reflection" opacity="0" fill="#ee793f" aria-hidden="true">
        <path d="m0 138 224-66-50 26L0 155zm0 25 273-71-73 28L0 179z"/>
      </g>
      <g class="forge-hearth">
        <path fill="#211f2d" d="M15 4 118 0l-3 44 60 33 3 15-19 10 18 51 11 5-2 15-153 9-12-19 8-52-23-4 1-19 27-20z"/>
        <path fill="#864639" d="m22 6 84-5-8 43 61 34L89 90 9 97l6-13 41-20-18 3z"/>
        <path fill="#c16e47" d="m29 11 70-5-3 6-60 6zm26 46 42-5 35 18-62 9-34 1 42-15z"/>
        <path fill="#41313a" d="m24 105 135-15 8 58-23-1-6-31-9-7-55 2-18 13-10 31-26 4z"/>
        <path fill="#b65b3a" d="m25 108 30-4-2 14-29 9zm30-5 33-3-2 8-30 7zm41-4 36-5 7 8-45 5zm44-6 18-2 4 13-15-2z"/>
        <path fill="#131722" d="m50 151 10-26 19-12 54-4 10 12 6 24z"/>
        <path class="forge-fire-bed" fill="#c64732" d="m44 151 13-10 13 1 11-6 11 4 12-8 13 5 11-5 21 11-3 6z"/>
        <g class="forge-flames"><path fill="#e74b30"/><path fill="#ff973b"/><path fill="#ffe29b"/></g>
        <path fill="#d57f4d" d="m31 153 119-11 29 8-1 6-140 11z"/>
        <path fill="#382b35" d="m38 164 141-12-1 11-135 11z"/>
        <path fill="#7e4538" d="m44 174 123-11-11 24-103 12z"/>
        <path fill="#ed9861" d="m53 175 43-3-4 6-38 5zm51-6 43-3-2 7-42 5z"/>
      </g>
      <g class="forge-bellows" fill="none" stroke-linejoin="round">
        <path fill="#aaa3a1" stroke="#26202a" stroke-width="3" d="m40 153 28-13 6 1-24 21z"/>
        <path fill="#986345" stroke="#251e2a" stroke-width="3" d="m5 160 42-6-1 7-17 21-25 4z"/>
        <path class="forge-leather" fill="#693b37" stroke="#2a2330" stroke-width="3"/>
        <path class="forge-folds" stroke="#d69569" stroke-width="2"/>
        <path class="forge-lever" fill="#d5a16d" stroke="#2a2330" stroke-width="3" d="m-5 167 24-5 22-9 3 4-23 14-25 4z"/>
        <circle cx="43" cy="156" r="3" fill="#f4c48d"/>
      </g>
      <g class="forge-base">
        <path fill="#362832" d="m254 215 137-4 13 56H234z"/>
        <path fill="#ac6042" d="m261 224 75-11 48 3 7 51H249z"/>
        <path fill="#784230" d="m274 223 12-1-8 42-6 3zm35-5 6-1-3 48-8 2zm56 1 8-1 4 47-9 2z"/>
        <path fill="#322a35" d="m240 239 156-18 2 7-160 19z"/>
      </g>
      <g class="forge-anvil">
        <path fill="#1d202f" stroke="#171723" stroke-width="3" d="m174 151 52-3 15-7 7-11 139-3 11 8 1 17-20 9-25 6q-20 7-22 20l-1 8 34 10 5 12-117 11-7-9 7-14 28-9q9-7 4-18l-9-12-26-5q-43-1-76-20z"/>
        <path fill="#617086" d="m174 150 54-5 15-6 6-10 140-4 10 9-145 9-9 12-31 1z"/>
        <path fill="#dfcef0" d="m177 151 68-8 7-9 124-5 11 2-130 7-8 9-62 7z"/>
        <path fill="#4b4c63" d="m306 160 77-9-19 8q-33 9-41 29l1-14zm-26 46 22-6 31 0 27 8-83 9z"/>
        <path fill="url(#${id}-hatch)" opacity=".64" d="m248 154 37 6 11 15-4 13-13-18zm15 65 101-12 3 7-109 12z"/>
      </g>
      <g class="forge-blank" fill="none" stroke-linecap="butt" stroke-linejoin="round">
        <path stroke="#211e2b" stroke-width="12"/>
        <path class="forge-iron" stroke-width="8.5"/>
        <path stroke="#ffe4b0" stroke-width="1.6" transform="translate(0 -2.8)"/>
        <g class="forge-nails" stroke="#624647" stroke-width="2.6"/>
      </g>
      <g class="forge-tongs" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path stroke="#292731" stroke-width="6" d="m-86 23 59-17 14-9L0-2m-86 11 57-3 16 2 14-6"/>
        <path stroke="#dcc6ac" stroke-width="1.5" d="m-81 21 52-15 14-8 12-1m-77 11 53-4"/>
        <circle cx="-27" cy="5" r="3.3" fill="#b6a69f" stroke="#242333" stroke-width="1.3"/>
      </g>
      <g class="forge-hammer">
        <path fill="#b87245" stroke="#211e2a" stroke-width="3.5" d="M317 105 533 53l4 10-214 54z"/>
        <path stroke="#e9ac6f" stroke-width="2.2" fill="none" d="m333 107 193-47"/>
        <path fill="#354254" stroke="#191c2a" stroke-width="3.5" d="m309 83 27-5 11 8-1 16-7 7 6 23-4 7h-27l-3-5 4-28-9-10z"/>
        <path fill="#8f9da7" d="m309 84 24-4 7 5-25 6-6-1zm7 46 25-3 2 7-3 3-25 1z"/>
        <path fill="#edceb1" d="m315 135 27-3-1 4-25 2z"/>
        <path fill="#201e2a" d="m320 97 13-3 2 7-12 3z"/><path fill="#ca9866" d="m322 98 8-2 2 3-8 2z"/>
      </g>
      <g class="forge-strike-light" opacity="0" fill="#ffdd96" aria-hidden="true">
        <path d="m295 143 34-8 37-2-34 9z"/>
        <path fill="#fff1b7" d="m329 138-12-8 9 2-4-11 10 10 7-5-3 9 13-1-13 6z"/>
      </g>
      <g class="forge-sparks" stroke-linecap="round" fill="none"/>
    `;
    return art;
  }

  // Both impressions use the same point of contact and the same piece of iron.
  function wireForge(art, button, statusHost, setReplayLabel) {
    const hammer = named(art,"hammer"), blank = named(art,"blank"), tongs = named(art,"tongs");
    const light = named(art,"strike-light");
    const metal = named(art,"iron"), nails = named(art,"nails"), sparks = named(art,"sparks");
    const lever = named(art,"lever"), leather = named(art,"leather"), folds = named(art,"folds");
    const reflection = named(art,"reflection"), hearth = named(art,"fire-bed"), flames = [...named(art,"flames").children];
    const metalLines = [...blank.querySelectorAll(":scope > path")];
    const punchMarks = document.createElementNS(ns,"path");
    punchMarks.setAttribute("d","M-38-11l-1.6 2.8m6.8 2.5-1.8 2.5m9.2 1.5-1.8 2m51 0 1.8 2m7.2-5.7 1.7 2.2m3-9.7 1.5 2.5");
    nails.append(punchMarks);
    const shards = Array.from({length:13},(_,i)=>{
      const line = document.createElementNS(ns,"path");
      line.setAttribute("stroke",["#ffe4a1","#ff9348","#db5336"][i%3]);
      line.setAttribute("stroke-width",i%3===0 ? "3" : "1.9");
      sparks.append(line);
      return line;
    });

    function paint(time) {
      const draft = Math.sin(Math.PI*ease(time,0,500)) + .52*Math.sin(Math.PI*ease(time,520,870));
      const heat = .19+.72*ease(time,0,330)-.48*ease(time,860,1540)-.2*ease(time,2180,duration);
      // Each tongue curls around its own root; their tips never scale as a single fan.
      flames.forEach((path,i) => {
        const x=66+i*15, y=146-i*1.4;
        const h=(33+i%2*8)*(heat+draft*.6), sway=Math.sin(time*.008+i*2.2)*h*.19;
        path.setAttribute("d",`M${x} ${y}q7 -5 5 -13q10 3 10 8q9 -8 ${5+sway} ${-h}q19 ${h*.4} 13 ${h*.7}q8 -7 9 -16q11 14 3 23z`);
      });
      lever.setAttribute("transform",`rotate(${-13+draft*18} 43 156)`);
      const lip=170+(1-draft)*8;
      leather.setAttribute("d",`M5 ${lip-10} 43 155 40 164 13 187 4 186z`);
      folds.setAttribute("d",`M7 ${lip-5} 39 159 10 ${lip+3} 34 165 12 182`);
      reflection.setAttribute("opacity", (.18*draft).toFixed(3));
      hearth.setAttribute("fill", `rgb(${187+Math.round(draft*63)},${77+Math.round(draft*72)},51)`);

      const travel=ease(time,435,985), rightBend=ease(time,blows[0],blows[0]+135), leftBend=ease(time,blows[1],blows[1]+125);
      const finish=ease(time,blows[2],blows[2]+100);
      // Slide the working end under the hammer between blows; the crown stays on the face.
      const cx=119+176*travel+69*ease(time,1340,1630)-36*ease(time,1935,2130);
      const cy=140-17*Math.sin(travel*Math.PI)+1.5*travel;
      // The smith rolls the finished shoe towards the viewer, revealing its heel and nail holes.
      const roll=ease(time,2350,2710);
      const leftX=mix(-40,-30,leftBend), leftY=-(26+12*roll)*leftBend;
      const rightX=mix(40,30,rightBend), rightY=-(26+12*roll)*rightBend;
      const d=`M${leftX} ${leftY} C${mix(-29,-52,leftBend)} ${-(12+9*roll)*leftBend} ${mix(-15,-36,leftBend)} ${2*leftBend} 0 0 C${mix(15,36,rightBend)} ${2*rightBend} ${mix(29,52,rightBend)} ${-(12+9*roll)*rightBend} ${rightX} ${rightY}`;
      blank.setAttribute("transform",`translate(${cx} ${cy})`);
      metalLines.forEach(path=>path.setAttribute("d",d));
      const hot=ease(time,40,440), scale=ease(time,2120,duration);
      metal.setAttribute("stroke",`rgb(${Math.round(126+128*hot-48*scale)},${Math.round(119+71*hot-89*scale)},${Math.round(129-51*hot-9*scale)})`);
      nails.setAttribute("opacity",finish);
      const withdraw=ease(time,2580,duration);
      tongs.setAttribute("transform",`translate(${cx+leftX-315*withdraw} ${cy+leftY+17*withdraw}) rotate(${-12*travel+7*withdraw})`);
      hammer.setAttribute("transform",`rotate(${valueAt(hammerAngles,time)} 454 76)`);

      const last=blows.filter(hit=>hit<=time).at(-1);
      const age=(time-last)/1000;
      const shower = age>=0 && age<.43;
      light.setAttribute("opacity", shower ? Math.max(0,1-age/.115) : 0);
      sparks.setAttribute("visibility",shower ? "visible":"hidden");
      if (shower) shards.forEach((line,i)=>{
        const bearing=(-163+(i*47)%145)*Math.PI/180;
        const speed=155+(i*71)%295, vx=Math.cos(bearing)*speed, vy=Math.sin(bearing)*speed;
        const tail=Math.max(0,age-.052), x=t=>329+vx*t, y=t=>138+vy*t+265*t*t;
        line.setAttribute("d",`M${x(tail)} ${y(tail)} L${x(age)} ${y(age)}`);
        line.setAttribute("opacity",Math.max(0,1-age/(.3+(i%4)*.056)));
      });
    }
    paint(0);
    window.FamilyPrintInteraction.bind(button, {
      statusHost,
      result: "Подкова готова.",
      prepare() {
        art.closest(".forge-tap,.branch-woodcut")?.classList.add("forge-lit");
        setReplayLabel();
      },
      play(done) {
        paint(0);
        const start = performance.now();
        let request = requestAnimationFrame(frame);
        function frame(now) {
          const elapsed = now - start;
          if (elapsed >= duration || !art.isConnected || !art.getClientRects().length) {
            done();
            return;
          }
          paint(Math.max(0, elapsed));
          request = requestAnimationFrame(frame);
        }
        return () => cancelAnimationFrame(request);
      },
      finish() { paint(duration); }
    });
  }

  function addBellows(plate, hit) {
    const art = engraving(true);
    art.setAttribute("x","4"); art.setAttribute("y","3");
    art.setAttribute("width","217"); art.setAttribute("height","114");
    plate.append(art);
    const button = document.createElementNS(ns,"g");
    button.classList.add("forge-hit");
    button.setAttribute("role","button");
    button.setAttribute("tabindex","0");
    const title = document.createElementNS(ns,"title");
    title.textContent = "Раздуть горн";
    button.setAttribute("aria-label",title.textContent);
    hit.setAttribute("x","8"); hit.setAttribute("y","4");
    hit.setAttribute("width","203"); hit.setAttribute("height","110");
    button.append(title,hit);
    plate.append(button);
    wireForge(art, button, document.body, () => {
      if (title.textContent === "Раздуть горн ещё раз") return;
      title.textContent = "Раздуть горн ещё раз";
      button.setAttribute("aria-label", title.textContent);
    });
  }

  function create() {
    const sheet = document.createElement("details");
    sheet.className = "forge-print";
    sheet.innerHTML = `<summary>Кузница в Шихане</summary>
      <figure><button type="button" class="forge-tap"><span class="forge-prompt">Раздуть горн</span></button>
        <figcaption>В Шихане дома Мязиных стояли вдоль Кинели. У Андрея была своя мастерская. Он ковал подковы и бороны для себя и для соседей. Сын Пётр научился у него кузнечному делу, чинил косилки и тракторы. Дома у Петра тоже был горн. Иногда он звал детей помочь.</figcaption>
      </figure>
      `;
    const button = sheet.querySelector(".forge-tap");
    const art = engraving(false);
    button.prepend(art);
    const label = named(button, "prompt");
    wireForge(art, button, sheet.querySelector("figure"), () => {
      if (label.textContent !== "Раздуть ещё раз") label.textContent = "Раздуть ещё раз";
    });
    return sheet;
  }
  window.FamilyForge = {create,addBellows};
})();
