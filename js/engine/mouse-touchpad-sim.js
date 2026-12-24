/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Photorealistic Nano Banana 3 Hardware Mouse & Touchpad v7
   - Real Orthographic Studio Wireless Mouse (assets/img/sim/hw-mouse.png)
     with exact contoured Left (button 0), Right (button 2), and Anodized
     Scroll Wheel (button 1 + wheel scroll) interactive studio glow masks.
   - Real CNC Aluminum Ultrabook Palmrest & Glass Precision Touchpad
     (assets/img/sim/touchpad-deck.jpg) paired with a live Windows 11
     Spotlight Laptop Screen + capacitive cyan finger light trails.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  const MOUSE_LABELS = {
    click: "Bitta bosiş (Click)",
    dblclick: "2 marta bosiş (Double-click)",
    tripleclick: "3 marta bosiş (Triple-click)",
    rightclick: "Öng tugma (Right-click)",
    drag: "Sudraş (Drag & Drop)",
    ctrl_drag: "Ctrl + Sudraş (doim nusxa)",
    scroll: "Ğildirakni aylantiriş (Scroll)",
    middle_link: "Havolada ğildirak bosiş (yangi tab)",
    middle_tab: "Tab ustida ğildirak bosiş (yopiş)",
    autoscroll: "Böş joyda ğildirak bosiş (Auto-scroll)",
    ctrl_wheel: "Ctrl + Ğildirak (Masştab / Zoom)",
    shift_wheel: "Shift + Ğildirak (Yonga suriş)",
  };

  const GESTURE_LABELS = {
    "1tap": "1 barmoq: Bitta bosiş (Klik)",
    "1drag": "1 barmoq: 2 marta bosib suriş (Sudraş)",
    "2tap": "2 barmoq: Bitta bosiş (Öng tugma)",
    "2scroll": "2 barmoq: Tepaga / Pastga (Scroll)",
    "2pinch": "2 barmoq: Ociş / Yopiş (Zoom)",
    "3up": "3 barmoq: Yuqoriga suriş (Task View)",
    "3down": "3 barmoq: Pastga suriş (Iş stoli)",
    "3side": "3 barmoq: Capga / Öngga (Alt+Tab)",
    "3tap": "3 barmoq: Bitta bosiş (Qidiriş)",
    "4side": "4 barmoq: Capga / Öngga (Virtual stol)",
  };

  function ico(name, s) {
    return WU.ENGINE.w11Icons ? WU.ENGINE.w11Icons.get(name, s || 16) : "";
  }

  // Exact contoured SVG overlay aligned to Nano Banana 3 hw-mouse.png (340x606)
  function buildPhotoMouseHtml(compact) {
    return `
      <div class="hw-photo-mouse-stage ${compact ? "compact" : ""}">
        <img src="assets/img/sim/hw-mouse.png" alt="Simsiz studiya sicqoncasi" class="hw-photo-mouse-img" draggable="false" />
        <svg class="hw-mouse-svg" viewBox="0 0 340 606" role="img" aria-label="Interaktiv sicqonca">
          <!-- Contoured Left Button Zone -->
          <path data-mbtn="left" class="m-part m-left"
                d="M 167 8 C 98 11, 42 46, 30 112 C 22 162, 24 228, 28 292 L 167 292 L 167 196 C 145 194, 138 182, 138 164 L 138 96 C 138 78, 146 66, 167 64 Z" />
          <!-- Contoured Right Button Zone -->
          <path data-mbtn="right" class="m-part m-right"
                d="M 173 8 C 242 11, 298 46, 310 112 C 318 162, 316 228, 312 292 L 173 292 L 173 196 C 195 194, 202 182, 202 164 L 202 96 C 202 78, 194 66, 173 64 Z" />
          <!-- Metallic Scroll Wheel Zone -->
          <g data-mbtn="wheel" class="m-part m-wheel">
            <rect x="146" y="74" width="48" height="106" rx="14" fill="transparent" />
          </g>
          <!-- Subtle Pill Labels & Status LED -->
          <g pointer-events="none">
            <rect x="58" y="206" width="54" height="24" rx="12" fill="rgba(15,23,42,0.62)"/>
            <text x="85" y="222" text-anchor="middle" font-size="13" font-weight="800" fill="#F8FAFC">Cap</text>
            <rect x="228" y="206" width="54" height="24" rx="12" fill="rgba(15,23,42,0.62)"/>
            <text x="255" y="222" text-anchor="middle" font-size="13" font-weight="800" fill="#F8FAFC">Öng</text>
            <circle cx="170" cy="340" r="5" fill="#38BDF8" opacity="0.88"/>
            <text data-role="w-up" x="170" y="58" text-anchor="middle" font-size="22" font-weight="900" fill="#F59E0B" opacity="0">▲</text>
            <text data-role="w-dn" x="170" y="210" text-anchor="middle" font-size="22" font-weight="900" fill="#F59E0B" opacity="0">▼</text>
          </g>
        </svg>
      </div>
    `;
  }

  function renderContextMenu(isClassic) {
    if (isClassic) {
      return `
        <div class="win-ctx-item"><span>Ociş (Open)</span><span class="ctx-k">Enter</span></div>
        <div class="win-ctx-item"><span>Administrator sifatida ociş</span></div>
        <div class="win-ctx-sep"></div>
        <div class="win-ctx-item"><span>Kesib oliş (Cut)</span><span class="ctx-k">Ctrl+X</span></div>
        <div class="win-ctx-item"><span>Nusxa oliş (Copy)</span><span class="ctx-k">Ctrl+C</span></div>
        <div class="win-ctx-item"><span>Nomini özgartiriş</span><span class="ctx-k">F2</span></div>
        <div class="win-ctx-item"><span>Öciriş (Delete)</span><span class="ctx-k">Del</span></div>
        <div class="win-ctx-sep"></div>
        <div class="win-ctx-item"><span>Yuboriş (Send to) ▸</span></div>
        <div class="win-ctx-item"><span><strong>Xususiyatlar (Properties)</strong></span><span class="ctx-k">Alt+Enter</span></div>
      `;
    }
    return `
      <div class="win-ctx-toolbar" style="font-size:0.78rem;font-weight:700;color:#334155;">
        <span title="Kesib oliş" style="padding:3px 7px;border-radius:5px;background:#F1F5F9;">Kesib oliş</span>
        <span title="Nusxa oliş" style="padding:3px 7px;border-radius:5px;background:#F1F5F9;">Nusxa</span>
        <span title="Nomlaş" style="padding:3px 7px;border-radius:5px;background:#F1F5F9;">F2</span>
        <span title="Öciriş" style="padding:3px 7px;border-radius:5px;background:#FEE2E2;color:#B91C1C;">Del</span>
      </div>
      <div class="win-ctx-sep"></div>
      <div class="win-ctx-item"><span>Ociş (Open)</span><span class="ctx-k">Enter</span></div>
      <div class="win-ctx-item"><span>Terminal’da ociş</span></div>
      <div class="win-ctx-item"><span>Show more options</span><span class="ctx-k">Shift+F10</span></div>
    `;
  }

  WU.ENGINE.mouseSim = {
    buildPhotoMouseHtml,

    mountHud(host, opts) {
      if (!host) return null;
      const options = Object.assign({ compact: true, onVirtualClick: null }, opts || {});
      host.innerHTML = `
        <div class="hw-mouse-hud ${options.compact ? "compact" : ""}">
          <div class="hw-mouse-hud-title">Sicqonca (Jonli)</div>
          ${buildPhotoMouseHtml(options.compact)}
          <div class="hw-mouse-status" data-role="m-status">Kutilmoqda…</div>
        </div>
      `;
      const svg = host.querySelector(".hw-mouse-svg");
      const leftEl = host.querySelector('[data-mbtn="left"]');
      const rightEl = host.querySelector('[data-mbtn="right"]');
      const wheelEl = host.querySelector('[data-mbtn="wheel"]');
      const wUp = host.querySelector('[data-role="w-up"]');
      const wDn = host.querySelector('[data-role="w-dn"]');
      const statusEl = host.querySelector('[data-role="m-status"]');
      let wheelTimer = null;

      function setStatus(txt, active) {
        if (!statusEl) return;
        statusEl.textContent = txt;
        statusEl.classList.toggle("is-active", !!active);
      }
      function press(btn, on) {
        if (btn === 0 && leftEl) leftEl.classList.toggle("pressed", on);
        if (btn === 2 && rightEl) rightEl.classList.toggle("pressed", on);
        if (btn === 1 && wheelEl) wheelEl.classList.toggle("pressed", on);
        if (on) {
          setStatus(btn === 0 ? "Cap bosildi ●" : (btn === 2 ? "Öng bosildi ●" : "Ğildirak bosildi ●"), true);
        } else {
          setStatus("Tayyor", false);
        }
      }
      function pulseWheel(dir) {
        if (wheelEl) wheelEl.classList.add("pressed");
        if (wUp) wUp.setAttribute("opacity", dir < 0 ? "1" : "0");
        if (wDn) wDn.setAttribute("opacity", dir > 0 ? "1" : "0");
        setStatus(dir < 0 ? "Ğildirak ▲" : "Ğildirak ▼", true);
        clearTimeout(wheelTimer);
        wheelTimer = setTimeout(() => {
          if (wheelEl) wheelEl.classList.remove("pressed");
          if (wUp) wUp.setAttribute("opacity", "0");
          if (wDn) wDn.setAttribute("opacity", "0");
          setStatus("Tayyor", false);
        }, 280);
      }

      if (leftEl) leftEl.addEventListener("click", () => { if (options.onVirtualClick) options.onVirtualClick(0); });
      if (rightEl) rightEl.addEventListener("click", (e) => { e.preventDefault(); if (options.onVirtualClick) options.onVirtualClick(2); });
      if (wheelEl) wheelEl.addEventListener("click", (e) => { e.preventDefault(); if (options.onVirtualClick) options.onVirtualClick(1); });

      function onDown(e) {
        if (!document.body.contains(host)) { destroy(); return; }
        press(e.button, true);
      }
      function onUp(e) {
        if (!document.body.contains(host)) { destroy(); return; }
        press(e.button, false);
      }
      function onWheel(e) {
        if (!document.body.contains(host)) { destroy(); return; }
        pulseWheel(e.deltaY >= 0 ? 1 : -1);
      }
      function destroy() {
        clearTimeout(wheelTimer);
        window.removeEventListener("mousedown", onDown, true);
        window.removeEventListener("mouseup", onUp, true);
        window.removeEventListener("wheel", onWheel, true);
      }
      window.addEventListener("mousedown", onDown, true);
      window.addEventListener("mouseup", onUp, true);
      window.addEventListener("wheel", onWheel, { passive: true, capture: true });

      return { press, pulseWheel, setStatus, svg, destroy };
    },

    render(container, item, onSuccess) {
      if (!container) return null;
      const ks = (item && item.keySpec) || {};
      const reqMod = ks.requiredMod || "";
      let expected = ks.expectedMouseAction || "";
      if (!expected && ks.mode === "keymouse") {
        if (reqMod === "Ctrl" && ks.mouseAction === "drag") expected = "ctrl_drag";
        else if (reqMod === "Ctrl" && ks.mouseAction === "wheel") expected = "ctrl_wheel";
        else if (reqMod === "Shift" && ks.mouseAction === "wheel") expected = "shift_wheel";
        else expected = ks.mouseAction || "click";
      }
      if (!expected) expected = "click";

      let modLatched = false;
      const physMods = { Ctrl: false, Shift: false };
      let zoomPct = 100;
      let autoScrollOn = false;
      let selectedFiles = new Set();
      let lastFileIdx = 0;

      const modBarHtml = reqMod
        ? `<div class="flex items-center gap-2 mb-3 flex-wrap">
             <span class="text-sm fw-bold">Avval tugmani uşlab turing:</span>
             <button type="button" class="btn btn-sm" data-act="latch-mod">☐ ${WU.esc(reqMod)} (qulflaş / uşlab turiş)</button>
             <span class="text-xs text-soft">(yoki haqiqiy klaviaturada ${WU.esc(reqMod)} ni bosib turing)</span>
           </div>`
        : "";

      container.innerHTML = `
        <div class="card" style="background:var(--surface-alt);" data-role="mouse-root">
          <div class="callout" style="margin-top:0;">
            <strong>Topşiriq:</strong> ${WU.esc(MOUSE_LABELS[expected] || item.command)}
            <span class="badge badge-safe" style="margin-left:8px;">Haqiqiy sicqonca ulangan</span>
          </div>
          ${modBarHtml}
          <div class="mouse-pad-layout">
            <div style="text-align:center;">
              <div class="fw-bold mb-2">3D Interaktiv sicqonca</div>
              <div class="hw-mouse-card" data-role="m-card" style="background:radial-gradient(circle at 50% 45%, var(--surface) 0%, var(--surface-soft) 100%);">
                ${buildPhotoMouseHtml(false)}
                <div class="hw-mouse-status mt-2" data-role="m-status">Haqiqiy sicqoncaning cap / öng / ğildirak tugmalarini bosing!</div>
              </div>
              <div class="flex flex-wrap gap-2 mt-3" style="justify-content:center;">
                <button type="button" class="btn btn-xs" data-sim="click">1× Klik</button>
                <button type="button" class="btn btn-xs" data-sim="dblclick">2× Klik</button>
                <button type="button" class="btn btn-xs" data-sim="tripleclick">3× Klik</button>
                <button type="button" class="btn btn-xs" data-sim="rightclick">Öng tugma</button>
                <button type="button" class="btn btn-xs" data-sim="drag">Sudraş</button>
                <button type="button" class="btn btn-xs" data-sim="middle_link">Ğildirak (havola)</button>
                <button type="button" class="btn btn-xs" data-sim="middle_tab">Ğildirak (tab)</button>
                <button type="button" class="btn btn-xs" data-sim="autoscroll">Ğildirak (böş joy)</button>
                <button type="button" class="btn btn-xs" data-sim="scroll">Aylantiriş</button>
              </div>
            </div>
            <div>
              <div class="flex justify-between items-center mb-2">
                <span class="fw-bold">Windows 11 Sinov oynasi</span>
                <span class="badge badge-info" data-role="zoom-pill">Masştab: 100%</span>
              </div>
              <div class="mouse-win-arena" data-role="arena">
                <div class="ma-tabs" data-role="tab-strip">
                  <div class="ma-tab active" data-role="tab" data-tname="MEHNATKAŞ"><span style="display:inline-flex;align-items:center;gap:5px;">${ico("edge", 14)} MEHNATKAŞ <span>×</span></span></div>
                  <div class="ma-tab" data-role="tab2" data-tname="Dars_2"><span style="display:inline-flex;align-items:center;gap:5px;">${ico("word", 14)} Dars_2 <span>×</span></span></div>
                </div>
                <div class="ma-link" data-role="link">https://mehnatkash.uz/kitob — <span>ğildirak bosing → yangi tab</span></div>

                <div class="hidden" data-role="file-open-banner" style="margin:8px 10px 0;padding:8px 11px;border-radius:8px;background:#DBEAFE;border:1px solid #60A5FA;color:#1E3A8A;font-size:0.78rem;font-weight:700;display:flex;justify-content:space-between;align-items:center;">
                  <span data-role="file-open-title">Sinov_Fayl.docx oynada ocildi!</span>
                  <button type="button" class="btn btn-xs" data-act="close-file-banner">✕</button>
                </div>

                <div class="ma-body" data-role="scroll-body">
                  <div class="ma-files" data-role="files-grid" style="font-size:${zoomPct}%">
                    <div class="ma-file" draggable="true" data-fidx="0" style="display:flex;align-items:center;gap:7px;">${ico("word", 18)} Sinov_Fayl.docx</div>
                    <div class="ma-file" draggable="true" data-fidx="1" style="display:flex;align-items:center;gap:7px;">${ico("excel", 18)} Hisobot.xlsx</div>
                    <div class="ma-file" draggable="true" data-fidx="2" style="display:flex;align-items:center;gap:7px;">${ico("paint", 18)} Rasm.png</div>
                    <div class="ma-file ma-folder" data-role="drop-zone" style="display:flex;align-items:center;gap:7px;">${ico("folder", 18)} Arxiv_Papka (şuyerga sudrang)</div>
                  </div>
                  <p class="ma-para" data-role="para" title="2× klik — sözni, 3× klik — xatboşini tanlaydi">
                    Windows Ustasi — tez, oson va xavfsiz işlaş qöllanmasi. Bu yerda 2 marta bossangiz söz, 3 marta bossangiz butun xatboşi belgilanadi.
                  </p>
                  <div class="ma-wide-strip">
                    <span>← Shift + Ğildirak bilan yonga suring →</span>
                    <span>Ustun 1</span><span>Ustun 2</span><span>Ustun 3</span><span>Ustun 4</span><span>Ustun 5</span>
                  </div>
                </div>

                <div class="win-ctx-menu hidden" data-role="ctx-menu"></div>
                <div class="ma-autoscroll-puck hidden" data-role="ascroll-puck">⇕</div>
              </div>
              <div data-role="log" class="callout mt-2" style="margin-bottom:0;padding:9px 12px;font-size:0.86rem;">
                Holat: ‘${WU.esc(MOUSE_LABELS[expected] || expected)}’ amalini bajaring…
              </div>
            </div>
          </div>
        </div>
      `;

      const logEl = container.querySelector('[data-role="log"]');
      const statusEl = container.querySelector('[data-role="m-status"]');
      const zoomPill = container.querySelector('[data-role="zoom-pill"]');
      const arenaEl = container.querySelector('[data-role="arena"]');
      const scrollBody = container.querySelector('[data-role="scroll-body"]');
      const filesGrid = container.querySelector('[data-role="files-grid"]');
      const tabStrip = container.querySelector('[data-role="tab-strip"]');
      const linkEl = container.querySelector('[data-role="link"]');
      const paraEl = container.querySelector('[data-role="para"]');
      const dropZone = container.querySelector('[data-role="drop-zone"]');
      const ctxMenu = container.querySelector('[data-role="ctx-menu"]');
      const ascrollPuck = container.querySelector('[data-role="ascroll-puck"]');
      const fileBanner = container.querySelector('[data-role="file-open-banner"]');
      const fileBannerTitle = container.querySelector('[data-role="file-open-title"]');
      const leftEl = container.querySelector('[data-mbtn="left"]');
      const rightEl = container.querySelector('[data-mbtn="right"]');
      const wheelEl = container.querySelector('[data-mbtn="wheel"]');
      const wUp = container.querySelector('[data-role="w-up"]');
      const wDn = container.querySelector('[data-role="w-dn"]');
      const latchBtn = container.querySelector('[data-act="latch-mod"]');
      let wheelTimer = null;

      container.querySelector('[data-act="close-file-banner"]').addEventListener("click", () => {
        fileBanner.classList.add("hidden");
      });

      function showOpenedFile(name) {
        if (fileBannerTitle) fileBannerTitle.textContent = `${name || "Sinov_Fayl.docx"} — 2× klik bilan Microsoft Word oynasida ocildi!`;
        if (fileBanner) fileBanner.classList.remove("hidden");
      }

      function setStatus(txt, active) {
        if (statusEl) {
          statusEl.textContent = txt;
          statusEl.classList.toggle("is-active", !!active);
        }
      }
      function pressVisual(button, on) {
        if (button === 0 && leftEl) leftEl.classList.toggle("pressed", on);
        if (button === 2 && rightEl) rightEl.classList.toggle("pressed", on);
        if (button === 1 && wheelEl) wheelEl.classList.toggle("pressed", on);
        if (on) {
          if (WU.ENGINE.sound) WU.ENGINE.sound.mouseDown(button);
          setStatus(button === 0 ? "Cap tugma bosildi ●" : (button === 2 ? "Öng tugma bosildi ●" : "Ğildirak bosildi ●"), true);
        } else {
          if (WU.ENGINE.sound) WU.ENGINE.sound.mouseUp();
          setStatus("Tayyor", false);
        }
      }
      function pulseWheel(dir) {
        if (WU.ENGINE.sound) WU.ENGINE.sound.wheelTick();
        if (wheelEl) wheelEl.classList.add("pressed");
        if (wUp) wUp.setAttribute("opacity", dir < 0 ? "1" : "0");
        if (wDn) wDn.setAttribute("opacity", dir > 0 ? "1" : "0");
        setStatus(dir < 0 ? "Ğildirak ▲ yuqoriga" : "Ğildirak ▼ pastga", true);
        clearTimeout(wheelTimer);
        wheelTimer = setTimeout(() => {
          if (wheelEl) wheelEl.classList.remove("pressed");
          if (wUp) wUp.setAttribute("opacity", "0");
          if (wDn) wDn.setAttribute("opacity", "0");
          setStatus("Tayyor", false);
        }, 300);
      }
      function showCtxAt(clientX, clientY, isClassic) {
        const rect = arenaEl.getBoundingClientRect();
        const x = Math.max(8, Math.min(rect.width - 210, clientX - rect.left));
        const y = Math.max(8, Math.min(rect.height - 170, clientY - rect.top));
        ctxMenu.innerHTML = renderContextMenu(isClassic);
        ctxMenu.style.left = x + "px";
        ctxMenu.style.top = y + "px";
        ctxMenu.classList.remove("hidden");
      }
      function hideCtx() {
        ctxMenu.classList.add("hidden");
      }

      if (latchBtn) {
        latchBtn.addEventListener("click", () => {
          modLatched = !modLatched;
          latchBtn.textContent = `${modLatched ? "☑" : "☐"} ${reqMod} ${modLatched ? "(uşlab turilibdi)" : "(qulflaş / uşlab turiş)"}`;
          latchBtn.classList.toggle("btn-primary", modLatched);
        });
      }

      function onModKey(e) {
        if (!document.body.contains(container)) { destroy(); return; }
        physMods.Ctrl = e.ctrlKey;
        physMods.Shift = e.shiftKey;
      }
      function onWinDown(e) {
        if (!document.body.contains(container)) { destroy(); return; }
        pressVisual(e.button, true);
      }
      function onWinUp(e) {
        if (!document.body.contains(container)) { destroy(); return; }
        pressVisual(e.button, false);
      }
      function onWinBlur() {
        physMods.Ctrl = false;
        physMods.Shift = false;
        pressVisual(0, false);
        pressVisual(1, false);
        pressVisual(2, false);
      }

      function handleAttempt(action, evModCtrl, evModShift) {
        const hasReq = !reqMod || modLatched ||
          (reqMod === "Ctrl" && (evModCtrl || physMods.Ctrl)) ||
          (reqMod === "Shift" && (evModShift || physMods.Shift));

        let actual = action;
        if (action === "scroll" && (modLatched || evModCtrl || physMods.Ctrl) && expected === "ctrl_wheel") actual = "ctrl_wheel";
        if (action === "scroll" && (modLatched || evModShift || physMods.Shift) && expected === "shift_wheel") actual = "shift_wheel";
        if (action === "drag" && (modLatched || evModCtrl || physMods.Ctrl) && expected === "ctrl_drag") actual = "ctrl_drag";
        if (action === "scroll" && expected === "wheel" && hasReq) actual = "wheel";

        if (actual === expected && hasReq) {
          logEl.className = "callout safe mt-2";
          logEl.textContent = `✓ Ajoyib! ‘${MOUSE_LABELS[expected] || item.command}’ amali töğri bajarildi!`;
          if (WU.ENGINE.sound) WU.ENGINE.sound.chimeSuccess();
          if (onSuccess) onSuccess();
          return;
        }
        if (reqMod && !hasReq && (action === expected || action === ks.mouseAction || (ks.mouseAction === "wheel" && action === "scroll"))) {
          logEl.className = "callout caution mt-2";
          logEl.textContent = `Deyarli töğri! Avval ‘${reqMod}’ tugmasini uşlab turing (yoki yuqoridagi ‘${reqMod}’ tugmasini bosib qulflang), keyin amalni bajaring.`;
          if (WU.ENGINE.sound) WU.ENGINE.sound.chordWarn();
          return;
        }
        logEl.className = "callout caution mt-2";
        logEl.textContent = `Siz ‘${MOUSE_LABELS[action] || action}’ bajardingiz. Bu maşq ucun kutilgan amal: ‘${MOUSE_LABELS[expected] || item.command}’.`;
      }

      arenaEl.addEventListener("mousedown", (e) => {
        if (!ctxMenu.contains(e.target)) hideCtx();
        if (e.button === 1) e.preventDefault();
      });
      arenaEl.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        pressVisual(2, true);
        setTimeout(() => pressVisual(2, false), 180);
        const classic = e.shiftKey || (modLatched && reqMod === "Shift");
        showCtxAt(e.clientX, e.clientY, classic);
        handleAttempt("rightclick", e.ctrlKey, e.shiftKey);
      });
      arenaEl.addEventListener("auxclick", (e) => {
        if (e.button !== 1) return;
        e.preventDefault();
        pressVisual(1, true);
        setTimeout(() => pressVisual(1, false), 220);
        const t = e.target;
        if (linkEl.contains(t)) {
          const nt = document.createElement("div");
          nt.className = "ma-tab";
          nt.innerHTML = `<span style="display:inline-flex;align-items:center;gap:5px;">${ico("edge", 14)} Kitob <span>×</span></span>`;
          tabStrip.appendChild(nt);
          handleAttempt("middle_link", e.ctrlKey, e.shiftKey);
        } else if (t.closest && t.closest(".ma-tab")) {
          const tab = t.closest(".ma-tab");
          tab.style.opacity = "0.25";
          tab.style.textDecoration = "line-through";
          handleAttempt("middle_tab", e.ctrlKey, e.shiftKey);
        } else {
          autoScrollOn = !autoScrollOn;
          ascrollPuck.classList.toggle("hidden", !autoScrollOn);
          handleAttempt("autoscroll", e.ctrlKey, e.shiftKey);
        }
      });
      arenaEl.addEventListener("wheel", (e) => {
        e.preventDefault();
        pulseWheel(e.deltaY >= 0 ? 1 : -1);
        if (e.ctrlKey || (modLatched && reqMod === "Ctrl")) {
          zoomPct = Math.max(75, Math.min(165, zoomPct + (e.deltaY < 0 ? 10 : -10)));
          filesGrid.style.fontSize = zoomPct + "%";
          zoomPill.textContent = `Masştab: ${zoomPct}%`;
          handleAttempt("ctrl_wheel", true, e.shiftKey);
        } else if (e.shiftKey || (modLatched && reqMod === "Shift")) {
          scrollBody.scrollLeft += e.deltaY > 0 ? 60 : -60;
          handleAttempt("shift_wheel", e.ctrlKey, true);
        } else {
          scrollBody.scrollTop += e.deltaY > 0 ? 45 : -45;
          handleAttempt("scroll", e.ctrlKey, e.shiftKey);
        }
      }, { passive: false });

      const fileNodes = Array.from(container.querySelectorAll(".ma-file[data-fidx]"));
      fileNodes.forEach((fn, idx) => {
        fn.addEventListener("click", (e) => {
          hideCtx();
          if (e.detail === 2) {
            showOpenedFile(fn.textContent.trim());
            handleAttempt("dblclick", e.ctrlKey, e.shiftKey);
            return;
          }
          if (e.ctrlKey || (modLatched && reqMod === "Ctrl")) {
            if (selectedFiles.has(idx)) selectedFiles.delete(idx);
            else selectedFiles.add(idx);
          } else if (e.shiftKey || (modLatched && reqMod === "Shift")) {
            const [a, b] = [Math.min(lastFileIdx, idx), Math.max(lastFileIdx, idx)];
            selectedFiles = new Set();
            for (let k = a; k <= b; k++) selectedFiles.add(k);
          } else {
            selectedFiles = new Set([idx]);
            lastFileIdx = idx;
          }
          fileNodes.forEach((n, ni) => n.classList.toggle("selected", selectedFiles.has(ni)));
          handleAttempt("click", e.ctrlKey, e.shiftKey);
        });
        fn.addEventListener("dragstart", (e) => {
          const isCopy = e.ctrlKey || (modLatched && reqMod === "Ctrl");
          e.dataTransfer && e.dataTransfer.setData("text/plain", isCopy ? "copy" : "move");
          dropZone.classList.add("drag-over");
          handleAttempt(isCopy ? "ctrl_drag" : "drag", e.ctrlKey, e.shiftKey);
        });
        fn.addEventListener("dragend", () => dropZone.classList.remove("drag-over"));
      });
      dropZone.addEventListener("dragover", (e) => e.preventDefault());
      dropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropZone.classList.remove("drag-over");
        const isCopy = e.ctrlKey || (modLatched && reqMod === "Ctrl");
        dropZone.innerHTML = isCopy
          ? `${ico("folder", 18)} Arxiv_Papka <span class="badge badge-safe">+ Nusxa olindi ✓</span>`
          : `${ico("folder", 18)} Arxiv_Papka <span class="badge badge-safe">Köcirildi ✓</span>`;
      });

      paraEl.addEventListener("click", (e) => {
        if (e.detail === 3) { paraEl.classList.add("selected-all"); handleAttempt("tripleclick", e.ctrlKey, e.shiftKey); }
        else if (e.detail === 2) { handleAttempt("dblclick", e.ctrlKey, e.shiftKey); }
        else { paraEl.classList.remove("selected-all"); handleAttempt("click", e.ctrlKey, e.shiftKey); }
      });

      if (leftEl) leftEl.addEventListener("click", () => handleAttempt("click", modLatched && reqMod === "Ctrl", modLatched && reqMod === "Shift"));
      if (rightEl) rightEl.addEventListener("contextmenu", (e) => { e.preventDefault(); showCtxAt(arenaEl.getBoundingClientRect().left + 120, arenaEl.getBoundingClientRect().top + 90, modLatched && reqMod === "Shift"); handleAttempt("rightclick", modLatched && reqMod === "Ctrl", modLatched && reqMod === "Shift"); });
      if (wheelEl) wheelEl.addEventListener("click", () => handleAttempt(expected === "middle_tab" ? "middle_tab" : (expected === "autoscroll" ? "autoscroll" : "middle_link"), modLatched && reqMod === "Ctrl", modLatched && reqMod === "Shift"));

      container.querySelectorAll("[data-sim]").forEach((b) => {
        b.addEventListener("click", () => {
          const act = b.dataset.sim;
          if (act === "rightclick") {
            pressVisual(2, true); setTimeout(() => pressVisual(2, false), 200);
            const r = arenaEl.getBoundingClientRect();
            showCtxAt(r.left + 90, r.top + 80, modLatched && reqMod === "Shift");
          } else if (act === "dblclick") {
            pressVisual(0, true); setTimeout(() => pressVisual(0, false), 200);
            showOpenedFile("Sinov_Fayl.docx");
          } else if (act === "drag") {
            pressVisual(0, true); setTimeout(() => pressVisual(0, false), 200);
            const isCopy = modLatched && reqMod === "Ctrl";
            dropZone.innerHTML = isCopy
              ? `${ico("folder", 18)} Arxiv_Papka <span class="badge badge-safe">+ Nusxa olindi ✓</span>`
              : `${ico("folder", 18)} Arxiv_Papka <span class="badge badge-safe">Köcirildi ✓</span>`;
          } else if (act.startsWith("middle") || act === "scroll" || act === "autoscroll") {
            if (act === "scroll") pulseWheel(1);
            else { pressVisual(1, true); setTimeout(() => pressVisual(1, false), 200); }
          } else {
            pressVisual(0, true); setTimeout(() => pressVisual(0, false), 200);
          }
          handleAttempt(act, modLatched && reqMod === "Ctrl", modLatched && reqMod === "Shift");
        });
      });

      function destroy() {
        clearTimeout(wheelTimer);
        window.removeEventListener("keydown", onModKey);
        window.removeEventListener("keyup", onModKey);
        window.removeEventListener("mousedown", onWinDown, true);
        window.removeEventListener("mouseup", onWinUp, true);
        window.removeEventListener("blur", onWinBlur);
      }
      window.addEventListener("keydown", onModKey);
      window.addEventListener("keyup", onModKey);
      window.addEventListener("mousedown", onWinDown, true);
      window.addEventListener("mouseup", onWinUp, true);
      window.addEventListener("blur", onWinBlur);

      return { destroy };
    },
  };

  WU.ENGINE.touchpadSim = {
    render(container, item, onSuccess) {
      if (!container) return null;
      const ks = (item && item.keySpec) || {};
      const expected = ks.expectedGesture || "";
      let winZoom = 100;
      let winScroll = 0;

      container.innerHTML = `
        <div class="card" style="background:var(--surface-alt);">
          ${expected ? `<div class="callout" style="margin-top:0;"><strong>Topşiriq:</strong> ${WU.esc(GESTURE_LABELS[expected] || item.command)} <span class="badge badge-safe" style="margin-left:8px;">Noutbuk touchpad / sensorli ekran ulangan</span></div>` : ""}

          <!-- Photorealistic Windows 11 Ultrabook Display + Nano Banana 3 CNC Aluminum Touchpad Deck -->
          <div class="tp-laptop-screen" data-role="tp-screen" style="background:url('assets/img/sim/win11-spotlight.jpg') center/cover no-repeat;min-height:172px;border:5px solid #0F172A;border-bottom-width:8px;">
            <div class="tp-win-view" data-role="tp-view" style="backdrop-filter:blur(18px);background:rgba(248,250,252,0.93);">
              <div class="tp-win-title">
                <span style="display:inline-flex;align-items:center;gap:6px;">${ico("start", 16)} Windows 11 — Jonli Ultrabook ekrani</span>
                <span data-role="tp-badge" class="badge badge-info">Tayyor</span>
              </div>
              <div class="tp-win-body" data-role="tp-body">
                Pastdagi haqiqiy CNC alyuminiy Precision Touchpad yuzasida 2 barmoq bilan bosing (öng klik), aylantiring (scroll), ociş/yopiş (zoom) yoki 3–4 barmoq jestlarini bajaring!
              </div>
            </div>
            <div class="win-ctx-menu hidden" data-role="tp-ctx"></div>
          </div>

          <div class="tp-ultrabook-photo-deck">
            <div class="touchpad-surface photo-glass-pad" data-role="pad">
              <div class="photo-pad-caption">
                Precision Touchpad — şuyerga haqiqiy touchpad yoki barmoq bilan teging
              </div>
              <div class="finger-dot" style="left:50%;top:50%;opacity:0;" data-role="f1"></div>
              <div class="finger-dot" style="left:50%;top:50%;opacity:0;" data-role="f2"></div>
              <div class="finger-dot" style="left:50%;top:50%;opacity:0;" data-role="f3"></div>
              <div class="finger-dot" style="left:50%;top:50%;opacity:0;" data-role="f4"></div>
            </div>
          </div>

          <div class="flex flex-wrap gap-2 mt-3">
            <button type="button" class="btn btn-sm" data-gest="1tap">1 barmoq: Klik</button>
            <button type="button" class="btn btn-sm" data-gest="1drag">1 barmoq: 2× bosib suriş</button>
            <button type="button" class="btn btn-sm" data-gest="2tap">2 barmoq: Öng klik</button>
            <button type="button" class="btn btn-sm" data-gest="2scroll">2 barmoq: Scroll</button>
            <button type="button" class="btn btn-sm" data-gest="2pinch">2 barmoq: Zoom</button>
            <button type="button" class="btn btn-sm" data-gest="3up">3 barmoq: Task View</button>
            <button type="button" class="btn btn-sm" data-gest="3down">3 barmoq: Iş stoli</button>
            <button type="button" class="btn btn-sm" data-gest="3side">3 barmoq: Alt+Tab</button>
            <button type="button" class="btn btn-sm" data-gest="3tap">3 barmoq: Qidiriş</button>
            <button type="button" class="btn btn-sm" data-gest="4side">4 barmoq: Virtual stol</button>
          </div>
          <div class="callout mt-3" style="margin-bottom:0;" data-role="tlog">Jest natijasi bu yerda körinadi.</div>
        </div>
      `;

      const logEl = container.querySelector('[data-role="tlog"]');
      const tpBadge = container.querySelector('[data-role="tp-badge"]');
      const tpBody = container.querySelector('[data-role="tp-body"]');
      const tpView = container.querySelector('[data-role="tp-view"]');
      const tpCtx = container.querySelector('[data-role="tp-ctx"]');
      const dots = [1, 2, 3, 4].map((i) => container.querySelector(`[data-role="f${i}"]`));
      const pad = container.querySelector('[data-role="pad"]');
      let wheelDebounce = 0;

      function spawnTrail(pctX, pctY) {
        const td = document.createElement("div");
        td.className = "finger-trail-dot";
        td.style.left = pctX + "%";
        td.style.top = pctY + "%";
        pad.appendChild(td);
        setTimeout(() => td.remove(), 520);
      }

      function updateLaptopPreview(gestKey) {
        tpCtx.classList.add("hidden");
        tpView.style.opacity = "1";
        tpView.style.transform = `scale(${(winZoom / 100).toFixed(2)})`;
        if (gestKey === "2tap") {
          tpBadge.textContent = "Öng klik menyusi";
          tpCtx.innerHTML = renderContextMenu(false);
          tpCtx.style.left = "42%"; tpCtx.style.top = "20px";
          tpCtx.classList.remove("hidden");
        } else if (gestKey === "2scroll") {
          tpBadge.textContent = `Scroll (${winScroll}px)`;
          tpBody.innerHTML = `<div style="padding:5px 8px;background:#EFF6FF;border-radius:6px;">↕ Sahifa 2 barmoq bilan yumşoq aylantirildi (${winScroll}px)</div>`;
        } else if (gestKey === "2pinch") {
          tpBadge.textContent = `Zoom: ${winZoom}%`;
          tpBody.innerHTML = `<div style="padding:5px 8px;background:#EFF6FF;border-radius:6px;">Masştab <strong>${winZoom}%</strong> ga özgardi!</div>`;
        } else if (gestKey === "3up") {
          tpBadge.textContent = "Task View (Win+Tab)";
          tpBody.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center;font-size:0.72rem;">
              <div style="padding:7px;background:#DBEAFE;border:1.5px solid #2563EB;border-radius:6px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:5px;">${ico("explorer", 15)} Explorer</div>
              <div style="padding:7px;background:#F1F5F9;border:1px solid #CBD5E1;border-radius:6px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:5px;">${ico("edge", 15)} Edge</div>
              <div style="padding:7px;background:#F1F5F9;border:1px solid #CBD5E1;border-radius:6px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:5px;">${ico("word", 15)} Word</div>
            </div>
            <div style="margin-top:5px;font-size:0.68rem;color:#475467;text-align:center;">Iş stoli 1 &nbsp;|&nbsp; + Yangi iş stoli</div>`;
        } else if (gestKey === "3down") {
          tpBadge.textContent = "Iş stoli (Win+D)";
          tpView.style.opacity = "0.88";
          tpBody.innerHTML = `<div style="display:flex;gap:14px;font-size:0.74rem;font-weight:700;color:#0F4C9C;align-items:center;"><span style="display:inline-flex;align-items:center;gap:4px;">${ico("pc", 16)} Bu kompyuter</span><span style="display:inline-flex;align-items:center;gap:4px;">${ico("folder", 16)} Sinov</span><span style="margin-left:auto;color:#146C2E;">✓ Barca oynalar yiğildi</span></div>`;
        } else if (gestKey === "3side") {
          tpBadge.textContent = "Alt + Tab";
          tpBody.innerHTML = `<div style="display:flex;gap:8px;justify-content:center;align-items:center;padding:6px;background:#0F172A;color:#fff;border-radius:7px;font-size:0.72rem;"><span style="display:inline-flex;align-items:center;gap:4px;">${ico("explorer", 15)} Explorer</span><span style="padding:2px 9px;background:#2563EB;border-radius:5px;font-weight:800;display:inline-flex;align-items:center;gap:4px;">${ico("edge", 15)} Edge ✓</span><span style="display:inline-flex;align-items:center;gap:4px;">${ico("word", 15)} Word</span></div>`;
        } else if (gestKey === "3tap") {
          tpBadge.textContent = "Qidiriş (Win+S)";
          tpBody.innerHTML = `<div style="padding:5px 10px;border:2px solid #2563EB;border-radius:999px;font-size:0.75rem;display:flex;align-items:center;gap:6px;">${ico("search", 15)} <strong>Windows Qidiriş:</strong> Dastur, fayl yoki sozlama…</div>`;
        } else if (gestKey === "4side") {
          tpBadge.textContent = "Virtual stol 2";
          tpBody.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:0.73rem;"><div style="padding:6px;background:#F1F5F9;border-radius:6px;opacity:.7;">Iş stoli 1 (Dars)</div><div style="padding:6px;background:#DBEAFE;border:1.5px solid #2563EB;border-radius:6px;font-weight:800;">Iş stoli 2 (Faol ✓)</div></div>`;
        } else if (gestKey === "1drag") {
          tpBadge.textContent = "Sudraş (Drag)";
          tpBody.innerHTML = `<div style="padding:5px 8px;background:#DCFCE7;border-radius:6px;color:#146C2E;font-weight:700;">↔ Oyna / fayl touchpad orqali yangi joyga surildi!</div>`;
        } else {
          tpBadge.textContent = "Klik (Select)";
          tpBody.innerHTML = `<div style="padding:5px 8px;background:#EFF6FF;border-radius:6px;">Element 1 barmoq zarbi bilan tanlandi ✓</div>`;
        }
      }

      function animDots(positions, endPositions, gestKey, msg) {
        dots.forEach((d, idx) => {
          if (idx < positions.length) {
            d.style.left = positions[idx][0] + "%";
            d.style.top = positions[idx][1] + "%";
            d.style.opacity = "1";
            spawnTrail(positions[idx][0], positions[idx][1]);
          } else {
            d.style.opacity = "0";
          }
        });
        setTimeout(() => {
          dots.forEach((d, idx) => {
            if (idx < endPositions.length) {
              const sx = positions[idx][0], sy = positions[idx][1];
              const ex = endPositions[idx][0], ey = endPositions[idx][1];
              spawnTrail((sx + ex) / 2, (sy + ey) / 2);
              spawnTrail(ex, ey);
              d.style.left = ex + "%";
              d.style.top = ey + "%";
            }
          });
        }, 110);
        setTimeout(() => { dots.forEach((d) => { d.style.opacity = "0"; }); }, 860);

        updateLaptopPreview(gestKey);

        if (!expected || gestKey === expected) {
          logEl.className = "callout safe mt-3";
          logEl.textContent = "✓ Ajoyib! " + msg;
          if (WU.ENGINE.sound) WU.ENGINE.sound.chimeSuccess();
          if (onSuccess) onSuccess();
        } else {
          logEl.className = "callout caution mt-3";
          logEl.textContent = `Siz ‘${GESTURE_LABELS[gestKey] || gestKey}’ bajardingiz. Kutilgan jest: ‘${GESTURE_LABELS[expected] || expected}’.`;
          if (WU.ENGINE.sound) WU.ENGINE.sound.chordWarn();
        }
      }

      const GESTURES = {
        "1tap": [[[50, 50]], [[50, 50]], "1 barmoq bitta bosiş — Klik (Select)."],
        "1drag": [[[30, 58]], [[72, 36]], "1 barmoq 2 marta bosib suriş — Sudraş (Drag & Drop)."],
        "2tap": [[[43, 50], [57, 50]], [[43, 50], [57, 50]], "2 barmoq bitta bosiş — Öng tugma (Right-click)."],
        "2scroll": [[[43, 74], [57, 74]], [[43, 26], [57, 26]], "2 barmoq tepaga/pastga — Sahifani aylantiriş (Scroll)."],
        "2pinch": [[[44, 50], [56, 50]], [[24, 50], [76, 50]], "2 barmoq ociş/yopiş — Masştab (Zoom / Pinch)."],
        "3up": [[[36, 74], [50, 74], [64, 74]], [[36, 24], [50, 24], [64, 24]], "3 barmoq yuqoriga — Task View (Win + Tab)."],
        "3down": [[[36, 26], [50, 26], [64, 26]], [[36, 76], [50, 76], [64, 76]], "3 barmoq pastga — Iş stoli (Win + D)."],
        "3side": [[[24, 50], [38, 50], [52, 50]], [[50, 50], [64, 50], [78, 50]], "3 barmoq capga/öngga — Ilova almaştiriş (Alt + Tab)."],
        "3tap": [[[36, 50], [50, 50], [64, 50]], [[36, 50], [50, 50], [64, 50]], "3 barmoq bitta bosiş — Qidiriş (Search / Win + S)."],
        "4side": [[[18, 50], [30, 50], [42, 50], [54, 50]], [[44, 50], [56, 50], [68, 50], [80, 50]], "4 barmoq capga/öngga — Virtual iş stollari orasida ötiş."],
      };

      container.querySelectorAll("[data-gest]").forEach((b) => {
        b.addEventListener("click", () => {
          const k = b.dataset.gest;
          if (k === "2pinch") winZoom = winZoom >= 120 ? 95 : 120;
          if (k === "2scroll") winScroll += 40;
          const g = GESTURES[k];
          if (g) animDots(g[0], g[1], k, g[2]);
        });
      });

      let dragStart = null;
      let lastTrailAt = 0;
      pad.addEventListener("pointermove", (e) => {
        const now = Date.now();
        if (now - lastTrailAt < 36) return;
        lastTrailAt = now;
        const rect = pad.getBoundingClientRect();
        const px = Math.max(4, Math.min(96, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
        const py = Math.max(6, Math.min(94, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
        spawnTrail(px, py);
      });
      pad.addEventListener("pointerdown", (e) => {
        if (e.button === 2) return;
        const rect = pad.getBoundingClientRect();
        dragStart = {
          x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
          y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
        };
      });
      pad.addEventListener("pointerup", (e) => {
        if (!dragStart || e.button === 2) return;
        const rect = pad.getBoundingClientRect();
        const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
        const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
        const dist = Math.hypot(x - dragStart.x, y - dragStart.y);
        if (dist > 14) animDots([[dragStart.x, dragStart.y]], [[x, y]], "1drag", GESTURES["1drag"][2]);
        else animDots([[x, y]], [[x, y]], "1tap", "1 barmoq bosiş qayd etildi!");
        dragStart = null;
      });
      pad.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        if (WU.ENGINE.sound) WU.ENGINE.sound.mouseDown(2);
        animDots(GESTURES["2tap"][0], GESTURES["2tap"][1], "2tap", GESTURES["2tap"][2]);
      });
      pad.addEventListener("wheel", (e) => {
        e.preventDefault();
        const now = Date.now();
        if (now - wheelDebounce < 220) return;
        wheelDebounce = now;
        if (WU.ENGINE.sound) WU.ENGINE.sound.wheelTick();
        if (e.ctrlKey) {
          winZoom = Math.max(85, Math.min(130, winZoom + (e.deltaY < 0 ? 10 : -10)));
          animDots(GESTURES["2pinch"][0], GESTURES["2pinch"][1], "2pinch", GESTURES["2pinch"][2]);
        } else {
          winScroll += Math.round(e.deltaY);
          animDots(GESTURES["2scroll"][0], GESTURES["2scroll"][1], "2scroll", GESTURES["2scroll"][2]);
        }
      }, { passive: false });

      let touchStartPts = null;
      pad.addEventListener("touchstart", (e) => {
        touchStartPts = {
          count: e.touches.length,
          cx: Array.from(e.touches).reduce((s, t) => s + t.clientX, 0) / e.touches.length,
          cy: Array.from(e.touches).reduce((s, t) => s + t.clientY, 0) / e.touches.length,
        };
      }, { passive: true });
      pad.addEventListener("touchend", (e) => {
        if (!touchStartPts) return;
        const ct = e.changedTouches[0];
        const dx = ct.clientX - touchStartPts.cx;
        const dy = ct.clientY - touchStartPts.cy;
        const n = touchStartPts.count;
        let gk = "1tap";
        if (n === 1) gk = Math.hypot(dx, dy) > 25 ? "1drag" : "1tap";
        else if (n === 2) gk = Math.abs(dy) > 28 ? "2scroll" : (Math.abs(dx) > 28 ? "2pinch" : "2tap");
        else if (n === 3) {
          if (Math.abs(dy) > 28) gk = dy < 0 ? "3up" : "3down";
          else if (Math.abs(dx) > 28) gk = "3side";
          else gk = "3tap";
        } else if (n >= 4) gk = "4side";
        animDots(GESTURES[gk][0], GESTURES[gk][1], gk, GESTURES[gk][2]);
        touchStartPts = null;
      }, { passive: true });

      return { destroy() {} };
    },
  };
})();
