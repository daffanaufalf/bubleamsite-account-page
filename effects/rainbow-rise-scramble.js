// Rainbow Sparkle (Rise + Scramble) — synced rainbow + rising flickering sparkles + letter-shuffle scramble on prefix & nick
(function () {
  window.ChatEffects.register("rainbow-rise-scramble", {
    label: "Rainbow Sparkle (Rise + Scramble)",
    containerClasses: ["fx-rainbow-sync-bg"],
    nickClasses: ["fx-rainbow-sync", "fx-scramble"],
    textClasses: ["fx-rainbow-sync-text"],
    overridesColors: true,
    mount({ container, fxLayer, nickEl, mode }) {
      if (window.ChatEffects.syncRainbowClock) {
        window.ChatEffects.syncRainbowClock(container);
      }
      if (window.ChatEffects.spawnSparkles) {
        window.ChatEffects.spawnSparkles(fxLayer, mode === "preview" ? 40 : 32, "rise");
      }
      if (window.ChatEffects.mountScramble) {
        window.ChatEffects.mountScramble(nickEl);
      }
    },
    cleanup({ nickEl }) {
      if (window.ChatEffects.cleanupScramble) {
        window.ChatEffects.cleanupScramble(nickEl);
      }
    }
  });
})();
