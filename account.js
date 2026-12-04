// Duplicate of bubleam.site #account page logic (standalone local version)
const ACCOUNT_COLORS = [
  "#7bd148", "#5484ed", "#a4bdfc", "#6fe75f",
  "#51b749", "#fbd75b", "#ffb878", "#dc2127", "#dbadff"
];

const STORAGE_KEY = "bubbleam.account.demo";

// Default mock profile matching the bubleam.site /profile + /points schema
const defaultUser = {
  username: "Safiraa",
  renames_left: 2,
  can_chat_bg: true,
  email: "safiraa@example.com",
  level: 24,
  points: 320,
  account_type: "free", // "free" | "premium"
  is_vip: false,
  premium_until: null,
  color: "#7bd148",
  active_skin: "personal", // "personal" | "vip" | "guild"
  skin: "assets/DevBadge.png",
  skin2: "",
  guild: {
    id: 1,
    name: "CIPINANG MUKE GILE",
    tag: "[CIPINANG MUKE GILE]",
    skin: "assets/Sword.png"
  },
  last_login: new Date().toISOString()
};

let user = loadUser();

function loadUser() {
  try {
    return { ...defaultUser, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return structuredClone(defaultUser);
  }
}

function saveUser() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(user)); } catch {}
}

// Build color swatches
const colorList = document.getElementById("spa-colorList");
ACCOUNT_COLORS.forEach((c) => {
  const sw = document.createElement("div");
  sw.className = "spa-colorOption";
  sw.style.background = c;
  sw.dataset.color = c;
  sw.addEventListener("click", () => selectColor(sw, c));
  colorList.appendChild(sw);
});
const colorMsg = document.createElement("span");
colorMsg.id = "spa-colorMsg";
colorList.appendChild(colorMsg);

// Render account data
function renderAccount() {
  document.getElementById("spa-accName").innerText = user.username;
  const left = Math.max(0, Number(user.renames_left ?? 0));
  const renameBtn = document.getElementById("spa-renameBtn");
  renameBtn.classList.toggle("is-locked", left <= 0);
  renameBtn.innerHTML = left > 0
    ? `<i class="fa fa-pen"></i> Change nick <span id="spa-renameLeft">(${left} left)</span>`
    : `<i class="fa fa-lock"></i> Change nick <span id="spa-renameLeft">(0 left)</span>`;
  renameBtn.title = left > 0
    ? `Change nickname (${left} remaining)`
    : "Paid feature — DM admin to purchase nickname changes";

  const chatBgBtn = document.getElementById("spa-chatBgBtn");
  const canChatBg = !!user.can_chat_bg;
  chatBgBtn.classList.toggle("is-locked", !canChatBg);
  chatBgBtn.innerHTML = canChatBg
    ? `Set Chat Effect`
    : `<i class="fa fa-lock"></i> Set Chat Effect <span class="lock-tag">Paid</span>`;
  chatBgBtn.title = canChatBg
    ? "Customize your chat text effect"
    : "Paid feature — DM admin to unlock";

  const demoChatBtn = document.getElementById("demoToggleChatBg");
  const demoRenameBtn = document.getElementById("demoToggleRename");
  if (demoChatBtn) demoChatBtn.innerText = canChatBg ? "Chat Effect: Enabled" : "Chat Effect: Locked";
  if (demoRenameBtn) demoRenameBtn.innerText = `Renames: ${left} left`;
  document.getElementById("spa-accEmail").innerHTML = user.email
    ? `<a href="mailto:${user.email}">${user.email}</a>`
    : "-";
  document.getElementById("spa-accLevel").innerText = user.level;
  document.getElementById("spa-accPoint").innerHTML =
    `${user.points} pts <span style="font-size:13px;">(<a href="#">Win Points</a>)</span>`;
  document.getElementById("spa-accLastLogin").innerText = user.last_login
    ? new Date(user.last_login).toLocaleString()
    : "-";

  const now = new Date();
  const premUntil = user.premium_until ? new Date(user.premium_until) : null;
  const isPremiumActive = user.account_type === "premium" && premUntil && premUntil > now;

  if (user.is_vip) {
    document.getElementById("spa-accTypeRow").style.display = "none";
    document.getElementById("spa-accVipRow").style.display = "";
    document.getElementById("spa-accVip").innerHTML =
      `<span style="color:#d4af37; font-weight:bold;">VIP Account</span>`;
  } else {
    document.getElementById("spa-accTypeRow").style.display = "";
    document.getElementById("spa-accVipRow").style.display = "none";
    if (isPremiumActive) {
      const daysLeft = Math.ceil((premUntil - now) / (1000 * 60 * 60 * 24));
      const untilFmt = premUntil.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
      document.getElementById("spa-accType").innerHTML =
        `<span style="color:green; font-weight:bold;">Premium</span> ` +
        `<span style="font-size:12px;color:#888;">(${daysLeft}d left, until ${untilFmt})</span>`;
    } else {
      document.getElementById("spa-accType").innerHTML =
        `Free | <a href="#" id="spa-buyPremLink">Buy Premium</a>`;
      document.getElementById("spa-buyPremLink").addEventListener("click", (e) => {
        e.preventDefault();
        buyPremium();
      });
    }
  }

  document.getElementById("spa-accGuild").innerHTML = user.guild
    ? `<a href="#guild_${user.guild.id}">${user.guild.name}</a>`
    : `n/a - <a href="#guilds">Join the guild!</a>`;

  if (user.guild) {
    const guildTagLink = document.getElementById("communityGuildTag");
    guildTagLink.style.display = "block";
    guildTagLink.textContent = user.guild.tag || user.guild.name;
    guildTagLink.href = `#guild_${user.guild.id}`;
  }

  if (user.color) {
    document.getElementById("spa-colorDot").style.background = user.color;
  }

  // Skins
  const hasSkin = !!user.skin;
  const hasVipSkin = !!user.skin2;
  const hasGuildSkin = !!(user.guild && user.guild.skin);
  document.getElementById("spa-skinRow").style.display =
    (hasSkin || hasVipSkin || hasGuildSkin) ? "" : "none";

  const personalWrap = document.getElementById("spa-skinPersonalWrap");
  if (hasSkin) {
    personalWrap.style.display = "";
    document.getElementById("spa-skinPreview").src = user.skin;
    personalWrap.style.border = (!user.active_skin || user.active_skin === "personal")
      ? "2px solid #4a9eff" : "2px solid #ddd";
  } else {
    personalWrap.style.display = "none";
  }

  const vipWrap = document.getElementById("spa-skinVipWrap");
  if (hasVipSkin) {
    vipWrap.style.display = "";
    document.getElementById("spa-skinVipPreview").src = user.skin2;
    vipWrap.style.border = user.active_skin === "vip"
      ? "2px solid #4a9eff" : "2px solid #ddd";
  } else {
    vipWrap.style.display = "none";
  }

  const guildWrap = document.getElementById("spa-skinGuildWrap");
  if (hasGuildSkin) {
    guildWrap.style.display = "";
    document.getElementById("spa-skinGuildPreview").src = user.guild.skin;
    guildWrap.style.border = user.active_skin === "guild"
      ? "2px solid #4a9eff" : "2px solid #ddd";
  } else {
    guildWrap.style.display = "none";
  }
}

// Color picker interactions
document.getElementById("spa-colorDot").addEventListener("click", () => {
  const p = document.getElementById("spa-colorPicker");
  p.style.display = p.style.display === "none" ? "block" : "none";
});

// Grapheme cluster helper so Japanese, emojis, emoticons & symbols count accurately as 1 character each
const MAX_NICK_LEN = 15;
const segmenter = typeof Intl !== "undefined" && Intl.Segmenter
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : null;
function splitGraphemes(str) {
  return segmenter
    ? Array.from(segmenter.segment(str), (s) => s.segment)
    : Array.from(str);
}

// Sample taken / unavailable nicknames (case-insensitive)
const TAKEN_NICKS = ["Zabu", "Amruflxryns", "Pacong", "Admin", "Bubble", "さくら🔥"];
function isNickTaken(name) {
  const norm = name.trim().toLowerCase();
  if (!norm || norm === user.username.toLowerCase()) return false;
  return TAKEN_NICKS.some((t) => t.toLowerCase() === norm);
}

// Change nick modal interactions (allows all Unicode: Japanese, emojis, symbols, mixed)
const renameModal = document.getElementById("spa-renameModal");
const renameInput = document.getElementById("spa-renameInput");
const renameSub = document.getElementById("spa-renameSub");
const renameCount = document.getElementById("spa-renameCount");
const renamePreview = document.getElementById("spa-renamePreview");
const renameStatus = document.getElementById("spa-renameStatus");
const renameSaveBtn = document.getElementById("spa-renameSave");
const renameMsg = document.getElementById("spa-renameMsg");

function setRenameStatus(kind, html) {
  renameStatus.className = "rename-status" + (kind ? ` is-${kind}` : "");
  renameStatus.innerHTML = html || "";
}

function updateRenamePreview() {
  const raw = renameInput.value;
  const trimmed = raw.trim();
  const chars = splitGraphemes(raw);
  const trimmedLen = splitGraphemes(trimmed).length;
  renameCount.innerText = `${chars.length} / ${MAX_NICK_LEN}`;
  renameCount.classList.toggle("over", chars.length > MAX_NICK_LEN);
  const tag = user.guild && user.guild.tag ? `${user.guild.tag} ` : "";
  renamePreview.innerText = tag + (trimmed || "...");
  renamePreview.style.color = user.color || "#ff1aa8";

  renameInput.classList.remove("is-invalid", "is-valid");
  renameSaveBtn.disabled = false;

  if (!trimmed) {
    setRenameStatus("", "");
    return;
  }
  if (trimmedLen > MAX_NICK_LEN) {
    renameInput.classList.add("is-invalid");
    renameSaveBtn.disabled = true;
    setRenameStatus("error", `<i class="fa fa-circle-exclamation"></i> Maximum ${MAX_NICK_LEN} characters allowed.`);
    return;
  }
  if (isNickTaken(trimmed)) {
    renameInput.classList.add("is-invalid");
    renameSaveBtn.disabled = true;
    setRenameStatus("error", `<i class="fa fa-circle-xmark"></i> This nickname is already taken or not available.`);
    return;
  }
  if (trimmed.toLowerCase() === user.username.toLowerCase()) {
    setRenameStatus("", "");
    return;
  }
  renameInput.classList.add("is-valid");
  setRenameStatus("ok", `<i class="fa fa-circle-check"></i> Nickname is available!`);
}

// Paid Feature / Contact Admin modal
const paidModal = document.getElementById("spa-paidModal");
const paidTitle = document.getElementById("paidModalTitle");
const paidDesc = document.getElementById("spa-paidDesc");

function openPaidModal(feature) {
  if (feature === "rename") {
    paidTitle.innerHTML = `<i class="fa fa-lock paid-lock-icon"></i> Change Nickname`;
    paidDesc.innerText =
      "You have no nickname changes available. Changing your nickname is a paid features — contact or send a DM to the admin to purchase rename credits.";
  } else {
    paidTitle.innerHTML = `<i class="fa fa-lock paid-lock-icon"></i> Set Chat Effect`;
    paidDesc.innerText =
      "Custom Chat Effect is a paid feature and is not enabled on your account yet. Contact or send a DM to the admin to unlock it.";
  }
  paidModal.hidden = false;
}

function closePaidModal() {
  paidModal.hidden = true;
}

document.getElementById("spa-paidClose").addEventListener("click", closePaidModal);
document.getElementById("spa-paidCancel").addEventListener("click", closePaidModal);
paidModal.addEventListener("click", (e) => {
  if (e.target === paidModal) closePaidModal();
});
document.getElementById("spa-contactAdminBtn").addEventListener("click", () => {
  const copyMsg = document.getElementById("spa-copyMsg");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText("flxryns").then(() => {
      copyMsg.innerText = 'Copied "flxryns" — paste in Discord to DM admin ✓';
      setTimeout(() => { copyMsg.innerText = ""; }, 3000);
    }).catch(() => {});
  }
});

// Gate "Set Background Chat" when not enabled
document.getElementById("spa-chatBgBtn").addEventListener("click", (e) => {
  if (!user.can_chat_bg) {
    e.preventDefault();
    openPaidModal("chatBg");
  }
});

// Demo state switcher buttons
document.getElementById("demoToggleChatBg").addEventListener("click", () => {
  user.can_chat_bg = !user.can_chat_bg;
  saveUser();
  renderAccount();
});
document.getElementById("demoToggleRename").addEventListener("click", () => {
  user.renames_left = (user.renames_left ?? 0) > 0 ? 0 : 2;
  saveUser();
  renderAccount();
});

function openRenameModal() {
  const left = Math.max(0, Number(user.renames_left ?? 0));
  if (left <= 0) {
    openPaidModal("rename");
    return;
  }
  renameSub.innerText = `You have ${left} nickname ${left === 1 ? "change" : "changes"} remaining.`;
  renameInput.value = user.username;
  setRenameStatus("", "");
  updateRenamePreview();
  renameModal.hidden = false;
  renameInput.focus();
  renameInput.select();
}

function closeRenameModal() {
  renameModal.hidden = true;
  renameInput.classList.remove("is-invalid", "is-valid");
  setRenameStatus("", "");
}

document.getElementById("spa-renameBtn").addEventListener("click", openRenameModal);
document.getElementById("spa-renameClose").addEventListener("click", closeRenameModal);
document.getElementById("spa-renameCancel").addEventListener("click", closeRenameModal);
renameModal.addEventListener("click", (e) => {
  if (e.target === renameModal) closeRenameModal();
});
renameInput.addEventListener("input", updateRenamePreview);

function saveRename() {
  const next = renameInput.value.trim();
  const len = splitGraphemes(next).length;
  if (!next) {
    renameInput.classList.add("is-invalid");
    setRenameStatus("error", `<i class="fa fa-circle-exclamation"></i> Nickname cannot be empty.`);
    return;
  }
  if (len > MAX_NICK_LEN) {
    renameInput.classList.add("is-invalid");
    setRenameStatus("error", `<i class="fa fa-circle-exclamation"></i> Maximum ${MAX_NICK_LEN} characters allowed.`);
    return;
  }
  if (isNickTaken(next)) {
    renameInput.classList.add("is-invalid");
    renameSaveBtn.disabled = true;
    setRenameStatus("error", `<i class="fa fa-circle-xmark"></i> This nickname is already taken or not available.`);
    return;
  }
  if (next === user.username) {
    closeRenameModal();
    return;
  }
  if ((user.renames_left ?? 0) <= 0) {
    setRenameStatus("error", `<i class="fa fa-circle-exclamation"></i> No nickname changes left.`);
    return;
  }
  user.username = next;
  user.renames_left -= 1;
  saveUser();
  closeRenameModal();
  renameMsg.style.color = "green";
  renameMsg.innerText = "Nickname updated ✓";
  renderAccount();
  setTimeout(() => { renameMsg.innerText = ""; }, 2000);
}

renameSaveBtn.addEventListener("click", saveRename);
renameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") saveRename();
  if (e.key === "Escape") closeRenameModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!renameModal.hidden) closeRenameModal();
    if (!paidModal.hidden) closePaidModal();
  }
});

function selectColor(el, color) {
  document.querySelectorAll(".spa-colorOption").forEach((e) => {
    e.style.border = "2px solid transparent";
  });
  el.style.border = "2px solid white";
  document.getElementById("spa-colorDot").style.background = color;
  user.color = color;
  saveUser();

  colorMsg.style.color = "green";
  colorMsg.innerText = "✓";
  setTimeout(() => {
    colorMsg.innerText = "";
    document.getElementById("spa-colorPicker").style.display = "none";
  }, 1000);
}

// Active skin switching
function setActiveSkin(type) {
  user.active_skin = type;
  saveUser();
  renderAccount();
}
document.getElementById("spa-skinPersonalWrap").addEventListener("click", () => setActiveSkin("personal"));
document.getElementById("spa-skinVipWrap").addEventListener("click", () => setActiveSkin("vip"));
document.getElementById("spa-skinGuildWrap").addEventListener("click", () => setActiveSkin("guild"));

// Buy Premium (local demo)
function buyPremium() {
  const accType = document.getElementById("spa-accType");
  const until = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  user.account_type = "premium";
  user.premium_until = until.toISOString();
  saveUser();
  renderAccount();
  if (accType) {
    const ok = document.createElement("span");
    ok.style.cssText = "color:green;font-size:11px;margin-left:6px;";
    ok.innerText = "✓";
    accType.appendChild(ok);
    setTimeout(() => ok.remove(), 2000);
  }
}

// Upload skin buttons
const mainUploadBtn = document.getElementById("spa-mainUploadBtn");
const uploadOptions = document.getElementById("spa-uploadOptions");
const pointMsg = document.getElementById("spa-pointMsg");

mainUploadBtn.addEventListener("click", () => {
  uploadOptions.style.display = "block";
  mainUploadBtn.style.display = "none";
  pointMsg.innerText = "";
});

document.getElementById("spa-cancelUpload").addEventListener("click", () => {
  uploadOptions.style.display = "none";
  mainUploadBtn.style.display = "block";
  pointMsg.innerText = "";
});

document.getElementById("spa-vipSkinBtn").addEventListener("click", () => {
  if (!user.is_vip) {
    pointMsg.style.color = "red";
    pointMsg.innerText = "VIP Double Skin is only available for VIP accounts.";
    return;
  }
  pointMsg.style.color = "green";
  pointMsg.innerText = "Opening VIP Double Skin uploader...";
});

document.getElementById("spa-normalSkinBtn").addEventListener("click", () => {
  const requiredPoints = 150;
  if (user.points >= requiredPoints) {
    pointMsg.style.color = "green";
    pointMsg.innerText = "Ready to upload Normal Skin (150 pts).";
  } else {
    pointMsg.style.color = "red";
    pointMsg.innerText = `Not enough points! Need ${requiredPoints} pts.`;
  }
});

// Logout
document.getElementById("spa-logoutLink").addEventListener("click", (e) => {
  e.preventDefault();
  localStorage.removeItem(STORAGE_KEY);
  user = structuredClone(defaultUser);
  renderAccount();
});

// Community dropdown
const communityBtn = document.getElementById("communityBtn");
const communityDropdown = document.getElementById("communityDropdown");
communityBtn.addEventListener("click", (e) => {
  e.preventDefault();
  e.stopPropagation();
  const isOpen = communityDropdown.style.display === "block";
  communityDropdown.style.display = isOpen ? "none" : "block";
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#communityDropdown") && e.target !== communityBtn) {
    communityDropdown.style.display = "none";
  }
});

renderAccount();
