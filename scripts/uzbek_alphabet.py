# -*- coding: utf-8 -*-
"""
New Uzbek Latin Alphabet Converter (ş/Ş, c/C, ö/Ö, ğ/Ğ) for "Windows Ustasi".
Preserves MEHNATKAŞ, all Windows commands, PowerShell cmdlets, flags, paths,
URLs, technical English words, Russian terms, and Uzbek glottal stops (’).
"""
from __future__ import annotations

import re

# Case-insensitive allowlist of English / technical / command words & stems
# that MUST keep their original Latin spelling (never turn Touchpad -> Toucpad, Shift -> Şift, etc.)
TECH_STEMS = {
    # Keys & hardware
    "shift", "space", "backspace", "search", "screenshot", "screenshots", "chrome",
    "touchpad", "mouse", "shortcut", "shortcuts", "wheel", "click", "right", "left",
    "middle", "double", "triple", "scroll", "auto", "autoscroll", "pinch", "zoom",
    "drag", "drop", "prtsc", "esc", "escape", "caps", "capslock", "numlock", "pause",
    "delete", "home", "end", "enter", "tab", "ctrl", "control", "alt", "win", "fn",
    "menu", "page", "break", "arrow", "arrows", "up", "down",
    # Windows UI & features
    "windows", "powershell", "powertoys", "clipboard", "quick", "settings", "action",
    "center", "widgets", "voice", "switch", "switching", "shut", "shutdown", "task",
    "taskbar", "scheduler", "schedule", "device", "devices", "character", "char",
    "charmap", "magnifier", "magnify", "narrator", "screen", "on-screen", "flash",
    "flush", "refresh", "hard", "cache", "bookmark", "bookmarks", "history", "download",
    "downloads", "desktop", "explorer", "preview", "properties", "format", "painter",
    "spell", "check", "checkbox", "checklist", "checkpoint", "change", "charge",
    "channel", "incognito", "private", "inprivate", "devtools", "console", "online",
    "offline", "cleanup", "cleanmgr", "image", "restorehealth", "scanhealth",
    "checkhealth", "spooler", "share", "shared", "sharing", "networkandsharingcenter",
    "options", "poweroptions", "folders", "folder", "printers", "printer", "network",
    "bluetooth", "hotspot", "display", "personalization", "privacy", "storage",
    "storagesense", "system", "accounts", "account", "yourinfo", "signinoptions",
    "dateandtime", "region", "regionlanguage", "language", "ease", "easeofaccess",
    "access", "accessibility", "reliability", "resource", "services", "service",
    "registry", "event", "local", "policy", "remote", "assistance", "connection",
    "directx", "diagnostic", "information", "about", "hibernate", "standby", "fast",
    "startup", "boot", "retail", "batch", "matrix", "speech", "speechsynthesizer",
    "healthy", "running", "stopped", "disabled", "enabled", "denied", "admin",
    "administrator", "administrators", "user", "users", "guest", "pro", "enterprise",
    "edu", "ltsc", "esu", "edition", "build", "version", "microsoft", "defender",
    "security", "firewall", "update", "troubleshoot", "troubleshooter", "recovery",
    "advanced", "backup", "restore", "systemrestore", "point", "default", "gateway",
    "subnet", "mask", "dhcp", "dns", "icmp", "tcp", "udp", "ipv4", "ipv6", "mac",
    "random", "bios", "uefi", "gpt", "mbr", "ntfs", "fat32", "trim", "wear", "leveling",
    "ssd", "hdd", "ram", "cpu", "gpu", "usb", "hdmi", "rdp", "bsod", "winre", "uac",
    "smart", "os", "osarchitecture", "physical", "memory", "processor", "serialnumber",
    "smbiosbiosversion", "estimatedchargeremaining", "batterystatus", "design", "full",
    "capacity", "energy", "report", "life", "status", "not", "responding", "state",
    "start", "stop", "mode", "safe", "networking", "continue", "turn", "off", "pc",
    "press", "any", "key", "job", "terminated", "successfully", "found", "corrupt",
    "files", "repaired", "complete", "completed", "process", "processes", "performance",
    "app", "apps", "appsfeatures", "appsfolder", "installer", "store", "winget", "list",
    "install", "upgrade", "uninstall", "export", "import", "skip", "select", "all",
    "open", "new", "save", "print", "copy", "cut", "paste", "plain", "undo", "redo",
    "find", "replace", "bold", "italic", "underline", "link", "center", "justify",
    "line", "spacing", "font", "size", "case", "reset", "close", "exit", "cancel",
    "browse", "ok", "yes", "no", "error", "warning", "info", "information", "critical",
    "logoff", "lock", "peek", "snap", "layouts", "layout", "extend", "duplicate",
    "second", "only", "project", "projector", "cast", "connect", "airplane", "night",
    "light", "sound", "audio", "playback", "recording", "microphone", "camera", "mute",
    "play", "youtube", "video", "edge", "firefox", "google", "github", "vscode", "code",
    "excel", "word", "winword", "powerpoint", "powerpnt", "docs", "notepad", "paint",
    "mspaint", "calc", "calculator", "terminal", "spotlight", "fancyzones", "color",
    "picker", "colorpicker", "run", "cmd", "command", "prompt", "directory", "archive",
    "childitem", "foreach", "content", "string", "volume", "disk", "physicaldisk",
    "netipconfiguration", "netadapter", "hotfix", "winevent", "ciminstance", "executionpolicy",
    "remotesigned", "currentuser", "whatif", "examples", "help", "description", "modify",
    "computer", "file", "files", "item", "items", "path", "name", "length", "bytes",
    "descending", "silentlycontinue", "erroraction", "force", "recurse", "count",
    "maximum", "minimum", "average", "loss", "packets", "sent", "received", "ttl",
    "bytes", "reply", "from", "tracing", "route", "hop", "request", "timed", "out",
    "profile", "profiles", "interface", "interfaces", "networks", "ssid", "signal",
    "channel", "rate", "mbps", "wpa2", "personal", "connected", "disconnected", "domain",
    "public", "key", "clear", "licensed", "permanently", "activated", "activation",
    "license", "partial", "product", "hardware", "driver", "drivers", "module",
    "kernel", "link", "date", "time", "zone", "clock", "temp", "recent", "sendto",
    "fonts", "recycle", "bin", "recyclebinfolder", "common", "god", "echo", "goto",
    "pause", "cls", "title", "type", "dir", "cd", "md", "mkdir", "rd", "rmdir", "del",
    "erase", "ren", "rename", "move", "xcopy", "robocopy", "attrib", "mklink", "where",
    "assoc", "ftype", "set", "ver", "vol", "tree", "findstr", "more", "clip", "sort",
    "whoami", "hostname", "getmac", "ipconfig", "ping", "tracert", "pathping", "nslookup",
    "netstat", "arp", "netsh", "net", "netplwiz", "runas", "powercfg", "dism", "sfc",
    "chkdsk", "diskpart", "fsutil", "compact", "cipher", "defrag", "format", "convert",
    "tasklist", "taskkill", "sc", "driverquery", "reg", "regedit", "bcdedit", "bcdboot",
    "bootrec", "schtasks", "systeminfo", "slmgr", "curl", "choice", "comp", "icacls",
    "wmic", "msinfo32", "dxdiag", "winver", "control", "sysdm", "appwiz", "mmsys",
    "timedate", "main", "inetcpl", "ncpa", "optionalfeatures", "devmgmt", "diskmgmt",
    "compmgmt", "eventvwr", "taskschd", "secpol", "gpedit", "lusrmgr", "wf", "mstsc",
    "msra", "mrt", "osk", "snippingtool", "resmon", "perfmon", "msconfig", "mdsched",
    "rstrui", "rundll32", "user32", "dll", "exe", "cpl", "msc", "bat", "ps1", "vbs",
    "html", "json", "txt", "pdf", "docx", "xlsx", "jpg", "png", "zip", "mp4", "lnk",
    "mehnatkash", "mehnatkaş", "andijan", "andijon", "toshkent", "salom", "dars",
    "darslik", "sinov", "fayl", "papka", "yangi", "hisobot", "backup", "test", "dest",
    "source", "extract", "matrix", "tozalash", "tozalas", "tozalaş", "battery", "energy",
    "hello", "world", "example", "demo", "sandbox", "localuser", "localgroup", "computerinfo",
    "batteryreport", "winrm", "wuauserv", "audiosrv", "windefend", "spoolsv", "svchost",
    "rpcss", "igdkmd64", "rt640x64", "rtkvhd64", "oneDrive", "onedrive", "telegram",
    "outlook", "teams", "zoom", "vlc", "7-zip", "7zip", "notepad++", "unicode", "ascii",
    "emoji", "tab", "tabs", "url", "http", "https", "www", "com", "uz", "ru", "en",
    "english", "windows10", "windows11", "w10", "w11", "22h2", "23h2", "24h2", "21h2",
    "memusage", "gt", "eq", "lt", "and", "or", "in", "to", "for", "of", "the", "with",
    "without", "from", "by", "on", "at", "is", "are", "was", "be", "can", "will", "this",
    "that", "your", "all", "next", "prev", "previous", "back", "forward", "first", "last",
    "left", "right", "up", "down", "top", "bottom", "high", "low", "balanced", "highest",
    "limit", "clean", "clear", "show", "hide", "add", "remove", "create", "destroy",
    "run", "end", "query", "config", "export", "import", "list", "search", "install",
    "uninstall", "upgrade", "start", "stop", "restart", "shutdown", "sleep", "sign",
    "signout", "switch", "user", "pass", "password", "pin", "code", "serial", "number",
    "range", "multi", "multi-select", "select", "selection", "focus", "ring", "hover",
    "drag", "drop", "copy", "paste", "cut", "move", "open", "close", "save", "print",
    "delete", "empty", "full", "half", "quarter", "zoom", "scale", "bright", "brightness",
    "dark", "light", "theme", "wall", "wallpaper", "icon", "icons", "grid", "list",
    "details", "tiles", "sort", "group", "filter", "view", "edit", "help", "tools",
    "advanced", "general", "hardware", "sound", "audio", "video", "display", "graphics",
    "keyboard", "mouse", "touch", "pen", "tablet", "power", "battery", "sleep", "network",
    "internet", "ethernet", "wifi", "wi-fi", "wireless", "mobile", "data", "vpn", "proxy",
    "security", "privacy", "camera", "mic", "microphone", "location", "apps", "features",
    "optional", "programs", "installed", "startup", "storage", "disk", "drive", "volume",
    "partition", "healthy", "online", "primary", "efi", "system", "reserved", "recovery",
    "log", "logs", "event", "events", "viewer", "journal", "task", "tasks", "history",
    "monitor", "resource", "reliability", "index", "stability", "policy", "group",
    "computer", "management", "device", "manager", "services", "registry", "editor",
    "remote", "desktop", "assistance", "connection", "defender", "antivirus", "scan",
    "quick", "offline", "threat", "protection", "update", "updates", "check", "download",
    "install", "reboot", "troubleshoot", "fix", "repair", "diagnostics", "diagnostic",
    "memory", "diagnostic", "restore", "point", "shadow", "copy", "system", "protection",
    "startup", "settings", "environment", "variables", "path", "temp", "userprofile",
    "username", "appdata", "programfiles", "system32", "syswow64", "driverstore",
    "drivers", "software", "classes", "current", "machine", "hklm", "hkcu", "hkcr", "hku",
    "hkcc", "reg_sz", "reg_dword", "dword", "string", "binary", "multi_sz", "expand_sz",
    "value", "data", "type", "name", "default", "key", "keys", "subkey", "export",
    "import", "query", "add", "delete", "copy", "compare", "save", "load", "unload",
    "restores", "boot", "manager", "loader", "identifier", "current", "bootmgr",
    "osdevice", "partition", "timeout", "displayorder", "safeboot", "minimal", "network",
    "alternateshell", "rebuildbcd", "fixmbr", "fixboot", "scanos", "shell", "cmd",
    "ps", "python", "node", "git", "curl", "wttr", "ifconfig", "youtube", "chrome",
    "edge", "firefox", "safari", "opera", "brave", "word", "excel", "powerpoint",
    "onedrive", "dropbox", "google", "drive", "docs", "sheets", "slides", "gmail",
    "office", "adobe", "photoshop", "illustrator", "figma", "canva", "blender",
    "spotify", "discord", "steam", "epic", "xbox", "game", "bar", "gamebar", "capture",
    "captures", "record", "recording", "rec", "fps", "hz", "ghz", "mhz", "gb", "mb",
    "kb", "tb", "ms", "sec", "min", "hr", "dpi", "px", "pt", "rgb", "hex", "cmyk",
    "utf", "iso", "api", "cli", "gui", "ui", "ux", "html", "css", "js", "sql", "xml",
    "csv", "ini", "cfg", "inf", "cat", "cab", "msi", "msu", "sys", "reg", "cmd", "vbs",
    "ps1", "bat", "com", "net", "org", "uz", "ru", "io", "dev", "ai", "app", "live",
    "demo", "sample", "test", "example", "untitled", "document", "documents", "picture",
    "pictures", "music", "videos", "desktop", "downloads", "favorites", "links",
    "saved", "searches", "contacts", "recent", "public", "program", "users", "windows",
    "perfmon", "winver", "win32", "softwarelicensingservice", "oa3xoriginalproductkey",
    "controlpanel", "taskmgr", "devmgmt", "diskmgmt", "regedit", "winre", "lockscreen",
    "touchpad", "mousepad", "multimonitor", "virtualdesktop", "accessibility", "snipping",
    "ch", "sh",  # standalone only if literally quoted; handled carefully below
}

# Specifically allow exact Uzbek words that follow English word + suffix (e.g. Touchpadni, Windowsda)
UZ_SUFFIX_RE = re.compile(
    r"^(.*?)(dagi|ning|lari|lar|dan|ga|da|ni|si|siz|dek|gi|i)$",
    re.I,
)


def _has_cyrillic(word: str) -> bool:
    return any("\u0400" <= ch <= "\u04ff" for ch in word)


def _is_protected_tech_word(word: str) -> bool:
    if not word:
        return True
    low = word.lower()
    if low in ("ch", "sh"):
        return False
    # Exact brand or pure uppercase acronym
    if "MEHNATKAŞ" in word:
        return True
    if _has_cyrillic(word):
        return True
    if low in TECH_STEMS:
        return True
    # Check hyphenated English compounds like On-Screen, Right-click, Auto-scroll
    if "-" in word:
        parts = word.split("-")
        if all(p.lower() in TECH_STEMS or p.isdigit() or not p for p in parts):
            return True
    # Check English stem + Uzbek suffix like Touchpadni, Cache'ni, Screenshots'da
    m = UZ_SUFFIX_RE.match(word)
    if m and m.group(1) and m.group(1).lower() in TECH_STEMS:
        # Only exempt if stem itself contains sh/ch/o'/g' (we still normalize suffix!)
        return False
    return False


def _convert_uz_token(word: str) -> str:
    """Convert one Uzbek prose word (or English stem + Uzbek suffix) to New Uzbek Latin."""
    if not word or "MEHNATKAŞ" in word or _has_cyrillic(word):
        return word

    # Preserve leading/trailing punctuation (including surrounding quotes ‘...’) outside the token,
    # while keeping trailing o‘ / g‘ intact if a token ever ended with o‘ or g‘.
    m_wrap = re.match(r"^([^A-Za-z0-9ŞÇÖĞşçöğ]*)(.*?)([^A-Za-z0-9ŞÇÖĞşçöğ]*)$", word)
    if not m_wrap:
        return word
    lead, core, trail = m_wrap.groups()
    if trail.startswith(("‘", "'", "’")) and core.lower().endswith(("o", "g")):
        core = core + trail[0]
        trail = trail[1:]
    if not core:
        return word

    # Handle slash-separated, plus-joined, or dot-joined tokens (e.g. yoqiş/öciriş, Ctrl+Shift+Enter, Google.Chrome)
    if "/" in core:
        return lead + "/".join(_convert_uz_token(p) for p in core.split("/")) + trail
    if "+" in core:
        return lead + "+".join(_convert_uz_token(p) for p in core.split("+")) + trail
    if "," in core and not core.endswith(","):
        return lead + ",".join(_convert_uz_token(p) for p in core.split(",")) + trail
    if "." in core and not core.endswith("."):
        return lead + ".".join(_convert_uz_token(p) for p in core.split(".")) + trail

    # Handle explicit apostrophe stem+suffix like Mouse'siz, Touchpad'da, Cache'ni, Win11'ga
    if "'" in core or "’" in core or "‘" in core:
        # Check o'/g' first — they belong to Uzbek vowel/consonant letters, NOT suffix boundary!
        # Split only if prefix before apostrophe is a known English tech stem OR ends with digit
        ap_match = re.match(r"^([A-Za-z0-9-]+)(['‘’])([A-Za-zşçöğŞÇÖĞ]+)$", core)
        if ap_match:
            stem, ap, suf = ap_match.groups()
            if stem.lower() in TECH_STEMS or stem.lower().endswith(("10", "11", "32", "64")):
                return lead + stem + "’" + _convert_uz_token(suf) + trail

    # Exact English tech word (no suffix)
    if _is_protected_tech_word(core):
        return word

    # English tech stem + Uzbek suffix without apostrophe (e.g., Touchpadni, Windowsda, PowerShelldagi)
    if re.search(r"sh|ch", core, re.I):
        m_suf = UZ_SUFFIX_RE.match(core)
        if m_suf and m_suf.group(1).lower() in TECH_STEMS and len(m_suf.group(1)) >= 3:
            # Keep the English stem untouched, normalize only the suffix
            stem = m_suf.group(1)
            suf = m_suf.group(2)
            # Exception: "tozalash" or "uzbek" words aren't in TECH_STEMS with English sh/ch
            if stem.lower() not in ("tozala", "qayta", "yangi"):
                return lead + stem + _apply_new_uz_rules(suf) + trail

    # If the word is purely English inside parentheses/tech label (contains sh/ch AND not Uzbek), check allowlist
    # Special Uzbek words whose substring happens to match rare tech pattern:
    return lead + _apply_new_uz_rules(core) + trail


def _apply_new_uz_rules(core: str) -> str:
    letters = re.sub(r"[^A-Za-zŞÇÖĞşçöğ]", "", core)
    is_all_upper = len(letters) > 1 and letters == letters.upper()

    out = core
    if is_all_upper:
        out = out.replace("Ş", "Ş").replace("Ç", "C").replace("Ö", "Ö").replace("Ğ", "Ğ")
        out = re.sub(r"O['‘’]", "Ö", out)
        out = re.sub(r"G['‘’]", "Ğ", out)
        out = out.replace("SH", "Ş").replace("CH", "C")
        out = out.replace("'", "’")
    else:
        out = out.replace("Ç", "C").replace("ç", "c")
        out = out.replace("O‘", "Ö").replace("O'", "Ö").replace("O’", "Ö")
        out = out.replace("o‘", "ö").replace("o'", "ö").replace("o’", "ö")
        out = out.replace("G‘", "Ğ").replace("G'", "Ğ").replace("G’", "Ğ")
        out = out.replace("g‘", "ğ").replace("g'", "ğ").replace("g’", "ğ")
        out = out.replace("SH", "Ş").replace("Sh", "Ş").replace("sh", "ş")
        out = out.replace("CH", "C").replace("Ch", "C").replace("ch", "c")
        # Normalize remaining straight apostrophe between letters to typographic ’
        out = re.sub(r"([A-Za-zŞÖĞşöğ])'([A-Za-zŞÖĞşöğ])", r"\1’\2", out)

    # Fix accidental double ö/ğ after conversion? None expected.
    return out


# Patterns protected verbatim before splitting on whitespace
_PROTECT_PATTERNS = [
    ("BR", r"MEHNATKAŞ"),
    ("UR", r"https?://[^\s,;)]+"),
    ("WT", r"\bwttr\.in[^\s,;)]*"),
    ("IF", r"\bifconfig\.me\b"),
    ("MS", r"ms-settings:[a-z0-9-]+"),
    ("SG", r"shell:::\{[A-F0-9-]+\}"),
    ("SH", r"shell:[a-z ]+(?=\b)"),
    ("RG", r"\bHK(?:LM|CU|CR|U|CC)\\[^\s,;)]+"),
    ("PT", r"[A-Za-z]:\\[^\s,;)]+"),
    ("EV", r"%[A-Za-z0-9_]+%"),
    ("FL", r"(?<=\s)/(?:\?|[A-Za-z0-9:_-]+)"),
    ("LF", r"(?<!\w)--?[A-Za-z][A-Za-z0-9_-]*"),
    ("PS", r"\b(?:Win32_|Get-|Set-|New-|Stop-|Start-|Remove-|Copy-|Move-|Expand-|Compress-|Invoke-|Test-|Select-|Sort-|Where-|ForEach-|Checkpoint-|Rename-|Add-Type)[A-Za-z0-9_]*"),
    ("EX", r"\b[\w.-]+\.(?:exe|cpl|msc|vbs|bat|ps1|txt|html|zip|jpg|png|pdf|docx|json|reg|dll|tmp|lnk|mp4|xlsx|csv|log|sys)\b"),
    ("QU", r"\"[^\"]+\""),  # Quoted strings handled carefully separately below
]


def to_new_uzbek_prose(text: str) -> str:
    """Convert Uzbek prose text to New Uzbek Latin (ş, c, ö, ğ) while preserving all technical tokens."""
    if not text:
        return ""
    t = str(text).replace("\u2002", " ").replace("\xa0", " ")

    # Normalize the famous Uzbek quoted word "söz" if found in raw variants
    for bad in ('"so\'z"', '"so‘z"', "«so‘z»", "'so‘z'", '"so’z"'):
        if bad in t:
            t = t.replace(bad, bad[0] + "söz" + bad[-1])

    placeholders: dict[str, str] = {}
    for prefix, pat in _PROTECT_PATTERNS:
        if prefix == "QU":
            continue
        idx = 0

        def _make_repl(pref: str):
            nonlocal idx
            def _repl(m: re.Match) -> str:
                nonlocal idx
                key = f"\x00{pref}{idx}\x00"
                idx += 1
                placeholders[key] = m.group(0)
                return key
            return _repl

        t = re.sub(pat, _make_repl(prefix), t, flags=re.I if prefix in ("UR", "MS", "SG", "SH", "EX") else 0)

    # Split preserving whitespace and slashes between Uzbek words
    parts = re.split(r"(\s+)", t)
    out_parts = []
    for part in parts:
        if not part or part.isspace():
            out_parts.append(part)
        elif "\x00" in part:
            # Handle punctuation/suffix glued to placeholder like %temp%da or 'ipconfig'ni
            segs = re.split(r"(\x00[A-Z]+\d+\x00)", part)
            out_parts.append("".join(s if s.startswith("\x00") else _convert_uz_token(s) for s in segs))
        else:
            out_parts.append(_convert_uz_token(part))

    res = "".join(out_parts)
    for k, v in placeholders.items():
        res = res.replace(k, v)
    res = re.sub(r"  +", " ", res).strip()
    return res


def find_old_uzbek_leaks(text: str) -> list[str]:
    """
    Detect any leftover old-Uzbek orthography inside Uzbek prose:
    - Any ç / Ç
    - Any o‘ / O‘ / g‘ / G‘
    - Any non-allowlisted word containing sh / ch / o' / g'
    Returns list of offending tokens.
    """
    if not text:
        return []
    t = str(text)
    # Strip protected technical tokens first
    for _prefix, pat in _PROTECT_PATTERNS:
        if _prefix == "QU":
            continue
        t = re.sub(pat, " ", t, flags=re.I if _prefix in ("UR", "MS", "SG", "SH", "EX") else 0)

    leaks = []
    for m in re.finditer(r"[A-Za-z0-9ŞÇÖĞşçöğ'‘’]+", t):
        tok = m.group(0).strip("'‘’")
        if not tok:
            continue
        if _has_cyrillic(tok) or "MEHNATKAŞ" in tok:
            continue
        if any(c in tok for c in "çÇ"):
            leaks.append(tok)
            continue
        if re.search(r"[oOgG][‘']", tok):
            leaks.append(tok)
            continue
        if re.search(r"sh|ch", tok, re.I):
            # Ignore allowlisted English/tech words (including compound + or . tokens like Ctrl+Shift+Enter, Google.Chrome)
            sub_toks = [st for st in re.split(r"[+.,\"']", tok) if st]
            if len(sub_toks) > 1 and all(st.lower() in TECH_STEMS or st.isdigit() for st in sub_toks):
                continue
            if tok.lower() in TECH_STEMS:
                continue
            ms = UZ_SUFFIX_RE.match(tok)
            if ms and ms.group(1).lower() in TECH_STEMS:
                continue
            # Also ignore apostrophe English stem+suffix (e.g. Touchpad'da)
            ap = re.match(r"^([A-Za-z0-9]+)['’]([A-Za-zşöğı]+)$", tok)
            if ap and ap.group(1).lower() in TECH_STEMS:
                continue
            leaks.append(tok)
    return leaks


if __name__ == "__main__":
    samples = [
        "Sichqoncha bilan o‘ng tugmani bosib o‘chirish va qidirish.",
        "Bosh sahifa — Eslab qolish mashqlari — 18 Muammo → Yechim — Qog‘oz varaqalar",
        "Touchpadni sozlash: Shift + Right-click bilan PowerShell yoki Chrome oynasini oching.",
        "Wi-Fi parolini ko‘rish (netsh wlan show profile name=\"WiFiNomi\" key=clear — Admin, maxfiy!).",
        "Siçqonça g‘ildiragini aylantirish va öciriş — MEHNATKAŞ O‘quv Markazi",
        "chkdsk C: /f va schtasks /query — CheckHealth, RestoreHealth, Screenshot.",
    ]
    for s in samples:
        conv = to_new_uzbek_prose(s)
        print("IN :", s)
        print("OUT:", conv)
        print("LEAKS:", find_old_uzbek_leaks(conv))
        print()
