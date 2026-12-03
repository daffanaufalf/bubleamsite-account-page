// Background Chat editor
const $ = (id) => document.getElementById(id);
const chat = $("chat");
const gifLayer = $("gifLayer");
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

// Name and text are a fixed example ("[Guild] Name" format) — only colors + GIFs are editable.
const defaults = {
  nameColor: "#ff1aa8",
  textColor: "#ffffff",
  nameGlow: false,
  nameEffect: "voltage", // "", "snow", "fire", "snow-fire", "voltage", "sliced", "glitch"
  textGlow: false,
  badge: "", // "" = none, otherwise an image path from assets/
  gifs: [] // { src, x, y, w } — all in % of the chat box (x/y = top-left, w = width)
};

let saved = load();
let draft = null;
let editing = false;

// Glow = soft text-shadow in the element's own color
const glow = (color, on) => (on ? `0 0 4px ${color}, 0 0 8px ${color}, 0 0 14px ${color}` : "none");

// Keep a GIF fully inside the chat box (size + position)
function fitGif(g, el) {
  const box = chat.getBoundingClientRect();
  if (!box.width || !el.offsetWidth) return;
  const ratio = (el.offsetHeight / el.offsetWidth) * (box.width / box.height); // height% per width%
  g.w = clamp(g.w, 5, 1000);
  const h = g.w * ratio;
  // Smaller than the box: stay fully inside. Larger: keep the box fully covered (no empty edges).
  g.x = clamp(g.x, Math.min(0, 100 - g.w), Math.max(0, 100 - g.w));
  g.y = clamp(g.y, Math.min(0, 100 - h), Math.max(0, 100 - h));
  el.style.width = g.w + "%";
  el.style.left = g.x + "%";
  el.style.top = g.y + "%";
}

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

function renderChatFx(type) {
  if (type === activeChatFx) return;
  activeChatFx = type;
  chatFxLayer.replaceChildren();
  if (type === "snow") spawnChatParticles("snow", 14);
  else if (type === "fire") spawnChatParticles("fire", 14);
  else if (type === "snow-fire") {
    spawnChatParticles("snow", 10);
    spawnChatParticles("fire", 10);
  }
}

function render(state) {
  const fx = state.nameEffect || "";
  const hasVolt = fx === "voltage";
  const hasSliced = fx === "sliced";
  const hasGlitch = fx === "glitch";
  const useDropShadow = hasVolt || hasSliced || hasGlitch;
  chatName.classList.toggle("fx-voltage", hasVolt);
  chatName.classList.toggle("fx-sliced", hasSliced);
  chatName.classList.toggle("fx-glitch", hasGlitch);
  renderChatFx(fx === "snow" || fx === "fire" || fx === "snow-fire" ? fx : "");
  chatName.style.setProperty("--ink", state.nameColor);
  chatName.style.color = state.nameColor;
  chatName.style.textShadow = useDropShadow ? "none" : glow(state.nameColor, state.nameGlow);
  chatName.style.filter = (useDropShadow && state.nameGlow)
    ? `drop-shadow(0 0 3px ${state.nameColor}) drop-shadow(0 0 7px ${state.nameColor})`
    : "none";
  chatText.style.color = state.textColor;
  chatText.style.textShadow = glow(state.textColor, state.textGlow);

  document.querySelectorAll("#nameEffects .badge-opt").forEach((b) =>
    b.classList.toggle("selected", b.dataset.effect === fx));

  const badge = $("chatBadge");
  badge.hidden = !state.badge;
  if (state.badge) badge.src = state.badge;
  document.querySelectorAll(".badges:not(#nameEffects) .badge-opt").forEach((b) =>
    b.classList.toggle("selected", b.dataset.badge === (state.badge || "")));

  gifLayer.replaceChildren();
  state.gifs.forEach((g, i) => {
    const el = document.createElement("div");
    el.className = "gif";
    el.dataset.index = i;
    el.style.left = g.x + "%";
    el.style.top = g.y + "%";
    el.style.width = g.w + "%";
    el.innerHTML = `<img alt="" draggable="false"><span class="handle"></span>`;
    const img = el.querySelector("img");
    img.addEventListener("load", () => fitGif(g, el));
    img.src = g.src;
    gifLayer.appendChild(el);
  });
  chat.classList.toggle("is-editing", editing);
  $("btnRemoveGif").hidden = !state.gifs.length; // only show when a GIF exists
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
  }
  render(on ? draft : saved);
}

$("nameEffects").addEventListener("click", (e) => {
  const opt = e.target.closest(".badge-opt");
  if (!opt || !draft) return;
  draft.nameEffect = opt.dataset.effect;
  render(draft);
});
$("inNameGlow").addEventListener("change", (e) => { draft.nameGlow = e.target.checked; render(draft); });
document.querySelector(".badges:not(#nameEffects)").addEventListener("click", (e) => {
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

$("btnRemoveGif").addEventListener("click", () => {
  if (!draft) return;
  draft.gifs = [];
  render(draft);
});

// GIF upload — max 800KB, inserted at its original (natural) pixel size
const MAX_GIF_BYTES = 800 * 1024;
$("inGif").addEventListener("change", (e) => {
  [...e.target.files].forEach((file) => {
    if (file.size > MAX_GIF_BYTES) {
      alert(`"${file.name}" is ${(file.size / 1024).toFixed(0)}KB. Maximum GIF size is 800KB.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const probe = new Image();
      probe.onload = () => {
        const box = chat.getBoundingClientRect();
        const w = (probe.naturalWidth / box.width) * 100; // 1:1 pixels, no scaling
        draft.gifs.push({ src: reader.result, x: 0, y: 0, w });
        render(draft);
      };
      probe.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
  e.target.value = "";
});

// Move / resize (pointer events: mouse + touch). GIFs may overflow — the chat box clips them.
let op = null;
chat.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".gif");
  if (!el || !editing) return;
  e.preventDefault();
  const g = draft.gifs[el.dataset.index];
  op = {
    el, g,
    mode: e.target.classList.contains("handle") ? "resize" : "move",
    startX: e.clientX, startY: e.clientY,
    orig: { ...g }
  };
  el.setPointerCapture(e.pointerId);
  el.classList.add("active");
});
chat.addEventListener("pointermove", (e) => {
  if (!op) return;
  const box = chat.getBoundingClientRect();
  const dx = ((e.clientX - op.startX) / box.width) * 100;
  const dy = ((e.clientY - op.startY) / box.height) * 100;
  const { g, el, orig } = op;
  if (op.mode === "move") {
    g.x = orig.x + dx;
    g.y = orig.y + dy;
  } else {
    g.w = orig.w + dx;
  }
  fitGif(g, el); // clamp inside the chat box
});
const endOp = () => { if (op) op.el.classList.remove("active"); op = null; };
chat.addEventListener("pointerup", endOp);
chat.addEventListener("pointercancel", endOp);

chat.addEventListener("dblclick", (e) => {
  const el = e.target.closest(".gif");
  if (!el || !editing) return;
  draft.gifs.splice(el.dataset.index, 1);
  render(draft);
});

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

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
  catch { alert("GIFs are too large to save locally. Changes apply for this session only."); }
}

render(saved);
