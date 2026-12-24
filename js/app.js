/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — App Shell, Hash Router, Global Search & Accessibility
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  function applyPreferences() {
    document.documentElement.setAttribute("data-theme", WU.state.theme || "light");
    document.documentElement.style.setProperty("--font-scale", String(WU.state.fontScale || 1));
    document.body.classList.toggle("projector-mode", !!WU.state.projector);
    document.body.classList.toggle("anim-reduced", WU.state.animMode === "reduced");
    document.body.classList.toggle("anim-off", WU.state.animMode === "off");

    const projBtn = document.getElementById("btn-projector");
    if (projBtn) projBtn.classList.toggle("active", !!WU.state.projector);

    const animSel = document.getElementById("sel-anim");
    if (animSel) animSel.value = WU.state.animMode || "full";

    const themeBtn = document.getElementById("btn-theme");
    if (themeBtn) themeBtn.innerHTML = WU.state.theme === "dark" ? WU.icon("sun") : WU.icon("moon");

    const soundBtn = document.getElementById("btn-sound");
    if (soundBtn) {
      soundBtn.innerHTML = WU.state.soundOn !== false ? WU.icon("volume") : WU.icon("mute");
      soundBtn.classList.toggle("active", WU.state.soundOn !== false);
    }
  }

  function updateActiveNav(routeKey) {
    document.querySelectorAll(".nav-item, .mobile-nav-link").forEach((el) => {
      el.classList.toggle("active", el.dataset.route === routeKey);
    });
    // Close mobile sidebar after navigation
    const sb = document.getElementById("sidebar");
    const bd = document.getElementById("sidebar-backdrop");
    if (sb) sb.classList.remove("open");
    if (bd) bd.classList.remove("open");
  }

  function route() {
    const rawHash = (location.hash || "#/").slice(2);
    const [pathPart] = rawHash.split("?");
    const segs = pathPart.split("/").filter(Boolean);
    const head = segs[0] || "home";
    const param = segs[1] || "";
    const root = document.getElementById("app-root");

    if (head === "home") { updateActiveNav("home"); WU.VIEWS.home(root); }
    else if (head === "book") { updateActiveNav("book"); WU.VIEWS.reader(root, param); }
    else if (head === "lab") { updateActiveNav("lab"); WU.VIEWS.lab(root, param || "CH1-BAS-06"); }
    else if (head === "practice") { updateActiveNav("practice"); WU.VIEWS.practice(root); }
    else if (head === "troubleshooting") { updateActiveNav("troubleshooting"); WU.VIEWS.troubleshooting(root); }
    else if (head === "win10-11") { updateActiveNav("win10-11"); WU.VIEWS["win10-11"](root); }
    else if (head === "worksheets") { updateActiveNav("worksheets"); WU.VIEWS.worksheets(root); }
    else if (head === "pdf") { updateActiveNav("pdf"); WU.VIEWS.pdf(root); }
    else if (head === "progress") { updateActiveNav("progress"); WU.VIEWS.progress(root); }
    else if (head === "coverage") { updateActiveNav("coverage"); WU.VIEWS.coverage(root); }
    else { updateActiveNav("home"); WU.VIEWS.home(root); }

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // Global Search Modal
  function initSearchModal() {
    const modal = document.getElementById("search-modal");
    const inp = document.getElementById("search-input");
    const list = document.getElementById("search-results");
    const openBtn = document.getElementById("btn-search");
    const closeBtn = document.getElementById("btn-search-close");

    function openSearch() {
      modal.classList.remove("hidden");
      inp.value = "";
      renderResults("");
      setTimeout(() => inp.focus(), 40);
    }
    function closeSearch() {
      modal.classList.add("hidden");
    }

    function renderResults(q) {
      const nq = WU.normSearch(q);
      const items = WU.DATA.ITEMS || [];
      const hits = !nq
        ? items.slice(0, 12)
        : items.filter((it) => {
            const hay = WU.normSearch(it.id + " " + it.command + " " + it.purpose + " " + it.explanation + " " + it.sectionTitle);
            return hay.includes(nq);
          }).slice(0, 40);

      if (!hits.length) {
        list.innerHTML = `<div style="padding:18px;text-align:center;" class="text-muted">‘${WU.esc(q)}’ böyica natija topilmadi.</div>`;
        return;
      }
      list.innerHTML = hits.map((it) => `
        <a href="#/lab/${it.id}?mode=view" class="search-result-item" data-search-pick="1">
          <div class="search-result-main">
            <div class="search-result-cmd">${WU.esc(it.command)}</div>
            <div class="search-result-sub">${WU.esc(it.purposeSimple)}</div>
          </div>
          <div class="flex items-center gap-2" style="flex-shrink:0;">
            <span class="badge-id">${it.id}</span>
            <span class="badge badge-neutral">${it.page}-bet</span>
          </div>
        </a>
      `).join("");

      list.querySelectorAll("[data-search-pick]").forEach((a) => {
        a.addEventListener("click", closeSearch);
      });
    }

    openBtn.addEventListener("click", openSearch);
    closeBtn.addEventListener("click", closeSearch);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeSearch(); });
    inp.addEventListener("input", () => renderResults(inp.value));

    window.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName || "").toLowerCase();
      if (e.key === "/" && tag !== "input" && tag !== "textarea") {
        e.preventDefault();
        openSearch();
      } else if (e.key === "Escape" && !modal.classList.contains("hidden")) {
        closeSearch();
      }
    });
  }

  function initControls() {
    document.getElementById("btn-menu").addEventListener("click", () => {
      if (window.innerWidth <= 1024) {
        document.getElementById("sidebar").classList.toggle("open");
        document.getElementById("sidebar-backdrop").classList.toggle("open");
      } else {
        document.body.classList.toggle("sidebar-collapsed");
      }
    });
    document.getElementById("sidebar-backdrop").addEventListener("click", () => {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebar-backdrop").classList.remove("open");
    });

    document.getElementById("btn-theme").addEventListener("click", () => {
      WU.state.theme = WU.state.theme === "dark" ? "light" : "dark";
      WU.saveState();
      applyPreferences();
    });

    const soundBtn = document.getElementById("btn-sound");
    if (soundBtn) {
      soundBtn.addEventListener("click", () => {
        WU.state.soundOn = WU.state.soundOn === false ? true : false;
        WU.saveState();
        applyPreferences();
        WU.toast(WU.state.soundOn ? "Ovoz effektlari yoqildi" : "Ovoz effektlari öcirildi");
      });
    }

    document.getElementById("btn-projector").addEventListener("click", () => {
      WU.state.projector = !WU.state.projector;
      WU.saveState();
      applyPreferences();
      WU.toast(WU.state.projector ? "Proyektor rejimi yoqildi" : "Proyektor rejimi öcirildi");
    });

    document.getElementById("btn-font-dec").addEventListener("click", () => {
      WU.state.fontScale = Math.max(0.9, Math.round(((WU.state.fontScale || 1) - 0.1) * 10) / 10);
      WU.saveState();
      applyPreferences();
    });
    document.getElementById("btn-font-inc").addEventListener("click", () => {
      WU.state.fontScale = Math.min(1.3, Math.round(((WU.state.fontScale || 1) + 0.1) * 10) / 10);
      WU.saveState();
      applyPreferences();
    });

    document.getElementById("sel-anim").addEventListener("change", (e) => {
      WU.state.animMode = e.target.value;
      WU.saveState();
      applyPreferences();
      const labels = { full: "Töliq animatsiya", reduced: "Qisqartirilgan animatsiya", off: "Animatsiya öcirilgan" };
      WU.toast(labels[WU.state.animMode] || "");
    });

    // Online/Offline indicator
    function updateOnline() {
      const b = document.getElementById("offline-banner");
      if (b) b.classList.toggle("hidden", navigator.onLine);
    }
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    updateOnline();
  }

  function registerSW() {
    if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyPreferences();
    initControls();
    initSearchModal();
    window.addEventListener("hashchange", route);
    route();
    registerSW();
  });
})();
