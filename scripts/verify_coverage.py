# -*- coding: utf-8 -*-
"""
Independent coverage, accuracy, key-mapping, and safety verifier for "Windows Ustasi".
Re-parses source/Windows_Ustasi.docx and asserts 100.0% coverage across
all tables, boxes, scripts, exercises, quizzes, checklist rows, and Top 20.
Also asserts ZERO invalid virtual-keyboard keys and ZERO un-runnable items.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import docx
from docx.oxml.table import CT_Tbl
from docx.table import Table

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
DOCX_PATH = ROOT / "source" / "Windows_Ustasi.docx"
BOOK_JSON = ROOT / "data" / "book-full.json"
COV_JSON = ROOT / "data" / "coverage.json"

VALID_VKEYS = {
    "Esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "PrtSc", "Pause", "Delete",
    "`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "Backspace",
    "Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\",
    "Caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "Enter",
    "Shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "Home", "Up", "End",
    "Ctrl", "Fn", "Win", "Alt", "Space", "Menu", "Left", "Down", "Right",
}

ALLOWED_MODES = {"keys", "keymouse", "mouse", "touchpad", "command", "script", "compare", "scenario", "winre_steps", "term_key", "hw_check"}


def count_docx_sources():
    doc = docx.Document(DOCX_PATH)
    numbered_rows = 0
    boxes = 0
    checklist_rows = 0
    for child in doc.element.body.iterchildren():
        if isinstance(child, CT_Tbl):
            t = Table(child, doc)
            if len(t.rows) == 1 and len(t.columns) in (1, 2):
                boxes += 1
            elif len(t.columns) >= 3:
                hdr = t.rows[0].cells[0].text.strip()
                if hdr == "#":
                    numbered_rows += len(t.rows) - 1
                elif hdr == "Holat":
                    checklist_rows += len(t.rows) - 1
    top20 = sum(1 for p in doc.paragraphs if re.match(r"^\d+\.", p.text.strip()) and "—" in p.text and p.style.name == "Normal")
    return {
        "numbered_rows": numbered_rows,
        "boxes": boxes,
        "checklist_rows": checklist_rows,
        "top20": top20,
    }


def main():
    errors = []
    src = count_docx_sources()
    book = json.loads(BOOK_JSON.read_text(encoding="utf-8"))
    cov = json.loads(COV_JSON.read_text(encoding="utf-8"))

    items = book["items"]
    ids = [it["id"] for it in items]

    # 1. Uniqueness
    if len(ids) != len(set(ids)):
        errors.append("Duplicate item IDs detected!")

    # 2. Count checks against raw DOCX
    table_types_numbered = {"mouse", "shortcut", "touchpad", "winr", "cmd", "powershell", "winget", "compare", "scenario"}
    got_numbered = sum(1 for it in items if it["tableType"] in table_types_numbered and not it.get("sourceBoxId"))
    if got_numbered != src["numbered_rows"]:
        errors.append(f"Numbered row mismatch: got {got_numbered}, DOCX has {src['numbered_rows']}")
    if len(book["boxes"]) != src["boxes"]:
        errors.append(f"Box mismatch: got {len(book['boxes'])}, DOCX has {src['boxes']}")
    got_chk = sum(1 for it in items if it["tableType"] == "checklist")
    if got_chk != src["checklist_rows"]:
        errors.append(f"Checklist mismatch: got {got_chk}, DOCX has {src['checklist_rows']}")
    got_top20 = sum(1 for it in items if it["tableType"] == "top20")
    if got_top20 != 20 or src["top20"] != 20:
        errors.append(f"Top 20 mismatch: got {got_top20}, DOCX {src['top20']}, expected 20")
    if len(book["exercises"]) != 6:
        errors.append(f"Exercises mismatch: got {len(book['exercises'])}, expected 6")
    if len(book["quizzes"]) != 5:
        errors.append(f"Quizzes mismatch: got {len(book['quizzes'])}, expected 5 (Ch1-4 + Ch5 diagnostic)")
    got_mnt = sum(1 for it in items if it["tableType"] == "maintenance")
    if got_mnt != 4:
        errors.append(f"Monthly maintenance mismatch: got {got_mnt}, expected 4")
    got_scr = sum(1 for it in items if it["tableType"] == "script")
    if got_scr != 6:
        errors.append(f"Standalone scripts mismatch: got {got_scr}, expected 6")

    # 3. Completeness, Key Validity & Safety checks on every single item & variant
    invalid_keys = 0
    for it in items:
        iid = it["id"]
        if not (1 <= it["page"] <= 36):
            errors.append(f"{iid}: invalid page {it['page']}")
        if not it.get("purposeSimple"):
            errors.append(f"{iid}: missing purposeSimple")
        sc = it.get("sceneSpec") or {}
        if len(sc.get("steps", [])) < 2:
            errors.append(f"{iid}: fewer than 2 animation steps")
        if not sc.get("beforeState") or not sc.get("afterState"):
            errors.append(f"{iid}: missing beforeState/afterState")
        if not (it.get("hint") or {}).get("text"):
            errors.append(f"{iid}: missing hint")
        if not (it.get("quiz") or {}).get("question") or len((it.get("quiz") or {}).get("options", [])) < 2:
            errors.append(f"{iid}: missing/incomplete quiz")

        saf = it.get("safety") or {}
        if saf.get("level") not in ("safe", "caution", "danger"):
            errors.append(f"{iid}: invalid safety level {saf.get('level')}")
        if saf.get("level") == "danger" and not saf.get("dangerDemoOnly"):
            errors.append(f"{iid}: danger item missing dangerDemoOnly=True")
        if saf.get("sensitiveSecret") and not saf.get("practiceBlockedForSecrets"):
            errors.append(f"{iid}: sensitive item missing practiceBlockedForSecrets=True")

        ks = it.get("keySpec") or {}
        mode = ks.get("mode", "")
        if mode not in ALLOWED_MODES:
            errors.append(f"{iid}: disallowed/un-runnable mode '{mode}'")

        # Check keys on base item (when no variants or base mode is keys)
        targets_to_check = []
        if it.get("variants"):
            for v in it["variants"]:
                vks = v.get("keySpec") or {}
                if vks.get("mode") not in ALLOWED_MODES:
                    errors.append(f"{v['id']}: disallowed variant mode '{vks.get('mode')}'")
                if vks.get("mode") == "keys":
                    targets_to_check.append((v["id"], vks.get("keys", [])))
        elif mode == "keys":
            targets_to_check.append((iid, ks.get("keys", [])))

        for tid, klist in targets_to_check:
            if not klist:
                errors.append(f"{tid}: mode='keys' but empty key list")
                invalid_keys += 1
            for k in klist:
                if k not in VALID_VKEYS:
                    errors.append(f"{tid}: invalid virtual keyboard key '{k}'")
                    invalid_keys += 1

        if it["tableType"] == "scenario" and not it.get("scenarioSteps"):
            errors.append(f"{iid}: scenario missing scenarioSteps")

        # Check zero leftover ç/Ç/o‘/g‘ outside MEHNATKAŞ (New Uzbek Alphabet uses ş, c, ö, ğ)
        for fld in ("command", "purpose", "purposeSimple", "explanation"):
            v = str(it.get(fld, "")).replace("MEHNATKAŞ", "")
            if re.search(r"[çÇ]|[oOgG]‘", v):
                errors.append(f"{iid}.{fld}: leftover old-Uzbek char in '{v[:50]}'")

    # 3b. Check scene-routing bug fixes & New Uzbek Alphabet prose audit
    scn_map = {it["id"]: it["sceneSpec"]["sceneType"] for it in items}
    if scn_map.get("CH1-WIN-03") == "lockscreen":
        errors.append("CH1-WIN-03 wrongly routed to lockscreen!")
    if scn_map.get("CH1-BAS-28") == "multimonitor":
        errors.append("CH1-BAS-28 wrongly routed to multimonitor!")

    import sys as _sys
    _sys.path.insert(0, str(ROOT / "scripts"))
    from uzbek_alphabet import find_old_uzbek_leaks
    uz_leaks = 0
    for it in items:
        for fld in ("purpose", "purposeSimple", "explanation"):
            ls = find_old_uzbek_leaks(it.get(fld, ""))
            if ls:
                uz_leaks += len(ls)
                if uz_leaks <= 10:
                    errors.append(f"{it['id']}.{fld}: old Uzbek leak {ls[:3]}")
        for sfld in ("beforeState", "afterState"):
            ls = find_old_uzbek_leaks(it.get("sceneSpec", {}).get(sfld, ""))
            if ls:
                uz_leaks += len(ls)
        ls = find_old_uzbek_leaks((it.get("hint") or {}).get("text", ""))
        if ls:
            uz_leaks += len(ls)
    if uz_leaks > 0:
        errors.append(f"Total old-Uzbek prose leaks across items: {uz_leaks}")

    # 4. Verify generated JS files exist and are non-empty valid UTF-8
    for fn in ("book-pages.js", "book-items.js", "book-extras.js", "sim-outputs.js"):
        p = ROOT / "js" / "data" / fn
        if not p.exists() or p.stat().st_size < 1000:
            errors.append(f"Missing or tiny JS data file: {p}")

    # 5. Verify assets exist
    for rel in (
        "source/Windows_Ustasi.docx",
        "assets/pdf/Windows_Ustasi.pdf",
        "assets/pdf/Windows_Ustasi_Chop_Etish.pdf",
        "assets/img/cover.png",
        "assets/img/back-cover.png",
        "assets/img/book-qr.png",
        "assets/img/logo-mehnatkash.png",
        "assets/img/logo-mehnatkash-horizontal.png",
        "assets/img/logo-mehnatkash-wordmark.png",
        "assets/img/logo-mehnatkash-stacked.png",
        "assets/img/logo-mehnatkash-bird.png",
        "assets/img/favicon.png",
        "assets/img/icon-192.png",
        "assets/img/icon-512.png",
        "js/engine/sound.js",
        "docs/QAMROV_ROYXATI.md",
    ):
        if not (ROOT / rel).exists():
            errors.append(f"Missing asset: {rel}")

    print("=== VERIFICATION REPORT ===")
    print(f"DOCX sources: {src}")
    print(f"Platform items: {len(items)} | Variants: {cov['summary']['totalVariants']} | Boxes: {len(book['boxes'])}")
    print(f"Invalid virtual-keyboard keys: {invalid_keys}")
    print(f"Safety: {cov['summary']['safetyBreakdown']} | Admin: {cov['summary']['adminItems']} | Sensitive blocked: {cov['summary']['sensitiveSecretItems']}")
    print(f"Version/Edition diff items: {cov['summary']['versionDiffItems']} | Uncertainty flagged: {cov['summary']['uncertaintyItems']}")
    if errors:
        print(f"FAILED ({len(errors)} errors):")
        for e in errors:
            print("  -", e)
        sys.exit(1)
    else:
        print("PASSED: 100.0% coverage, 0 invalid keys, 0 un-runnable items, all safety & completeness checks green!")


if __name__ == "__main__":
    main()
