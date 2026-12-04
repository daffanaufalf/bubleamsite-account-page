// Bubble.am Complete Local Client UI Duplicate
(() => {
  const $ = (id) => document.getElementById(id);

  const overlayEl = $("spa-loginOverlay");
  const dialogEl = $("helloDialog");
  const viewRoot = $("spa-viewRoot");
  const footerContainer = $("spaFooterContainer");
  const friendPanelEl = $("friendPanel");
  const friendPanelModeEl = $("friendPanelMode");
  const friendPanelListEl = $("friendPanelList");
  const toastEl = $("spa-toast");

  // Offline SVG emblems
  const svgUri = (svg) => "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  const EMBLEM_TOP = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><circle cx="36" cy="36" r="36" fill="#181818"/><path d="M18 46 L24 24 L31 35 L36 20 L41 35 L48 24 L54 46 Z" fill="#e6e6e6"/><rect x="20" y="48" width="32" height="5" rx="2" fill="#bdbdbd"/></svg>`);
  const EMBLEM_PG = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><circle cx="36" cy="36" r="36" fill="#181818"/><circle cx="36" cy="36" r="31" fill="none" stroke="#d4d4d4" stroke-width="2"/><text x="36" y="33" text-anchor="middle" fill="#fff" font-family="Arial" font-size="11" font-weight="bold">PONDOK</text><text x="36" y="47" text-anchor="middle" fill="#ccc" font-family="Arial" font-size="11" font-weight="bold">GEDE</text></svg>`);
  const EMBLEM_CMG = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><circle cx="36" cy="36" r="36" fill="#1d2b44"/><circle cx="36" cy="36" r="30" fill="none" stroke="#5bc0de" stroke-width="2.5"/></svg>`);
  const EMBLEM_LTK = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><circle cx="36" cy="36" r="36" fill="#3a0d1c"/><circle cx="36" cy="36" r="30" fill="none" stroke="#d4af37" stroke-width="2.5"/></svg>`);
  const EMBLEM_VIP = svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><defs><linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5c518"/><stop offset="100%" stop-color="#9e7410"/></linearGradient></defs><circle cx="36" cy="36" r="36" fill="url(#v)"/><text x="36" y="42" text-anchor="middle" fill="#fff" font-family="Arial" font-size="18" font-weight="bold">VIP</text></svg>`);

  const COLORS = ["#7bd148", "#5484ed", "#a4bdfc", "#6fe75f", "#51b749", "#fbd75b", "#ffb878", "#dc2127", "#dbadff"];

  // Demo accounts matching live Bubble.am states
  const USERS = {
    guest: null,
    monkey: {
      key: "monkey",
      username: "Monkey Shoulder",
      tier: "premium",
      tierNote: "(3d left, until 7 Des 2026)",
      level: 14,
      xp: 1119,
      xpMax: 1200,
      points: "694.00 pts (Win Points)",
      color: "#5484ed",
      guildId: 36,
      guildTag: "CMG",
      guildName: "CIPINANG MUKE GILE",
      email: "monkey@bubble.am",
      lastLogin: "12/5/2026, 2:58:10 AM",
      activeSkin: "guild",
      skins: { guild: EMBLEM_CMG, vip: null, personal: null },
      friends: []
    },
    safiraa: {
      key: "safiraa",
      username: "Safiraa",
      tier: "vip",
      tierNote: "",
      level: 22,
      xp: 201,
      xpMax: 3500,
      points: "244.50 pts (Win Points)",
      color: "#ffffff",
      guildId: 33,
      guildTag: "LTK",
      guildName: "LIVE TO KILL",
      email: "safiraa@bubble.am",
      lastLogin: "12/5/2026, 3:01:57 AM",
      activeSkin: "guild",
      skins: { guild: EMBLEM_LTK, vip: EMBLEM_VIP, personal: EMBLEM_TOP },
      friends: [
        { name: "Draxler", tag: "CMG", online: true, color: "#ff5722" },
        { name: "Yuki", tag: "LTK", online: false, color: "#2ecc71" }
      ]
    }
  };

  let currentUserKey = "safiraa";
  const getUser = () => USERS[currentUserKey];

  // App UI state
  const state = {
    homeGamemode: "ffa",
    homeSubmode: "Hardcore",
    settingsOpen: false,
    friendPanelOpen: false,
    settings: {
      region: "us",
      noSkins: false,
      darkTheme: false,
      noColors: false,
      showMass: true,
      showOtherMass: false,
      noChat: false
    },
    guildsPeriod: "global",
    guildsSearch: "",
    hsServer: "1v1",
    hsPeriod: "week",
    hsPage: 1,
    guildTab: "members",
    searchTab: "profile",
    duelResultFilter: "all",
    duelEnemyFilter: "",
    duelTimeFilter: "all",
    uploadOptionsOpen: false,
    colorPickerOpen: false,
    skinUploadMode: sessionStorage.getItem("bubbleam.skinMode") || "normal",
    pendingRoute: null,
    activeGuildId: null,
    activeSearchName: null,
    notifications: [
      { id: 1, text: "Welcome to Bubble.am! Check out the new Guild Uptime rankings.", time: "2h ago" },
      { id: 2, text: "Draxler invited you to play Battle 2v2.", time: "1d ago" }
    ]
  };

  // Guilds dataset
  const GUILDS = [
    {
      id: 2004, tag: "#1", name: "Always on top", trend: "up", members: 47,
      desc: "Competitive Bubble.am guild. Join our Discord: https://discord.gg/bubbleam",
      points: "700 / 2632", created: "September 21, 2026",
      uptime: { week: { label: "6d 18h", hours: 162 }, month: { label: "27d 12h", hours: 660 }, global: { label: "75d", hours: 1800 } },
      avatar: EMBLEM_TOP,
      roster: [
        { rank: "Leader", name: "Kuro", level: 41, online: true, leader: true },
        { rank: "staff", name: "Vexen", level: 34, online: true, staff: true },
        { rank: "staff", name: "Riku", level: 29, online: false, staff: true },
        { rank: "4.", name: "Neko", level: 25, online: true },
        { rank: "5.", name: "Shadow", level: 19, online: false }
      ],
      stats: [
        { date: "Dec 4, 2026", player: "Kuro", dur: "42m" },
        { date: "Dec 3, 2026", player: "Vexen", dur: "21m" },
        { date: "Dec 2, 2026", player: "Neko", dur: "15m" }
      ]
    },
    {
      id: 2011, tag: "PG", name: "PONDOK GEDE", trend: "down", members: 159,
      desc: "Komunitas Bubble.am Pondok Gede. Active daily on Hardcore & x5.",
      points: "1240 / 3100", created: "October 18, 2026",
      uptime: { week: { label: "5d 20h", hours: 140 }, month: { label: "25d 6h", hours: 606 }, global: { label: "47d", hours: 1128 } },
      avatar: EMBLEM_PG,
      roster: [
        { rank: "Leader", name: "BangJago", level: 38, online: true, leader: true },
        { rank: "staff", name: "Rama", level: 31, online: false, staff: true },
        { rank: "3.", name: "Budi", level: 22, online: true }
      ],
      stats: [
        { date: "Dec 4, 2026", player: "BangJago", dur: "55m" },
        { date: "Dec 1, 2026", player: "Rama", dur: "18m" }
      ]
    },
    {
      id: 36, tag: "CMG", name: "CIPINANG MUKE GILE", trend: "up", members: 153,
      desc: "Solid family guild since day one. Respect all members.",
      points: "1890 / 4200", created: "April 13, 2026",
      uptime: { week: { label: "6d 9h", hours: 153 }, month: { label: "28d 4h", hours: 676 }, global: { label: "236d", hours: 5664 } },
      avatar: EMBLEM_CMG,
      roster: [
        { rank: "Leader", name: "Draxler", level: 45, online: true, leader: true },
        { rank: "staff", name: "Monkey Shoulder", level: 14, online: true, staff: true },
        { rank: "3.", name: "Fajar", level: 27, online: false }
      ],
      stats: [
        { date: "Dec 4, 2026", player: "Draxler", dur: "74m" },
        { date: "Dec 2, 2026", player: "Monkey Shoulder", dur: "19m" }
      ]
    },
    {
      id: 33, tag: "LTK", name: "LIVE TO KILL", trend: "down", members: 171,
      desc: "Elite PvP & Hardcore guild. Discord: https://discord.gg/ltk",
      points: "2150 / 4800", created: "April 13, 2026",
      uptime: { week: { label: "6d 2h", hours: 146 }, month: { label: "26d 18h", hours: 642 }, global: { label: "236d", hours: 5660 } },
      avatar: EMBLEM_LTK,
      roster: [
        { rank: "Leader", name: "Safiraa", level: 22, online: true, leader: true },
        { rank: "staff", name: "Yuki", level: 30, online: false, staff: true },
        { rank: "staff", name: "Ares", level: 28, online: true, staff: true },
        { rank: "4.", name: "Kira", level: 21, online: false }
      ],
      stats: [
        { date: "Dec 4, 2026", player: "Safiraa", dur: "63m" },
        { date: "Dec 3, 2026", player: "Ares", dur: "29m" }
      ]
    },
    {
      id: 2140, tag: "RST", name: "Rastaa", trend: "up", members: 6,
      desc: "Chill vibes only.", points: "120 / 500", created: "November 28, 2026",
      uptime: { week: { label: "4d 12h", hours: 108 }, month: { label: "7d", hours: 168 }, global: { label: "7d", hours: 168 } },
      avatar: "", roster: [{ rank: "Leader", name: "Rastaman", level: 12, online: true, leader: true }], stats: []
    },
    {
      id: 2142, tag: "MWL", name: "MADE W!TH LOVE", trend: "up", members: 3,
      desc: "Made with love.", points: "90 / 400", created: "November 28, 2026",
      uptime: { week: { label: "3d 16h", hours: 88 }, month: { label: "7d", hours: 168 }, global: { label: "7d", hours: 168 } },
      avatar: "", roster: [{ rank: "Leader", name: "Lova", level: 11, online: false, leader: true }], stats: []
    },
    {
      id: 1960, tag: "FC", name: "FIGHT CLUBS", trend: "down", members: 82,
      desc: "Rule #1: Do not talk about Fight Clubs.", points: "840 / 2200", created: "August 31, 2026",
      uptime: { week: { label: "5d 4h", hours: 124 }, month: { label: "22d 10h", hours: 538 }, global: { label: "96d", hours: 2304 } },
      avatar: "", roster: [{ rank: "Leader", name: "Tyler", level: 33, online: true, leader: true }], stats: []
    },
    {
      id: 2155, tag: "TK", name: "Tikus Kantor", trend: "up", members: 6,
      desc: "Late night lobby grinders.", points: "55 / 300", created: "December 2, 2026",
      uptime: { week: { label: "2d 22h", hours: 70 }, month: { label: "3d", hours: 72 }, global: { label: "3d", hours: 72 } },
      avatar: "", roster: [{ rank: "Leader", name: "Bos", level: 16, online: false, leader: true }], stats: []
    }
  ];

  // Highscore rows
  const HIGHSCORE_DATA = {
    "1v1": [
      { nick: "Kuro", wins: 148, losses: 19, online: true },
      { nick: "Safiraa", wins: 132, losses: 24, online: true },
      { nick: "Draxler", wins: 119, losses: 31, online: true },
      { nick: "Vexen", wins: 104, losses: 28, online: false },
      { nick: "BangJago", wins: 96, losses: 35, online: true },
      { nick: "Ares", wins: 88, losses: 29, online: false },
      { nick: "Yuki", wins: 81, losses: 33, online: false },
      { nick: "Monkey Shoulder", wins: 74, losses: 41, online: true },
      { nick: "Neko", wins: 67, losses: 38, online: false },
      { nick: "Riku", wins: 61, losses: 40, online: true },
      { nick: "Shadow", wins: 54, losses: 36, online: false },
      { nick: "Tyler", wins: 49, losses: 30, online: true }
    ],
    "2v2": [
      { nick: "Safiraa", wins: 94, losses: 15, online: true },
      { nick: "Draxler", wins: 89, losses: 18, online: true },
      { nick: "Kuro", wins: 82, losses: 21, online: true },
      { nick: "Ares", wins: 75, losses: 22, online: false },
      { nick: "Monkey Shoulder", wins: 64, losses: 25, online: true },
      { nick: "Vexen", wins: 58, losses: 27, online: false }
    ],
    "hardcore": [
      { nick: "Draxler", time: "420m.", flag: "id" },
      { nick: "Safiraa", time: "365m.", flag: "id" },
      { nick: "Kuro", time: "312m.", flag: "jp" },
      { nick: "BangJago", time: "289m.", flag: "id" },
      { nick: "Vexen", time: "240m.", flag: "us" },
      { nick: "Monkey Shoulder", time: "198m.", flag: "id" },
      { nick: "Tyler", time: "174m.", flag: "gb" },
      { nick: "Neko", time: "150m.", flag: "jp" }
    ],
    "x5": [
      { nick: "BangJago", time: "510m.", flag: "id" },
      { nick: "Kuro", time: "445m.", flag: "jp" },
      { nick: "Safiraa", time: "390m.", flag: "id" },
      { nick: "Ares", time: "310m.", flag: "id" },
      { nick: "Rama", time: "265m.", flag: "id" }
    ]
  };

  let toastTimer = null;
  function showToast(msg, type = "") {
    toastEl.textContent = msg;
    toastEl.className = `spa-toast show ${type}`.trim();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2400);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------- Footer & Community Dropdown ----------
  function renderFooter() {
    const user = getUser();
    const authLink = user
      ? `<a href="#account">Account</a>`
      : `<a href="#login">Login</a>`;

    const communityItems = user
      ? `
        <a href="#friends"><i class="fa fa-user-friends"></i> Friends</a>
        <a href="#notifications"><i class="fa fa-bell"></i> Notifications</a>
        <a href="#highscore"><i class="fa fa-area-chart"></i> Highscore</a>
        <a href="#guilds"><i class="fa fa-university"></i> Guilds</a>
        <a href="#guild_${user.guildId}" class="guild-shortcut">${escapeHtml(user.guildTag)}</a>
      `
      : `
        <a href="#notifications"><i class="fa fa-bell"></i> Notifications</a>
        <a href="#highscore"><i class="fa fa-area-chart"></i> Highscore</a>
        <a href="#guilds"><i class="fa fa-university"></i> Guilds</a>
      `;

    footerContainer.innerHTML = `
      <span class="text-muted">
        <a href="#home">Home</a> |
        ${authLink} |
        <span class="community-wrap">
          <a href="javascript:void(0)" id="communityBtn">Community</a>
          <div id="communityDropdown">${communityItems}</div>
        </span> |
        <a href="javascript:void(0)" id="aboutLink">About</a>
      </span>
    `;

    const cBtn = $("communityBtn");
    const cDrop = $("communityDropdown");
    cBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      cDrop.classList.toggle("is-open");
    });
    $("aboutLink").addEventListener("click", (e) => {
      e.preventDefault();
      alert("Discord : @jullkidss");
    });
  }

  document.addEventListener("click", (e) => {
    const cDrop = $("communityDropdown");
    const cBtn = $("communityBtn");
    if (cDrop && !cDrop.contains(e.target) && e.target !== cBtn) {
      cDrop.classList.remove("is-open");
    }
  });

  // ---------- Friend Side Panel (#home) ----------
  function renderFriendPanel() {
    const user = getUser();
    const isHome = getRoute().name === "home";
    if (!user || !isHome || !state.friendPanelOpen) {
      friendPanelEl.hidden = true;
      return;
    }
    friendPanelEl.hidden = false;
    friendPanelModeEl.textContent = state.homeGamemode;

    if (!user.friends.length) {
      friendPanelListEl.innerHTML = `<div class="spa-empty-state">No friends yet</div>`;
      return;
    }

    friendPanelListEl.innerHTML = `
      <div class="fp-box">
        ${user.friends
          .map(
            (f) => `
          <div class="fp-item ${f.online ? "" : "is-offline"}">
            <div class="fp-avatar" style="background:${f.color}">${escapeHtml(f.name[0].toUpperCase())}</div>
            <div class="fp-name">${escapeHtml(f.name)}</div>
            <span class="fp-tag">${escapeHtml(f.tag)}</span>
            <span class="status-dot ${f.online ? "is-online" : ""}"></span>
            <button type="button" class="fp-gamepad" ${f.online ? "" : "disabled"} data-invite="${escapeHtml(f.name)}" title="${f.online ? "Invite to lobby" : "Offline"}">
              <i class="fa fa-gamepad"></i>
            </button>
          </div>`
          )
          .join("")}
      </div>
    `;

    friendPanelListEl.querySelectorAll("[data-invite]").forEach((btn) => {
      btn.addEventListener("click", () => {
        showToast(`Invited ${btn.dataset.invite} to ${state.homeGamemode}`, "success");
      });
    });
  }

  // ---------- 1. #home ----------
  function renderHome() {
    const user = getUser();
    dialogEl.classList.toggle("settings-open", state.settingsOpen);
    if (!user && state.homeGamemode === "Battle") state.homeGamemode = "ffa";

    let modeButtonsHtml = "";
    let isBattle = false;
    if (state.homeGamemode === "ffa") {
      if (!["Hardcore", "x5"].includes(state.homeSubmode)) state.homeSubmode = "Hardcore";
      modeButtonsHtml = `
        <div id="mode-buttons">
          <button type="button" class="mode-btn ${state.homeSubmode === "Hardcore" ? "is-active" : ""}" data-submode="Hardcore">Hardcore</button>
          <button type="button" class="mode-btn ${state.homeSubmode === "x5" ? "is-active" : ""}" data-submode="x5">x5</button>
        </div>`;
    } else if (state.homeGamemode === "Battle") {
      isBattle = true;
      if (!["Battle 1v1", "Battle 2v2"].includes(state.homeSubmode)) state.homeSubmode = "Battle 1v1";
      modeButtonsHtml = `
        <div id="mode-buttons">
          <button type="button" class="mode-btn ${state.homeSubmode === "Battle 1v1" ? "is-active" : ""}" data-submode="Battle 1v1">Battle 1v1</button>
          <button type="button" class="mode-btn ${state.homeSubmode === "Battle 2v2" ? "is-active" : ""}" data-submode="Battle 2v2">Battle 2v2</button>
        </div>
        <button type="button" id="spectate-btn-top" class="btn btn-success">Spectate</button>`;
    }

    const xpPct = user ? Math.min(100, Math.round((user.xp / user.xpMax) * 100)) : 0;

    viewRoot.innerHTML = `
      <h2 id="title">Bubble.am</h2>

      <div class="home-nick-row">
        <input id="nick" class="form-control" readonly placeholder="Nick" maxlength="15" value="${user ? escapeHtml(user.username) : ""}">
        <select id="gamemode" class="form-control" aria-label="Game mode">
          <option value="ffa" ${state.homeGamemode === "ffa" ? "selected" : ""}>FFA</option>
          <option value="Experimental" ${state.homeGamemode === "Experimental" ? "selected" : ""}>Experimental</option>
          <option value="Battle" ${state.homeGamemode === "Battle" ? "selected" : ""} ${user ? "" : "disabled"}>${user ? "Battle" : "Battle [Login]"}</option>
        </select>
      </div>

      ${modeButtonsHtml ? `<div id="mode-buttons-wrap" class="${isBattle ? "battle-mode" : ""}">${modeButtonsHtml}</div>` : ""}

      <div class="btn-row">
        <button type="button" id="play-btn" class="btn btn-primary btn-play">Play</button>
        ${user ? `<button type="button" id="home-friend-btn" class="btn btn-success btn-friend" title="Play with Friends"><i class="fa fa-user-plus"></i></button>` : ""}
        <button type="button" id="home-settings-btn" class="btn btn-info btn-settings" title="Settings"><i class="fa fa-cog"></i></button>
      </div>

      ${
        state.settingsOpen
          ? `
        <div id="settings">
          <div class="server-row">
            <select id="region" class="form-control" aria-label="Region">
              <option value="">-- Select a Region --</option>
              <option value="us" ${state.settings.region === "us" ? "selected" : ""}>North &amp; South America (184 players)</option>
              <option value="oc" ${state.settings.region === "oc" ? "selected" : ""}>Oceania (92 players)</option>
            </select>
            <button type="button" id="spectate-btn" class="btn btn-warning">Spectate</button>
          </div>
          <div class="settings-checks">
            <label><input type="checkbox" data-setting="noSkins" ${state.settings.noSkins ? "checked" : ""}> No Skins</label>
            <label><input type="checkbox" data-setting="darkTheme" ${state.settings.darkTheme ? "checked" : ""}> Dark Theme</label>
            <label><input type="checkbox" data-setting="noColors" ${state.settings.noColors ? "checked" : ""}> No Colors</label>
            <label><input type="checkbox" data-setting="showMass" ${state.settings.showMass ? "checked" : ""}> Show Mass</label>
            <label><input type="checkbox" data-setting="showOtherMass" ${state.settings.showOtherMass ? "checked" : ""}> Show Other Mass</label>
            <label><input type="checkbox" data-setting="noChat" ${state.settings.noChat ? "checked" : ""}> No Chat</label>
          </div>
          <div id="friendsSection">
            <div>Use the following link to play with friends</div>
            <input id="friendsZone" class="form-control" readonly value="https://bubleam.site/?party=BBL84X">
          </div>
        </div>`
          : `
        <div id="instructions">
          <hr>
          <div>Move your mouse to control your cell</div>
          <div>Press <strong>Space</strong> to split</div>
          <div>Press <strong>W</strong> to eject some mass</div>
        </div>`
      }

      ${
        user && !state.settingsOpen
          ? `
        <div id="xpSection">
          <div class="xp-track">
            <div id="indexXpBar" style="width:${xpPct}%"></div>
            <div id="indexXpText">${user.xp} / ${user.xpMax} XP</div>
          </div>
          <div class="xp-star" aria-label="Level ${user.level}">
            <svg viewBox="0 0 64 64"><polygon points="32,4 40,22 60,24 45,38 49,58 32,48 15,58 19,38 4,24 24,22" fill="#f5c518" stroke="#154865" stroke-width="3"/></svg>
            <span id="indexLevel">${user.level}</span>
          </div>
        </div>`
          : ""
      }
    `;

    $("gamemode").addEventListener("change", (e) => {
      state.homeGamemode = e.target.value;
      renderRoute();
    });

    viewRoot.querySelectorAll("[data-submode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.homeSubmode = btn.dataset.submode;
        renderHome();
      });
    });

    $("play-btn").addEventListener("click", () => {
      showToast("Client UI duplicate — live battle disabled", "");
    });

    const specTop = $("spectate-btn-top");
    if (specTop) specTop.addEventListener("click", () => showToast("Spectate preview only", ""));

    const specBtn = $("spectate-btn");
    if (specBtn) specBtn.addEventListener("click", () => showToast("Spectate preview only", ""));

    const friendBtn = $("home-friend-btn");
    if (friendBtn) {
      friendBtn.addEventListener("click", () => {
        state.friendPanelOpen = !state.friendPanelOpen;
        renderFriendPanel();
      });
    }

    $("home-settings-btn").addEventListener("click", () => {
      state.settingsOpen = !state.settingsOpen;
      renderHome();
    });

    const regionSel = $("region");
    if (regionSel) {
      regionSel.addEventListener("change", (e) => {
        state.settings.region = e.target.value;
      });
    }

    viewRoot.querySelectorAll("[data-setting]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.settings[cb.dataset.setting] = cb.checked;
      });
    });

    renderFriendPanel();
  }

  // ---------- 2. #login & #register ----------
  function renderLogin() {
    viewRoot.innerHTML = `
      <div class="spa-breadcrumb"><a href="#home">Bubble.am</a> &raquo; Login</div>
      <form id="loginForm" class="auth-form">
        <input id="spa-username" type="text" class="form-control" placeholder="Nick" autocomplete="username">
        <input id="spa-password" type="password" class="form-control" placeholder="Password" autocomplete="current-password">
        <div id="spa-msg" class="spa-form-msg"></div>
        <div class="auth-btn-row">
          <button type="submit" class="btn btn-primary">Login</button>
          <a href="#register" class="btn btn-info">Register</a>
        </div>
      </form>
    `;

    $("loginForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const nick = $("spa-username").value.trim().toLowerCase();
      const pass = $("spa-password").value;
      if (!nick || !pass) {
        $("spa-msg").className = "spa-form-msg is-error";
        $("spa-msg").textContent = "Please enter your nickname and password.";
        return;
      }
      if (nick === "safiraa") currentUserKey = "safiraa";
      else currentUserKey = "monkey";
      syncDemoBar();
      showToast(`Logged in as ${getUser().username}`, "success");
      const next = state.pendingRoute || "#home";
      state.pendingRoute = null;
      navigate(next);
    });
  }

  function renderRegister() {
    viewRoot.innerHTML = `
      <div class="spa-breadcrumb"><a href="#home">Bubble.am</a> &raquo; Register</div>
      <form id="regForm" class="auth-form">
        <input id="spa-reg-username" type="text" class="form-control" placeholder="Username" maxlength="15" autocomplete="username">
        <input id="spa-reg-email" type="email" class="form-control" placeholder="Email (@gmail.com recommended)" autocomplete="email">
        <input id="spa-reg-password" type="password" class="form-control" placeholder="Password" autocomplete="new-password">
        <input id="spa-reg-confirm" type="password" class="form-control" placeholder="Confirm Password" autocomplete="new-password">
        <div class="hcaptcha-box">
          <label class="hcaptcha-left">
            <input type="checkbox" id="hcaptchaCheck">
            <span>I am human</span>
          </label>
          <div class="hcaptcha-brand"><strong>hCaptcha</strong>Privacy · Terms</div>
        </div>
        <div id="spa-reg-msg" class="spa-form-msg"></div>
        <button type="submit" class="btn btn-primary btn-block">Register</button>
      </form>
    `;

    $("regForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const u = $("spa-reg-username").value.trim();
      const p1 = $("spa-reg-password").value;
      const p2 = $("spa-reg-confirm").value;
      const msg = $("spa-reg-msg");
      if (u.length < 2) {
        msg.className = "spa-form-msg is-error";
        msg.textContent = "Username must be at least 2 characters.";
        return;
      }
      if (p1 !== p2 || p1.length < 4) {
        msg.className = "spa-form-msg is-error";
        msg.textContent = "Passwords must match (min 4 characters).";
        return;
      }
      if (!$("hcaptchaCheck").checked) {
        msg.className = "spa-form-msg is-error";
        msg.textContent = "Please confirm the captcha box.";
        return;
      }
      showToast("Account registered (local demo)", "success");
      location.hash = "#login";
    });
  }

  // ---------- 3. #highscore ----------
  function renderHighscore() {
    const isDuel = state.hsServer === "1v1" || state.hsServer === "2v2";
    const periods = isDuel
      ? [
          { v: "week", l: "This Week" },
          { v: "month", l: "This Month" },
          { v: "global", l: "Global" }
        ]
      : [
          { v: "today", l: "Today" },
          { v: "week", l: "This Week" },
          { v: "global", l: "Global" }
        ];
    if (!periods.some((p) => p.v === state.hsPeriod)) state.hsPeriod = periods[0].v;

    const allRows = HIGHSCORE_DATA[state.hsServer] || [];
    const perPage = 10;
    const totalPages = Math.max(1, Math.ceil(allRows.length / perPage));
    if (state.hsPage > totalPages) state.hsPage = totalPages;
    const start = (state.hsPage - 1) * perPage;
    const pageRows = allRows.slice(start, start + perPage);

    const rowsHtml = pageRows
      .map((r, i) => {
        const rank = start + i + 1;
        const rankHtml =
          rank <= 3
            ? `<i class="fa fa-trophy hs-trophy-${rank}"></i>`
            : `${rank}.`;
        const rightHtml = isDuel
          ? `<span class="hs-win">${r.wins}</span> / <span class="hs-loss">${r.losses}</span>`
          : `<span>${escapeHtml(r.time)}</span><span class="fi fi-${escapeHtml(r.flag)} hs-flag"></span>`;
        return `
          <div class="spa-score-row ${rank === 1 ? "is-first" : ""}">
            <div class="hs-rank">${rankHtml}</div>
            ${isDuel ? `<span class="status-dot ${r.online ? "is-online" : ""}"></span>` : ""}
            <a class="hs-nick" href="#search_${encodeURIComponent(r.nick)}">${escapeHtml(r.nick)}</a>
            <div class="hs-score">${rightHtml}</div>
          </div>`;
      })
      .join("");

    viewRoot.innerHTML = `
      <div class="spa-breadcrumb"><a href="#home">Bubble.am</a> &raquo; Highscore</div>
      <div class="hs-filters">
        <select id="spa-serverSel" class="form-control">
          <option value="1v1" ${state.hsServer === "1v1" ? "selected" : ""}>1 vs 1</option>
          <option value="2v2" ${state.hsServer === "2v2" ? "selected" : ""}>2 vs 2</option>
          <option value="hardcore" ${state.hsServer === "hardcore" ? "selected" : ""}>Hardcore</option>
          <option value="x5" ${state.hsServer === "x5" ? "selected" : ""}>x5</option>
        </select>
        <select id="spa-periodSel" class="form-control">
          ${periods.map((p) => `<option value="${p.v}" ${state.hsPeriod === p.v ? "selected" : ""}>${p.l}</option>`).join("")}
        </select>
      </div>
      <div class="hs-header">
        <div class="hs-col-rank">#</div>
        <div class="hs-col-nick">Nick</div>
        <div class="hs-col-score">${isDuel ? "Wins" : "Top1"}</div>
      </div>
      <div id="spa-scoreList">${rowsHtml}</div>
      <div id="spa-scorePagination">
        ${state.hsPage > 1 ? `<a href="javascript:void(0)" id="hsPrev">&lt; Prev page</a>` : ""}
        ${state.hsPage < totalPages ? `<a href="javascript:void(0)" id="hsNext">Next page &gt;</a>` : ""}
      </div>
    `;

    $("spa-serverSel").addEventListener("change", (e) => {
      state.hsServer = e.target.value;
      state.hsPage = 1;
      renderHighscore();
    });
    $("spa-periodSel").addEventListener("change", (e) => {
      state.hsPeriod = e.target.value;
      state.hsPage = 1;
      renderHighscore();
    });
    if ($("hsPrev")) $("hsPrev").addEventListener("click", () => { state.hsPage--; renderHighscore(); });
    if ($("hsNext")) $("hsNext").addEventListener("click", () => { state.hsPage++; renderHighscore(); });
  }

  // ---------- 4. #guilds ----------
  function renderGuilds() {
    const query = state.guildsSearch.trim().toLowerCase();
    const list = (query ? GUILDS.filter((g) => g.name.toLowerCase().includes(query)) : [...GUILDS]).sort(
      (a, b) => (b.uptime[state.guildsPeriod]?.hours || 0) - (a.uptime[state.guildsPeriod]?.hours || 0)
    );

    const rowsHtml = list.length
      ? list
          .map((g) => {
            const trendHtml =
              g.trend === "up"
                ? ` <i class="fa fa-arrow-up guild-trend-up"></i>`
                : g.trend === "down"
                ? ` <i class="fa fa-arrow-down guild-trend-down"></i>`
                : "";
            return `
              <div class="guild-row">
                <div class="guild-avatar">${g.avatar ? `<img src="${g.avatar}" alt="${escapeHtml(g.name)}">` : ""}</div>
                <a class="guild-name-link" href="#guild_${g.id}">${escapeHtml(g.name)}${trendHtml}</a>
                <div class="guild-members">${g.members}</div>
                <div class="guild-uptime">${escapeHtml(g.uptime[state.guildsPeriod]?.label || "-")}</div>
              </div>`;
          })
          .join("")
      : `<div class="spa-empty-state">No guilds found.</div>`;

    viewRoot.innerHTML = `
      <div class="spa-breadcrumb"><a href="#home">Bubble.am</a> &raquo; Guilds</div>
      <input id="spa-guildSearch" type="text" class="form-control" placeholder="Search" value="${escapeHtml(state.guildsSearch)}" style="margin-bottom:10px;">
      <div class="uptime-tabs" role="tablist" aria-label="Uptime category">
        <button type="button" class="uptime-tab ${state.guildsPeriod === "week" ? "is-active" : ""}" role="tab" aria-selected="${state.guildsPeriod === "week"}" data-period="week">This Week</button>
        <span class="uptime-sep" aria-hidden="true">|</span>
        <button type="button" class="uptime-tab ${state.guildsPeriod === "month" ? "is-active" : ""}" role="tab" aria-selected="${state.guildsPeriod === "month"}" data-period="month">This Month</button>
        <span class="uptime-sep" aria-hidden="true">|</span>
        <button type="button" class="uptime-tab ${state.guildsPeriod === "global" ? "is-active" : ""}" role="tab" aria-selected="${state.guildsPeriod === "global"}" data-period="global">Global</button>
      </div>
      <div class="guilds-header">
        <div class="col-spacer-avatar"></div>
        <div class="col-name">Guild name</div>
        <div class="col-members">Member</div>
        <div class="col-uptime">Total Uptime</div>
      </div>
      <div id="spa-guildList">${rowsHtml}</div>
      <div class="guilds-create-wrap">
        <a href="javascript:void(0)" id="openCreateGuildBtn">Create new Guild</a>
      </div>
    `;

    const sInput = $("spa-guildSearch");
    sInput.addEventListener("input", (e) => {
      state.guildsSearch = e.target.value;
      const pos = sInput.selectionStart;
      renderGuilds();
      const again = $("spa-guildSearch");
      again.focus();
      again.setSelectionRange(pos, pos);
    });

    viewRoot.querySelectorAll(".uptime-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.guildsPeriod = btn.dataset.period;
        renderGuilds();
      });
    });

    $("openCreateGuildBtn").addEventListener("click", () => {
      if (!getUser()) {
        showToast("Please login first to create a guild", "error");
        state.pendingRoute = "#guilds";
        navigate("#login");
        return;
      }
      $("spa-createGuildMsg").textContent = "";
      $("spa-createGuildForm").reset();
      $("spa-createGuildModal").hidden = false;
    });
  }

  // ---------- 5. #guild_<id> ----------
  function renderGuildDetail(guildId) {
    const guild = GUILDS.find((g) => String(g.id) === String(guildId)) || GUILDS[0];
    const user = getUser();
    const isOwnGuild = user && user.guildId === guild.id;

    let tabBody = "";
    if (state.guildTab === "members") {
      tabBody = `
        <div class="gmember-head">
          <div class="gm-rank">#</div>
          <div class="gm-name">Name</div>
          <div class="gm-lvl">Level</div>
          <div class="gm-dot"></div>
        </div>
        <div id="spa-membersList">
          ${guild.roster
            .map(
              (m) => `
            <div class="spa-member-row ${m.leader ? "is-leader" : ""}">
              <div class="gm-rank">${m.staff ? `<i class="fa-solid fa-crown gm-crown" title="Staff"></i>` : escapeHtml(m.rank)}</div>
              <a class="gm-name ${m.staff ? "is-staff" : ""}" href="#search_${encodeURIComponent(m.name)}">${escapeHtml(m.name)}</a>
              <div class="gm-lvl">${m.level}</div>
              <span class="status-dot ${m.online ? "is-online" : ""}"></span>
            </div>`
            )
            .join("")}
        </div>
        ${isOwnGuild ? `<div class="guild-action-row"><button type="button" id="leaveGuildBtn" class="btn btn-danger">Leave</button></div>` : ""}
      `;
    } else if (state.guildTab === "info") {
      tabBody = `
        <table class="striped-table">
          <tr><td>Points</td><td>${escapeHtml(guild.points)}</td></tr>
          <tr><td>Members</td><td>${guild.members}</td></tr>
          <tr><td>Created</td><td>${escapeHtml(guild.created)}</td></tr>
          <tr><td>Total Uptime</td><td>${escapeHtml(guild.uptime.global.label)}</td></tr>
        </table>
      `;
    } else {
      tabBody = `
        <div id="spa-gStatList">
          ${
            guild.stats.length
              ? guild.stats
                  .map(
                    (s) => `
                <div class="gstat-row">
                  <span class="gstat-date">${escapeHtml(s.date)}</span>
                  <a class="gstat-player" href="#search_${encodeURIComponent(s.player)}">${escapeHtml(s.player)}</a>
                  <span class="gstat-dur">${escapeHtml(s.dur)}</span>
                </div>`
                  )
                  .join("")
              : `<div class="spa-empty-state">No Top 1 records yet</div>`
          }
        </div>
      `;
    }

    viewRoot.innerHTML = `
      <div class="spa-breadcrumb">
        <a href="#home">Bubble.am</a> &raquo; <a href="#guilds">Guilds</a> &raquo; ${escapeHtml(guild.name)}
      </div>
      <div class="guild-detail-head">
        <div id="spa-gAvatar">
          ${guild.avatar ? `<img src="${guild.avatar}" alt="${escapeHtml(guild.name)}">` : ""}
          <span id="spa-gTagOverlay">[${escapeHtml(guild.tag)}]</span>
        </div>
        <div id="spa-gDesc">${escapeHtml(guild.desc)}</div>
      </div>
      <div class="spa-tabs spa-tabs-text" role="tablist" aria-label="Guild sections">
        <button type="button" class="spa-tab-btn ${state.guildTab === "members" ? "is-active" : ""}" role="tab" aria-selected="${state.guildTab === "members"}" data-gtab="members">Members</button>
        <span class="uptime-sep" aria-hidden="true">|</span>
        <button type="button" class="spa-tab-btn ${state.guildTab === "info" ? "is-active" : ""}" role="tab" aria-selected="${state.guildTab === "info"}" data-gtab="info">Info</button>
        <span class="uptime-sep" aria-hidden="true">|</span>
        <button type="button" class="spa-tab-btn ${state.guildTab === "stats" ? "is-active" : ""}" role="tab" aria-selected="${state.guildTab === "stats"}" data-gtab="stats">Statistics</button>
      </div>
      ${tabBody}
    `;

    viewRoot.querySelectorAll("[data-gtab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.guildTab = btn.dataset.gtab;
        renderGuildDetail(guildId);
      });
    });

    const leaveBtn = $("leaveGuildBtn");
    if (leaveBtn) {
      leaveBtn.addEventListener("click", () => {
        showToast(`Left ${guild.name} (local demo)`, "error");
      });
    }
  }

  // ---------- 6. #search_<username> ----------
  function renderSearchProfile(rawName) {
    const name = decodeURIComponent(rawName || "Safiraa");
    const isTall = state.searchTab === "1v1" || state.searchTab === "2v2";
    overlayEl.classList.toggle("spa-route-search-tall", isTall);

    const sampleDuels = [
      { a: name, score: "3 - 1", b: "Vexen", win: true },
      { a: name, score: "1 - 3", b: "Kuro", win: false },
      { a: name, score: "3 - 0", b: "Neko", win: true },
      { a: name, score: "3 - 2", b: "Draxler", win: true },
      { a: name, score: "2 - 3", b: "BangJago", win: false }
    ].filter((d) => {
      if (state.duelResultFilter === "win" && !d.win) return false;
      if (state.duelResultFilter === "loss" && d.win) return false;
      if (state.duelEnemyFilter && !d.b.toLowerCase().includes(state.duelEnemyFilter.toLowerCase())) return false;
      return true;
    });

    let tabBody = "";
    if (state.searchTab === "profile") {
      tabBody = `
        <table class="profile-table">
          <tr><td>Name:</td><td><strong>${escapeHtml(name)}</strong></td></tr>
          <tr><td>Level:</td><td>22</td></tr>
          <tr><td>Points:</td><td>244.50 pts</td></tr>
          <tr><td>Guild:</td><td><a href="#guild_33">LIVE TO KILL</a></td></tr>
          <tr><td>Game:</td><td>9s ago</td></tr>
          <tr><td>Status:</td><td><span class="vip-text">VIP Account</span></td></tr>
        </table>
        <div class="profile-skins">
          <div class="profile-skin-circle" title="Guild skin"><img src="${EMBLEM_LTK}" alt="Guild skin"></div>
          <div class="profile-skin-circle is-vip" title="VIP skin"><img src="${EMBLEM_VIP}" alt="VIP skin"></div>
        </div>
      `;
    } else if (state.searchTab === "top1") {
      tabBody = `
        <div class="match-scroll">
          <div class="spa-match-item"><span>Dec 4, 2026</span><a href="#guild_33"><strong>LIVE TO KILL</strong></a><span>63 min</span></div>
          <div class="spa-match-item"><span>Dec 3, 2026</span><a href="#guild_33"><strong>LIVE TO KILL</strong></a><span>251 min</span></div>
          <div class="spa-match-item"><span>Dec 1, 2026</span><a href="#guild_36"><strong>CIPINANG MUKE GILE</strong></a><span>19 min</span></div>
          <div class="spa-match-item"><span>Nov 29, 2026</span><a href="#guild_33"><strong>LIVE TO KILL</strong></a><span>44 min</span></div>
        </div>
      `;
    } else if (state.searchTab === "2v2") {
      tabBody = `
        <div class="wld-header">
          <span class="wld-w">94</span> / <span class="wld-l">15</span> / <span class="wld-d">3</span> / <span class="wld-t">112</span>
        </div>
        <div class="match-scroll">
          <div class="duel-row"><span class="duel-a">${escapeHtml(name)} + Yuki</span><span class="duel-score">3 - 1</span><span class="duel-b">Kuro + Vexen</span></div>
          <div class="duel-row is-loss"><span class="duel-a">${escapeHtml(name)} + Ares</span><span class="duel-score">1 - 3</span><span class="duel-b">Draxler + Riku</span></div>
          <div class="duel-row"><span class="duel-a">${escapeHtml(name)} + Yuki</span><span class="duel-score">3 - 0</span><span class="duel-b">Neko + Shadow</span></div>
        </div>
      `;
    } else {
      tabBody = `
        <div class="wld-header">
          <span class="wld-w">132</span> / <span class="wld-l">24</span> / <span class="wld-d">5</span> / <span class="wld-t">161</span>
        </div>
        <div class="rank-pill-wrap"><span class="rank-pill">Next rank in: 89 wins</span></div>
        <div class="match-filters">
          <select id="duelResSel">
            <option value="all" ${state.duelResultFilter === "all" ? "selected" : ""}>All Results</option>
            <option value="win" ${state.duelResultFilter === "win" ? "selected" : ""}>Wins</option>
            <option value="loss" ${state.duelResultFilter === "loss" ? "selected" : ""}>Losses</option>
          </select>
          <input id="duelEnemyIn" type="text" placeholder="Enemy" value="${escapeHtml(state.duelEnemyFilter)}">
          <select id="duelTimeSel">
            <option value="all">All Time</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
        <div class="match-scroll">
          ${
            sampleDuels.length
              ? sampleDuels
                  .map(
                    (d) => `
                <div class="duel-row ${d.win ? "" : "is-loss"}">
                  <span class="duel-a">${escapeHtml(d.a)}</span>
                  <span class="duel-score">${escapeHtml(d.score)}</span>
                  <a class="duel-b" href="#search_${encodeURIComponent(d.b)}">${escapeHtml(d.b)}</a>
                </div>`
                  )
                  .join("")
              : `<div class="spa-empty-state">No matches found</div>`
          }
        </div>
      `;
    }

    viewRoot.innerHTML = `
      <div class="spa-breadcrumb"><a href="#home">Bubble.am</a> &raquo; Search &raquo; ${escapeHtml(name)}</div>
      <div class="spa-tabs">
        <button type="button" class="spa-tab-btn ${state.searchTab === "profile" ? "is-active" : ""}" data-stab="profile">Profile</button>
        <button type="button" class="spa-tab-btn ${state.searchTab === "top1" ? "is-active" : ""}" data-stab="top1">Top 1</button>
        <button type="button" class="spa-tab-btn ${state.searchTab === "2v2" ? "is-active" : ""}" data-stab="2v2">2 vs 2</button>
        <button type="button" class="spa-tab-btn ${state.searchTab === "1v1" ? "is-active" : ""}" data-stab="1v1">1 vs 1</button>
      </div>
      ${tabBody}
      <form id="profileSearchForm" class="spa-search-row">
        <input id="spa-searchInput" type="text" class="form-control" placeholder="Search" autocomplete="off">
        <button type="submit" class="btn" aria-label="Search player"><i class="fa fa-magnifying-glass"></i></button>
      </form>
    `;

    viewRoot.querySelectorAll("[data-stab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.searchTab = btn.dataset.stab;
        renderSearchProfile(rawName);
      });
    });

    if ($("duelResSel")) {
      $("duelResSel").addEventListener("change", (e) => {
        state.duelResultFilter = e.target.value;
        renderSearchProfile(rawName);
      });
    }
    if ($("duelEnemyIn")) {
      $("duelEnemyIn").addEventListener("input", (e) => {
        state.duelEnemyFilter = e.target.value;
        renderSearchProfile(rawName);
        $("duelEnemyIn").focus();
      });
    }

    $("profileSearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = $("spa-searchInput").value.trim();
      if (q) location.hash = `#search_${encodeURIComponent(q)}`;
    });
  }

  // ---------- 7. #account, #password, #skin, #skin-vip ----------
  function renderAccount() {
    const user = getUser();
    if (!user) {
      location.hash = "#login";
      return;
    }

    const statusRow =
      user.tier === "vip"
        ? `<tr><td>Status:</td><td><span class="vip-text">VIP Account</span></td></tr>`
        : `<tr><td>Account:</td><td><span class="premium-text">Premium</span> ${escapeHtml(user.tierNote)}</td></tr>`;

    const skinThumbs = [
      user.skins.guild ? { k: "guild", src: user.skins.guild, title: "Guild skin" } : null,
      user.skins.vip ? { k: "vip", src: user.skins.vip, title: "VIP skin" } : null,
      user.skins.personal ? { k: "personal", src: user.skins.personal, title: "Personal skin" } : null
    ].filter(Boolean);

    viewRoot.innerHTML = `
      <div class="spa-breadcrumb"><a href="#home">Bubble.am</a> &raquo; Account</div>
      <div class="acc-subnav">
        <strong>Account information</strong> |
        <a href="#password">Password</a> |
        <a href="javascript:void(0)" id="accLogoutLink">Logout</a>
      </div>
      <hr>
      <table class="profile-table">
        ${statusRow}
        <tr>
          <td>Name:</td>
          <td>
            <div class="acc-color-wrap">
              <span>${escapeHtml(user.username)}</span>
              <div id="spa-colorDot" style="background:${user.color}" title="Change cell color"></div>
            </div>
            ${
              state.colorPickerOpen
                ? `<div class="acc-color-list">
                    ${COLORS.map((c) => `<div class="spa-colorOption ${user.color === c ? "is-selected" : ""}" data-color="${c}" style="background:${c}"></div>`).join("")}
                  </div>`
                : ""
            }
          </td>
        </tr>
        <tr>
          <td>Skin:</td>
          <td>
            <div style="display:flex; gap:8px;">
              ${skinThumbs
                .map(
                  (s) => `
                <div class="acc-skin-thumb ${user.activeSkin === s.k ? "" : "is-inactive"}" data-skin-key="${s.k}" title="${s.title}" style="border-color:${user.activeSkin === s.k ? "#4a9eff" : "#ddd"}; cursor:pointer;">
                  <img src="${s.src}" alt="${s.title}">
                </div>`
                )
                .join("")}
            </div>
          </td>
        </tr>
        <tr><td>Level:</td><td>${user.level}</td></tr>
        <tr><td>Points:</td><td>${escapeHtml(user.points)}</td></tr>
        <tr><td>Guild:</td><td><a href="#guild_${user.guildId}">${escapeHtml(user.guildName)}</a></td></tr>
        <tr><td>Email:</td><td><a href="mailto:${escapeHtml(user.email)}">${escapeHtml(user.email)}</a></td></tr>
        <tr><td>Last login:</td><td>${escapeHtml(user.lastLogin)}</td></tr>
      </table>

      <div class="acc-actions">
        ${
          state.uploadOptionsOpen
            ? `
          <div class="acc-upload-row">
            <button type="button" id="goVipSkinBtn" class="btn btn-vip">&#9733; VIP Double Skin<span>(VIP members only)</span></button>
            <button type="button" id="goNormalSkinBtn" class="btn btn-gold">Normal Skin<span>(150 points)</span></button>
          </div>
          <div style="text-align:center;"><a href="javascript:void(0)" id="cancelUploadOpts" style="font-size:12px; color:#888;">Cancel</a></div>`
            : `<button type="button" id="openUploadOptsBtn" class="btn btn-gold btn-block">Upload your skin</button>`
        }
        <a href="./index.html" class="btn btn-default btn-block">Set Chat Effect</a>
        <div id="accErrMsg" class="spa-form-msg is-error"></div>
      </div>
    `;

    $("accLogoutLink").addEventListener("click", () => {
      currentUserKey = "guest";
      syncDemoBar();
      showToast("Logged out", "");
      location.hash = "#home";
    });

    $("spa-colorDot").addEventListener("click", () => {
      state.colorPickerOpen = !state.colorPickerOpen;
      renderAccount();
    });

    viewRoot.querySelectorAll("[data-color]").forEach((dot) => {
      dot.addEventListener("click", () => {
        user.color = dot.dataset.color;
        state.colorPickerOpen = false;
        showToast("Cell color updated", "success");
        renderAccount();
      });
    });

    viewRoot.querySelectorAll("[data-skin-key]").forEach((box) => {
      box.addEventListener("click", () => {
        user.activeSkin = box.dataset.skinKey;
        showToast(`Active skin: ${box.title}`, "success");
        renderAccount();
      });
    });

    if ($("openUploadOptsBtn")) {
      $("openUploadOptsBtn").addEventListener("click", () => {
        state.uploadOptionsOpen = true;
        renderAccount();
      });
    }
    if ($("cancelUploadOpts")) {
      $("cancelUploadOpts").addEventListener("click", () => {
        state.uploadOptionsOpen = false;
        renderAccount();
      });
    }
    if ($("goNormalSkinBtn")) {
      $("goNormalSkinBtn").addEventListener("click", () => {
        state.uploadOptionsOpen = false;
        spaGoToSkin("normal");
      });
    }
    if ($("goVipSkinBtn")) {
      $("goVipSkinBtn").addEventListener("click", () => {
        if (user.tier !== "vip") {
          $("accErrMsg").textContent = "VIP Double Skin is only available for VIP accounts.";
          return;
        }
        state.uploadOptionsOpen = false;
        spaGoToSkin("vip");
      });
    }
  }

  function renderPassword() {
    if (!getUser()) { location.hash = "#login"; return; }
    viewRoot.innerHTML = `
      <div class="spa-breadcrumb"><a href="#home">Bubble.am</a> &raquo; <a href="#account">Account</a> &raquo; Password</div>
      <div style="text-align:center; font-weight:700; margin:14px 0 12px;">Change Password</div>
      <form id="pwForm" class="auth-form">
        <input type="password" id="pwCurr" class="form-control" placeholder="Current Password" required>
        <input type="password" id="pwNew" class="form-control" placeholder="New Password" required>
        <input type="password" id="pwConfirm" class="form-control" placeholder="Confirm New Password" required>
        <div id="pwMsg" class="spa-form-msg"></div>
        <button type="submit" class="btn btn-primary btn-block">Change Password</button>
      </form>
    `;
    $("pwForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if ($("pwNew").value !== $("pwConfirm").value) {
        $("pwMsg").className = "spa-form-msg is-error";
        $("pwMsg").textContent = "New passwords do not match.";
        return;
      }
      $("pwMsg").className = "spa-form-msg is-success";
      $("pwMsg").textContent = "Password changed (local demo).";
      $("pwForm").reset();
    });
  }

  function renderSkinUpload(isVip) {
    const user = getUser();
    if (!user) { location.hash = "#login"; return; }
    const title = isVip ? "Upload VIP Double Skin" : "Upload Skin";
    const btnText = isVip ? "Upgrade Double Skin" : "Upload Skin";
    const previewLabel = isVip ? "VIP Skin" : user.username;

    viewRoot.innerHTML = `
      <div class="spa-breadcrumb">
        <a href="#home">Bubble.am</a> &raquo; <a href="#account">Account</a> &raquo; ${title}
      </div>
      <div style="font-weight:700; margin-bottom:12px;">${title}</div>
      <input type="file" id="spa-skinFile" accept=".png" class="form-control" style="margin-bottom:4px;">
      <div style="font-size:12px; color:#aaa; margin-bottom:12px;">Only PNG, max 200KB</div>
      <div class="skin-preview-circle" id="skinPreviewCircle">
        <img id="skinPreviewImg" alt="" hidden>
        <span class="skin-preview-nick">${escapeHtml(previewLabel)}</span>
      </div>
      <div id="spa-uploadMsg" class="spa-form-msg"></div>
      <button type="button" id="doSkinUploadBtn" class="btn btn-gold btn-block" style="margin-bottom:8px;">${btnText}</button>
      <a href="#account" class="btn btn-default btn-block">Back</a>
    `;

    let chosenDataUrl = "";
    $("spa-skinFile").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        chosenDataUrl = String(reader.result || "");
        const img = $("skinPreviewImg");
        img.src = chosenDataUrl;
        img.hidden = false;
      };
      reader.readAsDataURL(file);
    });

    $("doSkinUploadBtn").addEventListener("click", () => {
      if (!chosenDataUrl) {
        $("spa-uploadMsg").className = "spa-form-msg is-error";
        $("spa-uploadMsg").textContent = "Please choose a PNG file first.";
        return;
      }
      if (isVip) user.skins.vip = chosenDataUrl;
      else user.skins.personal = chosenDataUrl;
      showToast(`${title} saved locally`, "success");
      location.hash = "#account";
    });
  }

  // ---------- 8. #friends & #notifications ----------
  function renderFriends() {
    const user = getUser();
    if (!user) { location.hash = "#login"; return; }

    viewRoot.innerHTML = `
      <div class="spa-breadcrumb"><a href="#home">Bubble.am</a> &raquo; Friends</div>
      <div class="spa-section-head">
        <span class="spa-section-title">Friends</span>
        <a href="javascript:void(0)" id="refreshFriendsBtn" title="Refresh"><i class="fa fa-refresh"></i></a>
      </div>
      <div class="spa-friend-addbtn">
        <a href="javascript:void(0)" id="openAddFriendBtn"><i class="fa fa-user-plus"></i> Add Friend</a>
      </div>
      <div id="spa-friendList" class="spa-friend-list-box">
        ${
          user.friends.length
            ? user.friends
                .map(
                  (f, idx) => `
              <div class="friend-row">
                <div class="spa-friend-avatar">${escapeHtml(f.name[0].toUpperCase())}</div>
                <div class="spa-friend-info">
                  <a class="spa-friend-name" href="#search_${encodeURIComponent(f.name)}">${escapeHtml(f.name)}</a>
                  <span class="spa-friend-sub">${f.online ? "Online" : "Offline"}</span>
                </div>
                <span class="spa-friend-tag">${escapeHtml(f.tag)}</span>
                <span class="status-dot ${f.online ? "is-online" : ""}"></span>
                <button type="button" class="friend-remove-btn" data-remove-friend="${idx}" title="Remove"><i class="fa fa-times"></i></button>
              </div>`
                )
                .join("")
            : `<div class="spa-empty-state">No friends yet</div>`
        }
      </div>
    `;

    $("refreshFriendsBtn").addEventListener("click", () => showToast("Friends list refreshed", ""));
    $("openAddFriendBtn").addEventListener("click", () => {
      $("spa-addFriendMsg").textContent = "";
      $("spa-addFriendInput").value = "";
      $("spa-addFriendModal").hidden = false;
      $("spa-addFriendInput").focus();
    });
    viewRoot.querySelectorAll("[data-remove-friend]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.removeFriend);
        const removed = user.friends.splice(idx, 1)[0];
        if (removed) showToast(`Removed ${removed.name}`, "");
        renderFriends();
      });
    });
  }

  function renderNotifications() {
    const count = state.notifications.length;
    viewRoot.innerHTML = `
      <div class="spa-breadcrumb"><a href="#home">Bubble.am</a> &raquo; Notifications</div>
      <div class="spa-section-head">
        <span class="spa-section-title">
          Notifications
          ${count ? `<span class="spa-notif-badge">${count}</span>` : ""}
        </span>
        ${count ? `<a href="javascript:void(0)" id="clearNotifBtn" style="font-size:12px;">Clear all</a>` : ""}
      </div>
      <div id="spa-notifList">
        ${
          count
            ? state.notifications
                .map(
                  (n) => `
              <div class="spa-notif-item">
                ${escapeHtml(n.text)}
                <span class="spa-notif-time">${escapeHtml(n.time)}</span>
              </div>`
                )
                .join("")
            : `<div class="spa-empty-state">No notifications yet</div>`
        }
      </div>
    `;

    if ($("clearNotifBtn")) {
      $("clearNotifBtn").addEventListener("click", () => {
        state.notifications = [];
        renderNotifications();
      });
    }
  }

  // ---------- Modals Wiring ----------
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $(btn.dataset.closeModal).hidden = true;
    });
  });

  document.querySelectorAll(".spa-modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
  });

  $("spa-addFriendForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const user = getUser();
    const name = $("spa-addFriendInput").value.trim();
    if (!user || name.length < 2) {
      $("spa-addFriendMsg").className = "spa-form-msg is-error";
      $("spa-addFriendMsg").textContent = "Enter a valid username.";
      return;
    }
    user.friends.unshift({ name, tag: "NEW", online: true, color: "#337ab7" });
    $("spa-addFriendModal").hidden = true;
    showToast(`Added ${name} as a friend`, "success");
    if (getRoute().name === "friends") renderFriends();
    renderFriendPanel();
  });

  $("spa-createGuildForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const tag = $("spa-gTag").value.trim().toUpperCase() || "NEW";
    const name = $("spa-gName").value.trim();
    if (name.length < 2) {
      $("spa-createGuildMsg").className = "spa-form-msg is-error";
      $("spa-createGuildMsg").textContent = "Guild name must be at least 2 characters.";
      return;
    }
    const newGuild = {
      id: Date.now(),
      tag,
      name,
      trend: "up",
      members: 1,
      desc: "Newly created Bubble.am guild.",
      points: "0 / 500",
      created: "December 5, 2026",
      uptime: {
        week: { label: "1m", hours: 0.02 },
        month: { label: "1m", hours: 0.02 },
        global: { label: "1m", hours: 0.02 }
      },
      avatar: "",
      roster: [{ rank: "Leader", name: getUser().username, level: getUser().level, online: true, leader: true }],
      stats: []
    };
    GUILDS.unshift(newGuild);
    $("spa-createGuildModal").hidden = true;
    showToast(`Guild "${name}" created`, "success");
    if (getRoute().name === "guilds") renderGuilds();
  });

  // ---------- bubleam.site-compatible Hash Router ----------
  const PROTECTED_ROUTES = new Set(["account", "password", "skin", "friends"]);
  const GUEST_ONLY_ROUTES = new Set(["login", "register"]);

  function navigate(hash) {
    const clean = hash.startsWith("#") ? hash : `#${hash}`;
    if (location.hash === clean) {
      renderRoute();
    } else {
      location.hash = clean;
    }
  }

  function spaGoToSkin(mode) {
    const user = getUser();
    if (!user) {
      state.pendingRoute = "#skin";
      navigate("#login");
      return;
    }
    if (mode === "vip" && user.tier !== "vip") {
      showToast("VIP Double Skin is only available for VIP accounts.", "error");
      return;
    }
    state.skinUploadMode = mode === "vip" ? "vip" : "normal";
    try { sessionStorage.setItem("bubbleam.skinMode", state.skinUploadMode); } catch {}
    navigate("#skin");
  }
  window.spaGoToSkin = spaGoToSkin;

  function parseRoute(rawHash) {
    // Support bubleam.site's `?#route` and `#route` formats, trim trailing slash
    const cleaned = String(rawHash || "")
      .replace(/^\??#?\/?/, "")
      .replace(/\/+$/, "");
    if (!cleaned) return { name: "home", raw: "#home" };

    const lower = cleaned.toLowerCase();
    if (lower === "home") return { name: "home", raw: "#home" };
    if (lower === "login") return { name: "login", raw: "#login" };
    if (lower === "register") return { name: "register", raw: "#register" };
    if (lower === "highscore") return { name: "highscore", raw: "#highscore" };
    if (lower === "guilds") return { name: "guilds", raw: "#guilds" };
    if (lower === "guild") {
      const user = getUser();
      return user
        ? { name: "guild", param: String(user.guildId), raw: `#guild_${user.guildId}` }
        : { name: "guilds", raw: "#guilds" };
    }
    if (lower.startsWith("guild_")) {
      const id = cleaned.slice(6);
      return id ? { name: "guild", param: id, raw: `#guild_${id}` } : { name: "guilds", raw: "#guilds" };
    }
    if (lower === "search") {
      const user = getUser();
      const fallback = user ? user.username : "Safiraa";
      return { name: "search", param: encodeURIComponent(fallback), raw: `#search_${encodeURIComponent(fallback)}` };
    }
    if (lower.startsWith("search_")) {
      const target = cleaned.slice(7);
      return { name: "search", param: target || "Safiraa", raw: `#search_${target || "Safiraa"}` };
    }
    if (lower === "account") return { name: "account", raw: "#account" };
    if (lower === "password") return { name: "password", raw: "#password" };
    if (lower === "skin") return { name: "skin", raw: "#skin" };
    if (lower === "skin-vip") {
      state.skinUploadMode = "vip";
      try { sessionStorage.setItem("bubbleam.skinMode", "vip"); } catch {}
      return { name: "skin", raw: "#skin" };
    }
    if (lower === "friends") return { name: "friends", raw: "#friends" };
    if (lower === "notifications") return { name: "notifications", raw: "#notifications" };
    return { name: "home", raw: "#home" };
  }

  function getRoute() {
    return parseRoute(location.hash);
  }

  function updateDocumentTitle(route) {
    const titles = {
      home: "Bubble.am",
      login: "Bubble.am – Login",
      register: "Bubble.am – Register",
      highscore: "Bubble.am – Highscore",
      guilds: "Bubble.am – Guilds",
      account: "Bubble.am – Account",
      password: "Bubble.am – Password",
      skin: state.skinUploadMode === "vip" ? "Bubble.am – Upload VIP Double Skin" : "Bubble.am – Upload Skin",
      friends: "Bubble.am – Friends",
      notifications: "Bubble.am – Notifications"
    };
    if (route.name === "guild") {
      const g = GUILDS.find((x) => String(x.id) === String(route.param));
      document.title = g ? `Bubble.am – ${g.name}` : "Bubble.am – Guild";
    } else if (route.name === "search") {
      document.title = `Bubble.am – ${decodeURIComponent(route.param || "Search")}`;
    } else {
      document.title = titles[route.name] || "Bubble.am";
    }
  }

  function closeOverlaysOnRouteChange() {
    document.querySelectorAll(".spa-modal-backdrop").forEach((m) => { m.hidden = true; });
    const cDrop = $("communityDropdown");
    if (cDrop) cDrop.classList.remove("is-open");
    dialogEl.scrollTop = 0;
    const spaContent = $("spa-content");
    if (spaContent) spaContent.scrollTop = 0;
  }

  function renderRoute() {
    const route = getRoute();
    const user = getUser();

    // Auth guards matching bubleam.site behavior
    if (PROTECTED_ROUTES.has(route.name) && !user) {
      state.pendingRoute = route.raw;
      if (location.hash !== "#login") {
        location.hash = "#login";
        return;
      }
    }
    if (GUEST_ONLY_ROUTES.has(route.name) && user) {
      navigate("#account");
      return;
    }

    // Reset sub-view state when switching target entity or leaving account
    if (route.name !== "account") {
      state.uploadOptionsOpen = false;
      state.colorPickerOpen = false;
    }
    if (route.name === "guild" && state.activeGuildId !== route.param) {
      state.activeGuildId = route.param;
      state.guildTab = "members";
    }
    if (route.name === "search" && state.activeSearchName !== route.param) {
      state.activeSearchName = route.param;
      state.searchTab = "profile";
    }

    closeOverlaysOnRouteChange();
    overlayEl.className = `spa-route-${route.name}`;
    dialogEl.classList.remove("settings-open");
    friendPanelEl.hidden = true;
    updateDocumentTitle(route);
    renderFooter();

    switch (route.name) {
      case "home": renderHome(); break;
      case "login": renderLogin(); break;
      case "register": renderRegister(); break;
      case "highscore": renderHighscore(); break;
      case "guilds": renderGuilds(); break;
      case "guild": renderGuildDetail(route.param); break;
      case "search": renderSearchProfile(route.param); break;
      case "account": renderAccount(); break;
      case "password": renderPassword(); break;
      case "skin": {
        const isVip = state.skinUploadMode === "vip" && user && user.tier === "vip";
        renderSkinUpload(isVip);
        break;
      }
      case "friends": renderFriends(); break;
      case "notifications": renderNotifications(); break;
      default: renderHome();
    }
  }

  // Demo account switcher bar
  function syncDemoBar() {
    document.querySelectorAll("[data-demo-user]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.demoUser === currentUserKey);
    });
  }

  document.querySelectorAll("[data-demo-user]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentUserKey = btn.dataset.demoUser;
      state.uploadOptionsOpen = false;
      state.colorPickerOpen = false;
      syncDemoBar();
      renderRoute();
      const u = getUser();
      showToast(u ? `Switched to ${u.username}` : "Switched to Guest", "");
    });
  });

  window.addEventListener("hashchange", renderRoute);
  syncDemoBar();
  renderRoute();
})();
