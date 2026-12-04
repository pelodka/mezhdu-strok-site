/* One route folio underneath the tree; only an actual source gets its own action. */
(() => {
  "use strict";
  const bar = document.getElementById("trail-bar");
  const context = document.getElementById("trail-context");
  function shortName(name) {
    const parts = (name || "").replace(/\s*\([^)]*\)\s*$/u, "").trim().split(/\s+/);
    return parts.length === 3 && /(?:ич|на)$/u.test(parts[1]) ? parts[0] + " " + parts[2] : parts.join(" ");
  }

  window.addEventListener("atlas-scene", ({detail}) => {
    if (!detail) return;
    const {person, previousName, relation, destinationName, step, total} = detail;
    context.textContent = previousName
      ? [shortName(previousName), relation].filter(Boolean).join(" → ")
      : step + 1 < total ? "Цель · " + shortName(destinationName) : "";
    bar.style.setProperty("--trail-progress", (step + 1) / total * 100 + "%");
  });
})();
