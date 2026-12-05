// Poop text effect — brown shimmer + rising stink fumes, floating 💩 & 🤮 emojis, and buzzing flies
(function () {
  const FUMES = ["~", "∿", "〰"];
  const EMOJIS = ["💩", "🤮"];

  function spawnPoopParticles(layer, isPreview) {
    if (!layer) return;
    layer.classList.add("sparkle-top");

    const fumeCount = isPreview ? 12 : 9;
    const emojiCount = isPreview ? 8 : 6;
    const flyCount = isPreview ? 8 : 6;

    // Rising greenish stink fumes
    for (let i = 0; i < fumeCount; i++) {
      const el = document.createElement("span");
      el.className = "poop-fume";
      el.textContent = FUMES[i % FUMES.length];
      const dur = 2.0 + Math.random() * 1.6;
      const sway = (Math.random() < 0.5 ? 1 : -1) * (4 + Math.random() * 7);
      el.style.setProperty("--x", (3 + Math.random() * 92).toFixed(1) + "%");
      el.style.setProperty("--sz", (8 + Math.random() * 4).toFixed(1) + "px");
      el.style.setProperty("--d", dur.toFixed(2) + "s");
      el.style.setProperty("--delay", (-Math.random() * dur).toFixed(2) + "s");
      el.style.setProperty("--sway", sway.toFixed(1) + "px");
      el.style.setProperty("--o", (0.45 + Math.random() * 0.35).toFixed(2));
      layer.appendChild(el);
    }

    // Floating 💩 & 🤮 emojis
    for (let i = 0; i < emojiCount; i++) {
      const el = document.createElement("span");
      el.className = "poop-emoji";
      el.textContent = EMOJIS[i % EMOJIS.length];
      const dur = 2.6 + Math.random() * 1.8;
      const dir = Math.random() < 0.5 ? 1 : -1;
      el.style.setProperty("--x", (4 + Math.random() * 90).toFixed(1) + "%");
      el.style.setProperty("--sz", (13 + Math.random() * 5).toFixed(1) + "px");
      el.style.setProperty("--d", dur.toFixed(2) + "s");
      el.style.setProperty("--delay", (-Math.random() * dur).toFixed(2) + "s");
      el.style.setProperty("--sway", (dir * (5 + Math.random() * 8)).toFixed(1) + "px");
      el.style.setProperty("--rot", (dir * (8 + Math.random() * 12)).toFixed(0) + "deg");
      el.style.setProperty("--o", (0.65 + Math.random() * 0.3).toFixed(2));
      layer.appendChild(el);
    }

    // Tiny buzzing flies (🪰)
    for (let i = 0; i < flyCount; i++) {
      const el = document.createElement("span");
      el.className = "poop-fly";
      el.textContent = "🪰";
      const dur = 1.6 + Math.random() * 1.4;
      const dx1 = (Math.random() < 0.5 ? 1 : -1) * (8 + Math.random() * 14);
      const dy1 = (Math.random() < 0.5 ? 1 : -1) * (4 + Math.random() * 8);
      const dx2 = (Math.random() < 0.5 ? 1 : -1) * (8 + Math.random() * 14);
      const dy2 = (Math.random() < 0.5 ? 1 : -1) * (4 + Math.random() * 8);
      el.style.setProperty("--x", (6 + Math.random() * 86).toFixed(1) + "%");
      el.style.setProperty("--y", (15 + Math.random() * 65).toFixed(1) + "%");
      el.style.setProperty("--sz", (9 + Math.random() * 3).toFixed(1) + "px");
      el.style.setProperty("--d", dur.toFixed(2) + "s");
      el.style.setProperty("--delay", (-Math.random() * dur).toFixed(2) + "s");
      el.style.setProperty("--dx1", dx1.toFixed(1) + "px");
      el.style.setProperty("--dy1", dy1.toFixed(1) + "px");
      el.style.setProperty("--dx2", dx2.toFixed(1) + "px");
      el.style.setProperty("--dy2", dy2.toFixed(1) + "px");
      el.style.setProperty("--o", (0.7 + Math.random() * 0.25).toFixed(2));
      layer.appendChild(el);
    }
  }

  window.ChatEffects.register("poop", {
    label: "Poop",
    containerClasses: ["fx-poop-bg"],
    nickClasses: ["fx-poop"],
    textClasses: ["fx-poop-text"],
    overridesColors: true,
    mount({ fxLayer, mode }) {
      spawnPoopParticles(fxLayer, mode === "preview");
    }
  });
})();
