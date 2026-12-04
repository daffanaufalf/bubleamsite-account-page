// Encrypt Decrypt (Rainbow Sync) — scrambles ONLY guild prefix & nickname on a 3s cycle
(function () {
  const CIPHER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*<>/?";
  const activeNicks = new Set();
  let tickTimer = null;

  function restoreNick(nickEl) {
    nickEl.querySelectorAll("b").forEach((b) => {
      const orig = b.dataset.char ?? b.textContent;
      b.textContent = orig === " " ? "\u00a0" : orig;
      b.classList.remove("is-cipher");
    });
  }

  function tick() {
    if (!activeNicks.size) {
      clearInterval(tickTimer);
      tickTimer = null;
      return;
    }
    const t = (Date.now() % 3000) / 3000;
    activeNicks.forEach((nickEl) => {
      if (!nickEl.isConnected) {
        activeNicks.delete(nickEl);
        return;
      }
      const nodes = nickEl.querySelectorAll("b");
      const len = nodes.length;
      nodes.forEach((b, i) => {
        const orig = b.dataset.char ?? b.textContent;
        if (orig === " " || orig === "\u00a0") {
          b.textContent = "\u00a0";
          b.classList.remove("is-cipher");
          return;
        }
        let scrambled = false;
        if (t >= 0.62 && t < 0.78) {
          const p = (t - 0.62) / 0.16;
          scrambled = i <= Math.floor(p * len);
        } else if (t >= 0.78) {
          const p = (t - 0.78) / 0.22;
          scrambled = i >= Math.floor(p * len);
        }
        if (scrambled) {
          b.textContent = CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
          b.classList.add("is-cipher");
        } else {
          b.textContent = orig;
          b.classList.remove("is-cipher");
        }
      });
    });
  }

  function startTicker() {
    if (window.ChatEffects.prefersReducedMotion || tickTimer) return;
    tickTimer = setInterval(tick, 55);
  }

  window.ChatEffects.register("rainbow-encrypt", {
    label: "Encrypt Decrypt (Rainbow Sync)",
    containerClasses: ["fx-rainbow-sync-bg"],
    nickClasses: ["fx-rainbow-sync", "fx-encrypt"],
    textClasses: ["fx-rainbow-sync-text"],
    overridesColors: true,
    mount({ container, nickEl }) {
      if (window.ChatEffects.syncRainbowClock) {
        window.ChatEffects.syncRainbowClock(container);
      }
      activeNicks.add(nickEl);
      startTicker();
    },
    cleanup({ nickEl }) {
      activeNicks.delete(nickEl);
      restoreNick(nickEl);
    }
  });
})();
