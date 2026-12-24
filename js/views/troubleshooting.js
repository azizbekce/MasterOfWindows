/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — 18 Real Troubleshooting Scenarios + Maintenance + Checklist
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  WU.VIEWS.troubleshooting = function (root) {
    const items = WU.DATA.ITEMS || [];
    const scenarios = items.filter((x) => x.tableType === "scenario");
    const habits = items.filter((x) => x.tableType === "maintenance");
    const checks = items.filter((x) => x.tableType === "checklist");

    root.innerHTML = `
      <div class="page-shell">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-3">
          <div>
            <h1 style="margin:0;font-size:1.55rem;">5. Muammo → Yecim: 18 ta real ssenariy</h1>
            <div class="text-sm text-muted">32–34-betlar: har bir muammo qadamma-qadam yecimi, oylik profilaktika va tekşiriş checklisti.</div>
          </div>
          <a href="#/book/32" class="btn btn-sm">${WU.icon("book")} Kitobda ociş (32-bet)</a>
        </div>

        <div class="callout safe mb-3">
          <strong>Eslatma:</strong> (Admin) belgisiga ega buyruqlarni işlatişdan oldin Terminalni Ctrl + Shift + Enter bilan Administrator sifatida ocing (kattalar/öqituvci ruxsati bilan). Muhim özgartirişlardan oldin Tiklaş nuqtasi (<code>Checkpoint-Computer</code>) yarating.
        </div>

        <div class="grid grid-2 mb-4">
          ${scenarios.map((s) => `
            <div class="card">
              <div class="flex justify-between items-center gap-2 mb-2">
                <span class="badge badge-info">#${s.num} • ${s.page}-bet</span>
                <div class="flex gap-2">
                  <span class="badge-id">${s.id}</span>
                  ${s.safety.requiresAdmin ? '<span class="badge badge-caution">Admin</span>' : ""}
                  ${s.safety.sensitiveSecret ? '<span class="badge badge-caution">🔒 Himoyalangan</span>' : ""}
                </div>
              </div>
              <div class="fw-black mb-2" style="font-size:1.02rem;">${WU.esc(s.command)}</div>
              <ol class="text-sm" style="margin:0 0 12px 18px;padding:0;line-height:1.55;">
                ${(s.stepsRaw || []).map((st) => `<li style="margin-bottom:4px;">${WU.esc(st)}</li>`).join("")}
              </ol>
              <div class="flex flex-wrap gap-2">
                <a href="#/lab/${s.id}?mode=view" class="btn btn-xs btn-primary">▶ Animatsiya</a>
                <a href="#/lab/${s.id}?mode=practice" class="btn btn-xs btn-accent">🛠 Qadamma-qadam maşq</a>
                <a href="#/lab/${s.id}?mode=test" class="btn btn-xs">✓ Test</a>
              </div>
            </div>
          `).join("")}
        </div>

        <h2 class="fw-black mb-2">Oylik profilaktika — Kompyuterni soğlom saqlaş ucun 4 ta odat (34-bet)</h2>
        <div class="grid grid-2 mb-4">
          ${habits.map((h) => `
            <div class="card" style="background:var(--safe-bg);border-color:var(--safe-border);">
              <div class="flex justify-between items-center mb-1"><strong style="color:var(--safe-fg);">${h.num}. ${WU.esc(h.command)}</strong><span class="badge-id">${h.id}</span></div>
              <div class="text-sm">${WU.esc(h.explanation)}</div>
            </div>
          `).join("")}
        </div>

        <h2 class="fw-black mb-2">Noutbuk va kompyuter tekşiriş checklisti (34-bet)</h2>
        <div class="card">
          ${checks.map((c) => {
            const on = !!WU.state.checklist[c.id];
            return `
              <label style="display:flex;gap:12px;align-items:flex-start;padding:10px;border-bottom:1px solid var(--border);cursor:pointer;">
                <input type="checkbox" data-chk="${c.id}" ${on ? "checked" : ""} style="width:20px;height:20px;margin-top:2px;" />
                <div>
                  <div class="fw-bold">${WU.esc(c.command)} <span class="badge-id">${c.id}</span></div>
                  <div class="text-sm text-muted">${WU.esc(c.explanation)}</div>
                </div>
              </label>`;
          }).join("")}
        </div>
      </div>
    `;

    root.querySelectorAll("[data-chk]").forEach((chk) => {
      chk.addEventListener("change", () => {
        WU.state.checklist[chk.dataset.chk] = chk.checked;
        WU.saveState();
      });
    });
  };
})();
