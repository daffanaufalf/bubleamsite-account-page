// Bubble.am Guilds directory (local UI duplicate of bubleam.site/?#guilds)
(() => {
  const $ = (id) => document.getElementById(id);

  // Offline SVG emblems for top guilds so avatars match the live look without external image requests
  const EMBLEM_ALWAYS_ON_TOP =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">
        <defs>
          <radialGradient id="g1" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="#3a3a3a"/>
            <stop offset="100%" stop-color="#0d0d0d"/>
          </radialGradient>
        </defs>
        <circle cx="36" cy="36" r="36" fill="url(#g1)"/>
        <path d="M18 46 L24 24 L31 35 L36 20 L41 35 L48 24 L54 46 Z" fill="#e6e6e6"/>
        <rect x="20" y="48" width="32" height="5" rx="2" fill="#bdbdbd"/>
      </svg>`
    );

  const EMBLEM_PONDOK_GEDE =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r="36" fill="#181818"/>
        <circle cx="36" cy="36" r="31" fill="none" stroke="#d4d4d4" stroke-width="2"/>
        <text x="36" y="33" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-size="11" font-weight="bold">PONDOK</text>
        <text x="36" y="47" text-anchor="middle" fill="#cccccc" font-family="Arial,sans-serif" font-size="11" font-weight="bold">GEDE</text>
      </svg>`
    );

  // Initial guilds dataset with uptime metrics per category (week / month / global)
  const INITIAL_GUILDS = [
    { id: 2004, name: "Always on top", trend: "up", members: 47, uptime: { week: { label: "6d 18h", hours: 162 }, month: { label: "27d 12h", hours: 660 }, global: { label: "75d", hours: 1800 } }, avatar: EMBLEM_ALWAYS_ON_TOP },
    { id: 2011, name: "PONDOK GEDE", trend: "down", members: 159, uptime: { week: { label: "5d 20h", hours: 140 }, month: { label: "25d 6h", hours: 606 }, global: { label: "47d", hours: 1128 } }, avatar: EMBLEM_PONDOK_GEDE },
    { id: 1802, name: "CIPINANG MUKE GILE", trend: "up", members: 153, uptime: { week: { label: "6d 9h", hours: 153 }, month: { label: "28d 4h", hours: 676 }, global: { label: "236d", hours: 5664 } }, avatar: "" },
    { id: 1805, name: "LIVE TO KILL", trend: "down", members: 171, uptime: { week: { label: "6d 2h", hours: 146 }, month: { label: "26d 18h", hours: 642 }, global: { label: "236d", hours: 5660 } }, avatar: "" },
    { id: 2140, name: "Rastaa", trend: "up", members: 6, uptime: { week: { label: "4d 12h", hours: 108 }, month: { label: "7d", hours: 168 }, global: { label: "7d", hours: 168 } }, avatar: "" },
    { id: 2142, name: "MADE W!TH LOVE", trend: "up", members: 3, uptime: { week: { label: "3d 16h", hours: 88 }, month: { label: "7d", hours: 168 }, global: { label: "7d", hours: 168 } }, avatar: "" },
    { id: 1960, name: "FIGHT CLUBS", trend: "down", members: 82, uptime: { week: { label: "5d 4h", hours: 124 }, month: { label: "22d 10h", hours: 538 }, global: { label: "96d", hours: 2304 } }, avatar: "" },
    { id: 2155, name: "Tikus Kantor", trend: "up", members: 6, uptime: { week: { label: "2d 22h", hours: 70 }, month: { label: "3d", hours: 72 }, global: { label: "3d", hours: 72 } }, avatar: "" },
    { id: 1912, name: "BUBBLE LEGENDS", trend: "up", members: 64, uptime: { week: { label: "5d 14h", hours: 134 }, month: { label: "24d 8h", hours: 584 }, global: { label: "142d", hours: 3408 } }, avatar: "" },
    { id: 1988, name: "SHADOW REAPER", trend: "down", members: 39, uptime: { week: { label: "4d 6h", hours: 102 }, month: { label: "19d 12h", hours: 468 }, global: { label: "84d", hours: 2016 } }, avatar: "" },
    { id: 2033, name: "NO MERCY", trend: "", members: 28, uptime: { week: { label: "3d 8h", hours: 80 }, month: { label: "16d 4h", hours: 388 }, global: { label: "61d", hours: 1464 } }, avatar: "" },
    { id: 2075, name: "GARUDA TEAM", trend: "up", members: 52, uptime: { week: { label: "6d 11h", hours: 155 }, month: { label: "23d 16h", hours: 568 }, global: { label: "39d", hours: 936 } }, avatar: "" },
    { id: 2091, name: "DARK PHANTOM", trend: "down", members: 19, uptime: { week: { label: "2d 18h", hours: 66 }, month: { label: "14d 2h", hours: 338 }, global: { label: "29d", hours: 696 } }, avatar: "" },
    { id: 2104, name: "INDONESIA PRO", trend: "up", members: 94, uptime: { week: { label: "6d 15h", hours: 159 }, month: { label: "21d 14h", hours: 518 }, global: { label: "22d", hours: 528 } }, avatar: "" },
    { id: 2118, name: "SILENT KILLER", trend: "", members: 14, uptime: { week: { label: "2d 4h", hours: 52 }, month: { label: "11d 6h", hours: 270 }, global: { label: "15d", hours: 360 } }, avatar: "" },
    { id: 2129, name: "NIGHT OWLS", trend: "up", members: 23, uptime: { week: { label: "3d 20h", hours: 92 }, month: { label: "10d 18h", hours: 258 }, global: { label: "11d", hours: 264 } }, avatar: "" },
    { id: 2148, name: "STARLIGHT", trend: "down", members: 11, uptime: { week: { label: "4d 2h", hours: 98 }, month: { label: "5d", hours: 120 }, global: { label: "5d", hours: 120 } }, avatar: "" },
    { id: 2161, name: "ALPHA SQUAD", trend: "", members: 9, uptime: { week: { label: "1d 20h", hours: 44 }, month: { label: "2d", hours: 48 }, global: { label: "2d", hours: 48 } }, avatar: "" },
    { id: 2168, name: "NEW ERA", trend: "up", members: 5, uptime: { week: { label: "1d", hours: 24 }, month: { label: "1d", hours: 24 }, global: { label: "1d", hours: 24 } }, avatar: "" },
    { id: 2172, name: "HYPER NOVA", trend: "", members: 4, uptime: { week: { label: "8h", hours: 8 }, month: { label: "8h", hours: 8 }, global: { label: "8h", hours: 8 } }, avatar: "" },
    { id: 2175, name: "CYBER CLAN", trend: "up", members: 2, uptime: { week: { label: "7h", hours: 7 }, month: { label: "7h", hours: 7 }, global: { label: "7h", hours: 7 } }, avatar: "" }
  ];

  const STORAGE_KEY = "bubbleam.guilds.custom.v1";

  function normalizeGuild(g) {
    if (g && g.uptime && g.uptime.week && g.uptime.month && g.uptime.global) return g;
    const label = (g && g.age) || "1m";
    return {
      ...g,
      uptime: {
        week: { label, hours: 0 },
        month: { label, hours: 0 },
        global: { label, hours: 0 }
      }
    };
  }

  function loadCustomGuilds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(parsed) ? parsed.map(normalizeGuild) : [];
    } catch {
      return [];
    }
  }

  function saveCustomGuilds(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  let guilds = [...loadCustomGuilds(), ...INITIAL_GUILDS];
  let activePeriod = "global";

  const listEl = $("spa-guildList");
  const searchEl = $("spa-guildSearch");
  const tabButtons = document.querySelectorAll(".uptime-tab");
  const communityBtn = $("communityBtn_spaFooterContainer");
  const communityDropdown = $("communityDropdown_spaFooterContainer");
  const createLink = $("spa-createGuildLink");
  const aboutLink = $("aboutLink");

  const createModal = $("spa-createGuildModal");
  const createForm = $("spa-createGuildForm");
  const createClose = $("spa-createClose");
  const createCancel = $("spa-createCancel");
  const newGuildInput = $("spa-newGuildName");
  const createStatus = $("spa-createStatus");

  function renderGuilds(filterText = "") {
    const query = filterText.trim().toLowerCase();
    const filtered = (query
      ? guilds.filter((g) => g.name.toLowerCase().includes(query))
      : [...guilds]
    ).sort((a, b) => {
      const aHours = (a.uptime && a.uptime[activePeriod] && a.uptime[activePeriod].hours) || 0;
      const bHours = (b.uptime && b.uptime[activePeriod] && b.uptime[activePeriod].hours) || 0;
      return bHours - aHours;
    });

    listEl.innerHTML = "";

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "guilds-empty";
      empty.textContent = "No guilds found.";
      listEl.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();

    filtered.forEach((guild) => {
      const row = document.createElement("div");
      row.className = "guild-row";
      row.setAttribute("role", "listitem");

      // Avatar circle
      const avatarWrap = document.createElement("div");
      avatarWrap.className = "guild-avatar";
      if (guild.avatar) {
        const img = document.createElement("img");
        img.src = guild.avatar;
        img.alt = guild.name;
        avatarWrap.appendChild(img);
      }

      // Guild name link + trend arrow
      const link = document.createElement("a");
      link.className = "guild-name-link";
      link.href = `./client.html#guild_${guild.id}`;
      link.textContent = guild.name;

      if (guild.trend === "up" || guild.trend === "down") {
        link.appendChild(document.createTextNode(" "));
        const icon = document.createElement("i");
        icon.className =
          guild.trend === "up"
            ? "fa fa-arrow-up guild-trend-up"
            : "fa fa-arrow-down guild-trend-down";
        icon.setAttribute("aria-hidden", "true");
        link.appendChild(icon);
      }

      // Member count
      const membersEl = document.createElement("div");
      membersEl.className = "guild-members";
      membersEl.textContent = String(guild.members);

      // Total uptime for active category
      const uptimeEl = document.createElement("div");
      uptimeEl.className = "guild-uptime";
      const metric = guild.uptime && guild.uptime[activePeriod];
      uptimeEl.textContent = metric ? metric.label : "-";

      row.appendChild(avatarWrap);
      row.appendChild(link);
      row.appendChild(membersEl);
      row.appendChild(uptimeEl);
      fragment.appendChild(row);
    });

    listEl.appendChild(fragment);
  }

  // Uptime category tabs (This Week / This Month / Global)
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const period = btn.dataset.period;
      if (!period || period === activePeriod) return;
      activePeriod = period;
      tabButtons.forEach((b) => {
        const active = b.dataset.period === activePeriod;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderGuilds(searchEl.value);
    });
  });

  // Live search filter
  searchEl.addEventListener("input", () => {
    renderGuilds(searchEl.value);
  });

  // Footer Community dropdown toggle
  communityBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    communityDropdown.classList.toggle("is-open");
  });

  document.addEventListener("click", (e) => {
    if (!communityDropdown.contains(e.target) && e.target !== communityBtn) {
      communityDropdown.classList.remove("is-open");
    }
  });

  // Footer About link (matches live bubleam.site alert)
  aboutLink.addEventListener("click", (e) => {
    e.preventDefault();
    alert("Discord : @jullkidss");
  });

  // Create new Guild modal
  function openCreateModal() {
    createStatus.textContent = "";
    newGuildInput.value = "";
    createModal.hidden = false;
    newGuildInput.focus();
  }

  function closeCreateModal() {
    createModal.hidden = true;
  }

  createLink.addEventListener("click", (e) => {
    e.preventDefault();
    openCreateModal();
  });

  createClose.addEventListener("click", closeCreateModal);
  createCancel.addEventListener("click", closeCreateModal);
  createModal.addEventListener("click", (e) => {
    if (e.target === createModal) closeCreateModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !createModal.hidden) closeCreateModal();
  });

  createForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = newGuildInput.value.trim();
    if (name.length < 2) {
      createStatus.textContent = "Guild name must be at least 2 characters.";
      return;
    }
    const exists = guilds.some((g) => g.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      createStatus.textContent = "A guild with that name already exists.";
      return;
    }

    const custom = loadCustomGuilds();
    const newGuild = {
      id: Date.now(),
      name,
      trend: "up",
      members: 1,
      uptime: {
        week: { label: "1m", hours: 0.02 },
        month: { label: "1m", hours: 0.02 },
        global: { label: "1m", hours: 0.02 }
      },
      avatar: ""
    };
    custom.unshift(newGuild);
    saveCustomGuilds(custom);
    guilds = [...custom, ...INITIAL_GUILDS];
    renderGuilds(searchEl.value);
    closeCreateModal();
  });

  // Initial render
  renderGuilds();
})();
