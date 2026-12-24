/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Windows 10 / 11 & Edition Differences
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  WU.VIEWS["win10-11"] = function (root) {
    const items = (WU.DATA.ITEMS || []).filter((it) =>
      it.versionInfo.windows !== "both" || it.versionInfo.diffNote || it.versionInfo.editionNote
    );

    root.innerHTML = `
      <div class="page-shell">
        <h1 style="margin:0 0 6px;font-size:1.55rem;">Windows 10 / 11 va Tahrir farqlari</h1>
        <p class="text-sm text-muted mb-3">Kitobda qayd etilgan barca versiya (W10/W11), yiğma (22H2+) va tahrir (Home / Pro / Enterprise / Edu) farqlari.</p>

        <div class="callout mb-4">
          <div class="callout-title">📅 Windows 10 qöllab-quvvatlaş va ESU eslatmasi (2 va 35-betlar)</div>
          <p style="margin:4px 0;">
            ${WU.esc(WU.DATA.BOOK.meta.windowsSupportNote)}
          </p>
        </div>

        <div class="grid grid-2">
          ${items.map((it) => `
            <div class="card">
              <div class="flex justify-between items-center gap-2 mb-2 flex-wrap">
                <span class="badge badge-info">${WU.esc(it.versionInfo.badge)}</span>
                <div class="flex gap-2">
                  <span class="badge-id">${it.id}</span>
                  <a href="#/book/${it.page}" class="badge badge-neutral">${it.page}-bet</a>
                </div>
              </div>
              <div class="book-cmd" style="font-size:1rem;">${WU.esc(it.command)}</div>
              <div class="text-sm mt-1">${WU.esc(it.purposeSimple)}</div>
              ${it.versionInfo.diffNote ? `<div class="callout" style="margin:8px 0 0;padding:8px 10px;font-size:0.84rem;"><strong>Versiya farqi:</strong> ${WU.esc(it.versionInfo.diffNote)}</div>` : ""}
              ${it.versionInfo.editionNote ? `<div class="callout caution" style="margin:8px 0 0;padding:8px 10px;font-size:0.84rem;"><strong>Tahrir:</strong> ${WU.esc(it.versionInfo.editionNote)}</div>` : ""}
              <div class="flex gap-2 mt-2">
                <a href="#/lab/${it.id}?mode=view" class="btn btn-xs btn-primary">Köriş</a>
                <a href="#/lab/${it.id}?mode=practice" class="btn btn-xs btn-accent">Simulyatsiya</a>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  };
})();
