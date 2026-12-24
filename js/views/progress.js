/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Detailed Mastery & Progress View
   Shows WHAT is understood and WHAT needs review (not bare grades alone).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  WU.VIEWS.progress = function (root) {
    const overall = WU.ENGINE.srs.getStats();
    const pct = overall.total ? Math.round((overall.mastered / overall.total) * 100) : 0;
    const due = WU.ENGINE.srs.getDueItems();

    const chRows = WU.DATA.BOOK.chapters.filter((c) => c.number >= 1).map((ch) => {
      const st = WU.ENGINE.srs.getStats(ch.number);
      const p = st.total ? Math.round((st.mastered / st.total) * 100) : 0;
      return `
        <div class="card">
          <div class="flex justify-between items-center mb-1">
            <strong>${WU.esc(ch.title)}</strong>
            <span class="badge badge-info">${p}%</span>
          </div>
          <div class="progress-track mb-2"><div class="progress-fill" style="width:${p}%"></div></div>
          <div class="flex flex-wrap gap-2 text-xs">
            <span class="badge badge-safe">Tuşunildi: ${st.mastered}</span>
            <span class="badge badge-info">Jarayonda: ${st.learning}</span>
            <span class="badge badge-danger">Qayta köriş: ${st.review_needed}</span>
            <span class="badge badge-neutral">Yangi: ${st.fresh}</span>
          </div>
        </div>`;
    }).join("");

    root.innerHTML = `
      <div class="page-shell">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-3">
          <div>
            <h1 style="margin:0;font-size:1.55rem;">Özlaştiriş holati</h1>
            <div class="text-sm text-muted">Faqat baho emas — qaysi elementlar tuşunilgani va qaysilarini qayta köriş kerakligi.</div>
          </div>
          <button type="button" class="btn btn-sm btn-danger" data-act="reset-prog">Natijalarni tozalaş</button>
        </div>

        <div class="grid grid-4 mb-4">
          <div class="card"><div class="text-xs text-soft fw-bold">TUŞUNILDI</div><div class="fw-black" style="font-size:1.7rem;color:var(--safe-fg);">${overall.mastered}</div><div class="text-xs text-muted">Jami ${overall.total} tadan (${pct}%)</div></div>
          <div class="card"><div class="text-xs text-soft fw-bold">MAŞQ JARAYONIDA</div><div class="fw-black" style="font-size:1.7rem;color:var(--brand-700);">${overall.learning}</div></div>
          <div class="card"><div class="text-xs text-soft fw-bold">QAYTA KÖRIŞ KERAK</div><div class="fw-black" style="font-size:1.7rem;color:var(--danger-fg);">${overall.review_needed}</div></div>
          <div class="card"><div class="text-xs text-soft fw-bold">XATCÖPLAR</div><div class="fw-black" style="font-size:1.7rem;">${WU.state.bookmarks.length}</div></div>
        </div>

        <h2 class="fw-black mb-2">Boblar kesimida</h2>
        <div class="grid grid-2 mb-4">${chRows}</div>

        ${due.length ? `
          <h2 class="fw-black mb-2">Qayta köriş tavsiya etilgan elementlar (${due.length})</h2>
          <div class="grid grid-2">
            ${due.slice(0, 16).map((it) => `
              <div class="card flex justify-between items-center gap-2">
                <div><div class="book-cmd text-sm">${WU.esc(it.command)}</div><div class="text-xs text-muted">${WU.esc(it.purposeSimple)}</div></div>
                <a href="#/lab/${it.id}?mode=view" class="btn btn-xs btn-primary">Köriş</a>
              </div>`).join("")}
          </div>
        ` : `<div class="callout safe">Hozirca qayta köriş kerak bölgan xato element yöq. Barakalla!</div>`}
      </div>
    `;

    root.querySelector('[data-act="reset-prog"]').addEventListener("click", () => {
      if (confirm("Haqiqatan ham barca özlaştiriş natijalarini tozalamoqcimisiz?")) {
        WU.state.srs = {};
        WU.state.completedExercises = {};
        WU.saveState();
        WU.toast("Natijalar tozalandi");
        WU.VIEWS.progress(root);
      }
    });
  };
})();
