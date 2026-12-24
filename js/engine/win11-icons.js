/* ═══════════════════════════════════════════════════════════════════════════
   Windows Ustasi — Authentic Windows 11 Fluent Multi-Color SVG Icon System
   Replaces all flat system emojis inside the Windows 11 simulator with
   crisp multi-stop Fluent 3D vector icons and Segoe-style tray glyphs.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  const WU = window.WinUstasi;

  const ICONS = {
    start: (s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <defs>
        <linearGradient id="w11s1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#50E6FF"/><stop offset="100%" stop-color="#0078D4"/></linearGradient>
        <linearGradient id="w11s2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#29B6F6"/><stop offset="100%" stop-color="#005A9E"/></linearGradient>
      </defs>
      <rect x="2" y="2" width="9.1" height="9.1" rx="1.6" fill="url(#w11s1)"/>
      <rect x="12.9" y="2" width="9.1" height="9.1" rx="1.6" fill="#28A8EA"/>
      <rect x="2" y="12.9" width="9.1" height="9.1" rx="1.6" fill="#0078D4"/>
      <rect x="12.9" y="12.9" width="9.1" height="9.1" rx="1.6" fill="url(#w11s2)"/>
    </svg>`,

    search: (s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" style="display:block;flex-shrink:0;">
      <circle cx="10.5" cy="10.5" r="6.5" stroke="#0284C7" stroke-width="2.2"/>
      <path d="M15.5 15.5L20.5 20.5" stroke="#0369A1" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,

    taskview: (s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" style="display:block;flex-shrink:0;">
      <rect x="3" y="6" width="12" height="12" rx="2.2" fill="#94A3B8" fill-opacity="0.45" stroke="#475569" stroke-width="1.6"/>
      <rect x="8.5" y="4" width="12.5" height="12.5" rx="2.2" fill="#38BDF8" fill-opacity="0.3" stroke="#0284C7" stroke-width="1.8"/>
    </svg>`,

    widgets: (s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <circle cx="9" cy="9" r="4.5" fill="#FBBF24"/>
      <path d="M8.5 18.5h8.2a3.8 3.8 0 0 0 .4-7.58A5.2 5.2 0 0 0 7.2 9.8a3.6 3.6 0 0 0 1.3 8.7z" fill="#E0F2FE" stroke="#38BDF8" stroke-width="1.2"/>
    </svg>`,

    explorer: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <path d="M2.5 7.2A2.2 2.2 0 0 1 4.7 5h6.1l2.3 2.4h10.2a2.2 2.2 0 0 1 2.2 2.2v11.6a2.2 2.2 0 0 1-2.2 2.2H4.7a2.2 2.2 0 0 1-2.2-2.2V7.2z" fill="#D97706"/>
      <path d="M2.5 10.2h23v11a2.2 2.2 0 0 1-2.2 2.2H4.7a2.2 2.2 0 0 1-2.2-2.2v-11z" fill="#FBBF24"/>
      <rect x="7.5" y="13.5" width="13" height="4.2" rx="1.2" fill="#0284C7"/>
      <rect x="9.5" y="15" width="9" height="1.3" rx="0.6" fill="#BAE6FD"/>
    </svg>`,

    folder: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <path d="M2.5 7.5A2.2 2.2 0 0 1 4.7 5.3h6l2.3 2.3h10.3a2.2 2.2 0 0 1 2.2 2.2v11.4a2.2 2.2 0 0 1-2.2 2.2H4.7a2.2 2.2 0 0 1-2.2-2.2V7.5z" fill="#EA580C" fill-opacity="0.85"/>
      <path d="M2.5 10.4h23v10.8a2.2 2.2 0 0 1-2.2 2.2H4.7a2.2 2.2 0 0 1-2.2-2.2V10.4z" fill="#FBBF24"/>
      <path d="M2.5 10.4h23v2H2.5z" fill="#FDE68A" fill-opacity="0.6"/>
    </svg>`,

    edge: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <defs>
        <linearGradient id="edg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34D399"/><stop offset="55%" stop-color="#0EA5E9"/><stop offset="100%" stop-color="#1D4ED8"/></linearGradient>
      </defs>
      <circle cx="14" cy="14" r="11.2" fill="url(#edg1)"/>
      <path d="M7.5 16.5c.8-4.5 4.8-7.2 9.2-6.2 2.8.6 4.7 2.8 4.6 5.2-.1 2.1-1.9 3.6-4 3.4-1.7-.2-2.9-1.5-2.6-3 .2-1.1 1.2-1.8 2.3-1.6" fill="none" stroke="#ECFEFF" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,

    chrome: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <circle cx="14" cy="14" r="11" fill="#FBBC05"/>
      <path d="M5.2 7.5A11 11 0 0 1 23.8 9H14a5 5 0 0 0-4.3 2.5L5.2 7.5z" fill="#EA4335"/>
      <path d="M13.2 25A11 11 0 0 1 4.5 8.5l4.8 8.2A5 5 0 0 0 14 19l-.8 6z" fill="#34A853"/>
      <circle cx="14" cy="14" r="5" fill="#fff"/><circle cx="14" cy="14" r="3.8" fill="#4285F4"/>
    </svg>`,

    terminal: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="2.5" y="4" width="23" height="20" rx="3.2" fill="#0F172A" stroke="#475569" stroke-width="1.4"/>
      <path d="M2.5 7.2A3.2 3.2 0 0 1 5.7 4h16.6a3.2 3.2 0 0 1 3.2 3.2v1.6H2.5V7.2z" fill="#334155"/>
      <path d="M7.5 12.2l3.8 3-3.8 3" fill="none" stroke="#38BDF8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="13.5" y1="18.2" x2="19.5" y2="18.2" stroke="#E2E8F0" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,

    cmd: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="2.5" y="4" width="23" height="20" rx="3" fill="#090D16" stroke="#475569" stroke-width="1.4"/>
      <rect x="2.5" y="4" width="23" height="4.4" rx="2" fill="#CBD5E1"/>
      <text x="6" y="18.5" font-family="Consolas,monospace" font-size="8.8" font-weight="900" fill="#22C55E">C:\&gt;_</text>
    </svg>`,

    powershell: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="2.5" y="4" width="23" height="20" rx="3.2" fill="#012456" stroke="#38BDF8" stroke-width="1.4"/>
      <path d="M7.5 11.5l4.5 3.5-4.5 3.5" fill="none" stroke="#F8FAFC" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="13.8" y1="18.5" x2="20" y2="18.5" stroke="#38BDF8" stroke-width="2.3" stroke-linecap="round"/>
    </svg>`,

    settings: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <circle cx="14" cy="14" r="9.2" fill="none" stroke="#64748B" stroke-width="3.6" stroke-dasharray="3.6 2.2"/>
      <circle cx="14" cy="14" r="7.8" fill="#94A3B8" stroke="#475569" stroke-width="1.2"/>
      <circle cx="14" cy="14" r="3.8" fill="#0284C7" stroke="#E0F2FE" stroke-width="1.4"/>
    </svg>`,

    taskmgr: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="2.5" y="4" width="23" height="20" rx="3.2" fill="#0F172A" stroke="#0D9488" stroke-width="1.6"/>
      <path d="M5.5 16.5h4l2.2-5.5 3.2 9 2.6-6 1.8 2.5h3.2" fill="none" stroke="#2DD4BF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    control: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="2.5" y="4" width="23" height="20" rx="3.4" fill="#0284C7"/>
      <line x1="7" y1="10" x2="21" y2="10" stroke="#BAE6FD" stroke-width="2" stroke-linecap="round"/>
      <circle cx="11" cy="10" r="2.2" fill="#fff"/>
      <line x1="7" y1="14.5" x2="21" y2="14.5" stroke="#BAE6FD" stroke-width="2" stroke-linecap="round"/>
      <circle cx="17" cy="14.5" r="2.2" fill="#fff"/>
      <line x1="7" y1="19" x2="21" y2="19" stroke="#BAE6FD" stroke-width="2" stroke-linecap="round"/>
      <circle cx="12.5" cy="19" r="2.2" fill="#fff"/>
    </svg>`,

    pc: (s) => `<svg viewBox="0 0 32 32" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="3" y="4" width="26" height="17.5" rx="2.4" fill="#0F172A" stroke="#CBD5E1" stroke-width="1.5"/>
      <rect x="4.8" y="5.8" width="22.4" height="13.8" rx="1.2" fill="#0284C7"/>
      <path d="M5 19.5l9-8 6 4.5 7.2-6v9.5z" fill="#38BDF8" fill-opacity="0.55"/>
      <rect x="12.5" y="21.5" width="7" height="3.8" fill="#94A3B8"/>
      <rect x="9" y="25.3" width="14" height="2.2" rx="1" fill="#CBD5E1"/>
    </svg>`,

    drive: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="2.5" y="8" width="23" height="12" rx="2.6" fill="#CBD5E1" stroke="#64748B" stroke-width="1.4"/>
      <rect x="4.5" y="13.5" width="19" height="4.2" rx="1.4" fill="#334155"/>
      <circle cx="20.5" cy="15.6" r="1.4" fill="#22C55E"/>
      <rect x="6.5" y="14.9" width="9" height="1.4" rx="0.7" fill="#38BDF8"/>
    </svg>`,

    bin: (s) => `<svg viewBox="0 0 32 32" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <path d="M8 9h16l-1.4 18a2.2 2.2 0 0 1-2.2 2H11.6a2.2 2.2 0 0 1-2.2-2L8 9z" fill="#E2E8F0" fill-opacity="0.88" stroke="#94A3B8" stroke-width="1.4"/>
      <rect x="6.5" y="6.5" width="19" height="2.6" rx="1.2" fill="#94A3B8"/>
      <rect x="12.5" y="4.5" width="7" height="2.2" rx="1" fill="#64748B"/>
      <line x1="12.5" y1="13" x2="13" y2="24" stroke="#64748B" stroke-width="1.4" stroke-linecap="round"/>
      <line x1="16" y1="13" x2="16" y2="24" stroke="#64748B" stroke-width="1.4" stroke-linecap="round"/>
      <line x1="19.5" y1="13" x2="19" y2="24" stroke="#64748B" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`,

    word: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="6" y="3" width="18" height="22" rx="2.4" fill="#2563EB"/>
      <path d="M6 9h18v6H6z" fill="#1D4ED8"/><path d="M6 15h18v7.6A2.4 2.4 0 0 1 21.6 25H8.4A2.4 2.4 0 0 1 6 22.6V15z" fill="#1E3A8A"/>
      <rect x="2.5" y="7.5" width="13" height="13" rx="2.2" fill="#1D4ED8" stroke="#93C5FD" stroke-width="0.9"/>
      <text x="9" y="17.2" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="9.2" font-weight="900" fill="#fff">W</text>
    </svg>`,

    doc: (s) => ICONS.word(s),

    excel: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="6" y="3" width="18" height="22" rx="2.4" fill="#22C55E"/>
      <path d="M6 9h18v6H6z" fill="#16A34A"/><path d="M6 15h18v7.6A2.4 2.4 0 0 1 21.6 25H8.4A2.4 2.4 0 0 1 6 22.6V15z" fill="#14532D"/>
      <rect x="2.5" y="7.5" width="13" height="13" rx="2.2" fill="#15803D" stroke="#86EFAC" stroke-width="0.9"/>
      <text x="9" y="17.2" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="9.2" font-weight="900" fill="#fff">X</text>
    </svg>`,

    powerpoint: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <circle cx="15.5" cy="14" r="10.5" fill="#F97316"/>
      <path d="M15.5 3.5A10.5 10.5 0 0 1 26 14H15.5V3.5z" fill="#FB923C"/>
      <rect x="2.5" y="7.5" width="13" height="13" rx="2.2" fill="#C2410C" stroke="#FDBA74" stroke-width="0.9"/>
      <text x="9" y="17.2" text-anchor="middle" font-family="Segoe UI,sans-serif" font-size="9.2" font-weight="900" fill="#fff">P</text>
    </svg>`,

    vscode: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="2.5" y="3.5" width="23" height="21" rx="4" fill="#0F172A"/>
      <path d="M19.5 6.5L11 14l8.5 7.5 3-1.5V8l-3-1.5zM6.5 11.2L11 14l-4.5 2.8-1.5-1V12.2l1.5-1z" fill="#38BDF8"/>
    </svg>`,

    notepad: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="5" y="3.5" width="18" height="21.5" rx="2.2" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.4"/>
      <rect x="5" y="3.5" width="18" height="4.5" rx="1.8" fill="#0284C7"/>
      <line x1="8.5" y1="12" x2="19.5" y2="12" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="8.5" y1="16" x2="19.5" y2="16" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="8.5" y1="20" x2="15.5" y2="20" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`,

    paint: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <path d="M14 4a10 10 0 1 0 0 20 2.5 2.5 0 0 0 2.2-3.7c-.5-.9.2-2.1 1.3-2.1h2A4.5 4.5 0 0 0 24 13.7C24 8.3 19.5 4 14 4z" fill="#FDE68A" stroke="#D97706" stroke-width="1.4"/>
      <circle cx="9.5" cy="11.5" r="2" fill="#EF4444"/><circle cx="14" cy="8.8" r="2" fill="#3B82F6"/><circle cx="18.2" cy="11.2" r="2" fill="#10B981"/><circle cx="9.8" cy="16.5" r="2" fill="#8B5CF6"/>
    </svg>`,

    calc: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="5" y="3" width="18" height="22" rx="2.6" fill="#334155"/>
      <rect x="7.5" y="5.5" width="13" height="5" rx="1.2" fill="#BAE6FD"/>
      <circle cx="9.5" cy="14.5" r="1.4" fill="#E2E8F0"/><circle cx="14" cy="14.5" r="1.4" fill="#E2E8F0"/><circle cx="18.5" cy="14.5" r="1.4" fill="#38BDF8"/>
      <circle cx="9.5" cy="19.5" r="1.4" fill="#E2E8F0"/><circle cx="14" cy="19.5" r="1.4" fill="#E2E8F0"/><circle cx="18.5" cy="19.5" r="1.4" fill="#38BDF8"/>
    </svg>`,

    snip: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="3" y="4" width="22" height="20" rx="3.4" fill="#1E293B" stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="3 2"/>
      <circle cx="10" cy="18" r="2.6" fill="none" stroke="#F87171" stroke-width="1.8"/>
      <circle cx="18" cy="18" r="2.6" fill="none" stroke="#F87171" stroke-width="1.8"/>
      <path d="M11.8 16.2L19 8.5M16.2 16.2L9 8.5" stroke="#F8FAFC" stroke-width="1.9" stroke-linecap="round"/>
    </svg>`,

    shield: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <path d="M14 3l9 3.6v6.8c0 5.8-3.8 10.6-9 12.1-5.2-1.5-9-6.3-9-12.1V6.6L14 3z" fill="#0284C7" stroke="#BAE6FD" stroke-width="1.3"/>
      <path d="M10 14.2l2.7 2.8 5.5-5.6" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    regedit: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="4" y="13" width="9" height="9" rx="1.5" fill="#0284C7" stroke="#BAE6FD" stroke-width="1.1"/>
      <rect x="14.5" y="14" width="8.5" height="8.5" rx="1.5" fill="#0369A1" stroke="#BAE6FD" stroke-width="1.1"/>
      <rect x="10.5" y="4.5" width="8.5" height="8.5" rx="1.5" fill="#38BDF8" stroke="#fff" stroke-width="1.1"/>
    </svg>`,

    run: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="5" y="5" width="19" height="17" rx="2.6" fill="#EFF6FF" stroke="#0284C7" stroke-width="1.8"/>
      <rect x="5" y="5" width="19" height="4.2" rx="1.6" fill="#0284C7"/>
      <path d="M2 14h8M3.5 18h5.5" stroke="#38BDF8" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

    youtube: (s) => `<svg viewBox="0 0 28 28" width="${s}" height="${s}" style="display:block;flex-shrink:0;">
      <rect x="2.5" y="5.5" width="23" height="17" rx="4.5" fill="#DC2626"/>
      <polygon points="11.5,10 11.5,18 18.5,14" fill="#fff"/>
    </svg>`,

    wifi: (s) => `<svg viewBox="0 0 20 20" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" style="display:block;">
      <path d="M2.5 7.5a11 11 0 0 1 15 0"/><path d="M5.3 10.6a7 7 0 0 1 9.4 0"/><path d="M8.2 13.7a3 3 0 0 1 3.6 0"/><circle cx="10" cy="16.4" r="1.1" fill="currentColor" stroke="none"/>
    </svg>`,

    volume: (s) => `<svg viewBox="0 0 20 20" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="display:block;">
      <polygon points="3,7.5 6.8,7.5 11,4 11,16 6.8,12.5 3,12.5" fill="currentColor" fill-opacity="0.2"/>
      <path d="M13.8 7.2a4 4 0 0 1 0 5.6"/><path d="M16.2 4.8a7.4 7.4 0 0 1 0 10.4"/>
    </svg>`,

    battery: (s) => `<svg viewBox="0 0 22 16" width="${s}" height="${Math.round(s * 0.78)}" fill="none" style="display:block;">
      <rect x="1.5" y="3" width="16.5" height="10" rx="2.2" stroke="currentColor" stroke-width="1.6"/>
      <rect x="3.5" y="5" width="11.5" height="6" rx="1" fill="#16A34A"/>
      <rect x="19" y="5.8" width="1.8" height="4.4" rx="0.8" fill="currentColor"/>
    </svg>`,

    power: (s) => `<svg viewBox="0 0 20 20" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" style="display:block;">
      <line x1="10" y1="2.8" x2="10" y2="10"/><path d="M5.6 5.4a6.8 6.8 0 1 0 8.8 0"/>
    </svg>`,
  };

  WU.ENGINE.w11Icons = {
    get(name, size) {
      const fn = ICONS[name] || ICONS.pc;
      return fn(size || 18);
    },
    forWindow(title, extraCls, size) {
      const s = size || 17;
      const tl = (title || "").toLowerCase();
      if (extraCls && extraCls.includes("ps-win")) return ICONS.powershell(s);
      if (tl.includes("windows terminal")) return ICONS.terminal(s);
      if (extraCls && extraCls.includes("dark-win") && (tl.includes("command") || tl.includes("cmd") || tl.includes("darslik"))) return ICONS.cmd(s);
      if (tl.includes("code")) return ICONS.vscode(s);
      if (tl.includes("explorer") || tl.includes("temp") || tl.includes("god mode")) return ICONS.explorer(s);
      if (tl.includes("word") || tl.includes("hujjat") || tl.includes("muharrir")) return ICONS.word(s);
      if (tl.includes("excel")) return ICONS.excel(s);
      if (tl.includes("powerpoint")) return ICONS.powerpoint(s);
      if (tl.includes("youtube")) return ICONS.youtube(s);
      if (tl.includes("chrome")) return ICONS.chrome(s);
      if (tl.includes("brauzer") || tl.includes("edge") || tl.includes("inprivate")) return ICONS.edge(s);
      if (tl.includes("settings")) return ICONS.settings(s);
      if (tl.includes("control panel") || tl.includes("properties") || tl.includes("options") || tl.includes("date and time") || tl.includes("network and sharing")) return ICONS.control(s);
      if (tl.includes("task manager") || tl.includes("resource") || tl.includes("reliability")) return ICONS.taskmgr(s);
      if (tl.includes("registry")) return ICONS.regedit(s);
      if (tl.includes("security") || tl.includes("malicious") || tl.includes("firewall") || tl.includes("uac")) return ICONS.shield(s);
      if (tl.includes("snipping")) return ICONS.snip(s);
      if (tl.includes("notepad")) return ICONS.notepad(s);
      if (tl.includes("paint")) return ICONS.paint(s);
      if (tl.includes("calculator")) return ICONS.calc(s);
      if (tl.includes("disk") || tl.includes("cleanup")) return ICONS.drive(s);
      if (tl.includes("run ")) return ICONS.run(s);
      return ICONS.start(s);
    },
  };
})();
