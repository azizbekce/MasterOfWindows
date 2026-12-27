/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Photorealistic Studio & Windows 11 Fluent Stage Engine v7
   - Powered by Nano Banana 3 studio backdrop, 4K Windows Spotlight wallpaper,
     orthographic wireless mouse, CNC aluminum touchpad deck & 4K video frame.
   - 100% Emoji-Free Windows 11 Fluent multi-color SVG icons (win11-icons.js).
   - Taskbar-anchored Windows 11 Mica flyouts (Start, bottom-left Win+R Run,
     Quick Settings, Calendar, Widgets, Win+X), edge-to-edge Cutout Spotlight
     Snipping Tool, live ticking Task Manager / Resource Monitor telemetry,
     and 60fps persistent DOM morphing.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  const CURSORS = {
    arrow: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4.5 2.2l14.8 11.2-6.6 1.2-3.3 6.2L4.5 2.2z" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    ibeam: '<svg viewBox="0 0 24 24" width="20" height="22"><path d="M8 4h8M12 4v16M8 20h8" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/><path d="M8 4h8M12 4v16M8 20h8" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/></svg>',
    cross: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 2v20M2 12h20" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/><path d="M12 2v20M2 12h20" stroke="#38BDF8" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12" r="2.8" fill="none" stroke="#FFFFFF" stroke-width="1.3"/></svg>',
    hand: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M10 3a1.5 1.5 0 0 1 1.5 1.5V11h1V5.5a1.5 1.5 0 0 1 3 0V11h1V7a1.5 1.5 0 0 1 3 0v8.5a5.5 5.5 0 0 1-5.5 5.5h-2.2a5.5 5.5 0 0 1-4.6-2.5L4.4 14a1.5 1.5 0 0 1 2.5-1.7L8.5 14V4.5A1.5 1.5 0 0 1 10 3z" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/></svg>',
  };

  function ico(name, size) {
    return WU.ENGINE.w11Icons ? WU.ENGINE.w11Icons.get(name, size || 18) : "";
  }

  function nowClock() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const mo = String(d.getMonth() + 1).padStart(2, "0");
    return { time: `${hh}:${mm}`, date: `${dd}.${mo}.${d.getFullYear()}` };
  }

  function windowChrome(title, bodyHtml, extraCls, winKind) {
    const appSvg = WU.ENGINE.w11Icons
      ? WU.ENGINE.w11Icons.forWindow(title, extraCls, 16)
      : "";
    return `
      <div class="win-window ${extraCls || ""}" data-role="win-main" data-win-kind="${WU.esc(winKind || title.split(" ")[0])}">
        <div class="win-titlebar" data-role="win-titlebar">
          <span class="win-title-text">${appSvg}<span data-role="win-title-str">${WU.esc(title)}</span></span>
          <span class="win-winbtns"><span data-wact="min" title="Kicraytiriş">─</span><span data-wact="max" title="Katta qiliş">□</span><span class="win-close-x" data-wact="close" title="Yopiş">✕</span></span>
        </div>
        <div class="win-body" data-role="win-body">${bodyHtml}</div>
      </div>`;
  }

  function sparkSvg(color, fillRgba, points, roleAttr) {
    const ra = roleAttr ? ` data-spark="${roleAttr}"` : "";
    return `
      <svg class="tm-spark"${ra} viewBox="0 0 120 34" width="100%" height="32" preserveAspectRatio="none" style="display:block;margin-top:3px;">
        <line x1="0" y1="11" x2="120" y2="11" stroke="rgba(148,163,184,0.2)" stroke-width="0.7"/>
        <line x1="0" y1="22" x2="120" y2="22" stroke="rgba(148,163,184,0.2)" stroke-width="0.7"/>
        <polygon data-role="sp-poly" points="0,34 ${points} 120,34" fill="${fillRgba}"/>
        <path data-role="sp-path" class="spark-line" d="M ${points.split(" ").join(" L ")}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
  }

  // Syntax highlighter for beginner command clarity (preserves exact textContent!)
  function highlightCmdHtml(raw) {
    if (!raw) return "";
    return String(raw).split(/(\s+)/).map((tok, idx) => {
      if (!tok || /^\s+$/.test(tok)) return tok;
      if (idx === 0) return `<span class="syn-verb">${WU.esc(tok)}</span>`;
      if (/^(?:&&|\|\||[|>]+)$/.test(tok)) return `<span class="syn-op">${WU.esc(tok)}</span>`;
      if (/^(?:\/[A-Za-z0-9:?=-]+|--?[A-Za-z0-9_-]+)$/.test(tok)) return `<span class="syn-flag">${WU.esc(tok)}</span>`;
      if (/^["'].*|^%[A-Za-z0-9_]+%|^[A-Za-z]:\\/.test(tok)) return `<span class="syn-str">${WU.esc(tok)}</span>`;
      return WU.esc(tok);
    }).join("");
  }

  function renderStartFlyoutHtml() {
    const apps = [
      ["edge", "Edge"], ["word", "Word"], ["excel", "Excel"], ["powerpoint", "PowerPoint"], ["explorer", "Explorer"], ["settings", "Settings"],
      ["terminal", "Terminal"], ["notepad", "Notepad"], ["paint", "Paint"], ["calc", "Calculator"], ["snip", "Snipping"], ["shield", "Security"],
    ];
    return `
      <div style="padding:5px 10px;border-radius:999px;background:#fff;border:1px solid #CBD5E1;display:flex;align-items:center;gap:7px;font-size:0.72rem;color:#64748B;">
        ${ico("search", 13)} <span>Dasturlar, sozlamalar va hujjatlarni qidiriş…</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:0.68rem;font-weight:800;color:#334155;">
        <span>Qadalgan ilovalar (Pinned)</span><span class="win-mock-btn" style="font-size:0.63rem;padding:1px 7px;">Barcasi ▸</span>
      </div>
      <div class="w11-start-grid">
        ${apps.map(([k, lbl]) => `<div class="w11-start-app">${ico(k, 22)}<span>${lbl}</span></div>`).join("")}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid rgba(148,163,184,0.3);margin-top:8px;padding-top:7px;font-size:0.71rem;font-weight:700;">
        <span style="display:inline-flex;align-items:center;gap:6px;"><img src="assets/img/logo-mehnatkash-bird.png" alt="" style="height:16px;"/> MEHNATKAŞ — Öquvci</span>
        <span style="display:inline-flex;align-items:center;gap:4px;color:#334155;">${ico("power", 14)} Quvvat</span>
      </div>`;
  }

  function renderSettingsPage(cmd, purp) {
    const cl = cmd.toLowerCase();
    const pages = {
      windowsupdate: { nav: "Windows Update", body: `<div style="display:flex;align-items:center;gap:10px;padding:10px;background:#EAF6EE;border:1px solid #86CFA0;border-radius:8px;">${ico("shield", 24)}<div><strong>Sizda oxirgi yangilanişlar örnatilgan</strong><div style="font-size:0.72rem;color:#475467;">Oxirgi tekşiruv: Bugun, 08:05 • KB5046633</div></div><span class="win-mock-btn" style="margin-left:auto;background:#0067C0;color:#fff;border-color:#005A9E;">Check for updates</span></div>` },
      windowsdefender: { nav: "Privacy & security → Windows Security", body: `<div class="win-panel-grid"><div class="win-qs-tile on">Virus &amp; threat</div><div class="win-qs-tile on">Firewall</div><div class="win-qs-tile">Account</div><div class="win-qs-tile">App &amp; browser</div><div class="win-qs-tile">Device</div><div class="win-qs-tile">Health</div></div>` },
      troubleshoot: { nav: "System → Troubleshoot → Other troubleshooters", body: `<div class="win-list-row"><span>Internet Connections</span><span class="win-mock-btn">Run</span></div><div class="win-list-row"><span>Playing Audio</span><span class="win-mock-btn">Run</span></div><div class="win-list-row"><span>Printer</span><span class="win-mock-btn">Run</span></div><div class="win-list-row"><span>Windows Update</span><span class="win-mock-btn">Run</span></div>` },
      "network-wifi": { nav: "Network & internet → Wi-Fi", body: `<div class="win-list-row"><strong>Wi-Fi</strong> <span class="win-toggle on"></span></div><div class="win-list-row" style="background:#EFF6FF;border-color:#93C5FD;"><span style="display:inline-flex;align-items:center;gap:6px;">${ico("wifi", 15)} <strong>MEHNATKAŞ_Lab</strong></span> <span style="color:#146C2E;font-weight:700;">Connected, secured (86%)</span></div><div class="win-list-row"><span>Sinf_204_WiFi (62%)</span><span>Secured</span></div>` },
      "network-mobilehotspot": { nav: "Network & internet → Mobile hotspot", body: `<div class="win-list-row"><strong>Share my internet connection</strong> <span class="win-toggle on"></span></div><div style="font-size:0.74rem;color:#475467;margin-top:6px;padding:7px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;">SSID: <strong>MEHNATKAŞ-PC</strong> &nbsp;•&nbsp; Band: 5 GHz<br>Parol: •••••••• (yaşirilgan)</div>` },
      bluetooth: { nav: "Bluetooth & devices", body: `<div class="win-list-row"><strong>Bluetooth</strong> <span class="win-toggle on"></span></div><div class="win-panel-grid"><div class="win-qs-tile on">AirPods (92%)</div><div class="win-qs-tile on">MX Master 3S</div><div class="win-qs-tile">Keychron K2</div></div>` },
      display: { nav: "System → Display", body: `<div style="font-size:0.75rem;">Brightness (78%): <div class="win-slider"><span style="width:78%"></span></div></div><div class="win-list-row" style="margin-top:7px;">Night light <span class="win-toggle"></span></div><div class="win-list-row">Scale: <strong>125% (Recommended)</strong> • 1920 × 1080 (60 Hz)</div>` },
      personalization: { nav: "Personalization → Themes", body: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;"><div style="height:54px;border-radius:7px;background:url('assets/img/sim/win11-spotlight.jpg') center/cover;outline:2.5px solid #0067C0;padding:5px;color:#fff;font-size:0.68rem;font-weight:800;text-shadow:0 1px 3px #000;">Spotlight 4K ✓</div><div style="height:54px;border-radius:7px;background:url('assets/img/sim/win11-bloom.jpg') center/cover;padding:5px;color:#fff;font-size:0.68rem;font-weight:800;">Windows Bloom</div></div>` },
      privacy: { nav: "Privacy & security → App permissions", body: `<div class="win-list-row">Camera access <span class="win-toggle on"></span></div><div class="win-list-row">Microphone access <span class="win-toggle on"></span></div><div class="win-list-row">Location services <span class="win-toggle"></span></div>` },
      appsfeatures: { nav: "Apps → Installed apps (48 apps found)", body: `<div class="win-list-row"><span style="display:inline-flex;align-items:center;gap:6px;">${ico("chrome", 16)} Google Chrome</span><span style="opacity:.65">131.0 • 312 MB ⋯</span></div><div class="win-list-row"><span style="display:inline-flex;align-items:center;gap:6px;">${ico("word", 16)} Microsoft Office</span><span style="opacity:.65">2.1 GB ⋯</span></div><div class="win-list-row"><span style="display:inline-flex;align-items:center;gap:6px;">${ico("folder", 16)} 7-Zip 24.08</span><span style="opacity:.65">6.2 MB ⋯</span></div>` },
      startupapps: { nav: "Apps → Startup", body: `<div class="win-list-row"><span>Microsoft OneDrive (High impact)</span><span class="win-toggle"></span></div><div class="win-list-row"><span>Telegram Desktop (Low impact)</span><span class="win-toggle on"></span></div><div class="win-list-row"><span>Windows Security notification</span><span class="win-toggle on"></span></div>` },
      storagesense: { nav: "System → Storage", body: `<div style="font-size:0.75rem;margin-bottom:5px;display:flex;align-items:center;gap:6px;">${ico("drive", 18)} <strong>Windows (C:)</strong> — 161.1 GB işlatilgan / 237.9 GB (76.8 GB böş)</div><div class="win-bar"><span style="width:68%;background:linear-gradient(90deg,#0067C0,#38BDF8);"></span></div><div class="win-list-row" style="margin-top:8px;">Storage Sense (Avto-tozalaş) <span class="win-toggle on"></span></div>` },
      about: { nav: "System → About", body: `<div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;padding:7px;background:#F8FAFC;border-radius:8px;border:1px solid #E2E8F0;"><img src="assets/img/logo-mehnatkash-horizontal.png" alt="MEHNATKAŞ" style="height:26px;"/><div style="font-size:0.74rem;"><strong>MEHNATKAŞ-PC</strong> <span class="win-mock-btn" style="margin-left:6px;">Rename</span><br>12th Gen Intel Core i5-12400 • 16.0 GB RAM</div></div><div style="font-size:0.73rem;color:#475467;">Edition: <strong>Windows 11 Pro 23H2</strong> (OS Build 22631.4317)</div>` },
      powersleep: { nav: "System → Power & battery", body: `<div style="font-size:0.75rem;display:flex;align-items:center;gap:6px;">${ico("battery", 19)} <strong>Battery: 86%</strong> (Quvvatlanmoqda — 28 daqiqa)</div><div class="win-bar" style="margin:6px 0;"><span style="width:86%;background:#16A34A;"></span></div><div class="win-list-row">Power mode: <strong>Balanced</strong> • Screen sleep: 10 min</div>` },
      yourinfo: { nav: "Accounts → Your info", body: `<div class="win-list-row"><strong>Öquvci — MEHNATKAŞ</strong> (Administrator)</div><div class="win-list-row">Windows Hello PIN &amp; Sign-in options</div>` },
      accounts: { nav: "Accounts", body: `<div class="win-list-row"><strong>Öquvci</strong> (Local Account • Administrator)</div><div class="win-list-row">Other users &amp; Family</div>` },
      signinoptions: { nav: "Accounts → Sign-in options", body: `<div class="win-list-row">PIN (Windows Hello) — <strong>Sozlangan ✓</strong></div><div class="win-list-row">Password — Özgartiriş</div>` },
      dateandtime: { nav: "Time & language → Date & time", body: `<div class="win-list-row">Set time automatically <span class="win-toggle on"></span></div><div class="win-list-row">Time zone: <strong>(UTC+05:00) Tashkent</strong></div>` },
      regionlanguage: { nav: "Time & language → Language & region", body: `<div class="win-list-row"><strong>Özbek (Lotin)</strong> — Default display language</div><div class="win-list-row">English (United States) • Русский</div>` },
      "easeofaccess-display": { nav: "Accessibility → Text & Display", body: `<div class="win-list-row">Text size: 100% ───●──── 225%</div><div class="win-list-row">Magnifier <span class="win-toggle"></span> &nbsp; Narrator <span class="win-toggle"></span></div>` },
    };
    let picked = null;
    for (const k of Object.keys(pages)) {
      if (cl.includes(k)) { picked = pages[k]; break; }
    }
    if (!picked) {
      picked = cl.includes("pause")
        ? pages.about
        : { nav: "Windows 11 Settings", body: `<div class="win-panel-grid"><div class="win-qs-tile on">System</div><div class="win-qs-tile">Network</div><div class="win-qs-tile">Personalize</div><div class="win-qs-tile">Apps</div><div class="win-qs-tile">Accounts</div><div class="win-qs-tile">Update</div></div><div style="font-size:0.75rem;margin-top:7px;color:#334155;">${WU.esc(purp)}</div>` };
    }
    return windowChrome(
      "Settings — Windows 11",
      `<div style="display:grid;grid-template-columns:116px 1fr;gap:10px;">
        <div style="background:#F1F5F9;border-radius:7px;padding:7px 8px;font-size:0.69rem;line-height:1.95;border:1px solid #E2E8F0;font-weight:600;color:#334155;">
          <div style="font-weight:800;color:#0F4C9C;border-bottom:1px solid #E2E8F0;padding-bottom:3px;margin-bottom:3px;">MEHNATKAŞ-PC</div>
          <div>• System</div><div>• Bluetooth</div><div>• Network</div><div>• Personalize</div><div>• Apps</div><div>• Windows Update</div>
        </div>
        <div>
          <div style="font-size:0.76rem;font-weight:800;color:#0F4C9C;margin-bottom:6px;">${WU.esc(picked.nav)}</div>
          ${picked.body}
        </div>
      </div>`,
      "",
      "settings"
    );
  }

  function renderMscOrCpl(cmd, purp) {
    const cl = cmd.toLowerCase();
    if (cl.includes("resmon")) {
      return windowChrome("Resource Monitor (resmon)", `<div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;font-size:0.71rem;">
        <div style="background:#0F172A;color:#86EFAC;padding:6px 8px;border-radius:6px;"><strong>CPU: <span data-telemetry="cpu">16%</span></strong> (3.92 GHz)${sparkSvg("#22C55E", "rgba(34,197,94,.22)", "0,24 20,18 40,22 60,11 80,16 100,12 120,15", "cpu")}</div>
        <div style="background:#0F172A;color:#93C5FD;padding:6px 8px;border-radius:6px;"><strong>Disk: <span data-telemetry="disk">1.4 MB/s</span></strong>${sparkSvg("#38BDF8", "rgba(56,189,248,.22)", "0,29 20,27 40,14 60,26 80,22 100,28 120,25", "disk")}</div>
        <div style="background:#0F172A;color:#FDE047;padding:6px 8px;border-radius:6px;"><strong>Network: 18 Mbps</strong>${sparkSvg("#FACC15", "rgba(250,204,21,.22)", "0,26 20,19 40,15 60,21 80,9 100,17 120,13")}</div>
        <div style="background:#0F172A;color:#C4B5FD;padding:6px 8px;border-radius:6px;"><strong>Memory: 49%</strong> (7.8 GB)${sparkSvg("#A78BFA", "rgba(167,139,250,.22)", "0,17 20,17 40,16 60,16 80,15 100,16 120,16")}</div>
      </div>`, "", "resmon");
    }
    if (cl.includes("perfmon")) {
      return windowChrome("Reliability Monitor (perfmon /rel)", `<div style="font-size:0.74rem;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;"><strong>Barqarorlik indeksi (1–10):</strong><span style="color:#146C2E;font-weight:900;">9.5 / 10</span></div>
        ${sparkSvg("#2563EB", "rgba(37,99,235,.16)", "0,14 25,12 50,19 75,9 100,7 120,6")}
        <div style="display:flex;justify-content:space-between;font-size:0.68rem;margin-top:5px;color:#475467;"><span>19.12: Windows Update</span><span>21.12: App hang</span><span>23.12: Barqaror ✓</span></div>
      </div>`, "", "perfmon");
    }
    if (cl.includes("eventvwr")) {
      return windowChrome("Event Viewer (eventvwr.msc)", `<div style="display:grid;grid-template-columns:108px 1fr;gap:8px;font-size:0.72rem;">
        <div style="background:#F8FAFC;border:1px solid #CBD5E1;padding:6px;border-radius:5px;">▾ Windows Logs<br>&nbsp;• Application<br>&nbsp;• <strong>System</strong></div>
        <div><div class="win-list-row"><span>Information (Event 6005)</span><span>EventLog</span></div><div class="win-list-row"><span>Warning (Event 1014)</span><span>DNS Client</span></div></div>
      </div>`, "", "eventvwr");
    }
    if (cl.includes("compmgmt")) {
      return windowChrome("Computer Management (compmgmt.msc)", `<div style="display:grid;grid-template-columns:130px 1fr;gap:8px;font-size:0.72rem;">
        <div style="background:#F8FAFC;border:1px solid #CBD5E1;padding:6px;border-radius:5px;line-height:1.65;">• Task Scheduler<br>• Event Viewer<br>• Device Manager<br>• <strong>Disk Management</strong><br>• Services</div>
        <div style="padding:8px;background:#EFF6FF;border-radius:6px;"><strong>Yagona markaz:</strong> Qurilmalar, disklar, xizmatlar va jurnallar bitta oynada!</div>
      </div>`, "", "compmgmt");
    }
    if (cl.includes("taskschd")) {
      return windowChrome("Task Scheduler (taskschd.msc)", `<div style="font-size:0.73rem;"><div class="win-list-row"><strong>Kunlik_Zaxira</strong><span>02:00 • Ready</span></div><div class="win-list-row"><strong>Haftalik_Tozalaş</strong><span>Duşanba 09:00 • Ready</span></div></div>`, "", "taskschd");
    }
    if (cl.includes("gpedit") || cl.includes("secpol")) {
      return windowChrome(cl.includes("gpedit") ? "Local Group Policy Editor (gpedit.msc — Pro+)" : "Local Security Policy (secpol.msc — Pro+)", `<div style="display:grid;grid-template-columns:125px 1fr;gap:8px;font-size:0.72rem;">
        <div style="background:#F8FAFC;border:1px solid #CBD5E1;padding:6px;border-radius:5px;">▾ Computer Config<br>&nbsp;• Windows Settings<br>&nbsp;• Admin Templates</div>
        <div><div class="win-list-row">Password Policy — Enabled</div><div class="win-list-row">Windows Update Policy — Not Configured</div></div>
      </div>`, "", "gpedit");
    }
    if (cl.includes("lusrmgr") || cl.includes("netplwiz")) {
      return windowChrome(cl.includes("netplwiz") ? "User Accounts (netplwiz)" : "Local Users and Groups (lusrmgr.msc)", `<div style="font-size:0.74rem;"><div class="win-list-row">☑ Users must enter a user name and password</div><div class="win-list-row"><strong>Öquvci</strong> — Administrators</div><div class="win-list-row">Guest — Disabled</div></div>`, "", "users");
    }
    if (cl.includes("optionalfeatures")) {
      return windowChrome("Windows Features (optionalfeatures)", `<div style="font-size:0.74rem;"><div class="win-list-row">☑ .NET Framework 4.8 Advanced Services</div><div class="win-list-row">☑ Windows Subsystem for Linux (WSL)</div><div class="win-list-row">☐ Hyper-V / Windows Sandbox (Pro+)</div></div>`, "", "features");
    }
    if (cl.includes("sysdm")) {
      return windowChrome("System Properties (sysdm.cpl)", `<div style="font-size:0.73rem;"><strong>[Computer Name] [Hardware] [Advanced] [System Protection] [Remote]</strong>
        <div class="win-list-row" style="margin-top:6px;">Performance (Visual Effects) <span class="win-mock-btn">Settings…</span></div>
        <div class="win-list-row">Environment Variables (PATH) <span class="win-mock-btn">ociş</span></div></div>`, "", "sysdm");
    }
    if (cl.includes("timedate")) {
      const ck = nowClock();
      return windowChrome("Date and Time (timedate.cpl)", `<div style="display:flex;align-items:center;gap:14px;font-size:0.76rem;"><div style="width:56px;height:56px;border-radius:50%;border:3px solid #1D4ED8;display:flex;align-items:center;justify-content:center;font-weight:900;background:#EFF6FF;">${ck.time}</div><div><strong>Sana:</strong> ${ck.date}<br><strong>Mintaqa:</strong> (UTC+05:00) Tashkent</div></div>`, "", "timedate");
    }
    if (cl.includes("main.cpl")) {
      return windowChrome("Mouse Properties (main.cpl)", `<div style="font-size:0.74rem;"><strong>[Buttons] [Pointers] [Pointer Options] [Wheel]</strong>
        <div class="win-list-row" style="margin-top:6px;">☐ Switch primary and secondary buttons (Capaqaylar ucun)</div>
        <div style="margin-top:5px;">Tezlik: <div class="win-slider"><span style="width:68%"></span></div></div></div>`, "", "mousecpl");
    }
    if (cl.includes("inetcpl")) {
      return windowChrome("Internet Properties (inetcpl.cpl)", `<div style="font-size:0.74rem;"><strong>[General] [Security] [Privacy] [Connections]</strong><div class="win-list-row" style="margin-top:6px;">LAN settings (Proxy server) <span class="win-mock-btn">LAN settings</span></div></div>`, "", "inetcpl");
    }
    if (cl.includes("folders")) {
      return windowChrome("Folder Options (control folders)", `<div style="font-size:0.74rem;"><strong>[General] [View] [Search]</strong><div class="win-list-row" style="margin-top:6px;">◉ <strong>Show hidden files, folders, and drives</strong></div><div class="win-list-row">☑ Fayl kengaytmalarini (.exe, .txt) körsatiş</div></div>`, "", "folders");
    }
    if (cl.includes("keyboard")) {
      return windowChrome("Keyboard Properties (control keyboard)", `<div style="font-size:0.74rem;">Repeat rate (Takrorlaş tezligi):<div class="win-slider"><span style="width:85%"></span></div><div class="win-list-row" style="margin-top:7px;">Kursor miltillaşi: <span class="typing-caret"></span></div></div>`, "", "kbdcpl");
    }
    if (cl.includes("admintools")) {
      return windowChrome("Windows Tools / Administrative Tools", `<div class="win-panel-grid"><div class="win-qs-tile">PerfMon</div><div class="win-qs-tile">Disk Cleanup</div><div class="win-qs-tile">Event Viewer</div><div class="win-qs-tile">Services</div><div class="win-qs-tile">Task Sched</div><div class="win-qs-tile">Memory Diag</div></div>`, "", "admintools");
    }
    if (cl.includes("networkandsharingcenter")) {
      return windowChrome("Network and Sharing Center", `<div style="font-size:0.74rem;"><div class="win-list-row" style="background:#EFF6FF;">MEHNATKAŞ-PC ─── <strong>MEHNATKAŞ_Lab</strong> ─── Internet</div><div class="win-list-row">Change adapter settings • Change advanced sharing</div></div>`, "", "netcenter");
    }
    if (cl === "control") {
      return windowChrome("All Control Panel Items (control)", `<div class="win-panel-grid"><div class="win-qs-tile">System &amp; Security</div><div class="win-qs-tile">Network</div><div class="win-qs-tile">Hardware &amp; Sound</div><div class="win-qs-tile">Programs</div><div class="win-qs-tile">User Accounts</div><div class="win-qs-tile">Clock &amp; Region</div></div>`, "", "control");
    }
    return null;
  }

  function renderRunApplet(cmd, purp) {
    const cl = cmd.toLowerCase();
    const special = renderMscOrCpl(cmd, purp);
    if (special) return special;
    if (cl.includes("msinfo32")) {
      return windowChrome("System Information (msinfo32)", `<div style="font-family:var(--font-mono);font-size:0.75rem;line-height:1.65;"><strong>OS Name:</strong> Microsoft Windows 11 Pro<br><strong>System Manufacturer:</strong> MEHNATKAŞ COMPANY<br><strong>Processor:</strong> Intel Core i5-12400 (6 Cores, 12 Threads)<br><strong>Installed RAM:</strong> 16.0 GB &nbsp;|&nbsp; <strong>BIOS Mode:</strong> UEFI</div>`);
    }
    if (cl.includes("dxdiag")) {
      return windowChrome("DirectX Diagnostic Tool (dxdiag)", `<div style="font-size:0.76rem;line-height:1.6;"><strong>[System]</strong> &nbsp; [Display 1] &nbsp; [Sound] &nbsp; [Input]<br>GPU: Intel UHD Graphics 730 • VRAM: 8127 MB shared (DirectX 12)<br><span style="color:#146C2E;font-weight:700;">✓ No problems found.</span></div>`);
    }
    if (cl.includes("winver")) {
      return windowChrome("About Windows (winver)", `<div style="text-align:center;padding:4px;"><img src="assets/img/logo-mehnatkash-wordmark.png" alt="MEHNATKAŞ" style="height:20px;margin-bottom:4px;"/><div style="font-size:1.25rem;font-weight:900;color:#0F4C9C;">Windows 11 Pro</div><div style="font-size:0.75rem;">Version 23H2 (OS Build 22631.4317) • MEHNATKAŞ Lab</div></div>`);
    }
    if (cl.includes("cleanmgr")) {
      return windowChrome("Disk Cleanup for (C:) (cleanmgr)", `<div style="font-size:0.76rem;"><div class="win-list-row">☑ Temporary Internet &amp; Temp files <strong>1.42 GB</strong></div><div class="win-list-row">☑ Recycle Bin <strong>320 MB</strong></div><div class="win-list-row">☑ Windows Update Cleanup <strong>2.10 GB</strong></div><div style="margin-top:5px;color:#146C2E;font-weight:800;">Jami böşaydi: ~3.84 GB</div></div>`);
    }
    if (cl.includes("msconfig")) {
      return windowChrome("System Configuration (msconfig)", `<div style="font-size:0.75rem;"><strong>[General] [Boot] [Services] [Startup] [Tools]</strong><div class="win-list-row" style="margin-top:6px;">☑ Windows 11 (C:\\Windows) : Current OS; Default OS</div><div class="win-list-row">☐ Safe boot (Minimal / Network)</div></div>`);
    }
    if (cl.includes("mdsched")) {
      return windowChrome("Windows Memory Diagnostic (mdsched)", `<div style="background:#0037DA;color:#fff;padding:11px;border-radius:7px;font-size:0.75rem;"><strong>RAM xotira tekşirilmoqda… (Pass 1 of 2 — 68%)</strong><div class="win-bar" style="margin:7px 0;"><span style="width:68%;background:#FACC15;"></span></div>Status: No memory errors have been detected yet.</div>`);
    }
    if (cl.includes("rstrui")) {
      return windowChrome("System Restore (rstrui)", `<div style="font-size:0.75rem;"><strong>Tizimni oldingi soğlom nuqtasiga qaytariş:</strong><div class="win-list-row" style="margin-top:5px;">◉ 22.12.2026 19:00 — Windows Update</div><div class="win-list-row">○ 15.12.2026 10:30 — Sinovdan oldin (Manual)</div></div>`);
    }
    if (cl.includes("mstsc") || cl.includes("msra")) {
      return windowChrome(cl.includes("msra") ? "Windows Remote Assistance (msra)" : "Remote Desktop Connection (mstsc)", `<div style="font-size:0.76rem;">${cl.includes("msra") ? "Işoncli yordamci taklif kodi: <strong>K8M-492-XP</strong> (demo)" : 'Computer: <span style="padding:2px 8px;border:1px solid #CBD5E1;border-radius:4px;font-family:var(--font-mono);">192.168.1.50</span>'}<div style="margin-top:8px;text-align:right;"><span class="win-mock-btn" style="background:#0F4C9C;color:#fff;">Connect</span></div></div>`);
    }
    if (cl.includes("mrt")) {
      return windowChrome("Microsoft Windows Malicious Software Removal Tool", `<div style="font-size:0.76rem;"><strong>Scanning: C:\\Windows\\System32\\… (Files scanned: 18,420)</strong><div class="win-bar" style="margin:6px 0;"><span style="width:82%;background:#16A34A;"></span></div><span style="color:#146C2E;font-weight:700;">Infected files: 0</span></div>`);
    }
    if (cl.includes("magnify")) {
      return windowChrome("Magnifier — 200%", `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span class="win-mock-btn">−</span><strong style="font-size:1.1rem;color:#0F4C9C;">200% Zoom</strong><span class="win-mock-btn">+</span></div>`);
    }
    if (cl.includes("narrator")) {
      return windowChrome("Narrator — Ovozli öquvci", `<div style="display:flex;align-items:center;gap:10px;outline:2px solid #2563EB;padding:8px;border-radius:6px;"><span class="speech-wave"><span></span><span></span><span></span><span></span></span><span style="font-size:0.76rem;"><strong>Narrator yoqildi:</strong> Ekrandagi tugma va matnlarni ovoz ciqarib öqiydi.</span></div>`);
    }
    if (cl.includes("snippingtool")) {
      return windowChrome("Snipping Tool", `<div style="display:flex;gap:8px;align-items:center;font-size:0.76rem;"><span class="win-mock-btn" style="background:#0067C0;color:#fff;">+ New</span><span class="win-mock-btn">Rasm</span><span class="win-mock-btn">Video</span><span>Delay: No delay</span></div>`);
    }
    if (cl.includes("calc")) {
      return windowChrome("Calculator (calc)", `<div style="text-align:right;font-family:var(--font-mono);font-size:1.35rem;font-weight:900;background:#F1F5F9;padding:6px 10px;border-radius:6px;">2 026</div><div class="win-panel-grid"><div class="win-qs-tile">7</div><div class="win-qs-tile">8</div><div class="win-qs-tile">9</div><div class="win-qs-tile">4</div><div class="win-qs-tile">5</div><div class="win-qs-tile">6</div></div>`);
    }
    if (cl.includes("notepad")) {
      return windowChrome("Untitled — Notepad", `<div style="font-size:0.68rem;color:#64748B;border-bottom:1px solid #E2E8F0;padding-bottom:3px;margin-bottom:6px;">File &nbsp; Edit &nbsp; View</div><div style="font-family:var(--font-mono);font-size:0.82rem;min-height:70px;">Salom, Windows Ustasi!<span class="typing-caret"></span></div>`);
    }
    if (cl.includes("mspaint")) {
      return windowChrome("Untitled — Paint", `<div style="display:flex;gap:10px;align-items:center;"><div style="width:96px;height:66px;border-radius:8px;background:linear-gradient(135deg,#38BDF8,#34D399,#FACC15);box-shadow:inset 0 0 0 2px #fff;"></div><div style="font-size:0.76rem;">Bröş, şakllar va ranglar paneli tayyor.</div></div>`);
    }
    if (cl.includes("code")) {
      return windowChrome("Visual Studio Code", `<div style="display:grid;grid-template-columns:82px 1fr;gap:8px;background:#0F172A;color:#E2E8F0;padding:8px;border-radius:6px;font-family:var(--font-mono);font-size:0.72rem;"><div style="color:#94A3B8;">▾ LOYIHA<br>&nbsp;index.html<br>&nbsp;app.js</div><div><span style="color:#60A5FA;">const</span> ustasi = <span style="color:#86EFAC;">"MEHNATKAŞ"</span>;<br>console.log(ustasi);</div></div>`, "dark-win");
    }
    if (cl.includes("chrome")) {
      return windowChrome("Google Chrome", `<div style="padding:4px 10px;background:#F1F5F9;border-radius:999px;font-size:0.72rem;margin-bottom:8px;">https://google.com</div><div style="text-align:center;padding:8px;font-weight:800;font-size:1.05rem;color:#1D4ED8;">Google — Qidiruvga tayyor</div>`);
    }
    if (cl.includes("excel")) {
      return windowChrome("Book1 — Microsoft Excel", `<div style="background:#15803D;color:#fff;padding:4px 8px;border-radius:4px;font-size:0.7rem;margin-bottom:6px;font-weight:700;">Home &nbsp; Insert &nbsp; Formulas &nbsp; Data &nbsp;|&nbsp; fx =SUM(B2:B5)</div><table style="width:100%;border-collapse:collapse;font-size:0.72rem;font-family:var(--font-mono);"><tr><th style="border:1px solid #CBD5E1;background:#F1F5F9;"></th><th style="border:1px solid #CBD5E1;background:#F1F5F9;">A</th><th style="border:1px solid #CBD5E1;background:#F1F5F9;">B</th></tr><tr><td style="border:1px solid #CBD5E1;background:#F1F5F9;text-align:center;">1</td><td style="border:1px solid #CBD5E1;padding:3px;">Windows Ustasi</td><td style="border:1px solid #CBD5E1;padding:3px;outline:2px solid #15803D;">100%</td></tr></table>`);
    }
    if (cl.includes("winword")) {
      return windowChrome("Document1 — Microsoft Word", `<div style="background:#1D4ED8;color:#fff;padding:4px 8px;border-radius:4px;font-size:0.7rem;margin-bottom:6px;font-weight:700;">Home &nbsp; Insert &nbsp; Layout &nbsp;|&nbsp; <strong>B</strong> &nbsp; <em>I</em> &nbsp; <u>U</u></div><div style="border:1px solid #CBD5E1;padding:10px;background:#fff;font-size:0.8rem;">Windows Ustasi — yangi Word hujjati!<span class="typing-caret"></span></div>`);
    }
    if (cl.includes("powerpnt")) {
      return windowChrome("Presentation1 — PowerPoint", `<div style="background:#C2410C;color:#fff;padding:4px 8px;border-radius:4px;font-size:0.7rem;margin-bottom:6px;font-weight:700;">Home &nbsp; Insert &nbsp; Transitions &nbsp; Slide Show</div><div style="display:grid;grid-template-columns:54px 1fr;gap:8px;"><div style="height:56px;border:2px solid #C2410C;border-radius:4px;background:#FFF7ED;"></div><div style="background:linear-gradient(135deg,#082F66,#1A73E8);color:#fff;border-radius:6px;padding:14px;text-align:center;font-weight:800;">MEHNATKAŞ — Taqdimot</div></div>`);
    }
    if (cl === "cmd" || cl === "powershell" || cl === "wt") {
      const isPs = cl !== "cmd";
      return windowChrome(cl === "wt" ? "Windows Terminal" : (isPs ? "Windows PowerShell" : "Command Prompt"), `<pre class="win-term-pre">${isPs ? "PS C:\\Users\\Oquvchi> " : "C:\\Users\\Oquvchi> "}<span class="typing-caret"></span></pre>`, isPs ? "ps-win" : "dark-win");
    }
    if (cl === "explorer" || cl.includes("ed7ba470")) {
      return cl.includes("ed7ba470")
        ? windowChrome("God Mode — Barca Windows Sozlamalari (200+)", `<div class="win-list-row">Administrative Tools (24 sozlama)</div><div class="win-list-row">Network and Sharing Center (15 sozlama)</div><div class="win-list-row">Power Options &amp; System (32 sozlama)</div>`)
        : windowChrome("File Explorer — This PC", `<div class="win-panel-grid" style="grid-template-columns:1fr 1fr;"><div class="win-list-row"><span style="display:inline-flex;align-items:center;gap:6px;">${ico("drive", 18)} Local Disk (C:)</span><span>76.8 GB böş</span></div><div class="win-list-row"><span style="display:inline-flex;align-items:center;gap:6px;">${ico("drive", 18)} Data (D:)</span><span>312 GB böş</span></div></div>`);
    }
    if (cl.includes("charmap")) {
      return windowChrome("Character Map (charmap)", `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;text-align:center;font-size:1.15rem;font-weight:700;"><div class="win-qs-tile">©</div><div class="win-qs-tile">®</div><div class="win-qs-tile">€</div><div class="win-qs-tile">±</div><div class="win-qs-tile">°</div><div class="win-qs-tile">§</div></div>`);
    }
    if (cl.includes("osk")) {
      return windowChrome("On-Screen Keyboard (osk)", `<div style="font-family:var(--font-mono);font-size:0.74rem;text-align:center;background:#1E293B;color:#fff;padding:10px;border-radius:7px;">[Q] [W] [E] [R] [T] [Y] [U] [I] [O] [P]<br>[A] [S] [D] [F] [G] [H] [J] [K] [L]<br>[ &nbsp;&nbsp;&nbsp;&nbsp; SPACE &nbsp;&nbsp;&nbsp;&nbsp; ]</div>`);
    }
    if (cl.includes("shutdown /s /t 60")) {
      return windowChrome("Windows — You are about to be signed out", `<div style="padding:9px;background:#FFF5E8;border:1px solid #F2B56B;border-radius:7px;font-size:0.8rem;"><strong>Windows 1 daqiqadan keyin öcadi (demo).</strong><br>Bekor qiliş buyruği: <code>shutdown /a</code></div>`);
    }
    if (cl.includes("shutdown /a")) {
      return `<div class="win-toast-pop" style="position:relative;right:auto;bottom:auto;"><strong>Logoff is cancelled:</strong> Rejalaştirilgan öciriş bekor qilindi!</div>`;
    }
    if (cl.includes("shutdown") || cl.includes("logoff")) {
      return `<div style="background:rgba(15,23,42,.92);color:#fff;padding:24px 32px;border-radius:12px;text-align:center;z-index:8;"><div class="win-spinner"></div><div style="font-weight:800;margin-top:10px;">${cl.includes("/o") ? "WinRE tiklaş muhitiga qayta yuklanmoqda…" : (cl.includes("/r") ? "Restarting… (Qayta yoqilmoqda)" : (cl.includes("/h") ? "Hibernating… (Cuqur uyqu)" : (cl.includes("logoff") ? "Signing out…" : "Shutting down…")))}</div></div>`;
    }
    if (cl.includes("lockworkstation")) {
      const ck = nowClock();
      return `<div style="text-align:center;color:#fff;z-index:6;text-shadow:0 2px 12px rgba(0,0,0,.75);"><div style="font-size:2.8rem;font-weight:200;">${ck.time}</div><div style="font-weight:700;">Ekran qulflandi — PIN kiriting</div></div>`;
    }
    if (cl.includes("%temp%") || cl === "temp" || cl === "recent") {
      return windowChrome(`File Explorer — ${cmd}`, `<div style="font-size:0.74rem;display:grid;grid-template-columns:repeat(3,1fr);gap:7px;"><div class="win-qs-tile">~DF8A1.tmp</div><div class="win-qs-tile">setup.log</div><div class="win-qs-tile">Cache_01</div></div><div style="margin-top:7px;color:#146C2E;font-size:0.75rem;font-weight:700;">Ctrl+A → Delete (Band fayllarni Skip qiling).</div>`);
    }
    return windowChrome(`Windows 11 — ${cmd}`, `<div style="padding:10px;border-radius:7px;background:#EAF6EE;border:1px solid #86CFA0;color:#146C2E;font-size:0.8rem;"><strong>✓ ${WU.esc(cmd)}</strong><br>${WU.esc(purp)}</div>`);
  }

  // Authentic Windows 10/11 bottom-left Run (Win+R) dialog over live desktop
  function renderBottomLeftRunDialog(typed, isTyping) {
    return `
      <div class="w11-flyout fly-left" data-win-kind="rundlg" style="width:min(345px,88%);padding:0;overflow:hidden;">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;font-size:0.74rem;font-weight:700;">
          <span style="display:inline-flex;align-items:center;gap:6px;">${ico("run", 15)} Run (Выполнить) — Win + R</span>
          <span style="opacity:.65;">✕</span>
        </div>
        <div style="padding:11px 12px;">
          <div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:9px;">
            ${ico("run", 26)}
            <div style="font-size:0.71rem;color:#334155;line-height:1.35;">Dastur, papka, hujjat yoki buyruq nomini yozing — Windows uni siz ucun ocadi:</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;font-size:0.74rem;">
            <strong>Open:</strong>
            <div style="flex:1;padding:4px 8px;border:1.8px solid #0067C0;border-radius:5px;font-family:var(--font-mono);font-size:0.76rem;background:#fff;min-height:26px;display:flex;align-items:center;">
              <span data-role="live-typed">${WU.esc(typed)}</span>${isTyping ? '<span class="typing-caret"></span>' : ""}
            </div>
          </div>
          <div style="display:flex;gap:6px;justify-content:flex-end;">
            <span class="win-mock-btn" style="background:#0067C0;color:#fff;border-color:#005A9E;min-width:56px;text-align:center;">OK</span>
            <span class="win-mock-btn">Cancel</span>
            <span class="win-mock-btn">Browse…</span>
          </div>
        </div>
      </div>`;
  }

  function renderUniversalEditor(item, tr) {
    const cl = (item.command || "").toLowerCase();
    const done = tr === "result";
    let body = `<div style="font-size:0.82rem;line-height:1.55;">Windows Ustasi — kundalik tez işlaş hujjati.</div>`;

    if (cl.includes("ctrl + n")) {
      body = done
        ? `<div style="padding:10px;background:#fff;border:2px solid #2563EB;border-radius:6px;"><strong>Yangi_Hujjat_2.docx</strong> — toza varaq ocildi!<span class="typing-caret"></span></div>`
        : `<div style="padding:8px;color:#64748B;">Hujjat_1.docx ociq turibdi…</div>`;
    } else if (cl.includes("ctrl + o")) {
      body = done
        ? `<div style="background:#F8FAFC;border:1px solid #94A3B8;border-radius:6px;padding:8px;font-size:0.74rem;"><strong>Open File:</strong><div class="win-list-row" style="margin-top:4px;background:#DBEAFE;">Dars_Konspekt.docx</div><div style="text-align:right;margin-top:4px;"><span class="win-mock-btn" style="background:#0F4C9C;color:#fff;">Open</span></div></div>`
        : body;
    } else if (cl.includes("ctrl + a")) {
      body = `<div style="padding:8px;border-radius:5px;background:${done ? "#BFDBFE" : "transparent"};transition:background 240ms;">Barca matn, jadval va fayllar ${done ? "<strong>töliq belgilandi (100%)!</strong>" : "belgilanmagan holatda."}</div>`;
    } else if (cl.includes("ctrl + c")) {
      body = `<div style="padding:8px;"><mark style="background:#BFDBFE;padding:2px 5px;border-radius:4px;">Muhim satr</mark> ${done ? '<span class="badge badge-safe" style="margin-left:6px;">Nusxa xotiraga olindi!</span>' : ""}</div>`;
    } else if (cl.includes("ctrl + x")) {
      body = done
        ? `<div style="padding:8px;border:1px dashed #DC2626;border-radius:5px;color:#64748B;"><em>Kesib olindi — köcirişga tayyor (Clipboard)</em></div>`
        : `<div style="padding:8px;"><mark style="background:#FEE2E2;padding:2px 5px;">Köciriladigan matn</mark></div>`;
    } else if (cl.includes("ctrl + shift + v")) {
      body = done
        ? `<div style="padding:8px;background:#EAF6EE;border-radius:6px;font-size:0.8rem;">Toza oddiy matn (ortiqca rang, fon va katta şriftsiz joylandi ✓)</div>`
        : `<div style="padding:6px;background:#FEF08A;color:#DC2626;font-size:1.05rem;font-weight:900;">Saytdan olingan aralaş formatli matn</div>`;
    } else if (cl.includes("ctrl + v")) {
      body = `<div style="padding:8px;">1-qator: Asosiy matn.<br>${done ? '<span style="background:#DCFCE7;padding:2px 6px;border-radius:4px;font-weight:700;">2-qator: Xotiradan joylandi (Paste)!</span>' : '<span class="typing-caret"></span>'}</div>`;
    } else if (cl.includes("ctrl + z")) {
      body = done
        ? `<div style="padding:8px;color:#146C2E;font-weight:700;">↶ Xato öciriş bekor qilindi — asl matn joyiga qaytdi!</div>`
        : `<div style="padding:8px;color:#DC2626;text-decoration:line-through;">Tasodifan öcib ketgan muhim jumla…</div>`;
    } else if (cl.includes("ctrl + y") || cl.includes("ctrl + shift + z")) {
      body = `<div style="padding:8px;">${done ? "↷ <strong>Redo:</strong> Bekor qilingan özgartiriş qayta tiklandi!" : "Oldingi qadam bekor qilingan holatda…"}</div>`;
    } else if (cl.includes("ctrl + f")) {
      body = `<div style="display:flex;justify-content:flex-end;margin-bottom:6px;"><span style="padding:3px 9px;border:1.5px solid #2563EB;border-radius:6px;font-size:0.73rem;background:#fff;">Find: <strong>Windows</strong> (2/2)</span></div><div style="font-size:0.78rem;"><mark style="background:#FDE047;">Windows</mark> 10 va <mark style="background:#FDE047;">Windows</mark> 11 tez işlaş sirlari.</div>`;
    } else if (cl.includes("ctrl + h")) {
      body = `<div style="font-size:0.74rem;background:#F8FAFC;padding:7px;border:1px solid #CBD5E1;border-radius:6px;">Find: <code>eski</code> → Replace with: <code><strong>yangi</strong></code> ${done ? '<span class="badge badge-safe">3 ta almaştirildi ✓</span>' : ""}</div>`;
    } else if (cl.includes("ctrl + 0")) {
      body = `<div style="text-align:center;padding:8px;"><span class="badge badge-info">Masştab: ${done ? "100% (Asl ölcamga qaytdi)" : "150%"}</span></div>`;
    } else if (cl.includes("+") || cl.includes("g\u2018ildirak") || cl.includes("ğildirak")) {
      body = `<div style="transform:scale(${done ? 1.15 : 1});transform-origin:left center;transition:transform 260ms;padding:6px;"><span class="badge badge-info">Masştab: ${done ? "125%" : "100%"}</span> Windows Ustasi</div>`;
    } else if (cl.includes("ctrl + s")) {
      body = `<div style="padding:8px;display:flex;align-items:center;justify-content:space-between;"><span>Dars_Hujjat.docx${done ? "" : " *"}</span>${done ? '<span class="badge badge-safe">Saqlandi ✓</span>' : '<span class="badge badge-caution">Saqlanmagan *</span>'}</div>`;
    } else if (cl.includes("ctrl + p")) {
      body = done
        ? `<div style="display:grid;grid-template-columns:1fr 74px;gap:10px;align-items:center;font-size:0.74rem;"><div><strong>Print (Cop etiş)</strong><br>Printer: HP LaserJet<br>Pages: All • Copies: 1</div><div style="height:64px;background:#fff;border:1px solid #94A3B8;box-shadow:0 2px 6px rgba(0,0,0,.15);padding:5px;font-size:0.5rem;">A4 Preview<hr/>═══<br/>═══</div></div>`
        : body;
    } else if (cl.includes("ctrl + w")) {
      body = `<div style="display:flex;gap:5px;font-size:0.73rem;"><span style="padding:3px 8px;background:#DBEAFE;border-radius:5px;">1-hujjat</span>${done ? "" : '<span style="padding:3px 8px;background:#FEE2E2;border-radius:5px;">2-tab ✕</span>'}</div><div style="margin-top:6px;font-size:0.78rem;">${done ? "✓ Joriy icki bölim (tab) yopildi." : "2-tab faol turibdi."}</div>`;
    }
    return windowChrome("Muharrir — Hujjat.docx", body, "", "unieditor");
  }

  function renderDesktopPanel(cmd, purp, tr) {
    const cl = cmd.toLowerCase();
    if (tr !== "result" && tr !== "action") return null;

    if (cl.includes("win + x")) {
      return `<div class="w11-flyout fly-left" style="width:235px;font-size:0.73rem;line-height:1.85;">
        <div style="font-weight:800;color:#0F4C9C;border-bottom:1px solid #CBD5E1;padding-bottom:4px;margin-bottom:4px;">Tezkor menyu (Win + X)</div>
        <div>Installed apps</div><div>System &nbsp;•&nbsp; Device Manager</div>
        <div>Disk Management &nbsp;•&nbsp; Computer Mgmt</div>
        <div style="font-weight:800;color:#0067C0;">Terminal (Admin)</div>
        <div>Task Manager &nbsp;•&nbsp; Settings</div>
        <div style="border-top:1px solid #CBD5E1;margin-top:4px;padding-top:3px;">Shut down or sign out ▸</div></div>`;
    }
    if (cl.includes("win + a")) {
      return `<div class="w11-flyout fly-right">
        <div style="font-size:0.74rem;font-weight:800;margin-bottom:6px;">Quick Settings [W11] / Action Center [W10]</div>
        <div class="win-panel-grid">
          <div class="win-qs-tile on">Wi-Fi</div><div class="win-qs-tile on">Bluetooth</div><div class="win-qs-tile">Airplane</div>
          <div class="win-qs-tile">Battery saver</div><div class="win-qs-tile">Night light</div><div class="win-qs-tile">Cast</div>
        </div>
        <div style="margin-top:8px;font-size:0.68rem;color:#475569;">Yorqinlik: <div class="win-slider"><span style="width:80%"></span></div></div>
        <div style="margin-top:5px;font-size:0.68rem;color:#475569;">Ovoz: <div class="win-slider"><span style="width:72%"></span></div></div></div>`;
    }
    if (cl.includes("win + n")) {
      return `<div class="w11-flyout fly-right">
        <div style="font-size:0.74rem;font-weight:800;">Bildirişnomalar va Kalendar [W11]</div>
        <div style="font-size:0.73rem;background:#EFF6FF;border:1px solid #BFDBFE;padding:6px 8px;border-radius:6px;margin-top:6px;"><strong>Windows Ustasi:</strong> Amaliy maşq tayyor!</div>
        <div style="font-size:0.71rem;margin-top:7px;color:#334155;background:#fff;padding:6px;border-radius:6px;border:1px solid #E2E8F0;text-align:center;"><strong>Dekabr 2026</strong><br>Du &nbsp; Se &nbsp; Co &nbsp; <span style="background:#0067C0;color:#fff;padding:1px 5px;border-radius:999px;">24</span> &nbsp; Ju &nbsp; Şa &nbsp; Ya</div></div>`;
    }
    if (cl.includes("win + w")) {
      return `<div class="w11-flyout fly-tall-left">
        <div style="font-size:0.76rem;font-weight:800;margin-bottom:6px;">Vidjetlar paneli [W11]</div>
        <div class="win-panel-grid" style="grid-template-columns:1fr 1fr;">
          <div class="win-qs-tile" style="background:#DBEAFE;">+8°C Andijon</div><div class="win-qs-tile">Valyuta kursi</div>
          <div class="win-qs-tile" style="grid-column:1/-1;">MEHNATKAŞ Texnologiya yangiliklari</div>
        </div></div>`;
    }
    if (cl.includes("win + s")) {
      return `<div class="w11-flyout fly-center">
        <div style="padding:6px 11px;border-radius:999px;border:2px solid #0067C0;font-size:0.76rem;background:#fff;display:flex;align-items:center;gap:7px;">${ico("search", 14)} <span>Dastur, fayl yoki sozlama qidiring…</span><span class="typing-caret"></span></div>
        <div class="win-panel-grid" style="margin-top:8px;"><div class="win-qs-tile">Edge</div><div class="win-qs-tile">Word</div><div class="win-qs-tile">Terminal</div></div></div>`;
    }
    if (cl.includes("win + z")) {
      return `<div class="w11-flyout" style="top:12px;right:18px;bottom:auto;width:270px;">
        <div style="font-size:0.74rem;font-weight:800;">Snap Layouts — Oyna qoliplari [W11]</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px;">
          <div style="display:flex;gap:2px;height:36px;"><div style="flex:1;background:#0067C0;border-radius:3px;"></div><div style="flex:1;background:#93C5FD;border-radius:3px;"></div></div>
          <div style="display:flex;gap:2px;height:36px;"><div style="flex:2;background:#0067C0;border-radius:3px;"></div><div style="flex:1;background:#93C5FD;border-radius:3px;"></div></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:2px;height:36px;"><div style="background:#0067C0;border-radius:2px;"></div><div style="background:#93C5FD;border-radius:2px;"></div><div style="background:#93C5FD;border-radius:2px;"></div><div style="background:#93C5FD;border-radius:2px;"></div></div>
        </div></div>`;
    }
    if (cl.includes("win + v")) {
      return `<div class="w11-flyout fly-right" style="width:275px;">
        <div style="font-size:0.75rem;font-weight:800;">Nusxalar tarixi (Clipboard — 25 tagaca)</div>
        <div style="font-size:0.73rem;margin-top:6px;display:flex;flex-direction:column;gap:4px;">
          <div style="padding:5px 8px;background:#DBEAFE;border-radius:5px;font-weight:700;">1. Skrinşot (Win+Shift+S)</div>
          <div style="padding:5px 8px;background:#fff;border:1px solid #E2E8F0;border-radius:5px;">2. Windows Ustasi — MEHNATKAŞ</div>
          <div style="padding:5px 8px;background:#fff;border:1px solid #E2E8F0;border-radius:5px;">3. ipconfig /flushdns</div>
        </div></div>`;
    }
    if (cl.includes("win + .") || cl.includes("win + ;")) {
      return `<div class="w11-flyout fly-center" style="width:290px;"><div style="font-size:0.75rem;font-weight:800;">Emoji, GIF va maxsus belgilar</div><div style="font-size:1.25rem;letter-spacing:6px;margin-top:6px;">😀 🎉 👍 ⭐ 💡 ✅ 🚀</div></div>`;
    }
    if (cl.includes("win + h")) {
      return `<div class="w11-flyout fly-center" style="width:290px;text-align:center;"><div style="font-weight:800;color:#DC2626;font-size:0.78rem;">● Tinglanmoqda… (Voice Typing)</div><div class="speech-wave" style="margin-top:6px;"><span></span><span></span><span></span><span></span></div><div style="font-size:0.73rem;margin-top:5px;color:#475467;">“Salom, ovoz orqali matn yozilmoqda…”</div></div>`;
    }
    if (cl.includes("win + k")) {
      return `<div class="w11-flyout fly-right"><strong>Cast — Simsiz ekranlarni qidiriş</strong><div class="win-list-row" style="margin-top:6px;">Sinf_Smart_TV — Available</div><div class="win-list-row">Proyektor_WiFi — Available</div></div>`;
    }
    if (cl.includes("win + p") && !cl.includes("pause") && !cl.includes("prtsc")) {
      return `<div class="w11-flyout fly-right"><strong>Project (Ikkinci ekran rejimi)</strong><div style="font-size:0.74rem;line-height:1.75;margin-top:5px;">• PC screen only<br>• <strong>Duplicate</strong> (Bir xil)<br>• <strong>Extend</strong> (Kengaytiriş)<br>• Second screen only</div></div>`;
    }
    if (cl.includes("win + g")) {
      return `<div class="win-panel-overlay" style="background:rgba(15,23,42,.92);color:#fff;"><strong>Xbox Game Bar</strong><div style="display:flex;gap:8px;margin-top:8px;font-size:0.74rem;"><span style="padding:4px 9px;border-radius:5px;background:#DC2626;font-weight:800;">● REC 00:08</span><span style="padding:4px 9px;border-radius:5px;background:#334155;">Capture</span><span style="padding:4px 9px;border-radius:5px;background:#334155;">Audio 80%</span></div></div>`;
    }
    if (cl.includes("alt + tab") || cl.includes("win + tab") || cl.includes("alt + esc")) {
      return `<div class="win-panel-overlay" style="max-width:470px;width:90%;"><strong>${cl.includes("win + tab") ? "Task View (Oynalar + Virtual iş stollari)" : "Ociq dasturlar orasida ötiş (Alt + Tab)"}</strong><div class="win-panel-grid" style="margin-top:8px;"><div class="win-qs-tile on" style="display:flex;align-items:center;justify-content:center;gap:6px;">${ico("explorer", 16)} Explorer</div><div class="win-qs-tile" style="display:flex;align-items:center;justify-content:center;gap:6px;">${ico("edge", 16)} Edge</div><div class="win-qs-tile" style="display:flex;align-items:center;justify-content:center;gap:6px;">${ico("word", 16)} Word</div></div></div>`;
    }
    if (cl.includes("ctrl + shift + enter")) {
      return `<div class="win-panel-overlay" style="border-top:6px solid #F59E0B;max-width:340px;">
        <div style="display:flex;align-items:center;gap:7px;font-weight:800;">${ico("shield", 18)} User Account Control (UAC)</div>
        <div style="font-size:0.74rem;margin:6px 0;color:#334155;"><strong>Windows Command Processor</strong> ga qurilmangizga özgartiriş kiritişga ruxsat berasizmi?</div>
        <div style="display:flex;gap:8px;justify-content:flex-end;"><span class="win-mock-btn" style="background:#0067C0;color:#fff;">Yes (Admin)</span><span class="win-mock-btn">No</span></div></div>`;
    }
    if (cl.includes("alt + space") && cl.includes("powertoys")) {
      return `<div class="win-panel-overlay" style="width:360px;"><div style="font-size:0.88rem;font-weight:700;display:flex;align-items:center;gap:8px;">${ico("search", 16)} <span>PowerToys Run — Tezkor qidiruv…</span><span class="typing-caret"></span></div></div>`;
    }
    if (cl.includes("win + space") || cl.includes("alt + shift") || cl.includes("ctrl + shift")) {
      if (cl.includes("esc") || cl.includes("enter") || cl.includes("b") || cl.includes("z") || cl.includes("v") || cl.includes("m") || cl.includes("t") || cl.includes("w") || cl.includes("n") || cl.includes("p")) return null;
      return `<div class="w11-flyout fly-right" style="width:210px;"><strong>Yozuv tili</strong><div style="font-size:0.74rem;margin-top:5px;display:flex;flex-direction:column;gap:4px;"><div style="padding:4px 8px;background:#DBEAFE;border-radius:5px;font-weight:800;">UZ — Özbek (Lotin)</div><div style="padding:4px 8px;background:#fff;border-radius:5px;">EN — English (US)</div><div style="padding:4px 8px;background:#fff;border-radius:5px;">RU — Русский</div></div></div>`;
    }
    if (cl.includes("ctrl + esc")) {
      return `<div class="w11-flyout fly-center">${renderStartFlyoutHtml()}</div>`;
    }
    if (cl.includes("win + r")) {
      return renderBottomLeftRunDialog("msinfo32", true);
    }
    if (cl.includes("win + i")) return renderSettingsPage("win + i", purp);
    if (cl.includes("alt + f4")) {
      return `<div class="win-panel-overlay"><strong>Shut Down Windows</strong><div style="font-size:0.76rem;margin-top:5px;">Nimani bajarmoqcisiz?<br><span style="display:inline-block;margin-top:6px;padding:4px 12px;border:1.5px solid #0067C0;border-radius:5px;font-weight:800;background:#EFF6FF;">Shut down ▾</span></div></div>`;
    }
    if (cl.includes("ctrl + f4")) {
      return windowChrome("Dastur oynasi (Asosiy oyna ociq qoldi)", `<div style="font-size:0.78rem;color:#146C2E;font-weight:700;">✓ Faqat icki hujjat/tab yopildi — dasturning özi yopilmadi!</div>`, "", "mdiwin");
    }
    if (cl.includes("alt + space")) {
      return `<div class="win-panel-overlay" style="margin-right:auto;"><strong>Oyna tizim menyusi (Alt + Space)</strong><div style="font-size:0.75rem;line-height:1.7;">Restore &nbsp;•&nbsp; Move &nbsp;•&nbsp; Size<br>Minimize &nbsp;•&nbsp; Maximize &nbsp;•&nbsp; <strong>✕ Close</strong></div></div>`;
    }
    if (cl.includes("ctrl + alt + del")) {
      return `<div style="background:#0A4D9B;color:#fff;padding:18px 26px;border-radius:10px;text-align:center;z-index:8;line-height:2;font-weight:700;font-size:0.86rem;">Lock &nbsp;|&nbsp; Switch user &nbsp;|&nbsp; Sign out &nbsp;|&nbsp; Task Manager</div>`;
    }
    if (cl.includes("win + shift + c")) {
      return `<div class="win-panel-overlay" style="text-align:center;"><strong>PowerToys Color Picker</strong><div style="display:inline-flex;align-items:center;gap:8px;margin-top:6px;padding:5px 14px;border-radius:999px;background:#0F4C9C;color:#fff;font-family:var(--font-mono);font-size:0.8rem;">■ #0F4C9C • rgb(15, 76, 156)</div></div>`;
    }
    if (cl.includes("win + number") || cl.includes("win + shift + number") || cl.includes("win + t")) {
      return `<div class="w11-flyout fly-center" style="width:290px;"><strong>Taskbar tezkor dasturlari (1–9)</strong><div class="win-panel-grid"><div class="win-qs-tile on">[1] Explorer</div><div class="win-qs-tile">[2] Edge</div><div class="win-qs-tile">[3] Terminal</div></div></div>`;
    }
    if (cl.includes("win + b")) {
      return `<div class="w11-flyout fly-right" style="width:230px;"><strong>System Tray (⌃ Fokusda)</strong><div style="font-size:0.75rem;margin-top:4px;">Windows Security &nbsp;•&nbsp; OneDrive &nbsp;•&nbsp; USB</div></div>`;
    }
    if (cl.includes("fn +")) {
      return `<div class="win-panel-overlay" style="text-align:center;"><strong>Noutbuk Fn Rejimi OSD</strong><div style="font-size:0.78rem;margin-top:5px;">${WU.esc(cmd)} → <strong>${WU.esc(purp)}</strong></div></div>`;
    }
    return null;
  }

  function renderSceneBody(sceneType, item, step, termOut, typedSoFar) {
    const cmd = (item && item.command) || "";
    const purp = (item && item.purposeSimple) || "";
    const tr = (step && step.transition) || "ready";
    const cl = cmd.toLowerCase();

    if (sceneType === "mousepad") {
      const isRight = cl.includes("right") || cl.includes("öng");
      const isWheel = cl.includes("ğildirak") || cl.includes("wheel") || cl.includes("middle") || cl.includes("scroll");
      const reqMod = item && item.keySpec && item.keySpec.requiredMod;
      return `
        <div style="display:flex;gap:16px;align-items:center;justify-content:center;width:92%;z-index:6;flex-wrap:wrap;">
          <div style="background:rgba(248,250,252,0.92);backdrop-filter:blur(14px);padding:8px 14px;border-radius:14px;box-shadow:0 14px 32px rgba(0,0,0,.42);display:flex;flex-direction:column;align-items:center;">
            <div class="hw-photo-mouse-stage compact" style="width:74px;height:132px;transform:${tr === "action" ? "scale(0.96)" : "scale(1)"};transition:transform 150ms;">
              <img src="assets/img/sim/hw-mouse.png" alt="" class="hw-photo-mouse-img" />
              <svg class="hw-mouse-svg" viewBox="0 0 340 606">
                <path class="m-part ${tr === "action" && !isRight && !isWheel ? "pressed" : ""}" d="M 167 8 C 98 11, 42 46, 30 112 C 22 162, 24 228, 28 292 L 167 292 L 167 196 C 145 194, 138 182, 138 164 L 138 96 C 138 78, 146 66, 167 64 Z" />
                <path class="m-part ${tr === "action" && isRight ? "pressed" : ""}" d="M 173 8 C 242 11, 298 46, 310 112 C 318 162, 316 228, 312 292 L 173 292 L 173 196 C 195 194, 202 182, 202 164 L 202 96 C 202 78, 194 66, 173 64 Z" />
                <g class="m-part m-wheel ${tr === "action" && isWheel ? "pressed" : ""}"><rect x="146" y="74" width="48" height="106" rx="14" fill="transparent" /></g>
              </svg>
            </div>
            ${reqMod ? `<span style="font-size:0.65rem;font-weight:800;color:#1D4ED8;margin-top:3px;">${WU.esc(reqMod)} + Sicqonca</span>` : ""}
          </div>
          <div style="flex:1;min-width:190px;max-width:390px;">
            ${windowChrome("File Explorer — Hujjatlar", `
              <div style="font-weight:800;color:#0F4C9C;font-size:0.8rem;margin-bottom:6px;">${WU.esc(cmd)}</div>
              <div style="padding:8px 10px;border-radius:7px;background:${tr === "result" ? "#EAF6EE" : "#F1F5F9"};border:1px solid ${tr === "result" ? "#16A34A" : "#CBD5E1"};font-size:0.77rem;display:flex;align-items:center;gap:8px;">
                ${ico("word", 18)}
                <span>${tr === "result" ? "✓ " + WU.esc(purp) : (tr === "action" ? "Tugma bosildi — amal bajarilmoqda…" : "Sinov_Fayl.docx")}</span>
              </div>`, "", "mouseexp")}
          </div>
        </div>`;
    }

    if (sceneType === "touchpad") {
      const fMatch = cmd.match(/(\d)\s*barmoq/);
      const fCount = fMatch ? parseInt(fMatch[1], 10) : 2;
      const dotsHtml = Array.from({ length: fCount }).map((_, i) => {
        const spread = tr === "action" && cl.includes("ociş") ? 18 : 11;
        const left = 50 + (i - (fCount - 1) / 2) * spread + (tr === "action" && (cl.includes("capga") || cl.includes("öngga")) ? 14 : 0);
        const top = tr === "action" ? (cl.includes("yuqori") || cl.includes("tepaga") ? 26 : (cl.includes("past") ? 72 : 48)) : 54;
        return `<div style="position:absolute;left:${left}%;top:${top}%;width:16px;height:16px;border-radius:50%;background:rgba(56,189,248,0.88);border:2px solid #fff;box-shadow:0 0 14px rgba(56,189,248,.95);transform:translate(-50%,-50%);transition:all 420ms cubic-bezier(.16,1,.3,1);"></div>`;
      }).join("");
      return `
        <div style="display:flex;gap:14px;align-items:center;justify-content:center;width:92%;z-index:6;flex-wrap:wrap;">
          <div style="width:206px;height:118px;border-radius:12px;background:url('assets/img/sim/touchpad-deck.jpg') center/cover no-repeat;border:2px solid #475569;position:relative;box-shadow:0 14px 28px rgba(0,0,0,.45);">${dotsHtml}</div>
          <div style="flex:1;min-width:185px;max-width:380px;">
            ${windowChrome("Precision Touchpad — Windows 11", `
              <div style="font-weight:800;color:#0F4C9C;font-size:0.82rem;margin-bottom:5px;">${WU.esc(cmd)}</div>
              <div style="font-size:0.77rem;color:${tr === "result" ? "#146C2E" : "#475467"};font-weight:${tr === "result" ? "700" : "500"};">${tr === "result" ? "✓ " + WU.esc(purp) : `${fCount} barmoq bilan CNC sensorli panel jesti`}</div>
            `, "", "tpwin")}
          </div>
        </div>`;
    }

    if (sceneType === "lockscreen") {
      const ck = nowClock();
      return `<div style="text-align:center;color:#fff;z-index:6;text-shadow:0 2px 14px rgba(0,0,0,.72);">
        <div style="font-size:3.2rem;font-weight:200;line-height:1;letter-spacing:-1px;">${ck.time}</div>
        <div style="font-size:0.9rem;font-weight:600;opacity:.94;margin:6px 0 16px;">${ck.date} • MEHNATKAŞ-PC</div>
        <div style="display:inline-flex;align-items:center;gap:8px;padding:8px 20px;border-radius:999px;background:rgba(15,23,42,.52);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.35);font-weight:700;font-size:0.82rem;">
          <img src="assets/img/logo-mehnatkash-bird.png" alt="" style="height:18px;"/>
          <span>${tr === "result" ? "Ekran qulflandi — Windows Hello PIN kiriting" : "Öquvci hisobi — faol"}</span>
        </div></div>`;
    }

    if (sceneType === "bsod") {
      return `<div style="width:100%;z-index:6;"><div style="font-size:2.9rem;line-height:1;margin-bottom:8px;">:(</div><div style="font-size:1.05rem;font-weight:600;margin-bottom:10px;">Kompyuteringizda muammo yuz berdi va qayta yuklanişi kerak (demo).</div><div style="font-family:var(--font-mono);font-size:0.78rem;background:rgba(0,0,0,.24);padding:10px 12px;border-radius:8px;">Stop code: MEMORY_MANAGEMENT &nbsp;•&nbsp; 100% complete<br>${tr === "result" ? "→ Tahlil: perfmon /rel, eventvwr, mdsched va DISM + SFC!" : "→ Pastdagi Stop code yozuvini eslab qoling."}</div></div>`;
    }

    if (sceneType === "winre") {
      return `<div style="width:100%;z-index:6;"><div style="font-size:1.08rem;font-weight:800;margin-bottom:10px;">Choose an option — WinRE Tiklaş muhiti</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;"><div style="padding:10px;border-radius:8px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);"><strong>Troubleshoot</strong><div style="font-size:0.72rem;opacity:.85;">Advanced options</div></div><div style="padding:10px;border-radius:8px;background:rgba(255,255,255,${tr === "result" ? ".34" : ".14"});border:1.5px solid rgba(255,255,255,${tr === "result" ? ".9" : ".3"});"><strong>Startup Settings</strong><div style="font-size:0.72rem;opacity:.9;">F4 / 4: Safe Mode</div></div><div style="padding:10px;border-radius:8px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);"><strong>Command Prompt</strong><div style="font-size:0.72rem;opacity:.85;">bootrec / bcdboot</div></div></div></div>`;
    }

    if (sceneType === "terminal") {
      if (item && item.tableType === "compare") {
        return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;width:94%;z-index:6;">
          ${windowChrome("Command Prompt (CMD)", `<pre class="win-term-pre">C:\\&gt; ${WU.esc(item.cmdVariant || "")}${tr === "result" ? "\n✓ Qisqa klassik buyruq" : ""}</pre>`, "dark-win", "cmdcmp")}
          ${windowChrome("Windows PowerShell", `<pre class="win-term-pre">PS C:\\&gt; ${WU.esc(item.psVariant || "")}${tr === "result" ? "\n✓ Zamonaviy Fe’l-Ot" : ""}</pre>`, "ps-win", "pscmp")}
        </div>`;
      }
      if (cl.includes("alt + shift") && tr === "result") {
        return windowChrome("Windows Terminal — Split Pane", `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-family:var(--font-mono);font-size:0.76rem;"><div style="background:#012456;color:#fff;padding:10px;border-radius:6px;border:1px solid #38BDF8;">PS C:\\&gt; 1-oyna</div><div style="background:#0C0C0C;color:#22C55E;padding:10px;border-radius:6px;border:1px solid #22C55E;">C:\\&gt; 2-oyna (Split)</div></div>`, "dark-win", "termsplit");
      }
      if (cl.includes("alt + space") || cl.includes("win + shift + c")) {
        const ov = renderDesktopPanel(cmd, purp, tr === "ready" ? "result" : tr);
        if (ov) return ov;
      }
    }

    if (sceneType === "cmd" || sceneType === "powershell" || sceneType === "terminal") {
      const isPS = sceneType === "powershell";
      const isMatrix = item && item.id === "CH4-SCR-05" && tr === "result";
      const isGreenTitle = cl.includes("color 0a") && tr === "result";
      const prompt = isPS ? "PS C:\\Users\\Oquvchi> " : "C:\\Users\\Oquvchi> ";
      const typed = typedSoFar != null ? typedSoFar : (tr === "typing" || tr === "enter" || tr === "result" ? cmd : "");
      const showOut = tr === "result" || tr === "enter";
      const outColor = isMatrix || isGreenTitle ? "#22C55E" : (isPS ? "#93C5FD" : "#A7F3D0");
      const title = isGreenTitle ? "Darslik — Command Prompt" : (sceneType === "terminal" ? "Windows Terminal" : (isPS ? "Windows PowerShell" : "Command Prompt"));
      return windowChrome(
        title,
        `<pre class="win-term-pre">Microsoft Windows [Version 10.0.22631.4317 — Xavfsiz demo]\n\n<span style="color:#FACC15;">${WU.esc(prompt)}</span><span data-role="live-typed">${highlightCmdHtml(typed)}</span>${tr === "typing" ? '<span class="typing-caret"></span>' : ""}<div data-role="live-term-out" style="margin-top:8px;color:${outColor};display:${showOut ? "block" : "none"};">${showOut ? WU.esc(termOut || purp) : ""}</div></pre>`,
        (isPS ? "ps-win " : "dark-win ") + (isMatrix ? "matrix-mode" : ""),
        isPS ? "powershell" : "cmd"
      );
    }

    if (sceneType === "run") {
      if (tr === "result") return renderRunApplet(cmd, purp);
      const typed = typedSoFar != null ? typedSoFar : (tr === "typing" || tr === "enter" ? cmd : "");
      return renderBottomLeftRunDialog(typed, tr === "typing");
    }

    if (sceneType === "settings") return renderSettingsPage(cmd, purp);

    if (sceneType === "controlpanel") {
      const mscCpl = renderMscOrCpl(cmd, purp);
      if (mscCpl) return mscCpl;
      let body = `<div style="font-size:0.78rem;"><strong>${WU.esc(cmd)}</strong><br>${WU.esc(purp)}</div>`;
      if (cl.includes("mmsys")) body = `<div style="font-size:0.75rem;"><strong>[Playback] [Recording] [Sounds]</strong><div class="win-list-row" style="margin-top:6px;"><span>Speakers (Realtek High Definition Audio)</span><div class="win-bar" style="width:90px;"><span style="width:76%;background:#16A34A;"></span></div></div><div class="win-list-row"><span>Microphone Array</span><span style="color:#146C2E;font-weight:700;">Ready</span></div></div>`;
      else if (cl.includes("powercfg")) body = `<div style="font-size:0.75rem;"><div class="win-list-row" style="background:#EFF6FF;">◉ <strong>Balanced (recommended)</strong></div><div class="win-list-row">○ High performance</div></div>`;
      else if (cl.includes("ncpa")) body = `<div class="win-panel-grid" style="grid-template-columns:1fr 1fr;"><div class="win-qs-tile on">Wi-Fi (MEHNATKAŞ_Lab)</div><div class="win-qs-tile">Ethernet (Unplugged)</div></div>`;
      else if (cl.includes("firewall")) body = `<div style="padding:8px;border-radius:7px;background:#EAF6EE;border:1px solid #86CFA0;font-size:0.77rem;"><strong>Windows Defender Firewall: ON</strong><br>Private &amp; Public networks actively protected.</div>`;
      else if (cl.includes("appwiz")) body = `<div class="win-list-row"><span>Google Chrome</span><span>131.0</span></div><div class="win-list-row"><span>7-Zip 24.08</span><span>6.2 MB</span></div><div class="win-list-row"><span>VLC media player</span><span>3.0.21</span></div>`;
      else if (cl.includes("printers")) body = `<div class="win-panel-grid" style="grid-template-columns:1fr 1fr;"><div class="win-qs-tile on">HP LaserJet Pro ✓</div><div class="win-qs-tile">Microsoft Print to PDF</div></div>`;
      return windowChrome(`Control Panel — ${cmd}`, body, "", "cpl");
    }

    if (sceneType === "taskmgr") {
      if (cl.includes("resmon") || cl.includes("perfmon")) return renderMscOrCpl(cmd, purp);
      return windowChrome("Task Manager (Vazifalar menejeri)", `
        <div style="display:flex;gap:12px;font-size:0.71rem;font-weight:800;margin-bottom:7px;border-bottom:1px solid #E2E8F0;padding-bottom:4px;">
          <span style="color:#0067C0;border-bottom:2px solid #0067C0;padding-bottom:2px;">Processes</span>
          <span style="color:#64748B;">Performance</span>
          <span style="color:#64748B;">Startup apps</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:7px;font-size:0.7rem;">
          <div style="background:#EFF6FF;border:1px solid #BFDBFE;padding:5px 7px;border-radius:6px;"><strong>CPU</strong> <span data-telemetry="cpu">14%</span>${sparkSvg("#0067C0", "rgba(0,103,192,.18)", "0,26 24,20 48,23 72,14 96,19 120,16", "cpu")}</div>
          <div style="background:#F5F3FF;border:1px solid #DDD6FE;padding:5px 7px;border-radius:6px;"><strong>RAM</strong> 7.8/16 GB${sparkSvg("#7C3AED", "rgba(124,58,237,.18)", "0,18 30,17 60,16 90,17 120,16")}</div>
          <div style="background:#ECFDF5;border:1px solid #A7F3D0;padding:5px 7px;border-radius:6px;"><strong>Disk</strong> <span data-telemetry="disk">2%</span>${sparkSvg("#059669", "rgba(5,150,105,.18)", "0,30 30,28 60,24 90,29 120,28", "disk")}</div>
        </div>
        <table class="tm-table">
          <thead><tr><th>Name</th><th>Status</th><th>CPU</th><th>Memory</th></tr></thead>
          <tbody>
            <tr><td style="display:flex;align-items:center;gap:5px;">${ico("chrome", 14)} Google Chrome (8)</td><td>Running</td><td class="tm-heat-md" data-telemetry="p1">8.4%</td><td class="tm-heat-hi">412.5 MB</td></tr>
            <tr><td style="display:flex;align-items:center;gap:5px;">${ico("explorer", 14)} Windows Explorer</td><td>Running</td><td class="tm-heat-lo">1.6%</td><td class="tm-heat-md">112.4 MB</td></tr>
          </tbody>
        </table>`, "", "taskmgr");
    }

    if (sceneType === "devmgmt") {
      return windowChrome("Device Manager (devmgmt.msc)", `<div style="font-size:0.74rem;line-height:1.75;">▾ <strong>MEHNATKAŞ-PC</strong><br>&nbsp;&nbsp;▸ Display adapters (Intel UHD Graphics 730)<br>&nbsp;&nbsp;▸ Keyboards (Standard PS/2 Keyboard)<br>&nbsp;&nbsp;▸ Mice and other pointing devices<br>&nbsp;&nbsp;▸ Network adapters (Intel Wi-Fi 6 AX201 160MHz)<br>&nbsp;&nbsp;▸ Sound, video and game controllers</div>`, "", "devmgmt");
    }

    if (sceneType === "diskmgmt") {
      return windowChrome("Disk Management (diskmgmt.msc)", `<div style="font-size:0.74rem;margin-bottom:6px;"><strong>Disk 0 • Basic • 465.76 GB • Online (GPT)</strong></div>
        <div style="display:flex;gap:3px;height:46px;border-radius:6px;overflow:hidden;font-size:0.68rem;font-weight:800;color:#fff;text-align:center;">
          <div style="width:14%;background:#475569;display:flex;align-items:center;justify-content:center;">100 MB EFI</div>
          <div style="width:42%;background:#0067C0;display:flex;align-items:center;justify-content:center;">(C:) 238 GB NTFS</div>
          <div style="width:44%;background:#059669;display:flex;align-items:center;justify-content:center;">(D:) 500 GB NTFS</div>
        </div>`, "", "diskmgmt");
    }

    if (sceneType === "regedit") {
      return windowChrome("Registry Editor (regedit — XAVFLI!)", `<div style="display:grid;grid-template-columns:130px 1fr;gap:8px;font-family:var(--font-mono);font-size:0.72rem;">
        <div style="background:#F8FAFC;border:1px solid #CBD5E1;padding:6px;border-radius:5px;">▾ Computer<br>&nbsp;▾ HKCU<br>&nbsp;&nbsp;▾ Software<br>&nbsp;&nbsp;&nbsp;<strong>Test</strong></div>
        <div style="border:1px solid #CBD5E1;padding:6px;border-radius:5px;"><strong>Name &nbsp;&nbsp; Type &nbsp;&nbsp; Data</strong><br>(Default) &nbsp; REG_SZ &nbsp; (value not set)<br>TestValue &nbsp; REG_SZ &nbsp; "Salom"</div></div>`, "", "regedit");
    }

    if (sceneType === "services") {
      return windowChrome(`Services — ${cmd}`, `<div style="font-size:0.74rem;"><div class="win-list-row"><strong>Print Spooler</strong><span style="color:#146C2E;font-weight:700;">Running • Automatic</span></div><div class="win-list-row"><strong>Windows Audio</strong><span style="color:#146C2E;font-weight:700;">Running • Automatic</span></div><div class="win-list-row"><strong>Windows Update</strong><span style="color:#64748B;">Manual (Triggered)</span></div></div>`, "", "services");
    }

    if (sceneType === "explorer") {
      if (cl.includes("ed7ba470")) return renderRunApplet(cmd, purp);
      const isThisPC = cl.includes("win + e");
      const done = tr === "result";
      const addr = cmd.startsWith("shell:") ? cmd : (isThisPC ? "Bu kompyuter (This PC)" : "C:\\Users\\Oquvchi\\Documents");
      const addrSelected = done && (cl.includes("alt + d") || cl.includes("ctrl + l"));
      const sideExtra = done && cl.includes("alt + p")
        ? `<div style="padding:7px;background:#EFF6FF;border:1px solid #93C5FD;border-radius:6px;font-size:0.71rem;"><strong>Preview:</strong><br>Windows Ustasi konspekti…</div>`
        : (done && cl.includes("alt + enter")
          ? `<div style="padding:7px;background:#FFF5E8;border:1px solid #F2B56B;border-radius:6px;font-size:0.71rem;"><strong>Properties:</strong><br>Turi: DOCX • 2.4 MB</div>`
          : "");
      const delModal = done && cl.includes("shift + delete")
        ? `<div style="margin-top:6px;padding:6px 8px;background:#FEE2E2;border:1px solid #DC2626;border-radius:6px;font-size:0.72rem;color:#991B1B;font-weight:700;">Savatga tuşmasdan BUTUNLAY öcirilsinmi? [Yes] [No]</div>`
        : "";
      const mainGrid = isThisPC && done
        ? `<div class="win-panel-grid" style="grid-template-columns:1fr 1fr;">
            <div style="padding:8px;border:1px solid #CBD5E1;border-radius:7px;background:#F8FAFC;font-size:0.73rem;"><div style="display:flex;align-items:center;gap:6px;">${ico("drive", 18)} <strong>Local Disk (C:)</strong></div><div class="win-bar" style="margin:5px 0;"><span style="width:68%;background:#0067C0;"></span></div>76.8 GB böş / 237 GB</div>
            <div style="padding:8px;border:1px solid #CBD5E1;border-radius:7px;background:#F8FAFC;font-size:0.73rem;"><div style="display:flex;align-items:center;gap:6px;">${ico("drive", 18)} <strong>Data (D:)</strong></div><div class="win-bar" style="margin:5px 0;"><span style="width:36%;background:#16A34A;"></span></div>312.4 GB böş / 500 GB</div>
          </div>`
        : `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;font-size:0.73rem;">
            <div style="padding:7px;border-radius:7px;background:${tr === "action" || (done && cl.includes("ctrl + a")) ? "#DBEAFE" : "#F8FAFC"};border:1px solid #CBD5E1;display:flex;align-items:center;gap:6px;">${ico("folder", 17)} Loyihalar</div>
            <div style="padding:7px;border-radius:7px;background:${done && cl.includes("ctrl + a") ? "#DBEAFE" : "#F8FAFC"};border:1px solid #CBD5E1;display:flex;align-items:center;gap:6px;">${ico("folder", 17)} Yuklamalar</div>
            <div style="padding:7px;border-radius:7px;background:${done ? "#DCFCE7" : "#F8FAFC"};border:1px solid ${done ? "#16A34A" : "#CBD5E1"};display:flex;align-items:center;gap:6px;">${done && cl.includes("ctrl + shift + n") ? ico("folder", 17) + " Yangi_Papka" : (done && cl.includes("f2") ? ico("notepad", 16) + " <mark style='background:#BFDBFE;'>Amaliyot</mark>.txt" : (done && cl === "delete" ? ico("bin", 16) + " Savatga ötildi" : ico("notepad", 16) + " Dars.txt"))}</div>
          </div>`;
      return windowChrome(
        `File Explorer — ${addr}`,
        `<div style="display:flex;gap:6px;align-items:center;margin-bottom:7px;font-size:0.71rem;">
          <span class="win-mock-btn">← → ↑</span>
          <div style="flex:1;padding:3px 8px;border-radius:5px;border:1.5px solid ${addrSelected ? "#0067C0" : "#CBD5E1"};background:${addrSelected ? "#DBEAFE" : "#F8FAFC"};font-family:var(--font-mono);">${WU.esc(addr)}</div>
          <span class="win-mock-btn">+ New</span>
        </div>
        <div style="display:grid;grid-template-columns:${sideExtra ? "1fr 115px" : "1fr"};gap:8px;"><div>${mainGrid}${delModal}</div>${sideExtra}</div>`,
        done && isThisPC ? "maximized" : "",
        "explorer"
      );
    }

    if (sceneType === "word") {
      const done = tr === "result";
      let txtStyle = "";
      let sampleHtml = "Windows Ustasi — tez, oson va xavfsiz işlaş qöllanmasi.";
      if (done) {
        if (cl.includes("+ b")) txtStyle += "font-weight:900;";
        if (cl.includes("+ i")) txtStyle += "font-style:italic;";
        if (cl.includes("+ u")) txtStyle += "text-decoration:underline;";
        if (cl.includes("+ e")) txtStyle += "text-align:center;";
        if (cl.includes("+ r")) txtStyle += "text-align:right;";
        if (cl.includes("+ j")) txtStyle += "text-align:justify;";
        if (cl.includes("shift + f3")) txtStyle += "text-transform:uppercase;";
        if (cl.includes("ctrl + 2")) txtStyle += "line-height:2.15;";
        if (cl.includes("ctrl + 5")) txtStyle += "line-height:1.72;";
        if (cl.includes("ctrl + =")) sampleHtml = "Kimyoviy formula: H<sub style='color:#1D4ED8;font-weight:900;'>2</sub>O";
        else if (cl.includes("shift + +")) sampleHtml = "Matematik daraja: m<sup style='color:#1D4ED8;font-weight:900;'>2</sup> + n<sup style='color:#1D4ED8;font-weight:900;'>2</sup>";
        else if (cl.includes("ctrl + k")) sampleHtml = "Rasmiy sahifa: <a href='#/' style='color:#2563EB;text-decoration:underline;font-weight:700;'>https://mehnatkash.uz</a>";
        else if (cl.includes("ctrl + enter")) sampleHtml = "1-sahifa yakuni<hr style='border:1px dashed #2563EB;margin:6px 0;'/><strong>2-sahifa boşi (Page Break)</strong>";
        else if (cl.includes("f7")) sampleHtml = "Imlo tekşirildi: <span style='border-bottom:2px wavy #16A34A;font-weight:700;'>Xatolar yöq ✓ (Editor)</span>";
        else if (cl.includes("f12")) sampleHtml = "<strong>Save As:</strong> <code>Dars_Yakuniy_v2.docx</code> sifatida saqlanmoqda…";
        else if (cl.includes("home")) sampleHtml = "<span class='typing-caret'></span><strong>|←</strong> Windows Ustasi — kursor boşiga ötildi.";
        else if (cl.includes("end")) sampleHtml = "Windows Ustasi — kursor oxiriga ötildi. <strong>→|</strong><span class='typing-caret'></span>";
        else if (cl.includes("shift + left") || cl.includes("shift + right") || cl.includes("shift + up") || cl.includes("shift + down") || cl.includes("f8")) sampleHtml = "<mark style='background:#BFDBFE;padding:2px 4px;border-radius:3px;'>Windows Ustasi — tez</mark>, oson va xavfsiz işlaş.";
        else if (cl.includes("ctrl + left") || cl.includes("ctrl + right") || cl.includes("ctrl + up") || cl.includes("ctrl + down")) sampleHtml = "Windows <span style='border-left:2.5px solid #2563EB;padding-left:3px;font-weight:800;'>Ustasi</span> — sözma-söz sakradi!";
        else if (cl.includes("backspace") || cl.includes("delete")) sampleHtml = "Windows Ustasi — <span style='text-decoration:line-through;color:#DC2626;opacity:.65;'>ortiqca</span> söz öcirildi.";
      }
      return windowChrome(
        "Hujjat.docx — Microsoft Word",
        `<div style="display:flex;gap:6px;align-items:center;padding:4px 8px;background:#EFF6FF;border:1px solid #BFDBFE;border-radius:5px;margin-bottom:7px;font-size:0.7rem;font-weight:800;color:#1E3A8A;">
          <span>Calibri 11</span><span>|</span><span>B</span><span><em>I</em></span><span><u>U</u></span><span>|</span><span>x₂ x²</span><span>|</span><span>≡</span>
        </div>
        <div style="background:#fff;border:1px solid #CBD5E1;box-shadow:inset 0 1px 3px rgba(0,0,0,.05);border-radius:5px;padding:11px;">
          <div style="${txtStyle}font-size:${done && (cl.includes(">") || cl.includes("]")) ? "1.18rem" : (done && (cl.includes("<") || cl.includes("[")) ? "0.78rem" : "0.9rem")};transition:all 240ms;">${sampleHtml}</div>
        </div>`,
        "",
        "word"
      );
    }

    if (sceneType === "browser" || sceneType === "youtube") {
      const isYT = sceneType === "youtube";
      const done = tr === "result";
      const isIncog = done && (cl.includes("ctrl + shift + n") || cl.includes("ctrl + shift + p"));
      const tabs = done && cl.includes("ctrl + t")
        ? `<span style="padding:3px 8px;background:#E2E8F0;border-radius:5px 5px 0 0;">MEHNATKAŞ</span><span style="padding:3px 9px;background:#DBEAFE;border-radius:5px 5px 0 0;font-weight:800;">Yangi Tab ×</span>`
        : (done && cl.includes("ctrl + shift + t")
          ? `<span style="padding:3px 8px;background:#E2E8F0;border-radius:5px 5px 0 0;">MEHNATKAŞ</span><span style="padding:3px 9px;background:#DCFCE7;border-radius:5px 5px 0 0;font-weight:800;">Tiklangan Tab ×</span>`
          : `<span style="padding:3px 9px;background:#DBEAFE;border-radius:5px 5px 0 0;font-weight:800;">${isYT ? "YouTube — 4K Dars" : (isIncog ? "InPrivate" : "MEHNATKAŞ")} ×</span>`);
      const urlSel = done && (cl.includes("ctrl + l") || cl.includes("alt + d"));
      if (isYT) {
        let badge = "▶ 01:24 / 05:00";
        let pct = 32;
        if (done) {
          if (cl.includes("m")) badge = "Ovoz öcirildi (Mute)";
          else if (cl.includes("j")) { badge = "⏪ -10 soniya (01:14)"; pct = 22; }
          else if (cl.includes("l")) { badge = "⏩ +10 soniya (01:34)"; pct = 44; }
          else if (cl.includes("f")) badge = "⛶ Töliq ekran (Full screen)";
          else if (cl.includes("shift")) badge = "Tezlik: 1.5×";
          else if (cl.includes(".") || cl.includes(",")) badge = "Kadrma-kadr (1 frame)";
          else badge = "⏸ Pauza / ▶ Davom etiş";
        }
        return windowChrome("YouTube — Microsoft Edge", `<div style="display:flex;gap:4px;font-size:0.71rem;margin-bottom:5px;">${tabs}</div>
          <div style="background:url('assets/img/sim/yt-hardware.jpg') center/cover no-repeat;color:#fff;border-radius:8px;padding:20px 14px 10px;position:relative;overflow:hidden;box-shadow:inset 0 -46px 36px rgba(0,0,0,.78);">
            <div style="text-align:center;padding:8px 0;"><span style="display:inline-block;padding:6px 15px;border-radius:999px;background:rgba(15,23,42,.78);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.32);font-weight:800;font-size:0.82rem;">${badge}</span></div>
            <div style="height:5px;background:rgba(255,255,255,.28);border-radius:999px;margin-top:10px;"><div style="width:${pct}%;height:100%;background:#EF4444;border-radius:999px;transition:width 320ms;"></div></div>
            <div style="display:flex;justify-content:space-between;font-size:0.66rem;font-weight:700;margin-top:4px;"><span>▶ &nbsp; 01:24 / 05:00</span><span>4K 60fps • ⛶</span></div>
          </div>`, done && cl.includes("f") ? "maximized" : "", "youtube");
      }
      let extraPane = "";
      if (done && (cl.includes("f12") || cl.includes("ctrl + shift + i") || cl.includes("ctrl + shift + j") || cl.includes("ctrl + shift + c"))) {
        extraPane = `<div style="margin-top:6px;background:#0F172A;color:#86EFAC;padding:7px;border-radius:6px;font-family:var(--font-mono);font-size:0.7rem;">[Elements] [Console] &gt; document.title → "Windows Ustasi"</div>`;
      } else if (done && cl.includes("ctrl + u")) {
        extraPane = `<div style="margin-top:6px;background:#0F172A;color:#93C5FD;padding:7px;border-radius:6px;font-family:var(--font-mono);font-size:0.7rem;">view-source: &lt;!DOCTYPE html&gt;&lt;html lang="uz"&gt;…</div>`;
      } else if (done && cl.includes("ctrl + j")) {
        extraPane = `<div class="win-list-row" style="margin-top:6px;">⬇ Windows_Ustasi.pdf — 1.0 MB (Completed ✓)</div>`;
      } else if (done && cl.includes("ctrl + h")) {
        extraPane = `<div class="win-list-row" style="margin-top:6px;">History: 08:10 — mehnatkash.uz/kitob</div>`;
      } else if (done && cl.includes("delete")) {
        extraPane = `<div class="win-list-row" style="margin-top:6px;background:#FFF5E8;">Clear browsing data: ☑ Cached images &amp; Cookies [Clear now]</div>`;
      }
      return windowChrome(
        isIncog ? "InPrivate — Microsoft Edge" : "Microsoft Edge — Brauzer",
        `<div style="display:flex;gap:4px;margin-bottom:6px;font-size:0.71rem;">${tabs}</div>
        <div style="display:flex;gap:6px;align-items:center;margin-bottom:7px;"><span style="font-size:0.74rem;">← → ↻</span><div style="flex:1;padding:3px 10px;background:${urlSel ? "#DBEAFE" : "#F1F5F9"};border:1.5px solid ${urlSel ? "#0067C0" : "transparent"};border-radius:999px;font-size:0.72rem;">https://mehnatkash.uz/windows-ustasi</div><span>☆</span></div>
        <div style="padding:9px;border-radius:7px;background:${isIncog ? "#1E293B" : (done ? "#EAF6EE" : "#F8FAFC")};color:${isIncog ? "#F8FAFC" : "#0F172A"};border:1px solid #E2E8F0;font-size:0.78rem;">${done ? "✓ " + WU.esc(purp) : "MEHNATKAŞ Raqamli Kitob sahifasi ociq."}</div>${extraPane}`,
        (done && cl.includes("f11") ? "maximized " : "") + (isIncog ? "dark-win" : ""),
        "browser"
      );
    }

    if (sceneType === "snipping") {
      if (cl.includes("win + v")) return renderDesktopPanel("win + v", purp, tr) || windowChrome("Clipboard", purp);
      const isRec = cl.includes("shift + r") || cl.includes("alt + r");
      const active = tr === "result" || tr === "action";
      return `
        <div style="width:100%;display:flex;justify-content:center;margin-top:28px;">
          ${windowChrome("Hisobot_2026.docx — Microsoft Word", `
            <div style="font-size:0.75rem;color:#334155;line-height:1.55;">
              <strong style="color:#0F4C9C;">MEHNATKAŞ — Tizim samaradorligi jadvali</strong>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;">
                <div style="padding:6px;background:#EFF6FF;border-radius:6px;border:1px solid #BFDBFE;">SSD Tezligi: <strong>3,500 MB/s</strong></div>
                <div style="padding:6px;background:#ECFDF5;border-radius:6px;border:1px solid #A7F3D0;">RAM Holati: <strong>Soğlom ✓</strong></div>
              </div>
            </div>`, "", "snipdoc")}
        </div>
        <div class="w11-snip-fullscreen">
          ${tr === "result" && !isRec ? '<div class="win-shutter-flash"></div>' : ""}
          <div class="win-snip-bar" style="left:50%;transform:translateX(-50%);top:6px;align-items:center;">
            ${ico("snip", 16)}
            <span>▭</span><span>🪟</span><span>🖥</span><span>|</span>
            ${isRec ? '<span style="color:#F87171;font-weight:800;">● REC 00:04 • Snipping Tool</span>' : '<span style="color:#BAE6FD;font-weight:700;">Snipping Tool</span>'}
          </div>
          <div class="w11-snip-cutout ${active ? "" : "stage-ready"}"></div>
          ${tr === "result" ? `
            <div class="win-toast-pop" style="display:flex;align-items:center;gap:8px;border:1px solid #CBD5E1;">
              ${ico("snip", 22)}
              <div>
                <div style="font-size:0.73rem;font-weight:800;color:#0F172A;">${isRec ? "Video Captures papkasiga saqlandi!" : "Snipping Tool — Xotiraga nusxalandi"}</div>
                <div style="font-size:0.66rem;color:#475467;">Win + V yoki Ctrl + V bilan joylang</div>
              </div>
            </div>` : ""}
        </div>`;
    }

    if (sceneType === "multimonitor") {
      return `<div class="dual-mon-grid">
        <div class="mini-bezel-mon">
          <div class="mini-bezel-scr">
            <div style="background:rgba(255,255,255,.94);color:#0F172A;border-radius:7px;padding:8px 10px;width:90%;box-shadow:0 6px 16px rgba(0,0,0,.35);">
              <strong style="color:#0F4C9C;">1-Monitor (Asosiy)</strong>
              <div style="color:#475467;margin-top:3px;font-size:0.72rem;">${tr === "result" ? "Iş stoli 1 — Faol" : "Oyna hozir 1-ekranda"}</div>
            </div>
          </div>
          <div class="mini-bezel-stand"></div>
        </div>
        <div class="mini-bezel-mon" style="border-color:${tr === "result" ? "#38BDF8" : "#475569"};">
          <div class="mini-bezel-scr">
            <div style="background:${tr === "result" ? "#DCFCE7" : "rgba(248,250,252,.88)"};color:#0F172A;border:2px solid ${tr === "result" ? "#16A34A" : "transparent"};border-radius:7px;padding:8px 10px;width:90%;box-shadow:0 6px 16px rgba(0,0,0,.35);transition:all 340ms;">
              <strong style="color:#14532D;">2-Monitor / Proyektor</strong>
              <div style="color:#146C2E;margin-top:3px;font-weight:700;font-size:0.72rem;">${tr === "result" ? "✓ " + WU.esc(purp) : "HDMI / Simsiz ulangan"}</div>
            </div>
          </div>
          <div class="mini-bezel-stand"></div>
        </div>
      </div>`;
    }

    if (sceneType === "virtualdesktop") {
      return `<div style="display:flex;gap:12px;width:92%;justify-content:center;z-index:5;"><div style="flex:1;background:rgba(255,255,255,.95);border-radius:9px;padding:12px;box-shadow:0 8px 24px rgba(0,0,0,.3);font-size:0.78rem;"><strong>Iş stoli 1</strong><div style="color:#475467;margin-top:4px;">Dars / Word / PDF</div></div><div style="flex:1;background:${tr === "result" ? "#DBEAFE" : "rgba(255,255,255,.76)"};border:2px solid ${tr === "result" ? "#0067C0" : "#fff"};border-radius:9px;padding:12px;box-shadow:0 8px 24px rgba(0,0,0,.3);font-size:0.78rem;transform:${tr === "result" ? "translateY(-3px)" : "none"};transition:all 340ms;"><strong>Iş stoli 2</strong><div style="color:#0F4C9C;margin-top:4px;font-weight:700;">${tr === "result" ? "✓ Faol: " + WU.esc(purp) : "Yangi toza virtual stol"}</div></div></div>`;
    }

    if (sceneType === "accessibility") {
      if (cl.includes("ctrl + o")) return renderRunApplet("osk", purp);
      if (cl.includes("narrator") || cl.includes("ctrl + enter") || cl.includes("ctrl + n")) return renderRunApplet("narrator", purp);
      if (cl.includes("win + u")) return renderSettingsPage("easeofaccess-display", purp);
      return windowChrome("Magnifier — Ekran Lupasi", `<div style="transform:${tr === "result" && cmd.includes("+") ? "scale(1.22)" : "scale(1)"};transform-origin:center;transition:transform 320ms cubic-bezier(.16,1,.3,1);padding:10px;text-align:center;"><div style="font-weight:900;color:#0F4C9C;font-size:0.95rem;">${WU.esc(cmd)}</div><div style="font-size:0.78rem;margin-top:5px;">${tr === "result" ? "✓ " + WU.esc(purp) : "100% — Kattalaştirişga tayyor"}</div></div>`, "", "magnifier");
    }

    if (cl.includes("win + e") && tr === "result") {
      return renderSceneBody("explorer", item, step, termOut, typedSoFar);
    }

    const overlay = renderDesktopPanel(cmd, purp, tr);
    if (overlay) return overlay;

    if (item && item.id && item.id.startsWith("CH1-UNI")) {
      return renderUniversalEditor(item, tr);
    }

    if (item && item.id && item.id.startsWith("CH1-NAV")) {
      return windowChrome("Xususiyatlar oynasi (Klaviaturada boşqariş)", `<div style="font-size:0.74rem;border-bottom:1px solid #CBD5E1;padding-bottom:4px;margin-bottom:8px;background:${tr === "result" && (cl.includes("alt") || cl.includes("f10")) ? "#DBEAFE" : "transparent"};"><u>F</u>ayl &nbsp;&nbsp; <u>T</u>ahrir &nbsp;&nbsp; <u>K</u>öriş</div>
        <div class="win-list-row ${tr === "result" && cl.includes("space") ? "win-focus-ring" : ""}">${tr === "result" && cl.includes("space") ? "☑" : "☐"} Avtomatik saqlaşni yoqiş (Space)</div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:9px;"><span class="win-mock-btn ${tr === "result" && !cl.includes("esc") ? "win-focus-ring" : ""}" style="background:#0067C0;color:#fff;">OK (Enter)</span><span class="win-mock-btn ${tr === "result" && cl.includes("esc") ? "win-focus-ring" : ""}">Cancel (Esc)</span></div>`, "", "navdlg");
    }

    let winCls = "";
    if (tr === "result") {
      if (cl.includes("win + left")) winCls = "snap-left";
      else if (cl.includes("win + right")) winCls = "snap-right";
      else if (cl.includes("win + up")) winCls = "maximized";
      else if (cl.includes("win + d") || cl.includes("win + m") || cl.includes("win + down")) winCls = "minimized";
      else if (cl.includes("win + ,")) winCls = "peek";
    }
    return windowChrome(
      item && item.sectionTitle ? item.sectionTitle : "Windows 11 Iş stoli",
      `<div style="padding:10px;text-align:center;">
        <div style="font-family:var(--font-mono);font-size:1.05rem;font-weight:900;color:#0F4C9C;margin-bottom:6px;">${WU.esc(cmd)}</div>
        <div style="font-size:0.84rem;color:#334155;">${WU.esc(purp)}</div>
        ${tr === "result" ? `<div style="margin-top:8px;display:inline-block;padding:4px 12px;border-radius:999px;background:#EAF6EE;color:#146C2E;font-weight:800;font-size:0.75rem;">✓ Amal natijasi ekranda bajarildi</div>` : ""}
      </div>`,
      winCls,
      "desktopwin"
    );
  }

  function resolvePointerState(sceneType, item, curStep) {
    const targetPos = {
      "target-item": [20, 38],
      "result-area": [55, 52],
      "run-box": [22, 68],
      "run-input": [28, 73],
      "run-ok": [28, 84],
      "terminal-area": [46, 45],
      "terminal-input": [48, 44],
      "terminal-output": [50, 62],
      "kbd-hold": [34, 72],
      "kbd-tap": [58, 68],
      "touchpad-center": [32, 52],
      "touchpad-move": [64, 38],
      "stage-center": [50, 50],
    };
    let [px, py] = targetPos[curStep.pointerTarget] || [50, 50];
    const tr = curStep.transition || "ready";
    if (sceneType === "snipping") {
      if (tr === "ready" || tr === "hold") { px = 22; py = 26; }
      else { px = 77; py = 74; }
    }
    let cursorType = "arrow";
    if (tr === "typing" || curStep.pointerTarget === "run-input" || curStep.pointerTarget === "terminal-input") cursorType = "ibeam";
    else if (sceneType === "snipping" && (tr === "action" || tr === "result")) cursorType = "cross";
    else if (curStep.pointerTarget === "run-ok") cursorType = "hand";
    return { px, py, cursorType };
  }

  function formatOsdHtml(keys, tr, cmd) {
    if (keys && keys.length) {
      return keys.map((k) => `<span class="osd-kcap">${WU.esc(k === "Win" ? "⊞ Win" : (k === "Shift" ? "⇧ Shift" : k))}</span>`).join('<span class="osd-plus">+</span>');
    }
    if (tr === "enter") return '<span class="osd-kcap">↵ Enter</span>';
    if (tr === "typing") return '<span class="osd-kcap">Yozilmoqda…</span>';
    if (tr === "result" && cmd) return `<span>✓ ${WU.esc(cmd.length > 34 ? cmd.slice(0, 32) + "…" : cmd)}</span>`;
    return "";
  }

  function resolveSnapGhost(cmd, tr) {
    const cl = (cmd || "").toLowerCase();
    if (tr !== "hold" && tr !== "action") return "";
    if (cl.includes("win + left")) return "show-left";
    if (cl.includes("win + right")) return "show-right";
    if (cl.includes("win + up")) return "show-max";
    return "";
  }

  function buildScreenHtml(item, sceneSpec, termOut, stepIdx, typedSoFar) {
    const steps = (sceneSpec && sceneSpec.steps) || [];
    const curStep = steps[Math.max(0, Math.min(stepIdx || 0, steps.length - 1))] || {};
    const stype = (sceneSpec && sceneSpec.sceneType) || "desktop";
    const isWakeFlash = item && item.command && item.command.toLowerCase().includes("shift + b") && curStep.transition === "result";
    const ck = nowClock();

    const screenCls = ["win-screen"];
    if (stype === "lockscreen") screenCls.push("scene-lockscreen");
    else if (stype === "bsod") screenCls.push("scene-bsod");
    else if (stype === "winre") screenCls.push("scene-winre");
    else screenCls.push("scene-bloom");
    if (isWakeFlash) screenCls.push("win-flash-wake");

    const { px, py, cursorType } = resolvePointerState(stype, item, curStep);
    const osdInner = formatOsdHtml(curStep.keys, curStep.transition, item && item.command);
    const ghostCls = resolveSnapGhost(item && item.command, curStep.transition);

    const iconsCol = (stype !== "lockscreen" && stype !== "bsod" && stype !== "winre")
      ? `<div class="win-icons-col">
          <div class="win-icon" data-dico="pc">${ico("pc", 30)}<span>Bu kompyuter</span></div>
          <div class="win-icon" data-dico="folder">${ico("folder", 30)}<span>Sinov</span></div>
          <div class="win-icon" data-dico="doc">${ico("word", 28)}<span>Dars.docx</span></div>
          <div class="win-icon" data-dico="bin">${ico("bin", 30)}<span>Savat</span></div>
        </div>`
      : "";

    const trayLang = (curStep.transition === "result" && item && /space|alt \+ shift|ctrl \+ shift/i.test(item.command) && !/esc|enter|b/i.test(item.command)) ? "EN" : "UZ";

    return `
      <div class="${screenCls.join(" ")}" data-role="win-screen">
        <div class="win-desktop-area" data-role="desktop-area">
          ${iconsCol}
          <div class="win-snap-ghost ${ghostCls}" data-role="snap-ghost"></div>
          <div data-role="scene-layer" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;z-index:5;position:relative;">
            ${renderSceneBody(stype, item, curStep, termOut, typedSoFar)}
          </div>
          <div class="sim-ripple ${curStep.transition === "action" || curStep.transition === "enter" ? "fire" : ""}" data-role="ripple" style="left:${px}%;top:${py}%;"></div>
          <div class="sim-pointer" data-role="pointer" style="left:${px}%;top:${py}%;">${CURSORS[cursorType]}</div>
          <div class="win-ctx-menu hidden" data-role="stage-ctx"></div>
          <div class="w11-flyout hidden" data-role="interactive-flyout" style="z-index:32;"></div>
        </div>
        <div class="win-taskbar">
          <div class="win-tb-widget" data-tb="widgets" title="Vidjetlar (Win+W)">${ico("widgets", 19)}<span>8°C Ociq</span></div>
          <div class="win-tb-apps">
            <div class="win-tb-dot win-btn" data-tb="start" title="Start menyusi">${ico("start", 20)}</div>
            <div class="win-tb-search" data-tb="search" title="Qidiriş (Win+S)">${ico("search", 13)}<span>Qidiriş</span></div>
            <div class="win-tb-dot" data-tb="taskview" title="Task View (Win+Tab)">${ico("taskview", 18)}</div>
            <div class="win-tb-dot active-app" data-tb="explorer" title="File Explorer">${ico("explorer", 20)}</div>
            <div class="win-tb-dot" data-tb="edge" title="Microsoft Edge">${ico("edge", 20)}</div>
            <div class="win-tb-dot" data-tb="word" title="Microsoft Word">${ico("word", 19)}</div>
            <div class="win-tb-dot" data-tb="terminal" title="Windows Terminal">${ico("terminal", 20)}</div>
            <div class="win-tb-dot" data-tb="settings" title="Settings">${ico("settings", 19)}</div>
          </div>
          <div class="win-tb-tray" data-tb="tray" title="Quick Settings (Win+A)">
            <span style="font-size:0.62rem;opacity:.75;">⌃</span>
            <span data-role="tray-lang" style="padding:1px 5px;border-radius:4px;background:rgba(255,255,255,0.6);">${trayLang}</span>
            <span class="win-tray-icons">${ico("wifi", 14)}${ico("volume", 14)}${ico("battery", 16)}</span>
            <span class="win-tb-clock"><span data-role="clock-time">${ck.time}</span><br><small>${ck.date}</small></span>
          </div>
        </div>
      </div>`;
  }

  // Live 1.1s real-time telemetry ticker for Task Manager & Resource Monitor
  function ensureLiveTelemetry(container) {
    if (!container || container.dataset.telemetryBound === "1") return;
    container.dataset.telemetryBound = "1";
    let tick = 0;
    const iv = setInterval(() => {
      if (!document.body.contains(container)) {
        clearInterval(iv);
        return;
      }
      const cpuEl = container.querySelector('[data-telemetry="cpu"]');
      if (!cpuEl) return;
      tick += 1;
      const cpuVal = 12 + ((tick * 5 + 3) % 9);
      const diskVal = 1 + ((tick * 3) % 4);
      cpuEl.textContent = cpuVal + "%";
      const dEl = container.querySelector('[data-telemetry="disk"]');
      if (dEl) dEl.textContent = dEl.textContent.includes("MB") ? (1.1 + (tick % 5) * 0.3).toFixed(1) + " MB/s" : diskVal + "%";
      const p1 = container.querySelector('[data-telemetry="p1"]');
      if (p1) p1.textContent = (6.8 + (tick % 4) * 0.9).toFixed(1) + "%";
      const cpuSpark = container.querySelector('[data-spark="cpu"]');
      if (cpuSpark) {
        const ys = [25, 19, 23, 14, 18, 13, 21, 15, 17];
        const pts = [0, 24, 48, 72, 96, 120].map((x, i) => `${x},${ys[(i + tick) % ys.length]}`).join(" ");
        const poly = cpuSpark.querySelector('[data-role="sp-poly"]');
        const path = cpuSpark.querySelector('[data-role="sp-path"]');
        if (poly) poly.setAttribute("points", `0,34 ${pts} 120,34`);
        if (path) path.setAttribute("d", "M " + pts.split(" ").join(" L "));
      }
    }, 1100);
  }

  WU.ENGINE.stage = {
    renderAppletPreview(cmd, purp) {
      if ((cmd || "").toLowerCase().startsWith("ms-settings:")) return renderSettingsPage(cmd, purp);
      return renderRunApplet(cmd, purp);
    },

    updateTyped(container, text) {
      if (!container) return false;
      const el = container.querySelector('[data-role="live-typed"]');
      if (!el) return false;
      const inTerm = !!el.closest(".win-term-pre");
      if (inTerm) el.innerHTML = highlightCmdHtml(text);
      else el.textContent = text;
      return true;
    },

    updateTermOutput(container, text) {
      if (!container) return false;
      const el = container.querySelector('[data-role="live-term-out"]');
      if (!el) return false;
      el.style.display = "block";
      el.textContent = text;
      return true;
    },

    showLiveOsd(container, keysArr) {
      if (!container) return;
      const osd = container.querySelector('[data-role="key-osd"]');
      if (!osd) return;
      if (!keysArr || !keysArr.length) {
        osd.classList.remove("visible");
        return;
      }
      osd.innerHTML = formatOsdHtml(keysArr, "hold", "");
      osd.classList.add("visible");
    },

    render(container, item, sceneSpec, termOut, stepIdx, typedSoFar) {
      if (!container) return;
      const steps = (sceneSpec && sceneSpec.steps) || [];
      const clampedIdx = Math.max(0, Math.min(stepIdx || 0, steps.length - 1));
      const curStep = steps[clampedIdx] || {};
      const stype = (sceneSpec && sceneSpec.sceneType) || "desktop";
      const stageKey = `${(item && item.id) || "item"}::${stype}`;

      if (item && item.command && item.command.toLowerCase().includes("shift + b") && curStep.transition === "result") {
        if (WU.ENGINE.sound) WU.ENGINE.sound.gpuWakeBeep();
      }

      const existingShell = container.querySelector(".sim-stage-shell");

      // Fast path 1: Same step typing-only update -> zero DOM rebuild!
      if (existingShell && existingShell.dataset.stageKey === stageKey && existingShell.dataset.stepIdx === String(clampedIdx) && typedSoFar != null) {
        if (this.updateTyped(container, typedSoFar)) return;
      }

      // Fast path 2: Persistent DOM morphing across steps -> smooth 60fps bezier motion!
      if (existingShell && existingShell.dataset.stageKey === stageKey) {
        existingShell.dataset.stepIdx = String(clampedIdx);
        const winScreen = existingShell.querySelector('[data-role="win-screen"]');
        const isWakeFlash = item && item.command && item.command.toLowerCase().includes("shift + b") && curStep.transition === "result";
        if (winScreen) winScreen.classList.toggle("win-flash-wake", !!isWakeFlash);

        const { px, py, cursorType } = resolvePointerState(stype, item, curStep);
        const ptr = existingShell.querySelector('[data-role="pointer"]');
        if (ptr) {
          ptr.style.left = px + "%";
          ptr.style.top = py + "%";
          ptr.innerHTML = CURSORS[cursorType];
          if (curStep.transition === "action" || curStep.transition === "enter") {
            ptr.classList.add("is-clicking");
            setTimeout(() => ptr.classList.remove("is-clicking"), 190);
          }
        }

        const rip = existingShell.querySelector('[data-role="ripple"]');
        if (rip) {
          rip.style.left = px + "%";
          rip.style.top = py + "%";
          rip.classList.remove("fire");
          if (curStep.transition === "action" || curStep.transition === "enter") {
            void rip.offsetWidth;
            rip.classList.add("fire");
          }
        }

        const ghost = existingShell.querySelector('[data-role="snap-ghost"]');
        if (ghost) {
          ghost.className = "win-snap-ghost " + resolveSnapGhost(item && item.command, curStep.transition);
        }

        const osd = container.querySelector('[data-role="key-osd"]');
        const osdInner = formatOsdHtml(curStep.keys, curStep.transition, item && item.command);
        if (osd) {
          if (osdInner) {
            osd.innerHTML = osdInner;
            osd.classList.add("visible");
          } else {
            osd.classList.remove("visible");
          }
        }
        const hudBadge = container.querySelector('[data-role="hud-step-badge"]');
        const hudText = container.querySelector('[data-role="hud-step-text"]');
        if (hudBadge) hudBadge.textContent = `${clampedIdx + 1}/${steps.length || 1}-qadam`;
        if (hudText) hudText.textContent = curStep.caption || (item && item.purposeSimple) || "";

        const trayLangEl = existingShell.querySelector('[data-role="tray-lang"]');
        if (trayLangEl) {
          trayLangEl.textContent = (curStep.transition === "result" && item && /space|alt \+ shift|ctrl \+ shift/i.test(item.command) && !/esc|enter|b/i.test(item.command)) ? "EN" : "UZ";
        }

        const layer = existingShell.querySelector('[data-role="scene-layer"]');
        if (layer) {
          const newHtml = renderSceneBody(stype, item, curStep, termOut, typedSoFar);
          const oldWin = layer.querySelector('[data-role="win-main"]');
          const tmp = document.createElement("div");
          tmp.innerHTML = newHtml;
          const newWin = tmp.querySelector('[data-role="win-main"]');

          if (stype === "snipping" && layer.querySelector(".w11-snip-fullscreen") && tmp.querySelector(".w11-snip-fullscreen")) {
            // Morph snipping cutout smoothly!
            const oldCut = layer.querySelector(".w11-snip-cutout");
            const newCut = tmp.querySelector(".w11-snip-cutout");
            if (oldCut && newCut) oldCut.className = newCut.className;
            const fs = layer.querySelector(".w11-snip-fullscreen");
            const oldToast = fs.querySelector(".win-toast-pop");
            const newToast = tmp.querySelector(".win-toast-pop");
            if (newToast && !oldToast) {
              if (curStep.transition === "result") {
                const fl = document.createElement("div");
                fl.className = "win-shutter-flash";
                fs.appendChild(fl);
              }
              fs.appendChild(newToast);
            } else if (!newToast && oldToast) {
              oldToast.remove();
            }
          } else if (oldWin && newWin && oldWin.dataset.winKind === newWin.dataset.winKind) {
            oldWin.className = newWin.className;
            const oldTitle = oldWin.querySelector('[data-role="win-title-str"]');
            const newTitle = newWin.querySelector('[data-role="win-title-str"]');
            if (oldTitle && newTitle) oldTitle.textContent = newTitle.textContent;
            const oldBody = oldWin.querySelector('[data-role="win-body"]');
            const newBody = newWin.querySelector('[data-role="win-body"]');
            if (oldBody && newBody) oldBody.innerHTML = newBody.innerHTML;
          } else {
            layer.innerHTML = newHtml;
            const freshWin = layer.querySelector('[data-role="win-main"]');
            if (freshWin) freshWin.classList.add("win-enter-pop");
          }
        }
        ensureLiveTelemetry(container);
        return;
      }

      // Initial mount inside Nano Banana 3 photorealistic studio environment + non-overlapping Cinema HUD Bar
      const initOsd = formatOsdHtml(curStep.keys, curStep.transition, item && item.command);
      const initCap = curStep.caption || (item && item.purposeSimple) || "Tayyor";
      container.innerHTML = `
        <div class="sim-studio-env">
          <div class="sim-hud-bar" data-role="sim-hud-bar">
            <div class="sim-hud-step">
              <span class="sim-hud-badge" data-role="hud-step-badge">${clampedIdx + 1}/${steps.length || 1}-qadam</span>
              <span data-role="hud-step-text">${WU.esc(initCap)}</span>
            </div>
            <div class="sim-hud-right">
              <div class="win-key-osd ${initOsd ? "visible" : ""}" data-role="key-osd">${initOsd}</div>
              <button type="button" class="sim-wall-btn" data-act="toggle-4k-wall" title="4K Windows 11 fonini almaştiriş">4K Fon ⟳</button>
            </div>
          </div>
          <div class="sim-stage-shell" data-stage-key="${WU.esc(stageKey)}" data-step-idx="${clampedIdx}">
            <div class="mon-webcam"></div>
            ${buildScreenHtml(item, sceneSpec, termOut, clampedIdx, typedSoFar)}
            <div class="mon-chin">
              <span class="mon-brand">MEHNATKAŞ</span>
              <span class="mon-led" title="Quvvat indikatori"></span>
            </div>
            <div class="mon-desk-glow"></div>
          </div>
        </div>`;
      ensureLiveTelemetry(container);
    },

    bindInteractive(container, hudCtrl) {
      if (!container || container.dataset.interactiveBound === "1") return;
      container.dataset.interactiveBound = "1";

      container.addEventListener("contextmenu", (e) => {
        const scr = container.querySelector('[data-role="desktop-area"]');
        const ctx = container.querySelector('[data-role="stage-ctx"]');
        if (!scr || !ctx) return;
        e.preventDefault();
        if (WU.ENGINE.sound) WU.ENGINE.sound.mouseDown(2);
        if (hudCtrl) { hudCtrl.press(2, true); setTimeout(() => hudCtrl.press(2, false), 180); }
        const r = scr.getBoundingClientRect();
        ctx.innerHTML = `
          <div class="win-ctx-item" data-cact="view"><span>Köriş (View) ▸</span></div>
          <div class="win-ctx-item" data-cact="sort"><span>Saralaş (Sort by) ▸</span></div>
          <div class="win-ctx-item" data-cact="refresh"><span>Yangilaş (Refresh)</span><span class="ctx-k">F5</span></div>
          <div class="win-ctx-sep"></div>
          <div class="win-ctx-item" data-cact="wall"><span>Fon rasmini almaştiriş (4K)</span></div>
          <div class="win-ctx-item" data-cact="term"><span>Terminal’da ociş</span></div>
          <div class="win-ctx-item" data-cact="disp"><span>Display settings</span></div>`;
        ctx.style.left = Math.max(8, Math.min(r.width - 205, e.clientX - r.left)) + "px";
        ctx.style.top = Math.max(8, Math.min(r.height - 175, e.clientY - r.top)) + "px";
        ctx.classList.remove("hidden");
      });

      let dragWin = null, startX = 0, startY = 0, origDx = 0, origDy = 0;

      container.addEventListener("mousedown", (e) => {
        const ctx = container.querySelector('[data-role="stage-ctx"]');
        const cItem = e.target.closest && e.target.closest("[data-cact]");
        if (cItem) {
          const act = cItem.dataset.cact;
          if (act === "wall") {
            const ws = container.querySelector('[data-role="win-screen"]');
            if (ws) ws.classList.toggle("wall-alt-bloom");
          }
          if (ctx) ctx.classList.add("hidden");
          return;
        }
        if (ctx && !ctx.contains(e.target)) ctx.classList.add("hidden");

        const wbtn = e.target.closest && e.target.closest("[data-wact]");
        if (wbtn) {
          const win = wbtn.closest('[data-role="win-main"]');
          if (win) {
            const act = wbtn.dataset.wact;
            if (act === "max") win.classList.toggle("maximized");
            else if (act === "min") { win.classList.toggle("minimized"); setTimeout(() => win.classList.remove("minimized"), 1100); }
            else if (act === "close") { win.style.opacity = "0"; setTimeout(() => { win.style.opacity = "1"; }, 950); }
          }
          return;
        }

        const tb = e.target.closest && e.target.closest('[data-role="win-titlebar"]');
        if (tb && e.button === 0) {
          const win = tb.closest('[data-role="win-main"]');
          if (win && !win.classList.contains("maximized")) {
            dragWin = win;
            startX = e.clientX;
            startY = e.clientY;
            origDx = parseFloat(win.dataset.dx || "0");
            origDy = parseFloat(win.dataset.dy || "0");
            win.style.transition = "none";
          }
        }
      });

      window.addEventListener("mousemove", (e) => {
        if (!dragWin) return;
        const nx = Math.max(-140, Math.min(140, origDx + (e.clientX - startX)));
        const ny = Math.max(-60, Math.min(70, origDy + (e.clientY - startY)));
        dragWin.dataset.dx = String(nx);
        dragWin.dataset.dy = String(ny);
        dragWin.style.transform = `translate(${nx}px, ${ny}px)`;
      });

      window.addEventListener("mouseup", () => {
        if (dragWin) {
          dragWin.style.transition = "";
          dragWin = null;
        }
      });

      container.addEventListener("click", (e) => {
        const wallBtn = e.target.closest && e.target.closest('[data-act="toggle-4k-wall"]');
        if (wallBtn) {
          const ws = container.querySelector('[data-role="win-screen"]');
          if (ws) ws.classList.toggle("wall-alt-bloom");
          return;
        }
        const fly = container.querySelector('[data-role="interactive-flyout"]');
        const tbBtn = e.target.closest && e.target.closest("[data-tb]");
        if (tbBtn && fly) {
          const kind = tbBtn.dataset.tb;
          if (fly.dataset.openKind === kind && !fly.classList.contains("hidden")) {
            fly.classList.add("hidden");
            return;
          }
          fly.dataset.openKind = kind;
          fly.className = "w11-flyout";
          if (kind === "start") {
            fly.classList.add("fly-center");
            fly.innerHTML = renderStartFlyoutHtml();
          } else if (kind === "search") {
            fly.classList.add("fly-center");
            fly.innerHTML = `<div style="font-size:0.76rem;padding:5px 10px;border:1.8px solid #0067C0;border-radius:999px;background:#fff;display:flex;align-items:center;gap:6px;">${ico("search", 14)} Windows Qidiriş…</div>`;
          } else if (kind === "tray") {
            fly.classList.add("fly-right");
            fly.innerHTML = `<div style="font-size:0.74rem;font-weight:800;margin-bottom:6px;">Quick Settings</div><div class="win-panel-grid"><div class="win-qs-tile on">Wi-Fi</div><div class="win-qs-tile on">Bluetooth</div><div class="win-qs-tile">Night light</div></div>`;
          } else if (kind === "widgets") {
            fly.classList.add("fly-left");
            fly.innerHTML = `<strong>Andijon +8°C</strong><div style="font-size:0.72rem;margin-top:4px;">Ociq havo • MEHNATKAŞ yangiliklari</div>`;
          } else {
            const win = container.querySelector('[data-role="win-main"]');
            if (win) { win.classList.remove("minimized"); win.style.opacity = "1"; }
            fly.classList.add("hidden");
            return;
          }
          fly.classList.remove("hidden");
          return;
        }
        if (fly && !fly.contains(e.target)) fly.classList.add("hidden");

        const icoEl = e.target.closest && e.target.closest("[data-dico]");
        if (icoEl) {
          container.querySelectorAll("[data-dico]").forEach((x) => x.classList.remove("selected"));
          icoEl.classList.add("selected");
        }
      });
    },

    renderBeforeAfter(item, sceneSpec, termOut) {
      let it = item, sc = sceneSpec, out = termOut;
      if (!sceneSpec && item && item.steps) { sc = item; it = null; out = ""; }
      const steps = (sc && sc.steps) || [];
      const scrBefore = it ? buildScreenHtml(it, sc, out, 0, null) : "";
      const scrAfter = it ? buildScreenHtml(it, sc, out, Math.max(0, steps.length - 1), null) : "";
      const miniBefore = it ? `<div class="ba-viewport"><div class="ba-scale">${scrBefore}</div></div>` : "";
      const miniAfter = it ? `<div class="ba-viewport"><div class="ba-scale">${scrAfter}</div></div>` : "";

      return `
        <div data-role="ba-root">
          <div class="ba-header-bar">
            <span class="text-xs fw-bold text-soft">OLDIN VA KEYIN SOLIŞTIRIŞ</span>
            ${it ? `<div class="flex gap-2">
              <button type="button" class="btn btn-xs btn-primary" data-ba-mode="split">Yonma-yon</button>
              <button type="button" class="btn btn-xs" data-ba-mode="wipe">◄═●═► Surgili (Jonli)</button>
            </div>` : ""}
          </div>
          <div class="before-after-grid" data-role="ba-split" style="margin-top:0;">
            <div class="ba-card">
              <div class="ba-label">Oldin (Boşlanğic holat)</div>
              ${miniBefore}
              <div class="text-sm mt-2">${WU.esc((sc && sc.beforeState) || "—")}</div>
            </div>
            <div class="ba-card after">
              <div class="ba-label">Keyin (Yakuniy natija)</div>
              ${miniAfter}
              <div class="text-sm mt-2">${WU.esc((sc && sc.afterState) || "—")}</div>
            </div>
          </div>
          ${it ? `
          <div class="hidden" data-role="ba-wipe">
            <div class="ba-wipe-wrap">
              <div class="ba-wipe-after">${scrAfter}</div>
              <div class="ba-wipe-before" data-role="wipe-clip">${scrBefore}</div>
              <span class="ba-wipe-tag tag-old">◀ Oldin</span>
              <span class="ba-wipe-tag tag-new">Keyin ▶</span>
              <div class="ba-wipe-divider" data-role="wipe-div"><div class="ba-wipe-knob">⇄</div></div>
              <input type="range" class="ba-wipe-range" data-role="wipe-range" min="5" max="95" value="50" aria-label="Oldin va Keyin surgisi" />
            </div>
          </div>` : ""}
        </div>
      `;
    },

    bindBeforeAfter(container) {
      if (!container) return;
      const root = container.querySelector('[data-role="ba-root"]');
      if (!root) return;
      const splitEl = root.querySelector('[data-role="ba-split"]');
      const wipeEl = root.querySelector('[data-role="ba-wipe"]');
      const range = root.querySelector('[data-role="wipe-range"]');
      const clip = root.querySelector('[data-role="wipe-clip"]');
      const div = root.querySelector('[data-role="wipe-div"]');

      root.querySelectorAll("[data-ba-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const m = btn.dataset.baMode;
          root.querySelectorAll("[data-ba-mode]").forEach((b) => b.classList.toggle("btn-primary", b === btn));
          if (splitEl) splitEl.classList.toggle("hidden", m === "wipe");
          if (wipeEl) wipeEl.classList.toggle("hidden", m !== "wipe");
        });
      });

      if (range && clip && div) {
        range.addEventListener("input", () => {
          const v = Number(range.value);
          clip.style.clipPath = `inset(0 ${100 - v}% 0 0)`;
          div.style.left = v + "%";
        });
      }

      // Dynamic 16:9 edge-to-edge scaling for Before/After mini viewports at any device width
      const viewports = Array.from(root.querySelectorAll(".ba-viewport"));
      function syncBaScale() {
        viewports.forEach((vp) => {
          const w = vp.clientWidth;
          if (w > 20) vp.style.setProperty("--ba-s", (w / 760).toFixed(4));
        });
      }
      syncBaScale();
      if ("ResizeObserver" in window && viewports.length) {
        const ro = new ResizeObserver(syncBaScale);
        viewports.forEach((vp) => ro.observe(vp));
      } else {
        setTimeout(syncBaScale, 120);
      }
    },
  };
})();
