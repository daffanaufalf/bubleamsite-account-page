// Rainbow Sparkle (Sync) & Rainbow Sparkle (Rise) effects
(function () {
  function syncClock(container) {
    // Lock all synced rainbow elements to the same global 18s clock (6 hues x 3s)
    const syncDelay = (-((Date.now() % 18000) / 1000)).toFixed(2) + "s";
    container.style.setProperty("--rb-sync-delay", syncDelay);
  }

  window.ChatEffects.syncRainbowClock = syncClock;

  window.ChatEffects.register("rainbow-sparkle-sync", {
    label: "Rainbow Sparkle (Sync)",
    containerClasses: ["fx-rainbow-sync-bg"],
    nickClasses: ["fx-rainbow-sync"],
    textClasses: ["fx-rainbow-sync-text"],
    overridesColors: true,
    mount({ container, fxLayer, mode }) {
      syncClock(container);
      if (window.ChatEffects.spawnSparkles) {
        window.ChatEffects.spawnSparkles(fxLayer, mode === "preview" ? 40 : 32, "sync");
      }
    }
  });

  window.ChatEffects.register("rainbow-sparkle-rise", {
    label: "Rainbow Sparkle (Rise)",
    containerClasses: ["fx-rainbow-sync-bg"],
    nickClasses: ["fx-rainbow-sync"],
    textClasses: ["fx-rainbow-sync-text"],
    overridesColors: true,
    mount({ container, fxLayer, mode }) {
      syncClock(container);
      if (window.ChatEffects.spawnSparkles) {
        window.ChatEffects.spawnSparkles(fxLayer, mode === "preview" ? 40 : 32, "rise");
      }
    }
  });
})();
