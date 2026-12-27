/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Practice & Memory Hub
   Tabs: Kartochkalar | Savol-javob | Moslaştiriş | Tartibga solish |
         Qayta eslaş (SRS) | Amaliy maşqlar (all 6 chapters)
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  WU.VIEWS.practice = function (root) {
    const params = new URLSearchParams(location.hash.split("?")[1] || "");
    const ch = parseInt(params.get("ch"), 10) || 0;
    const tab = params.get("tab") || "cards";

    const chPills = [0, 1, 2, 3, 4, 5, 6].map((n) =>
      `<a href="#/practice?tab=${tab}&ch=${n}" class="btn btn-xs ${ch === n ? "btn-primary" : ""}">${n === 0 ? "Hamma boblar" : n + "-bölim"}</a>`
    ).join("");

    const tabs = [
      ["cards", "🃏 Kartockalar"],
      ["quiz", "❓ Savol-javob"],
      ["match", "🔗 Moslaştiriş (CMD↔PS)"],
      ["order", "🔢 Tartibga soliş"],
      ["srs", "♻️ Qayta eslaş"],
      ["exercises", "📝 Amaliy maşqlar (6 bob)"],
    ];

    root.innerHTML = `
      <div class="page-shell">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-3">
          <div>
            <h1 style="margin:0;font-size:1.55rem;">Eslab qoliş va Amaliy maşqlar</h1>
            <div class="text-sm text-muted">Kartockalar, quiz, moslaştiriş, tartibga soliş, SRS va kitobdagi 6 ta amaliy maşq.</div>
          </div>
        </div>
        <div class="pill-tabs">${tabs.map(([id, lbl]) => `<a href="#/practice?tab=${id}&ch=${ch}" class="pill-tab ${tab === id ? "active" : ""}">${lbl}</a>`).join("")}</div>
        <div class="flex flex-wrap gap-2 mb-3">${chPills}</div>
        <div id="practice-host"></div>
      </div>
    `;

    const host = document.getElementById("practice-host");
    const pool = (WU.DATA.ITEMS || []).filter((x) => !ch || x.chapter === ch);

    if (tab === "cards") renderFlashcards(host, pool);
    else if (tab === "quiz") renderChapterQuiz(host, pool, ch);
    else if (tab === "match") renderMatching(host);
    else if (tab === "order") renderOrdering(host);
    else if (tab === "srs") renderSrsQueue(host);
    else renderExercises(host, ch);
  };

  function renderFlashcards(host, pool) {
    if (!pool.length) { host.innerHTML = '<div class="callout">Kartocka topilmadi.</div>'; return; }
    let idx = 0;
    let flipped = false;

    function draw() {
      const it = pool[idx];
      host.innerHTML = `
        <div class="card">
          <div class="flex justify-between items-center mb-3">
            <span class="badge badge-info">${idx + 1} / ${pool.length}</span>
            <span class="badge badge-neutral">${it.page}-bet</span>
            ${WU.safetyBadge(it.safety)}
          </div>
          <div class="flashcard" data-role="fc">
            ${!flipped
              ? `<div class="flashcard-front-cmd">${WU.esc(it.command)}</div><div class="text-sm text-soft mt-3">Javobni köriş ucun bosing</div>`
              : `<div class="fw-black" style="font-size:1.2rem;margin-bottom:8px;">${WU.esc(it.purposeSimple)}</div>
                 <div class="text-sm text-muted mb-2">${WU.esc(it.explanation)}</div>
                 <div class="inline-hint-box"><strong>${WU.esc(it.hint.question)}</strong> ${WU.esc(it.hint.text)}</div>`
            }
          </div>
          <div class="flex flex-wrap justify-between gap-2 mt-3">
            <div class="flex gap-2">
              <button type="button" class="btn btn-sm" data-act="prev">◀ Oldingi</button>
              <button type="button" class="btn btn-sm" data-act="flip">Aylantiriş</button>
              <button type="button" class="btn btn-sm" data-act="next">Keyingi ▶</button>
            </div>
            <div class="flex gap-2">
              <button type="button" class="btn btn-sm btn-danger" data-act="miss">Qayta köriş</button>
              <button type="button" class="btn btn-sm btn-safe" data-act="know">✓ Bildim!</button>
            </div>
          </div>
          <div class="mt-3 flex gap-2 flex-wrap">
            <a href="#/lab/${it.id}?mode=view" class="btn btn-xs btn-primary">▶ Animatsiya</a>
            <a href="#/lab/${it.id}?mode=practice" class="btn btn-xs btn-accent">⌨ Simulyatsiya</a>
          </div>
        </div>
      `;
      host.querySelector('[data-role="fc"]').addEventListener("click", () => { flipped = !flipped; draw(); });
      host.querySelector('[data-act="flip"]').addEventListener("click", () => { flipped = !flipped; draw(); });
      host.querySelector('[data-act="prev"]').addEventListener("click", () => { idx = (idx - 1 + pool.length) % pool.length; flipped = false; draw(); });
      host.querySelector('[data-act="next"]').addEventListener("click", () => { idx = (idx + 1) % pool.length; flipped = false; draw(); });
      host.querySelector('[data-act="miss"]').addEventListener("click", () => { WU.ENGINE.srs.recordResult(it.id, false); WU.toast("Qayta eslaş navbatiga qöşildi"); idx = (idx + 1) % pool.length; flipped = false; draw(); });
      host.querySelector('[data-act="know"]').addEventListener("click", () => { WU.ENGINE.srs.recordResult(it.id, true); WU.toast("Ajoyib! Tuşunildi deb belgilandi"); idx = (idx + 1) % pool.length; flipped = false; draw(); });
    }
    draw();
  }

  function renderChapterQuiz(host, pool, ch) {
    const bookQuiz = ch >= 1 && ch <= 5
      ? (WU.DATA.EXTRAS.quizzes || []).find((q) => q.chapter === ch)
      : null;

    const sample = pool.slice(0, Math.min(10, pool.length));
    let qi = 0;
    let score = 0;

    function drawQ() {
      const it = sample[qi];
      const q = it.quiz;
      const letters = ["A", "B", "C", "D"];
      const selfCheckHtml = bookQuiz
        ? `<div class="callout safe mb-3">
            <div class="callout-title">📖 Kitobdagi ${WU.esc(bookQuiz.title)} (${bookQuiz.page}-bet)</div>
            ${bookQuiz.questions.map((ln) => `<div class="text-sm">${WU.esc(ln)}</div>`).join("")}
            <details class="mt-2"><summary class="fw-bold text-sm" style="cursor:pointer;">Javoblarni köriş</summary><div class="text-sm mt-1">${WU.esc(bookQuiz.answersLine)}</div></details>
          </div>`
        : "";

      host.innerHTML = `
        ${qi === 0 ? selfCheckHtml : ""}
        <div class="card">
          <div class="flex justify-between items-center mb-2">
            <span class="badge badge-info">Savol ${qi + 1} / ${sample.length}</span>
            <span class="badge badge-safe">Töğri: ${score}</span>
          </div>
          <p class="fw-bold" style="white-space:pre-line;">${WU.esc(q.question)}</p>
          <button type="button" class="btn btn-xs btn-accent mb-2" data-act="hint">${WU.icon("hint")} Hint</button>
          <div class="inline-hint-box hidden mb-2" data-role="hb">${WU.esc(it.hint.text)}</div>
          <div>
            ${q.options.map((opt, oi) => `<button type="button" class="quiz-option" data-oi="${oi}"><span class="quiz-opt-letter">${letters[oi] || oi + 1}</span><span class="quiz-option-text" style="font-family:var(--font-mono);">${WU.esc(opt)}</span></button>`).join("")}
          </div>
          <div data-role="fb"></div>
        </div>
      `;
      host.querySelector('[data-act="hint"]').addEventListener("click", () => host.querySelector('[data-role="hb"]').classList.toggle("hidden"));
      host.querySelectorAll(".quiz-option").forEach((btn) => {
        btn.addEventListener("click", () => {
          const picked = parseInt(btn.dataset.oi, 10);
          const ok = picked === q.answerIndex;
          if (ok) score += 1;
          WU.ENGINE.srs.recordResult(it.id, ok);
          host.querySelectorAll(".quiz-option").forEach((b, bi) => {
            b.disabled = true;
            if (bi === q.answerIndex) b.classList.add("correct");
            else if (bi === picked && !ok) b.classList.add("wrong");
          });
          host.querySelector('[data-role="fb"]').innerHTML = `
            <div class="callout ${ok ? "safe" : "danger"} answer-reveal-body">${ok ? "✅ Töğri!" : "❌ Notöğri."} ${WU.esc(q.explanation)}</div>
            <div class="flex gap-2">
              <button type="button" class="btn btn-sm btn-primary" data-act="next">${qi < sample.length - 1 ? "Keyingi savol →" : "Natijani köriş"}</button>
              <a href="#/lab/${it.id}?mode=view" class="btn btn-sm">Animatsiya</a>
            </div>
          `;
          host.querySelector('[data-act="next"]').addEventListener("click", () => {
            if (qi < sample.length - 1) { qi += 1; drawQ(); }
            else {
              host.innerHTML = `<div class="card" style="text-align:center;">
                <h2 class="fw-black">Yakun: ${score} / ${sample.length} töğri!</h2>
                <p class="text-muted">Xato qilingan elementlar avtomatik ‘Qayta eslaş’ navbatiga qöşildi.</p>
                <div class="flex gap-2" style="justify-content:center;">
                  <a href="#/practice?tab=srs" class="btn btn-primary">Qayta eslaş →</a>
                  <a href="#/progress" class="btn">Özlaştiriş holati</a>
                </div>
              </div>`;
            }
          });
        });
      });
    }
    drawQ();
  }

  function renderMatching(host) {
    const sets = WU.DATA.EXTRAS.matchingSets || [];
    let setIdx = 0;

    function draw() {
      const st = sets[setIdx];
      const lefts = st.pairs.map((p, i) => ({ i, text: p.left }));
      const rights = st.pairs.map((p, i) => ({ i, text: p.right })).sort((a, b) => ((a.i * 7 + 3) % 13) - ((b.i * 7 + 3) % 13));
      let selL = null;
      const matched = new Set();

      host.innerHTML = `
        <div class="pill-tabs">${sets.map((s, i) => `<button type="button" class="btn btn-xs ${i === setIdx ? "btn-primary" : ""}" data-sidx="${i}">${WU.esc(s.title)}</button>`).join("")}</div>
        <div class="card">
          <div class="fw-black mb-2">${WU.esc(st.title)}</div>
          <div class="text-sm text-muted mb-3">Capdagi buyruqni tanlang, söng öngdagi mos javobni bosing.</div>
          <div class="match-grid">
            <div>${lefts.map((x) => `<button type="button" class="match-btn" data-l="${x.i}" style="font-family:var(--font-mono);">${WU.esc(x.text)}</button>`).join("")}</div>
            <div>${rights.map((x) => `<button type="button" class="match-btn" data-r="${x.i}">${WU.esc(x.text)}</button>`).join("")}</div>
          </div>
          <div class="mt-2 fw-bold text-sm" data-role="mlog">Juftlandi: 0 / ${st.pairs.length}</div>
        </div>
      `;

      host.querySelectorAll("[data-sidx]").forEach((b) => b.addEventListener("click", () => { setIdx = parseInt(b.dataset.sidx, 10); draw(); }));
      host.querySelectorAll("[data-l]").forEach((b) => {
        b.addEventListener("click", () => {
          const id = parseInt(b.dataset.l, 10);
          if (matched.has(id)) return;
          host.querySelectorAll("[data-l]").forEach((x) => x.classList.remove("selected"));
          b.classList.add("selected");
          selL = id;
        });
      });
      host.querySelectorAll("[data-r]").forEach((b) => {
        b.addEventListener("click", () => {
          if (selL === null) { WU.toast("Avval cap tomondan tanlang"); return; }
          const rid = parseInt(b.dataset.r, 10);
          if (matched.has(rid)) return;
          if (rid === selL) {
            matched.add(rid);
            const lb = host.querySelector(`[data-l="${rid}"]`);
            lb.classList.remove("selected"); lb.classList.add("matched");
            b.classList.add("matched");
            selL = null;
            host.querySelector('[data-role="mlog"]').textContent = matched.size === st.pairs.length
              ? "🎉 Ajoyib! Barca juftliklar topildi!"
              : `✓ Töğri! Juftlandi: ${matched.size} / ${st.pairs.length}`;
          } else {
            b.classList.add("wrong");
            setTimeout(() => b.classList.remove("wrong"), 500);
            WU.toast("Mos kelmadi — qayta urinib köring");
          }
        });
      });
    }
    draw();
  }

  function renderOrdering(host) {
    const sets = WU.DATA.EXTRAS.orderingExercises || [];
    let oi = 0;

    function draw() {
      const ex = sets[oi];
      let current = ex.steps.map((s, i) => ({ orig: i, text: s })).reverse();
      if (current.length >= 3) [current[0], current[1]] = [current[1], current[0]];

      function renderList() {
        host.innerHTML = `
          <div class="pill-tabs">${sets.map((s, i) => `<button type="button" class="btn btn-xs ${i === oi ? "btn-primary" : ""}" data-oidx="${i}">${WU.esc(s.title.split(" (")[0])}</button>`).join("")}</div>
          <div class="card">
            <div class="fw-black mb-2">${WU.esc(ex.title)}</div>
            <div class="text-sm text-muted mb-3">Qadamlarni ↑ va ↓ tugmalari bilan töğri tartibga keltiring:</div>
            <div>
              ${current.map((st, idx) => `
                <div class="order-item">
                  <span class="order-num">${idx + 1}</span>
                  <span class="text-sm fw-bold">${WU.esc(st.text)}</span>
                  <div class="order-controls">
                    <button type="button" class="btn btn-xs" data-up="${idx}" ${idx === 0 ? "disabled" : ""}>↑</button>
                    <button type="button" class="btn btn-xs" data-dn="${idx}" ${idx === current.length - 1 ? "disabled" : ""}>↓</button>
                  </div>
                </div>`).join("")}
            </div>
            <div class="flex gap-2 mt-3">
              <button type="button" class="btn btn-primary btn-sm" data-act="check">Tartibni tekşiriş</button>
            </div>
            <div data-role="ofb" class="mt-2"></div>
          </div>
        `;
        host.querySelectorAll("[data-oidx]").forEach((b) => b.addEventListener("click", () => { oi = parseInt(b.dataset.oidx, 10); draw(); }));
        host.querySelectorAll("[data-up]").forEach((b) => b.addEventListener("click", () => { const i = parseInt(b.dataset.up, 10); if (i > 0) { [current[i - 1], current[i]] = [current[i], current[i - 1]]; renderList(); } }));
        host.querySelectorAll("[data-dn]").forEach((b) => b.addEventListener("click", () => { const i = parseInt(b.dataset.dn, 10); if (i < current.length - 1) { [current[i + 1], current[i]] = [current[i], current[i + 1]]; renderList(); } }));
        host.querySelector('[data-act="check"]').addEventListener("click", () => {
          const allRight = current.every((st, idx) => st.orig === idx);
          host.querySelector('[data-role="ofb"]').innerHTML = allRight
            ? `<div class="callout safe">🎉 Töğri! Barca qadamlar kitobdagi tartibda joylaştirildi.</div>`
            : `<div class="callout danger">Hali tartib notöğri. Töğri tartib:<ol>${ex.steps.map((s) => `<li>${WU.esc(s)}</li>`).join("")}</ol></div>`;
        });
      }
      renderList();
    }
    draw();
  }

  function renderSrsQueue(host) {
    const due = WU.ENGINE.srs.getDueItems();
    if (!due.length) {
      host.innerHTML = `<div class="callout safe"><div class="callout-title">✅ Navbat böş!</div>Hozirca qayta eslaş kerak bölgan xato element yöq. Kartocka yoki Test orqali yangi mavzularni maşq qiling!</div>`;
      return;
    }
    host.innerHTML = `
      <div class="callout caution"><strong>${due.length} ta element</strong> qayta eslaş navbatida. Bilganingiz sari takrorlaş oraliği 1→3→7→14→30 kungaca uzayib boradi.</div>
      <div class="grid grid-2">
        ${due.map((it) => `
          <div class="card">
            <div class="flex justify-between items-center mb-2"><span class="badge badge-neutral">${it.page}-bet</span>${WU.ENGINE.srs.statusLabel(WU.ENGINE.srs.get(it.id).status)}</div>
            <div class="book-cmd">${WU.esc(it.command)}</div>
            <div class="text-sm text-muted mt-1">${WU.esc(it.purposeSimple)}</div>
            <div class="flex gap-2 mt-2">
              <a href="#/lab/${it.id}?mode=view" class="btn btn-xs btn-primary">Köriş</a>
              <a href="#/lab/${it.id}?mode=test" class="btn btn-xs">Qayta test</a>
            </div>
          </div>`).join("")}
      </div>
    `;
  }

  function renderExercises(host, ch) {
    const list = (WU.DATA.EXTRAS.guidedExercises || []).filter((e) => !ch || e.chapter === ch);
    host.innerHTML = list.map((ex) => `
      <div class="card mb-3">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <div class="fw-black" style="font-size:1.08rem;">${WU.esc(ex.title)}</div>
          <a href="#/book/${ex.page}" class="badge badge-info">${ex.page}-bet</a>
        </div>
        ${ex.tasks.map((t) => {
          const key = `${ex.id}-${t.step}`;
          const done = !!WU.state.completedExercises[key];
          return `
            <div style="padding:10px 12px;border:1px solid var(--border);border-radius:10px;margin-bottom:8px;background:${done ? "var(--safe-bg)" : "var(--surface-alt)"};">
              <label style="display:flex;gap:10px;cursor:pointer;align-items:flex-start;">
                <input type="checkbox" data-exkey="${key}" ${done ? "checked" : ""} style="width:20px;height:20px;margin-top:2px;" />
                <span class="text-sm"><strong>${t.step}-topşiriq:</strong> ${WU.esc(t.prompt)}</span>
              </label>
              <div class="flex flex-wrap gap-2 mt-2" style="padding-left:30px;">
                ${t.linkedIds.map((lid) => {
                  const lit = WU.getItemById(lid);
                  const lbl = lit ? (lit.command.length > 28 ? lit.command.slice(0, 26) + "…" : lit.command) : "Simulyatsiya";
                  return `<a href="#/lab/${lid}?mode=practice" class="btn btn-xs btn-accent">▶ ${WU.esc(lbl)} — bajariş →</a>`;
                }).join("")}
              </div>
            </div>`;
        }).join("")}
      </div>
    `).join("");

    host.querySelectorAll("[data-exkey]").forEach((chk) => {
      chk.addEventListener("change", () => {
        WU.state.completedExercises[chk.dataset.exkey] = chk.checked;
        WU.saveState();
      });
    });
  }
})();
