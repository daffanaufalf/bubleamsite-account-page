// Rainbow Sparkle text effect + shared sparkle spawner helper
(function () {
  let rainbowLineIndex = 0;

  function spawnSparkles(layer, count, mode = "default") {
    if (!layer) return;
    layer.classList.add("sparkle-top");
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      const isStar = i % 3 === 0;
      const modeClass = mode === "sync" ? " sync-twinkle" : (mode === "rise" ? " rise-flicker" : "");
      el.className = "chat-fx-sparkle" + (isStar ? " star" : "") + modeClass;
      if (isStar) el.textContent = "✦";
      const dur = mode === "sync" ? 3 : (mode === "rise" ? (2.2 + Math.random() * 1.4) : (1.1 + Math.random() * 1.4));
      el.style.setProperty("--x", (2 + Math.random() * 94).toFixed(1) + "%");
      if (mode === "rise") {
        el.style.setProperty("--drift", ((Math.random() - 0.5) * 14).toFixed(1) + "px");
      } else {
        el.style.setProperty("--y", (10 + Math.random() * 74).toFixed(1) + "%");
      }
      el.style.setProperty("--sz", isStar ? (4 + Math.random() * 2.5).toFixed(1) + "px" : (1.2 + Math.random() * 1.0).toFixed(1) + "px");
      el.style.setProperty("--d", dur.toFixed(2) + "s");
      el.style.setProperty("--delay", (-Math.random() * dur).toFixed(2) + "s");
      layer.appendChild(el);
    }
  }

  // Expose helper for rainbow-sync.js variants
  window.ChatEffects.spawnSparkles = spawnSparkles;

  window.ChatEffects.register("rainbow-sparkle", {
    label: "Rainbow Sparkle",
    nickClasses: ["fx-rainbow"],
    textClasses: ["fx-rainbow-text"],
    overridesColors: true,
    mount({ container, fxLayer, mode }) {
      if (mode === "line") {
        container.style.setProperty("--rb-delay", (rainbowLineIndex++ * -0.75).toFixed(2) + "s");
      }
      spawnSparkles(fxLayer, mode === "preview" ? 36 : 28, "default");
    }
  });
})();
