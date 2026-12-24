/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Home View
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  WU.VIEWS.home = function (root) {
    const book = WU.DATA.BOOK;
    const cov = WU.DATA.EXTRAS.coverage.summary;
    const due = WU.ENGINE.srs.getDueItems().length;
    const totalStats = WU.ENGINE.srs.getStats();

    const chCards = book.chapters.filter((c) => c.number >= 1).map((ch) => {
      const st = WU.ENGINE.srs.getStats(ch.number);
      const pct = st.total ? Math.round((st.mastered / st.total) * 100) : 0;
      return `
        <div class="card card-hover" style="display:flex;flex-direction:column;gap:10px;">
          <div class="flex justify-between items-center">
            <span class="badge badge-info">${ch.startPage}–${ch.endPage}-bet</span>
            <span class="text-xs text-soft fw-bold">${st.total} ta element</span>
          </div>
          <div class="fw-black" style="font-size:1.02rem;line-height:1.3;">${WU.esc(ch.title)}</div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div class="flex justify-between text-xs text-muted">
            <span>Tuşunildi: <strong>${st.mastered}</strong></span>
            <span>${pct}%</span>
          </div>
          <div class="flex gap-2 mt-2">
            <a href="#/book/${ch.startPage}" class="btn btn-sm btn-primary" style="flex:1;">Öqiş</a>
            <a href="#/practice?ch=${ch.number}" class="btn btn-sm" style="flex:1;">Maşq / Test</a>
          </div>
        </div>
      `;
    }).join("");

    root.innerHTML = `
      <div class="page-shell">
        <section class="hero">
          <div>
            <span class="badge" style="background:rgba(255,255,255,.18);color:#fff;border-color:rgba(255,255,255,.3);">
              ${WU.esc(book.meta.publisher)} • 36 sahifa • 100% qamrov
            </span>
            <h1>“Windows Ustasi” — Raqamli kitob va Interaktiv Örganiş Platformasi</h1>
            <p>
              Kitobdagi <strong>barca ${cov.totalTeachableItems} ta alohida element</strong>,
              ${cov.totalVariants} ta ajratilgan sub-variant, 18 ta real muammo yecimi va barca maşqlar
              xavfsiz öquv simulyatsiyasi, animatsiya, hint hamda testlar bilan bitta joyda!
            </p>
            <div class="hero-actions">
              <a href="#/book/${WU.state.lastPage || 2}" class="btn btn-white">${WU.icon("book")} Kitobni davom ettiriş (${WU.state.lastPage || 2}-bet)</a>
              <a href="#/lab/CH1-BAS-06" class="btn btn-ghost">${WU.icon("lab")} Interaktiv laboratoriya</a>
              <a href="#/pdf" class="btn btn-ghost">${WU.icon("file")} Asl PDF</a>
            </div>
          </div>
          <div style="text-align:center;">
            <img src="assets/img/cover.png" alt="Windows Ustasi kitobi muqovasi" class="hero-cover" />
            <div class="mt-2" style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.26);border-radius:999px;padding:4px 12px;font-size:0.74rem;font-weight:700;">
              <img src="assets/img/logo-mehnatkash-bird.png" alt="" style="height:18px;width:auto;" />
              <span>MEHNATKAŞ COMPANY</span>
            </div>
          </div>
        </section>

        <div class="grid grid-4 mb-4">
          <div class="card"><div class="text-xs text-soft fw-bold">JAMI ELEMENTLAR</div><div class="fw-black" style="font-size:1.7rem;color:var(--brand-700);">${cov.totalTeachableItems}</div><div class="text-xs text-muted">+${cov.totalVariants} sub-variant</div></div>
          <div class="card"><div class="text-xs text-soft fw-bold">QAMROV</div><div class="fw-black" style="font-size:1.7rem;color:var(--safe-fg);">100%</div><div class="text-xs text-muted">${cov.totalBoxes} qutica • 6 maşq</div></div>
          <div class="card"><div class="text-xs text-soft fw-bold">TUŞUNILDI</div><div class="fw-black" style="font-size:1.7rem;">${totalStats.mastered}</div><div class="text-xs text-muted">Jarayonda: ${totalStats.learning}</div></div>
          <div class="card"><div class="text-xs text-soft fw-bold">QAYTA ESLAŞ NAVBATI</div><div class="fw-black" style="font-size:1.7rem;color:var(--danger-fg);">${due}</div><div class="text-xs text-muted"><a href="#/practice?tab=srs">Hozir takrorlaş →</a></div></div>
        </div>

        <div class="callout danger mb-4">
          <div class="callout-title">${WU.icon("shield")} Umumiy xavfsizlik qoidasi (2-bet)</div>
          Qöllanmadagi buyruqlarni faqat özingizning kompyuteringizda yoki öqituvci ruxsati bilan işlating.
          Boşqa şaxsning kompyuteri, Wi-Fi paroli yoki hisobiga ruxsatsiz kirişga urinmang.
          Uşbu platformadagi barca maşqlar <strong>haqiqiy Windows tizimidan ajratilgan soxta öquv muhitida</strong> işlaydi.
        </div>

        <h2 class="fw-black mb-3" style="font-size:1.28rem;">Kitob bölimlari (Mundarija)</h2>
        <div class="grid grid-3 mb-4">${chCards}</div>

        <div class="grid grid-3 mb-4">
          <a href="#/troubleshooting" class="card card-hover" style="color:var(--text);text-decoration:none;">
            <div class="fw-black mb-2">🔧 18 Muammo → Yecim</div>
            <div class="text-sm text-muted">Internet, Wi-Fi, BSOD, Printer, C: disk, Bluetooth, USB va profilaktika.</div>
          </a>
          <a href="#/worksheets" class="card card-hover" style="color:var(--text);text-decoration:none;">
            <div class="fw-black mb-2">🖨️ Qoğozda bajariş varaqalari</div>
            <div class="text-sm text-muted">Kompyutersiz öquvcilar ucun cop etişga tayyor A4 maşq varaqalari.</div>
          </a>
          <a href="#/coverage" class="card card-hover" style="color:var(--text);text-decoration:none;">
            <div class="fw-black mb-2">✅ Qamrov röyxati (100%)</div>
            <div class="text-sm text-muted">Kitobdagi har bir bandning ID raqami va platformadagi joyini tekşiring.</div>
          </a>
        </div>

        <div class="callout">
          <div class="callout-title">ℹ️ Windows 10/11 qöllab-quvvatlaş eslatmasi (2 va 35-betlar)</div>
          ${WU.esc(book.meta.windowsSupportNote)}
          <div class="mt-2"><a href="#/win10-11" class="fw-bold">Barca Windows 10/11 farqlarini köriş →</a></div>
        </div>
      </div>
    `;
  };
})();
