// Modular Chat Effects Registry (shared by index.html & chat-playground.html)
(function (global) {
  const segmenter = typeof Intl !== "undefined" && Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ChatEffects = {
    effects: {},
    order: [],
    prefersReducedMotion,

    register(id, def) {
      this.effects[id] = { id, ...def };
      if (!this.order.includes(id)) this.order.push(id);
    },

    get(id) {
      return this.effects[id] || null;
    },

    getLabel(id) {
      if (!id) return "None";
      return (this.effects[id] && this.effects[id].label) || id;
    },

    splitGraphemes(str) {
      return segmenter
        ? Array.from(segmenter.segment(str), (s) => s.segment)
        : Array.from(str);
    },

    renderNickChars(nickEl, fullText) {
      nickEl.setAttribute("data-text", fullText);
      nickEl.setAttribute("aria-label", fullText);
      const chars = this.splitGraphemes(fullText);
      nickEl.replaceChildren(
        ...chars.map((ch, i) => {
          const b = document.createElement("b");
          b.setAttribute("aria-hidden", "true");
          b.style.setProperty("--i", i);
          b.dataset.char = ch;
          b.textContent = ch === " " ? "\u00a0" : ch;
          return b;
        })
      );
    },

    glow(color, on, fallback = "none") {
      return on ? `0 0 4px ${color}, 0 0 8px ${color}, 0 0 14px ${color}` : fallback;
    },

    apply(effectId, ctx) {
      const id = effectId || "";
      const { container, fxLayer, nickEl, textEl, state, fallbackShadow = "none" } = ctx;
      const prevId = container._activeEffectId;
      const changed = prevId !== id;

      // Clean up previous effect when switching
      if (changed && prevId) {
        const prev = this.get(prevId);
        if (prev && prev.cleanup) prev.cleanup(ctx);
        if (prev && prev.containerClasses) container.classList.remove(...prev.containerClasses);
        if (prev && prev.nickClasses) nickEl.classList.remove(...prev.nickClasses);
        if (prev && prev.textClasses) textEl.classList.remove(...prev.textClasses);
        container.style.removeProperty("--rb-delay");
        container.style.removeProperty("--rb-sync-delay");
        if (fxLayer) {
          fxLayer.replaceChildren();
          fxLayer.classList.remove("sparkle-top");
        }
      }

      const def = this.get(id);
      const useDropShadow = !!(def && def.useDropShadow);
      const overridesColors = !!(def && def.overridesColors);

      // Apply classes
      if (changed && def) {
        if (def.containerClasses) container.classList.add(...def.containerClasses);
        if (def.nickClasses) nickEl.classList.add(...def.nickClasses);
        if (def.textClasses) textEl.classList.add(...def.textClasses);
      }

      // Colors, shadows, and glow filters
      nickEl.style.setProperty("--ink", state.nameColor);
      if (overridesColors) {
        nickEl.style.color = "";
        nickEl.style.textShadow = "";
        nickEl.style.filter = state.nameGlow
          ? "brightness(1.15) drop-shadow(0 0 5px currentColor)"
          : "none";
        textEl.style.color = "";
        textEl.style.textShadow = "";
        textEl.style.filter = state.textGlow
          ? "brightness(1.15) drop-shadow(0 0 5px currentColor)"
          : "none";
      } else {
        nickEl.style.color = state.nameColor;
        nickEl.style.textShadow = useDropShadow
          ? "none"
          : this.glow(state.nameColor, state.nameGlow, fallbackShadow);
        nickEl.style.filter = useDropShadow && state.nameGlow
          ? `drop-shadow(0 0 3px ${state.nameColor}) drop-shadow(0 0 7px ${state.nameColor})`
          : "none";
        textEl.style.color = state.textColor;
        textEl.style.textShadow = this.glow(state.textColor, state.textGlow, fallbackShadow);
        textEl.style.filter = "none";
      }

      // Mount newly activated effect (spawns particles, starts timers, etc.)
      if (changed) {
        container._activeEffectId = id;
        if (def && def.mount) def.mount(ctx);
      }
    }
  };

  global.ChatEffects = ChatEffects;
})(window);
