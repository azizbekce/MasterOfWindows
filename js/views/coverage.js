/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Interactive Coverage Audit Table (100% Check)
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  WU.VIEWS.coverage = function (root) {
    const cov = WU.DATA.EXTRAS.coverage;
    const s = cov.summary;
    let chFilter = 0;
    let safFilter = "all";
    let q = "";

    function draw() {
      const nq = WU.normSearch(q);
      const rows = cov.records.filter((r) => {
        if (chFilter && r.chapter !== chFilter) return false;
        if (safFilter !== "all" && r.safety !== safFilter) return false;
        if (nq && !WU.normSearch(r.id + " " + r.label + " " + r.kind).includes(nq)) return false;
        return true;
      });

      root.innerHTML = `
        <div class="page-shell">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-3">
            <div>
              <h1 style="margin:0;font-size:1.55rem;">Qamrov röyxati — ${s.coveragePercent}% tekşiruv</h1>
              <div class="text-sm text-muted">Manba kitobdagi har bir alohida bandga ID berilgan va platformadagi joyi qayd etilgan.</div>
            </div>
            <a href="docs/QAMROV_ROYXATI.md" target="_blank" class="btn btn-sm">📄 Markdown hisobot</a>
          </div>

          <div class="grid grid-4 mb-3">
            <div class="card"><div class="text-xs text-soft fw-bold">ELEMENTLAR</div><div class="fw-black" style="font-size:1.5rem;">${s.totalTeachableItems}</div><div class="text-xs text-muted">+${s.totalVariants} sub-variant</div></div>
            <div class="card"><div class="text-xs text-soft fw-bold">QUTICA / META</div><div class="fw-black" style="font-size:1.5rem;">${s.totalBoxes} / ${s.totalMetaItems}</div><div class="text-xs text-muted">${s.totalExercises} maşq • ${s.totalQuizzes} quiz</div></div>
            <div class="card"><div class="text-xs text-soft fw-bold">XAVFSIZLIK</div><div class="fw-black" style="font-size:1.2rem;margin-top:4px;"><span style="color:var(--safe-fg)">${s.safetyBreakdown.safe}</span> / <span style="color:var(--caution-fg)">${s.safetyBreakdown.caution}</span> / <span style="color:var(--danger-fg)">${s.safetyBreakdown.danger}</span></div><div class="text-xs text-muted">Xavfsiz / Ehtiyot / Xavfli</div></div>
            <div class="card"><div class="text-xs text-soft fw-bold">HIMOYA</div><div class="fw-black" style="font-size:1.5rem;">${s.adminItems} / ${s.sensitiveSecretItems}</div><div class="text-xs text-muted">Admin / Maxfiy bloklangan</div></div>
          </div>

          <div class="card mb-3">
            <div class="flex flex-wrap gap-2 items-center">
              <input type="text" data-role="cov-q" value="${WU.esc(q)}" placeholder="ID, buyruq yoki tur qidiring…" style="flex:1;min-width:200px;min-height:40px;border:1px solid var(--border);border-radius:8px;padding:0 12px;background:var(--surface-alt);color:var(--text);" />
              <select class="ctrl-select" data-role="cov-ch">
                <option value="0" ${chFilter === 0 ? "selected" : ""}>Barca boblar</option>
                ${[1,2,3,4,5,6].map((n) => `<option value="${n}" ${chFilter === n ? "selected" : ""}>${n}-bölim</option>`).join("")}
              </select>
              <select class="ctrl-select" data-role="cov-saf">
                <option value="all" ${safFilter === "all" ? "selected" : ""}>Hamma daraja</option>
                <option value="safe" ${safFilter === "safe" ? "selected" : ""}>Xavfsiz</option>
                <option value="caution" ${safFilter === "caution" ? "selected" : ""}>Ehtiyot!</option>
                <option value="danger" ${safFilter === "danger" ? "selected" : ""}>XAVFLI!</option>
              </select>
              <span class="badge badge-info">Körsatilmoqda: ${rows.length}</span>
            </div>
          </div>

          <div class="card" style="padding:0;overflow:hidden;">
            <div class="book-table-wrap" style="margin:0;border:0;max-height:62vh;overflow-y:auto;">
              <table class="book-table">
                <thead><tr><th>ID</th><th>Tur</th><th>Bob</th><th>Bet</th><th>Nom / Buyruq</th><th>Xavfsizlik</th><th>Joyi</th></tr></thead>
                <tbody>
                  ${rows.map((r) => `
                    <tr class="row-${r.safety}">
                      <td><span class="badge-id">${r.id}</span></td>
                      <td class="text-xs">${WU.esc(r.kind)}</td>
                      <td class="col-num">${r.chapter}</td>
                      <td class="col-num"><a href="#/book/${r.page}">${r.page}</a></td>
                      <td class="book-cmd text-sm">${WU.esc(r.label)}</td>
                      <td>${WU.safetyBadge(r.safety)}</td>
                      <td class="text-xs">${r.hasSimulation ? `<a href="#/lab/${r.id}">Lab</a> • ` : ""}<a href="#/book/${r.page}">Kitob</a></td>
                    </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      const qi = root.querySelector('[data-role="cov-q"]');
      qi.addEventListener("input", () => { q = qi.value; const pos = qi.selectionStart; draw(); const ni = root.querySelector('[data-role="cov-q"]'); ni.focus(); ni.setSelectionRange(pos, pos); });
      root.querySelector('[data-role="cov-ch"]').addEventListener("change", (e) => { chFilter = parseInt(e.target.value, 10) || 0; draw(); });
      root.querySelector('[data-role="cov-saf"]').addEventListener("change", (e) => { safFilter = e.target.value; draw(); });
    }
    draw();
  };
})();
