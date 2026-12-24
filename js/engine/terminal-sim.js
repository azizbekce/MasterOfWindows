/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — 100% Sandboxed Win+R / CMD / PowerShell / winget / Script v6
   NEVER executes real system commands. Supports:
   - Authentic Windows 11 Run (Win+R) Dialog that launches real simulated
     Windows 11 applets (msinfo32, dxdiag, resmon, perfmon /rel, .msc, .cpl, etc.)
   - Windows 11 Terminal Tab Strip chrome + live line-by-line streaming output
   - Single-line commands & multi-line script editor (<textarea>)
   - Live animated green stream for matrix.bat (+ Ctrl+C stop)
   - Speech preview banner for SpeechSynthesizer (PS 5.1)
   - Reset, Undo, Tab completion, Up/Down history, F7 modal, Ctrl+C, Admin toggle
   - Smart Uzbek mistake diagnosis, acceptPattern, XAVFLI demo safety,
     and strict sensitive-secret blocking.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  function makeInitialVfs() {
    return {
      cwd: "C:\\Users\\Oquvchi",
      dirs: {
        "C:\\Users\\Oquvchi": ["Desktop", "Documents", "Downloads", "fayl.txt", "eski.txt", "dars.txt"],
        "C:\\Users\\Oquvchi\\Documents": ["Windows_Ustasi.pdf", "hisobot.txt"],
        "C:\\Users\\Oquvchi\\Downloads": ["Jadval.pdf", "setup.exe"],
        "C:\\Temp\\Test": ["eski1.tmp", "namuna.txt"],
        "C:\\Source": ["rasm.jpg", "dars.docx"],
        "D:\\Backup": [],
      },
      spoolerRunning: true,
      firewallOn: true,
      dnsFlushed: false,
      lastAction: "",
    };
  }

  function normCmd(s) {
    return String(s || "")
      .replace(/[‘’`]/g, "'")
      .replace(/söz|so'z|soz/gi, "söz")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function diagnoseMistake(typed, expected, isPS) {
    const t = typed.trim();
    const e = expected.trim();
    if (!t) return "Buyruq böş. Körsatilgan namunani yozib Enter bosing.";

    if (/^sc\s+/i.test(t) && /=[A-Za-z]/.test(t) && /=\s/.test(e)) {
      return "Xato: CMD dagi ‘sc’ buyruğida ‘=’ belgisidan KEYIN bitta böş joy (probel) qöyiş ŞART! Masalan: state= all yoki start= auto.";
    }
    if (/^cd\s+[A-Za-z]:\\[^"]+\s+[^"]+/i.test(t) && !t.includes('"')) {
      return "Xato: Papka nomida böş joy (probel) bor — manzilni qöştirnoq iciga oling! Masalan: cd \"C:\\Mening fayllarim\".";
    }
    if (isPS && /^(dir \/a|del \/f|sc query state=)/i.test(t)) {
      return "Diqqat: Bu CMD uslubidagi buyruq! Kitobda aytilganidek PowerShell da ‘dir /a’, ‘del /f’ va ‘sc’ farq qiladi.";
    }
    if (!isPS && /^(get-childitem|get-process|get-service|remove-item|stop-process)/i.test(t)) {
      return "Diqqat: Bu PowerShell buyruği! Uni PowerShell yoki Windows Terminal oynasida yoziş kerak.";
    }
    if (t.includes("-") && e.includes("/") && !e.includes("-")) {
      return "Tekşiring: Bu buyruqda ‘-’ örniga ‘/’ (sleş) belgisi işlatiladi. Töğri yozilişi: " + e;
    }
    if (t.includes("/") && e.includes("-") && !e.includes("/")) {
      return "Tekşiring: PowerShell / winget parametrlarida odatda ‘-’ (tire) işlatiladi. Töğri yozilişi: " + e;
    }

    const eTokens = e.split(/\s+/);
    const tTokens = t.split(/\s+/);
    const missing = eTokens.filter((tok) => !tTokens.some((x) => normCmd(x) === normCmd(tok)));
    const firstWordMismatch = tTokens[0] && eTokens[0] && normCmd(tTokens[0]) !== normCmd(eTokens[0]);
    if (firstWordMismatch) {
      return `Buyruq nomi notöğri: siz ‘${tTokens[0]}’ yozdingiz, kutilgan boşlanişi ‘${eTokens[0]}’.`;
    }
    if (missing.length && missing.length <= 4) {
      return `Buyruqda quyidagi qism(lar) yetişmayapti yoki xato yozilgan: ‘${missing.join(" ")}’. Töliq körinişi: ${e}`;
    }
    return `Kiritilgan matn töliq mos kelmadi. Siz: ‘${t}’ — Kutilgan: ‘${e}’. Böş joylar va belgilarni tekşiring.`;
  }

  function matchesPattern(nVal, nExp, acceptPattern) {
    if (acceptPattern === "any_help" && /\s+\/\?$/.test(nVal)) return true;
    if (acceptPattern === "any_clip" && /\|\s*clip$/.test(nVal)) return true;
    if (acceptPattern === "any_redirect" && /\s>+\s*\S+/.test(nVal)) return true;
    return false;
  }

  WU.ENGINE.terminalSim = {
    render(container, item, expectedCmd, termOut, opts) {
      if (!container) return;
      const options = Object.assign({
        onSuccess: null,
        isWinR: false,
        isPS: false,
        requiresAdmin: false,
        acceptPattern: "",
      }, opts || {});

      const ks = (item && item.keySpec) || {};
      const isSecret = !!(item.safety && item.safety.sensitiveSecret);
      const isDanger = !!(item.safety && item.safety.dangerDemoOnly);
      const needAdmin = !!(options.requiresAdmin || (item.safety && item.safety.requiresAdmin) || ks.requiresAdmin);
      const isMultiLine = !!(expectedCmd.includes("\n") || ks.isMultiLine);
      const isMatrix = !!(ks.isMatrix || (item && item.id === "CH4-SCR-05"));
      const isSpeech = !!(ks.isSpeech || (item && item.id === "CH4-SCR-06"));
      const acceptPattern = options.acceptPattern || ks.acceptPattern || "";

      // STRICT SECRET PROTECTION: Never let the student execute password/key extraction!
      if (isSecret) {
        container.innerHTML = `
          <div class="callout caution">
            <div class="callout-title">${WU.icon("shield")} Maxfiylik himoyasi — Bajariş bloklangan</div>
            Kitobdagi xavfsizlik qoidasiga köra, parol, Wi-Fi kaliti yoki litsenziya kalitini ciqaradigan amallarni öquvciga bajartirmaymiz.
            Quyida faqat <strong>yaşirilgan namuna</strong> körsatiladi:
          </div>
          <div class="term-sandbox ${options.isPS ? "ps-theme" : "cmd-theme"}">
            <div class="term-bar">
              <span>Himoyalangan demo köriniş</span>
              <span class="badge badge-caution">🔒 Faqat öqiş</span>
            </div>
            <div class="term-output">${WU.esc(termOut || "[MAXFIYLIK HIMOYASI]\nQiymat: •••••••••••• (yaşirilgan)")}</div>
          </div>
        `;
        return;
      }

      const history = [];
      let histPos = 0;
      let adminOn = !needAdmin;
      let vfs = makeInitialVfs();
      let undoStack = [];
      let dangerConfirmed = !isDanger;
      let matrixTimer = null;
      let streamTimer = null;

      const themeCls = options.isWinR ? "run-theme" : (options.isPS ? "ps-theme" : "cmd-theme");
      const tabLabel = options.isPS ? "PS Windows PowerShell" : ">_ Command Prompt";
      const titleTxt = options.isWinR
        ? "Run (Выполнить) — Win + R"
        : (isMultiLine
          ? (options.isPS ? "PowerShell Skript Muharriri — Xavfsiz sandbox" : "CMD Batch (.bat) Muharriri — Xavfsiz sandbox")
          : (options.isPS ? "Administrator: Windows PowerShell — Xavfsiz sandbox" : "Command Prompt — Xavfsiz sandbox"));
      const promptTxt = options.isWinR ? "Open:" : (options.isPS ? "PS C:\\Users\\Oquvchi>" : "C:\\Users\\Oquvchi>");

      function stopTimers() {
        if (matrixTimer) { clearInterval(matrixTimer); matrixTimer = null; }
        if (streamTimer) { clearInterval(streamTimer); streamTimer = null; }
      }

      const warningsHtml = `
        ${isDanger ? `<div class="callout danger">
          <div class="callout-title">⛔ XAVFLI! Qaytariladigan demo muhiti</div>
          Bu buyruq haqiqiy kompyuterda ma’lumotlarga zarar yetkazişi mumkin. Bu yerda faqat xavfsiz <strong>soxta demo</strong> sifatida işlaydi va ‘Qayta boşlaş’ bilan tozalanadi.
          <div class="mt-2"><button type="button" class="btn btn-sm btn-danger" data-act="confirm-danger">Tuşundim, xavfsiz demoda köraman</button></div>
        </div>` : ""}
        ${needAdmin ? `<div class="callout caution">
          <div class="callout-title">🛡️ Administrator huquqi kerak</div>
          Haqiqiy kompyuterda bu buyruq ucun <strong>kattalar yoki öqituvcidan</strong> yordam sörang (Ctrl + Shift + Enter). Pastdagi ‘Admin rejimi’ tugmasi orqali sinab köring.
        </div>` : ""}
      `;

      const defaultWinRPreview = `
        <div style="color:rgba(255,255,255,.92);font-size:0.82rem;font-weight:700;padding:10px 18px;border-radius:999px;background:rgba(15,23,42,.55);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.22);">
          ⊞ Windows 11 Iş stoli — yuqorida <code>${WU.esc(expectedCmd)}</code> yozib <strong>OK</strong> yoki <strong>Enter</strong> bosing
        </div>`;

      if (options.isWinR && !isMultiLine) {
        container.innerHTML = `
          ${warningsHtml}
          <div class="run-dialog-card mb-3" style="max-width:100%;">
            <div class="run-dialog-titlebar">
              <span class="flex items-center gap-2">
                <span class="win-app-ico" style="background:#2563EB;color:#fff;">⊞</span>
                <span>${WU.esc(titleTxt)}</span>
              </span>
              <div class="flex flex-wrap gap-2 items-center">
                <button type="button" class="btn btn-xs ${adminOn ? "btn-safe" : ""}" data-act="toggle-admin">${adminOn ? "🛡️ Admin: YOQIQ" : "👤 Oddiy rejim"}</button>
                <button type="button" class="btn btn-xs" data-act="fill-example">Namuna yoziş</button>
                <button type="button" class="btn btn-xs" data-act="f7">F7 Tarix</button>
                <button type="button" class="btn btn-xs" data-act="undo">↶ Bekor qiliş</button>
                <button type="button" class="btn btn-xs" data-act="reset">${WU.icon("replay")} Qayta boşlaş</button>
              </div>
            </div>
            <div class="run-dialog-body">
              <div class="text-sm text-muted mb-2">Dastur, papka, hujjat yoki buyruq nomini yozing — Windows uni xavfsiz öquv ekranida ocadi:</div>
              <div class="flex gap-2 items-center flex-wrap">
                <strong class="text-sm" data-role="prompt">Open:</strong>
                <input type="text" class="input" data-role="inp" style="flex:1;min-width:200px;font-family:var(--font-mono);font-weight:700;" placeholder="${WU.esc(expectedCmd)}" autocomplete="off" spellcheck="false" />
                <button type="button" class="btn btn-sm btn-primary" data-act="run">OK (Bajariş)</button>
              </div>
            </div>
          </div>

          <div class="sim-stage-shell" style="margin-bottom:26px;">
            <div class="mon-webcam"></div>
            <div class="win-screen scene-bloom" style="min-height:230px;aspect-ratio:auto;">
              <div class="win-desktop-area" data-role="winr-preview" style="padding:14px;">
                ${defaultWinRPreview}
              </div>
            </div>
            <div class="mon-chin"><span class="mon-brand">MEHNATKAŞ</span><span class="mon-led"></span></div>
          </div>

          <div class="term-sandbox run-theme">
            <div class="term-output" data-role="out" style="min-height:68px;max-height:130px;font-size:0.78rem;">[Win + R Xavfsiz jurnal] Kutilayotgan buyruq: ${WU.esc(expectedCmd)}\n</div>
          </div>
          <div class="mt-2" data-role="feedback"></div>
        `;
      } else {
        container.innerHTML = `
          ${warningsHtml}
          <div class="term-sandbox ${themeCls} ${isMatrix ? "matrix-sandbox" : ""}">
            <div class="term-w11-header">
              <div class="flex items-center gap-2">
                <span class="term-w11-tab">${WU.esc(tabLabel)} <span style="opacity:.6;margin-left:4px;">×</span></span>
                <span style="opacity:.55;padding:0 6px;">+ &nbsp;▾</span>
              </div>
              <span style="opacity:.65;letter-spacing:6px;font-size:0.72rem;">─ □ ✕</span>
            </div>
            <div class="term-bar">
              <span>${WU.esc(titleTxt)}</span>
              <div class="flex flex-wrap gap-2 items-center">
                <button type="button" class="btn btn-xs ${adminOn ? "btn-safe" : ""}" data-act="toggle-admin">${adminOn ? "🛡️ Admin: YOQIQ" : "👤 Oddiy rejim"}</button>
                <button type="button" class="btn btn-xs" data-act="fill-example">${isMultiLine ? "Namuna skriptni yuklaş" : "Namuna yoziş"}</button>
                ${isMatrix ? '<button type="button" class="btn btn-xs btn-danger" data-act="stop-matrix">Ctrl + C (Töxtatiş)</button>' : ""}
                ${!isMultiLine ? '<button type="button" class="btn btn-xs" data-act="f7">F7 Tarix</button>' : ""}
                <button type="button" class="btn btn-xs" data-act="undo">↶ Bekor qiliş</button>
                <button type="button" class="btn btn-xs" data-act="reset">${WU.icon("replay")} Qayta boşlaş</button>
              </div>
            </div>
            <div class="term-output" data-role="out">Microsoft Windows [Version 10.0.22631.4317 — Xavfsiz öquv simulyatori]\nKutilayotgan maşq:\n${WU.esc(expectedCmd)}\n</div>
            ${isSpeech ? `<div style="padding:8px 14px;background:rgba(96,165,250,.16);border-top:1px solid rgba(148,163,184,.25);display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="speech-wave"><span></span><span></span><span></span><span></span></span>
              <span class="text-sm">Brauzerda xavfsiz ovoz sinovi (PowerShell 5.1 misoli):</span>
              <button type="button" class="btn btn-xs btn-primary" data-act="speak-demo">🔊 Ovozni eşitib köriş</button>
            </div>` : ""}
            ${isMultiLine
              ? `<div style="padding:10px 12px;border-top:1px solid rgba(148,163,184,.25);background:rgba(0,0,0,.22);">
                   <textarea class="term-script-input" data-role="inp" rows="5" placeholder="Skript qatorlarini kiriting yoki ‘Namuna skriptni yuklaş’ tugmasini bosing…" spellcheck="false"></textarea>
                   <div class="flex gap-2 mt-2" style="justify-content:flex-end;">
                     <button type="button" class="btn btn-sm btn-primary" data-act="run">▶ Skriptni sinov muhitida işga tuşiriş</button>
                   </div>
                 </div>`
              : `<div class="term-input-row">
                   <span class="term-prompt" data-role="prompt">${WU.esc(promptTxt)}</span>
                   <input type="text" class="term-input" data-role="inp" placeholder="Buyruqni yozib Enter bosing…" autocomplete="off" spellcheck="false" />
                   <button type="button" class="btn btn-sm btn-primary" data-act="run">Bajariş</button>
                 </div>`
            }
          </div>
          <div class="mt-2" data-role="feedback"></div>
          <div class="text-xs text-soft mt-2">
            ${isMultiLine
              ? "Skript haqiqiy kompyuteringizda işga tuşirilmaydi — faqat uşbu xavfsiz öquv oynasida demo natijasi körsatiladi."
              : "Tezkor tugmalar: <strong>↑ / ↓</strong> eski buyruq, <strong>Tab</strong> avto-töldiriş, <strong>F7</strong> tarix, <strong>Ctrl + C</strong> töxtatiş, <strong>cls</strong> tozalaş."}
          </div>
        `;
      }

      const outEl = container.querySelector('[data-role="out"]');
      const inpEl = container.querySelector('[data-role="inp"]');
      const promptEl = container.querySelector('[data-role="prompt"]');
      const fbEl = container.querySelector('[data-role="feedback"]');
      const winrPreviewEl = container.querySelector('[data-role="winr-preview"]');
      const adminBtn = container.querySelector('[data-act="toggle-admin"]');
      const confirmBtn = container.querySelector('[data-act="confirm-danger"]');
      const stopMatrixBtn = container.querySelector('[data-act="stop-matrix"]');
      const speakBtn = container.querySelector('[data-act="speak-demo"]');

      function appendOut(txt) {
        outEl.textContent += txt + "\n";
        outEl.scrollTop = outEl.scrollHeight;
      }

      function streamOut(txt) {
        if (streamTimer) { clearInterval(streamTimer); streamTimer = null; }
        const lines = String(txt || "").split("\n");
        if (lines.length <= 2 || WU.state.animMode === "off") {
          appendOut(txt);
          return;
        }
        let idx = 1;
        appendOut(lines[0]);
        const chunk = lines.length > 16 ? 3 : 1;
        streamTimer = setInterval(() => {
          if (!document.body.contains(container)) { stopTimers(); return; }
          const slice = lines.slice(idx, idx + chunk);
          idx += chunk;
          if (slice.length) appendOut(slice.join("\n"));
          if (idx >= lines.length) {
            clearInterval(streamTimer);
            streamTimer = null;
          }
        }, 32);
      }

      function updatePrompt() {
        if (!promptEl) return;
        if (options.isWinR) promptEl.textContent = "Open:";
        else if (options.isPS) promptEl.textContent = `PS ${vfs.cwd}>`;
        else promptEl.textContent = `${vfs.cwd}>`;
      }

      function pushUndo() {
        undoStack.push({
          vfs: JSON.parse(JSON.stringify(vfs)),
          out: outEl.textContent,
          preview: winrPreviewEl ? winrPreviewEl.innerHTML : "",
        });
        if (undoStack.length > 20) undoStack.shift();
      }

      function showFeedback(kind, msg) {
        const cls = kind === "ok" ? "safe" : (kind === "warn" ? "caution" : "danger");
        fbEl.innerHTML = `<div class="callout ${cls}" style="margin:0;">${WU.esc(msg)}</div>`;
      }

      if (confirmBtn) {
        confirmBtn.addEventListener("click", () => {
          dangerConfirmed = true;
          confirmBtn.textContent = "✓ Demo muhiti tasdiqlandi";
          confirmBtn.disabled = true;
          WU.toast("Xavfsiz demo yoqildi");
        });
      }

      adminBtn.addEventListener("click", () => {
        adminOn = !adminOn;
        adminBtn.textContent = adminOn ? "🛡️ Admin: YOQIQ" : "👤 Oddiy rejim";
        adminBtn.classList.toggle("btn-safe", adminOn);
        showFeedback("warn", adminOn
          ? "Simulyatorda Admin rejimi yoqildi (haqiqiy kompyuterda kattalar/öqituvci ruxsati bilan)."
          : "Oddiy foydalanuvci rejimiga qaytildi.");
      });

      container.querySelector('[data-act="fill-example"]').addEventListener("click", () => {
        inpEl.value = expectedCmd;
        inpEl.focus();
      });

      if (stopMatrixBtn) {
        stopMatrixBtn.addEventListener("click", () => {
          stopTimers();
          appendOut("^C\nBatch job terminated (Matrix töxtatildi)!");
          showFeedback("ok", "Ctrl + C bilan ceksiz yaşil raqamlar oqimi töxtatildi.");
        });
      }

      if (speakBtn) {
        speakBtn.addEventListener("click", () => {
          try {
            if ("speechSynthesis" in window) {
              window.speechSynthesis.cancel();
              const utt = new SpeechSynthesisUtterance("Salom, men Windows ustasiman");
              utt.lang = "en-US";
              window.speechSynthesis.speak(utt);
              showFeedback("ok", "Ovoz sintezatori işga tuşirildi (PowerShell 5.1 kabi inglizca talaffuzda).");
            } else {
              showFeedback("warn", "Uşbu brauzer ovoz sintezini qöllab-quvvatlamaydi, lekin skript natijasi quyida körsatilgan.");
            }
          } catch (_) {
            showFeedback("warn", "Ovoz ciqariş bu qurilmada mavjud emas.");
          }
        });
      }

      const f7Btn = container.querySelector('[data-act="f7"]');
      if (f7Btn) {
        f7Btn.addEventListener("click", () => {
          appendOut("\n[F7 — Buyruqlar tarixi]\n" + (history.length ? history.map((h, i) => `  ${i + 1}: ${h}`).join("\n") : "  (Hozirca böş)"));
        });
      }

      container.querySelector('[data-act="undo"]').addEventListener("click", () => {
        stopTimers();
        if (!undoStack.length) {
          showFeedback("warn", "Bekor qilinadigan oldingi özgariş yöq.");
          return;
        }
        const prev = undoStack.pop();
        vfs = prev.vfs;
        outEl.textContent = prev.out;
        if (winrPreviewEl && prev.preview) winrPreviewEl.innerHTML = prev.preview;
        updatePrompt();
        showFeedback("ok", "Oxirgi özgariş bekor qilindi!");
      });

      container.querySelector('[data-act="reset"]').addEventListener("click", () => {
        stopTimers();
        vfs = makeInitialVfs();
        undoStack = [];
        outEl.textContent = options.isWinR
          ? `[Win + R Xavfsiz jurnal — tozalandi] Kutilayotgan buyruq: ${expectedCmd}\n`
          : `Microsoft Windows [Sandbox tozalandi — qayta boşlandi]\nKutilayotgan maşq:\n${expectedCmd}\n`;
        if (winrPreviewEl) winrPreviewEl.innerHTML = defaultWinRPreview;
        inpEl.value = "";
        fbEl.innerHTML = "";
        updatePrompt();
        WU.toast("Simulyatsiya qayta boşlandi");
      });

      function startMatrixStream() {
        stopTimers();
        outEl.textContent = "[matrix.bat — yaşil raqamlar oqimi boşlandi, Ctrl + C bilan töxtating]\n";
        let ticks = 0;
        matrixTimer = setInterval(() => {
          if (!document.body.contains(container)) { stopTimers(); return; }
          const r = () => Math.floor(Math.random() * 32767);
          appendOut(`${r()}${r()}${r()}${r()}`);
          ticks += 1;
          if (ticks >= 40) {
            stopTimers();
            appendOut("\n[Demo 40 qatordan keyin avtomatik töxtadi — Ctrl + C sinovi tugadi]");
          }
        }, 110);
      }

      function execute() {
        const raw = inpEl.value;
        const val = raw.trim();
        if (!isMultiLine) inpEl.value = "";
        if (!val) {
          showFeedback("err", "Buyruq böş. Namuna yozing yoki ‘Namuna yoziş’ tugmasidan foydalaning.");
          return;
        }
        history.push(val);
        histPos = history.length;

        if (!isMultiLine && (normCmd(val) === "cls" || normCmd(val) === "clear")) {
          pushUndo();
          stopTimers();
          outEl.textContent = "";
          if (normCmd(expectedCmd) === "cls") {
            showFeedback("ok", "Ajoyib! Terminal ekrani tozalandi.");
            if (options.onSuccess) options.onSuccess();
          }
          return;
        }

        appendOut(`\n${promptEl ? promptEl.textContent : ">"} ${val}`);

        if (isDanger && !dangerConfirmed) {
          showFeedback("err", "Avval yuqoridagi qizil ogohlantirişda ‘Tuşundim, xavfsiz demoda köraman’ tugmasini bosing.");
          return;
        }

        const nVal = normCmd(val);
        const nExp = normCmd(expectedCmd);

        if (needAdmin && !adminOn && (nVal === nExp || matchesPattern(nVal, nExp, acceptPattern))) {
          appendOut("Access is denied. (Ruxsat yöq — Administrator sifatida ociş kerak!)");
          showFeedback("warn", "Töğri buyruq! Lekin bu amal (Admin) huquqini talab qiladi. Yuqoridagi ‘Admin rejimi’ tugmasini yoqing (haqiqiy kompyuterda kattalar/öqituvci yordami bilan).");
          return;
        }

        pushUndo();

        const isMatch = (nVal === nExp) ||
          matchesPattern(nVal, nExp, acceptPattern) ||
          (nExp.includes("wifinomi") && nVal.startsWith("netsh wlan connect")) ||
          (nExp.includes("fayl.txt") && nVal.startsWith(nExp.split(" ")[0]) && nVal.includes(" "));

        if (isMatch) {
          if (WU.ENGINE.sound) WU.ENGINE.sound.chimeSuccess();
          if (/title\s+darslik/i.test(val) || /color\s+0a/i.test(val)) {
            outEl.style.color = "#22C55E";
            const tBar = container.querySelector(".term-bar > span");
            if (tBar) tBar.textContent = "Darslik — CMD (color 0a)";
          }
          if (winrPreviewEl && WU.ENGINE.stage && WU.ENGINE.stage.renderAppletPreview) {
            winrPreviewEl.innerHTML = WU.ENGINE.stage.renderAppletPreview(val, (item && item.purposeSimple) || "");
            const openedWin = winrPreviewEl.querySelector(".win-window");
            if (openedWin) openedWin.classList.add("win-enter-pop");
          }
          if (isMatrix) {
            startMatrixStream();
            showFeedback("ok", "Zör! matrix.bat jonli demo oqimi boşlandi. Töxtatiş ucun ‘Ctrl + C (Töxtatiş)’ tugmasini bosing!");
          } else {
            streamOut(termOut || "Buyruq xavfsiz sandbox da bajarildi.");
            showFeedback("ok", options.isWinR
              ? "Zör! Windows 11 oynasi yuqoridagi ekranda jonli ocildi!"
              : "Zör! Buyruq töğri bajarildi va natija terminalda ciqarildi.");
          }
          if (options.onSuccess) options.onSuccess();
          return;
        }

        // Basic sandbox VFS exploration commands
        if (!isMultiLine && /^md\s+|^mkdir\s+/i.test(val)) {
          const name = val.replace(/^(md|mkdir)\s+/i, "").trim().replace(/"/g, "");
          if (name) {
            vfs.dirs[vfs.cwd] = vfs.dirs[vfs.cwd] || [];
            if (!vfs.dirs[vfs.cwd].includes(name)) vfs.dirs[vfs.cwd].push(name);
            appendOut(`Papka yaratildi: ${name}`);
            showFeedback("warn", `‘${name}’ papkasi yaratildi. Endi asosiy maşqni sinab köring: ${expectedCmd}`);
            return;
          }
        }
        if (!isMultiLine && /^dir$/i.test(val)) {
          const list = vfs.dirs[vfs.cwd] || [];
          appendOut(` Directory of ${vfs.cwd}\n` + list.map((x) => "   " + x).join("\n"));
          return;
        }

        const diag = diagnoseMistake(val, expectedCmd, options.isPS);
        appendOut("[Tahlil] " + diag);
        showFeedback("err", diag);
      }

      container.querySelector('[data-act="run"]').addEventListener("click", execute);
      if (!isMultiLine) {
        inpEl.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            execute();
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (histPos > 0) { histPos -= 1; inpEl.value = history[histPos] || ""; }
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            if (histPos < history.length - 1) { histPos += 1; inpEl.value = history[histPos] || ""; }
            else { histPos = history.length; inpEl.value = ""; }
          } else if (e.key === "Tab") {
            e.preventDefault();
            const first = expectedCmd.split("\n")[0];
            if (first.toLowerCase().startsWith(inpEl.value.trim().toLowerCase())) {
              inpEl.value = first;
              WU.toast("Tab bilan töldirildi");
            }
          } else if (e.key === "F7" && f7Btn) {
            e.preventDefault();
            f7Btn.click();
          } else if (e.ctrlKey && e.key.toLowerCase() === "c") {
            e.preventDefault();
            stopTimers();
            appendOut("^C (Joriy buyruq darhol töxtatildi)");
          }
        });
      }
      return { destroy: stopTimers };
    },
  };
})();
