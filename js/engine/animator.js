/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Cinema-Grade 60fps Video-Style Animation Controller v8
   - Smooth 60fps continuous timeline scrubber + timecode (00:00 / 00:06)
   - Optional Auto-Loop ("Avto-takror") for classroom TVs & projectors
   - Auto-plays smoothly on mount (respects animMode === "off" / reduced-motion)
   - Zero-flicker persistent DOM morphing + non-overlapping Cinema HUD sync
   - Live 3D virtual keyboard typing pulse + line-by-line console streaming
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  WU.ENGINE.animator = {
    mount(container, item, sceneSpec, keySpec, termOut) {
      if (!container) return null;
      const steps = (sceneSpec && sceneSpec.steps) || [];
      const stype = (sceneSpec && sceneSpec.sceneType) || "desktop";
      let idx = 0;
      let playing = false;
      let loopMode = false;
      let slowDetailMode = false;
      let speed = 1;
      let timer = null;
      let typingTimer = null;
      let streamTimer = null;
      let rafId = null;
      let stepStartedAt = 0;
      let stepDurationMs = 1500;
      let lastTickSoundAt = 0;

      const totalNominalSec = Math.max(3, Math.round(steps.length * 1.6));
      function fmtSec(s) {
        const cl = Math.max(0, Math.round(s));
        return "00:" + String(cl).padStart(2, "0");
      }

      container.innerHTML = `
        <div data-role="stage-host"></div>
        <div class="anim-video-bar">
          <div class="anim-timeline" data-role="timeline" aria-label="Animatsiya bosqiclari">
            <span class="anim-timeline-fill" data-role="timeline-fill"></span>
            <div class="anim-timeline-dots" data-role="timeline-dots"></div>
          </div>
          <span class="anim-timecode" data-role="timecode">00:00 / ${fmtSec(totalNominalSec)}</span>
        </div>
        <div class="anim-caption-box" data-role="caption-box">
          <span class="anim-step-pill" data-role="step-pill">1 / ${steps.length}</span>
          <div>
            <div class="fw-bold" data-role="caption-text"></div>
            <div class="text-sm text-muted mt-2 hidden" data-role="slow-detail-text"></div>
          </div>
        </div>
        <div class="anim-controls">
          <button type="button" class="btn btn-sm" data-act="prev">◀ Oldingi</button>
          <button type="button" class="btn btn-sm btn-primary" data-act="play">${WU.icon("play")} Boşlaş</button>
          <button type="button" class="btn btn-sm" data-act="next">Keyingi ▶</button>
          <button type="button" class="btn btn-sm" data-act="replay">${WU.icon("replay")} Qayta</button>
          <button type="button" class="btn btn-sm" data-act="loop" title="Video kabi töxtovsiz qayta aylantiriş">🔁 Avto-takror</button>
          <button type="button" class="btn btn-sm btn-accent" data-act="slow">🐢 Batafsil sekin</button>
          <select class="ctrl-select" data-act="speed" aria-label="Animatsiya tezligi">
            <option value="0.5">0.5× (Sekin)</option>
            <option value="1" selected>1× (Odatiy)</option>
            <option value="1.5">1.5× (Tez)</option>
          </select>
        </div>
        <div data-role="kbd-host"></div>
        ${WU.ENGINE.stage.renderBeforeAfter(item, sceneSpec, termOut)}
      `;

      const stageHost = container.querySelector('[data-role="stage-host"]');
      const kbdHost = container.querySelector('[data-role="kbd-host"]');
      const stepPill = container.querySelector('[data-role="step-pill"]');
      const capText = container.querySelector('[data-role="caption-text"]');
      const slowText = container.querySelector('[data-role="slow-detail-text"]');
      const timelineFill = container.querySelector('[data-role="timeline-fill"]');
      const timelineDots = container.querySelector('[data-role="timeline-dots"]');
      const timecodeEl = container.querySelector('[data-role="timecode"]');
      const playBtn = container.querySelector('[data-act="play"]');
      const loopBtn = container.querySelector('[data-act="loop"]');
      const slowBtn = container.querySelector('[data-act="slow"]');
      const speedSel = container.querySelector('[data-act="speed"]');

      timelineDots.innerHTML = steps.map((_, i) => `
        <button type="button" class="anim-timeline-dot ${i === 0 ? "active" : ""}" data-step="${i}" aria-label="${i + 1}-qadam" ${i === idx ? 'aria-current="step"' : ""}></button>
      `).join("");
      timelineDots.querySelectorAll("[data-step]").forEach((dot) => {
        dot.addEventListener("click", () => {
          playing = false;
          clearTimers();
          updatePlayBtn();
          idx = Math.max(0, Math.min(steps.length - 1, parseInt(dot.dataset.step, 10)));
          renderStep(false);
        });
      });

      const hasTypedStep = steps.some((s) => s && (s.transition === "typing" || s.transition === "enter"));
      const shouldShowKbd = (stype !== "mousepad" && stype !== "touchpad") && (
        hasTypedStep ||
        (keySpec && (keySpec.mode === "keys" || (keySpec.keys && keySpec.keys.length)))
      );

      const kbdCtrl = shouldShowKbd
        ? WU.ENGINE.keyboard.render(kbdHost, {
            targetKeys: (keySpec && keySpec.keys) || [],
            holdKeys: (keySpec && keySpec.hold) || [],
            sequence: (keySpec && keySpec.sequence) || [],
            interactive: false,
            osReserved: !!(keySpec && keySpec.osReserved),
          })
        : null;

      function clearTimers() {
        if (timer) { clearTimeout(timer); timer = null; }
        if (typingTimer) { clearInterval(typingTimer); typingTimer = null; }
        if (streamTimer) { clearInterval(streamTimer); streamTimer = null; }
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      }

      function softTypeSound() {
        const now = Date.now();
        if (now - lastTickSoundAt > 62) {
          lastTickSoundAt = now;
          if (WU.ENGINE.sound) WU.ENGINE.sound.keyClick();
        }
      }

      function setProgressPct(pct) {
        const clamped = Math.max(0, Math.min(100, pct));
        timelineFill.style.width = `${clamped.toFixed(1)}%`;
        if (timecodeEl) {
          const curSec = (clamped / 100) * totalNominalSec;
          timecodeEl.textContent = `${fmtSec(curSec)} / ${fmtSec(totalNominalSec)}`;
        }
      }

      function startSmoothScrubber() {
        if (rafId) cancelAnimationFrame(rafId);
        function tick() {
          if (!playing || !document.body.contains(container)) return;
          const n = Math.max(1, steps.length - 1);
          const elapsed = Math.min(1, (performance.now() - stepStartedAt) / Math.max(200, stepDurationMs));
          const pct = steps.length > 1
            ? Math.min(100, ((idx + (idx < n ? elapsed : 0)) / n) * 100)
            : 100;
          setProgressPct(pct);
          rafId = requestAnimationFrame(tick);
        }
        rafId = requestAnimationFrame(tick);
      }

      function renderStep(animateTyping) {
        clearTimers();
        const st = steps[idx] || {};
        stepPill.textContent = `${idx + 1} / ${steps.length}`;
        capText.textContent = st.caption || "";
        const progress = steps.length > 1 ? (idx / (steps.length - 1)) * 100 : 100;
        setProgressPct(progress);
        timelineDots.querySelectorAll("[data-step]").forEach((dot, i) => {
          dot.classList.toggle("active", i <= idx);
          if (i === idx) dot.setAttribute("aria-current", "step");
          else dot.removeAttribute("aria-current");
        });

        if (slowDetailMode && st.slowDetail) {
          slowText.textContent = "💡 Batafsil: " + st.slowDetail;
          slowText.classList.remove("hidden");
        } else {
          slowText.classList.add("hidden");
        }

        if (kbdCtrl) {
          kbdCtrl.highlightSet(st.keys || []);
          if (st.transition === "enter" && (!st.keys || !st.keys.length)) {
            kbdCtrl.pulseKey("Enter");
            if (animateTyping && WU.ENGINE.sound) WU.ENGINE.sound.keyClick();
          } else if (st.keys && st.keys.length && animateTyping && (st.transition === "hold" || st.transition === "action")) {
            softTypeSound();
          }
        }

        const animOff = WU.state.animMode === "off";
        const shouldType = animateTyping && !animOff && st.transition === "typing" && st.typedText && st.typedText.length > 0;
        const isConsoleScene = stype === "cmd" || stype === "powershell" || stype === "terminal";

        if (shouldType) {
          let pos = 0;
          const full = st.typedText;
          const stepChars = full.length > 75 ? 3 : (full.length > 42 ? 2 : 1);
          const charMs = Math.max(18, Math.round((WU.state.animMode === "reduced" ? 14 : (slowDetailMode ? 72 : 38)) / speed));
          WU.ENGINE.stage.render(stageHost, item, sceneSpec, termOut, idx, "");
          typingTimer = setInterval(() => {
            if (!document.body.contains(container)) { clearTimers(); return; }
            const nextChar = full[pos] || "";
            pos += stepChars;
            if (kbdCtrl && nextChar) kbdCtrl.pulseKey(nextChar);
            softTypeSound();
            if (pos >= full.length) {
              clearInterval(typingTimer);
              typingTimer = null;
              if (!WU.ENGINE.stage.updateTyped(stageHost, full)) {
                WU.ENGINE.stage.render(stageHost, item, sceneSpec, termOut, idx, full);
              }
            } else {
              if (!WU.ENGINE.stage.updateTyped(stageHost, full.slice(0, pos))) {
                WU.ENGINE.stage.render(stageHost, item, sceneSpec, termOut, idx, full.slice(0, pos));
              }
            }
          }, charMs);
        } else {
          WU.ENGINE.stage.render(stageHost, item, sceneSpec, termOut, idx, st.typedText || null);

          if (animateTyping && !animOff && isConsoleScene && st.transition === "result" && termOut && termOut.includes("\n")) {
            const lines = String(termOut).split("\n");
            if (lines.length > 1) {
              let lpos = 1;
              WU.ENGINE.stage.updateTermOutput(stageHost, lines[0]);
              const lineChunk = lines.length > 14 ? 3 : 1;
              const lineMs = Math.max(28, Math.round((slowDetailMode ? 95 : 48) / speed));
              streamTimer = setInterval(() => {
                if (!document.body.contains(container)) { clearTimers(); return; }
                lpos += lineChunk;
                if (lpos >= lines.length) {
                  clearInterval(streamTimer);
                  streamTimer = null;
                  WU.ENGINE.stage.updateTermOutput(stageHost, termOut);
                } else {
                  WU.ENGINE.stage.updateTermOutput(stageHost, lines.slice(0, lpos).join("\n"));
                }
              }, lineMs);
            }
          }
        }

        WU.ENGINE.stage.bindInteractive(stageHost, null);
      }

      function updatePlayBtn() {
        playBtn.innerHTML = playing ? `${WU.icon("pause")} Pauza` : `${WU.icon("play")} Boşlaş`;
      }

      function scheduleNext(customDelayMs) {
        if (!playing) return;
        const st = steps[idx] || {};
        const typedBonus = st.transition === "typing" && st.typedText ? Math.min(1300, st.typedText.length * 24) : 0;
        const base = customDelayMs != null
          ? customDelayMs
          : (slowDetailMode ? 2900 : (st.transition === "typing" ? 1700 + typedBonus : (st.transition === "ready" ? 950 : 1450)));
        const wait = Math.max(420, Math.round(base / speed));
        stepStartedAt = performance.now();
        stepDurationMs = wait;
        startSmoothScrubber();
        timer = setTimeout(() => {
          if (!document.body.contains(container)) { clearTimers(); return; }
          if (idx < steps.length - 1) {
            idx += 1;
            renderStep(true);
            scheduleNext();
          } else if (loopMode) {
            idx = 0;
            renderStep(true);
            scheduleNext(850);
          } else {
            playing = false;
            setProgressPct(100);
            updatePlayBtn();
          }
        }, wait);
      }

      playBtn.addEventListener("click", () => {
        if (playing) {
          playing = false;
          clearTimers();
          updatePlayBtn();
        } else {
          if (idx >= steps.length - 1) idx = 0;
          playing = true;
          updatePlayBtn();
          renderStep(true);
          scheduleNext();
        }
      });

      loopBtn.addEventListener("click", () => {
        loopMode = !loopMode;
        loopBtn.classList.toggle("btn-primary", loopMode);
        if (loopMode && !playing) {
          if (idx >= steps.length - 1) idx = 0;
          playing = true;
          updatePlayBtn();
          renderStep(true);
          scheduleNext();
        }
      });

      container.querySelector('[data-act="prev"]').addEventListener("click", () => {
        playing = false; clearTimers(); updatePlayBtn();
        idx = Math.max(0, idx - 1);
        renderStep(false);
      });

      container.querySelector('[data-act="next"]').addEventListener("click", () => {
        playing = false; clearTimers(); updatePlayBtn();
        idx = Math.min(steps.length - 1, idx + 1);
        renderStep(true);
      });

      container.querySelector('[data-act="replay"]').addEventListener("click", () => {
        idx = 0;
        playing = true;
        updatePlayBtn();
        renderStep(true);
        scheduleNext(750);
      });

      slowBtn.addEventListener("click", () => {
        slowDetailMode = !slowDetailMode;
        slowBtn.classList.toggle("btn-primary", slowDetailMode);
        slowBtn.classList.toggle("btn-accent", !slowDetailMode);
        if (slowDetailMode) {
          speed = 0.5;
          speedSel.value = "0.5";
          idx = 0;
          playing = true;
          updatePlayBtn();
          renderStep(true);
          scheduleNext(900);
        } else {
          renderStep(false);
        }
      });

      speedSel.addEventListener("change", () => {
        speed = parseFloat(speedSel.value) || 1;
      });

      WU.ENGINE.stage.bindBeforeAfter(container);

      const reducedSys = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const autoPlayAllowed = WU.state.animMode !== "off" && !reducedSys && steps.length > 1;
      renderStep(false);

      if (autoPlayAllowed) {
        playing = true;
        updatePlayBtn();
        scheduleNext(620);
      }

      return {
        destroy() {
          clearTimers();
          if (kbdCtrl) kbdCtrl.destroy();
        },
      };
    },
  };
})();
