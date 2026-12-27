/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Printable A4 Paper Worksheets (for offline/no-PC learners)
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  WU.VIEWS.worksheets = function (root) {
    const params = new URLSearchParams(location.hash.split("?")[1] || "");
    const sel = params.get("ch") || "1";

    const chNum = parseInt(sel, 10) || 1;
    const chItems = (WU.DATA.ITEMS || []).filter((x) => x.chapter === chNum);
    const ex = (WU.DATA.EXTRAS.exercises || []).find((e) => e.chapter === chNum);
    const qz = (WU.DATA.EXTRAS.quizzes || []).find((q) => q.chapter === chNum);
    const checks = (WU.DATA.ITEMS || []).filter((x) => x.tableType === "checklist");

    const blankRows = [
      ["Esc","F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","F12","Del"],
      ["1","2","3","4","5","6","7","8","9","0","-","=","Back"],
      ["Tab","Q","W","E","R","T","Y","U","I","O","P","[","]"],
      ["Caps","A","S","D","F","G","H","J","K","L",";","Enter"],
      ["Shift","Z","X","C","V","B","N","M",",",".","/"],
      ["Ctrl","Fn","Win","Alt","Space","Menu","←","↑","↓","→"],
    ];

    root.innerHTML = `
      <div class="page-shell">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-3 no-print">
          <div>
            <h1 style="margin:0;font-size:1.55rem;">Qoğozda bajariş varaqalari (A4)</h1>
            <div class="text-sm text-muted">Kompyutersiz öquvcilar va sinf darslari ucun cop etişga tayyor varaqalar.</div>
          </div>
          <button type="button" class="btn btn-primary" data-act="print">${WU.icon("printer")} Cop etiş (Print)</button>
        </div>

        <div class="pill-tabs no-print">
          ${[1,2,3,4,5,6].map((n) => `<a href="#/worksheets?ch=${n}" class="pill-tab ${sel === String(n) ? "active" : ""}">${n}-bölim varaqasi</a>`).join("")}
          <a href="#/worksheets?ch=kbd" class="pill-tab ${sel === "kbd" ? "active" : ""}">Böş klaviatura varaqasi</a>
        </div>

        ${sel === "kbd" ? `
          <div class="worksheet-page card">
            <h2 style="margin:0 0 6px;">Klaviatura maşq varaqasi (Kompyutersiz örganiş)</h2>
            <p class="text-sm text-muted">Öquvci F.I.Ş.: _______________________________ &nbsp;&nbsp; Sana: ____________</p>
            <div style="margin:14px 0;text-align:center;">
              ${blankRows.map((r) => `<div style="margin-bottom:4px;">${r.map((k) => `<span class="print-kbd-box" style="min-width:${k === "Space" ? "130px" : (k.length > 2 ? "44px" : "28px")};">${WU.esc(k)}</span>`).join("")}</div>`).join("")}
            </div>
            <h3>Topşiriq: Quyidagi kombinatsiya tugmalarini rangli qalam bilan belgilang</h3>
            <ol class="text-sm" style="line-height:2;">
              <li>Win + E — Fayllar oynasi (File Explorer)</li>
              <li>Win + D — Iş stoli (Desktop)</li>
              <li>Win + Shift + S — Skrinşot oliş</li>
              <li>Ctrl + C / Ctrl + V — Nusxa oliş va joylaş</li>
              <li>Ctrl + Shift + Esc — Task Manager</li>
              <li>Ctrl + Z / Ctrl + Y — Orqaga qaytariş / Qayta bajariş</li>
            </ol>
          </div>
        ` : `
          <div class="worksheet-page card">
            <div class="flex justify-between items-center mb-2">
              <h2 style="margin:0;">Windows Ustasi — ${chNum}-bölim iş varaqasi</h2>
              <img src="assets/img/logo-mehnatkash-horizontal.png" alt="MEHNATKAŞ" style="height:26px;" />
            </div>
            <p class="text-sm text-muted">Öquvci F.I.Ş.: _______________________________ &nbsp;&nbsp; Sana: ____________</p>

            ${ex ? `<div class="callout exercise"><strong>${WU.esc(ex.title)}</strong>${ex.tasks.map((t) => `<div class="text-sm mt-1">☐ ${WU.esc(t)}</div>`).join("")}</div>` : ""}

            ${qz ? `<div class="callout safe"><strong>${WU.esc(qz.title)}</strong>${qz.questions.map((q) => `<div class="text-sm mt-2">${WU.esc(q)}<br>Javob: _______________________________________________</div>`).join("")}</div>` : ""}

            <h3 class="mt-3">Asosiy röyxat (${chItems.length} ta band — qoğozda takrorlaş ucun)</h3>
            <div class="book-table-wrap">
              <table class="book-table">
                <thead><tr><th>☐</th><th>#</th><th>Buyruq / Kombinatsiya</th><th>Vazifasi</th><th>Bet</th></tr></thead>
                <tbody>
                  ${chItems.slice(0, 60).map((it, idx) => `<tr><td>☐</td><td class="col-num">${idx + 1}</td><td class="book-cmd">${WU.esc(it.command)}</td><td class="text-sm">${WU.esc(it.purposeSimple)}</td><td class="col-num">${it.page}</td></tr>`).join("")}
                </tbody>
              </table>
            </div>
            ${chItems.length > 60 ? `<p class="text-xs text-soft">Eslatma: ${chNum}-bölimda jami ${chItems.length} ta element bor; töliq jadvalni Raqamli kitobdan (${chNum}-bölim) yoki Asl PDF dan cop etişingiz mumkin.</p>` : ""}

            ${chNum === 5 ? `
              <h3 class="mt-3">Noutbuk tekşiriş checklisti (34-bet)</h3>
              ${checks.map((c) => `<div class="text-sm" style="padding:4px 0;">☐ <strong>${WU.esc(c.command)}</strong> — ${WU.esc(c.explanation)}</div>`).join("")}
            ` : ""}

            <h3 class="mt-3">Şaxsiy qaydlar</h3>
            <div class="lined-notes-print"><div></div><div></div><div></div><div></div><div></div></div>
          </div>
        `}
      </div>
    `;

    root.querySelector('[data-act="print"]').addEventListener("click", () => window.print());
  };
})();
