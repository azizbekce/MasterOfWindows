/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Original PDF Viewer & Download (Responsive Phone/PC/TV)
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  WU.VIEWS.pdf = function (root) {
    root.innerHTML = `
      <div class="page-shell">
        <div class="flex justify-between items-center flex-wrap gap-3 mb-3">
          <div>
            <h1 style="margin:0;font-size:1.55rem;">Asl kitob PDF fayllari</h1>
            <div class="text-sm text-muted">“Windows Ustasi” (CE naşri) — 36 sahifa (MEHNATKAŞ Öquv Markazi)</div>
          </div>
          <div class="flex flex-wrap gap-2">
            <a href="assets/pdf/Windows_Ustasi.pdf" download="Windows-Ustasi-CE.pdf" class="btn btn-primary">⬇ Raqamli PDF yuklab oliş (1 MB)</a>
            <a href="assets/pdf/Windows_Ustasi_Chop_Etish.pdf" download="Windows_Ustasi_Chop_Etish.pdf" class="btn">🖨 Cop etiş PDF (3.3 MB)</a>
            <a href="assets/pdf/Windows_Ustasi.pdf" target="_blank" rel="noopener" class="btn">↗ Yangi oynada ociş</a>
          </div>
        </div>
        <div class="card" style="padding:10px;">
          <object data="assets/pdf/Windows_Ustasi.pdf" type="application/pdf" style="width:100%;height:clamp(380px, 75vh, 860px);border-radius:8px;background:#eef2f7;display:block;">
            <div style="padding:28px 16px;text-align:center;">
              <p class="fw-bold">Mobil brauzeringizda PDF icki oyna örniga alohida sahifada ociladi:</p>
              <div class="flex flex-wrap gap-2" style="justify-content:center;">
                <a href="assets/pdf/Windows_Ustasi.pdf" target="_blank" rel="noopener" class="btn btn-primary">📖 PDF kitobni ociş</a>
                <a href="assets/pdf/Windows_Ustasi.pdf" download="Windows-Ustasi-CE.pdf" class="btn">⬇ Yuklab oliş</a>
              </div>
            </div>
          </object>
        </div>
      </div>
    `;
  };
})();
