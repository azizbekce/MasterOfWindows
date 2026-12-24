/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Shared Namespace, Icons, Storage & Uzbek Search Normalizer
   Privacy note: NO keystroke logging or sensitive data collection ever occurs.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = (window.WinUstasi = window.WinUstasi || {});
  WU.DATA = WU.DATA || {};
  WU.ENGINE = WU.ENGINE || {};
  WU.VIEWS = WU.VIEWS || {};

  WU.esc = function (str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  WU.normSearch = function (s) {
    return String(s || "")
      .toLowerCase()
      .replace(/sh|ş/g, "s")
      .replace(/ch|ç/g, "c")
      .replace(/[oöõ][‘’'`]?/g, "o")
      .replace(/[gğ][‘’'`]?/g, "g")
      .replace(/[‘’'`]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  };

  const STORE_KEY = "win_ustasi_state_v1";
  const DEFAULT_STATE = {
    theme: "light",
    fontScale: 1,
    animMode: "full", // full | reduced | off
    soundOn: true,
    projector: false,
    lastPage: 2,
    bookmarks: [],
    notes: "",
    checklist: {},
    completedExercises: {},
    srs: {}, // { [itemId]: { status, reps, intervalDays, nextReview, mistakes, correct } }
  };

  WU.loadState = function () {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return Object.assign({}, DEFAULT_STATE);
      return Object.assign({}, DEFAULT_STATE, JSON.parse(raw));
    } catch (_) {
      return Object.assign({}, DEFAULT_STATE);
    }
  };

  WU.state = WU.loadState();

  WU.saveState = function () {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(WU.state));
    } catch (_) {
      // Ignore quota/privacy mode failures
    }
  };

  WU.toast = function (msg) {
    const host = document.getElementById("toast-container");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => { el.remove(); }, 2800);
  };

  WU.safetyBadge = function (safety) {
    const lvl = (typeof safety === "string" ? safety : (safety && safety.level)) || "safe";
    if (lvl === "danger") return '<span class="badge badge-danger">⛔ XAVFLI!</span>';
    if (lvl === "caution") return '<span class="badge badge-caution">⚠️ Ehtiyot!</span>';
    return '<span class="badge badge-safe">✅ Xavfsiz</span>';
  };

  WU.getItemById = function (id) {
    if (!WU._itemMap) {
      WU._itemMap = {};
      (WU.DATA.ITEMS || []).forEach((it) => { WU._itemMap[it.id] = it; });
    }
    return WU._itemMap[id] || null;
  };

  WU.getNeighbors = function (id) {
    const arr = WU.DATA.ITEMS || [];
    const idx = arr.findIndex((x) => x.id === id);
    return {
      prev: idx > 0 ? arr[idx - 1] : null,
      next: idx >= 0 && idx < arr.length - 1 ? arr[idx + 1] : null,
      index: idx,
      total: arr.length,
    };
  };

  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 10v10h14V10"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
    lab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/></svg>',
    cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="14" height="14" rx="2"/><path d="M7 5V3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-2"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>',
    printer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m5 12 5 5L20 7"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    screen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    hint: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.3 1 2.1V17h6v-.2c0-.8.3-1.5 1-2.1A7 7 0 0 0 12 2z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>',
    replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    volume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
  };

  WU.icon = function (name) {
    const svg = ICONS[name];
    if (!svg) return "";
    return svg.replace("<svg ", '<svg class="wu-icon" width="18" height="18" aria-hidden="true" ');
  };
})();
