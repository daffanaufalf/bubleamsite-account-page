// Scramble text effect — shuffles the letters of the guild prefix & nickname itself
(function () {
  const CYCLE_MS = 3200;
  const activeNicks = new Map(); // nickEl -> { cycleIndex, revealOrder }
  let tickTimer = null;

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function restoreNick(nickEl) {
    nickEl.querySelectorAll("b").forEach((b) => {
      const orig = b.dataset.char ?? b.textContent;
      b.textContent = orig === " " ? "\u00a0" : orig;
      b.classList.remove("is-scrambled");
    });
  }

  function tick() {
    if (!activeNicks.size) {
      clearInterval(tickTimer);
      tickTimer = null;
      return;
    }

    const now = Date.now();
    const cycleIndex = Math.floor(now / CYCLE_MS);
    const t = (now % CYCLE_MS) / CYCLE_MS;

    activeNicks.forEach((meta, nickEl) => {
      if (!nickEl.isConnected) {
        activeNicks.delete(nickEl);
        return;
      }
      const nodes = Array.from(nickEl.querySelectorAll("b"));
      const len = nodes.length;
      if (!len) return;

      // Collect non-space characters from the provided guild prefix & nickname
      const nonSpaceIndices = [];
      const pool = [];
      nodes.forEach((b, i) => {
        const orig = b.dataset.char ?? b.textContent;
        if (orig !== " " && orig !== "\u00a0") {
          nonSpaceIndices.push(i);
          pool.push(orig);
        }
      });

      if (pool.length < 2) {
        restoreNick(nickEl);
        return;
      }

      // Reshuffle lock-in order once per cycle
      if (meta.cycleIndex !== cycleIndex || meta.revealOrder.length !== nonSpaceIndices.length) {
        meta.cycleIndex = cycleIndex;
        meta.revealOrder = shuffleArray(Array.from({ length: nonSpaceIndices.length }, (_, i) => i));
      }

      // 0.00 - 0.56: hold original text readable
      if (t < 0.56) {
        restoreNick(nickEl);
        return;
      }

      // Determine which non-space slots are currently scrambled vs locked in
      const n = nonSpaceIndices.length;
      const scrambledSlots = [];
      const lockedSet = new Set();

      for (let k = 0; k < n; k++) {
        const rank = meta.revealOrder[k];
        let isScrambled = false;
        if (t < 0.74) {
          const p = (t - 0.56) / 0.18;
          isScrambled = rank <= Math.floor(p * n);
        } else {
          const p = (t - 0.74) / 0.26;
          isScrambled = rank >= Math.floor(p * n);
        }
        if (isScrambled) scrambledSlots.push(k);
        else lockedSet.add(k);
      }

      // Shuffle only the letters belonging to the currently scrambled slots
      const scrambledLetters = shuffleArray(scrambledSlots.map((k) => pool[k]));

      // Apply locked letters back to their original positions
      lockedSet.forEach((k) => {
        const b = nodes[nonSpaceIndices[k]];
        b.textContent = pool[k];
        b.classList.remove("is-scrambled");
      });

      // Apply shuffled letters from the nickname itself to scrambled positions
      scrambledSlots.forEach((k, idx) => {
        const b = nodes[nonSpaceIndices[k]];
        b.textContent = scrambledLetters[idx];
        b.classList.add("is-scrambled");
      });
    });
  }

  function startTicker() {
    if (window.ChatEffects.prefersReducedMotion || tickTimer) return;
    tickTimer = setInterval(tick, 70);
  }

  function mountScramble(nickEl) {
    activeNicks.set(nickEl, { cycleIndex: -1, revealOrder: [] });
    startTicker();
  }

  function cleanupScramble(nickEl) {
    activeNicks.delete(nickEl);
    restoreNick(nickEl);
  }

  window.ChatEffects.mountScramble = mountScramble;
  window.ChatEffects.cleanupScramble = cleanupScramble;

  window.ChatEffects.register("scramble", {
    label: "Scramble",
    nickClasses: ["fx-scramble"],
    mount({ nickEl }) {
      mountScramble(nickEl);
    },
    cleanup({ nickEl }) {
      cleanupScramble(nickEl);
    }
  });
})();
