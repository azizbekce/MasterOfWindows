/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Full 6-Row Sculpted 3D Virtual Keyboard + Physical Sync
   Uses physical KeyboardEvent.code FIRST so shortcuts work identically across
   Uzbek, Russian (ЙЦУКЕН), and English OS keyboard layouts!
   Clears stuck modifiers on window blur / tab hide.
   Explicitly does NOT log keystrokes or capture sensitive input.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;
  const MOD_KEYS = new Set(["Win", "Ctrl", "Shift", "Alt", "Fn"]);

  const WIN_SVG = '<svg viewBox="0 0 16 16" width="13" height="13" style="vertical-align:-2px;margin-right:3px;"><rect x="1" y="1" width="6.2" height="6.2" fill="#0078D4" rx="0.6"/><rect x="8.8" y="1" width="6.2" height="6.2" fill="#0078D4" rx="0.6"/><rect x="1" y="8.8" width="6.2" height="6.2" fill="#0078D4" rx="0.6"/><rect x="8.8" y="8.8" width="6.2" height="6.2" fill="#0078D4" rx="0.6"/></svg>';

  const ROWS = [
    [
      { id: "Esc", label: "Esc" },
      { id: "F1", label: "F1" }, { id: "F2", label: "F2" }, { id: "F3", label: "F3" }, { id: "F4", label: "F4" },
      { id: "F5", label: "F5" }, { id: "F6", label: "F6" }, { id: "F7", label: "F7" }, { id: "F8", label: "F8" },
      { id: "F9", label: "F9" }, { id: "F10", label: "F10" }, { id: "F11", label: "F11" }, { id: "F12", label: "F12" },
      { id: "PrtSc", label: "PrtSc" }, { id: "Pause", label: "Pause" }, { id: "Delete", label: "Del" },
    ],
    [
      { id: "`", label: "`" },
      { id: "1", label: "1" }, { id: "2", label: "2" }, { id: "3", label: "3" }, { id: "4", label: "4" }, { id: "5", label: "5" },
      { id: "6", label: "6" }, { id: "7", label: "7" }, { id: "8", label: "8" }, { id: "9", label: "9" }, { id: "0", label: "0" },
      { id: "-", label: "-" }, { id: "=", label: "= / +" }, { id: "Backspace", label: "⌫ Back", cls: "w-2" },
    ],
    [
      { id: "Tab", label: "Tab ⇥", cls: "w-15" },
      { id: "Q", label: "Q" }, { id: "W", label: "W" }, { id: "E", label: "E" }, { id: "R", label: "R" }, { id: "T", label: "T" },
      { id: "Y", label: "Y" }, { id: "U", label: "U" }, { id: "I", label: "I" }, { id: "O", label: "O" }, { id: "P", label: "P" },
      { id: "[", label: "[" }, { id: "]", label: "]" }, { id: "\\", label: "\\", cls: "w-15" },
    ],
    [
      { id: "Caps", label: "Caps", cls: "w-175", led: true },
      { id: "A", label: "A" }, { id: "S", label: "S" }, { id: "D", label: "D" }, { id: "F", label: "F" }, { id: "G", label: "G" },
      { id: "H", label: "H" }, { id: "J", label: "J" }, { id: "K", label: "K" }, { id: "L", label: "L" },
      { id: ";", label: ";" }, { id: "'", label: "'" }, { id: "Enter", label: "Enter ↵", cls: "w-225" },
    ],
    [
      { id: "Shift", label: "⇧ Shift", cls: "w-225", mod: true },
      { id: "Z", label: "Z" }, { id: "X", label: "X" }, { id: "C", label: "C" }, { id: "V", label: "V" }, { id: "B", label: "B" },
      { id: "N", label: "N" }, { id: "M", label: "M" }, { id: ",", label: ", / <" }, { id: ".", label: ". / >" }, { id: "/", label: "/" },
      { id: "Home", label: "Home" }, { id: "Up", label: "↑" }, { id: "End", label: "End" },
    ],
    [
      { id: "Ctrl", label: "Ctrl", cls: "w-125", mod: true },
      { id: "Fn", label: "Fn", mod: true, led: true },
      { id: "Win", label: "Win", html: WIN_SVG + "Win", cls: "w-125", mod: true },
      { id: "Alt", label: "Alt", cls: "w-125", mod: true },
      { id: "Space", label: "Space (Probel)", cls: "w-6" },
      { id: "Menu", label: "Menu" },
      { id: "Left", label: "←" }, { id: "Down", label: "↓" }, { id: "Right", label: "→" },
    ],
  ];

  // Physical KeyboardEvent.code map -> layout-independent (works in Russian, Uzbek, English!)
  const CODE_MAP = {
    Escape: "Esc", Tab: "Tab", CapsLock: "Caps", Backspace: "Backspace",
    Enter: "Enter", NumpadEnter: "Enter", Delete: "Delete", Home: "Home", End: "End",
    ArrowUp: "Up", ArrowDown: "Down", ArrowLeft: "Left", ArrowRight: "Right",
    Pause: "Pause", PrintScreen: "PrtSc", ContextMenu: "Menu", Space: "Space",
    ControlLeft: "Ctrl", ControlRight: "Ctrl",
    ShiftLeft: "Shift", ShiftRight: "Shift",
    AltLeft: "Alt", AltRight: "Alt",
    MetaLeft: "Win", MetaRight: "Win", OSLeft: "Win", OSRight: "Win",
    Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Backslash: "\\",
    Semicolon: ";", Quote: "'", Backquote: "`", Comma: ",", Period: ".", Slash: "/",
    NumpadAdd: "=", NumpadSubtract: "-",
  };
  for (let i = 65; i <= 90; i++) {
    const ch = String.fromCharCode(i);
    CODE_MAP["Key" + ch] = ch;
  }
  for (let i = 0; i <= 9; i++) {
    CODE_MAP["Digit" + i] = String(i);
    CODE_MAP["Numpad" + i] = String(i);
  }
  for (let i = 1; i <= 12; i++) {
    CODE_MAP["F" + i] = "F" + i;
  }

  function canonicalKey(k) {
    const s = String(k || "").trim();
    const low = s.toLowerCase();
    if (low === "escape" || low === "esc") return "Esc";
    if (low === "control" || low === "ctrl") return "Ctrl";
    if (low === "meta" || low === "os" || low === "win") return "Win";
    if (low === "alt" || low === "altgraph") return "Alt";
    if (low === "shift") return "Shift";
    if (low === "fn") return "Fn";
    if (low === " " || low === "space" || low === "probel") return "Space";
    if (low === "arrowup" || low === "up" || low === "↑") return "Up";
    if (low === "arrowdown" || low === "down" || low === "↓") return "Down";
    if (low === "arrowleft" || low === "left" || low === "←") return "Left";
    if (low === "arrowright" || low === "right" || low === "→") return "Right";
    if (low === "del" || low === "delete") return "Delete";
    if (low === "printscreen" || low === "prtsc") return "PrtSc";
    if (low === "contextmenu" || low === "menu") return "Menu";
    if (low === "+" || low === "plyus") return "=";
    if (low === ">" || low === "gt") return ".";
    if (low === "<" || low === "lt") return ",";
    if (/^f\d+$/i.test(s)) return s.toUpperCase();
    if (s.length === 1) return s.toUpperCase();
    return s;
  }

  function eventToCanonical(e) {
    if (e.code && CODE_MAP[e.code]) return CODE_MAP[e.code];
    return canonicalKey(e.key);
  }

  function diagnoseKeyMismatch(activeArr, expectedArr, isSeqStep, stepNum) {
    const expSet = new Set(expectedArr);
    const actSet = new Set(activeArr);
    const expMods = expectedArr.filter((k) => MOD_KEYS.has(k));
    const actMods = activeArr.filter((k) => MOD_KEYS.has(k));
    const expMain = expectedArr.filter((k) => !MOD_KEYS.has(k));
    const actMain = activeArr.filter((k) => !MOD_KEYS.has(k));

    const missingMods = expMods.filter((m) => !actSet.has(m));
    const extraMods = actMods.filter((m) => !expSet.has(m));
    const prefix = isSeqStep ? `${stepNum}-bosqicda xato: ` : "Notöğri kombinatsiya: ";

    if (missingMods.length && extraMods.length) {
      return `${prefix}‘${extraMods.join(" + ")}’ örniga ‘${missingMods.join(" + ")}’ tugmasini uşlab turing, söng ${expMain.length ? `‘${expMain.join(" + ")}’` : "kerakli tugmani"} bosing.`;
    }
    if (missingMods.length) {
      return `${prefix}Avval ‘${missingMods.join(" + ")}’ tugmasini uşlab turişni unutmang! Töliq tartib: ${expectedArr.join(" + ")}.`;
    }
    if (extraMods.length) {
      return `${prefix}Ortiqca ‘${extraMods.join(" + ")}’ tugmasi qulflanib qolgan — uni bosib öciring. Kerakli tugmalar: ${expectedArr.join(" + ")}.`;
    }
    if (actMain.length && expMain.length && !expMain.every((k) => actSet.has(k))) {
      return `${prefix}Siz ‘${activeArr.join(" + ")}’ bosdingiz. ${expMods.length ? `‘${expMods.join(" + ")}’ töğri uşlandi, lekin ` : ""}oxirgi tugma ‘${expMain.join(" + ")}’ bölişi kerak!`;
    }
    return `${prefix}Siz ‘${activeArr.join(" + ")}’ bosdingiz. Kutilgan: ‘${expectedArr.join(" + ")}’.`;
  }

  function exactMatch(activeArr, expectedArr) {
    if (!expectedArr.length) return false;
    const expSet = new Set(expectedArr);
    const actSet = new Set(activeArr);
    if (expSet.size !== actSet.size) return false;
    for (const k of expSet) if (!actSet.has(k)) return false;
    return true;
  }

  WU.ENGINE.keyboard = {
    canonicalKey,
    eventToCanonical,

    render(container, opts) {
      if (!container) return null;
      const options = Object.assign({
        targetKeys: [],
        holdKeys: [],
        sequence: [],
        interactive: false,
        osReserved: false,
        onMatch: null,
        onMismatch: null,
        onKeyPress: null,
      }, opts || {});

      const targetSet = new Set((options.targetKeys || []).map(canonicalKey));
      const holdSet = new Set((options.holdKeys || []).map(canonicalKey));
      const seqMap = {};
      if (options.sequence && options.sequence.length) {
        options.sequence.forEach((grp, gi) => {
          (grp || []).forEach((k) => {
            const ck = canonicalKey(k);
            if (!seqMap[ck]) seqMap[ck] = String(gi + 1);
          });
        });
      }

      const latchedMods = new Set();
      const activePhys = new Set();
      let seqCursor = 0;

      const shieldHtml = options.osReserved
        ? `<div class="callout safe text-sm" style="margin:0 0 10px;">
            <div class="callout-title">${WU.icon("shield")} Xavfsiz simulyatsiya qalqoni</div>
            Bu kombinatsiya haqiqiy Windows yoki brauzerda tizim amali bajaradi. Uni <strong>quyidagi virtual klaviaturada</strong> bemalol bosing — haqiqiy kompyuteringizga yuborilmaydi.
           </div>`
        : "";

      const rowsHtml = ROWS.map((row) =>
        `<div class="vkbd-row">` +
        row.map((k) => {
          const classes = ["vkey"];
          if (k.cls) classes.push(k.cls);
          if (holdSet.has(k.id)) classes.push("hold-target");
          else if (targetSet.has(k.id) || seqMap[k.id]) classes.push("target");
          const badge = seqMap[k.id] ? `<span class="seq-badge">${seqMap[k.id]}</span>` : "";
          const led = k.led ? `<span class="vkey-led"></span>` : "";
          const inner = k.html ? k.html : WU.esc(k.label);
          return `<button type="button" class="${classes.join(" ")}" data-key="${WU.esc(k.id)}" data-mod="${k.mod ? "1" : "0"}" aria-label="${WU.esc(k.label)}">${led}${inner}${badge}</button>`;
        }).join("") +
        `</div>`
      ).join("");

      container.innerHTML = `
        <div class="vkbd-wrap">
          ${shieldHtml}
          <div class="vkbd-legend">
            <span><strong style="color:#1D4ED8">Kök:</strong> Uşlab turing</span>
            <span><strong style="color:#B45309">Sariq:</strong> Bosing</span>
            ${options.sequence && options.sequence.length ? '<span><strong style="color:#DC2626">1→2→3:</strong> Ketma-ketlik tartibi</span>' : ""}
            ${options.interactive ? '<span class="badge badge-info" data-role="combo-readout">Bosilgan: —</span>' : ""}
            ${options.interactive ? '<span class="badge badge-neutral text-xs" title="Rusca / Özbekca / Inglizca klaviaturada ham e.code orqali işlaydi">⌨️ Jonli sinxron (RU/UZ/EN)</span>' : ""}
            ${options.interactive ? '<button type="button" class="btn btn-xs" data-role="clear-mods" style="margin-left:auto;">Tozalaş</button>' : ""}
          </div>
          <div class="vkbd-mobile-hint">↔ Telefon ekranida klaviaturani capga/öngga surib barca tugmalarni körişingiz mumkin</div>
          <div class="vkbd-scroll"><div class="vkbd">${rowsHtml}</div></div>
        </div>
      `;

      // On narrow mobile screens, smoothly center the primary target key inside .vkbd-scroll
      const firstTargetBtn = container.querySelector(".vkey.target, .vkey.hold-target");
      const scroller = container.querySelector(".vkbd-scroll");
      if (firstTargetBtn && scroller && scroller.scrollWidth > scroller.clientWidth + 12) {
        const targetCenter = firstTargetBtn.offsetLeft - (scroller.clientWidth / 2) + (firstTargetBtn.offsetWidth / 2);
        scroller.scrollLeft = Math.max(0, targetCenter);
      }

      const readout = container.querySelector('[data-role="combo-readout"]');
      const clearBtn = container.querySelector('[data-role="clear-mods"]');

      function setVisualPressed(keyId, on) {
        const btn = container.querySelector(`.vkey[data-key="${CSS.escape(keyId)}"]`);
        if (btn) btn.classList.toggle("pressed", !!on);
      }

      function flashWrong(keyId) {
        const btn = container.querySelector(`.vkey[data-key="${CSS.escape(keyId)}"]`);
        if (!btn) return;
        btn.classList.add("wrong-flash");
        setTimeout(() => btn.classList.remove("wrong-flash"), 450);
      }

      const pulseTimers = new Map();
      const SHIFTED_CHARS = {
        ":": ";", "\"": "'", "_": "-", "+": "=", "?": "/", "|": "\\",
        "<": ",", ">": ".", "%": "5", "$": "4", "@": "2", "*": "8",
        "(": "9", ")": "0", "{": "[", "}": "]", "!": "1", "#": "3", "^": "6", "&": "7", "~": "`",
      };

      function pulseSingleKey(keyId, ms) {
        setVisualPressed(keyId, true);
        if (pulseTimers.has(keyId)) clearTimeout(pulseTimers.get(keyId));
        pulseTimers.set(keyId, setTimeout(() => {
          pulseTimers.delete(keyId);
          setVisualPressed(keyId, false);
        }, ms || 110));
      }

      function pulseKey(rawChar) {
        if (!rawChar) return;
        if (rawChar === "Enter" || rawChar === "\n") {
          pulseSingleKey("Enter", 160);
          return;
        }
        const ch = String(rawChar)[0];
        if (ch === " ") {
          pulseSingleKey("Space", 105);
          return;
        }
        if (SHIFTED_CHARS[ch]) {
          pulseSingleKey("Shift", 115);
          pulseSingleKey(SHIFTED_CHARS[ch], 110);
          return;
        }
        if (ch >= "A" && ch <= "Z") {
          pulseSingleKey("Shift", 115);
          pulseSingleKey(ch, 110);
          return;
        }
        if (ch >= "a" && ch <= "z") {
          pulseSingleKey(ch.toUpperCase(), 105);
          return;
        }
        pulseSingleKey(canonicalKey(ch), 105);
      }

      function highlightSet(keyList) {
        container.querySelectorAll(".vkey.pressed").forEach((b) => b.classList.remove("pressed"));
        (keyList || []).forEach((k) => setVisualPressed(canonicalKey(k), true));
      }

      function clearLatched() {
        latchedMods.clear();
        container.querySelectorAll(".vkey.latched").forEach((b) => b.classList.remove("latched"));
        updateReadout(Array.from(activePhys));
      }

      function clearPhysical() {
        activePhys.clear();
        container.querySelectorAll(".vkey.pressed").forEach((b) => b.classList.remove("pressed"));
        updateReadout(Array.from(latchedMods));
      }

      function updateReadout(activeArr) {
        if (!readout) return;
        readout.textContent = "Bosilgan: " + (activeArr.length ? activeArr.join(" + ") : "—");
      }

      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          clearLatched();
          clearPhysical();
          seqCursor = 0;
          WU.toast("Bosilgan tugmalar tozalandi");
        });
      }

      function evaluate(pressedKey, active, fromPhysical) {
        if (!options.interactive) return;
        const isModOnly = MOD_KEYS.has(pressedKey);
        if (options.onKeyPress) options.onKeyPress(pressedKey, active);

        // Sequence mode (e.g. Win + D → Alt + F4 → Enter)
        if (options.sequence && options.sequence.length) {
          const curGrp = options.sequence[seqCursor].map(canonicalKey);
          if (exactMatch(active, curGrp)) {
            seqCursor += 1;
            clearLatched();
            if (seqCursor >= options.sequence.length) {
              seqCursor = 0;
              if (WU.ENGINE.sound) WU.ENGINE.sound.chimeSuccess();
              if (options.onMatch) options.onMatch(true, "Ketma-ketlik töğri bajarildi!");
            } else {
              if (options.onMatch) options.onMatch(false, `${seqCursor}-bosqic bajarildi! Keyingisi: ${options.sequence[seqCursor].join(" + ")}`);
            }
          } else if (!isModOnly) {
            flashWrong(pressedKey);
            if (WU.ENGINE.sound) WU.ENGINE.sound.chordWarn();
            if (options.onMismatch) {
              options.onMismatch(diagnoseKeyMismatch(active, curGrp, true, seqCursor + 1));
            }
          }
          return;
        }

        // Simultaneous hold + tap matching (EXACT set match!)
        const expected = Array.from(new Set([...Array.from(holdSet), ...Array.from(targetSet)]));
        if (!expected.length) return;

        if (exactMatch(active, expected)) {
          if (WU.ENGINE.sound) WU.ENGINE.sound.chimeSuccess();
          const okMsg = fromPhysical
            ? "Haqiqiy klaviaturada töğri bajarildi!"
            : "Ajoyib! Kombinatsiya töğri bosildi.";
          if (options.onMatch) options.onMatch(true, okMsg);
          setTimeout(clearLatched, 420);
          return;
        }

        if (!isModOnly) {
          flashWrong(pressedKey);
          if (WU.ENGINE.sound) WU.ENGINE.sound.chordWarn();
          if (options.onMismatch) {
            options.onMismatch(diagnoseKeyMismatch(active, expected, false, 0));
          }
        } else if (!expected.includes(pressedKey) && options.onMismatch) {
          flashWrong(pressedKey);
          if (WU.ENGINE.sound) WU.ENGINE.sound.chordWarn();
          options.onMismatch(`‘${pressedKey}’ tugmasi bu kombinatsiya ucun kerak emas. Kerakli tugmalar: ${expected.join(" + ")}.`);
        }
      }

      container.querySelectorAll(".vkey").forEach((btn) => {
        btn.addEventListener("click", () => {
          const keyId = btn.dataset.key;
          const isMod = btn.dataset.mod === "1";
          if (WU.ENGINE.sound) WU.ENGINE.sound.keyClick();
          if (!options.interactive) {
            setVisualPressed(keyId, true);
            setTimeout(() => setVisualPressed(keyId, false), 220);
            return;
          }
          if (isMod) {
            if (latchedMods.has(keyId)) {
              latchedMods.delete(keyId);
              btn.classList.remove("latched");
              updateReadout(Array.from(new Set([...Array.from(latchedMods), ...Array.from(activePhys)])));
            } else {
              latchedMods.add(keyId);
              btn.classList.add("latched");
              const active = Array.from(new Set([...Array.from(latchedMods), ...Array.from(activePhys)]));
              updateReadout(active);
              evaluate(keyId, active, false);
            }
          } else {
            const active = Array.from(new Set([...Array.from(latchedMods), ...Array.from(activePhys)]));
            if (!active.includes(keyId)) active.push(keyId);
            setVisualPressed(keyId, true);
            updateReadout(active);
            evaluate(keyId, active, false);
            setTimeout(() => setVisualPressed(keyId, false), 220);
          }
        });
      });

      function onKeyDown(e) {
        if (!document.body.contains(container)) {
          destroy();
          return;
        }
        const tag = (e.target && e.target.tagName || "").toLowerCase();
        if (tag === "input" || tag === "textarea" || tag === "select") return;
        // Layout-independent e.code FIRST!
        const ck = eventToCanonical(e);
        if (e.getModifierState && e.getModifierState("CapsLock")) {
          const capsBtn = container.querySelector('.vkey[data-key="Caps"]');
          if (capsBtn) capsBtn.classList.add("led-on");
        }
        activePhys.add(ck);
        setVisualPressed(ck, true);
        if (!e.repeat && WU.ENGINE.sound) WU.ENGINE.sound.keyClick();

        if (options.interactive && !e.repeat) {
          const expectedMods = Array.from(holdSet);
          const ctrlMatch = e.ctrlKey && expectedMods.includes("Ctrl");
          const altMatch = e.altKey && expectedMods.includes("Alt");
          if (ctrlMatch || altMatch || ["Up", "Down", "Left", "Right", "Space", "Tab"].includes(ck)) {
            if (!e.metaKey && !options.osReserved) e.preventDefault();
          }
          const combined = Array.from(new Set([...Array.from(latchedMods), ...Array.from(activePhys)]));
          updateReadout(combined);
          evaluate(ck, combined, true);
        }
      }

      function onKeyUp(e) {
        const ck = eventToCanonical(e);
        activePhys.delete(ck);
        setVisualPressed(ck, false);
        if (e.key === "CapsLock" && e.getModifierState) {
          const capsBtn = container.querySelector('.vkey[data-key="Caps"]');
          if (capsBtn) capsBtn.classList.toggle("led-on", e.getModifierState("CapsLock"));
        }
        updateReadout(Array.from(new Set([...Array.from(latchedMods), ...Array.from(activePhys)])));
      }

      function onVisibility() {
        if (document.hidden) clearPhysical();
      }

      function destroy() {
        pulseTimers.forEach((t) => clearTimeout(t));
        pulseTimers.clear();
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        window.removeEventListener("blur", clearPhysical);
        document.removeEventListener("visibilitychange", onVisibility);
      }

      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);
      window.addEventListener("blur", clearPhysical);
      document.addEventListener("visibilitychange", onVisibility);

      return { highlightSet, pulseKey, clearLatched, destroy };
    },
  };
})();
