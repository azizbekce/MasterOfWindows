/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Interactive Item Lab (#/lab/<ID>)
   Three independent modes: A. Köriş | B. Bajarib köriş | C. Test
   Supports keys, keymouse, mouse, touchpad, command, script, compare,
   scenario (per-step runnable commands!), winre_steps, term_key, hw_check.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;
  let activeCleanup = null;

  function renderSimpleAnatomyHtml(item, displayCmd, rawCmd, keySpec, purposeTxt) {
    const ks = keySpec || {};
    const whereTxt = ks.inputWhere || "Windows iş stoli";
    let step2Html = "";

    if (ks.mode === "keys") {
      if (ks.sequence && ks.sequence.length) {
        step2Html = ks.sequence.map((grp) =>
          `<span class="anat-pill k-tap">${WU.esc(grp.join(" + "))}</span>`
        ).join('<span class="text-soft fw-bold">→</span>');
      } else {
        const holds = (ks.hold || []).map((k) => `<span class="anat-pill k-hold" title="Bosib uşlab turing">${WU.esc(k)} <small style="opacity:.75">(uşlab)</small></span>`);
        const holdSet = new Set(ks.hold || []);
        const taps = (ks.keys || []).filter((k) => !holdSet.has(k)).map((k) => `<span class="anat-pill k-tap" title="Bosing">${WU.esc(k)}</span>`);
        step2Html = [...holds, ...taps].join('<span class="text-soft fw-bold">+</span>');
      }
    } else if (ks.mode === "mouse" || ks.mode === "keymouse") {
      const modPill = ks.requiredMod ? `<span class="anat-pill k-hold">${WU.esc(ks.requiredMod)} <small style="opacity:.75">(uşlab)</small></span><span class="text-soft fw-bold">+</span>` : "";
      step2Html = `${modPill}<span class="anat-pill k-tap">🖱 ${WU.esc(displayCmd)}</span>`;
    } else if (ks.mode === "touchpad") {
      step2Html = `<span class="anat-pill k-tap">👆 ${WU.esc(displayCmd)}</span>`;
    } else if (["command", "script", "compare"].includes(ks.mode)) {
      const firstLine = String(rawCmd || displayCmd || "").split("\n")[0].trim();
      const parts = firstLine.split(/\s+/).slice(0, 6);
      const pills = parts.map((tok, i) => {
        if (i === 0) return `<span class="anat-pill c-verb" title="Asosiy buyruq">${WU.esc(tok)}</span>`;
        if (/^(?:\/|--?)[A-Za-z0-9:?=-]+$/.test(tok)) return `<span class="anat-pill c-flag" title="Parametr / rejim">${WU.esc(tok)}</span>`;
        return `<span class="anat-pill c-arg" title="Qiymat yoki manzil">${WU.esc(tok.length > 24 ? tok.slice(0, 22) + "…" : tok)}</span>`;
      }).join(" ");
      step2Html = `${ks.isWinR || item.tableType === "winr" ? '<span class="anat-pill k-hold">Win+R</span><span class="text-soft">→</span>' : ""}${pills} <span class="anat-pill k-tap">↵ Enter</span>`;
    } else {
      step2Html = `<span class="anat-pill c-verb">${WU.esc(displayCmd.length > 44 ? displayCmd.slice(0, 42) + "…" : displayCmd)}</span>`;
    }

    const shortOut = (purposeTxt || "").length > 88 ? purposeTxt.slice(0, 86) + "…" : purposeTxt;
    return `
      <div class="simple-guide-grid" aria-label="Qisqa 3 qadamli qöllanma">
        <div class="sg-step">
          <div class="sg-step-label"><span class="sg-num">1</span> Qayerda bajariladi</div>
          <div class="sg-body">${WU.esc(whereTxt)}</div>
        </div>
        <div class="sg-step">
          <div class="sg-step-label"><span class="sg-num">2</span> Nimani bosasiz / yozasiz</div>
          <div class="sg-body">${step2Html}</div>
        </div>
        <div class="sg-step">
          <div class="sg-step-label"><span class="sg-num">3</span> Ekranda nima özgaradi</div>
          <div class="sg-body" style="color:var(--safe-fg);">✓ ${WU.esc(shortOut)}</div>
        </div>
      </div>
    `;
  }

  function renderWinreSteps(host, onWin) {
    const flow = [
      { prompt: "1-qadam: WinRE ga kiriş ucun qaysi tugmani bosib ‘Restart’ tanlaysiz?", opts: ["Ctrl + Restart", "Shift + Restart", "Esc + Restart"], ok: 1 },
      { prompt: "2-qadam: Kök WinRE ekranida qaysi bölimni tanlaysiz?", opts: ["Continue", "Turn off your PC", "Troubleshoot"], ok: 2 },
      { prompt: "3-qadam: Keyingi qadamda qayerga kirasiz?", opts: ["Advanced options → Startup Settings", "Reset all files", "BIOS Delete"], ok: 0 },
      { prompt: "4-qadam: ‘Restart’ dan keyin Safe Mode ucun qaysi raqam bosiladi?", opts: ["1 (Repair)", "4 (Safe Mode) yoki 5 (Networking)", "9 (Exit)"], ok: 1 },
    ];
    let step = 0;

    function draw() {
      if (step >= flow.length) {
        host.innerHTML = `<div class="callout safe"><strong>🎉 Ajoyib! Safe Mode (Xavfsiz rejim) ga kiriş tartibini töliq bajardingiz!</strong><div class="mt-2"><button type="button" class="btn btn-sm" data-act="restart-wr">Qayta boşlaş</button></div></div>`;
        host.querySelector('[data-act="restart-wr"]').addEventListener("click", () => { step = 0; draw(); });
        if (onWin) onWin();
        return;
      }
      const cur = flow[step];
      host.innerHTML = `
        <div class="sim-stage-shell">
          <div class="win-screen scene-winre" style="min-height:250px;">
            <div style="width:100%;">
              <div class="badge badge-info mb-2">WinRE bosqici: ${step + 1} / ${flow.length}</div>
              <div style="font-size:1.1rem;font-weight:800;margin-bottom:14px;">${WU.esc(cur.prompt)}</div>
              <div style="display:flex;flex-wrap:wrap;gap:10px;">
                ${cur.opts.map((o, i) => `<button type="button" class="btn" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.45);" data-wopt="${i}">${WU.esc(o)}</button>`).join("")}
              </div>
              <div data-role="wfb" class="mt-3"></div>
            </div>
          </div>
        </div>
      `;
      host.querySelectorAll("[data-wopt]").forEach((b) => {
        b.addEventListener("click", () => {
          const picked = parseInt(b.dataset.wopt, 10);
          const fb = host.querySelector('[data-role="wfb"]');
          if (picked === cur.ok) {
            step += 1;
            draw();
          } else {
            fb.innerHTML = `<div style="padding:8px 12px;border-radius:8px;background:rgba(220,38,38,.35);border:1px solid #FCA5A5;font-weight:700;">Notöğri qadam — kitobdagi tartibni eslang va qayta urinib köring!</div>`;
          }
        });
      });
    }
    draw();
  }

  function renderTermKeyChallenge(host, item, isPS, onWin) {
    const prompt = isPS ? "PS C:\\Users\\Oquvchi> " : "C:\\Users\\Oquvchi> ";
    const partial = isPS ? "Get-Child" : "cd Doc";
    const full = isPS ? "Get-ChildItem" : "cd Documents\\";
    host.innerHTML = `
      <div class="callout"><strong>Topşiriq:</strong> Pastdagi maydonda <strong>Tab</strong> tugmasini bosing (yoki ‘Tab bosiş’ tugmasidan foydalaning) — nom avtomatik töldiriladi!</div>
      <div class="term-sandbox ${isPS ? "ps-theme" : "cmd-theme"}">
        <div class="term-bar">
          <span>${isPS ? "PowerShell" : "CMD"} — Tab avto-töldiriş maşqi</span>
          <button type="button" class="btn btn-xs btn-primary" data-act="do-tab">⇥ Tab bosiş</button>
        </div>
        <div class="term-output" data-role="tout">Sinov: uzun buyruq yoki papka nomini boşidan yozib Tab bosing.</div>
        <div class="term-input-row">
          <span class="term-prompt">${WU.esc(prompt)}</span>
          <input type="text" class="term-input" data-role="tinp" value="${WU.esc(partial)}" spellcheck="false" />
        </div>
      </div>
      <div data-role="tfb" class="mt-2"></div>
    `;
    const inp = host.querySelector('[data-role="tinp"]');
    const out = host.querySelector('[data-role="tout"]');
    const fb = host.querySelector('[data-role="tfb"]');
    function complete() {
      inp.value = full;
      out.textContent += `\n${partial}  [Tab]  →  ${full}`;
      fb.innerHTML = `<div class="callout safe">🎉 Ajoyib! Tab tugmasi bilan ‘${WU.esc(full)}’ xatosiz töldirildi.</div>`;
      if (onWin) onWin();
    }
    host.querySelector('[data-act="do-tab"]').addEventListener("click", complete);
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Tab") { e.preventDefault(); complete(); }
    });
  }

  function renderHwCheck(host, item, onWin) {
    const sets = {
      "CH5-CHK-04": ["Ekran yorqinligini minimum/maksimumga özgartirib köring", "Bir xil rangli fonda ölik piksel yöqligini tekşiring", "Har bir klaviatura tugmasi va Fn rejimini sinang", "Touchpad 2/3 barmoqli jestlarini tekşiring"],
      "CH5-CHK-05": ["USB portlarga fleşka ulab köring", "HDMI / ikkinci monitor ciqişini tekşiring", "Wi-Fi va Bluetooth ulanişini sinang", "Kamera, mikrofon va dinamik ovozini tekşiring"],
      "CH5-CHK-07": ["Korpus va şarnirda yoriq/böşaşiş yöqligini köring", "Zaryadlovci kabel va rozetka qizişini tekşiring", "Yuklamada sovutiş şovqini va haroratni kuzating"],
    };
    const itemsList = sets[item.id] || [item.explanation];
    host.innerHTML = `
      <div class="callout"><strong>Amaliy tekşiruv:</strong> ${WU.esc(item.command)} — har bir bandni tekşirib belgilang.</div>
      ${itemsList.map((ln, i) => `
        <label style="display:flex;gap:10px;padding:10px 12px;border:1px solid var(--border);border-radius:8px;margin-bottom:8px;cursor:pointer;background:var(--surface-alt);">
          <input type="checkbox" data-hw="${i}" style="width:20px;height:20px;" />
          <span class="text-sm fw-bold">${WU.esc(ln)}</span>
        </label>`).join("")}
      <div data-role="hwfb" class="mt-2"></div>
    `;
    const chks = Array.from(host.querySelectorAll("[data-hw]"));
    chks.forEach((c) => c.addEventListener("change", () => {
      if (chks.every((x) => x.checked)) {
        host.querySelector('[data-role="hwfb"]').innerHTML = `<div class="callout safe">🎉 Barca tekşiruv bandlari bajarildi!</div>`;
        if (onWin) onWin();
      }
    }));
  }

  WU.VIEWS.lab = function (root, itemId) {
    if (activeCleanup) { activeCleanup(); activeCleanup = null; }

    const item = WU.getItemById(itemId) || (WU.DATA.ITEMS || [])[0];
    if (!item) {
      root.innerHTML = `<div class="page-shell"><div class="callout danger">Element topilmadi: ${WU.esc(itemId)}</div></div>`;
      return;
    }

    WU.ENGINE.srs.markViewed(item.id);
    const params = new URLSearchParams(location.hash.split("?")[1] || "");
    let mode = params.get("mode") || "view";
    if (!["view", "practice", "test"].includes(mode)) mode = "view";
    let varIdx = parseInt(params.get("v"), 10) || 0;
    const hasVariants = item.variants && item.variants.length > 0;
    if (varIdx < 0 || varIdx >= (item.variants ? item.variants.length : 0)) varIdx = 0;

    const activeVar = hasVariants ? item.variants[varIdx] : null;
    const curCmd = activeVar ? activeVar.command : ((item.keySpec && item.keySpec.expectedCmd) || item.command);
    const curDisplayCmd = activeVar ? activeVar.command : item.command;
    const curPurpose = activeVar ? activeVar.purposeSimple : item.purposeSimple;
    const curKeySpec = activeVar ? activeVar.keySpec : item.keySpec;
    const curScene = activeVar ? activeVar.sceneSpec : item.sceneSpec;
    const curTermOut = activeVar && activeVar.terminalOutput
      ? activeVar.terminalOutput
      : (WU.DATA.SIM_OUTPUTS[item.id] || "");

    const nav = WU.getNeighbors(item.id);
    const srsSt = WU.ENGINE.srs.get(item.id);

    const variantsBar = hasVariants
      ? `<div class="variant-bar">
          <span class="text-xs fw-bold text-soft">Variantlar:</span>
          ${item.variants.map((v, i) => `<button type="button" class="variant-pill ${i === varIdx ? "active" : ""}" data-vidx="${i}">${WU.esc(v.label)}</button>`).join("")}
        </div>`
      : "";

    const safetyHtml = `
      ${item.safety.warningText ? `<div class="callout ${item.safety.level === "danger" ? "danger" : "caution"}">${WU.esc(item.safety.warningText)}</div>` : ""}
      ${item.safety.requiresAdmin ? `<div class="callout caution" style="margin-top:8px;"><strong>🛡️ Administrator huquqi kerak:</strong> ${WU.esc(item.safety.adminNote)}</div>` : ""}
      ${item.versionInfo.diffNote || item.versionInfo.editionNote ? `<div class="callout" style="margin-top:8px;"><strong>💻 Windows versiyasi (${WU.esc(item.versionInfo.badge)}):</strong> ${WU.esc(item.versionInfo.diffNote)} ${WU.esc(item.versionInfo.editionNote)}</div>` : ""}
      ${item.sourceUncertainty ? `<div class="callout rules" style="margin-top:8px;"><strong>🔎 Manba qaydi:</strong> ${WU.esc(item.sourceUncertainty)}</div>` : ""}
    `;

    root.innerHTML = `
      <div class="page-shell">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-3 no-print">
          <div class="flex items-center gap-2 flex-wrap">
            <a href="#/book/${item.page}" class="btn btn-sm">${WU.icon("back")} Kitob (${item.page}-bet)</a>
            <span class="badge-id">${item.id}</span>
            ${WU.safetyBadge(item.safety)}
            ${WU.ENGINE.srs.statusLabel(srsSt.status)}
          </div>
          <div class="flex gap-2">
            ${nav.prev ? `<a href="#/lab/${nav.prev.id}?mode=${mode}" class="btn btn-sm">${WU.icon("back")} Oldingi</a>` : ""}
            ${nav.next ? `<a href="#/lab/${nav.next.id}?mode=${mode}" class="btn btn-sm btn-primary">Keyingi ${WU.icon("next")}</a>` : ""}
          </div>
        </div>

        <div class="card mb-3">
          <div class="text-xs fw-bold text-soft">${WU.esc(item.sectionTitle)} • ${item.page}-bet</div>
          <h1 style="margin:6px 0 8px;font-size:1.5rem;font-family:var(--font-mono);color:var(--brand-700);word-break:break-word;">${WU.esc(curDisplayCmd)}</h1>
          <p style="margin:0 0 8px;font-size:1.05rem;font-weight:600;">${WU.esc(curPurpose)}</p>
          <div class="flex flex-wrap gap-2 items-center text-sm text-muted">
            <span class="badge badge-info">📍 Qayerda: ${WU.esc(curKeySpec.inputWhere || "Windows")}</span>
            <button type="button" class="btn btn-xs" data-role="toggle-hint">${WU.icon("hint")} Hint / Eslab qoliş usuli</button>
          </div>
          <div class="inline-hint-box hidden mt-2" data-role="hint-panel">
            <strong>${WU.esc(item.hint.question)}</strong> ${WU.esc(item.hint.text)}
          </div>
          ${renderSimpleAnatomyHtml(item, curDisplayCmd, curCmd, curKeySpec, curPurpose)}
        </div>

        ${safetyHtml}
        ${variantsBar}

        <div class="mode-tabs no-print">
          <button type="button" class="mode-tab ${mode === "view" ? "active" : ""}" data-mode="view">A. Köriş (Animatsiya)</button>
          <button type="button" class="mode-tab ${mode === "practice" ? "active" : ""}" data-mode="practice">B. Bajarib köriş (Simulyatsiya)</button>
          <button type="button" class="mode-tab ${mode === "test" ? "active" : ""}" data-mode="test">C. Test (Özingizni sinang)</button>
        </div>

        <div id="lab-mode-host" class="card"></div>

        <details class="card mt-3">
          <summary class="fw-bold" style="cursor:pointer;">📖 Kitobdagi asl izoh (saqlangan manba)</summary>
          <div class="mt-2 text-sm">
            <div><strong>Tuşuntiriş:</strong> ${WU.esc(item.explanation)}</div>
            <div class="text-xs text-soft mt-2"><strong>Asl matn:</strong> ${WU.esc(item.sourceOriginal)}</div>
          </div>
        </details>
      </div>
    `;

    root.querySelector('[data-role="toggle-hint"]').addEventListener("click", () => {
      root.querySelector('[data-role="hint-panel"]').classList.toggle("hidden");
    });
    root.querySelectorAll("[data-mode]").forEach((b) => {
      b.addEventListener("click", () => {
        location.hash = `#/lab/${item.id}?mode=${b.dataset.mode}${hasVariants ? `&v=${varIdx}` : ""}`;
      });
    });
    root.querySelectorAll("[data-vidx]").forEach((b) => {
      b.addEventListener("click", () => {
        location.hash = `#/lab/${item.id}?mode=${mode}&v=${b.dataset.vidx}`;
      });
    });

    const host = document.getElementById("lab-mode-host");

    // ── MODE A: KÖRIŞ (Animation) ─────────────────────────────────────────
    if (mode === "view") {
      const ctrl = WU.ENGINE.animator.mount(host, { ...item, command: curDisplayCmd, purposeSimple: curPurpose, keySpec: curKeySpec }, curScene, curKeySpec, curTermOut);
      activeCleanup = () => { if (ctrl && ctrl.destroy) ctrl.destroy(); };
      return;
    }

    // ── MODE B: BAJARIB KÖRIŞ (Simulation) ────────────────────────────────
    if (mode === "practice") {
      const onWin = () => {
        WU.ENGINE.srs.recordResult(item.id, true);
        WU.toast("Ajoyib! Amalni muvaffaqiyatli bajardingiz!");
      };
      if (item.safety.sensitiveSecret && item.tableType !== "scenario") {
        WU.ENGINE.terminalSim.render(host, item, curCmd, curTermOut, { isPS: item.tableType === "powershell" });
        return;
      }
      if (curKeySpec.mode === "winre_steps") {
        renderWinreSteps(host, onWin);
        return;
      }
      if (curKeySpec.mode === "term_key") {
        renderTermKeyChallenge(host, item, curScene.sceneType === "powershell", onWin);
        return;
      }
      if (curKeySpec.mode === "hw_check") {
        renderHwCheck(host, item, onWin);
        return;
      }
      if (curKeySpec.mode === "mouse" || curKeySpec.mode === "keymouse") {
        const mc = WU.ENGINE.mouseSim.render(host, { ...item, command: curDisplayCmd, keySpec: curKeySpec }, onWin);
        activeCleanup = () => { if (mc && mc.destroy) mc.destroy(); };
        return;
      }
      if (curKeySpec.mode === "touchpad") {
        const tc = WU.ENGINE.touchpadSim.render(host, { ...item, command: curDisplayCmd, keySpec: curKeySpec }, onWin);
        activeCleanup = () => { if (tc && tc.destroy) tc.destroy(); };
        return;
      }
      if (item.tableType === "scenario") {
        const sSteps = item.scenarioSteps || [];
        const firstRunnable = sSteps.find((s) => s.runnableCmd && !s.isSecret);
        host.innerHTML = `
          <div class="fw-black mb-2">Qadamma-qadam diagnostika maşqi</div>
          <div class="text-sm text-muted mb-3">Har bir qadamni öqing, bajarganingizda belgilang va buyruqli qadamlarda <strong>“Şu qadamni sinaş”</strong> tugmasini bosing:</div>
          ${sSteps.map((st, i) => `
            <div style="padding:10px 12px;border:1px solid var(--border);border-radius:9px;margin-bottom:8px;background:var(--surface-alt);">
              <label style="display:flex;gap:10px;cursor:pointer;align-items:flex-start;">
                <input type="checkbox" style="width:20px;height:20px;margin-top:2px;" />
                <span class="text-sm"><strong>${st.stepNum}-qadam:</strong> ${WU.esc(st.text)}</span>
              </label>
              <div class="mt-2" style="padding-left:30px;">
                ${st.isSecret
                  ? '<span class="badge badge-caution">🔒 Maxfiylik himoyasi — bu qadam faqat nazariy köriladi</span>'
                  : (st.runnableCmd
                    ? `<button type="button" class="btn btn-xs btn-accent" data-scn-idx="${i}">▶ Şu qadamni sinaş: <code>${WU.esc(st.runnableCmd.slice(0, 42))}${st.runnableCmd.length > 42 ? "…" : ""}</code></button>`
                    : '<span class="text-xs text-soft">(Vizual / tekşiruv qadami)</span>')}
              </div>
            </div>`).join("")}
          <div id="scn-term-host" class="mt-3"></div>
        `;
        const termHost = document.getElementById("scn-term-host");
        function loadStep(st) {
          if (!st || !st.runnableCmd || st.isSecret) {
            termHost.innerHTML = item.safety.sensitiveSecret
              ? `<div class="callout caution"><strong>🔒 Maxfiylik himoyasi:</strong> Parol tiklaş / Wi-Fi kaliti ciqaradigan amallar uşbu öquv platformasida bajartirilmaydi.</div>`
              : `<div class="callout safe">Bu ssenariydagi barca qadamlar vizual yoki tizim menyusi orqali bajariladi — yuqoridagi bandlarni belgilang.</div>`;
            return;
          }
          const ctrl = WU.ENGINE.terminalSim.render(
            termHost,
            { ...item, safety: { ...item.safety, sensitiveSecret: false, practiceBlockedForSecrets: false } },
            st.runnableCmd,
            `[Ssenariy ${st.stepNum}-qadam bajarildi (demo)]\nBuyruq: ${st.runnableCmd}`,
            { onSuccess: onWin, isWinR: st.shell === "winr", isPS: st.shell === "powershell" }
          );
          activeCleanup = () => { if (ctrl && ctrl.destroy) ctrl.destroy(); };
        }
        loadStep(firstRunnable);
        host.querySelectorAll("[data-scn-idx]").forEach((b) => {
          b.addEventListener("click", () => {
            const st = sSteps[parseInt(b.dataset.scnIdx, 10)];
            loadStep(st);
            termHost.scrollIntoView({ behavior: "smooth", block: "nearest" });
          });
        });
        return;
      }

      if (["command", "script", "compare"].includes(curKeySpec.mode)) {
        const isWinR = !!curKeySpec.isWinR || item.tableType === "winr";
        const isPS = !!curKeySpec.isPS || curScene.sceneType === "powershell" || item.tableType === "powershell" || item.tableType === "winget";
        const ctrl = WU.ENGINE.terminalSim.render(host, { ...item, keySpec: curKeySpec }, curCmd, curTermOut, {
          onSuccess: onWin,
          isWinR,
          isPS,
          requiresAdmin: !!curKeySpec.requiresAdmin,
          acceptPattern: curKeySpec.acceptPattern || "",
        });
        activeCleanup = () => { if (ctrl && ctrl.destroy) ctrl.destroy(); };
        return;
      }

      // Keyboard shortcut interactive practice (with live hardware mouse HUD + desktop context menu + 3D KeyOSD!)
      host.innerHTML = `
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <div class="fw-black">Virtual yoki haqiqiy klaviaturada bajaring: <span class="book-cmd">${WU.esc(curDisplayCmd)}</span></div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="hw-live-pill">🟢 Qurilma integratsiyasi: Klaviatura + Sicqonca + Touchpad</span>
            <button type="button" class="btn btn-xs" data-act="reset-key-stage">${WU.icon("replay")} Qayta boşlaş</button>
          </div>
        </div>
        <div class="lab-practice-grid mb-3">
          <div data-role="practice-stage"></div>
          <div data-role="practice-mouse-hud"></div>
        </div>
        <div data-role="practice-kbd"></div>
        <div data-role="practice-fb" class="mt-3"></div>
      `;
      const pStage = host.querySelector('[data-role="practice-stage"]');
      const pHud = host.querySelector('[data-role="practice-mouse-hud"]');
      const pKbd = host.querySelector('[data-role="practice-kbd"]');
      const pFb = host.querySelector('[data-role="practice-fb"]');
      const stageItem = { ...item, command: curDisplayCmd, purposeSimple: curPurpose, keySpec: curKeySpec };
      WU.ENGINE.stage.render(pStage, stageItem, curScene, curTermOut, 0, null);
      const hudCtrl = WU.ENGINE.mouseSim.mountHud(pHud, { compact: true });
      WU.ENGINE.stage.bindInteractive(pStage, hudCtrl);
      let osdHideTimer = null;
      const kCtrl = WU.ENGINE.keyboard.render(pKbd, {
        targetKeys: curKeySpec.keys || [],
        holdKeys: curKeySpec.hold || [],
        sequence: curKeySpec.sequence || [],
        interactive: true,
        osReserved: !!curKeySpec.osReserved,
        onKeyPress(_pressedKey, activeArr) {
          WU.ENGINE.stage.showLiveOsd(pStage, activeArr);
          clearTimeout(osdHideTimer);
          osdHideTimer = setTimeout(() => WU.ENGINE.stage.showLiveOsd(pStage, []), 1400);
        },
        onMatch(ok, msg) {
          if (ok) {
            clearTimeout(osdHideTimer);
            WU.ENGINE.stage.render(pStage, stageItem, curScene, curTermOut, curScene.steps.length - 1, null);
            WU.ENGINE.stage.bindInteractive(pStage, hudCtrl);
            pFb.innerHTML = `<div class="callout safe" style="margin:0;">🎉 ${WU.esc(msg)} Natija ekranda körsatildi!</div>`;
            onWin();
          } else {
            pFb.innerHTML = `<div class="callout" style="margin:0;">👍 ${WU.esc(msg)}</div>`;
          }
        },
        onMismatch(diag) {
          pFb.innerHTML = `<div class="callout caution" style="margin:0;">⚠️ ${WU.esc(diag)}</div>`;
        },
      });
      host.querySelector('[data-act="reset-key-stage"]').addEventListener("click", () => {
        if (kCtrl && kCtrl.clearLatched) kCtrl.clearLatched();
        WU.ENGINE.stage.render(pStage, stageItem, curScene, curTermOut, 0, null);
        WU.ENGINE.stage.bindInteractive(pStage, hudCtrl);
        pFb.innerHTML = "";
        WU.toast("Simulyatsiya boşlanğic holatga qaytdi");
      });
      activeCleanup = () => {
        clearTimeout(osdHideTimer);
        if (kCtrl && kCtrl.destroy) kCtrl.destroy();
        if (hudCtrl && hudCtrl.destroy) hudCtrl.destroy();
      };
      return;
    }

    // ── MODE C: TEST ────────────────────────────────────────────────────────
    const q = item.quiz;
    const letters = ["A", "B", "C", "D"];
    host.innerHTML = `
      <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
        <div class="fw-black" style="font-size:1.08rem;">Savol (ixtiyoriy — majburiy emas)</div>
        <button type="button" class="btn btn-xs btn-accent" data-role="quiz-hint">${WU.icon("hint")} Javobdan oldin Hint</button>
      </div>
      <div class="inline-hint-box hidden mb-3" data-role="quiz-hint-box"><strong>${WU.esc(item.hint.question)}</strong> ${WU.esc(item.hint.text)}</div>
      <p class="fw-bold" style="white-space:pre-line;font-size:1rem;">${WU.esc(q.question)}</p>
      <div data-role="opts">
        ${q.options.map((opt, oi) => `
          <button type="button" class="quiz-option" data-oi="${oi}">
            <span class="quiz-opt-letter">${letters[oi] || oi + 1}</span>
            <span class="quiz-option-text" style="font-family:var(--font-mono);">${WU.esc(opt)}</span>
          </button>`).join("")}
      </div>
      <div data-role="quiz-fb" class="mt-2"></div>
    `;

    host.querySelector('[data-role="quiz-hint"]').addEventListener("click", () => {
      host.querySelector('[data-role="quiz-hint-box"]').classList.toggle("hidden");
    });

    host.querySelectorAll(".quiz-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = parseInt(btn.dataset.oi, 10);
        const correct = picked === q.answerIndex;
        host.querySelectorAll(".quiz-option").forEach((b, bi) => {
          b.disabled = true;
          if (bi === q.answerIndex) b.classList.add("correct");
          else if (bi === picked && !correct) b.classList.add("wrong");
        });
        WU.ENGINE.srs.recordResult(item.id, correct);
        host.querySelector('[data-role="quiz-fb"]').innerHTML = `
          <div class="callout ${correct ? "safe" : "danger"} answer-reveal-body">
            <strong>${correct ? "✅ Barakalla! Töğri javob." : "❌ Bu safar xato — bu element qayta eslaş röyxatiga qöşildi."}</strong>
            <div class="mt-2">${WU.esc(q.explanation)}</div>
          </div>
          <div class="flex gap-2 mt-2">
            <a href="#/lab/${item.id}?mode=view" class="btn btn-sm">Animatsiyani köriş</a>
            ${nav.next ? `<a href="#/lab/${nav.next.id}?mode=test" class="btn btn-sm btn-primary">Keyingi savol →</a>` : ""}
          </div>
        `;
      });
    });
  };
})();
