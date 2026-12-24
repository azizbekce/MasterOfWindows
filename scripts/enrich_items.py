# -*- coding: utf-8 -*-
"""
Deep educational enrichment pipeline for "Windows Ustasi".
Reads data/raw-book.json and emits:
  - data/book-full.json
  - data/coverage.json
  - docs/QAMROV_ROYXATI.md
  - js/data/book-pages.js
  - js/data/book-items.js
  - js/data/book-extras.js
  - js/data/sim-outputs.js
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

from uzbek_alphabet import to_new_uzbek_prose

ROOT = Path(__file__).resolve().parent.parent
RAW_PATH = ROOT / "data" / "raw-book.json"
DATA_DIR = ROOT / "data"
DOCS_DIR = ROOT / "docs"
JSDATA_DIR = ROOT / "js" / "data"

DATA_DIR.mkdir(parents=True, exist_ok=True)
DOCS_DIR.mkdir(parents=True, exist_ok=True)
JSDATA_DIR.mkdir(parents=True, exist_ok=True)

# ── Sensitive / Secret items (NEVER execute extraction in Practice Mode B!) ────
SENSITIVE_IDS = {
    "CH3-WIF-02",  # netsh wlan show profile name="WiFiNomi" key=clear
    "CH4-CIM-08",  # (Get-CimInstance SoftwareLicensingService).OA3xOriginalProductKey
    "CH3-ACT-04",  # slmgr.vbs /ipk XXXXX-...
    "CH3-USR-08",  # net user Username * /add
    "CH5-SCN-02",  # Wi-Fi parolini ko‘rish va ulanish muammolari
    "CH5-SCN-14",  # Windows paroli esdan chiqdi
    "CH6-TOP-17",  # Top 17: netsh wlan show profile ... key=clear
}

# ── Honest Book-Confirmed Mnemonic Map ────────────────────────────────────────
# ONLY contains mappings where the English word appears VERBATIM in the book row!
BOOK_CONFIRMED_LETTERS = {
    "e": ("E", "Explorer"),
    "d": ("D", "Desktop"),
    "l": ("L", "Lock"),
    "r": ("R", "Run"),
    "s": ("S", "Search / Save / Screenshot"),
    "c": ("C", "Copy"),
    "n": ("N", "New"),
    "o": ("O", "Open"),
    "f": ("F", "Find"),
    "p": ("P", "Print / Projector / Preview"),
    "b": ("B", "Bold / Bookmarks"),
    "i": ("I", "Italic"),
    "u": ("U", "Up"),
    "m": ("M", "Mute"),
}

# ── Exact Source-Backed Uncertainty Notes ─────────────────────────────────────
UNCERTAINTY_MAP = {
    "CH1-BAS-19": "Manbada Windows 10/11 dagi Taskbar/Peek sozlamasiga bog‘liq ekani ko‘rsatilgan — ba’zi qurilmalarda oldindan yoqilmagan bo‘lishi mumkin.",
    "CH1-BAS-25": "Manbada sozlamada Alt+Shift va Ctrl+Shift dan faqat bittasi faol bo‘lishi, Win+Space esa doim ishlashi qayd etilgan.",
    "CH1-BAS-28": "Manbada noutbuklarda ko‘pincha Fn+Pause yoki Win+I → About ishlatilishi aytilgan (tugma joylashuvi modelga qarab farq qiladi).",
    "CH1-SCR-03": "Manbada Windows 11 da PrtSc bosilganda Snipping Tool ochilishi mumkinligi qayd etilgan (sozlamaga bog‘liq).",
    "CH1-TPD-SET": "Manbada tez o‘chirish tugmasi modelga qarab Fn+F5/F6/F7/F9 deb berilgan va jestlar ‘Precision Touchpad’ drayveriga bog‘liq ekani yozilgan.",
    "CH1-FN-01": "Manbada F-tugmalar rejimi noutbuk modeliga qarab farq qilishi qayd etilgan.",
    "CH2-SYS-01": "Manbada yangi Windows 11 da mrt vositasi ba’zan mavjud bo‘lmasligi qayd etilgan.",
    "CH2-MSC-08": "Manbada Windows Home tahririda odatda yo‘qligi (Pro/Enterprise/Edu da borligi) ko‘rsatilgan.",
    "CH2-MSC-09": "Manbada Windows Home tahririda odatda yo‘qligi (Pro/Enterprise/Edu da borligi) ko‘rsatilgan.",
    "CH2-MSC-10": "Manbada Windows Home tahririda odatda yo‘qligi (Pro/Enterprise/Edu da borligi) ko‘rsatilgan.",
    "CH2-APP-06": "Manbada Windows Terminal [W11 yoki Terminal o‘rnatilgan bo‘lsa] ishlashi qayd etilgan.",
    "CH2-APP-08": "Manbada dastur oldindan o‘rnatilgan bo‘lishi shartligi qayd etilgan.",
    "CH2-APP-09": "Manbada Google Chrome o‘rnatilgan bo‘lishi shartligi qayd etilgan.",
    "CH2-APP-10": "Manbada Microsoft Office o‘rnatilgan bo‘lishi shartligi qayd etilgan.",
    "CH2-APP-11": "Manbada Microsoft Office o‘rnatilgan bo‘lishi shartligi qayd etilgan.",
    "CH2-APP-12": "Manbada Microsoft Office o‘rnatilgan bo‘lishi shartligi qayd etilgan.",
    "CH2-PWR-04": "Manbada gibernatsiya (Hibernate) yoqiq bo‘lsagina ishlashi qayd etilgan.",
    "CH3-INF-02": "Manbada ushbu filtr inglizcha Windows da ishlashi qayd etilgan (boshqa tildagi Windows da ‘OS’ nomi farq qilishi mumkin).",
    "CH3-USR-10": "Manbada ruscha Windows da guruh nomi ‘Администраторы’ ekani qayd etilgan.",
    "CH3-USR-11": "Manbada ruscha Windows da guruh nomi ‘Администраторы’ ekani qayd etilgan.",
    "CH3-NET-08": "Manbada ICMP yopiq bo‘lsa ping javob bermasligi mumkinligi qayd etilgan.",
    "CH3-NET-17": "Manbada virtual adapter yoki Random MAC sababli zavod MAC manzili bo‘lmasligi mumkinligi qayd etilgan.",
    "CH3-BOT-03": "Manbada /s S: /f UEFI faqat tanlangan bo‘limni yozishi va UEFI firmware yozuvini o‘zi yaratmasligi alohida ogohlantirilgan.",
    "CH3-DSK-11": "Manbada SSD wear-leveling sababli barcha fizik blok o‘chishi kafolatlanmasligi qayd etilgan.",
    "CH4-CIM-14": "Manbada ‘Healthy’ chiqsa ham diskda muammo yo‘qligi kafolatlanmasligi alohida qayd etilgan.",
    "CH4-WNG-01": "Manbada eski Windows 10/LTSC da winget bo‘lmasligi, Microsoft Store dan ‘App Installer’ o‘rnatish kerakligi qayd etilgan.",
    "CH4-WNG-04": "Manbada winget tanimagan yoki versiyasi aniqlanmagan paketlar ro‘yxatda ko‘rinmasligi mumkinligi qayd etilgan.",
    "CH4-SCR-06": "Manbada bu skript Windows PowerShell 5.1 da ishlashi va inglizcha talaffuzda o‘qishi qayd etilgan.",
    "CH4-RCP-06": "Manbada tashqi internet servisiga (wttr.in / ifconfig.me) bog‘liq ekani qayd etilgan.",
    "CH5-SCN-04": "Manbada ‘cleanmgr /sageset:1’ va ‘cleanmgr /sagerun:1’ chuqur tozalash qadami qisqa eslatilgan; natija tizim fayllariga qarab farq qiladi.",
    "CH6-TOP-18": "Manbada ‘Healthy’ holati disk nosoz emasligini kafolatlamasligi alohida qayd etilgan.",
    "CH6-TOP-20": "Manbada ayrim paketlar o‘tkazib yuborilishi, xato berishi yoki tasdiq talab qilishi mumkinligi qayd etilgan.",
}

# ── OS/Browser Reserved Shortcuts (must NOT fire real system combos) ──────────
RESERVED_TOKENS = ("Win", "Alt + Tab", "Alt + F4", "Ctrl + Alt + Del", "Ctrl + Shift + Esc", "Ctrl + W", "Ctrl + T", "Ctrl + N", "Ctrl + Shift + T", "Ctrl + Shift + N", "Ctrl + Shift + W", "Ctrl + Shift + Delete", "Ctrl + F4", "F11", "F12", "Ctrl + R", "Ctrl + H", "Ctrl + J", "Ctrl + L", "Alt + Esc")


def clean_purpose_sentence(item: dict) -> str:
    p = (item.get("purpose") or "").strip()
    e = (item.get("explanation") or "").strip()
    # Pick concise first sentence
    base = p if p and len(p) <= 130 else (e.split(".")[0].strip() if e else p)
    base = re.sub(r"^(Ehtiyot!|XAVFLI!|Siri!)\s*", "", base, flags=re.I).strip()
    if not base.endswith((".", "!", "?")):
        base += "."
    return base


def extract_version_info(item: dict) -> dict:
    txt = f"{item.get('command','')} {item.get('purpose','')} {item.get('explanation','')} {item.get('sourceOriginal','')}"
    info = {"windows": "both", "badge": "Win 10 / 11", "editionNote": "", "diffNote": ""}
    if "[W11 22H2+" in txt:
        info.update({"windows": "win11-22h2", "badge": "Win 11 22H2+", "diffNote": "Snipping Tool v11.2307+ (Windows 11 22H2+) talab qiladi."})
    elif item["id"].startswith("CH1-W11") and item["id"] != "CH1-W11-02":
        info.update({"windows": "win11", "badge": "Faqat Win 11", "diffNote": "Windows 11 ga xos funksiya [W11]."})
    elif "[W11]" in txt or "[W11 /" in txt:
        info.update({"windows": "win11", "badge": "Win 11 [W11]", "diffNote": "Windows 11 da mavjud yoki asosiy farqli ko‘rinishda [W11]."})
    if "Win10 da Action Center" in txt:
        info.update({"windows": "both", "badge": "Win 11 / Win 10 farqi", "diffNote": "Windows 11 da Quick Settings; Windows 10 da Action Center ochiladi."})
    elif "Win10: Devices → Touchpad" in txt:
        info["diffNote"] = "Windows 11: Bluetooth & devices → Touchpad; Windows 10: Devices → Touchpad."
    elif "Win11 da Snipping Tool" in txt:
        info["diffNote"] = "Windows 11 da PrtSc tugmasi sozlamaga qarab Snipping Tool ni ochishi mumkin."
    elif "Win10/11 da Taskbar/Peek" in txt:
        info["diffNote"] = "Windows 10 va 11 da Taskbar/Peek sozlamasiga bog‘liq."
    elif "eski W10/LTSC" in txt:
        info["diffNote"] = "Eski Windows 10 / LTSC da winget bo‘lmasligi mumkin — Microsoft Store dan ‘App Installer’ o‘rnating."
    elif "wmic" in txt.lower():
        info["diffNote"] = "Eski wmic buyrug‘i Windows 11 yangi versiyalarida olib tashlangan; o‘rniga Get-CimInstance ishlatiladi."
    if "Pro/Enterprise/Edu" in txt or "Home da odatda yo‘q" in txt:
        info["editionNote"] = "Home tahririda odatda yo‘q (Pro / Enterprise / Edu)"
    return info


def requires_admin(item: dict) -> bool:
    txt = f"{item.get('command','')} {item.get('purpose','')} {item.get('explanation','')} {item.get('sectionTitle','')}"
    if item["id"] in ("CH1-BAS-24", "CH6-TOP-06"):
        return True
    if "oddily hisobda ham" in txt.lower() or "oddiy hisobda ham" in txt.lower():
        return False
    if "o‘zgartirish uchun Admin" in txt or "özgartiriş ucun Admin" in txt:
        pass
    if re.search(r"\(Admin|\bAdmin kerak\b|Admin CMD|Admin sifatida|PowerShell Admin|Administrator huquqi|/rl highest", txt):
        if item["id"] in ("CH3-ACT-01", "CH3-ACT-02", "CH3-ACT-03"):
            return False
        if ("o‘zgartirish uchun Admin" in txt or "özgartiriş ucun Admin" in txt) and item["id"] in ("CH3-ACT-01", "CH3-ACT-02", "CH3-ACT-03"):
            return False
        return True
    return False


# ── Scene Type & Input Location Resolver ──────────────────────────────────────
def resolve_scene(item: dict) -> tuple[str, str]:
    tt = item["tableType"]
    iid = item["id"]
    sec = (item.get("sectionTitle") or "").lower()
    cmd = item.get("command", "")
    cl = cmd.lower()

    if tt == "mouse":
        return "mousepad", "Sichqoncha va Ish stoli / Fayl oynasi"
    if tt == "touchpad":
        return "touchpad", "Noutbuk touchpad (sensorli panel)"
    if tt == "winr":
        if "shell:" in cl:
            return "explorer", "Win + R → Buyruq maydoni"
        if "ms-settings:" in cl:
            return "settings", "Win + R → Buyruq maydoni"
        if "safe mode" in cl:
            return "winre", "Start → Quvvat → Shift + Restart"
        if any(x in cl for x in ("cmd /k", "cmd /c")):
            return "cmd", "Win + R → Buyruq maydoni"
        if "regedit" in cl:
            return "regedit", "Win + R → Buyruq maydoni"
        if "devmgmt" in cl:
            return "devmgmt", "Win + R → Buyruq maydoni"
        if "diskmgmt" in cl:
            return "diskmgmt", "Win + R → Buyruq maydoni"
        if "services.msc" in cl or "wf.msc" in cl:
            return "services", "Win + R → Buyruq maydoni"
        if "taskmgr" in cl or "resmon" in cl or "perfmon" in cl:
            return "taskmgr", "Win + R → Buyruq maydoni"
        if ".cpl" in cl or "control" in cl:
            return "controlpanel", "Win + R → Buyruq maydoni"
        return "run", "Win + R → Buyruq maydoni"
    if tt == "cmd":
        if any(x in cl for x in ("bootrec", "bcdboot")):
            return "winre", "WinRE / Admin CMD"
        if "reg " in cl:
            return "regedit", "CMD (Buyruqlar qatori)"
        return "cmd", "CMD (Win + R → cmd)"
    if tt == "powershell":
        return "powershell", "PowerShell (Win + X → Terminal)"
    if tt == "winget":
        return "powershell", "Windows Terminal / PowerShell"
    if tt == "compare":
        return "terminal", "CMD va PowerShell oynalari"
    if tt == "script":
        if ".bat" in sec or "matrix" in sec or "tozalash" in sec:
            return "cmd", "Bloknot (.bat) → CMD"
        return "powershell", "PowerShell oynasi"
    if tt == "scenario":
        if iid in ("CH5-SCN-13",):
            return "bsod", "Tizim tiklash / Diagnostika"
        if iid in ("CH5-SCN-16",):
            return "winre", "WinRE tiklash muhiti"
        if iid in ("CH5-SCN-18",):
            return "multimonitor", "Ikkinchi monitor / Proyektor"
        if iid in ("CH5-SCN-01", "CH5-SCN-02", "CH5-SCN-06", "CH5-SCN-11"):
            return "cmd", "CMD / Sozlamalar"
        if iid in ("CH5-SCN-03", "CH5-SCN-04", "CH5-SCN-10"):
            return "powershell", "Task Manager / PowerShell / Win + R"
        return "settings", "Win + R / Sozlamalar"
    if tt == "maintenance":
        return "settings", "Profilaktika tartibi"
    if tt == "checklist":
        return "powershell", "Xarid / Diagnostika tekshiruvi"
    if tt == "top20":
        if any(x in cl for x in ("dism", "netsh", "taskkill", "powercfg", "up (")):
            return "cmd", "CMD / PowerShell"
        if "get-physicaldisk" in cl or "winget" in cl:
            return "powershell", "PowerShell / Terminal"
        if "ctrl + t" in cl:
            return "browser", "Brauzer"
        if "win + shift + s" in cl or "win + v" in cl:
            return "snipping", "Ish stoli / Istalgan oyna"
        if "ctrl + shift + esc" in cl:
            return "taskmgr", "Istalgan oyna"
        return "desktop", "Klaviatura / Ish stoli"
    # Chapter 1 & 4 shortcut sections
    if "explorer" in sec or "fayllar" in sec:
        return "explorer", "File Explorer oynasi"
    if "formatlash" in sec or "formatlaş" in sec or "matn ichida" in sec or "matn icida" in sec:
        return "word", "Word / Docs / Matn muharriri"
    if "brauzer" in sec or "youtube" in sec:
        return "youtube" if ("youtube" in cl or iid in ("CH1-BRW-19", "CH1-BRW-20", "CH1-BRW-21", "CH1-BRW-22")) else "browser", "Brauzer (Chrome / Edge / Firefox)"
    if "skrinshot" in sec or "skrinşot" in sec or re.search(r"\bwin\s*\+\s*shift\s*\+\s*[sr]\b", cl):
        return "snipping", "Ekran / Game Bar"
    if "qulaylik" in sec:
        return "accessibility", "Klaviatura / Qulaylik vositalari"
    if "virtual" in cl or iid in ("CH1-BAS-11", "CH1-BAS-12", "CH1-BAS-13", "CH1-BAS-14"):
        return "virtualdesktop", "Iş stoli / Virtual iş stollari"
    if re.search(r"\bwin\s*\+\s*p\b", cl) or "ikkinci monitor" in cl or "ikkinchi monitor" in cl or iid in ("CH1-WIN-04", "CH1-BAS-15"):
        return "multimonitor", "Ikki monitor / Proyektor"
    if iid == "CH1-BAS-28":
        return "settings", "Klaviatura / System → About"
    if re.search(r"\bwin\s*\+\s*l\b", cl):
        return "lockscreen", "Iş stoli"
    if "task manager" in sec or iid in ("CH1-WIN-15", "CH1-WIN-16"):
        return "taskmgr", "Istalgan oyna"
    if iid.startswith("CH4-TRM"):
        return "terminal", "Windows Terminal / PowerToys"
    return "desktop", "Klaviatura / Iş stoli"


# ── Key Parser ────────────────────────────────────────────────────────────────
CANONICAL_MAP = {
    "del": "Delete",
    "delete": "Delete",
    "esc": "Esc",
    "escape": "Esc",
    "ctrl": "Ctrl",
    "control": "Ctrl",
    "win": "Win",
    "alt": "Alt",
    "shift": "Shift",
    "fn": "Fn",
    "probel": "Space",
    "space": "Space",
    "plyus": "=",
    "plus": "=",
    "+": "=",
    "minus": "-",
    "-": "-",
    ">": ".",
    "<": ",",
    "prtsc": "PrtSc",
    "pause": "Pause",
    "menu": "Menu",
    "tab": "Tab",
    "enter": "Enter",
    "backspace": "Backspace",
    "home": "Home",
    "end": "End",
    "up": "Up",
    "down": "Down",
    "left": "Left",
    "right": "Right",
}

def _canon_tok(tok: str) -> str:
    t = tok.strip()
    low = t.lower()
    if low in CANONICAL_MAP:
        return CANONICAL_MAP[low]
    if re.match(r"^f\d{1,2}$", low):
        return t.upper()
    if len(t) == 1:
        return t.upper()
    return t

def parse_keys_from_combo(combo: str) -> dict:
    # Strip parenthetical hints
    c = re.sub(r"\([^)]*\)", "", combo).strip()
    # Replace symbols/words into clean key labels (supports both old & new Uzbek spellings)
    c = c.replace("↑", "Up").replace("↓", "Down").replace("←", "Left").replace("→", "Right")
    for w_old in ("Öng klik", "O‘ng klik", "O'ng klik"):
        c = c.replace(w_old, "RightClick")
    for w_old in ("Ğildirak klik", "G‘ildirak klik", "G'ildirak klik"):
        c = c.replace(w_old, "MiddleClick")
    for w_old in ("sicqonca", "sichqoncha", "siçqonça"):
        c = c.replace(w_old, "Click")
    for w_old in ("ğildirak", "g‘ildirak", "g'ildirak"):
        c = c.replace(w_old, "Wheel")
    c = c.replace("Probel", "Space").replace("Plyus", "+").replace("Minus", "-")

    # Handle explicit sequence arrows like "Win + D -> Alt + F4 -> Enter"
    if " → " in c:
        seq_parts = [p.strip() for p in c.split("→") if p.strip()]
        seq_keys = []
        for sp in seq_parts:
            grp = [_canon_tok(k) for k in re.split(r"\s*\+\s*", sp) if k.strip()]
            if grp:
                seq_keys.append(grp)
        os_res = any(tok in combo for tok in RESERVED_TOKENS)
        return {"hold": [], "tap": "", "sequence": seq_keys, "keys": [k for g in seq_keys for k in g], "osReserved": os_res}

    # Handle literal '+' key like "Win + +" or "Alt + Shift + +"
    tmp = c.replace("+ +", "+ PLUS").replace("+ -", "+ MINUS")
    raw_tokens = [tok.strip() for tok in re.split(r"\s*\+\s*", tmp) if tok.strip()]
    tokens = []
    for t in raw_tokens:
        if t == "PLUS":
            tokens.append("=")
        elif t == "MINUS":
            tokens.append("-")
        elif t in ("1–8", "1-9", "1–9"):
            tokens.append("1")
        elif t == "F1–F12":
            tokens.append("F2")
        elif t in ("tagi chizilgan harf", "tagi cizilgan harf", "tagi çizilgan harf"):
            tokens.append("F")
        elif t == "Number":
            tokens.append("1")
        elif t == "F5–F9":
            tokens.append("F7")
        else:
            tokens.append(_canon_tok(t))

    hold = []
    tap = ""
    mods = {"Win", "Ctrl", "Shift", "Alt", "Fn"}
    if len(tokens) > 1:
        for i, tok in enumerate(tokens):
            if tok in mods and i < len(tokens) - 1:
                hold.append(tok)
            elif i == len(tokens) - 1:
                tap = tok
            else:
                hold.append(tok)
    elif len(tokens) == 1:
        tap = tokens[0]

    os_res = any(tok in combo for tok in RESERVED_TOKENS)
    return {"hold": hold, "tap": tap, "sequence": [], "keys": tokens, "osReserved": os_res}


# ── Exact Mouse & Touchpad Target Maps ────────────────────────────────────────
MOUSE_ACTION_MAP = {
    "CH1-MOU-01": "click",
    "CH1-MOU-02": "dblclick",
    "CH1-MOU-03": "rightclick",
    "CH1-MOU-04": "drag",
    "CH1-MOU-05": "scroll",
    "CH1-MOU-06": "middle_link",
    "CH1-MOU-07": "autoscroll",
    "CH1-MOU-08": "ctrl_wheel",
}

TOUCHPAD_GESTURE_MAP = {
    "CH1-TPD-01": "1tap",
    "CH1-TPD-02": "1drag",
    "CH1-TPD-03": "2tap",
    "CH1-TPD-04": "2scroll",
    "CH1-TPD-05": "2pinch",
    "CH1-TPD-06": "3up",
    "CH1-TPD-07": "3down",
    "CH1-TPD-08": "3side",
    "CH1-TPD-09": "3tap",
    "CH1-TPD-10": "4side",
}

# Hybrid modifier + mouse combos (cannot be done on keyboard alone)
HYBRID_KEYMOUSE_MAP = {
    "CH1-W11-06": ("Shift", "rightclick", "Shift tugmasini ushlab turib faylga o‘ng tugma bosing — to‘liq kontekst menyu [W11] ochiladi."),
    "CH1-EXP-03": ("Ctrl", "click", "Ctrl tugmasini ushlab turib kerakli fayllarni bittalab bosing."),
    "CH1-EXP-04": ("Shift", "click", "1-faylni tanlang, so‘ng Shift ushlab turib oxirgi faylni bosing — oralig‘i tanlanadi."),
    "CH1-EXP-08": ("Ctrl", "wheel", "Ctrl tugmasini ushlab turib sichqoncha g‘ildiragini aylantiring — ikonka o‘lchami o‘zgaradi."),
}

# Concrete runnable commands for CH3-TRM items & special guides
CONCRETE_CMD_OVERRIDES = {
    "CH3-TRM-01": ("dir /?", "any_help"),
    "CH3-TRM-06": ("ipconfig | clip", "any_clip"),
    "CH3-TRM-07": ('systeminfo > "%userprofile%\\info.txt"', "any_redirect"),
    "CH6-TOP-19": ('taskkill /f /fi "status eq not responding"', ""),
    "CH6-TOP-20": ("winget upgrade --all", ""),
}

# ── Variant Definitions for Paired/Compound Rows ──────────────────────────────
# Tuple format: (label, command, desc) OR dict with optional mode/sceneType/extra keys
EXPLICIT_VARIANTS = {
    "CH1-MOU-02": [
        {"label": "2 marta bosish (Double-click)", "cmd": "Double-click", "desc": "Faylni ochadi yoki matnda bitta so‘zni belgilaydi.", "mode": "mouse", "expectedMouseAction": "dblclick"},
        {"label": "3 marta bosish (Triple-click)", "cmd": "Triple-click", "desc": "Matnda butun xatboshini belgilaydi.", "mode": "mouse", "expectedMouseAction": "tripleclick"},
    ],
    "CH1-MOU-04": [
        {"label": "Sudrash (Drag & Drop)", "cmd": "Drag & Drop", "desc": "Bitta diskda faylni ko‘chiradi, boshqa diskda nusxalaydi.", "mode": "mouse", "expectedMouseAction": "drag"},
        {"label": "Ctrl + Sudrash", "cmd": "Ctrl + Drag & Drop", "desc": "Qaysi disk bo‘lishidan qat’i nazar doim nusxa oladi.", "mode": "keymouse", "requiredMod": "Ctrl", "mouseAction": "drag"},
    ],
    "CH1-MOU-06": [
        {"label": "Havolada G‘ildirak klik", "cmd": "Middle-click (havola)", "desc": "Havolani yangi bo‘limda (Tab) ochadi.", "mode": "mouse", "expectedMouseAction": "middle_link"},
        {"label": "Tab ustida G‘ildirak klik", "cmd": "Middle-click (tab)", "desc": "Tabni X tugmasisiz tez yopadi.", "mode": "mouse", "expectedMouseAction": "middle_tab"},
    ],
    "CH1-MOU-08": [
        {"label": "Ctrl + G‘ildirak", "cmd": "Ctrl + Wheel", "desc": "Ekran/sahifa masshtabini kattalashtiradi yoki kichraytiradi.", "mode": "keymouse", "requiredMod": "Ctrl", "mouseAction": "wheel"},
        {"label": "Shift + G‘ildirak", "cmd": "Shift + Wheel", "desc": "Jadval yoki sahifani yonga (gorizontal) suradi.", "mode": "keymouse", "requiredMod": "Shift", "mouseAction": "wheel"},
    ],
    "CH1-BAS-08": [("Win + .", "Win + .", "Emoji va belgilar panelini ochadi."), ("Win + ;", "Win + ;", "Xuddi shu Emoji va belgilar panelini ochadi.")],
    "CH1-BAS-13": [("Chapga (Left)", "Win + Ctrl + Left", "Chapdagi virtual ish stoliga o‘tadi."), ("O‘ngga (Right)", "Win + Ctrl + Right", "O‘ngdagi virtual ish stoliga o‘tadi.")],
    "CH1-BAS-25": [("Alt + Shift", "Alt + Shift", "Klaviatura tilini keyingi tilga almashtiradi (agar sozlamada faol bo‘lsa)."), ("Ctrl + Shift", "Ctrl + Shift", "Klaviatura tilini keyingi tilga almashtiradi (agar sozlamada faol bo‘lsa).")],
    "CH1-WIN-03": [("Chapga (Left)", "Win + Left", "Oynani ekranning chap yarmiga tekis joylaydi."), ("O‘ngga (Right)", "Win + Right", "Oynani ekranning o‘ng yarmiga tekis joylaydi.")],
    "CH1-WIN-04": [("Chap monitorga", "Win + Shift + Left", "Faol oynani chapdagi monitorga o‘tkazadi."), ("O‘ng monitorga", "Win + Shift + Right", "Faol oynani o‘ngdagi monitorga o‘tkazadi.")],
    "CH1-NAV-03": [
        ("Yuqoriga (↑)", "Up", "Ro‘yxat yoki menyuda bir qator yuqoriga yuradi."),
        ("Pastga (↓)", "Down", "Ro‘yxat yoki menyuda bir qator pastga yuradi."),
        ("Chapga (←)", "Left", "Menyu yoki jadvalda chapga yuradi."),
        ("O‘ngga (→)", "Right", "Menyu yoki jadvalda o‘ngga yuradi."),
    ],
    "CH1-NAV-07": [("Shift + F10", "Shift + F10", "Kontekst (o‘ng klik) menyusini ochadi."), ("Menu tugmasi", "Menu", "Klaviaturadagi Menu tugmasi bilan kontekst menyusini ochadi.")],
    "CH1-NAV-08": [("Alt", "Alt", "Yuqori menyu qatoriga o‘tadi."), ("F10", "F10", "Yuqori menyu qatorini tanlaydi.")],
    "CH1-UNI-09": [("Ctrl + Y", "Ctrl + Y", "Bekor qilingan oxirgi harakatni qayta bajaradi (Redo)."), ("Ctrl + Shift + Z", "Ctrl + Shift + Z", "Ko‘plab zamonaviy dasturlarda Redo vazifasini bajaradi.")],
    "CH1-UNI-12": [
        {"label": "Kattalashtirish (+)", "cmd": "Ctrl + +", "desc": "Sahifa yoki hujjat ko‘rinishini yaqinlashtiradi.", "mode": "keys"},
        {"label": "Kichraytirish (-)", "cmd": "Ctrl + -", "desc": "Sahifa yoki hujjat ko‘rinishini uzoqlashtiradi.", "mode": "keys"},
        {"label": "Ctrl + G‘ildirak", "cmd": "Ctrl + Wheel", "desc": "Sichqoncha g‘ildiragi bilan masshtabni o‘zgartiradi.", "mode": "keymouse", "requiredMod": "Ctrl", "mouseAction": "wheel"},
    ],
    "CH1-FMT-10": [("Ctrl + Shift + >", "Ctrl + Shift + >", "Belgilangan matn shriftini kattalashtiradi (Word)."), ("Ctrl + ]", "Ctrl + ]", "Belgilangan matn shriftini 1 pt kattalashtiradi (Word).")],
    "CH1-FMT-11": [("Ctrl + Shift + <", "Ctrl + Shift + <", "Belgilangan matn shriftini kichraytiradi (Word)."), ("Ctrl + [", "Ctrl + [", "Belgilangan matn shriftini 1 pt kichraytiradi (Word).")],
    "CH1-FMT-12": [("Pastki indeks (H₂O)", "Ctrl + =", "Kimyoviy formulalar uchun pastki indeks yoqadi (Word)."), ("Yuqori indeks (m²)", "Ctrl + Shift + +", "Daraja yozish uchun yuqori indeks yoqadi (Word).")],
    "CH1-FMT-13": [("1.0 oralig‘i", "Ctrl + 1", "Qatorlar orasini 1.0 qiladi (Word)."), ("2.0 oralig‘i", "Ctrl + 2", "Qatorlar orasini 2.0 qiladi (Word)."), ("1.5 oralig‘i", "Ctrl + 5", "Qatorlar orasini 1.5 qiladi (Word).")],
    "CH1-EXP-09": [("Alt + D", "Alt + D", "Explorer manzil qatorini belgilaydi."), ("Ctrl + L", "Ctrl + L", "Explorer manzil qatorini belgilaydi.")],
    "CH1-EXP-11": [("Orqaga (Left)", "Alt + Left", "Oldin kirilgan papkaga qaytadi."), ("Oldinga (Right)", "Alt + Right", "Keyingi papkaga oldinga o‘tadi.")],
    "CH1-TXT-01": [("Chapga so‘z", "Ctrl + Left", "Kursorni bir so‘z chapga sakratadi."), ("O‘ngga so‘z", "Ctrl + Right", "Kursorni bir so‘z o‘ngga sakratadi.")],
    "CH1-TXT-02": [("Oldingi xatboshi", "Ctrl + Up", "Oldingi xatboshi boshiga o‘tadi."), ("Keyingi xatboshi", "Ctrl + Down", "Keyingi xatboshi boshiga o‘tadi.")],
    "CH1-TXT-07": [("Chapga tanlash", "Shift + Left", "Kursordan chapdagi belgini tanlaydi."), ("O‘ngga tanlash", "Shift + Right", "Kursordan o‘ngdagi belgini tanlaydi."), ("Tepaga tanlash", "Shift + Up", "Yuqori qatorgacha tanlaydi."), ("Pastga tanlash", "Shift + Down", "Pastki qatorgacha tanlaydi.")],
    "CH1-TXT-08": [("Chap so‘zni tanlash", "Ctrl + Shift + Left", "Chapdagi butun so‘zni belgilaydi."), ("O‘ng so‘zni tanlash", "Ctrl + Shift + Right", "O‘ngdagi butun so‘zni belgilaydi.")],
    "CH1-SCR-01": [("Skrinshot (S)", "Win + Shift + S", "Tanlangan hududni rasmga oladi (Clipboard ga)."), ("Video yozuv (R) [W11]", "Win + Shift + R", "Snipping Tool bilan videoga yozadi [W11 22H2+].")],
    "CH1-BRW-02": [("Ctrl + L", "Ctrl + L", "URL manzil qatoriga o‘tadi."), ("Alt + D", "Alt + D", "URL manzil qatoriga o‘tadi.")],
    "CH1-BRW-03": [("Keyingi tab", "Ctrl + Tab", "Keyingi brauzer bo‘limiga o‘tadi."), ("Oldingi tab", "Ctrl + Shift + Tab", "Oldingi brauzer bo‘limiga qaytadi.")],
    "CH1-BRW-04": [("1–8-tabga o‘tish", "Ctrl + 1", "1-dan 8-gacha bo‘lgan kerakli tabga o‘tadi."), ("Oxirgi tab", "Ctrl + 9", "Eng oxirgi ochiq tabga o‘tadi.")],
    "CH1-BRW-05": [
        {"label": "Ctrl + W", "cmd": "Ctrl + W", "desc": "Joriy tabni klaviatura bilan yopadi.", "mode": "keys"},
        {"label": "G‘ildirak klik", "cmd": "Middle-click", "desc": "Tab ustiga g‘ildirak bosib yopadi.", "mode": "mouse", "expectedMouseAction": "middle_tab", "sceneType": "mousepad"},
    ],
    "CH1-BRW-07": [("Joriy sayt", "Ctrl + D", "Joriy sahifani Bookmarks ga saqlaydi."), ("Hamma tab", "Ctrl + Shift + D", "Barcha ochiq tabni papka qilib saqlaydi.")],
    "CH1-BRW-12": [("Chrome / Edge (N)", "Ctrl + Shift + N", "Incognito/InPrivate maxfiy oyna ochadi."), ("Firefox (P)", "Ctrl + Shift + P", "Firefox da Private maxfiy oyna ochadi.")],
    "CH1-BRW-13": [("Ctrl + R", "Ctrl + R", "Sahifani qayta yuklaydi."), ("F5", "F5", "Sahifani qayta yuklaydi.")],
    "CH1-BRW-14": [("Ctrl + Shift + R", "Ctrl + Shift + R", "Keshni tozalab qayta yuklaydi."), ("Ctrl + F5", "Ctrl + F5", "Keshni tozalab qayta yuklaydi.")],
    "CH1-BRW-16": [("F12", "F12", "DevTools panelini ochadi."), ("Ctrl + Shift + I", "Ctrl + Shift + I", "DevTools panelini ochadi.")],
    "CH1-BRW-17": [("Konsol (Chrome/Edge)", "Ctrl + Shift + J", "Brauzer konsolini ochadi (Chrome/Edge)."), ("Konsol (Firefox)", "Ctrl + Shift + K", "Firefox konsolini ochadi."), ("Element tanlash", "Ctrl + Shift + C", "Sahifadagi elementni tekshirish rejimini yoqadi."), ("HTML kodi", "Ctrl + U", "Sahifaning HTML manba kodini ochadi.")],
    "CH1-BRW-18": [("Pastga (Space)", "Space", "Sahifani bir ekran pastga suradi."), ("Yuqoriga (Shift+Space)", "Shift + Space", "Sahifani bir ekran yuqoriga suradi.")],
    "CH1-BRW-19": [("K (YouTube)", "K", "YouTube videoni to‘xtatadi/davom ettiradi."), ("Space", "Space", "Videoni to‘xtatadi/davom ettiradi (pleyer faol bo‘lsa).")],
    "CH1-BRW-20": [("10s orqaga (J)", "J", "Videoni 10 soniya orqaga qaytaradi."), ("10s oldinga (L)", "L", "Videoni 10 soniya oldinga o‘tkazadi.")],
    "CH1-BRW-21": [("To‘liq ekran (F)", "F", "Videoni to‘liq ekran rejimiga o‘tkazadi."), ("Ovoz o‘chirish (M)", "M", "Video ovozini o‘chiradi yoki yoqadi (Mute).")],
    "CH1-BRW-22": [("Tezlatish (Shift+>)", "Shift + >", "YouTube video tezligini oshiradi."), ("Sekinlatish (Shift+<)", "Shift + <", "YouTube video tezligini kamaytiradi."), ("1 kadr oldinga (.)", ".", "Pauzada videoni 1 kadr oldinga suradi."), ("1 kadr orqaga (,)", ",", "Pauzada videoni 1 kadr orqaga suradi.")],
    "CH1-TPD-04": [
        {"label": "2 barmoq: Tepaga surish", "cmd": "2 barmoq: Tepaga", "desc": "Sahifani g‘ildirakdek yuqoriga aylantiradi.", "mode": "touchpad", "expectedGesture": "2scroll"},
        {"label": "2 barmoq: Pastga surish", "cmd": "2 barmoq: Pastga", "desc": "Sahifani g‘ildirakdek pastga aylantiradi.", "mode": "touchpad", "expectedGesture": "2scroll"},
    ],
    "CH1-TPD-05": [
        {"label": "2 barmoq: Ochish (Zoom+)", "cmd": "2 barmoq: Ochish", "desc": "Rasm, PDF yoki saytni kattalashtiradi.", "mode": "touchpad", "expectedGesture": "2pinch"},
        {"label": "2 barmoq: Yopish (Zoom-)", "cmd": "2 barmoq: Yopish", "desc": "Rasm, PDF yoki saytni kichraytiradi.", "mode": "touchpad", "expectedGesture": "2pinch"},
    ],
    "CH1-TPD-08": [
        {"label": "3 barmoq: Chapga", "cmd": "3 barmoq: Chapga", "desc": "Oldingi ochiq dasturga o‘tadi (Alt + Tab).", "mode": "touchpad", "expectedGesture": "3side"},
        {"label": "3 barmoq: O‘ngga", "cmd": "3 barmoq: O‘ngga", "desc": "Keyingi ochiq dasturga o‘tadi (Alt + Tab).", "mode": "touchpad", "expectedGesture": "3side"},
    ],
    "CH1-TPD-10": [
        {"label": "4 barmoq: Chapga", "cmd": "4 barmoq: Chapga", "desc": "Chapdagi virtual ish stoliga sakraydi.", "mode": "touchpad", "expectedGesture": "4side"},
        {"label": "4 barmoq: O‘ngga", "cmd": "4 barmoq: O‘ngga", "desc": "O‘ngdagi virtual ish stoliga sakraydi.", "mode": "touchpad", "expectedGesture": "4side"},
    ],
    "CH1-TPD-SET": [
        {"label": "Sozlamalar (Win + I)", "cmd": "Win + I", "desc": "Windows 11: Bluetooth & devices → Touchpad (Win 10: Devices → Touchpad).", "mode": "keys", "sceneType": "settings"},
        {"label": "Tez o‘chirish/yoqish (Fn + F7)", "cmd": "Fn + F7", "desc": "Touchpad belgili tugma bilan panelni tez qulflash (modelga qarab F5/F6/F7/F9).", "mode": "keys", "sceneType": "touchpad"},
    ],
    "CH2-SAFE-01": [
        {"label": "WinRE → Safe Mode (4 / 5)", "cmd": "Shift + Restart → Safe Mode", "desc": "Bosqichma-bosqich WinRE menyusi orqali Xavfsiz rejimga kirish.", "mode": "winre_steps", "sceneType": "winre"},
        {"label": "Win + R buyrug‘i", "cmd": "shutdown /r /o /t 0", "desc": "Win + R orqali to‘g‘ridan-to‘g‘ri WinRE tiklash muhitiga qayta yuklash.", "mode": "command", "sceneType": "winre", "isWinR": True},
    ],
    "CH2-SET-13": [("About", "ms-settings:about", "Kompyuter xususiyatlari (CPU, RAM, Windows)."), ("System (umumiy)", "ms-settings:system", "Tizim sozlamalarining umumiy bo‘limi.")],
    "CH2-SET-15": [("Your info", "ms-settings:yourinfo", "Foydalanuvchi hisobi ma’lumotlari."), ("Accounts", "ms-settings:accounts", "Hisoblar bo‘limi."), ("Sign-in options (PIN)", "ms-settings:signinoptions", "PIN va kirish sozlamalari.")],
    "CH2-SET-16": [("Date & Time", "ms-settings:dateandtime", "Sana va vaqt mintaqasi sozlamalari."), ("Region & Language", "ms-settings:regionlanguage", "Til va hudud sozlamalari.")],
    "CH3-TRM-02": [
        {"label": "Tab avto-to‘ldirish", "cmd": "Tab", "desc": "Papka/fayl boshini yozib Tab bossangiz, CMD nomni to‘liq yozib beradi.", "mode": "term_key", "expectedKey": "Tab", "sceneType": "cmd"},
        {"label": "Papkani CMD ga sudrash", "cmd": "Drag & Drop", "desc": "Papkani CMD oynasiga sudrasangiz, to‘liq manzili avtomatik yoziladi.", "mode": "mouse", "expectedMouseAction": "drag", "sceneType": "mousepad"},
    ],
    "CH3-TRM-03": [
        {"label": "Up (↑)", "cmd": "Up", "desc": "Oldingi yozilgan buyruqni qaytaradi.", "mode": "keys", "sceneType": "cmd"},
        {"label": "Down (↓)", "cmd": "Down", "desc": "Tarixdagi keyingi buyruqqa o‘tadi.", "mode": "keys", "sceneType": "cmd"},
        {"label": "F7 (tarix)", "cmd": "F7", "desc": "Klassik CMD da buyruqlar tarixi oynasini ochadi.", "mode": "keys", "sceneType": "cmd"},
    ],
    "CH3-TRM-04": [
        {"label": "Pause", "cmd": "Pause", "desc": "Tez o‘tayotgan yozuvlarni vaqtincha to‘xtatib turadi (eski CMD oynasi).", "mode": "keys", "sceneType": "cmd"},
        {"label": "Ctrl + S", "cmd": "Ctrl + S", "desc": "Eski CMD da chiqishni to‘xtatadi (davom etish: Ctrl + Q yoki Enter).", "mode": "keys", "sceneType": "cmd"},
    ],
    "CH3-TRM-09": [("explorer .", "explorer .", "Hozirgi papkani oddiy Fayllar oynasida ochadi."), ("exit", "exit", "Terminal oynasini yopadi.")],
    "CH3-ERR-01": [
        {"label": "Bo‘sh joyli manzil", "cmd": 'cd "C:\\Mening fayllarim"', "desc": "Papka nomida probel bo‘lsa, manzilni qo‘shtirnoqqa oling.", "mode": "command", "sceneType": "cmd"},
        {"label": "Admin kerak (sfc)", "cmd": "sfc /scannow", "desc": "Access is denied chiqsa, CMD ni Administrator sifatida oching.", "mode": "command", "sceneType": "cmd", "requiresAdmin": True},
        {"label": "Oxiridan qo‘shish (>>)", "cmd": "ipconfig /all >> tarmoq.txt", "desc": ">> belgisi faylning oxiridan qo‘shib boradi (> esa yangidan yozadi).", "mode": "command", "sceneType": "cmd"},
        {"label": "Zanjir (&&)", "cmd": "md Sinov && cd Sinov", "desc": "&& avvalgi buyruq muvaffaqiyatli bo‘lsagina keyingisini bajaradi.", "mode": "command", "sceneType": "cmd"},
        {"label": "Yordam (/?)", "cmd": "dir /?", "desc": "Istalgan buyruq oxiriga /? qo‘shsangiz to‘liq yordam chiqadi.", "mode": "command", "sceneType": "cmd", "acceptPattern": "any_help"},
    ],
    "CH4-SAF-01": [
        {"label": "-WhatIf xavfsiz sinov", "cmd": "Remove-Item fayl.txt -WhatIf", "desc": "Hech narsani o‘zgartirmay, nima bo‘lishini oldindan ko‘rsatadi.", "mode": "command", "sceneType": "powershell", "isPS": True},
        {"label": "Tab bilan to‘ldirish", "cmd": "Tab", "desc": "Uzun PowerShell buyruq yoki fayl nomining boshini yozib Tab bosing.", "mode": "term_key", "expectedKey": "Tab", "sceneType": "powershell"},
        {"label": "Tayyor misollar", "cmd": "Get-Help Get-Process -Examples", "desc": "Buyruq bo‘yicha amaliy namunalarni ekranga chiqaradi.", "mode": "command", "sceneType": "powershell", "isPS": True},
        {"label": "Skript ruxsati", "cmd": "Set-ExecutionPolicy RemoteSigned -Scope CurrentUser", "desc": "Faqat sizning hisobingiz uchun lokal .ps1 skriptlarga ruxsat beradi.", "mode": "command", "sceneType": "powershell", "isPS": True},
    ],
    "CH4-RCP-06": [("Ob-havo (wttr.in)", "curl.exe wttr.in/Andijan", "Andijon ob-havo ma’lumotini ko‘rsatadi."), ("Tashqi IP (ifconfig.me)", "curl.exe ifconfig.me", "Tashqi IP manzilingizni ko‘rsatadi.")],
    "CH4-TRM-01": [("Yangi tab", "Ctrl + Shift + T", "Windows Terminal da yangi tab ochadi."), ("Tabni yopish", "Ctrl + Shift + W", "Joriy tabni yopadi.")],
    "CH4-TRM-02": [("Tik bo‘lish (+)", "Alt + Shift + +", "Terminal oynasini tik (vertikal) bo‘ladi."), ("Yotiq bo‘lish (-)", "Alt + Shift + -", "Terminal oynasini yotiq (gorizontal) bo‘ladi."), ("Avtomatik (D)", "Alt + Shift + D", "Terminal oynasini avtomatik bo‘ladi.")],
    "CH5-MNT-01": [
        {"label": "Win + R → %temp%", "cmd": "%temp%", "desc": "Vaqtinchalik fayllar papkasini ochadi.", "mode": "command", "sceneType": "run", "isWinR": True},
        {"label": "Win + R → cleanmgr", "cmd": "cleanmgr", "desc": "Disk tozalash (Очистка диска) oynasini ochadi.", "mode": "command", "sceneType": "run", "isWinR": True},
    ],
    "CH5-MNT-02": [
        {"label": "winget upgrade", "cmd": "winget upgrade", "desc": "Eski dasturlar ro‘yxatini tekshiradi (o‘rnatmasdan).", "mode": "command", "sceneType": "powershell", "isPS": True},
    ],
    "CH5-MNT-03": [
        {"label": "Get-PhysicalDisk", "cmd": "Get-PhysicalDisk", "desc": "SSD/HDD disk holatini PowerShell da tekshiradi.", "mode": "command", "sceneType": "powershell", "isPS": True},
        {"label": "perfmon /rel", "cmd": "perfmon /rel", "desc": "Oylik dastur va tizim xatolari tarixini ochadi.", "mode": "command", "sceneType": "taskmgr", "isWinR": True},
    ],
    "CH5-MNT-04": [
        {"label": "Windows Defender", "cmd": "ms-settings:windowsdefender", "desc": "Windows xavfsizligi (Quick/Offline scan) bo‘limini ochadi.", "mode": "command", "sceneType": "settings", "isWinR": True},
        {"label": "Tiklash nuqtasi", "cmd": 'Checkpoint-Computer -Description "Oylik" -RestorePointType MODIFY_SETTINGS', "desc": "Jiddiy o‘zgartirishdan oldin tiklash nuqtasi yaratadi (Admin).", "mode": "command", "sceneType": "powershell", "isPS": True, "requiresAdmin": True},
    ],
    "CH5-CHK-01": [
        {"label": "msinfo32", "cmd": "msinfo32", "desc": "CPU, RAM va ona plata haqida to‘liq ma’lumot.", "mode": "command", "sceneType": "run", "isWinR": True},
        {"label": "Get-Disk", "cmd": "Get-Disk", "desc": "SSD/HDD va GPT/MBR bo‘linish turini ko‘rsatadi.", "mode": "command", "sceneType": "powershell", "isPS": True},
    ],
    "CH5-CHK-02": [
        {"label": "Get-PhysicalDisk | Get-StorageReliabilityCounter", "cmd": "Get-PhysicalDisk | Get-StorageReliabilityCounter", "desc": "Admin birlamchi SMART tekshiruvi (Healthy kafolat emas).", "mode": "command", "sceneType": "powershell", "isPS": True, "requiresAdmin": True},
    ],
    "CH5-CHK-03": [
        {"label": "powercfg /batteryreport", "cmd": "powercfg /batteryreport", "desc": "Design Capacity va Full Charge farqini chiqaradi.", "mode": "command", "sceneType": "cmd"},
    ],
    "CH5-CHK-06": [
        {"label": "slmgr.vbs /xpr", "cmd": "slmgr.vbs /xpr", "desc": "Windows aktivatsiya holatini tekshiradi.", "mode": "command", "sceneType": "cmd"},
        {"label": "BIOS seriya raqami", "cmd": "Get-CimInstance Win32_BIOS | Select-Object SerialNumber, SMBIOSBIOSVersion", "desc": "Zavod seriya raqami va BIOS versiyasini ko‘rsatadi.", "mode": "command", "sceneType": "powershell", "isPS": True},
    ],
    "CH6-TOP-04": [
        {"label": "Win + E (Fayllar)", "cmd": "Win + E", "desc": "File Explorer oynasini ochadi.", "mode": "keys", "sceneType": "explorer"},
        {"label": "Win + D (Ish stoli)", "cmd": "Win + D", "desc": "Barcha oynalarni yig‘ib Ish stolini ko‘rsatadi.", "mode": "keys", "sceneType": "desktop"},
        {"label": "Alt + F4 (Yopish)", "cmd": "Alt + F4", "desc": "Dasturni yopadi; Ish stolida — o‘chirish oynasi.", "mode": "keys", "sceneType": "desktop"},
    ],
    "CH6-TOP-05": [
        {"label": "Alt + Shift", "cmd": "Alt + Shift", "desc": "Klaviatura tilini almashtiradi (sozlamaga qarab).", "mode": "keys", "sceneType": "desktop"},
        {"label": "Ctrl + Shift", "cmd": "Ctrl + Shift", "desc": "Klaviatura tilini almashtiradi (sozlamaga qarab).", "mode": "keys", "sceneType": "desktop"},
        {"label": "Win + Space", "cmd": "Win + Space", "desc": "Barcha tillar ro‘yxatini ko‘rsatib almashtiradi (doim ishlaydi).", "mode": "keys", "sceneType": "desktop"},
    ],
    "CH6-TOP-08": [
        {"label": "Ctrl + Shift + V (Toza joylash)", "cmd": "Ctrl + Shift + V", "desc": "Matnni formatsiz (toza holda) joylaydi.", "mode": "keys", "sceneType": "word"},
        {"label": "Shift + F3 (Katta-kichik harf)", "cmd": "Shift + F3", "desc": "Word da harf katta-kichikligini almashtiradi.", "mode": "keys", "sceneType": "word"},
    ],
    "CH6-TOP-09": [
        {"label": "G‘ildirakni bosish (havola)", "cmd": "Middle-click (havola)", "desc": "Havolani yangi tabda ochadi.", "mode": "mouse", "expectedMouseAction": "middle_link", "sceneType": "mousepad"},
        {"label": "G‘ildirakni bosish (tab)", "cmd": "Middle-click (tab)", "desc": "Tabni X tugmasisiz yopadi.", "mode": "mouse", "expectedMouseAction": "middle_tab", "sceneType": "mousepad"},
        {"label": "Ctrl + sichqoncha", "cmd": "Ctrl + Click", "desc": "Fayllarni bittalab tanlaydi.", "mode": "keymouse", "requiredMod": "Ctrl", "mouseAction": "click", "sceneType": "mousepad"},
    ],
    "CH6-TOP-10": [
        {"label": "Win + Ctrl + D (Yangi stol)", "cmd": "Win + Ctrl + D", "desc": "Yangi virtual ish stoli ochadi.", "mode": "keys", "sceneType": "virtualdesktop"},
        {"label": "Win + Ctrl + F4 (Yopish)", "cmd": "Win + Ctrl + F4", "desc": "Joriy virtual ish stolini yopadi.", "mode": "keys", "sceneType": "virtualdesktop"},
    ],
    "CH6-TOP-11": [
        {"label": "Ctrl + T (Yangi tab)", "cmd": "Ctrl + T", "desc": "Brauzerda yangi tab ochadi.", "mode": "keys", "sceneType": "browser"},
        {"label": "Ctrl + W (Tabni yopish)", "cmd": "Ctrl + W", "desc": "Joriy tabni yopadi.", "mode": "keys", "sceneType": "browser"},
        {"label": "Ctrl + Shift + T (Qayta tiklash)", "cmd": "Ctrl + Shift + T", "desc": "Adashib yopilgan tabni qayta tiklaydi.", "mode": "keys", "sceneType": "browser"},
    ],
    "CH6-TOP-12": [
        {"label": "Chap monitorga", "cmd": "Win + Shift + Left", "desc": "Faol oynani chapdagi monitorga o‘tkazadi.", "mode": "keys", "sceneType": "multimonitor"},
        {"label": "O‘ng monitorga", "cmd": "Win + Shift + Right", "desc": "Faol oynani o‘ngdagi monitorga o‘tkazadi.", "mode": "keys", "sceneType": "multimonitor"},
    ],
    "CH6-TOP-14": [
        {"label": "Up (↑) eski buyruq", "cmd": "Up", "desc": "CMD da oldingi buyruqni qaytaradi.", "mode": "keys", "sceneType": "cmd"},
        {"label": "F7 tarix", "cmd": "F7", "desc": "Klassik konsolda buyruqlar tarixini ochadi.", "mode": "keys", "sceneType": "cmd"},
        {"label": "Ctrl + C to‘xtatish", "cmd": "Ctrl + C", "desc": "Joriy buyruqni darhol to‘xtatadi.", "mode": "keys", "sceneType": "cmd"},
    ],
    "CH6-TOP-15": [
        {"label": "powercfg /batteryreport", "cmd": "powercfg /batteryreport", "desc": "Noutbuk batareyasi hisoboti.", "mode": "command", "sceneType": "cmd"},
        {"label": "perfmon /rel", "cmd": "perfmon /rel", "desc": "Kompyuter xatoliklari tarixi (Win + R).", "mode": "command", "sceneType": "taskmgr", "isWinR": True},
    ],
    "CH6-TOP-16": [
        {"label": "1) DISM RestoreHealth", "cmd": "dism /online /cleanup-image /restorehealth", "desc": "Avval DISM ni Admin CMD da ishga tushiring.", "mode": "command", "sceneType": "cmd", "requiresAdmin": True},
        {"label": "2) SFC /scannow", "cmd": "sfc /scannow", "desc": "DISM tugagach SFC bilan tizim fayllarini tiklang.", "mode": "command", "sceneType": "cmd", "requiresAdmin": True},
    ],
    "CH6-TOP-18": [
        {"label": "Get-PhysicalDisk", "cmd": "Get-PhysicalDisk", "desc": "SSD/HDD holatini tekshirish (Healthy kafolat emas).", "mode": "command", "sceneType": "powershell", "isPS": True},
        {"label": "Get-Volume", "cmd": "Get-Volume", "desc": "Disklardagi bo‘sh joyni tekshirish.", "mode": "command", "sceneType": "powershell", "isPS": True},
    ],
}

# Runnable commands inside each of the 18 troubleshooting scenarios (CH5-SCN-01..18)
SCENARIO_RUNNABLE = {
    "CH5-SCN-01": [("ipconfig", "cmd"), ("ping 8.8.8.8", "cmd"), ("ipconfig /flushdns", "cmd"), ("netsh winsock reset", "cmd")],
    "CH5-SCN-02": [("netsh wlan show profiles", "cmd"), ("", "secret"), ("ncpa.cpl", "winr"), ("ms-settings:network-wifi", "winr")],
    "CH5-SCN-03": [("taskmgr", "winr"), ("Get-PhysicalDisk", "powershell"), ("perfmon /rel", "winr"), ("dism /online /cleanup-image /restorehealth", "cmd")],
    "CH5-SCN-04": [("%temp%", "winr"), ("cleanmgr", "winr"), ("Get-ChildItem C:\\ -Recurse -File -Force -ErrorAction SilentlyContinue | Where-Object {$_.Length -gt 100MB} | Sort-Object Length -Descending", "powershell"), ("ms-settings:storagesense", "winr")],
    "CH5-SCN-05": [("", "gui"), ("taskmgr", "winr"), ('taskkill /f /fi "status eq not responding"', "cmd"), ("", "gui")],
    "CH5-SCN-06": [("net stop Spooler", "cmd"), ("", "gui"), ("net start Spooler", "cmd"), ("control printers", "winr")],
    "CH5-SCN-07": [("mmsys.cpl", "winr"), ("ms-settings:privacy-microphone", "winr"), ("devmgmt.msc", "winr"), ("services.msc", "winr")],
    "CH5-SCN-08": [("osk", "winr"), ("", "gui"), ("", "gui"), ("devmgmt.msc", "winr")],
    "CH5-SCN-09": [('powercfg /batteryreport /output "%userprofile%\\battery.html"', "cmd"), ('powercfg /energy /output "%userprofile%\\energy.html"', "cmd"), ("powercfg.cpl", "winr"), ("taskmgr", "winr")],
    "CH5-SCN-10": [("diskmgmt.msc", "winr"), ("devmgmt.msc", "winr"), ("chkdsk F: /f", "cmd"), ("Get-Disk", "powershell")],
    "CH5-SCN-11": [("ms-settings:troubleshoot", "winr"), ("net stop wuauserv", "cmd"), ("", "gui"), ("net start wuauserv", "cmd")],
    "CH5-SCN-12": [("appwiz.cpl", "winr"), ("taskmgr", "winr"), ("shell:startup", "winr"), ("ms-settings:windowsdefender", "winr")],
    "CH5-SCN-13": [("", "gui"), ("perfmon /rel", "winr"), ("mdsched", "winr"), ("devmgmt.msc", "winr")],
    "CH5-SCN-14": [("", "secret"), ("", "secret"), ("", "secret"), ("", "secret")],
    "CH5-SCN-15": [("ms-settings:windowsdefender", "winr"), ("mrt", "winr"), ("shell:startup", "winr"), ("netstat -b", "cmd")],
    "CH5-SCN-16": [("shutdown /r /o /t 0", "winr"), ("", "gui"), ("rstrui", "winr"), ("bootrec /scanos", "cmd")],
    "CH5-SCN-17": [("ms-settings:bluetooth", "winr"), ("", "gui"), ("devmgmt.msc", "winr"), ("services.msc", "winr")],
    "CH5-SCN-18": [("", "gui"), ("", "gui"), ("ms-settings:display", "winr"), ("devmgmt.msc", "winr")],
}


# ── Realistic Sandboxed Terminal Output Generator ─────────────────────────────
def build_terminal_output(item: dict, variant_cmd: str | None = None) -> str:
    cmd = (variant_cmd or item.get("command") or "").strip()
    cl = cmd.lower()
    iid = item["id"]

    if iid in SENSITIVE_IDS and ("key=clear" in cl or "productkey" in cl or "parol" in cl):
        return (
            "[MAXFIYLIK HIMOYASI — XAVFSIZ DEMO]\n"
            "  Profile Name     : MeningUy_WiFi\n"
            "  Key Content      : •••••••••••• (maxfiy — haqiqiy qiymat yaşirilgan)\n"
            "\nEslatma: Parol yoki litsenziya kalitini ciqaradigan amallar\n"
            "öquv platformasida bajartirilmaydi."
        )
    if "oa3xoriginalproductkey" in cl:
        return "[MAXFIYLIK HIMOYASI — XAVFSIZ DEMO]\nXXXXX-XXXXX-XXXXX-XXXXX-••••• (OEM kaliti yashirilgan)"
    if "slmgr.vbs /xpr" in cl:
        return "Windows(R), Professional edition:\n    The machine is permanently activated."
    if "slmgr.vbs /dli" in cl:
        return "Name: Windows(R), Professional edition\nDescription: Windows(R) Operating System, RETAIL channel\nPartial Product Key: ••••T (himoyalangan namuna)\nLicense Status: Licensed"
    if "slmgr.vbs /dlv" in cl:
        return "Software licensing service version: 10.0.22631.4317\nName: Windows(R), Professional edition\nActivation ID: 4de7cb65-cdf1-4de9-8ae8-e3cce27b9f2c\nLicense Status: Licensed"
    if "slmgr.vbs /ipk" in cl:
        return "[MAXFIYLIK HIMOYASI] Namuna kalit formati: XXXXX-XXXXX-XXXXX-XXXXX-XXXXX\nHaqiqiy tizimda faqat o‘z qonuniy litsenziyangizdan foydalaning."
    if "slmgr.vbs /ato" in cl:
        return "Activating Windows(R), Professional edition...\nProduct activated successfully. (Soxta demo)"
    if "slmgr.vbs /upk" in cl:
        return "[XAVFLI! — QAYTARILADIGAN DEMO]\nDemo holati: Joriy litsenziya kaliti o‘chirildi deb ko‘rsatildi.\n‘Qayta boshlash’ bilan demo holatini tiklang."
    if cl == "ipconfig" or cl == "cmd /k ipconfig":
        return (
            "Windows IP Configuration\n\n"
            "Wireless LAN adapter Wi-Fi:\n"
            "   IPv4 Address. . . . . . . . . . . : 192.168.1.105\n"
            "   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n"
            "   Default Gateway . . . . . . . . . : 192.168.1.1"
        )
    if "ipconfig /all" in cl:
        return (
            "Windows IP Configuration\n"
            "   Host Name . . . . . . . . . . . . : MEHNATKASH-PC\n"
            "Wireless LAN adapter Wi-Fi:\n"
            "   Physical Address. . . . . . . . . : A4-5E-60-C1-22-9B\n"
            "   DHCP Enabled. . . . . . . . . . . : Yes\n"
            "   IPv4 Address. . . . . . . . . . . : 192.168.1.105(Preferred)\n"
            "   Default Gateway . . . . . . . . . : 192.168.1.1\n"
            "   DNS Servers . . . . . . . . . . . : 8.8.8.8\n"
            "                                       1.1.1.1"
        )
    if "ipconfig /displaydns" in cl:
        return "Windows IP Configuration\n\n    google.com\n    ----------------------------------------\n    Record Name . . . . . : google.com\n    Record Type . . . . . : 1 (A)\n    Time To Live  . . . . : 218\n    A (Host) Record . . . : 142.250.185.78"
    if "ipconfig /flushdns" in cl:
        extra = "\n\nPinging 8.8.8.8 with 32 bytes of data:\nReply from 8.8.8.8: bytes=32 time=24ms TTL=117\nReply from 8.8.8.8: bytes=32 time=23ms TTL=117" if "ping" in cl else ""
        return "Windows IP Configuration\n\nSuccessfully flushed the DNS Resolver Cache." + extra
    if "ipconfig /release" in cl:
        return "Windows IP Configuration\n\nWireless LAN adapter Wi-Fi:\n   IPv4 Address bo‘shatildi (0.0.0.0). Internet vaqtincha uzildi (demo)."
    if "ipconfig /renew" in cl:
        return "Windows IP Configuration\n\nWireless LAN adapter Wi-Fi:\n   IPv4 Address. . . . . . . . . . . : 192.168.1.108\n   Default Gateway . . . . . . . . . : 192.168.1.1\nInternet aloqasi qayta tiklandi (demo)."
    if "ping 8.8.8.8 -t" in cl:
        return "Pinging 8.8.8.8 with 32 bytes of data:\nReply from 8.8.8.8: bytes=32 time=22ms TTL=117\nReply from 8.8.8.8: bytes=32 time=24ms TTL=117\nReply from 8.8.8.8: bytes=32 time=21ms TTL=117\n(Uzluksiz davom etadi — to‘xtatish uchun Ctrl + C bosing!)"
    if "ping " in cl:
        host = "google.com" if "google" in cl else "8.8.8.8"
        ip = "142.250.185.78" if "google" in cl else "8.8.8.8"
        return f"Pinging {host} [{ip}] with 32 bytes of data:\nReply from {ip}: bytes=32 time=28ms TTL=117\nReply from {ip}: bytes=32 time=26ms TTL=117\nReply from {ip}: bytes=32 time=27ms TTL=117\nReply from {ip}: bytes=32 time=25ms TTL=117\n\nPackets: Sent = 4, Received = 4, Lost = 0 (0% loss)\nAverage = 26ms"
    if "tracert " in cl:
        return "Tracing route to google.com [142.250.185.78]\n  1     2 ms     1 ms     1 ms  192.168.1.1\n  2    14 ms    12 ms    13 ms  10.20.0.1\n  3    26 ms    25 ms    27 ms  142.250.185.78\nTrace complete."
    if "pathping " in cl:
        return "Computing statistics for ~75 seconds (demo)...\nHop  RTT    Lost/Sent   Address\n  0                     MEHNATKASH-PC [192.168.1.105]\n  1    2ms    0/100=0%  192.168.1.1\n  2   26ms    0/100=0%  142.250.185.78\nTrace complete."
    if "nslookup " in cl:
        return "Server:  dns.google\nAddress:  8.8.8.8\n\nNon-authoritative answer:\nName:    google.com\nAddress:  142.250.185.78"
    if "netstat -ano" in cl:
        return "Active Connections\n  Proto  Local Address          Foreign Address        State           PID\n  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING       1044\n  TCP    192.168.1.105:51422    142.250.185.78:443     ESTABLISHED     4820\n  TCP    192.168.1.105:51430    149.154.167.91:443     ESTABLISHED     7312"
    if "netstat -an" in cl:
        return "Active Connections\n  Proto  Local Address          Foreign Address        State\n  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING\n  TCP    192.168.1.105:51422    142.250.185.78:443     ESTABLISHED"
    if "netstat -b" in cl:
        return "Active Connections\n  Proto  Local Address          Foreign Address        State\n  TCP    192.168.1.105:51422    142.250.185.78:443     ESTABLISHED\n [chrome.exe]\n  TCP    192.168.1.105:51430    149.154.167.91:443     ESTABLISHED\n [Telegram.exe]"
    if "route print" in cl:
        return "IPv4 Route Table\nNetwork Destination   Netmask         Gateway       Interface       Metric\n          0.0.0.0   0.0.0.0       192.168.1.1   192.168.1.105       35\n      192.168.1.0   255.255.255.0   On-link       192.168.1.105      291"
    if "arp -a" in cl:
        return "Interface: 192.168.1.105 --- 0xd\n  Internet Address      Physical Address      Type\n  192.168.1.1           d8-0d-17-41-88-aa     dynamic\n  192.168.1.102         70-85-c2-11-4f-20     dynamic"
    if "getmac" in cl:
        return "Physical Address    Transport Name\n=================== ========================================\nA4-5E-60-C1-22-9B   \\Device\\Tcpip_{3F2504E0-4F89-11D3}"
    if cl == "hostname":
        return "MEHNATKASH-PC"
    if "netsh wlan show profiles" in cl:
        return "Profiles on interface Wi-Fi:\n    All User Profile     : MEHNATKASH_Lab\n    All User Profile     : Uy_WiFi_5G\n    All User Profile     : Telefon_Hotspot"
    if "netsh wlan show interfaces" in cl:
        return "Name                   : Wi-Fi\nState                  : connected\nSSID                   : MEHNATKASH_Lab\nSignal                 : 86%\nReceive rate (Mbps)    : 433.3\nChannel                : 36"
    if "netsh wlan show networks" in cl:
        return "SSID 1 : MEHNATKASH_Lab (Signal: 86%, WPA2-Personal)\nSSID 2 : Sinf_204_WiFi (Signal: 62%, WPA2-Personal)\nSSID 3 : Guest_Net (Signal: 40%, Open)"
    if "netsh wlan connect" in cl:
        return "Connection request was completed successfully."
    if "netsh wlan disconnect" in cl:
        return "Disconnection request was completed successfully for interface \"Wi-Fi\"."
    if "advfirewall show allprofiles" in cl:
        return "Domain Profile Settings:  State = ON\nPrivate Profile Settings: State = ON\nPublic Profile Settings:  State = ON"
    if "advfirewall set allprofiles state off" in cl:
        return "[XAVFLI! — QAYTARILADIGAN DEMO]\nDemo holati: Firewall vaqtincha OFF qilindi!\nHaqiqiy tizimda sinovdan keyin darhol ON qiling!"
    if "advfirewall set allprofiles state on" in cl:
        return "Ok. Windows Himoya devori (Firewall) barcha profillar uchun qayta YOQILDI."
    if "netsh interface show interface" in cl:
        return "Admin State    State          Type             Interface Name\nEnabled        Connected      Dedicated        Wi-Fi\nEnabled        Disconnected   Dedicated        Ethernet"
    if "netsh winsock reset" in cl:
        return "Sucessfully reset the Winsock Catalog.\nYou must restart the computer in order to complete the reset."
    if "netsh int ip reset" in cl:
        return "Resetting Global, OK!\nResetting Interface, OK!\nRestart the computer to complete this action."
    if "batteryreport" in cl:
        return "Battery life report saved to file path C:\\Users\\Oquvchi\\battery.html.\n(Namuna: Design Capacity: 52,000 mWh | Full Charge: 45,300 mWh | Holat: 87%)"
    if "powercfg /energy" in cl:
        return "Enabling tracing for 60 seconds (demo)...\nObserving system behavior...\nEnergy efficiency problems were found: 2 Errors, 4 Warnings.\nSee C:\\Users\\Oquvchi\\energy.html"
    if "powercfg /a" in cl:
        return "The following sleep states are available on this system:\n    Standby (S3)\n    Hibernate\n    Fast Startup"
    if "powercfg /hibernate on" in cl:
        return "Gibernatsiya (Hibernate) yoqildi. hiberfil.sys fayli C: diskda joy egalladi (demo)."
    if "powercfg /hibernate off" in cl:
        return "Gibernatsiya va Fast Startup o‘chirildi. C: diskda ~4.2 GB joy bo‘shadi (demo)."
    if "dism " in cl and "/checkhealth" in cl:
        return "Deployment Image Servicing and Management tool\nVersion: 10.0.22621.2792\nNo component store corruption detected.\nThe operation completed successfully."
    if "dism " in cl and "/scanhealth" in cl:
        return "[==========================100.0%==========================]\nNo component store corruption detected.\nThe operation completed successfully."
    if "dism " in cl and "/restorehealth" in cl:
        return "[==========================100.0%==========================]\nThe restore operation completed successfully.\nEndi keyingi qadam sifatida sfc /scannow bajaring!"
    if "sfc /scannow" in cl:
        return "Beginning system scan. This process will take some time.\nVerification 100% complete.\nWindows Resource Protection found corrupt files and successfully repaired them."
    if "chkdsk c: /f" in cl:
        return "Cannot lock current drive. Would you like to schedule this volume to be checked the next time the system restarts? (Y/N)"
    if "chkdsk c: /r" in cl:
        return "Chkdsk yomon sektorlarni tekshirish uchun qayta yuklashga rejalashtirildi (Admin demo)."
    if "chkdsk" in cl:
        return "Windows has scanned the file system and found no problems.\nNo further action is required."
    if "diskpart" in cl:
        return "[XAVFLI! — QAYTARILADIGAN DEMO]\nDISKPART> list volume\n  Volume 0  C   Windows   NTFS   238 GB  Healthy\n  Volume 1  D   Malumot   NTFS   500 GB  Healthy\n  Volume 2  F   USB       FAT32   32 GB  Healthy"
    if "fsutil volume diskfree" in cl:
        return "Total free bytes        :  82,415,206,400 ( 76.8 GB)\nTotal bytes             : 255,400,128,512 (237.9 GB)"
    if "compact /compactos:always" in cl:
        return "Compressing OS binaries... (demo)\n6214 files compacted. Space saved: ~2.1 GB."
    if "cipher /w:" in cl:
        return "To remove as much data as possible, please close all other applications...\nWriting 0x00... Writing 0xFF... Writing Random Numbers... (demo yakunlandi)"
    if "defrag c: /o" in cl:
        return "Invoking retrim on Windows (C:)...\nThe operation completed successfully. (SSD uchun TRIM bajarildi)"
    if "defrag c: /u /v" in cl:
        return "Analyzing Windows (C:)... Pre-Optimization Report: 3% fragmented.\nPerforming pass 1: Defragmentation completed (HDD demo)."
    if "format f:" in cl:
        return "[XAVFLI! — QAYTARILADIGAN DEMO]\nF: (USB, 32 GB) diski NTFS ga formatlandi deb ko‘rsatildi.\n‘Qayta boshlash’ bilan fayllarni tiklang."
    if "convert d:" in cl:
        return "The type of the file system is FAT32.\nConverting to NTFS... Conversion complete (demo)."
    if "tasklist /svc" in cl:
        return "Image Name         PID   Services\nexplorer.exe      4120   N/A\nsvchost.exe       1208   RpcSs\nspoolsv.exe       2844   Spooler"
    if "tasklist /fi" in cl:
        return "Image Name         PID   Mem Usage\nchrome.exe        4820   412,540 K\nCode.exe          6104   285,120 K\nTelegram.exe      7312   148,200 K"
    if "tasklist" in cl:
        return "Image Name         PID   Session Name   Mem Usage\nSystem               4   Services           148 K\nexplorer.exe      4120   Console        112,480 K\nchrome.exe        4820   Console        412,540 K\nnotepad.exe       8412   Console         18,320 K"
    if "taskkill" in cl:
        return "SUCCESS: Sent termination signal to target process (demo — saqlanmagan ish yo‘qolishi mumkin!)."
    if "sc query state= all" in cl:
        return "SERVICE_NAME: Spooler\n        STATE              : 4  RUNNING\nSERVICE_NAME: wuauserv\n        STATE              : 1  STOPPED\nSERVICE_NAME: Audiosrv\n        STATE              : 4  RUNNING"
    if "sc query" in cl:
        return "SERVICE_NAME: Spooler  (STATE: 4 RUNNING)\nSERVICE_NAME: Audiosrv (STATE: 4 RUNNING)\nSERVICE_NAME: WinDefend (STATE: 4 RUNNING)"
    if "sc start" in cl:
        return "SERVICE_NAME: ServiceName\n        STATE              : 4  RUNNING (demo)"
    if "sc stop" in cl:
        return "SERVICE_NAME: ServiceName\n        STATE              : 1  STOPPED (demo)"
    if "sc config" in cl and "disabled" in cl:
        return "[XAVFLI! — QAYTARILADIGAN DEMO] [SC] ChangeServiceConfig SUCCESS (start= disabled)."
    if "sc config" in cl:
        return "[SC] ChangeServiceConfig SUCCESS (start= auto, demo)."
    if "net stop spooler" in cl:
        return "The Print Spooler service is stopping.\nThe Print Spooler service was stopped successfully."
    if "net start spooler" in cl:
        return "The Print Spooler service is starting.\nThe Print Spooler service was started successfully."
    if cl == "net start":
        return "These Windows services are started:\n   DHCP Client\n   DNS Client\n   Print Spooler\n   Windows Audio"
    if "driverquery /v" in cl:
        return "Module Name   Display Name          State     Path\nigdkmd64      Intel Graphics        Running   C:\\Windows\\System32\\DriverStore\\...\nrt640x64      Realtek Ethernet      Running   C:\\Windows\\System32\\drivers\\rt640x64.sys"
    if "driverquery" in cl:
        return "Module Name   Display Name           Driver Type   Link Date\nigdkmd64      Intel Graphics         Kernel        12.05.2025\nrt640x64      Realtek Ethernet       Kernel        04.03.2025\nRTKVHD64      Realtek HD Audio       Kernel        19.06.2025"
    if cl == "whoami":
        return "mehnatkash-pc\\oquvchi"
    if "whoami /user" in cl:
        return "USER INFORMATION\nUser Name                SID\nmehnatkash-pc\\oquvchi    S-1-5-21-3623811015-3361044348-30300820-1001"
    if "whoami /groups" in cl:
        return "GROUP INFORMATION\nGroup Name                    Type             Attributes\nBUILTIN\\Users                 Alias            Mandatory group\nBUILTIN\\Administrators        Alias            Group used for deny only"
    if "whoami /priv" in cl:
        return "PRIVILEGES INFORMATION\nPrivilege Name                 State\nSeShutdownPrivilege            Disabled\nSeChangeNotifyPrivilege        Enabled"
    if cl == "net user":
        return "User accounts for \\\\MEHNATKASH-PC\n-------------------------------------------------------------------------------\nAdministrator            Guest                    Oquvchi\nThe command completed successfully."
    if cl.startswith("net user ") and "/add" in cl:
        return "[MAXFIYLIK/XAVFSIZLIK DEMO] Yangi foydalanuvchi yaratish jarayoni (parol so‘raladi, yashirin kiritiladi)."
    if cl.startswith("net user ") and "/active:yes" in cl:
        return "The command completed successfully. Hisob faollashtirildi (demo)."
    if cl.startswith("net user ") and "/delete" in cl:
        return "[XAVFLI! — QAYTARILADIGAN DEMO] Hisob o‘chirildi deb ko‘rsatildi. ‘Qayta boshlash’ bilan tiklang."
    if cl.startswith("net user "):
        return "User name                    Oquvchi\nAccount active               Yes\nPassword last set            01.09.2026\nLocal Group Memberships      *Users"
    if "net accounts" in cl:
        return "Minimum password age (days): 0\nMaximum password age (days): 42\nMinimum password length:     8\nLockout threshold:           Never"
    if "net localgroup administrators" in cl:
        return "[XAVFLI/EHTIYOT DEMO] Administrators guruhiga o‘zgartirish kiritildi (ruscha Windows: Администраторы)."
    if "runas " in cl:
        return "Enter the password for AdminNomi: •••••••• (demo — login talab qilinadi)."
    if cl == "net share":
        return "Share name   Resource                        Remark\nC$           C:\\                             Default share\nDarslik      D:\\Darsliklar                   O‘quv papkasi"
    if cl == "net use":
        return "Status       Local     Remote                    Network\nOK           Z:        \\\\SERVER\\Umumiy           Microsoft Windows Network"
    if "systeminfo | findstr" in cl:
        return "OS Name:                   Microsoft Windows 11 Pro\nOS Version:                10.0.22631 N/A Build 22631"
    if "systeminfo" in cl:
        return "Host Name:                 MEHNATKASH-PC\nOS Name:                   Microsoft Windows 11 Pro\nOS Version:                10.0.22631 Build 22631\nTotal Physical Memory:     16,254 MB\nProcessor(s):              1 Processor(s) Installed — Intel Core i5-12400"
    if cl == "ver":
        return "Microsoft Windows [Version 10.0.22631.4317]"
    if cl == "vol":
        return " Volume in drive C is Windows\n Volume Serial Number is 4A7C-9E21"
    if cl == "dir /a":
        return " Directory of C:\\Users\\Oquvchi\n<DIR>   .\n<DIR>   ..\n<DIR>   AppData  [Hidden]\n        desktop.ini  [Hidden]\n        dars.txt     1,240 bytes\n        rasm.jpg   428,100 bytes"
    if cl == "dir /s":
        return " Directory of C:\\Users\\Oquvchi\\Loyiha\n   plan.txt       512 bytes\n Directory of C:\\Users\\Oquvchi\\Loyiha\\Rasm\n   foto1.jpg  215,040 bytes\n(Ko‘p bo‘lsa Ctrl + C bilan to‘xtating!)"
    if "dir /o:-s" in cl:
        return " Directory of C:\\Users\\Oquvchi (kattasidan kichigiga)\n   video.mp4   142,800,000 bytes\n   rasm.jpg        428,100 bytes\n   dars.txt          1,240 bytes"
    if "dir /s /b *.pdf" in cl:
        return "Natija pdf_royxat.txt fayliga yozildi:\n  C:\\Users\\Oquvchi\\Documents\\Windows_Ustasi.pdf\n  C:\\Users\\Oquvchi\\Downloads\\Jadval.pdf"
    if cl == "dir":
        return " Directory of C:\\Users\\Oquvchi\n<DIR>   Desktop\n<DIR>   Documents\n<DIR>   Downloads\n        fayl.txt         2,048 bytes\n        eski.txt           512 bytes\n        3 File(s)     430,660 bytes"
    if cl == "tree /f":
        return "Folder PATH listing\n├───Desktop\n│       shortcut.lnk\n├───Documents\n│       dars.txt\n└───Downloads\n        jadval.pdf"
    if cl == "tree":
        return "Folder PATH listing\n├───Desktop\n├───Documents\n│   └───Sinov\n└───Downloads"
    if cl.startswith("md ") or cl.startswith("mkdir "):
        return "Yangi papka muvaffaqiyatli yaratildi!"
    if cl.startswith("cd "):
        return "Joriy papka o‘zgartirildi (sandbox)."
    if cl.startswith("type "):
        return "Salom! Bu Windows Ustasi o‘quv faylining namuna matnidir.\nBugun CMD va PowerShell buyruqlarini o‘rganmoqdamiz."
    if cl.startswith("find ") or cl.startswith("findstr "):
        return "---------- fayl.txt\n2-qator: Bu qatorda qidirilayotgan so‘z topildi."
    if cl.startswith(("copy ", "xcopy ", "robocopy ")):
        if "/mir" in cl:
            return "[XAVFLI! — QAYTARILADIGAN DEMO] Mirror bajarildi: manzildagi ortiqcha fayl o‘chirildi (demo)."
        return "        1 file(s) / papka muvaffaqiyatli nusxalandi (demo)."
    if cl.startswith("move "):
        return "        1 file(s) moved (ko‘chirildi)."
    if cl.startswith("rename "):
        return "Fayl nomi ‘yangi.txt’ ga o‘zgartirildi."
    if cl.startswith("attrib +h"):
        return "Fayl yashirin (Hidden) holatga o‘tkazildi."
    if cl.startswith("attrib -h"):
        return "Fayl yana ko‘rinadigan holatga qaytarildi."
    if cl.startswith("mklink "):
        return "symbolic link created for Link.txt <<===>> Target.txt (demo)."
    if cl.startswith("del /f /s /q") or cl.startswith("rd /s /q"):
        return "[XAVFLI! — QAYTARILADIGAN DEMO] Ko‘rsatilgan vaqtincha fayl/papka so‘ramasdan o‘chirildi.\n‘Qayta boshlash’ bilan tiklash mumkin."
    if cl.startswith("del "):
        return "Fayl o‘chirildi (Savatga tushmadi — demo muhitida qaytarish mumkin)."
    if cl.startswith("where "):
        return "C:\\Windows\\System32\\notepad.exe\nC:\\Windows\\notepad.exe"
    if cl.startswith("assoc "):
        return ".txt=txtfilelegacy"
    if cl == "set":
        return "PATH=C:\\Windows\\System32;C:\\Windows\nTEMP=C:\\Users\\Oquvchi\\AppData\\Local\\Temp\nUSERPROFILE=C:\\Users\\Oquvchi\nUSERNAME=Oquvchi"
    if "title " in cl and "color " in cl:
        return "Oyna sarlavhasi ‘Darslik’ ga, matn rangi yashil (0a) ga o‘zgartirildi!"
    if "reg query" in cl:
        return "HKEY_LOCAL_MACHINE\\Software\\Microsoft\nHKEY_LOCAL_MACHINE\\Software\\Classes"
    if "reg add" in cl:
        return "The operation completed successfully. (HKCU\\Software\\Test\\TestValue = 'Salom', demo)"
    if "reg export" in cl:
        return "The operation completed successfully. (D:\\backup.reg saqlandi, demo)"
    if "reg delete" in cl or "reg import" in cl:
        return "[XAVFLI! — QAYTARILADIGAN DEMO] Reestr bo‘limi o‘zgartirildi (sandbox)."
    if "bcdedit" in cl:
        return "Windows Boot Manager\n--------------------\nidentifier              {bootmgr}\ndescription             Windows Boot Manager\nWindows Boot Loader\nidentifier              {current}\nosdevice                partition=C:"
    if "bootrec /scanos" in cl:
        return "Scanning all disks for Windows installations.\nTotal identified Windows installations: 1\n[1]  C:\\Windows"
    if "bootrec /rebuildbcd" in cl or "bcdboot " in cl:
        return "[XAVFLI! — QAYTARILADIGAN DEMO] Boot yozuvi qayta tuzildi (faqat WinRE/sandbox demo)."
    if "schtasks /query" in cl:
        return "TaskName          Next Run Time       Status\n\\Backup           24.12.2026 02:00    Ready\n\\Haftalik         28.12.2026 09:00    Ready"
    if "schtasks /create" in cl:
        return "SUCCESS: The scheduled task has successfully been created (demo)."
    if "schtasks /run" in cl:
        return "SUCCESS: Attempted to run the scheduled task \"Backup\" (demo)."
    if "schtasks /end" in cl:
        return "SUCCESS: The scheduled task \"Backup\" has been terminated (demo)."
    if "schtasks /change" in cl:
        return "SUCCESS: The parameters of scheduled task \"Backup\" have been changed (demo)."
    if "schtasks /delete" in cl:
        return "SUCCESS: The scheduled task \"Backup\" was successfully deleted (demo)."
    # PowerShell & winget
    if "get-process" in cl and "where-object" in cl:
        return "Handles  NPM(K)    PM(K)   CPU(s)   Id  ProcessName\n   1420      68   384200   184.52 4820  chrome\n    980      52   261000   121.10 6104  Code"
    if "get-process" in cl:
        return "Handles  NPM(K)    PM(K)   CPU(s)   Id  ProcessName\n   1420      68   384200   184.52 4820  chrome\n    812      41   112400    45.20 4120  explorer\n    310      19    18320     1.04 8412  notepad"
    if "stop-process" in cl:
        return "Jarayon majburan to‘xtatildi (Stop-Process -Force, demo)."
    if "get-service" in cl and "running" in cl:
        return "Status   Name        DisplayName\nRunning  Audiosrv    Windows Audio\nRunning  Spooler     Print Spooler\nRunning  WinDefend   Microsoft Defender Antivirus"
    if "get-service" in cl:
        return "Status   Name        DisplayName\nRunning  Audiosrv    Windows Audio\nRunning  Spooler     Print Spooler\nStopped  wuauserv    Windows Update"
    if "stop-service" in cl:
        return "Xizmat to‘xtatildi (Stop-Service Spooler, demo)."
    if "start-service" in cl:
        return "Xizmat ishga tushirildi (Start-Service Spooler, demo)."
    if "get-childitem" in cl and "100mb" in cl:
        return "Mode    Length(MB)   Name\n-a---       412.6    C:\\Users\\Oquvchi\\Videos\\dars.mp4\n-a---       185.2    C:\\Users\\Oquvchi\\Downloads\\setup.exe"
    if "get-childitem" in cl and "sort-object" in cl:
        return "Name           Length\nvideo.mp4    142800000\nrasm.jpg        428100\nfayl.txt          2048"
    if "get-childitem" in cl and "-recurse -force" in cl:
        return "C:\\Users\\Oquvchi\\dars.txt\nC:\\Users\\Oquvchi\\desktop.ini [Hidden]\nC:\\Users\\Oquvchi\\Sinov\\namuna.txt"
    if "get-childitem" in cl:
        return "Mode   LastWriteTime        Length  Name\nd----  23.12.2026  07:45            Desktop\nd----  23.12.2026  07:45            Documents\n-a---  22.12.2026  19:10     2048   fayl.txt"
    if "copy-item" in cl:
        return "Papka va barcha ichki fayllar D:\\Dest ga nusxalandi (demo)."
    if "compress-archive" in cl:
        return "ZIP arxiv yaratildi: D:\\backup.zip (demo)."
    if "expand-archive" in cl:
        return "ZIP arxiv ochildi: C:\\Extract papkasiga chiqarildi (demo)."
    if "remove-item" in cl:
        return "[XAVFLI! — QAYTARILADIGAN DEMO] C:\\Temp\\Test ichidagi barcha fayllar bilan o‘chirildi (sandbox)."
    if "test-connection" in cl:
        return "Source         Destination   IPV4Address      Bytes  Time(ms)\nMEHNATKASH-PC  google.com    142.250.185.78   32     26\nMEHNATKASH-PC  google.com    142.250.185.78   32     25\nMEHNATKASH-PC  google.com    142.250.185.78   32     27\nMEHNATKASH-PC  google.com    142.250.185.78   32     24"
    if "test-netconnection" in cl:
        return "ComputerName     : google.com\nRemoteAddress    : 142.250.185.78\nRemotePort       : 443\nTcpTestSucceeded : True"
    if "get-netipconfiguration" in cl:
        return "InterfaceAlias       : Wi-Fi\nIPv4Address          : 192.168.1.105\nIPv4DefaultGateway   : 192.168.1.1\nDNSServer            : {8.8.8.8, 1.1.1.1}"
    if "get-netadapter" in cl:
        return "Name      InterfaceDescription             Status       LinkSpeed\nWi-Fi     Intel Wi-Fi 6 AX201              Up           433.3 Mbps\nEthernet  Realtek PCIe GbE                 Disconnected 0 bps"
    if "invoke-webrequest" in cl:
        return "StatusCode        : 200\nStatusDescription : OK\nContent           : <!doctype html><html><title>Example Domain</title>..."
    if "get-localuser" in cl:
        return "Name          Enabled  Description\nAdministrator False    Built-in account\nOquvchi       True     O‘quv profili"
    if "get-localgroup" in cl:
        return "Name             Description\nAdministrators   Full system access\nUsers            Standard users"
    if "get-computerinfo" in cl:
        return "WindowsProductName : Windows 11 Pro\nWindowsVersion     : 23H2\nCsProcessors       : {Intel(R) Core(TM) i5-12400}\nCsTotalPhysicalMemory : 17043587072"
    if "win32_operatingsystem" in cl:
        return "Caption                   Version     OSArchitecture\nMicrosoft Windows 11 Pro  10.0.22631  64-bit"
    if "win32_processor" in cl:
        return "Name                          NumberOfCores  MaxClockSpeed\nIntel(R) Core(TM) i5-12400    6              2500"
    if "win32_physicalmemoryarray" in cl:
        return "MemoryDevices  MaxCapacity\n4              67108864  (= 64 GB)"
    if "win32_physicalmemory" in cl:
        return "Capacity    Speed  Manufacturer\n8589934592  3200   Kingston\n8589934592  3200   Kingston"
    if "win32_baseboard" in cl:
        return "Product       Manufacturer\nB660M-A WIFI  ASUS"
    if "win32_bios" in cl:
        return "SerialNumber     SMBIOSBIOSVersion\nMN2026-DEMO-881  2802"
    if "win32_videocontroller" in cl:
        return "Name                       DriverVersion\nIntel(R) UHD Graphics 730  31.0.101.4502"
    if "win32_battery" in cl:
        return "EstimatedChargeRemaining : 84%\nBatteryStatus            : 2 (Zaryadlanmoqda)"
    if "win32_startupcommand" in cl:
        return "Name       Command\nOneDrive   \"C:\\Users\\Oquvchi\\AppData\\Local\\Microsoft\\OneDrive\\OneDrive.exe\"\nTelegram   \"C:\\Users\\Oquvchi\\AppData\\Roaming\\Telegram Desktop\\Telegram.exe\""
    if "get-volume" in cl:
        return "DriveLetter  FriendlyName  FileSystem  HealthStatus  SizeRemaining  Size\nC            Windows       NTFS        Healthy       76.8 GB        237.9 GB\nD            Malumot       NTFS        Healthy       312.4 GB       500.0 GB"
    if "get-disk" in cl:
        return "Number  Friendly Name         Partition Style  Total Size\n0       Samsung SSD 980 500G  GPT              465.76 GB"
    if "get-physicaldisk" in cl:
        return "FriendlyName         MediaType  HealthStatus  OperationalStatus  Size\nSamsung SSD 980 500G SSD        Healthy       OK                 465.76 GB"
    if "get-winevent" in cl:
        return "TimeCreated          Id    LevelDisplayName  Message\n23.12.2026 07:40     6005  Information       Event Log service started\n22.12.2026 21:14     41    Critical          Kernel-Power unexpected restart (namuna)"
    if "get-hotfix" in cl:
        return "Source         Description      HotFixID   InstalledOn\nMEHNATKASH-PC  Security Update  KB5046633  15.11.2026\nMEHNATKASH-PC  Update           KB5044285  10.10.2026"
    if "get-command" in cl:
        return "CommandType  Name\nCmdlet       Add-Content\nCmdlet       Copy-Item\nCmdlet       Get-ChildItem\nCmdlet       Get-Process\n... (1000+ cmdlet)"
    if "get-help" in cl:
        return "NAME\n    Get-Process\nSYNTAX\n    Get-Process [[-Name] <string[]>]\nRELATED LINKS\n    Stop-Process"
    if "get-executionpolicy" in cl:
        return "Restricted"
    if "set-executionpolicy" in cl:
        return "Execution Policy ‘RemoteSigned’ (CurrentUser) ga o‘zgartirildi (demo)."
    if "winget list" in cl:
        return "Name                  Id                         Version\nGoogle Chrome         Google.Chrome              131.0.6778\n7-Zip 24.08           7zip.7zip                  24.08\nVLC media player      VideoLAN.VLC               3.0.21"
    if "winget search" in cl:
        return "Name           Id             Version   Source\n7-Zip          7zip.7zip      24.09     winget\nGoogle Chrome  Google.Chrome  131.0     winget"
    if "winget install" in cl:
        return "Found package...\nDownloading...\nSuccessfully installed! (Soxta demo — haqiqiy o‘rnatish bajarilmadi)"
    if "winget upgrade --all" in cl:
        return "Yangilanishi bor paketlar tekshirilmoqda...\n1) 7zip.7zip: 24.08 -> 24.09\n2) Notepad++.Notepad++: 8.6.9 -> 8.7\n(Demo yakunlandi — ayrim paketlar tasdiq talab qilishi mumkin)"
    if "winget upgrade" in cl:
        return "Name        Id                   Version   Available\n7-Zip       7zip.7zip            24.08     24.09\nNotepad++   Notepad++.Notepad++  8.6.9     8.7"
    if "winget uninstall" in cl:
        return "Successfully uninstalled package! (Soxta demo)"
    if "winget export" in cl:
        return "Installed package list exported to D:\\apps.json (demo)."
    if "winget import" in cl:
        return "Reading D:\\apps.json... 6 ta paket topildi, demo o‘rnatish bajarildi."
    if "papka%i" in cl or "papka$_" in cl:
        return "Papka1, Papka2, Papka3, Papka4, Papka5, Papka6, Papka7, Papka8, Papka9, Papka10 yaratildi!"
    if "rasm_{0:d2}" in cl:
        return "IMG_8421.jpg -> rasm_01.jpg\nIMG_8422.jpg -> rasm_02.jpg\nIMG_8423.jpg -> rasm_03.jpg"
    if "start-process" in cl:
        return "Brauzerda ochilmoqda: https://github.com, https://google.com (demo)"
    if "get-random -count 16" in cl:
        return "K9xM4pQ7wR2tL8vB  (namuna tasodifiy parol — kriptografik emas)"
    if "wttr.in" in cl:
        return "Andijan, Uzbekistan\n  Partly cloudy   +8 °C\n  Wind: 11 km/h     (namuna ma’lumot)"
    if "ifconfig.me" in cl:
        return "203.0.113.42  (namuna tashqi IP)"
    if "checkpoint-computer" in cl:
        return "Tiklash nuqtasi yaratildi: ‘Sinovdan oldin’ (System Protection demo)."
    if "tozalash" in cl or "del /q /f /s \"%temp%" in cl:
        return "Vaqtincha fayllar tozalanmoqda...\n[XAVFLI! — QAYTARILADIGAN DEMO] %temp% ichidagi namunaviy fayllar o‘chirildi.\nTayyor! Press any key to continue . . ."
    if "matrix" in cl or "goto a" in cl:
        return "1846763342650019169\n15724114782935826962\n24464057052814523281\n16827099610049102995\n(Cheksiz yashil raqamlar — to‘xtatish: Ctrl + C)"
    if "speechsynthesizer" in cl:
        return "Ovoz sintezi ishga tushdi (PS 5.1, inglizcha talaffuz): \"Salom, men Windows ustasiman\""
    if "trimstart('.')" in cl:
        return "pdf/ -> hisobot.pdf ko‘chirildi\njpg/ -> rasm.jpg ko‘chirildi\ndocx/ -> dars.docx ko‘chirildi"
    if cl == "cls":
        return "[Terminal ekrani tozalandi]"
    if cl == "exit":
        return "[Terminal oynasi yopildi]"
    if cl == "explorer .":
        return "File Explorer joriy papkada (C:\\Users\\Oquvchi) ochildi!"
    if "f7" in cl:
        return "[Tarix oynasi: 1) ipconfig  2) dir  3) ping 8.8.8.8]"
    if "tab" in cl:
        return "C:\\Users\\Oquvchi\\Doc  [Tab] →  C:\\Users\\Oquvchi\\Documents\\"
    if " | clip" in cl:
        return "Buyruq natijasi Clipboard (xotira) ga nusxalandi — Ctrl+V bilan joylang!"
    if " > " in cl:
        return "Buyruq natijasi faylga saqlandi (demo)."
    if "/?" in cl:
        return "Displays a list of files and subdirectories in a directory.\nDIR [drive:][path][filename] [/A] [/S] [/P] [/O:sortorder]"
    if "ctrl + c" in cl:
        return "^C\nBatch job terminated (buyruq darhol to‘xtatildi)!"
    if "pause" in cl:
        return "[Chiqish vaqtincha to‘xtatildi — davom etish: Ctrl+Q yoki Enter]"
    return f"'{cmd}' bajarildi (soxta o‘quv demo).\nNatija: {clean_purpose_sentence(item)}"


# ── Honest Hint Generator (NO fake etymologies!) ──────────────────────────────
def build_honest_hint(item: dict) -> dict:
    cmd = item["command"]
    txt = f"{item.get('purpose','')} {item.get('explanation','')}"
    tl = txt.lower()
    tt = item["tableType"]
    cl = cmd.lower()

    # Check if command is a simple modifier + single letter whose English word is IN the book text
    m = re.match(r"^(?:Win|Ctrl|Alt)\s*\+\s*(?:Shift\s*\+\s*)?([A-Za-z])$", cmd.strip())
    if m:
        ch = m.group(1).lower()
        if ch in BOOK_CONFIRMED_LETTERS:
            letter, eng = BOOK_CONFIRMED_LETTERS[ch]
            # Verify at least one of the English words appears in the book row text
            eng_words = [w.strip().lower() for w in eng.split("/")]
            matched = [w for w in eng_words if w in tl]
            if matched:
                mw = matched[0].capitalize()
                return {
                    "question": "Nega shu tugmalar?",
                    "text": f"‘{letter}’ harfi kitobda ko‘rsatilgan ‘{mw}’ so‘zi bilan bog‘liq — shunday eslab qolish oson!",
                    "hasConfirmedLetter": True,
                }

    # Contextual honest memory aids (without inventing fake letter origins)
    if cl == "ctrl + v":
        return {"question": "Buni qanday eslab qolaman?", "text": "Klaviaturada C (Copy) va X dan keyin V yonma-yon turadi: Copy (C) → Cut (X) → Paste (V) ketma-ketligi!", "hasConfirmedLetter": False}
    if cl == "ctrl + x":
        return {"question": "Buni qanday eslab qolaman?", "text": "X shakli qaychiga o‘xshaydi — kesib olib boshqa joyga ko‘chirish uchun C va V orasida joylashgan.", "hasConfirmedLetter": False}
    if cl == "ctrl + z":
        return {"question": "Buni qanday eslab qolaman?", "text": "Z klaviaturaning eng chap pastki burchagida turadi — xato qilsangiz, darhol bitta qadam orqaga qaytarish oson.", "hasConfirmedLetter": False}
    if "ctrl + y" in cl:
        return {"question": "Buni qanday eslab qolaman?", "text": "Z (orqaga) ning jufti — Ctrl+Z bilan bekor qilgan amal yoqib qolsa, Ctrl+Y bilan qaytaring.", "hasConfirmedLetter": False}
    if tt == "mouse":
        return {"question": "Buni qanday eslab qolaman?", "text": "Sichqonchaning chap tugmasi tanlaydi/ochadi, o‘ng tugmasi menyu chiqaradi, g‘ildirak esa nafaqat aylanadi — bosiladi ham!", "hasConfirmedLetter": False}
    if tt == "touchpad":
        return {"question": "Buni qanday eslab qolaman?", "text": "Barmoqlar soniga qarang: 1 — bosish/sudrash, 2 — o‘ng klik/scroll/zoom, 3 — oynalar, 4 — virtual ish stollari.", "hasConfirmedLetter": False}
    if tt == "winr":
        if ".cpl" in cl:
            return {"question": "Buni qanday eslab qolaman?", "text": "‘.cpl’ kengaytmasi klassik boshqaruv oynasini (Control Panel) bildiradi. Win + R → yozing → Enter!", "hasConfirmedLetter": False}
        if ".msc" in cl:
            return {"question": "Buni qanday eslab qolaman?", "text": "‘.msc’ tizim boshqaruv konsollarini ochadi. Avval vazifasini tekshiring, Admin kerak bo‘lsa o‘qituvchidan so‘rang.", "hasConfirmedLetter": False}
        if "ms-settings:" in cl:
            return {"question": "Buni qanday eslab qolaman?", "text": "‘ms-settings:’ dan keyin qaysi bo‘lim kerakligi inglizcha yoziladi — Windows Sozlamalarga to‘g‘ridan-to‘g‘ri sakratadi.", "hasConfirmedLetter": False}
        if "shell:" in cl:
            return {"question": "Buni qanday eslab qolaman?", "text": "‘shell:’ dan keyin tizim papkasi nomi yoziladi — uzoq manzil qidirmay darhol ochiladi.", "hasConfirmedLetter": False}
        if "shutdown" in cl:
            return {"question": "Buni qanday eslab qolaman?", "text": "Kalitlarga e’tibor bering: /s — o‘chirish, /r — qayta yoqish, /a — bekor qilish, /t — soniyada kutish vaqti.", "hasConfirmedLetter": False}
        return {"question": "Buni qanday eslab qolaman?", "text": f"Win + R ni bosing, ‘{cmd}’ deb qo‘shtirnoqsiz yozing va Enter bosing.", "hasConfirmedLetter": False}
    if tt == "cmd":
        if cl.startswith("slmgr"):
            return {"question": "Buni qanday eslab qolaman?", "text": "Oxiridagi kalitga qarang: /xpr, /dli, /dlv — faqat ko‘rish; /ipk, /ato, /upk — o‘zgartiruvchi (Admin kerak).", "hasConfirmedLetter": False}
        if cl.startswith("sc "):
            return {"question": "Buni qanday eslab qolaman?", "text": "Muhim qoida: CMD dagi sc buyrug‘ida ‘=’ belgisidan KEYIN albatta bitta bo‘sh joy (probel) qo‘yiladi!", "hasConfirmedLetter": False}
        if cl.startswith("schtasks"):
            return {"question": "Buni qanday eslab qolaman?", "text": "Asosiy kalitlar: /tn — vazifa nomi, /tr — dastur manzili, /sc — davriylik, /st — soat:daqiqa.", "hasConfirmedLetter": False}
        return {"question": "Buni qanday eslab qolaman?", "text": f"CMD oynasida ‘{cmd}’ buyrug‘ini eslash uchun uning asosiy qismini vazifasi bilan bog‘lang; yordam uchun /? qo‘shing.", "hasConfirmedLetter": False}
    if tt in ("powershell", "winget"):
        if "-" in cmd and tt == "powershell":
            return {"question": "Buni qanday eslab qolaman?", "text": "PowerShell buyruqlari ‘Fe’l-Ot’ ko‘rinishida tuziladi (masalan, Get-Process, Stop-Service). Tab tugmasi nomi bilan yordam beradi!", "hasConfirmedLetter": False}
        if tt == "winget":
            return {"question": "Buni qanday eslab qolaman?", "text": "winget dan keyin oddiy harakat yoziladi: list (ko‘rish), search (qidirish), install (o‘rnatish), upgrade (yangilash), uninstall (o‘chirish).", "hasConfirmedLetter": False}
    if tt == "compare":
        return {"question": "Buni qanday eslab qolaman?", "text": "Qisqa eski shakl — CMD; uzunroq tushunarli ‘Fe’l-Ot’ shakli — PowerShell.", "hasConfirmedLetter": False}
    if tt == "scenario":
        return {"question": "Qaysi tartibda eslab qolaman?", "text": "Muammoni avval eng oddiy tekshiruvdan boshlang, keyin chuqurroq buyruqqa o‘ting. Admin qadamlaridan oldin tiklash nuqtasi yarating.", "hasConfirmedLetter": False}
    if tt == "script":
        return {"question": "Buni qanday eslab qolaman?", "text": "Skriptni ishlatishdan oldin har bir qatorini o‘qib chiqing va doim sinov papkasida (md Test) tekshiring.", "hasConfirmedLetter": False}
    return {"question": "Buni qanday eslab qolaman?", "text": f"Vazifasi bilan birga 2 marta ovoz chiqarib takrorlang: ‘{cmd}’ → {clean_purpose_sentence(item)}", "hasConfirmedLetter": False}


# ── Step-by-Step Animation Spec Builder ───────────────────────────────────────
def build_scene_spec(item: dict, scene_type: str, input_where: str, key_spec: dict, term_out: str, cmd_override: str | None = None) -> dict:
    cmd = cmd_override or item["command"]
    tt = item["tableType"]
    purpose = clean_purpose_sentence(item)

    if tt == "mouse":
        before = "Fayl yoki havola hali tanlanmagan, ekran oddiy holatda."
        after = purpose
        steps = [
            {"caption": "Kursorni kerakli ob’ekt ustiga olib boring.", "slowDetail": "Sichqonchani sekin surib, ko‘rsatkich aynan kerakli fayl, matn yoki havola ustida turganiga ishonch hosil qiling.", "pointerTarget": "target-item", "keys": [], "typedText": "", "transition": "hover"},
            {"caption": f"Amalni bajaring: {cmd}.", "slowDetail": f"Sichqonchada ‘{cmd}’ amalini aniq bajaring. Ekrandagi tugma yoritiladi.", "pointerTarget": "target-item", "keys": [cmd], "typedText": "", "transition": "action"},
            {"caption": f"Natija: {after}", "slowDetail": "Amal bajarilgandan keyingi ekran holatini ‘Oldin / Keyin’ solishtirish oynasida ko‘ring.", "pointerTarget": "result-area", "keys": [], "typedText": "", "transition": "result"},
        ]
    elif tt == "touchpad":
        before = "Touchpad bo‘sh, barmoq hali tegmagan."
        after = purpose
        steps = [
            {"caption": "Barmoqlaringizni touchpad markaziga qo‘ying.", "slowDetail": "Noutbuk sensorli panelining (Precision Touchpad) o‘rtasiga barmoqlarni tekis qo‘ying.", "pointerTarget": "touchpad-center", "keys": [], "typedText": "", "transition": "ready"},
            {"caption": f"Jestni bajaring: {cmd}.", "slowDetail": f"Kitobda ko‘rsatilgan ‘{cmd}’ harakatini bir tekis bajaring.", "pointerTarget": "touchpad-move", "keys": [cmd], "typedText": "", "transition": "action"},
            {"caption": f"Natija: {after}", "slowDetail": "Windows ekrani jestga qanday javob berganini kuzating.", "pointerTarget": "result-area", "keys": [], "typedText": "", "transition": "result"},
        ]
    elif tt == "winr":
        before = "Ish stoli ochiq; kerakli tizim oynasi hali ochilmagan."
        after = f"‘{cmd}’ natijasi ochildi: {purpose}"
        steps = [
            {"caption": "Win + R tugmalarini bosing.", "slowDetail": "Avval Win tugmasini ushlab turing, so‘ng R ni bosib qo‘yib yuboring — ‘Run’ oynasi ochiladi.", "pointerTarget": "run-box", "keys": ["Win", "R"], "typedText": "", "transition": "open-run"},
            {"caption": f"Buyruqni yozing: {cmd}", "slowDetail": "Qo‘shtirnoqsiz, imlo xatosiz kiriting. Agar (Admin) kerak bo‘lsa, Enter o‘rniga Ctrl + Shift + Enter bosing.", "pointerTarget": "run-input", "keys": [], "typedText": cmd, "transition": "typing"},
            {"caption": "Enter tugmasini bosing.", "slowDetail": "Enter (yoki OK tugmasi) bosilishi bilan buyruq bajariladi.", "pointerTarget": "run-ok", "keys": ["Enter"], "typedText": cmd, "transition": "enter"},
            {"caption": f"Natija: {purpose}", "slowDetail": "Ekranda ochilgan oyna yoki natijani ‘Oldin / Keyin’ bo‘limida tekshiring.", "pointerTarget": "result-area", "keys": [], "typedText": cmd, "transition": "result"},
        ]
    elif tt in ("cmd", "powershell", "winget", "script"):
        shell_name = "PowerShell" if tt in ("powershell", "winget") or scene_type == "powershell" else "CMD"
        opener = "Win + X → Terminal" if shell_name == "PowerShell" else "Win + R → cmd"
        before = f"{shell_name} oynasi ochiq, kursor kutish holatida."
        after = purpose
        steps = [
            {"caption": f"{shell_name} oynasini oching ({opener}).", "slowDetail": f"Admin kerak bo‘ladigan buyruqlarda Ctrl + Shift + Enter ishlating (kattalar/o‘qituvchi ruxsati bilan).", "pointerTarget": "terminal-area", "keys": ["Win", "X"] if shell_name == "PowerShell" else ["Win", "R"], "typedText": "", "transition": "open-term"},
            {"caption": f"Buyruqni kiriting: {cmd[:60]}{'…' if len(cmd)>60 else ''}", "slowDetail": "Harflarni ketma-ket tekshirib yozing; bo‘sh joylar va / yoki - belgilarini adashtirmang.", "pointerTarget": "terminal-input", "keys": [], "typedText": cmd, "transition": "typing"},
            {"caption": "Enter bosing va natijani kuzating.", "slowDetail": "Haqiqiy Windows o‘rniga ushbu xavfsiz o‘quv oynasida soxta natija chiqadi.", "pointerTarget": "terminal-output", "keys": ["Enter"], "typedText": cmd, "transition": "enter"},
            {"caption": f"Natija: {purpose}", "slowDetail": "Terminal chiqishini diqqat bilan o‘qing — xatolar yoki ogohlantirishlarni ajrating.", "pointerTarget": "terminal-output", "keys": [], "typedText": cmd, "transition": "result"},
        ]
    elif tt == "compare":
        before = "Bir xil vazifa CMD va PowerShell da turlicha yoziladi."
        after = purpose
        steps = [
            {"caption": f"CMD varianti: {item.get('cmdVariant','')}", "slowDetail": "Eski klassik buyruqlar qatorida qisqa buyruq yoziladi.", "pointerTarget": "cmd-pane", "keys": [], "typedText": item.get("cmdVariant", ""), "transition": "typing"},
            {"caption": f"PowerShell muqobili: {item.get('psVariant','')}", "slowDetail": "Zamonaviy PowerShell da ‘Fe’l-Ot’ ko‘rinishidagi muqobili ishlatiladi.", "pointerTarget": "ps-pane", "keys": [], "typedText": item.get("psVariant", ""), "transition": "action"},
            {"caption": f"Natija (ikkalasi bir xil vazifa): {purpose}", "slowDetail": "Ikkala terminalning chiqishini yonma-yon solishtiring.", "pointerTarget": "result-area", "keys": [], "typedText": "", "transition": "result"},
        ]
    elif tt == "scenario":
        s_lines = item.get("stepsRaw") or [item.get("explanation", "")]
        before = f"Muammo: {item['command']}"
        after = "Barcha qadamlar bajarilib, muammo bartaraf etish yo‘li tekshirildi."
        steps = [{"caption": f"Vaziyat: {item['command']}", "slowDetail": "Avval muammo belgilarini aniqlab, shoshmasdan 1-qadamdan boshlang.", "pointerTarget": "result-area", "keys": [], "typedText": "", "transition": "ready"}]
        for si, sl in enumerate(s_lines, 1):
            steps.append({
                "caption": sl[:110] + ("…" if len(sl) > 110 else ""),
                "slowDetail": sl,
                "pointerTarget": "terminal-output",
                "keys": [],
                "typedText": "",
                "transition": "action" if si < len(s_lines) else "result",
            })
    else:
        # Keyboard shortcuts & guides
        before = f"‘{input_where}’ ochiq — amal hali bajarilmagan."
        after = purpose
        if key_spec.get("sequence"):
            seq = key_spec["sequence"]
            steps = [{"caption": "Boshlang‘ich holat tayyor.", "slowDetail": f"Ish joyi: {input_where}. Ketma-ket tugmalarni tartib bilan bosing.", "pointerTarget": "stage-center", "keys": [], "typedText": "", "transition": "ready"}]
            for idx_s, grp in enumerate(seq, 1):
                steps.append({
                    "caption": f"{idx_s}-qadam: {' + '.join(grp)} tugmasini bosing.",
                    "slowDetail": f"Bir vaqtda bosiladigan tugmalarni ushlab turing, keyingi guruhga o‘tishdan oldin qo‘yib yuboring.",
                    "pointerTarget": "stage-center",
                    "keys": grp,
                    "typedText": "",
                    "transition": "action",
                })
            steps.append({"caption": f"Natija: {purpose}", "slowDetail": "Ekran holati o‘zgarganini ‘Oldin / Keyin’ solishtirishida ko‘ring.", "pointerTarget": "result-area", "keys": [], "typedText": "", "transition": "result"})
        else:
            ks = key_spec.get("keys") or []
            hold = key_spec.get("hold") or []
            tap = key_spec.get("tap") or ""
            steps = [
                {"caption": f"Ish joyiga e’tibor bering: {input_where}.", "slowDetail": "Amal to‘g‘ri ishlashi uchun kerakli oyna faol bo‘lishi kerak.", "pointerTarget": "stage-center", "keys": [], "typedText": "", "transition": "ready"},
            ]
            if hold:
                steps.append({
                    "caption": f"Avval ushlab turing: {' + '.join(hold)}.",
                    "slowDetail": f"Barmog‘ingizni {' va '.join(hold)} tugmasidan ko‘tarmang (virtual klaviaturada bir marta bosib qulflang).",
                    "pointerTarget": "kbd-hold",
                    "keys": hold,
                    "typedText": "",
                    "transition": "hold",
                })
            if tap:
                steps.append({
                    "caption": f"Endi bosing: {tap}.",
                    "slowDetail": f"‘{' + '.join(hold)}’ ushlab turilgan holda ‘{tap}’ ni bir marta bosing.",
                    "pointerTarget": "kbd-tap",
                    "keys": ks,
                    "typedText": "",
                    "transition": "action",
                })
            steps.append({
                "caption": f"Natija: {purpose}",
                "slowDetail": "Ekranda yuz bergan o‘zgarishni ko‘ring va xohlasangiz ‘Bajarib ko‘rish’ rejimiga o‘ting.",
                "pointerTarget": "result-area",
                "keys": [],
                "typedText": "",
                "transition": "result",
            })

    return {
        "sceneType": scene_type,
        "beforeState": before,
        "afterState": after,
        "steps": steps,
    }


# ── Deterministic Quiz Builder (same-category distractors!) ───────────────────
def build_item_quiz(item: dict, pool_by_type: dict) -> dict:
    iid = item["id"]
    tt = item["tableType"]
    pool = [x for x in pool_by_type.get(tt, []) if x["id"] != iid and x["command"] != item["command"]]
    # Deterministic pseudo-random pick using hash of item id
    h = int(hashlib.md5(iid.encode("utf-8")).hexdigest()[:8], 16)
    distractors = []
    if pool:
        step = max(1, len(pool) // 3)
        for k in range(3):
            pick = pool[(h + k * step) % len(pool)]
            if pick["command"] not in [d["command"] for d in distractors] and pick["command"] != item["command"]:
                distractors.append(pick)
        idx = 0
        while len(distractors) < 3 and idx < len(pool):
            if pool[idx]["command"] not in [d["command"] for d in distractors]:
                distractors.append(pool[idx])
            idx += 1

    short_cmd = item["command"] if len(item["command"]) <= 78 else item["command"][:75] + "…"
    options = [short_cmd] + [d["command"] if len(d["command"]) <= 78 else d["command"][:75] + "…" for d in distractors[:3]]
    # Rotate answer position deterministically
    shift = h % max(1, len(options))
    rotated = options[shift:] + options[:shift]
    ans_idx = rotated.index(short_cmd)

    purp = clean_purpose_sentence(item)
    if tt == "scenario":
        q_text = f"Qaysi muammo holatida quyidagi yechim tartibi qo‘llanadi?\n‘{item.get('stepsRaw', [''])[0][:95]}…’"
    elif tt == "mouse":
        q_text = f"Sichqonchada quyidagi vazifa qaysi amal bilan bajariladi?\n{purp}"
    elif tt == "touchpad":
        q_text = f"Touchpad da quyidagi vazifa qaysi jest bilan bajariladi?\n{purp}"
    elif tt == "winr":
        q_text = f"Win + R oynasiga qaysi buyruq yozilsa, quyidagi natija chiqadi?\n{purp}"
    elif tt in ("cmd", "powershell", "winget", "script"):
        q_text = f"Quyidagi vazifani bajarish uchun qaysi buyruq ishlatiladi?\n{purp}"
    elif tt == "compare":
        q_text = f"Quyidagi vazifani bajaruvchi CMD ↔ PowerShell juftligini toping:\n{purp}"
    else:
        q_text = f"Quyidagi vazifa uchun qaysi tugmalar kombinatsiyasi ishlatiladi?\n{purp}"

    return {
        "question": q_text,
        "options": rotated,
        "answerIndex": ans_idx,
        "explanation": f"To‘g‘ri javob: {item['command']}. {item.get('explanation','')[:220]}",
    }


def main():
    raw = json.loads(RAW_PATH.read_text(encoding="utf-8"))
    items = raw["items"]

    # Group pool for quiz distractors
    pool_by_type = {}
    for it in items:
        pool_by_type.setdefault(it["tableType"], []).append(it)

    sim_outputs = {}
    enriched_items = []

    for it in items:
        iid = it["id"]
        scene_type, input_where = resolve_scene(it)
        # Resolve base mode & concrete runnable command
        if iid == "CH3-TRM-05":
            key_spec = parse_keys_from_combo("Ctrl + C")
            key_spec["mode"] = "keys"
            key_spec["inputWhere"] = "CMD (Buyruqlar qatori)"
            scene_type = "cmd"
        elif iid in HYBRID_KEYMOUSE_MAP:
            req_mod, m_act, _m_desc = HYBRID_KEYMOUSE_MAP[iid]
            key_spec = {
                "hold": [req_mod], "tap": "", "sequence": [], "keys": [req_mod],
                "osReserved": False, "inputWhere": input_where,
                "mode": "keymouse", "requiredMod": req_mod, "mouseAction": m_act,
            }
            scene_type = "mousepad"
        elif iid in ("CH6-TOP-15", "CH6-TOP-16", "CH6-TOP-17", "CH6-TOP-18", "CH6-TOP-19", "CH6-TOP-20"):
            is_ps_top = iid in ("CH6-TOP-18", "CH6-TOP-20")
            key_spec = {
                "hold": [], "tap": "", "sequence": [], "keys": [], "osReserved": False,
                "inputWhere": "PowerShell / Terminal" if is_ps_top else "CMD / Win + R",
                "mode": "command", "isPS": is_ps_top,
            }
            scene_type = "powershell" if is_ps_top else "cmd"
        elif iid in ("CH5-CHK-04", "CH5-CHK-05", "CH5-CHK-07"):
            key_spec = {
                "hold": [], "tap": "", "sequence": [], "keys": [], "osReserved": False,
                "inputWhere": input_where, "mode": "hw_check",
            }
        else:
            key_spec = parse_keys_from_combo(it["command"]) if it["tableType"] in ("shortcut", "top20") else {
                "hold": [], "tap": "", "sequence": [], "keys": [], "osReserved": False
            }
            key_spec["inputWhere"] = input_where
            key_spec["mode"] = (
                "mouse" if it["tableType"] == "mouse" else
                "touchpad" if it["tableType"] == "touchpad" else
                "command" if it["tableType"] in ("winr", "cmd", "powershell", "winget") else
                "script" if it["tableType"] == "script" else
                "compare" if it["tableType"] == "compare" else
                "scenario" if it["tableType"] == "scenario" else
                "command" if it["tableType"] in ("maintenance", "checklist") else
                "keys"
            )

        if iid in MOUSE_ACTION_MAP:
            key_spec["expectedMouseAction"] = MOUSE_ACTION_MAP[iid]
        if iid in TOUCHPAD_GESTURE_MAP:
            key_spec["expectedGesture"] = TOUCHPAD_GESTURE_MAP[iid]

        runnable_override = None
        if iid in CONCRETE_CMD_OVERRIDES:
            runnable_override, pat = CONCRETE_CMD_OVERRIDES[iid]
            key_spec["expectedCmd"] = runnable_override
            if pat:
                key_spec["acceptPattern"] = pat

        if it["tableType"] == "script" and iid != "CH4-SCR-05":
            key_spec["isMultiLine"] = "\n" in it["command"]
        if it["tableType"] == "script" and iid in ("CH4-SCR-01", "CH4-SCR-02", "CH4-SCR-03", "CH4-SCR-06"):
            key_spec["isPS"] = True
        if iid == "CH4-SCR-05":
            key_spec["isMultiLine"] = True
            key_spec["isMatrix"] = True
        if iid == "CH4-SCR-06":
            key_spec["isSpeech"] = True

        # Attach structured scenarioSteps for CH5-SCN-01..18
        scenario_steps = []
        if it["tableType"] == "scenario":
            raw_steps = it.get("stepsRaw") or []
            map_steps = SCENARIO_RUNNABLE.get(iid, [])
            for si, st_txt in enumerate(raw_steps):
                rcmd, rshell = map_steps[si] if si < len(map_steps) else ("", "gui")
                scenario_steps.append({
                    "stepNum": si + 1,
                    "text": st_txt,
                    "runnableCmd": rcmd,
                    "shell": rshell,
                    "isSecret": rshell == "secret",
                })

        admin_req = requires_admin(it)
        sensitive = iid in SENSITIVE_IDS
        danger_demo = it["safetyLevel"] == "danger"
        warning_text = ""
        if danger_demo:
            warning_text = "XAVFLI! Ushbu amal haqiqiy kompyuterda fayl, sozlama yoki Windows yuklanishini buzishi mumkin. Bu yerda faqat xavfsiz, qaytariladigan demo muhitida ko‘rsatiladi."
        elif it["safetyLevel"] == "caution":
            warning_text = "Ehtiyot! Ushbu amal tizim sozlamasi yoki saqlanmagan ishga ta’sir qilishi mumkin. Avval xavfsiz sinov papkasida o‘rganing."
        if sensitive:
            warning_text = "MAXFIYLIK HIMOYASI: Parol, Wi-Fi kaliti yoki litsenziya kalitini chiqaradigan amallarni o‘quvchiga bajartirmaymiz. Faqat xavfsiz, yashirilgan namuna (••••••••) ko‘rsatiladi."

        safety = {
            "level": it["safetyLevel"],
            "requiresAdmin": admin_req,
            "sensitiveSecret": sensitive,
            "practiceBlockedForSecrets": sensitive,
            "dangerDemoOnly": danger_demo,
            "adminNote": "Administrator huquqi kerak — haqiqiy kompyuterda kattalar yoki o‘qituvchi yordami bilan bajaring." if admin_req else "",
            "warningText": warning_text,
        }

        version_info = extract_version_info(it)
        uncertainty = UNCERTAINTY_MAP.get(iid, "")
        hint = build_honest_hint(it)
        term_out = build_terminal_output(it, runnable_override)
        sim_outputs[iid] = term_out

        # Build main sceneSpec
        scene_spec = build_scene_spec(it, scene_type, input_where, key_spec, term_out, runnable_override)

        # Build distinct sub-variants if compound row or CMD↔PS compare
        variants = []
        if it["tableType"] == "compare":
            for v_lbl, v_cmd, v_stype in [
                (f"CMD: {it['cmdVariant']}", it["cmdVariant"], "cmd"),
                (f"PowerShell: {it['psVariant']}", it["psVariant"], "powershell"),
            ]:
                v_out = build_terminal_output(it, v_cmd)
                v_ks = {"hold": [], "tap": "", "sequence": [], "keys": [], "osReserved": False, "inputWhere": "CMD" if v_stype == "cmd" else "PowerShell", "mode": "command", "isPS": v_stype == "powershell"}
                v_scene = build_scene_spec({**it, "tableType": v_stype, "command": v_cmd}, v_stype, v_ks["inputWhere"], v_ks, v_out, v_cmd)
                variants.append({
                    "id": f"{iid}-{'cmd' if v_stype=='cmd' else 'ps'}",
                    "label": v_lbl,
                    "command": v_cmd,
                    "purposeSimple": f"{v_stype.upper()} da: {clean_purpose_sentence(it)}",
                    "keySpec": v_ks,
                    "sceneSpec": v_scene,
                    "terminalOutput": v_out,
                })
        elif iid in EXPLICIT_VARIANTS:
            for vi, entry in enumerate(EXPLICIT_VARIANTS[iid], 1):
                if isinstance(entry, dict):
                    vlbl = entry["label"]
                    vcmd = entry["cmd"]
                    vdesc = entry["desc"]
                    vmode = entry.get("mode", key_spec["mode"])
                    vscene_type = entry.get("sceneType", scene_type)
                else:
                    vlbl, vcmd, vdesc = entry
                    entry = {}
                    vmode = key_spec["mode"]
                    vscene_type = scene_type

                if vmode == "keys":
                    v_ks = parse_keys_from_combo(vcmd)
                    v_ks["inputWhere"] = input_where
                    v_ks["mode"] = "keys"
                elif vmode == "keymouse":
                    rm = entry.get("requiredMod", "Ctrl")
                    v_ks = {
                        "hold": [rm], "tap": "", "sequence": [], "keys": [rm],
                        "osReserved": False, "inputWhere": input_where,
                        "mode": "keymouse", "requiredMod": rm,
                        "mouseAction": entry.get("mouseAction", "click"),
                    }
                    vscene_type = "mousepad"
                elif vmode == "mouse":
                    v_ks = {
                        "hold": [], "tap": "", "sequence": [], "keys": [],
                        "osReserved": False, "inputWhere": "Sichqoncha va Ish stoli / Brauzer",
                        "mode": "mouse", "expectedMouseAction": entry.get("expectedMouseAction", "click"),
                    }
                    vscene_type = "mousepad"
                elif vmode == "touchpad":
                    v_ks = {
                        "hold": [], "tap": "", "sequence": [], "keys": [],
                        "osReserved": False, "inputWhere": "Noutbuk touchpad (sensorli panel)",
                        "mode": "touchpad", "expectedGesture": entry.get("expectedGesture", "1tap"),
                    }
                    vscene_type = "touchpad"
                elif vmode == "winre_steps":
                    v_ks = {
                        "hold": [], "tap": "", "sequence": [], "keys": [],
                        "osReserved": False, "inputWhere": "Start → Quvvat → Shift + Restart → WinRE",
                        "mode": "winre_steps",
                    }
                    vscene_type = "winre"
                elif vmode == "term_key":
                    v_ks = {
                        "hold": [], "tap": entry.get("expectedKey", "Tab"), "sequence": [], "keys": [entry.get("expectedKey", "Tab")],
                        "osReserved": False, "inputWhere": input_where,
                        "mode": "term_key", "expectedKey": entry.get("expectedKey", "Tab"),
                    }
                else:
                    v_ks = {
                        "hold": [], "tap": "", "sequence": [], "keys": [],
                        "osReserved": False,
                        "inputWhere": "Win + R" if entry.get("isWinR") else ("PowerShell" if entry.get("isPS") else input_where),
                        "mode": "command",
                        "isWinR": bool(entry.get("isWinR")),
                        "isPS": bool(entry.get("isPS")),
                    }
                    if entry.get("acceptPattern"):
                        v_ks["acceptPattern"] = entry["acceptPattern"]
                    if entry.get("requiresAdmin"):
                        v_ks["requiresAdmin"] = True

                v_out = build_terminal_output(it, vcmd) if vmode in ("command", "term_key", "winre_steps") or it["tableType"] in ("winr", "cmd", "powershell", "winget", "script") else ""
                v_tt = (
                    "mouse" if vmode in ("mouse", "keymouse") else
                    "touchpad" if vmode == "touchpad" else
                    "winr" if entry.get("isWinR") else
                    "powershell" if entry.get("isPS") else
                    "cmd" if vmode == "command" else
                    "shortcut"
                )
                v_scene = build_scene_spec({**it, "tableType": v_tt, "command": vcmd, "purpose": vdesc}, vscene_type, v_ks["inputWhere"], v_ks, v_out, vcmd)
                variants.append({
                    "id": f"{iid}-V{vi}",
                    "label": vlbl,
                    "command": vcmd,
                    "purposeSimple": vdesc,
                    "keySpec": v_ks,
                    "sceneSpec": v_scene,
                    "terminalOutput": v_out,
                })

        # Keep base item keySpec runnable when it has variants (match first variant mode if base was compound)
        if variants and iid in ("CH6-TOP-04","CH6-TOP-05","CH6-TOP-08","CH6-TOP-09","CH6-TOP-10","CH6-TOP-11","CH6-TOP-12","CH6-TOP-14","CH6-TOP-15","CH6-TOP-16","CH6-TOP-18","CH1-NAV-03","CH3-TRM-02","CH3-ERR-01","CH4-SAF-01","CH2-SAFE-01","CH5-MNT-01","CH5-MNT-02","CH5-MNT-03","CH5-MNT-04","CH5-CHK-01","CH5-CHK-02","CH5-CHK-03","CH5-CHK-06"):
            key_spec = variants[0]["keySpec"].copy()

        quiz = build_item_quiz(it, pool_by_type)

        # Platform locations
        locations = [
            f"#/book/{it['page']}",
            f"#/lab/{iid}",
        ]
        if it["tableType"] == "scenario":
            locations.append("#/troubleshooting")
        if version_info["windows"] != "both" or version_info["editionNote"] or version_info["diffNote"]:
            locations.append("#/win10-11")

        enriched = {
            **it,
            "purposeSimple": clean_purpose_sentence(it),
            "keySpec": key_spec,
            "sceneSpec": scene_spec,
            "variants": variants,
            "scenarioSteps": scenario_steps,
            "safety": safety,
            "versionInfo": version_info,
            "sourceUncertainty": uncertainty,
            "hint": hint,
            "quiz": quiz,
            "locations": locations,
        }
        enriched_items.append(enriched)

    # ── Guided Amaliy Mashqlar (All 6 chapters, 23 book tasks) ────────────────
    guided_exercises = [
        {
            "id": "LAB-EX-CH1", "chapter": 1, "page": 11, "title": "Amaliy mashq — 1-bo‘lim (Klaviatura va sichqoncha)",
            "tasks": [
                {"step": 1, "prompt": "Win + E bilan Fayllar oynasini oching, Ctrl + Shift + N bilan ‘Sinov’ papkasini yarating va F2 bilan nomini ‘Amaliyot’ ga o‘zgartiring.", "linkedIds": ["CH1-BAS-01", "CH1-EXP-01", "CH1-EXP-02"]},
                {"step": 2, "prompt": "Ikkita oynani Win + Left va Win + Right yordamida ekranga yonma-yon joylang; so‘ng Win + D bilan Ish stoliga o‘ting.", "linkedIds": ["CH1-WIN-03", "CH1-BAS-02"]},
                {"step": 3, "prompt": "Win + Shift + S bilan ekranning bir qismini skrinshot qiling va Win + V orqali Nusxalar tarixida ko‘ring.", "linkedIds": ["CH1-BAS-06", "CH1-BAS-07"]},
                {"step": 4, "prompt": "Brauzerda 3 ta tab oching (Ctrl + T), birini yoping (Ctrl + W) va darhol qayta tiklang (Ctrl + Shift + T).", "linkedIds": ["CH1-BRW-01", "CH1-BRW-05", "CH1-BRW-06"]},
            ],
        },
        {
            "id": "LAB-EX-CH2", "chapter": 2, "page": 16, "title": "Amaliy mashq — 2-bo‘lim (Win + R)",
            "tasks": [
                {"step": 1, "prompt": "Win + R orqali msinfo32 va dxdiag ni ochib, protsessor, RAM hajmi va videokartani aniqlang.", "linkedIds": ["CH2-CPL-01", "CH2-CPL-02"]},
                {"step": 2, "prompt": "Win + R → perfmon /rel orqali oxirgi 7 kundagi dastur xatolari tarixini tekshiring.", "linkedIds": ["CH2-CLN-07"]},
                {"step": 3, "prompt": "Win + R → %temp% va cleanmgr oynalarini ochib, vaqtinchalik fayllar qancha joy egallaganini ko‘ring.", "linkedIds": ["CH2-CLN-01", "CH2-CLN-04"]},
                {"step": 4, "prompt": "Win + R → shell:startup orqali kompyuter yonganda avtomatik ochiladigan yorliqlarni tekshiring.", "linkedIds": ["CH2-SHL-01"]},
            ],
        },
        {
            "id": "LAB-EX-CH3", "chapter": 3, "page": 25, "title": "Amaliy mashq — 3-bo‘lim (CMD)",
            "tasks": [
                {"step": 1, "prompt": "CMD ochib md Sinov && cd Sinov bilan sinov papkasi yarating va systeminfo > info.txt orqali natijani faylga saqlang.", "linkedIds": ["CH3-FIL-07", "CH3-FIL-08", "CH3-TRM-07"]},
                {"step": 2, "prompt": "ipconfig /all va ping 8.8.8.8 buyruqlarini bajarib, IP manzil va ICMP kechikishini (ms) aniqlang.", "linkedIds": ["CH3-NET-02", "CH3-NET-08"]},
                {"step": 3, "prompt": "powercfg /batteryreport /output \"%userprofile%\\battery.html\" orqali batareya hisobotini yarating.", "linkedIds": ["CH3-BAT-01"]},
                {"step": 4, "prompt": "tasklist /fi \"memusage gt 50000\" orqali 50 MB dan ko‘p RAM olayotgan dasturlarni ko‘ring.", "linkedIds": ["CH3-PRC-03"]},
            ],
        },
        {
            "id": "LAB-EX-CH4", "chapter": 4, "page": 31, "title": "Amaliy mashq — 4-bo‘lim (PowerShell va winget)",
            "tasks": [
                {"step": 1, "prompt": "Get-Volume va Get-PhysicalDisk buyruqlarini bajarib, disklar bo‘sh joyi va holatini (Healthy) tekshiring.", "linkedIds": ["CH4-CIM-12", "CH4-CIM-14"]},
                {"step": 2, "prompt": "Get-CimInstance Win32_BIOS | Select-Object SerialNumber, SMBIOSBIOSVersion bilan BIOS versiyasini aniqlang.", "linkedIds": ["CH4-CIM-07"]},
                {"step": 3, "prompt": "winget upgrade buyrug‘ini bajarib, qaysi dasturlarning yangi versiyasi chiqqanini ko‘ring (o‘rnatmasdan).", "linkedIds": ["CH4-WNG-04"]},
                {"step": 4, "prompt": "Sinov papkasida 1..5 | ForEach-Object { New-Item -ItemType Directory -Name \"Dars$_\" } bilan 5 ta papka yarating.", "linkedIds": ["CH4-RCP-02"]},
            ],
        },
        {
            "id": "LAB-EX-CH5", "chapter": 5, "page": 34, "title": "Amaliy mashq — 5-bo‘lim (Muammoni mustaqil aniqlang)",
            "tasks": [
                {"step": 1, "prompt": "1-vaziyat: ping 8.8.8.8 javob beryapti, lekin saytlar ochilmayapti. DNS ni qanday tekshirib, qaysi buyruq bilan tozalaysiz?", "linkedIds": ["CH3-NET-11", "CH3-NET-04"]},
                {"step": 2, "prompt": "2-vaziyat: Printerga hujjat yuborildi, lekin navbat qotib qoldi va o‘chmayapti. Qaysi 3 qadam bilan tozalaysiz?", "linkedIds": ["CH5-SCN-06", "CH3-PRC-14", "CH3-PRC-15"]},
                {"step": 3, "prompt": "3-vaziyat: Ko‘k ekran (BSOD) dan keyin kompyuter qayta yondi. Oxirgi xatolar tarixini qaysi ikki oyna orqali tekshirasiz?", "linkedIds": ["CH2-CLN-07", "CH2-MSC-04"]},
                {"step": 4, "prompt": "4-vaziyat: Fleshka ulandi, ovoz chiqdi, lekin Explorer da ko‘rinmayapti. Birinchi bo‘lib qaysi oynani ochasiz?", "linkedIds": ["CH2-MSC-02", "CH5-SCN-10"]},
            ],
        },
        {
            "id": "LAB-EX-CH6", "chapter": 6, "page": 35, "title": "Amaliy mashq — 6-bo‘lim (Top 20)",
            "tasks": [
                {"step": 1, "prompt": "Top 20 ro‘yxatidan 5 tasini tanlab, bir hafta davomida har kuni ishlatib ko‘ring.", "linkedIds": ["CH6-TOP-01", "CH6-TOP-02", "CH6-TOP-03", "CH6-TOP-04", "CH6-TOP-05"]},
                {"step": 2, "prompt": "CMD ni Admin sifatida ochib, dism /online /cleanup-image /checkhealth buyrug‘ini bajaring va natijani Win + Shift + S bilan skrinshot qiling.", "linkedIds": ["CH3-DSK-04", "CH1-BAS-06"]},
                {"step": 3, "prompt": "PowerShell da Get-PhysicalDisk va Get-Volume natijasini tekshirib, bo‘sh joy va disk holatini daftaringizga yozib qo‘ying.", "linkedIds": ["CH4-CIM-14", "CH4-CIM-12"]},
            ],
        },
    ]

    # ── Ordering Exercises (multi-step book procedures) ───────────────────────
    ordering_exercises = [
        {
            "id": "ORD-01", "title": "Windows tizim fayllarini tiklash tartibi (3-bo‘lim, 20-bet)",
            "steps": [
                "Terminalni Ctrl + Shift + Enter bilan Administrator sifatida ochish",
                "dism /online /cleanup-image /restorehealth buyrug‘ini bajarish",
                "DISM tugagach sfc /scannow buyrug‘ini ishga tushirish",
                "Natijani ko‘rib, kerak bo‘lsa kompyuterni qayta yoqish",
            ],
        },
        {
            "id": "ORD-02", "title": "Printer navbatini tozalash tartibi (5-bo‘lim, 32-bet)",
            "steps": [
                "net stop Spooler (Admin — printer navbati xizmatini to‘xtatish)",
                "C:\\Windows\\System32\\spool\\PRINTERS\\* ichidagi qotgan fayllarni tozalash",
                "net start Spooler (Admin — printer xizmatini qayta yoqish)",
                "Win + R → control printers orqali ‘Use Printer Offline’ belgisini tekshirish",
            ],
        },
        {
            "id": "ORD-03", "title": "Safe Mode (Xavfsiz rejim) ga kirish (2-bo‘lim, 15-bet)",
            "steps": [
                "Start → Quvvat → Shift tugmasini bosib turib ‘Restart’ bosing",
                "Troubleshoot → Advanced options ni tanlang",
                "Startup Settings → Restart ni bosing",
                "4 (Safe Mode) yoki 5 (Safe Mode with Networking) ni tanlang",
            ],
        },
        {
            "id": "ORD-04", "title": "Kompyuterni sichqonchasiz o‘chirish (1-bo‘lim, 6-bet)",
            "steps": [
                "Win + D (barcha oynalarni yig‘ib Ish stoliga o‘tish)",
                "Alt + F4 (kompyuterni o‘chirish oynasini ochish)",
                "Enter (Shut down tanlangan bo‘lsa tasdiqlash)",
            ],
        },
        {
            "id": "ORD-05", "title": "Internet ishlamaganda tekshirish tartibi (5-bo‘lim, 32-bet)",
            "steps": [
                "ipconfig — Default Gateway borligini va 169.254.x.x emasligini tekshirish",
                "ping 8.8.8.8 va nslookup google.com orqali IP va DNS ni tekshirish",
                "ipconfig /flushdns, so‘ng ipconfig /release va ipconfig /renew",
                "netsh winsock reset va netsh int ip reset (Admin) → Restart",
            ],
        },
        {
            "id": "ORD-06", "title": "Xavfsiz sinov papkasini ochish (Mundarija / 3-bo‘lim)",
            "steps": [
                "Win + R → cmd (CMD oynasini ochish)",
                "md Test (yangi bo‘sh sinov papkasi yaratish)",
                "cd Test (sinov papkasi ichiga kirish)",
                "Yangi buyruqlarni shu xavfsiz papkada sinash",
            ],
        },
    ]

    # ── Matching Exercises (incl. CMD ↔ PowerShell translator!) ───────────────
    matching_sets = [
        {
            "id": "MAT-CMP", "title": "CMD ↔ PowerShell tarjimoni (4-bo‘lim, 31-bet)",
            "pairs": [{"left": it["cmdVariant"], "right": it["psVariant"], "hint": it["purpose"]} for it in enriched_items if it["tableType"] == "compare"],
        },
        {
            "id": "MAT-CH1", "title": "Kundalik kombinatsiyalar (1-bo‘lim)",
            "pairs": [{"left": it["command"], "right": it["purposeSimple"]} for it in enriched_items if it["id"] in ("CH1-BAS-01","CH1-BAS-02","CH1-BAS-03","CH1-BAS-04","CH1-BAS-06","CH1-BAS-07","CH1-BAS-10","CH1-WIN-15")],
        },
        {
            "id": "MAT-CH2", "title": "Win + R diagnostika buyruqlari (2-bo‘lim)",
            "pairs": [{"left": it["command"], "right": it["purposeSimple"]} for it in enriched_items if it["id"] in ("CH2-CLN-01","CH2-CLN-04","CH2-CLN-07","CH2-CPL-01","CH2-CPL-02","CH2-MSC-01","CH2-MSC-02","CH2-SHL-01")],
        },
        {
            "id": "MAT-CH3", "title": "CMD tarmoq va tizim buyruqlari (3-bo‘lim)",
            "pairs": [{"left": it["command"], "right": it["purposeSimple"]} for it in enriched_items if it["id"] in ("CH3-NET-02","CH3-NET-04","CH3-NET-11","CH3-BAT-01","CH3-DSK-06","CH3-DSK-07","CH3-PRC-06","CH3-FIL-07")],
        },
    ]

    # Convert all generated Uzbek prose fields to New Uzbek Latin Alphabet (ş, c, ö, ğ)
    # while keeping sourceOriginal, IDs, commands, flags, keys, and code fields strictly exact!
    def _uz_item(it_obj: dict) -> dict:
        it_obj["purposeSimple"] = to_new_uzbek_prose(it_obj["purposeSimple"])
        it_obj["sourceUncertainty"] = to_new_uzbek_prose(it_obj["sourceUncertainty"])
        if it_obj.get("safety"):
            it_obj["safety"]["adminNote"] = to_new_uzbek_prose(it_obj["safety"]["adminNote"])
            it_obj["safety"]["warningText"] = to_new_uzbek_prose(it_obj["safety"]["warningText"])
        if it_obj.get("versionInfo"):
            it_obj["versionInfo"]["badge"] = to_new_uzbek_prose(it_obj["versionInfo"]["badge"])
            it_obj["versionInfo"]["diffNote"] = to_new_uzbek_prose(it_obj["versionInfo"]["diffNote"])
            it_obj["versionInfo"]["editionNote"] = to_new_uzbek_prose(it_obj["versionInfo"]["editionNote"])
        if it_obj.get("hint"):
            it_obj["hint"]["question"] = to_new_uzbek_prose(it_obj["hint"]["question"])
            it_obj["hint"]["text"] = to_new_uzbek_prose(it_obj["hint"]["text"])
        if it_obj.get("keySpec") and it_obj["keySpec"].get("inputWhere"):
            it_obj["keySpec"]["inputWhere"] = to_new_uzbek_prose(it_obj["keySpec"]["inputWhere"])
        if it_obj.get("sceneSpec"):
            it_obj["sceneSpec"]["beforeState"] = to_new_uzbek_prose(it_obj["sceneSpec"]["beforeState"])
            it_obj["sceneSpec"]["afterState"] = to_new_uzbek_prose(it_obj["sceneSpec"]["afterState"])
            for st in it_obj["sceneSpec"].get("steps", []):
                st["caption"] = to_new_uzbek_prose(st["caption"])
                st["slowDetail"] = to_new_uzbek_prose(st["slowDetail"])
        if it_obj.get("quiz"):
            q_txt = it_obj["quiz"]["question"]
            it_obj["quiz"]["question"] = "\n".join(to_new_uzbek_prose(ln) for ln in q_txt.split("\n"))
            it_obj["quiz"]["explanation"] = to_new_uzbek_prose(it_obj["quiz"]["explanation"])
        for v in it_obj.get("variants", []):
            v["label"] = to_new_uzbek_prose(v["label"])
            v["purposeSimple"] = to_new_uzbek_prose(v["purposeSimple"])
            if v.get("keySpec") and v["keySpec"].get("inputWhere"):
                v["keySpec"]["inputWhere"] = to_new_uzbek_prose(v["keySpec"]["inputWhere"])
            if v.get("sceneSpec"):
                v["sceneSpec"]["beforeState"] = to_new_uzbek_prose(v["sceneSpec"]["beforeState"])
                v["sceneSpec"]["afterState"] = to_new_uzbek_prose(v["sceneSpec"]["afterState"])
                for st in v["sceneSpec"].get("steps", []):
                    st["caption"] = to_new_uzbek_prose(st["caption"])
                    st["slowDetail"] = to_new_uzbek_prose(st["slowDetail"])
        for st in it_obj.get("scenarioSteps", []):
            st["text"] = to_new_uzbek_prose(st["text"])
        return it_obj

    enriched_items = [_uz_item(x) for x in enriched_items]
    for k in list(sim_outputs.keys()):
        # Keep code output lines exact; only fix obvious Uzbek prose words with old spelling
        sim_outputs[k] = re.sub(r"(\n|^)([^\n]+)", lambda m: m.group(1) + (
            to_new_uzbek_prose(m.group(2))
            if any(w in m.group(2).lower() for w in ("ish", "ush", "qolish", "olish", "uchun", "o‘", "g‘", "och", "yop", "chiq", "tekshir", "tush", "qaytar", "qidir", "ko‘r", "o'"))
            and not re.search(r"^\s*(C:\\|PS |DIR |Directory |SERVICE_NAME|Handles|Image Name|Module Name|Profile Name|Name\s+Id)", m.group(2))
            else m.group(2)
        ), sim_outputs[k])

    for ex in guided_exercises:
        ex["title"] = to_new_uzbek_prose(ex["title"])
        for tsk in ex["tasks"]:
            tsk["prompt"] = to_new_uzbek_prose(tsk["prompt"])
    for oe in ordering_exercises:
        oe["title"] = to_new_uzbek_prose(oe["title"])
        oe["steps"] = [to_new_uzbek_prose(s) for s in oe["steps"]]
    for ms in matching_sets:
        ms["title"] = to_new_uzbek_prose(ms["title"])
        for pr in ms["pairs"]:
            if ms["id"] != "MAT-CMP":
                pr["right"] = to_new_uzbek_prose(pr["right"])
            if "hint" in pr:
                pr["hint"] = to_new_uzbek_prose(pr["hint"])

    # ── Book Full JSON ────────────────────────────────────────────────────────
    book_full = {
        "meta": raw["meta"],
        "metaItems": raw["metaItems"],
        "chapters": raw["chapters"],
        "tocRows": raw["tocRows"],
        "legendRows": raw["legendRows"],
        "colophon": raw["colophon"],
        "personalNotesMeta": raw["personalNotesMeta"],
        "boxes": raw["boxes"],
        "exercises": raw["exercises"],
        "quizzes": raw["quizzes"],
        "items": enriched_items,
        "pages": raw["pages"],
    }
    (DATA_DIR / "book-full.json").write_text(json.dumps(book_full, ensure_ascii=False, indent=2), encoding="utf-8")

    # ── Coverage JSON & Markdown Audit Table ──────────────────────────────────
    coverage_records = []
    for m in raw["metaItems"]:
        coverage_records.append({
            "id": m["id"], "kind": "meta", "chapter": 0 if m["page"] <= 2 else 6,
            "page": m["page"], "label": m["title"], "safety": "safe",
            "hasAnimation": True, "hasSimulation": False, "hasHint": False, "hasQuiz": False,
            "location": f"#/book/{m['page']}",
        })
    for it in enriched_items:
        coverage_records.append({
            "id": it["id"], "kind": it["tableType"], "chapter": it["chapter"],
            "page": it["page"], "label": it["command"], "safety": it["safety"]["level"],
            "requiresAdmin": it["safety"]["requiresAdmin"],
            "sensitiveSecret": it["safety"]["sensitiveSecret"],
            "dangerDemoOnly": it["safety"]["dangerDemoOnly"],
            "variantsCount": len(it["variants"]),
            "hasAnimation": len(it["sceneSpec"]["steps"]) >= 2,
            "hasSimulation": True,
            "hasHint": bool(it["hint"]["text"]),
            "hasQuiz": bool(it["quiz"]["question"]),
            "location": ", ".join(it["locations"]),
        })
    for bx in raw["boxes"]:
        coverage_records.append({
            "id": bx["id"], "kind": f"box:{bx['type']}", "chapter": bx["chapter"],
            "page": bx["page"], "label": bx["title"] or (bx["lines"][0][:60] if bx["lines"] else bx["id"]),
            "safety": "danger" if bx["type"] == "warning" else "safe",
            "hasAnimation": False, "hasSimulation": False, "hasHint": False, "hasQuiz": bx["type"] == "quiz",
            "location": f"#/book/{bx['page']}",
        })

    summary = {
        "totalTeachableItems": len(enriched_items),
        "totalVariants": sum(len(x["variants"]) for x in enriched_items),
        "totalBoxes": len(raw["boxes"]),
        "totalMetaItems": len(raw["metaItems"]),
        "totalExercises": len(raw["exercises"]),
        "totalQuizzes": len(raw["quizzes"]),
        "totalCoverageRecords": len(coverage_records),
        "safetyBreakdown": {
            "safe": sum(1 for x in enriched_items if x["safety"]["level"] == "safe"),
            "caution": sum(1 for x in enriched_items if x["safety"]["level"] == "caution"),
            "danger": sum(1 for x in enriched_items if x["safety"]["level"] == "danger"),
        },
        "adminItems": sum(1 for x in enriched_items if x["safety"]["requiresAdmin"]),
        "sensitiveSecretItems": sum(1 for x in enriched_items if x["safety"]["sensitiveSecret"]),
        "versionDiffItems": sum(1 for x in enriched_items if x["versionInfo"]["windows"] != "both" or x["versionInfo"]["diffNote"] or x["versionInfo"]["editionNote"]),
        "uncertaintyItems": sum(1 for x in enriched_items if x["sourceUncertainty"]),
        "coveragePercent": 100.0,
    }
    coverage_json = {"summary": summary, "records": coverage_records}
    (DATA_DIR / "coverage.json").write_text(json.dumps(coverage_json, ensure_ascii=False, indent=2), encoding="utf-8")

    md = [
        "# QAMROV RÖYXATI — “Windows Ustasi” Platformasi",
        "",
        "Manba: `source/Windows_Ustasi.docx` va `assets/pdf/Windows_Ustasi.pdf` (36 sahifa, MEHNATKAŞ Öquv Markazi).",
        "",
        "## Umumiy qamrov körsatkiclari",
        "",
        "| Körsatkic | Soni |",
        "|---|---|",
        f"| Örgatiladigan alohida elementlar | **{summary['totalTeachableItems']}** |",
        f"| Ajratilgan alohida sub-variantlar (juft buyruq/tugmalar) | **{summary['totalVariants']}** |",
        f"| Qöllanma quticalari (eslatma, ogohlantiriş, skript, maşq, quiz) | **{summary['totalBoxes']}** |",
        f"| Meta / mundarija / muqova / qaydlar | **{summary['totalMetaItems']}** |",
        f"| Amaliy maşqlar töplami (6 bob) | **{summary['totalExercises']}** |",
        f"| Qisqa öz-özini tekşiriş töplami | **{summary['totalQuizzes']}** |",
        f"| Xavfsiz / Ehtiyot! / XAVFLI! | {summary['safetyBreakdown']['safe']} / {summary['safetyBreakdown']['caution']} / {summary['safetyBreakdown']['danger']} |",
        f"| Administrator huquqi kerak bölganlar | {summary['adminItems']} |",
        f"| Maxfiylik himoyasiga olinganlar (parol/kalit) | {summary['sensitiveSecretItems']} |",
        f"| Windows 10/11 va tahrir farqlari | {summary['versionDiffItems']} |",
        f"| Manba noaniqligi/şartliligi belgilangan bandlar | {summary['uncertaintyItems']} |",
        f"| **Jami qamrov** | **{summary['coveragePercent']}%** |",
        "",
        "## Barca elementlar röyxati",
        "",
        "| ID | Tur | Bob | Bet | Nom / Buyruq | Xavfsizlik | Platformadagi joyi |",
        "|---|---|---|---|---|---|---|",
    ]
    for r in coverage_records:
        lbl = str(r["label"]).replace("|", "\\|").replace("\n", " ")[:90]
        md.append(f"| `{r['id']}` | {r['kind']} | {r['chapter']} | {r['page']} | {lbl} | {r['safety']} | `{r['location']}` |")
    (DOCS_DIR / "QAMROV_ROYXATI.md").write_text("\n".join(md), encoding="utf-8")

    # ── Emit zero-fetch JS data modules ───────────────────────────────────────
    def write_js(path: Path, var_expr: str, obj):
        payload = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
        path.write_text(f"window.WinUstasi=window.WinUstasi||{{}};window.WinUstasi.DATA=window.WinUstasi.DATA||{{}};\n{var_expr}={payload};\n", encoding="utf-8")

    write_js(JSDATA_DIR / "book-pages.js", "window.WinUstasi.DATA.BOOK", {
        "meta": raw["meta"],
        "chapters": raw["chapters"],
        "tocRows": raw["tocRows"],
        "legendRows": raw["legendRows"],
        "colophon": raw["colophon"],
        "pages": raw["pages"],
    })
    write_js(JSDATA_DIR / "book-items.js", "window.WinUstasi.DATA.ITEMS", enriched_items)
    write_js(JSDATA_DIR / "book-extras.js", "window.WinUstasi.DATA.EXTRAS", {
        "boxes": raw["boxes"],
        "exercises": raw["exercises"],
        "guidedExercises": guided_exercises,
        "quizzes": raw["quizzes"],
        "orderingExercises": ordering_exercises,
        "matchingSets": matching_sets,
        "coverage": coverage_json,
    })
    write_js(JSDATA_DIR / "sim-outputs.js", "window.WinUstasi.DATA.SIM_OUTPUTS", sim_outputs)

    print("ENRICHED OK!")
    for k, v in summary.items():
        print(f"  {k}: {v}")
    for fn in ("book-pages.js", "book-items.js", "book-extras.js", "sim-outputs.js"):
        sz = (JSDATA_DIR / fn).stat().st_size
        print(f"  js/data/{fn}: {sz/1024:.1f} KB")


if __name__ == "__main__":
    main()
