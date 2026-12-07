"use strict";

window.KinshipLayout = (() => {
  const levels = new Map([
    ["parent-of", 1], ["grandmother-of", 2], ["grandfather-of", 2],
    ["stepfather-of", 1], ["spouse-of", 0], ["sibling-of", 0], ["half-sibling-of", 0],
    ["second-cousin-of", 0], ["schoolmate-of", 0]
  ]);
  const accepted = new Set(["single-source", "corroborated", "strongly-corroborated"]);
  const pitchX = 280, pitchY = 360, cardWidth = 230, cardHeight = 230;
  const marginX = 110, marginY = 125;

  function walk(seed, adjacency, generations) {
    const values = new Map([[seed, 0]]);
    const queue = [seed];
    for (const current of queue) {
      for (const edge of adjacency.get(current)) {
        if (values.has(edge.id)) continue;
        values.set(edge.id, values.get(current) + (generations ? edge.delta : 1));
        queue.push(edge.id);
      }
    }
    return values;
  }

  // Keep the two ends of a marriage adjacent. A second marriage makes a chain
  // of three with their shared spouse in the middle, whenever that is possible.
  function coupleUnits(ids, adjacentPairs) {
    const byPerson = new Map(ids.map(id => [id, [id]]));
    for (const [a, b] of adjacentPairs) {
      const left = byPerson.get(a), right = byPerson.get(b);
      if (!left || !right || left === right) continue;
      if (!(left[0] === a || left.at(-1) === a) || !(right[0] === b || right.at(-1) === b)) continue;
      const joined = [
        ...(left.at(-1) === a ? left : [...left].reverse()),
        ...(right[0] === b ? right : [...right].reverse())
      ];
      for (const id of joined) byPerson.set(id, joined);
    }
    return [...new Set(byPerson.values())];
  }

  // Nearest non-overlapping positions for an ordered row. Merging adjacent
  // conflicting blocks keeps a wide cousin branch from displacing the focus.
  function placeRow(units, x) {
    let offset = 0;
    const blocks = [];
    for (const unit of units) {
      const center = offset + (unit.ids.length - 1) / 2;
      const entry = {unit, center};
      let block = {entries:[entry], sum:(unit.target - center) * unit.weight, weight:unit.weight};
      while (blocks.length) {
        const prev = blocks.at(-1);
        if (prev.sum / prev.weight <= block.sum / block.weight) break;
        blocks.pop();
        block = {entries:prev.entries.concat(block.entries), sum:prev.sum + block.sum, weight:prev.weight + block.weight};
      }
      blocks.push(block);
      offset += unit.ids.length;
    }
    for (const block of blocks) {
      const base = block.sum / block.weight;
      for (const {unit, center} of block.entries) {
        unit.ids.forEach((id, i) => x.set(id, base + center + i - (unit.ids.length - 1) / 2));
      }
    }
  }

  function build({people, relationships, familyIds = []}) {
    const ids = [...people.keys()];
    const adjacent = new Map(ids.map(id => [id, []]));
    const parents = new Map(), couples = [], schoolmates = [];
    for (const {from, to, type, status} of relationships) {
      if (!people.has(from) || !people.has(to) || from === to || !levels.has(type) || (status && !accepted.has(status))) continue;
      const delta = levels.get(type);
      adjacent.get(from).push({id:to, delta, type});
      adjacent.get(to).push({id:from, delta:-delta, type});
      if (type === "spouse-of") couples.push([from, to]);
      if (type === "schoolmate-of") schoolmates.push([from, to]);
      if (type === "parent-of") {
        if (!parents.has(to)) parents.set(to, new Set());
        parents.get(to).add(from);
      }
    }
    // Sharing a child is only a preference for horizontal placement. This
    // function never creates, upgrades or returns marital or parental links.
    const adjacentPairs = [...couples];
    for (const set of parents.values()) if (set.size === 2) adjacentPairs.push([...set]);

    // The manuscript places these people at the same school at the same time.
    // Keep their pins within reach after couples and co-parents have been seated.
    adjacentPairs.push(...schoolmates);

    const anchors = familyIds.filter(id => people.has(id));
    const root = anchors[0] ?? ids[0];
    const rootPartner = anchors.slice(1).find(id => adjacent.get(root).some(e => e.type === "spouse-of" && e.id === id));
    const focusChildren = anchors.filter(id => parents.get(id)?.has(root) && (!rootPartner || parents.get(id).has(rootPartner)));
    const fixed = new Map();
    if (root != null) fixed.set(root, rootPartner ? -0.5 : 0);
    if (rootPartner) fixed.set(rootPartner, 0.5);
    focusChildren.forEach((id, i) => fixed.set(id, i - (focusChildren.length - 1) / 2));
    const distanceLeft = root != null ? walk(root, adjacent, false) : new Map();
    const distanceRight = rootPartner ? walk(rootPartner, adjacent, false) : new Map();
    function side(id) {
      if (!distanceRight.size || !distanceLeft.has(id)) return 0;
      return Math.sign(distanceLeft.get(id) - distanceRight.get(id));
    }

    const positions = new Map(), detached = [];
    const unseen = new Set(ids), components = [], rows = [];
    if (root != null) {
      unseen.delete(root);
      // Map insertion order also makes disconnected families deterministic.
      for (const seed of [root, ...ids]) {
        if (seed !== root && !unseen.has(seed)) continue;
        if (components.length && seed === root) continue;
        const generation = walk(seed, adjacent, true);
        const members = [...generation.keys()];
        members.forEach(id => unseen.delete(id));
        const main = seed === root;
        const layers = new Map();
        for (const [id, level] of generation) {
          if (!layers.has(level)) layers.set(level, []);
          layers.get(level).push(id);
        }
        const x = new Map();
        const ordered = [...layers].sort(([a], [b]) => a - b);
        // Keep the direct lines nearest the family, with their cousins further
        // out on each side. In places with large families this also prevents a
        // nearby grandparent being separated from their child by a dozen pins.
        const lineage = new Map(), lineageGoals = new Map();
        for (const focal of main ? [root, rootPartner].filter(Boolean) : []) {
          const side = rootPartner ? (focal === root ? -1 : 1) : 0;
          const queue = [focal], visited = new Set(queue);
          for (const current of queue) {
            for (const parent of parents.get(current) || []) {
              if (visited.has(parent)) continue;
              visited.add(parent);
              lineage.set(parent, lineage.has(parent) && lineage.get(parent) !== side ? 0 : side);
              queue.push(parent);
            }
          }
        }
        for (const [,members] of ordered) {
          for (const side of [-1, 0, 1]) {
            const direct = members.filter(id => lineage.get(id) === side);
            for (const id of direct) lineageGoals.set(id, side * direct.length / 2);
          }
        }
        // A cousin may be documented without a named parent. Set the card on
        // its family's side of the row without introducing any connecting line.
        const nearbyNames = new Map();
        for (const [level, members] of ordered) {
          const older = layers.get(level - 1) || [];
          for (const id of members) {
            if (parents.has(id) || !adjacent.get(id).some(edge => edge.type === "second-cousin-of")) continue;
            const surname = people.get(id).surname;
            if (!surname) continue;
            const nearby = older.filter(other => people.get(other).surname === surname && side(other) === side(id));
            if (nearby.length) nearbyNames.set(id,nearby);
          }
        }
        const unitRows = ordered.map(([level, members]) => {
          const units = coupleUnits(members, adjacentPairs).map((chain, order) => {
            const zone = Math.sign(chain.reduce((sum, id) => sum + side(id), 0));
            const priority = chain.some(id => lineageGoals.has(id));
            const unit = {ids:chain, zone, priority, order, target:0, weight:1};
            const near = Math.min(...chain.map(id => Math.min(distanceLeft.get(id) ?? 0, distanceRight.get(id) ?? Infinity)));
            const initial = zone * (1 + near * 1.6);
            chain.forEach((id, i) => x.set(id, fixed.get(id) ?? (initial + (i - (chain.length - 1) / 2) * 0.15)));
            return unit;
          });
          return {level, units};
        });
        // Sweep through the generations. Tight family units move as one.
        // A common child pulls each recorded parent toward the same column.
        for (let pass = 0; pass < 14; pass++) {
          const rowOrder = pass % 2 ? unitRows : [...unitRows].reverse();
          for (const {units} of rowOrder) {
            for (const unit of units) {
              const goals = new Map();
              for (const id of unit.ids) {
                let sum = 0, weight = 0;
                for (const edge of adjacent.get(id)) {
                  if (unit.ids.includes(edge.id)) continue;
                  const importance = edge.type === "parent-of" ? 4 : edge.type === "spouse-of" ? 3 : 0.65;
                  sum += x.get(edge.id) * importance;
                  weight += importance;
                }
                const nearby = nearbyNames.get(id);
                if (nearby) {
                  sum += 4 * nearby.reduce((s, other) => s + x.get(other), 0) / nearby.length;
                  weight += 4;
                }
                let target = weight ? sum / weight : x.get(id);
                if (lineageGoals.has(id)) target = lineageGoals.get(id) + target * 0.075;
                if (main && fixed.has(id)) target = fixed.get(id);
                goals.set(id, target);
              }
              if (unit.ids.length > 1 && goals.get(unit.ids[0]) > goals.get(unit.ids.at(-1)) + 0.15) unit.ids.reverse();
              let sum = 0, weight = 0;
              unit.ids.forEach((id, i) => {
                const w = main && fixed.has(id) ? 100000 : lineageGoals.has(id) ? 150 : 1;
                sum += (goals.get(id) - i + (unit.ids.length - 1) / 2) * w;
                weight += w;
              });
              unit.target = sum / weight;
              unit.weight = weight;
            }
            units.sort((a, b) => a.zone - b.zone ||
              a.zone * (Number(a.priority) - Number(b.priority)) * -1 ||
              a.target - b.target || a.order - b.order);
            placeRow(units, x);
          }
        }
        const index = components.length;
        const minGen = ordered[0][0];
        const minX = Math.min(...x.values()), maxX = Math.max(...x.values());
        const top = 0, bottom = (ordered.at(-1)[0] - minGen) * pitchY + cardHeight;
        const c = {index, ids:members, connectedToFamily:main, left:minX * pitchX, top, right:maxX * pitchX + cardWidth, bottom};
        for (const {level, units} of unitRows) {
          const rowIds = units.flatMap(unit => unit.ids);
          rows.push({component:index, generation:level, ids:rowIds});
          for (const id of rowIds) {
            positions.set(id, {x:x.get(id) * pitchX, y:(level - minGen) * pitchY, generation:level, component:index});
          }
        }
        components.push(c);
        if (!main) detached.push(c);
      }
    }

    function move(c, dx, dy) {
      for (const id of c.ids) {
        const p = positions.get(id);
        p.x += dx;
        p.y += dy;
      }
      c.left += dx; c.right += dx; c.top += dy; c.bottom += dy;
    }
    if (detached.length) {
      const span = detached.reduce((w, c) => w + c.right - c.left, 0) + (detached.length - 1) * 135;
      let start = (cardWidth - span) / 2;
      for (const c of detached) {
        const w = c.right - c.left;
        move(c, start - c.left, components[0].bottom + pitchY - cardHeight);
        start += w + 135;
      }
    }
    const shift = marginX - Math.min(0, ...components.map(c => c.left));
    for (const c of components) move(c, shift, marginY);
    for (const p of positions.values()) {p.x = Math.round(p.x); p.y = Math.round(p.y);}
    return {
      positions, rows, components,
      width:Math.ceil(Math.max(0, ...components.map(c => c.right)) + marginX),
      height:Math.ceil(Math.max(0, ...components.map(c => c.bottom)) + marginY)
    };
  }
  return {build};
})();
