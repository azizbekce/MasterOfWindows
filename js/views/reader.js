/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Full 36-Page Digital Book Reader
   Includes Mundarija sidebar, Page jump, Chapter continuous view, all tables,
   callouts, scripts, exercises, self-checks, Şaxsiy qaydlar, and the 5-button
   action bar on every single teachable item.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  function renderItemActions(itemId) {
    const it = WU.getItemById(itemId);
    if (!it) return "";
    return `
      <div class="item-actions-bar no-print">
        <a href="#/lab/${it.id}?mode=view" class="btn btn-xs btn-primary">▶ Animatsiyani köriş</a>
        <a href="#/lab/${it.id}?mode=practice" class="btn btn-xs btn-accent">⌨ Simulyatsiyada bajariş</a>
        <button type="button" class="btn btn-xs" data-toggle-hint="${it.id}">💡 Hint</button>
        <a href="#/practice?ch=${it.chapter}&tab=exercises" class="btn btn-xs">📝 Maşq</a>
        <a href="#/lab/${it.id}?mode=test" class="btn btn-xs">✓ Test</a>
      </div>
      <div class="inline-hint-box hidden" id="hint-${it.id}">
        <strong>${WU.esc(it.hint.question)}</strong> ${WU.esc(it.hint.text)}
      </div>
    `;
  }

  function renderBlock(blk) {
    if (blk.kind === "cover") {
      return `<div class="book-cover-frame"><img src="${WU.esc(blk.image)}" alt="Windows Ustasi muqova" /></div>`;
    }
    if (blk.kind === "backcover") {
      return `<div class="book-cover-frame"><img src="${WU.esc(blk.image)}" alt="Windows Ustasi orqa muqova" /></div>`;
    }
    if (blk.kind === "chapter_heading") {
      return `<h1 class="book-chapter-title">${WU.esc(blk.title)}</h1>`;
    }
    if (blk.kind === "subheading") {
      return `<h2 class="book-sub-title">${WU.esc(blk.title)}</h2>`;
    }
    if (blk.kind === "colophon_line") {
      return `<p class="text-sm text-muted" style="margin:6px 0;text-align:center;">${WU.esc(blk.text)}</p>`;
    }
    if (blk.kind === "qr_box") {
      const bodyLines = (blk.lines || []).slice(1).filter((ln) => !ln.startsWith("http"));
      return `
        <div class="callout safe qr-book-box" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
          <a href="${WU.esc(blk.url || "#/")}" target="_blank" rel="noopener" style="flex-shrink:0;display:block;background:#fff;padding:6px;border-radius:10px;border:1px solid var(--border);box-shadow:var(--shadow-sm);">
            <img src="${WU.esc(blk.image || "assets/img/book-qr.png")}" alt="Windows Ustasi QR kod" style="width:92px;height:92px;display:block;" />
          </a>
          <div style="flex:1;min-width:210px;">
            <div class="callout-title" style="color:var(--brand-700);">${WU.esc(blk.title)}</div>
            ${bodyLines.map((ln) => `<div class="text-sm" style="margin:3px 0;">${WU.esc(ln)}</div>`).join("")}
            ${blk.url ? `<div class="mt-2"><a href="${WU.esc(blk.url)}" target="_blank" rel="noopener" class="fw-bold" style="font-family:var(--font-mono);font-size:0.84rem;word-break:break-all;">${WU.esc(blk.url)}</a></div>` : ""}
          </div>
        </div>
      `;
    }
    if (blk.kind === "box") {
      const cls = blk.boxType === "warning" ? "danger"
        : blk.boxType === "highlights" ? "highlights"
        : blk.boxType === "script" ? "script"
        : blk.boxType === "exercise" ? "exercise"
        : blk.boxType === "quiz" ? "safe"
        : blk.boxType === "rules" ? "caution"
        : "safe";
      const body = blk.boxType === "script"
        ? `<pre>${WU.esc(blk.lines.join("\n"))}</pre>`
        : blk.lines.slice(blk.title ? 1 : 0).map((ln) => `<div style="margin:3px 0;">${WU.esc(ln)}</div>`).join("");
      const exLink = blk.boxType === "exercise"
        ? `<div class="mt-2 no-print"><a href="#/practice?ch=${blk.chapter}&tab=exercises" class="btn btn-xs btn-primary">Vaziyatli topşiriq sifatida ociş →</a></div>`
        : (blk.boxType === "quiz"
          ? `<div class="mt-2 no-print"><a href="#/practice?ch=${blk.chapter}&tab=quiz" class="btn btn-xs btn-safe">Interaktiv quizda yeciş →</a></div>`
          : "");
      return `
        <div class="callout ${cls}">
          ${blk.title ? `<div class="callout-title">${WU.esc(blk.title)}</div>` : ""}
          ${body}
          ${exLink}
        </div>
      `;
    }
    if (blk.kind === "toc_table") {
      const trs = blk.rows.map((r, i) => `
        <tr class="row-safe">
          <td><a href="#/book/${WU.esc(r.cells[2])}" class="fw-bold">${WU.esc(r.cells[0])}</a></td>
          <td>${WU.esc(r.cells[1])}</td>
          <td class="col-num"><a href="#/book/${WU.esc(r.cells[2])}" class="badge badge-info">${WU.esc(r.cells[2])}</a></td>
        </tr>`).join("");
      return `<div class="book-table-wrap"><table class="book-table"><thead><tr>${blk.headers.map((h) => `<th>${WU.esc(h)}</th>`).join("")}</tr></thead><tbody>${trs}</tbody></table></div>`;
    }
    if (blk.kind === "legend_table") {
      const trs = blk.rows.map((r) => `
        <tr class="row-${r.safety}">
          <td class="fw-bold">${WU.esc(r.cells[0])}</td>
          <td class="fw-bold">${WU.esc(r.cells[1])}</td>
          <td>${WU.esc(r.cells[2])}</td>
        </tr>`).join("");
      return `<div class="book-table-wrap"><table class="book-table"><thead><tr>${blk.headers.map((h) => `<th>${WU.esc(h)}</th>`).join("")}</tr></thead><tbody>${trs}</tbody></table></div>`;
    }
    if (blk.kind === "checklist_table") {
      const trs = blk.rows.map((r) => {
        const checked = !!WU.state.checklist[r.itemId];
        return `
          <tr class="row-safe">
            <td class="col-num"><input type="checkbox" data-chk="${r.itemId}" ${checked ? "checked" : ""} aria-label="${WU.esc(r.cells[1])}" style="width:20px;height:20px;cursor:pointer;" /></td>
            <td><strong>${WU.esc(r.cells[1])}</strong>${renderItemActions(r.itemId)}</td>
            <td>${WU.esc(r.cells[2])}</td>
          </tr>`;
      }).join("");
      return `<div class="book-table-wrap"><table class="book-table"><thead><tr>${blk.headers.map((h) => `<th>${WU.esc(h)}</th>`).join("")}</tr></thead><tbody>${trs}</tbody></table></div>`;
    }
    if (blk.kind === "data_table") {
      const trs = blk.rows.map((r) => {
        const it = WU.getItemById(r.itemId);
        const badges = it ? [
          it.safety.level !== "safe" ? WU.safetyBadge(it.safety) : "",
          it.safety.requiresAdmin ? '<span class="badge badge-info">Admin</span>' : "",
          it.versionInfo.windows !== "both" || it.versionInfo.diffNote ? `<span class="badge badge-neutral">${WU.esc(it.versionInfo.badge)}</span>` : "",
        ].filter(Boolean).join(" ") : "";

        const cellsHtml = r.cells.map((c, ci) => {
          const lbl = WU.esc(blk.headers[ci] || "");
          if (ci === 0) return `<td class="col-num" data-label="${lbl}">${WU.esc(c)}</td>`;
          if (ci === 1) {
            return `<td class="col-cmd" data-label="${lbl}">
              <div class="book-cmd">${WU.esc(c)}</div>
              ${badges ? `<div class="flex flex-wrap gap-2 mt-2">${badges}</div>` : ""}
              ${renderItemActions(r.itemId)}
            </td>`;
          }
          if (blk.tableType === "compare" && ci === 2) {
            return `<td class="col-cmp" data-label="${lbl}"><div class="book-cmd">${WU.esc(c)}</div></td>`;
          }
          return `<td class="col-text" data-label="${lbl}">${WU.esc(c).replace(/\n/g, "<br>")}</td>`;
        }).join("");
        return `<tr class="row-${r.safety || "safe"}" id="row-${r.itemId}">${cellsHtml}</tr>`;
      }).join("");

      return `
        ${blk.continued ? `<div class="text-xs text-soft fw-bold mt-2">${WU.esc(blk.subsection)} (davomi)</div>` : ""}
        <div class="book-table-wrap">
          <table class="book-table book-data-table">
            <thead><tr>${blk.headers.map((h) => `<th>${WU.esc(h)}</th>`).join("")}</tr></thead>
            <tbody>${trs}</tbody>
          </table>
        </div>
      `;
    }
    if (blk.kind === "top20_item") {
      return `
        <div class="card mb-2" style="padding:12px 14px;" id="row-${blk.itemId}">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="order-num">${blk.num}</span>
            <span class="book-cmd">${WU.esc(blk.command)}</span>
            ${WU.safetyBadge(blk.safetyLevel)}
          </div>
          <div class="text-sm text-muted mt-2">${WU.esc(blk.explanation)}</div>
          ${renderItemActions(blk.itemId)}
        </div>
      `;
    }
    if (blk.kind === "personal_notes") {
      return `
        <div class="card mt-3">
          <div class="fw-bold mb-2">✏️ ${WU.esc(blk.title)}</div>
          <div class="text-xs text-soft mb-2">Bu yerda yozgan eslatmalaringiz brauzeringizda avtomatik saqlanadi (internet şart emas).</div>
          <textarea class="notes-textarea" data-role="personal-notes" placeholder="Öz qayd va muhim buyruqlaringizni yozing…">${WU.esc(WU.state.notes || "")}</textarea>
        </div>
      `;
    }
    return "";
  }

  WU.VIEWS.reader = function (root, param) {
    const book = WU.DATA.BOOK;
    const total = book.pages.length;
    const queryStr = (location.hash.split("?")[1] || "");
    const params = new URLSearchParams(queryStr);
    const viewMode = params.get("mode") === "chapter" ? "chapter" : "page";

    const pageNum = Math.max(1, Math.min(total, parseInt(param, 10) || WU.state.lastPage || 2));
    WU.state.lastPage = pageNum;
    WU.saveState();

    const curPage = book.pages[pageNum - 1];
    const curCh = book.chapters.find((c) => c.number === curPage.chapter) || book.chapters[0];

    const tocHtml = book.chapters.map((ch) => {
      const subs = (ch.subsections || []).map((s) =>
        `<a class="toc-sub-link" href="#/book/${s.page}"><span>${WU.esc(s.title)}</span><span>${s.page}</span></a>`
      ).join("");
      return `
        <div style="margin-bottom:4px;">
          <a href="#/book/${ch.startPage}" class="toc-ch-btn ${ch.number === curPage.chapter ? "active" : ""}">
            <span>${WU.esc(ch.title)}</span>
            <span class="text-xs">${ch.startPage}</span>
          </a>
          ${ch.number === curPage.chapter ? subs : ""}
        </div>
      `;
    }).join("");

    const pagesToRender = viewMode === "chapter"
      ? book.pages.filter((p) => p.page >= curCh.startPage && p.page <= curCh.endPage)
      : [curPage];

    const sheetsHtml = pagesToRender.map((pg) => `
      <article class="book-sheet">
        <div class="book-sheet-head">
          <img src="assets/img/logo-mehnatkash-horizontal.png" alt="MEHNATKAŞ" />
          <div class="flex items-center gap-2">
            <span class="badge badge-neutral">${WU.esc(pg.title || "Windows Ustasi")}</span>
            <span class="badge badge-info">${pg.page} / ${total}</span>
          </div>
        </div>
        ${pg.blocks.map(renderBlock).join("")}
        <div class="book-sheet-foot">
          <span>© MEHNATKAŞ Öquv Markazi</span>
          <span>${pg.page} / ${total}</span>
        </div>
      </article>
    `).join("");

    const bookmarked = WU.state.bookmarks.includes(pageNum);

    root.innerHTML = `
      <div class="page-shell">
        <div class="reader-layout">
          <aside class="card reader-toc no-print" data-role="reader-toc">
            <div class="toc-desktop-head fw-black mb-2" style="font-size:0.95rem;">Mundarija (36 bet)</div>
            <button type="button" class="toc-mobile-toggle" data-role="toc-toggle" aria-expanded="false">
              <span>📑 Mundarija (36 bet) • ${pageNum}-bet</span>
              <span class="toc-chevron" aria-hidden="true">▾</span>
            </button>
            <div class="toc-body">
              ${tocHtml}
              <hr style="border:0;border-top:1px solid var(--border);margin:12px 0;" />
              <a href="#/pdf" class="btn btn-sm" style="width:100%;">${WU.icon("file")} Asl PDF ni ociş</a>
            </div>
          </aside>

          <div>
            <div class="reader-toolbar no-print">
              <div class="flex items-center gap-2 flex-wrap">
                <a href="#/book/${Math.max(1, pageNum - 1)}" class="btn btn-sm ${pageNum <= 1 ? "hidden" : ""}">${WU.icon("back")} Oldingi</a>
                <form class="page-jump" data-role="jump-form">
                  <span>Bet:</span>
                  <input type="number" min="1" max="${total}" value="${pageNum}" data-role="jump-inp" aria-label="Sahifa raqami" />
                  <span>/ ${total}</span>
                  <button type="submit" class="btn btn-xs">Ötiş</button>
                </form>
                <a href="#/book/${Math.min(total, pageNum + 1)}" class="btn btn-sm btn-primary ${pageNum >= total ? "hidden" : ""}">Keyingi ${WU.icon("next")}</a>
              </div>
              <div class="flex items-center gap-2 flex-wrap">
                <a href="#/book/${pageNum}?mode=${viewMode === "chapter" ? "page" : "chapter"}" class="btn btn-xs ${viewMode === "chapter" ? "btn-accent" : ""}">
                  ${viewMode === "chapter" ? "📄 Bitta sahifa" : "📜 Bob böyica öqiş"}
                </a>
                <button type="button" class="btn btn-xs ${bookmarked ? "btn-caution" : ""}" data-role="bookmark">
                  ${bookmarked ? "★ Saqlangan" : "☆ Xatcöp"}
                </button>
              </div>
            </div>

            ${sheetsHtml}

            <div class="flex justify-between items-center mt-3 no-print">
              <a href="#/book/${Math.max(1, pageNum - 1)}" class="btn ${pageNum <= 1 ? "hidden" : ""}">${WU.icon("back")} Oldingi sahifa</a>
              <span class="text-sm fw-bold text-soft">${pageNum} / ${total}-bet</span>
              <a href="#/book/${Math.min(total, pageNum + 1)}" class="btn btn-primary ${pageNum >= total ? "hidden" : ""}">Keyingi sahifa ${WU.icon("next")}</a>
            </div>
          </div>
        </div>
      </div>
    `;

    // Events
    const tocAside = root.querySelector('[data-role="reader-toc"]');
    const tocToggle = root.querySelector('[data-role="toc-toggle"]');
    if (tocAside && tocToggle) {
      tocToggle.addEventListener("click", () => {
        const isOpen = tocAside.classList.toggle("toc-open");
        tocToggle.setAttribute("aria-expanded", String(isOpen));
      });
    }

    root.querySelectorAll("[data-toggle-hint]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const box = document.getElementById("hint-" + btn.dataset.toggleHint);
        if (box) box.classList.toggle("hidden");
      });
    });

    root.querySelectorAll("[data-chk]").forEach((chk) => {
      chk.addEventListener("change", () => {
        WU.state.checklist[chk.dataset.chk] = chk.checked;
        WU.saveState();
      });
    });

    const notesEl = root.querySelector('[data-role="personal-notes"]');
    if (notesEl) {
      notesEl.addEventListener("input", () => {
        WU.state.notes = notesEl.value;
        WU.saveState();
      });
    }

    const jf = root.querySelector('[data-role="jump-form"]');
    if (jf) {
      jf.addEventListener("submit", (e) => {
        e.preventDefault();
        const v = Math.max(1, Math.min(total, parseInt(root.querySelector('[data-role="jump-inp"]').value, 10) || 1));
        location.hash = `#/book/${v}`;
      });
    }

    const bmBtn = root.querySelector('[data-role="bookmark"]');
    if (bmBtn) {
      bmBtn.addEventListener("click", () => {
        const idx = WU.state.bookmarks.indexOf(pageNum);
        if (idx >= 0) { WU.state.bookmarks.splice(idx, 1); WU.toast("Xatcöpdan olib taşlandi"); }
        else { WU.state.bookmarks.push(pageNum); WU.toast(`${pageNum}-bet xatcöpga saqlandi!`); }
        WU.saveState();
        WU.VIEWS.reader(root, pageNum);
      });
    }
  };
})();
