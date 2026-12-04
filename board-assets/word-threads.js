/* Type is set on the existing registered routes, in the same coordinate system as the pins. */
(() => {
  "use strict";
  const ns = "http://www.w3.org/2000/svg";
  const svg = tag => document.createElementNS(ns,tag);
  const memories = {
    birthday: {heading:"Кирилл на четырнадцатилетии Антона", tab:"Четырнадцатилетие"},
    angren: {heading:"Галина вспоминает Ангрен", tab:"Рассказ об Ангрене"}
  };
  const byPerson = {
    "P-0001":["birthday"], "P-0022":["birthday"], "P-0005":["angren"],
    "P-0010":["angren"], "P-0015":["angren"], "P-0016":["angren"], "P-0133":["angren"]
  };
  function wireSource(link,key) {
    const info = memories[key];
    link.setAttribute("aria-label","Прочитать воспоминание. "+info.heading);
    link.setAttribute("href","?memory="+key+"#pin-"+(key==="birthday"?"P-0001":"P-0005"));
    link.removeAttribute("target");
    link.setAttribute("aria-haspopup","dialog");
    link.dataset.memory=key;
    link.addEventListener("click",event=>{
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      window.dispatchEvent(new CustomEvent("family:read-memory",{detail:{key,trigger:link}}));
    });
  }
  const ageQuotes = {
    birthday: {text:"когда мне было 14 лет кирилл был у меня на дне рождении", speaker:"Антон"},
    angren: {text:"мне где то было лет 14", speaker:"Галина"}
  };
  function ageQuote(key) {
    const quote = document.createElement("blockquote");
    quote.className = "word-age-quote";
    const {text,speaker} = ageQuotes[key];
    const [before,after] = text.split("14");
    const age = document.createElement("a");
    wireSource(age,key,true);
    age.textContent = "14";
    const name = document.createElement("cite");
    name.textContent = speaker;
    quote.append("«"+before,age,after+"»",name);
    return quote;
  }
  function sourceLink(key,compact) {
    const info=memories[key], link=document.createElement("a");
    link.textContent=(compact ? info.tab : info.heading)+" ↗";
    link.title=info.heading;
    wireSource(link,key);
    return link;
  }

  // These notes are attributed recollections. They never add a relationship or transfer
  // one parent's source onto an unrelated parent's branch of the same junction.
  const stories = {
    "P-0001/P-0022":["«когда мне было 14 лет кирилл был у меня на дне рождении»","«когда мне было 14 лет»","Братья по отцу","Антон вспоминает · 1994","birthday"],
    "P-0006/P-0022":["Кирилл жил с отцом Владимиром в Туле","Отец и сын в Туле","Отец и сын","Из воспоминаний Антона","house"],
    "P-0006/P-0001":["Владимир — отец Антона","Отец Антона","Отец и сын","Со слов Антона"],
    "P-0005/P-0001":["Галина — мать Антона","Мать Антона","Мать и сын","Со слов Антона"],
    "P-0001/P-0098":["Татьяна — сестра Антона по матери","Сестра по матери","По матери","Из рассказа Антона","sister"],
    "P-0005/P-0098":["Галина — мать Татьяны","Мать Татьяны","Мать и дочь","Со слов Антона"],
    "P-0023/P-0098":["Александр — отец Татьяны","Отец Татьяны","Отец и дочь","Со слов Антона"],
    "P-0098/P-0125":["«дочь от этого брака - Виктория»","Татьяна и Виктория","Мать и дочь","Антон о сестре","daughter"],
    "P-0010/P-0005":["«У моего папы Мязина Алексея Петровича были братья»","«мне где то было лет 14»","Отец и дочь","Галина вспоминает Ангрен","angren"],
    "P-0015/P-0016":["«Все дети у Евдокии и Петра были красивыми»","Евдокия и Пётр","Супруги","Из рассказа внучки Галины","angren"],
    "P-0018/P-0133":["«Мы с ней дружили»","Василий и Нина","Отец и дочь","Галина о двоюродной сестре Нине","angren"],
    "P-0145/P-0146":["«Она была на год меня старше. Звали её Рая.»","«Звали её Рая»","Рая","Галина о двоюродной сестре","raya"],
    "P-0001/P-0002":["Антон и Ирина Марьясовы","Антон и Ирина","Супруги","Семейное древо Елены Михайловны"]
  };
  const relationNames = {
    "parent-of":"Родитель и ребёнок","spouse-of":"Супруги","sibling-of":"Братья и сёстры",
    "half-sibling-of":"Общий родитель","grandmother-of":"Бабушка","grandfather-of":"Дед","stepfather-of":"Отчим"
  };
  function make({canvas,linksLayer,people,relationships,renderedNodes}) {
    const plate = svg("svg"), defs = svg("defs"), print = svg("g");
    plate.setAttribute("class","word-thread-plate");
    plate.setAttribute("role","group");
    plate.setAttribute("aria-label","Свидетельства на нитях родства");
    defs.setAttribute("aria-hidden","true");
    plate.setAttribute("focusable","false");
    plate.append(defs,print);
    linksLayer.after(plate);
    const relationIndex = new Map(relationships.map(r => [r.from+"/"+r.to,r]));
    const measure = document.createElement("canvas").getContext("2d");
    const lengthCache = new Map();
    let routes = [], obstacles = [], turns = 0, depth = "", redraw = 0;
    let activeRelation, activePin;
    window.addEventListener("atlas-scene",event=>{
      const {previousId,person}=event.detail || {};
      activePin=person?.id;
      activeRelation=relationIndex.get(previousId+"/"+activePin) || relationIndex.get(activePin+"/"+previousId);
      schedule();
    });

    function shortName(id) {
      const name = people.get(id)?.name || "";
      if (/неизвест|предположительно|^(Младшая сестра|Второй сын|В\.|Карнаух,)/u.test(name)) return name;
      return name.split(/[ ,]/u)[0];
    }
    function wording(path,from=(path.dataset.parents || path.dataset.from).split(" "),
                     to=(path.dataset.children || path.dataset.to).split(" ")) {
      // A shared bus can carry several complete parent/child links. Only use a
      // document caption when every represented relationship cites that source.
      const edges = from.flatMap(a => to.map(b => relationIndex.get(a+"/"+b))).filter(Boolean);
      if (!edges.length) return;
      const type = edges[0].type;
      const key = from[0]+"/"+to[0];
      if (from.length === 2 && from.includes("P-0003") && from.includes("P-0010") && to.join() === "P-0005") {
        return {phrases:["«мне где то было лет 14»","«город Ангрен»","Ангрен"],source:"Галина о поездке с родителями",memory:"angren",voice:true};
      }
      if (from.length === 1 && to.length === 1 && stories[key]) {
        const [long,medium,short,source,memory] = stories[key];
        return {phrases:[long,medium,short],source,memory:memories[memory] ? memory : null,voice:true};
      }
      if (path.classList.contains("central-cord")) {
        const child = to.length === 1 && shortName(to[0]);
        const parent = from.length === 1 && shortName(from[0]);
        const phrases = child ? [child+" — сын Антона и Ирины","Сын · "+child,child] :
          ["Сыновья — Тимофей и Илья","Тимофей и Илья",parent === "Антон" ? "Отец" : "Мать"];
        return {phrases,voice:true};
      }
      function names(ids) {
        if (ids.length <= 2) return ids.map(shortName).join(" и ");
        return ids.slice(0,-1).map(shortName).join(", ")+" и "+shortName(ids.at(-1));
      }
      const family = type === "parent-of";
      const label = relationNames[type];
      const pair = from.length === 1 && to.length === 1;
      const phrases = family ?
        [(from.length === 1 ? "Родитель — " : "Родители — ")+names(from)+" · "+
          (to.length === 1 ? "ребёнок — " : "дети — ")+names(to),
         to.length > 1 ? "Дети · "+names(to) : "Ребёнок · "+names(to),
         to.length === 1 ? shortName(to[0]) : (from.length === 1 ? shortName(from[0]) : "Дети")] :
        [names(from)+" и "+names(to)+" · "+label, label];
      if (pair && !family && type !== "spouse-of" && !stories[key]) {
        phrases[0] = label+" · "+names(from)+" / "+names(to);
      }
      return {phrases,voice:false};
    }

    function width(text,small,voice=false) {
      const key = (small?"source":voice?"voice":"relation")+text;
      if (!lengthCache.has(key)) {
        measure.font = small ? '9.3px monospace' : (voice ? 'italic bold ' : '')+'14px Georgia, serif';
        lengthCache.set(key,measure.measureText(text).width + (small ? .22 : .08)*text.length);
      }
      return lengthCache.get(key);
    }
    const pointString = p => p.x.toFixed(2)+" "+p.y.toFixed(2);
    function index(boxes) {
      obstacles = [...boxes.values()].map(b=>({l:b.left-3,r:b.right+3,t:b.top-3,b:b.bottom+3}));
      const knot = document.getElementById("family-knot");
      if (!knot.hidden) {
        const x=parseFloat(knot.style.left), y=parseFloat(knot.style.top);
        obstacles.push({l:x-24,r:x+24,t:y-24,b:y+24});
      }
      const bounds=canvas.getBoundingClientRect(), scale=bounds.width/canvas.offsetWidth;
      for (const artwork of canvas.querySelectorAll(".source-slip,.word-source-tab,.tree-print,.branch-woodcut")) {
        const rect=artwork.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        obstacles.push({l:(rect.left-bounds.left)/scale-4,r:(rect.right-bounds.left)/scale+4,
          t:(rect.top-bounds.top)/scale-4,b:(rect.bottom-bounds.top)/scale+4});
      }
      turns = 0;
      routes = [];
      for (const path of linksLayer.querySelectorAll("path.family-thread")) {
        const copy = wording(path);
        if (!copy) continue;
        const d = path.getAttribute("d"), curved=d.includes("C");
        const points = [];
        if (curved) {
          const length = path.getTotalLength(), steps=Math.max(8,Math.ceil(length/8));
          for(let i=0;i<=steps;i++) points.push(path.getPointAtLength(i*length/steps));
        } else {
          const coords=d.match(/-?[\d.]+/g)?.map(Number) || [];
          for(let i=0;i<coords.length-1;i+=2) {
            const p={x:coords[i],y:coords[i+1]}, a=points.at(-1), b=points.at(-2);
            if (a && Math.hypot(a.x-p.x,a.y-p.y)<.1) continue;
            if (b && ((b.x===a.x && a.x===p.x && (a.y-b.y)*(p.y-a.y)>0) ||
                (b.y===a.y && a.y===p.y && (a.x-b.x)*(p.x-a.x)>0))) points.pop();
            points.push(p);
          }
        }
        const segments=curved ? [points] : points.slice(1).map((p,i)=>[points[i],p]);
        const pieces=[];
        let offset=0;
        for (const segment of segments) {
          const a=segment[0], b=segment.at(-1);
          if (!a || !b) continue;
          const length=segment.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-segment[i].x,p.y-segment[i].y),0);
          if (length>=36) {
            const reversed=b.x<a.x-1 || (Math.abs(b.x-a.x)<=1 && b.y>a.y);
            const read=reversed?[...segment].reverse():segment;
            pieces.push({length,offset,reversed,curved,points:read,id:"thread-writing-"+(++turns)});
          }
          offset+=length;
        }
        if(pieces.length) routes.push({path,copy,pieces,length:offset});
      }
      schedule();
    }

    function labelPosition(route, occupied, target, deep) {
      const {copy}=route;
      const candidates=[];
      for (const piece of route.pieces) {
        const a=piece.points[0], b=piece.points.at(-1);
        const horizontal=Math.abs(b.x-a.x)>=Math.abs(b.y-a.y);
        // Keep generic type out of vertical channels between dense families.
        if (!horizontal && !copy.memory) continue;
        const budget=piece.length-(piece.curved?34:18);
        const tier=copy.phrases.findIndex(s=>s && width(s,false,copy.voice)<=budget);
        if (tier<0) continue;
        const phrase=copy.phrases[tier], textWidth=width(phrase,false,copy.voice);
        const micro=deep && copy.source && width(copy.source,true)<=budget && budget>=100 ? copy.source : "";
        const half=Math.max(textWidth,micro?width(micro,true):0)/2+7;
        if (half*2>=piece.length) continue;
        // Put a selected story within reading distance of its highlighted
        // person, even when the real connection spans several screen widths.
        let preferred=piece.length/2;
        if (target && !piece.curved) {
          preferred=((target.x-a.x)*(b.x-a.x)+(target.y-a.y)*(b.y-a.y))/piece.length;
        }
        const clamp=c=>Math.max(half,Math.min(piece.length-half,c));
        for (const center of new Set([clamp(preferred),piece.length/2,clamp(piece.length*.28),clamp(piece.length*.72)])) {
          const fraction=center/piece.length, points=piece.points;
          const i=Math.round((points.length-1)*fraction);
          const mid=piece.curved?points[i]:{x:a.x+(b.x-a.x)*fraction,y:a.y+(b.y-a.y)*fraction};
          const before=piece.curved?points[Math.max(0,i-1)]:a;
          const after=piece.curved?points[Math.min(points.length-1,i+1)]:b;
          const dx=after.x-before.x,dy=after.y-before.y,dist=Math.hypot(dx,dy)||1;
          const pad=(micro?22:14)+(piece.curved?5:0);
          const rx=(Math.abs(dx)*half+Math.abs(dy)*pad)/dist, ry=(Math.abs(dy)*half+Math.abs(dx)*pad)/dist;
          const box={l:mid.x-rx,r:mid.x+rx,t:mid.y-ry,b:mid.y+ry};
          if (occupied.some(o=>o.l<box.r && o.r>box.l && o.t<box.b && o.b>box.t)) continue;
          const distance=target?Math.hypot(target.x-mid.x,target.y-mid.y):Math.abs(center-preferred);
          candidates.push({piece,center,box,mid,phrase,micro,textWidth,tier,horizontal,distance});
        }
      }
      // A caption appears once on a route. Try another location when the
      // full quotation would cover a person, a drawing or an earlier caption.
      return candidates.sort(compareLabels)[0];
    }
    const compareLabels=(a,b)=>a.tier-b.tier || Number(b.horizontal)-Number(a.horizontal) || a.distance-b.distance;
    function paint() {
      redraw=0;
      defs.replaceChildren();print.replaceChildren();
      for (const route of routes) {
        route.path.removeAttribute("data-word-ink");
        route.path.style.removeProperty("--word-gaps");
      }
      if (depth==="distant" || !routes.length) return;
      const deep=depth==="documents", following=canvas.classList.contains("following-thread");
      const occupied=[...obstacles], printed=new Map();
      const guides=document.createDocumentFragment(), labels=document.createDocumentFragment();
      const pin=following && renderedNodes.get(activePin);
      const target=pin && {x:pin.offsetLeft+pin.offsetWidth/2,y:pin.offsetTop+pin.offsetHeight/2};
      let stepLabel;
      if (target && activeRelation) {
        // A single registered relationship can run along both arms of a shared
        // junction. Pick one readable place on those arms for the actual pair.
        for (const route of routes.filter(r=>r.path.classList.contains("trail-step"))) {
          const copy=wording(route.path,[activeRelation.from],[activeRelation.to]);
          if (!copy) continue;
          const mark=labelPosition({...route,copy},occupied,target,deep);
          if (mark && (!stepLabel || compareLabels(mark,stepLabel.mark)<0)) stepLabel={route,copy,mark};
        }
      }
      const ordered=routes.map(route=>{
        const {path,copy}=route;
        const current=path.classList.contains("trail-step"), on=path.classList.contains("on-trail");
        const lit=path.classList.contains("highlighted-thread");
        const documentOnly=!on && !copy.memory && deep && lit && copy.sourceHref && copy.source &&
          !/^(?:со слов|из (?:рассказа|воспоминаний))\s/iu.test(copy.source);
        const hidden=(following && (!on || (!current && !copy.memory))) ||
          (current && route!==stepLabel?.route) || (!on && !copy.memory && !documentOnly) ||
          (!lit && !on && path.classList.contains("kin-secondary"));
        const priority=(current?-30:on?-20:lit?-10:0)+(copy.phrases[0].startsWith("«")?-3:copy.memory?-1:2);
        return {route,current,hidden,priority,documentOnly};
      }).filter(r=>!r.hidden).sort((a,b)=>a.priority-b.priority);
      for (const {route,current,documentOnly} of ordered) {
        const {path}=route, copy=current?stepLabel.copy:route.copy;
        const ids=[...(path.dataset.parents || path.dataset.from).split(" "),...(path.dataset.children || path.dataset.to).split(" ")];
        const pin=ids.map(id=>renderedNodes.get(id)).find(card=>card?.classList.contains("highlighted"));
        const target=pin && {x:pin.offsetLeft+pin.offsetWidth/2,y:pin.offsetTop+pin.offsetHeight/2};
        const setting=documentOnly?{...route,copy:{...copy,phrases:[copy.source],source:null}}:route;
        const mark=current?stepLabel.mark:labelPosition(setting,occupied,target,deep);
        if (!mark) continue;
        const {piece,center,box,mid,phrase,micro,textWidth}=mark;
        // Adjacent segments of a junction often describe the same relation.
        // Leave real edge geometry in place and set the words just once nearby.
        const nearby=printed.get(phrase) || [];
        if (nearby.some(p=>Math.hypot(mid.x-p.x,mid.y-p.y)<850)) continue;
        nearby.push(mid);printed.set(phrase,nearby);occupied.push(box);
        const guide=svg("path");
        guide.id=piece.id;
        guide.setAttribute("d",piece.points.map((p,j)=>(j?"L":"M")+pointString(p)).join(" "));
        guides.append(guide);
        const group=svg(copy.memory || documentOnly?"a":"g");
        if (copy.memory) {
          wireSource(group,copy.memory,Boolean(ageQuotes[copy.memory]) && /\b14\b/.test(phrase));
          group.setAttribute("tabindex","0");
        } else if (documentOnly) {
          group.setAttribute("href",copy.sourceHref);
          group.setAttribute("target","_blank");
          group.setAttribute("rel","noopener");
          group.setAttribute("aria-label","Открыть источник. "+copy.source);
          group.setAttribute("tabindex","0");
        } else group.setAttribute("aria-hidden","true");
        group.setAttribute("class",(copy.voice?"thread-voice":"thread-register")+(current?" thread-active":""));
        function add(value,cls,dy) {
          const line=svg("text"),along=svg("textPath");
          line.setAttribute("class",cls);line.setAttribute("dy",dy);
          along.setAttribute("href","#"+piece.id);along.setAttribute("startOffset",String(center));
          along.textContent=value;line.append(along);group.append(line);
        }
        add(phrase,"thread-words","4.2");
        if (micro) add(micro,"thread-document","16");
        labels.append(group);
        if (!path.classList.contains("kin-secondary")) {
          const at=piece.offset+(piece.reversed?piece.length-center:center);
          const start=Math.max(0,at-textWidth/2-5), end=Math.min(route.length,at+textWidth/2+5);
          path.style.setProperty("--word-gaps",[start,end-start,route.length-end+3,0].join(" "));
          path.setAttribute("data-word-ink","");
        }
      }
      defs.append(guides);print.append(labels);
    }
    function schedule() {if(!redraw) redraw=requestAnimationFrame(paint);}
    function zoom(scale) {
      const next=scale<.8?"distant":scale<1.28?"words":"documents";
      if(next===depth) return;
      depth=next;canvas.dataset.threadDepth=next;schedule();
    }
    function tabs() {
      for(const id of Object.keys(byPerson)) {
        const card=renderedNodes.get(id);
        if(!card) continue;
        const link=sourceLink(byPerson[id][0],true);
        link.className="word-source-tab";link.dataset.owner=id;
        link.style.left=(card.offsetLeft+6)+"px";
        link.style.top=(card.offsetTop+card.offsetHeight+4)+"px";
        card.after(link);
      }
    }
    function memoriesFor(id,host) {
      if (!byPerson[id]) return;
      const section=document.createElement("section"), title=document.createElement("h3");
      title.textContent="Семейные свидетельства";section.className="thread-sources";section.append(title);
      const personalMemory = {"P-0001":"birthday","P-0022":"birthday","P-0005":"angren"}[id];
      for(const key of byPerson[id]) {
        if (key===personalMemory) section.append(ageQuote(key));
        section.append(sourceLink(key,false));
      }
      host.append(section);
    }
    return {index,zoom,select:schedule,tabs,memoriesFor};
  }
  window.FamilyWordThreads={make};
})();
