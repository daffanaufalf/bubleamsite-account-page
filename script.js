// Chat Effect editor
const $ = (id) => document.getElementById(id);
const chat = $("chat");
const chatFxLayer = $("chatFxLayer");
const editor = $("editor");
const btnPrimary = $("btnPrimary");
const btnCancel = $("btnCancel");
const chatName = $("chatName");
const chatText = $("chatText");

const STORAGE_KEY = "bubbleam.chatBg.v2";
const ACCOUNT_KEY = "bubbleam.account.demo";

// Sync nickname + guild tag from Account page (supports Japanese, emojis, symbols via grapheme splitting)
function syncNickFromAccount() {
  try {
    const acc = JSON.parse(localStorage.getItem(ACCOUNT_KEY));
    if (!acc || !acc.username) return;
    const tag = acc.guild && acc.guild.tag ? `${acc.guild.tag} ` : "";
    const full = tag + acc.username;
    chatName.setAttribute("data-text", full);
    chatName.setAttribute("aria-label", full);
    const seg = typeof Intl !== "undefined" && Intl.Segmenter
      ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(full), (s) => s.segment)
      : Array.from(full);
    chatName.replaceChildren(...seg.map((ch, i) => {
      const b = document.createElement("b");
      b.setAttribute("aria-hidden", "true");
      b.style.setProperty("--i", i);
      b.textContent = ch === " " ? "\u00a0" : ch;
      return b;
    }));
  } catch {}
}
syncNickFromAccount();

// Name and text are a fixed example ("[Guild] Name" format) — colors, effects, and badge are editable.
const defaults = {
  nameColor: "#ff1aa8",
  textColor: "#ffffff",
  nameGlow: false,
  nameEffect: "voltage", // "", "snow", "fire", "snow-fire", "voltage", "sliced", "glitch"
  textGlow: false,
  badge: "" // "" = none, otherwise an image path from assets/
};

let saved = load();
let draft = null;
let editing = false;

// Glow = soft text-shadow in the element's own color
const glow = (color, on) => (on ? `0 0 4px ${color}, 0 0 8px ${color}, 0 0 14px ${color}` : "none");

// Chat-wide emoji effects (Snow ❄️, Fire 🔥, Snow & Fire) — TikTok Live floating particle style
let activeChatFx = "";
function spawnChatParticles(kind, count) {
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
    chatFxLayer.appendChild(el);
  }
}

function spawnChatSparkles(count, isSync = false) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    const isStar = i % 3 === 0;
    el.className = "chat-fx-sparkle" + (isStar ? " star" : "") + (isSync ? " sync-twinkle" : "");
    if (isStar) el.textContent = "✦";
    const dur = isSync ? 3 : (1.1 + Math.random() * 1.4);
    el.style.setProperty("--x", (2 + Math.random() * 94).toFixed(1) + "%");
    el.style.setProperty("--y", (12 + Math.random() * 72).toFixed(1) + "%");
    el.style.setProperty("--sz", isStar ? (4 + Math.random() * 2.5).toFixed(1) + "px" : (1.2 + Math.random() * 1.0).toFixed(1) + "px");
    el.style.setProperty("--d", dur.toFixed(2) + "s");
    el.style.setProperty("--delay", (-Math.random() * dur).toFixed(2) + "s");
    chatFxLayer.appendChild(el);
  }
}

function renderChatFx(type) {
  if (type === activeChatFx) return;
  activeChatFx = type;
  chatFxLayer.replaceChildren();
  chatFxLayer.classList.toggle("sparkle-top", type === "rainbow-sparkle" || type === "rainbow-sparkle-sync");
  if (type === "snow") spawnChatParticles("snow", 14);
  else if (type === "fire") spawnChatParticles("fire", 14);
  else if (type === "snow-fire") {
    spawnChatParticles("snow", 10);
    spawnChatParticles("fire", 10);
  } else if (type === "rainbow-sparkle") {
    spawnChatSparkles(36, false);
  } else if (type === "rainbow-sparkle-sync") {
    spawnChatSparkles(40, true);
  }
}

function render(state) {
  const fx = state.nameEffect || "";
  const hasVolt = fx === "voltage";
  const hasSliced = fx === "sliced";
  const hasGlitch = fx === "glitch";
  const hasRainbow = fx === "rainbow-sparkle";
  const hasRainbowSync = fx === "rainbow-sparkle-sync";
  const isAnyRainbow = hasRainbow || hasRainbowSync;
  const useDropShadow = hasVolt || hasSliced || hasGlitch;
  chat.classList.toggle("fx-rainbow-sync-bg", hasRainbowSync);
  chatName.classList.toggle("fx-voltage", hasVolt);
  chatName.classList.toggle("fx-sliced", hasSliced);
  chatName.classList.toggle("fx-glitch", hasGlitch);
  chatName.classList.toggle("fx-rainbow", hasRainbow);
  chatName.classList.toggle("fx-rainbow-sync", hasRainbowSync);
  chatText.classList.toggle("fx-rainbow-text", hasRainbow);
  chatText.classList.toggle("fx-rainbow-sync-text", hasRainbowSync);
  renderChatFx(
    fx === "snow" || fx === "fire" || fx === "snow-fire" || hasRainbow || hasRainbowSync ? fx : ""
  );
  chatName.style.setProperty("--ink", state.nameColor);
  chatName.style.color = isAnyRainbow ? "" : state.nameColor;
  chatName.style.textShadow = (useDropShadow || isAnyRainbow) ? "" : glow(state.nameColor, state.nameGlow);
  chatName.style.filter = (useDropShadow && state.nameGlow)
    ? `drop-shadow(0 0 3px ${state.nameColor}) drop-shadow(0 0 7px ${state.nameColor})`
    : (isAnyRainbow && state.nameGlow ? "brightness(1.15) drop-shadow(0 0 5px currentColor)" : "none");
  chatText.style.color = isAnyRainbow ? "" : state.textColor;
  chatText.style.textShadow = isAnyRainbow ? "" : glow(state.textColor, state.textGlow);
  chatText.style.filter = (isAnyRainbow && state.textGlow) ? "brightness(1.15) drop-shadow(0 0 5px currentColor)" : "none";

  $("inNameEffect").value = fx;

  const badge = $("chatBadge");
  badge.hidden = !state.badge;
  if (state.badge) badge.src = state.badge;
  document.querySelectorAll(".badges .badge-opt").forEach((b) =>
    b.classList.toggle("selected", b.dataset.badge === (state.badge || "")));
}

function setEditing(on) {
  editing = on;
  editor.hidden = !on;
  btnPrimary.textContent = on ? "Save" : "Edit";
  draft = on ? structuredClone(saved) : null;
  if (on) {
    setColor("inNameColor", draft.nameColor);
    setColor("inTextColor", draft.textColor);
    $("inNameGlow").checked = draft.nameGlow;
    $("inTextGlow").checked = draft.textGlow;
    $("inNameEffect").value = draft.nameEffect || "";
  }
  render(on ? draft : saved);
}

$("inNameEffect").addEventListener("change", (e) => {
  if (!draft) return;
  draft.nameEffect = e.target.value;
  render(draft);
});
$("inNameGlow").addEventListener("change", (e) => { draft.nameGlow = e.target.checked; render(draft); });
document.querySelector(".badges").addEventListener("click", (e) => {
  const opt = e.target.closest(".badge-opt");
  if (!opt || !draft) return;
  draft.badge = opt.dataset.badge;
  render(draft);
});
$("inTextGlow").addEventListener("change", (e) => { draft.textGlow = e.target.checked; render(draft); });

// Colors (live) — picker and hex field stay in sync
const colorKey = { inNameColor: "nameColor", inTextColor: "textColor" };
const hexFor = (id) => editor.querySelector(`.hex[data-for="${id}"]`);

function setColor(id, value, skip) {
  if (skip !== "picker") $(id).value = value;
  if (skip !== "hex") hexFor(id).value = value.toUpperCase();
  if (draft) { draft[colorKey[id]] = value; render(draft); }
}

// Accepts "#RGB", "#RRGGBB", with or without "#"
function parseHex(v) {
  v = v.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(v)) v = [...v].map((c) => c + c).join("");
  return /^[0-9a-f]{6}$/i.test(v) ? "#" + v.toLowerCase() : null;
}

Object.keys(colorKey).forEach((id) => {
  const hex = hexFor(id);
  $(id).addEventListener("input", (e) => setColor(id, e.target.value, "picker"));
  hex.addEventListener("input", () => {
    const v = parseHex(hex.value);
    hex.classList.toggle("invalid", !v);
    if (v) setColor(id, v, "hex");
  });
  hex.addEventListener("blur", () => {          // restore valid value on leave
    hex.classList.remove("invalid");
    hex.value = $(id).value.toUpperCase();
  });
  hex.addEventListener("keydown", (e) => { if (e.key === "Enter") hex.blur(); });
});
editor.addEventListener("submit", (e) => e.preventDefault());

// Buttons
btnPrimary.addEventListener("click", () => {
  if (!editing) return setEditing(true);
  saved = draft;
  persist(saved);
  setEditing(false);
});
btnCancel.addEventListener("click", () => {
  if (editing) setEditing(false);
  else window.location.href = "./account.html";
});

// Storage
function load() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }; }
  catch { return structuredClone(defaults); }
}
function persist(s) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }
  catch { alert("Unable to save settings locally. Changes apply for this session only."); }
}

render(saved);

// Keep nickname synced if changed from Account page in another tab
window.addEventListener("storage", (e) => {
  if (e.key === ACCOUNT_KEY) syncNickFromAccount();
});
