// Emoji floating effects: Snow, Fire, Snow & Fire
(function () {
  function spawnParticles(layer, kind, count) {
    if (!layer) return;
    const emoji = kind === "snow" ? "❄️" : "🔥";
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = `chat-fx-particle ${kind}`;
      el.textContent = emoji;
      const dur = 2.4 + Math.random() * 1.8;
      const dir = Math.random() < 0.5 ? 1 : -1;
      const sway = 8 + Math.random() * 10;
      const tilt = 10 + Math.random() * 12;
      el.style.setProperty("--x", (4 + Math.random() * 88).toFixed(1) + "%");
      el.style.setProperty("--s", (10 + Math.random() * 5).toFixed(1) + "px");
      el.style.setProperty("--d", dur.toFixed(2) + "s");
      el.style.setProperty("--delay", (-Math.random() * dur).toFixed(2) + "s");
      el.style.setProperty("--sway1", (dir * sway).toFixed(1) + "px");
      el.style.setProperty("--sway2", (-dir * sway).toFixed(1) + "px");
      el.style.setProperty("--r1", (dir * tilt).toFixed(0) + "deg");
      el.style.setProperty("--r2", (-dir * tilt).toFixed(0) + "deg");
      el.style.setProperty("--o", (0.7 + Math.random() * 0.3).toFixed(2));
      layer.appendChild(el);
    }
  }

  window.ChatEffects.register("snow", {
    label: "Snow",
    mount({ fxLayer, mode }) {
      spawnParticles(fxLayer, "snow", mode === "preview" ? 14 : 10);
    }
  });

  window.ChatEffects.register("fire", {
    label: "Fire",
    mount({ fxLayer, mode }) {
      spawnParticles(fxLayer, "fire", mode === "preview" ? 14 : 10);
    }
  });

  window.ChatEffects.register("snow-fire", {
    label: "Snow & Fire",
    mount({ fxLayer, mode }) {
      const count = mode === "preview" ? 10 : 7;
      spawnParticles(fxLayer, "snow", count);
      spawnParticles(fxLayer, "fire", count);
    }
  });
})();
