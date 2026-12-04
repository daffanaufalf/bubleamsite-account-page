// Winter text effect — icy frost shimmer + gentle falling snow & ice crystals
(function () {
  const CRYSTALS = ["❄", "✻", "❅"];

  function spawnWinterSnow(layer, count) {
    if (!layer) return;
    layer.classList.add("sparkle-top");
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      const isCrystal = i % 4 === 0;
      el.className = isCrystal ? "winter-flake crystal" : "winter-flake dot";
      if (isCrystal) {
        el.textContent = CRYSTALS[i % CRYSTALS.length];
      }
      const dur = 2.4 + Math.random() * 2.2;
      const sway = (Math.random() < 0.5 ? 1 : -1) * (5 + Math.random() * 10);
      el.style.setProperty("--x", (2 + Math.random() * 94).toFixed(1) + "%");
      el.style.setProperty(
        "--sz",
        isCrystal ? (6 + Math.random() * 3.5).toFixed(1) + "px" : (1.6 + Math.random() * 1.6).toFixed(1) + "px"
      );
      el.style.setProperty("--d", dur.toFixed(2) + "s");
      el.style.setProperty("--delay", (-Math.random() * dur).toFixed(2) + "s");
      el.style.setProperty("--sway", sway.toFixed(1) + "px");
      el.style.setProperty("--o", (0.55 + Math.random() * 0.4).toFixed(2));
      layer.appendChild(el);
    }
  }

  window.ChatEffects.register("winter", {
    label: "Winter",
    containerClasses: ["fx-winter-bg"],
    nickClasses: ["fx-winter"],
    textClasses: ["fx-winter-text"],
    overridesColors: true,
    mount({ fxLayer, mode }) {
      spawnWinterSnow(fxLayer, mode === "preview" ? 28 : 22);
    }
  });
})();
