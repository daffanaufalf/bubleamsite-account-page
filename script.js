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
    window.ChatEffects.renderNickChars(chatName, tag + acc.username);
  } catch {}
}
syncNickFromAccount();

// Ensure initial HTML <b> elements also store their original character for effects like Encrypt/Decrypt
chatName.querySelectorAll("b").forEach((b) => {
  if (!b.dataset.char) b.dataset.char = b.textContent === "\u00a0" ? " " : b.textContent;
});

// Name and text are a fixed example ("[Guild] Name" format) — colors, effects, and badge are editable.
const defaults = {
  nameColor: "#ff1aa8",
  textColor: "#ffffff",
  nameGlow: false,
  nameEffect: "voltage",
  textGlow: false,
  badge: "" // "" = none, otherwise an image path from assets/
};

let saved = load();
let draft = null;
let editing = false;

function render(state) {
  const fx = state.nameEffect || "";
  window.ChatEffects.apply(fx, {
    container: chat,
    fxLayer: chatFxLayer,
    nickEl: chatName,
    textEl: chatText,
    state,
    mode: "preview",
    fallbackShadow: "none"
  });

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
  hex.addEventListener("blur", () => { // restore valid value on leave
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
