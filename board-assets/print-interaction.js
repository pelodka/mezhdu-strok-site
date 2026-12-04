/* One activation cancels the previous impression and starts the current one from its first frame. */
(() => {
  "use strict";

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let serial = 0;

  function bind(button, {statusHost, result, prepare, play, finish}) {
    const status = document.createElement("span");
    status.className = "print-result";
    status.id = "print-result-" + ++serial;
    status.setAttribute("role", "status");
    status.setAttribute("aria-atomic", "true");
    status.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none";
    statusHost.append(status);
    button.setAttribute("aria-describedby", [button.getAttribute("aria-describedby"), status.id].filter(Boolean).join(" "));
    button.dataset.printState = "idle";
    let stop;

    function activate() {
      stop?.();
      if (status.textContent) status.textContent = "";
      prepare?.();
      button.dataset.printState = "playing";
      let active = true;
      let cancelMotion;
      const onPreference = () => { if (reducedMotion.matches) complete(); };

      function cancel() {
        active = false;
        reducedMotion.removeEventListener("change", onPreference);
        cancelMotion?.();
      }
      function complete() {
        if (!active) return;
        cancel();
        stop = null;
        finish();
        button.dataset.printState = "complete";
        if (button.isConnected && button.getClientRects().length && getComputedStyle(button).visibility !== "hidden") {
          status.textContent = result;
        }
      }

      stop = cancel;
      if (reducedMotion.matches) {
        complete();
      } else {
        reducedMotion.addEventListener("change", onPreference);
        cancelMotion = play(complete);
        if (!active) cancelMotion?.();
      }
    }

    button.addEventListener("click", activate);
    // The forge miniature is a group inside the tree's SVG. HTML buttons already synthesize a click.
    if (button instanceof SVGElement) {
      button.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (event.key === "Enter" && !event.repeat) activate();
      });
      button.addEventListener("keyup", event => {
        if (event.key === " ") { event.preventDefault(); activate(); }
      });
    }
  }

  window.FamilyPrintInteraction = {bind};
})();
