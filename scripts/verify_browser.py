# -*- coding: utf-8 -*-
"""
Headless Microsoft Edge DOM, Hardware Integration & Screenshot QA verifier
for "Windows Ustasi" (New Uzbek Alphabet + MEHNATKAŞ logos + Realistic Windows 11).
Uses an isolated temporary user-data-dir in scratch/ (never touches user profile).
"""
from __future__ import annotations

import subprocess
import sys
import urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
BASE = "http://localhost:8080/"
SCRATCH = Path(r"C:\Users\azizb\.gemini\antigravity\brain\08ebba01-b689-49fa-9784-fc8c62df7dba\scratch")
PROFILE = SCRATCH / "edge_qa_v9"
SHOTS = SCRATCH / "screenshots_v9"
PROFILE.mkdir(parents=True, exist_ok=True)
SHOTS.mkdir(parents=True, exist_ok=True)

ROUTES_TO_ASSERT = [
    ("#/", ["577", "100%", "Windows Ustasi", "MEHNATKA"]),
    ("#/book/2", ["MUNDARIJA", "ŞARTLI BELGILAR", "2 / 36", "QR kod", "azizbekce.github.io/MasterOfWindows"]),
    ("#/book/3", ["KLAVIATURA KOMBINATSIYALARI", "Win + E", "Animatsiyani köriş"]),
    ("#/book/12", ["WIN + R BUYRUQLARI", "%temp%", "perfmon /rel"]),
    ("#/book/25", ["Şaxsiy qaydlar", "CMD amaliy zanjirlari"]),
    ("#/book/35", ["TOP 20 MASLAHAT", "CH6-TOP-20"]),
    ("#/lab/CH1-BAS-06", ["Win + Shift + S", "Batafsil sekin", "ba-viewport", "Snipping"]),
    ("#/lab/CH1-BAS-06?mode=practice", ["Xavfsiz simulyatsiya qalqoni", "vkbd", "Tozalaş", "hw-mouse-hud"]),
    ("#/lab/CH1-MOU-06?mode=practice", ["3D Interaktiv sicqonca", "Topşiriq:", "hw-mouse-svg"]),
    ("#/lab/CH1-W11-06?mode=practice", ["Shift", "3D Interaktiv sicqonca"]),
    ("#/lab/CH1-TPD-06?mode=practice", ["Precision Touchpad", "tp-laptop-screen", "3 barmoq: Qidiriş"]),
    ("#/lab/CH2-SAFE-01?mode=practice", ["WinRE bosqici", "Shift + Restart"]),
    ("#/lab/CH2-CLN-05?mode=view", ["Task Manager", "CPU", "RAM"]),
    ("#/lab/CH2-SET-13?mode=view", ["MEHNATKAŞ-PC", "logo-mehnatkash-horizontal"]),
    ("#/lab/CH3-PRC-08?mode=practice", ["sc query state= all", "Qayta boşlaş", "Bekor qiliş"]),
    ("#/lab/CH3-FIL-26?mode=practice", ["XAVFLI!", "Tuşundim, xavfsiz demoda köraman"]),
    ("#/lab/CH3-WIF-02?mode=practice", ["Maxfiylik himoyasi — Bajariş bloklangan", "••••••••••••"]),
    ("#/lab/CH4-SCR-05?mode=practice", ["term-script-input", "Ctrl + C (Töxtatiş)"]),
    ("#/lab/CH4-SCR-06?mode=practice", ["Ovozni eşitib köriş", "term-script-input"]),
    ("#/lab/CH5-SCN-01?mode=practice", ["Şu qadamni sinaş", "ipconfig"]),
    ("#/lab/CH6-TOP-20?mode=practice", ["winget upgrade --all", "term-sandbox"]),
    ("#/practice", ["Kartockalar", "Moslaştiriş", "Tartibga soliş"]),
    ("#/practice?tab=exercises", ["topşiriq:", "bajariş"]),
    ("#/troubleshooting", ["18 ta real ssenariy", "Oylik profilaktika", "checklisti"]),
    ("#/win10-11", ["Windows 10 / 11", "ESU"]),
    ("#/worksheets?ch=kbd", ["Klaviatura maşq varaqasi"]),
    ("#/worksheets?ch=1", ["1-bölim iş varaqasi", "Buyruq / Kombinatsiya"]),
    ("#/pdf", ["Raqamli PDF yuklab oliş", "Cop etiş PDF"]),
    ("#/coverage", ["Qamrov röyxati", "577"]),
    ("#/progress", ["Özlaştiriş holati", "TUŞUNILDI"]),
]

SCREENSHOTS = [
    ("home_desktop.png", "#/", "1366,860"),
    ("book_page3.png", "#/book/3", "1366,860"),
    ("lab_shortcut_view.png", "#/lab/CH1-BAS-06?mode=view", "1366,860"),
    ("lab_shortcut_practice.png", "#/lab/CH1-BAS-06?mode=practice", "1366,860"),
    ("lab_mouse_practice.png", "#/lab/CH1-MOU-03?mode=practice", "1366,860"),
    ("lab_touchpad_practice.png", "#/lab/CH1-TPD-06?mode=practice", "1366,860"),
    ("lab_taskmgr_view.png", "#/lab/CH2-CLN-05?mode=view", "1366,860"),
    ("lab_cmd_practice.png", "#/lab/CH3-PRC-08?mode=practice", "1366,860"),
    ("lab_secret_blocked.png", "#/lab/CH3-WIF-02?mode=practice", "1366,860"),
    ("lab_lockscreen_view.png", "#/lab/CH1-BAS-03?mode=view", "1366,860"),
    ("lab_youtube_view.png", "#/lab/CH1-BRW-14?mode=view", "1366,860"),
]


def ensure_server():
    try:
        with urllib.request.urlopen(BASE, timeout=3) as r:
            return r.status == 200
    except Exception:
        return False


def dump_dom(url: str) -> str:
    res = subprocess.run(
        [
            EDGE, "--headless=new", "--disable-gpu", "--no-first-run",
            f"--user-data-dir={PROFILE}", "--virtual-time-budget=3000", "--dump-dom", url,
        ],
        capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=30,
    )
    return res.stdout or ""


def take_screenshot(out_file: Path, url: str, win_size: str):
    subprocess.run(
        [
            EDGE, "--headless=new", "--disable-gpu", "--no-first-run",
            f"--user-data-dir={PROFILE}", f"--window-size={win_size}",
            "--virtual-time-budget=3000", f"--screenshot={out_file}", url,
        ],
        capture_output=True, timeout=30,
    )


def main():
    if not ensure_server():
        print("ERROR: http://localhost:8080 is not running!")
        sys.exit(1)

    failures = []
    print("=== HEADLESS EDGE DOM CHECKS (28 ROUTES) ===")
    for route, markers in ROUTES_TO_ASSERT:
        dom = dump_dom(BASE + route)
        missing = [m for m in markers if m not in dom]
        if 'class="badge-id"' in dom:
            missing.append("FORBIDDEN_VISIBLE_BADGE_ID")
        if "Yuklanmoqda…" in dom and len(dom) < 12000:
            missing.append("APP_STUCK_LOADING")
        if missing:
            print(f"  FAIL {route} -> missing: {missing}")
            failures.append((route, missing))
        else:
            print(f"  PASS {route} ({len(dom)} chars)")

    print("\n=== SCREENSHOT CAPTURE (9 DESKTOP) ===")
    for fname, route, size in SCREENSHOTS:
        out = SHOTS / fname
        take_screenshot(out, BASE + route, size)
        ok = out.exists() and out.stat().st_size > 5000
        print(f"  {'OK' if ok else 'FAIL'} {fname} ({out.stat().st_size if out.exists() else 0} bytes)")
        if not ok:
            failures.append((fname, ["SCREENSHOT_EMPTY"]))

    if failures:
        print(f"\nQA FAILED ({len(failures)} issues):")
        for f in failures:
            print("  -", f)
        sys.exit(1)
    print("\nALL 28 ROUTE DOM CHECKS & 9 SCREENSHOTS PASSED!")


if __name__ == "__main__":
    main()
