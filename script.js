// Background Chat editor
const $ = (id) => document.getElementById(id);
const chat = $("chat");
const gifLayer = $("gifLayer");
const editor = $("editor");
const btnPrimary = $("btnPrimary");
const btnCancel = $("btnCancel");
const chatName = $("chatName");
const chatText = $("chatText");

const STORAGE_KEY = "bubbleam.chatBg.v2";

// Name and text are a fixed example ("[Guild] Name" format) — only colors + GIFs are editable.
const defaults = {
  nameColor: "#ff1aa8",
  textColor: "#ffffff",
  nameGlow: false,
  nameEffect: "voltage", // "", "snow", "fire", "voltage", "sliced", "glitch"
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

// Snow: generate crisp 2x HiDPI seamless tileable fine snow particle layers masked inside the nickname text
function makeSnowTile(size, count, minR, maxR) {
  const scale = 2;
  const c = document.createElement("canvas");
  c.width = c.height = size * scale;
  const ctx = c.getContext("2d");
  ctx.scale(scale, scale);
  for (let i = 0; i < count; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = minR + Math.random() * (maxR - minR);
    const a = 0.7 + Math.random() * 0.3;
    // Wrap around tile edges so tiling is seamless
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
        ctx.fill();
      }
    }
  }
  return `url("${c.toDataURL()}")`;
}

chatName.style.setProperty("--snow-bg", [
  makeSnowTile(24, 18, 0.35, 0.75),
  makeSnowTile(32, 22, 0.3, 0.65),
  makeSnowTile(20, 14, 0.25, 0.5)
].join(", "));

// Fire: generate crisp 2x HiDPI seamless rising flame wisps & glowing embers
function makeFireTile(size, count, minR, maxR) {
  const scale = 2;
  const c = document.createElement("canvas");
  c.width = c.height = size * scale;
  const ctx = c.getContext("2d");
  ctx.scale(scale, scale);
  const colors = [
    [255, 250, 190],
    [255, 210, 60],
    [255, 115, 0],
    [255, 50, 0]
  ];
  for (let i = 0; i < count; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = minR + Math.random() * (maxR - minR);
    const [cr, cg, cb] = colors[Math.floor(Math.random() * colors.length)];
    const a = 0.55 + Math.random() * 0.45;
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const g = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r * 2.2);
        g.addColorStop(0, `rgba(${cr},${cg},${cb},${a.toFixed(2)})`);
        g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x + ox, y + oy, r * 1.3, r * 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return `url("${c.toDataURL()}")`;
}

chatName.style.setProperty("--fire-bg", [
  makeFireTile(24, 16, 0.55, 1.3),
  makeFireTile(32, 18, 0.5, 1.1)
].join(", "));

function render(state) {
  const fx = state.nameEffect || "";
  const hasSnow = fx === "snow";
  const hasFire = fx === "fire";
  const hasVolt = fx === "voltage";
  const hasSliced = fx === "sliced";
  const hasGlitch = fx === "glitch";
  const useDropShadow = hasSnow || hasFire || hasVolt || hasSliced || hasGlitch;
  chatName.classList.toggle("snow", hasSnow);
  chatName.classList.toggle("fire", hasFire);
  chatName.classList.toggle("fx-voltage", hasVolt);
  chatName.classList.toggle("fx-sliced", hasSliced);
  chatName.classList.toggle("fx-glitch", hasGlitch);
  chatName.style.setProperty("--nick-color", state.nameColor);
  chatName.style.setProperty("--ink", state.nameColor);
  chatName.style.color = state.nameColor;
  chatName.style.textShadow = useDropShadow ? "none" : glow(state.nameColor, state.nameGlow);
  if (useDropShadow && state.nameGlow) {
    const c1 = hasFire ? "#ff7b00" : state.nameColor;
    const c2 = hasFire ? "#ff2200" : state.nameColor;
    chatName.style.filter = `drop-shadow(0 0 3px ${c1}) drop-shadow(0 0 7px ${c2})`;
  } else {
    chatName.style.filter = "none";
  }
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
btnCancel.addEventListener("click", () => { if (editing) setEditing(false); });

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
