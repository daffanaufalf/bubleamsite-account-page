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
  gifs: [] // { src, x, y, w } — all in % of the chat box (x/y = top-left, w = width)
};

let saved = load();
let draft = null;
let editing = false;

function render(state) {
  chatName.style.color = state.nameColor;
  chatText.style.color = state.textColor;

  gifLayer.replaceChildren();
  state.gifs.forEach((g, i) => {
    const el = document.createElement("div");
    el.className = "gif";
    el.dataset.index = i;
    el.style.left = g.x + "%";
    el.style.top = g.y + "%";
    el.style.width = g.w + "%";
    el.innerHTML = `<img alt="" draggable="false"><span class="handle"></span>`;
    el.querySelector("img").src = g.src;
    gifLayer.appendChild(el);
  });
  chat.classList.toggle("is-editing", editing);
}

function setEditing(on) {
  editing = on;
  editor.hidden = !on;
  btnPrimary.textContent = on ? "Save" : "Edit";
  draft = on ? structuredClone(saved) : null;
  if (on) {
    setColor("inNameColor", draft.nameColor);
    setColor("inTextColor", draft.textColor);
  }
  render(on ? draft : saved);
}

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

// GIF upload — starts covering the chat box width
$("inGif").addEventListener("change", (e) => {
  [...e.target.files].forEach((file) => {
    const reader = new FileReader();
    reader.onload = () => {
      draft.gifs.push({ src: reader.result, x: 0, y: 0, w: 100 });
      render(draft);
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
    // keep at least part of the GIF inside the box
    g.x = clamp(orig.x + dx, -orig.w + 5, 95);
    g.y = clamp(orig.y + dy, -95, 95);
    el.style.left = g.x + "%";
    el.style.top = g.y + "%";
  } else {
    g.w = clamp(orig.w + dx, 10, 400);
    el.style.width = g.w + "%";
  }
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
