# -*- coding: utf-8 -*-
"""
Authoritative extractor for "Windows Ustasi" (MEHNATKAŞ O'quv Markazi).
Reads source/Windows_Ustasi.docx in exact XML body order and maps every item
to its exact PDF page number (1..36) using assets/pdf/Windows_Ustasi.pdf.
Outputs data/raw-book.json with 100% coverage and verbatim sourceOriginal.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import docx
from docx.oxml.table import CT_Tbl
from docx.oxml.text.paragraph import CT_P
from docx.table import Table
from docx.text.paragraph import Paragraph
import pdfplumber

sys.stdout.reconfigure(encoding="utf-8")

from uzbek_alphabet import to_new_uzbek_prose

ROOT = Path(__file__).resolve().parent.parent
DOCX_PATH = ROOT / "source" / "Windows_Ustasi.docx"
PDF_PATH = ROOT / "assets" / "pdf" / "Windows_Ustasi.pdf"
OUT_PATH = ROOT / "data" / "raw-book.json"


# ── New Uzbek Orthography Normalizer (prose only!) ────────────────────────────
# Uses ş/Ş, c/C, ö/Ö, ğ/Ğ across Uzbek prose while preserving MEHNATKAŞ and all
# commands/flags/paths/technical English tokens/Russian terms.
def normalize_uzbek_word(word: str) -> str:
    return to_new_uzbek_prose(word)


def normalize_uzbek_prose(text: str) -> str:
    return to_new_uzbek_prose(text)


def normalize_command_display(cmd: str) -> str:
    """Keep commands strictly exact; keep Uzbek word 'söz' in new alphabet."""
    if not cmd:
        return ""
    out = cmd.replace("\u2002", " ").replace("\xa0", " ").strip()
    for bad in ('"so‘z"', '"so\'z"', '"so’z"'):
        if bad in out:
            out = out.replace(bad, '"söz"')
    out = re.sub(r"\s*\n\s*", " ", out)
    out = re.sub(r"  +", " ", out)
    return out


# ── PDF Page Mapping ──────────────────────────────────────────────────────────
def load_pdf_pages() -> list[str]:
    pages = []
    with pdfplumber.open(PDF_PATH) as pdf:
        for p in pdf.pages:
            raw = p.extract_text() or ""
            # Normalize ligatures/spaces for reliable matching
            raw = re.sub(r"\s+", " ", raw.lower())
            pages.append(raw)
    return pages


def find_page_for_text(needle: str, pdf_pages: list[str], min_page: int = 2, max_page: int = 35) -> int:
    if not needle:
        return min_page
    clean = re.sub(r"\s+", " ", needle.lower()).strip()
    candidates = [clean]
    if len(clean) > 48:
        candidates.append(clean[:48].strip())
    if len(clean) > 28:
        candidates.append(clean[:28].strip())
    if len(clean) > 16:
        candidates.append(clean[:16].strip())
    # Try exact substring first
    for cand in candidates:
        if len(cand) < 4:
            continue
        for pnum in range(min_page, max_page + 1):
            if cand in pdf_pages[pnum - 1]:
                return pnum
    # Try token overlap fallback (handles minor hyphen/apostrophe differences)
    tokens = [tok for tok in re.findall(r"[a-z0-9\\:/._-]+", clean) if len(tok) >= 3][:8]
    if tokens:
        best_p = min_page
        best_score = 0
        for pnum in range(min_page, max_page + 1):
            hay = pdf_pages[pnum - 1]
            score = sum(1 for tok in tokens if tok in hay)
            if score > best_score:
                best_score = score
                best_p = pnum
        if best_score >= max(1, len(tokens) // 2):
            return best_p
    return min_page


# ── Table/Section ID Prefix Mapping ───────────────────────────────────────────
SECTION_PREFIX_MAP = {
    # Chapter 1
    "Siçqonça bilan asosiy amallar va ğildirak sirlari": ("CH1-MOU", "mouse", 3, 3),
    "Asosiy (Har kuni)": ("CH1-BAS", "shortcut", 3, 4),
    "Windows 11'ga xos kombinatsiyalar": ("CH1-W11", "shortcut", 5, 5),
    "Qulaylik vositalari (Klaviatura işlamaganda, Lupa, Narrator)": ("CH1-ACC", "shortcut", 5, 5),
    "Oynalar boşqaruvi": ("CH1-WIN", "shortcut", 5, 6),
    "Siçqonçasiz navigatsiya (Mouse'siz boşqariş)": ("CH1-NAV", "shortcut", 6, 6),
    "Umumiy buyruqlar (Universal)": ("CH1-UNI", "shortcut", 7, 7),
    "Matnni formatlaş (Word, Docs va boşqa muharrirlar)": ("CH1-FMT", "shortcut", 8, 8),
    "Fayllar va papkalar (Explorer)": ("CH1-EXP", "shortcut", 8, 9),
    "Matn içida harakatlaniş": ("CH1-TXT", "shortcut", 9, 9),
    "Ekranni rasmga (Skrinşot) va videoga yoziş": ("CH1-SCR", "shortcut", 10, 10),
    "Brauzer (Chrome / Edge / Firefox) va YouTube": ("CH1-BRW", "shortcut", 10, 11),
    "Noutbuk touchpad (sensorli panel) sirlari va oson jestlar": ("CH1-TPD", "touchpad", 11, 11),
    # Chapter 2
    "Tizim tozalaş, diagnostika va kuzatuv": ("CH2-CLN", "winr", 12, 12),
    "Tizim ma'lumotlari va boşqaruv oynalari (.cpl)": ("CH2-CPL", "winr", 12, 13),
    "Qurilmalar va boşqaruv vositalari (.msc va tizim oynalari)": ("CH2-MSC", "winr", 13, 13),
    "Tarmoq va xavfsizlik (Win+R)": ("CH2-NET", "winr", 13, 13),
    "Maxsus tizim vositalari": ("CH2-SYS", "winr", 14, 14),
    "Settings bölimlariga töğridan-töğri kiriş (ms-settings:)": ("CH2-SET", "winr", 14, 14),
    "Muhim tizim papkalari (shell:)": ("CH2-SHL", "winr", 14, 15),
    "Standart va maşhur dasturlarni tez oçiş": ("CH2-APP", "winr", 15, 15),
    "Tizim boşqaruvi (öçiriş va qayta yoqiş)": ("CH2-PWR", "winr", 15, 15),
    "Win + R orqali tezkor usullar (cmd /k, control va God Mode)": ("CH2-QCK", "winr", 16, 16),
    # Chapter 3
    "Terminalda tez işlaş qoidalari va maxfiy usullar": ("CH3-TRM", "cmd", 17, 17),
    "Batareya va quvvat (Noutbuklar uçun)": ("CH3-BAT", "cmd", 17, 17),
    "Windows aktivatsiyasi (özgartiriş uçun Admin kerak)": ("CH3-ACT", "cmd", 17, 18),
    "Tarmoq diagnostikasi (ipconfig, ping, netstat)": ("CH3-NET", "cmd", 18, 18),
    "Wi-Fi boşqaruvi (netsh wlan)": ("CH3-WIF", "cmd", 19, 19),
    "Tarmoq xavfsizligi va internetni tiklaş": ("CH3-SEC", "cmd", 19, 19),
    "Disk va tizim fayllarini tekşiriş": ("CH3-DSK", "cmd", 19, 20),
    "Jarayonlar, xizmatlar va drayverlar": ("CH3-PRC", "cmd", 20, 21),
    "Foydalanuvçilar va huquqlar": ("CH3-USR", "cmd", 21, 21),
    "Tizim ma'lumotlari (systeminfo, ver, vol)": ("CH3-INF", "cmd", 22, 22),
    "Fayl va papkalar bilan işlaş": ("CH3-FIL", "cmd", 22, 23),
    "Qöşimça foydali CMD buyruqlari (muhit va sozlama)": ("CH3-ENV", "cmd", 23, 23),
    "Reestr bilan işlaş (reg)": ("CH3-REG", "cmd", 23, 23),
    "Yuklaniş (Boot) va tizimni tiklaş": ("CH3-BOT", "cmd", 23, 23),
    "Vazifalar rejalaştiriş (schtasks)": ("CH3-SCH", "cmd", 23, 24),
    "CMD amaliy zanjirlari (1 qatorli tayyor yeçimlar)": ("CH3-CHN", "cmd", 25, 25),
    # Chapter 4
    "Jarayon, xizmat va fayllar boşqaruvi": ("CH4-PRC", "powershell", 26, 26),
    "Tarmoq va foydalanuvçilar boşqaruvi": ("CH4-NET", "powershell", 27, 27),
    "Kompyuter va qurilmalar haqida (wmic örniga)": ("CH4-CIM", "powershell", 27, 28),
    "Yordam oliş va skript ruxsatlari": ("CH4-HLP", "powershell", 28, 28),
    "winget — Dasturlarni terminal orqali örnatiş va yangilaş": ("CH4-WNG", "winget", 28, 28),
    "winget — Dasturlarni ommaviy örnatiş va köçiriş": ("CH4-WNB", "winget", 29, 29),
    "Amaliy retseptlar: Avtomatlaştiriş va tezkor buyruqlar": ("CH4-RCP", "powershell", 29, 29),
    "Windows Terminal va PowerToys kombinatsiyalari": ("CH4-TRM", "shortcut", 30, 30),
    "CMD ↔ PowerShell qiyosiy jadvali (Asosiy buyruqlar tarjimoni)": ("CH4-CMP", "compare", 31, 31),
}

CHAPTER_RANGES = {
    0: (2, 2),
    1: (3, 11),
    2: (12, 16),
    3: (17, 25),
    4: (26, 31),
    5: (32, 34),
    6: (35, 35),
}


def cell_fill(cell) -> str:
    shd = cell._tc.xpath(".//w:shd/@w:fill")
    return (shd[0] if shd else "FFFFFF").upper()


def cell_left_border(cell) -> str:
    bdr = cell._tc.xpath(".//w:tcBorders/w:left/@w:color")
    return (bdr[0] if bdr else "").upper()


def detect_safety(fill: str, row_text: str) -> str:
    if fill == "FDEDEB" or "XAVFLI!" in row_text:
        return "danger"
    if fill == "FFF5E8" or "Ehtiyot!" in row_text or "Ehtiyot:" in row_text:
        return "caution"
    return "safe"


def classify_box(fill: str, left: str, title: str) -> str:
    tl = title.lower()
    if "amaliy maşq" in tl:
        return "exercise"
    if "qisqa öz-özini tekşiriş" in tl:
        return "quiz"
    if "eng foydalilari" in tl:
        return "highlights"
    if "oylik profilaktika" in tl:
        return "maintenance"
    if fill in ("FDECEA", "FBEAEA") or left in ("C62828", "C0392B"):
        return "warning"
    if fill == "F7F9FC" and left == "1256C9":
        return "script"
    if fill == "EFF6FF" and left == "1256C9":
        return "guide"
    if fill == "FFF8F1":
        return "rules"
    return "tip"


def parse_numbered_lines(lines: list[str], pattern: str) -> list[dict]:
    out = []
    for ln in lines:
        m = re.match(pattern, ln.strip())
        if m:
            out.append({"num": int(m.group(1)), "text": m.group(2).strip(), "raw": ln.strip()})
    return out


def main():
    doc = docx.Document(DOCX_PATH)
    pdf_pages = load_pdf_pages()

    chapters = []
    current_ch = None
    current_ch_num = -1
    current_sub = None
    box_counter = 0

    meta_items = []
    items = []
    boxes = []
    exercises = []
    quizzes = []
    top20_items = []
    checklist_items = []
    maintenance_items = []
    toc_rows = []
    legend_rows = []
    colophon_lines = []
    personal_notes_meta = None

    # Track page block sequence so exact reader pages 1..36 render faithfully
    doc_blocks = []

    def ch_range():
        return CHAPTER_RANGES.get(current_ch_num, (2, 35))

    in_top20 = False
    in_colophon = False

    for child in doc.element.body.iterchildren():
        if isinstance(child, CT_P):
            p = Paragraph(child, doc)
            raw_txt = p.text.strip()
            if not raw_txt:
                continue
            style = p.style.name if p.style else "Normal"

            if style == "Heading 1":
                in_top20 = False
                in_colophon = False
                if raw_txt.startswith("MUNDARIJA"):
                    current_ch_num = 0
                else:
                    m = re.match(r"^(\d+)\.", raw_txt)
                    current_ch_num = int(m.group(1)) if m else current_ch_num + 1
                p_min, p_max = ch_range()
                current_ch = {
                    "number": current_ch_num,
                    "id": f"CH-{current_ch_num}",
                    "title": normalize_uzbek_prose(raw_txt),
                    "sourceOriginal": raw_txt,
                    "startPage": p_min,
                    "endPage": p_max,
                    "subsections": [],
                }
                chapters.append(current_ch)
                current_sub = None
                if current_ch_num == 6:
                    in_top20 = True
                doc_blocks.append({
                    "kind": "chapter_heading",
                    "chapter": current_ch_num,
                    "page": p_min,
                    "title": current_ch["title"],
                    "sourceOriginal": raw_txt,
                })
                continue

            if style == "Heading 2":
                p_min, p_max = ch_range()
                pg = find_page_for_text(raw_txt, pdf_pages, p_min, p_max)
                sub_title = normalize_uzbek_prose(raw_txt)
                sub_obj = {
                    "title": sub_title,
                    "sourceOriginal": raw_txt,
                    "chapter": current_ch_num,
                    "page": pg,
                }
                current_sub = sub_obj
                if current_ch is not None:
                    current_ch["subsections"].append(sub_obj)
                doc_blocks.append({
                    "kind": "subheading",
                    "chapter": current_ch_num,
                    "page": pg,
                    "title": sub_title,
                    "sourceOriginal": raw_txt,
                })
                continue

            # Normal paragraphs (Top 20 items & Colophon on page 35)
            if in_top20 and re.match(r"^\d+\.", raw_txt):
                m = re.match(r"^(\d+)\.\s*(.+)$", raw_txt)
                num = int(m.group(1))
                rest = m.group(2).strip()
                if " — " in rest:
                    cmd_part, desc_part = rest.split(" — ", 1)
                else:
                    cmd_part, desc_part = rest, ""
                item_id = f"CH6-TOP-{num:02d}"
                obj = {
                    "id": item_id,
                    "chapter": 6,
                    "sectionTitle": "6. TOP 20 MASLAHAT",
                    "tableType": "top20",
                    "num": num,
                    "page": 35,
                    "command": normalize_uzbek_prose(normalize_command_display(cmd_part)),
                    "purpose": normalize_uzbek_prose(desc_part.split(".")[0] if desc_part else cmd_part),
                    "explanation": normalize_uzbek_prose(desc_part),
                    "safetyLevel": detect_safety("FFFFFF", raw_txt),
                    "sourceOriginal": raw_txt,
                }
                top20_items.append(obj)
                items.append(obj)
                doc_blocks.append({
                    "kind": "top20_item",
                    "chapter": 6,
                    "page": 35,
                    "itemId": item_id,
                    "num": num,
                    "command": obj["command"],
                    "explanation": obj["explanation"],
                    "safetyLevel": obj["safetyLevel"],
                    "sourceOriginal": raw_txt,
                })
                continue

            if current_ch_num == 6:
                in_colophon = True
                colophon_lines.append({"text": normalize_uzbek_prose(raw_txt), "sourceOriginal": raw_txt})
                doc_blocks.append({
                    "kind": "colophon_line",
                    "chapter": 6,
                    "page": 35,
                    "text": normalize_uzbek_prose(raw_txt),
                    "sourceOriginal": raw_txt,
                })
                continue

        elif isinstance(child, CT_Tbl):
            tbl = Table(child, doc)
            rows = len(tbl.rows)
            cols = len(tbl.columns)
            p_min, p_max = ch_range()

            # ── 1x2 QR Code Online Platform Box (Page 2 in CE edition) ────────
            if rows == 1 and cols == 2:
                qr_paras = [p.text for c in tbl.rows[0].cells for p in c.paragraphs if p.text.strip()]
                raw_qr = "\n".join(qr_paras).strip()
                if raw_qr:
                    # Ensure embedded QR image is saved to assets/img/book-qr.png
                    qr_img_rel = "assets/img/book-qr.png"
                    qr_out = ROOT / "assets" / "img" / "book-qr.png"
                    if not qr_out.exists():
                        for rel in doc.part.rels.values():
                            if "image" in rel.reltype and "image3" in rel.target_ref:
                                qr_out.write_bytes(rel.target_part.blob)
                                break
                    qr_lines_raw = [ln.strip() for ln in raw_qr.splitlines() if ln.strip()]
                    qr_title = normalize_uzbek_prose(qr_lines_raw[0]) if qr_lines_raw else "Online kitob (QR kod)"
                    qr_url = next((ln for ln in qr_lines_raw if ln.startswith("http")), "https://azizbekce.github.io/MasterOfWindows/")
                    qr_norm_lines = [ln if ln.startswith("http") else normalize_uzbek_prose(ln) for ln in qr_lines_raw]
                    qr_box_obj = {
                        "id": "BOX-QR-01",
                        "chapter": current_ch_num,
                        "subsection": current_sub["title"] if current_sub else "",
                        "page": 2,
                        "type": "qr",
                        "fill": cell_fill(tbl.rows[0].cells[1]),
                        "leftBorder": cell_left_border(tbl.rows[0].cells[0]),
                        "title": qr_title,
                        "lines": qr_norm_lines,
                        "url": qr_url,
                        "image": qr_img_rel,
                        "rawText": raw_qr,
                        "sourceOriginal": raw_qr,
                    }
                    boxes.append(qr_box_obj)
                    doc_blocks.append({
                        "kind": "qr_box",
                        "chapter": current_ch_num,
                        "page": 2,
                        "boxId": "BOX-QR-01",
                        "boxType": "qr",
                        "title": qr_title,
                        "lines": qr_norm_lines,
                        "url": qr_url,
                        "image": qr_img_rel,
                        "rawText": raw_qr,
                    })
                    continue

            # ── 1x1 Callout / Script / Exercise / Quiz box ────────────────────
            if rows == 1 and cols == 1:
                box_counter += 1
                box_id = f"BOX-{box_counter:02d}"
                cell = tbl.rows[0].cells[0]
                fill = cell_fill(cell)
                left = cell_left_border(cell)
                paras = [p.text for p in cell.paragraphs if p.text.strip()]
                raw_full = "\n".join(paras).strip()
                first_line = paras[0].splitlines()[0].strip() if paras else ""
                btype = classify_box(fill, left, first_line)
                pg = find_page_for_text(first_line or raw_full[:60], pdf_pages, p_min, p_max)

                # Handle script boxes keeping exact code formatting untouched
                box_obj = {
                    "id": box_id,
                    "chapter": current_ch_num,
                    "subsection": current_sub["title"] if current_sub else "",
                    "page": pg,
                    "type": btype,
                    "fill": fill,
                    "leftBorder": left,
                    "title": normalize_uzbek_prose(first_line) if len(paras) > 1 or "\n" in raw_full else "",
                    "lines": [],
                    "rawText": raw_full,
                    "sourceOriginal": raw_full,
                }
                if btype == "script":
                    # Preserve code lines verbatim, normalize only Uzbek comments/headings
                    all_lines = raw_full.splitlines()
                    box_obj["title"] = normalize_uzbek_prose(all_lines[0])
                    box_obj["codeLines"] = all_lines[1:]
                    box_obj["lines"] = all_lines[1:]
                else:
                    expanded = []
                    for pr in paras:
                        for ln in pr.splitlines():
                            if ln.strip():
                                expanded.append(normalize_uzbek_prose(ln.strip()))
                    box_obj["lines"] = expanded

                boxes.append(box_obj)
                doc_blocks.append({
                    "kind": "box",
                    "chapter": current_ch_num,
                    "page": pg,
                    "boxId": box_id,
                    "boxType": btype,
                    "title": box_obj["title"],
                    "lines": box_obj["lines"],
                    "rawText": raw_full,
                    "fill": fill,
                    "leftBorder": left,
                })

                # Also extract structured teachable items from special boxes!
                if btype == "exercise":
                    ex_id = f"EX-CH{current_ch_num}"
                    task_lines = [l for l in box_obj["lines"] if re.match(r"^\d+-(topshiriq|vaziyat):", l, re.I)]
                    exercises.append({
                        "id": ex_id,
                        "boxId": box_id,
                        "chapter": current_ch_num,
                        "page": pg,
                        "title": box_obj["lines"][0] if box_obj["lines"] else box_obj["title"],
                        "tasks": task_lines,
                        "rawLines": box_obj["lines"],
                        "sourceOriginal": raw_full,
                    })
                    if current_ch_num == 5:
                        # Ch5 exercise also has Javoblar: diagnostic quiz
                        ans_lines = [l for l in box_obj["lines"] if l.lower().startswith("javoblar:")]
                        quizzes.append({
                            "id": "QZ-CH5",
                            "boxId": box_id,
                            "chapter": 5,
                            "page": pg,
                            "title": box_obj["lines"][0],
                            "questions": task_lines,
                            "answersLine": ans_lines[0] if ans_lines else "",
                            "sourceOriginal": raw_full,
                        })

                elif btype == "quiz":
                    qz_id = f"QZ-CH{current_ch_num}"
                    q_lines = [l for l in box_obj["lines"] if re.match(r"^\d+\.", l)]
                    ans_lines = [l for l in box_obj["lines"] if l.lower().startswith("javoblar:")]
                    quizzes.append({
                        "id": qz_id,
                        "boxId": box_id,
                        "chapter": current_ch_num,
                        "page": pg,
                        "title": box_obj["lines"][0] if box_obj["lines"] else box_obj["title"],
                        "questions": q_lines,
                        "answersLine": ans_lines[0] if ans_lines else "",
                        "sourceOriginal": raw_full,
                    })

                elif btype == "maintenance":
                    for ln in box_obj["lines"]:
                        m = re.match(r"^(\d+)\.\s*(.+?):\s*(.+)$", ln)
                        if m:
                            idx_m = int(m.group(1))
                            m_id = f"CH5-MNT-{idx_m:02d}"
                            m_obj = {
                                "id": m_id,
                                "chapter": 5,
                                "sectionTitle": "Oylik profilaktika — Kompyuterni sog‘lom saqlash uchun 4 ta odat",
                                "tableType": "maintenance",
                                "num": idx_m,
                                "page": pg,
                                "command": normalize_uzbek_prose(m.group(2)),
                                "purpose": normalize_uzbek_prose(m.group(2)),
                                "explanation": normalize_uzbek_prose(m.group(3)),
                                "safetyLevel": "safe",
                                "sourceOriginal": ln,
                            }
                            maintenance_items.append(m_obj)
                            items.append(m_obj)

                # Special guide/standalone items inside boxes
                if box_id == "BOX-15":  # Fn keys (3 items)
                    fn_defs = [
                        ("CH1-FN-01", "Fn + F1–F12", "F-tugmalarni Fn bilan bosish", box_obj["lines"][1] if len(box_obj["lines"]) > 1 else ""),
                        ("CH1-FN-02", "Fn + Esc (Fn Lock)", "F1–F12 rejimini doimiy qulflash", box_obj["lines"][2] if len(box_obj["lines"]) > 2 else ""),
                        ("CH1-FN-03", "Fn + Pause", "Noutbukda Pause tugmasi bo‘lmaganda", box_obj["lines"][3] if len(box_obj["lines"]) > 3 else ""),
                    ]
                    for fi, (fid, fcmd, fpurp, fexp) in enumerate(fn_defs, 1):
                        items.append({
                            "id": fid, "chapter": 1,
                            "sectionTitle": "Noutbuklarda Fn tugmasi va klaviatura sirlari",
                            "tableType": "shortcut", "num": fi, "page": pg,
                            "command": fcmd, "purpose": fpurp, "explanation": fexp,
                            "safetyLevel": "safe", "sourceBoxId": box_id, "sourceOriginal": raw_full,
                        })

                elif box_id == "BOX-16":  # Touchpad setup & lock
                    items.append({
                        "id": "CH1-TPD-SET", "chapter": 1,
                        "sectionTitle": "Touchpadni sozlash va qulflash",
                        "tableType": "touchpad", "num": 11, "page": pg,
                        "command": "Win + I → Touchpad / Fn + F5–F9",
                        "purpose": "Touchpadni sozlash va tez o‘chirish/yoqish",
                        "explanation": " ".join(box_obj["lines"][1:]),
                        "safetyLevel": "safe", "sourceBoxId": box_id, "sourceOriginal": raw_full,
                    })

                elif box_id == "BOX-20":  # Safe Mode guide
                    items.append({
                        "id": "CH2-SAFE-01", "chapter": 2,
                        "sectionTitle": "Xavfsiz rejim (Safe Mode) va Shift + Restart orqali tiklash",
                        "tableType": "winr", "num": 1, "page": pg,
                        "command": "Shift + Restart → Safe Mode (4 / 5)",
                        "purpose": "WinRE va Xavfsiz rejimga (Safe Mode) kirish",
                        "explanation": " ".join(box_obj["lines"][1:]),
                        "safetyLevel": "caution", "sourceBoxId": box_id, "sourceOriginal": raw_full,
                    })

                elif box_id == "BOX-36":  # CMD common errors
                    items.append({
                        "id": "CH3-ERR-01", "chapter": 3,
                        "sectionTitle": "CMD da eng ko‘p uchraydigan xatolar va tezkor qoidalar",
                        "tableType": "cmd", "num": 1, "page": pg,
                        "command": 'cd "C:\\Mening fayllarim" / >> / && / /?',
                        "purpose": "CMD dagi eng ko‘p uchraydigan xatolar va tezkor qoidalar",
                        "explanation": " ".join(box_obj["lines"][1:]),
                        "safetyLevel": "safe", "sourceBoxId": box_id, "sourceOriginal": raw_full,
                    })

                elif box_id == "BOX-39":  # 6-app winget bulk install
                    items.append({
                        "id": "CH4-SCR-01", "chapter": 4,
                        "sectionTitle": "O‘quv markazi uchun ommaviy o‘rnatish (PowerShell)",
                        "tableType": "script", "num": 1, "page": pg,
                        "command": '"Google.Chrome","7zip.7zip","VideoLAN.VLC","Microsoft.VisualStudioCode","Git.Git","Notepad++.Notepad++" | ForEach-Object { winget install -e --id $_ --silent --accept-package-agreements --accept-source-agreements }',
                        "purpose": "6 ta asosiy dasturni bitta buyruq bilan jimgina o‘rnatish",
                        "explanation": "O‘quv markazi uchun 6 ta dasturni winget orqali avtomatik o‘rnatadi. Paket ID larini oldin winget search bilan tekshiring.",
                        "safetyLevel": "caution", "sourceBoxId": box_id, "sourceOriginal": raw_full,
                    })

                elif box_id == "BOX-40":  # File extension sorter recipe
                    items.append({
                        "id": "CH4-SCR-02", "chapter": 4,
                        "sectionTitle": "Retsept: Fayllarni kengaytmasi bo‘yicha ajratish",
                        "tableType": "script", "num": 2, "page": pg,
                        "command": "Get-ChildItem -File | ForEach-Object {\n  $d = $_.Extension.TrimStart('.')\n  if ($d) { New-Item -ItemType Directory -Force $d | Out-Null;\n            Move-Item -LiteralPath $_.FullName -Destination $d }\n}",
                        "purpose": "Tartibsiz papkadagi fayllarni kengaytmasi bo‘yicha (pdf, jpg, docx...) papkalarga ajratish",
                        "explanation": "Avval sinov papkasida (md Test; cd Test) tekshiring. -LiteralPath nomida [ ] bo‘lgan fayllarda xatoni oldini oladi; bir xil nomli fayl bo‘lsa xato beradi.",
                        "safetyLevel": "caution", "sourceBoxId": box_id, "sourceOriginal": raw_full,
                    })

                elif box_id == "BOX-41":  # Checkpoint-Computer + tozalash.bat
                    items.append({
                        "id": "CH4-SCR-03", "chapter": 4,
                        "sectionTitle": "Skript asoslari: Tiklash nuqtasi (PowerShell)",
                        "tableType": "script", "num": 3, "page": pg,
                        "command": 'Checkpoint-Computer -Description "Sinovdan oldin" -RestorePointType MODIFY_SETTINGS',
                        "purpose": "O‘zgartirishdan oldin tizim tiklash nuqtasini yaratish (Admin)",
                        "explanation": "PowerShell Admin rejimida ishlaydi, System Protection yoqiq bo‘lishi kerak; standartda 24 soatda 1 marta yaratiladi.",
                        "safetyLevel": "caution", "sourceBoxId": box_id, "sourceOriginal": raw_full,
                    })
                    items.append({
                        "id": "CH4-SCR-04", "chapter": 4,
                        "sectionTitle": "Skript asoslari: tozalash.bat",
                        "tableType": "script", "num": 4, "page": pg,
                        "command": '@echo off\necho Vaqtincha fayllar tozalanmoqda...\ndel /q /f /s "%temp%\\*" >nul 2>&1\nfor /d %%p in ("%temp%\\*") do rd /s /q "%%p" >nul 2>&1\necho Tayyor! && pause',
                        "purpose": "%temp% fayl va papkalarini tozalaydigan birinchi .bat skriptingiz",
                        "explanation": "tozalash.bat nomi bilan saqlanadi. XAVFLI qismlar (del /q /f /s va rd /s /q) faqat soxta o‘quv demo muhitida ko‘rsatiladi!",
                        "safetyLevel": "danger", "sourceBoxId": box_id, "sourceOriginal": raw_full,
                    })

                elif box_id == "BOX-42":  # matrix.bat + SpeechSynthesizer
                    items.append({
                        "id": "CH4-SCR-05", "chapter": 4,
                        "sectionTitle": "Qiziqarli mini-loyihalar: Matrix effekti (CMD)",
                        "tableType": "script", "num": 5, "page": pg,
                        "command": "@echo off\ncolor 0a\n:a\necho %random%%random%%random%%random%\ngoto a",
                        "purpose": "Sodda Matrix uslubidagi cheksiz yashil raqamlar skripti (matrix.bat)",
                        "explanation": "Haqiqiy animatsiya emas, cheksiz yashil raqamlar chiqaradi. To‘xtatish uchun Ctrl + C bosing.",
                        "safetyLevel": "safe", "sourceBoxId": box_id, "sourceOriginal": raw_full,
                    })
                    items.append({
                        "id": "CH4-SCR-06", "chapter": 4,
                        "sectionTitle": "Qiziqarli mini-loyihalar: Gapiruvchi kompyuter (PowerShell)",
                        "tableType": "script", "num": 6, "page": pg,
                        "command": 'Add-Type -AssemblyName System.Speech\n(New-Object System.Speech.Synthesis.SpeechSynthesizer).Speak("Salom, men Windows ustasiman")',
                        "purpose": "Kompyuterga matnni ovoz chiqarib gapirtirish (Windows PowerShell 5.1)",
                        "explanation": "Windows PowerShell 5.1 da ishlaydi; inglizcha talaffuzda o‘qiydi.",
                        "safetyLevel": "safe", "sourceBoxId": box_id, "sourceOriginal": raw_full,
                    })

                elif box_id == "BOX-46":  # PowerShell safety rules (-WhatIf)
                    items.append({
                        "id": "CH4-SAF-01", "chapter": 4,
                        "sectionTitle": "PowerShell da xavfsiz ishlash qoidalari (-WhatIf va yordam)",
                        "tableType": "powershell", "num": 1, "page": pg,
                        "command": "-WhatIf / Tab / Get-Help -Examples / RemoteSigned",
                        "purpose": "PowerShell da xavfsiz sinov (-WhatIf), Tab to‘ldirish va yordam qoidalari",
                        "explanation": " ".join(box_obj["lines"][1:]),
                        "safetyLevel": "safe", "sourceBoxId": box_id, "sourceOriginal": raw_full,
                    })
                continue

            # ── Shaxsiy qaydlar blank table (Page 25) ─────────────────────────
            if cols == 1:
                hdr_txt = tbl.rows[0].cells[0].text.strip()
                personal_notes_meta = {
                    "id": "META-NOTES-P25",
                    "chapter": current_ch_num,
                    "page": 25,
                    "title": normalize_uzbek_prose(hdr_txt),
                    "linesCount": rows - 1,
                    "sourceOriginal": hdr_txt,
                }
                doc_blocks.append({
                    "kind": "personal_notes",
                    "chapter": current_ch_num,
                    "page": 25,
                    "title": personal_notes_meta["title"],
                    "rows": rows - 1,
                })
                continue

            # ── Multi-column tables ───────────────────────────────────────────
            headers_raw = [c.text.strip().replace("\n", " ") for c in tbl.rows[0].cells]
            headers_norm = [normalize_uzbek_prose(h) for h in headers_raw]

            # Mundarija table (Ch 0)
            if headers_raw[0] == "Bölim":
                table_rows_out = []
                for r in tbl.rows[1:]:
                    vals = [normalize_uzbek_prose(c.text.strip()) for c in r.cells]
                    toc_rows.append({"chapter": vals[0], "topics": vals[1], "page": vals[2], "raw": [c.text.strip() for c in r.cells]})
                    table_rows_out.append({"cells": vals, "safety": "safe"})
                doc_blocks.append({
                    "kind": "toc_table",
                    "chapter": 0,
                    "page": 2,
                    "headers": headers_norm,
                    "rows": table_rows_out,
                })
                continue

            # Legend table (Ch 0)
            if "Belgi" in headers_raw[0]:
                table_rows_out = []
                for r in tbl.rows[1:]:
                    f = cell_fill(r.cells[0])
                    vals = [normalize_uzbek_prose(c.text.strip()) for c in r.cells]
                    saf = "danger" if f == "FDEDEB" else ("caution" if f == "FFF5E8" else "safe")
                    if "Huquq" in vals[1]:
                        saf = "info"
                    legend_rows.append({"badge": vals[0], "level": vals[1], "meaning": vals[2], "safety": saf})
                    table_rows_out.append({"cells": vals, "safety": saf})
                doc_blocks.append({
                    "kind": "legend_table",
                    "chapter": 0,
                    "page": 2,
                    "headers": headers_norm,
                    "rows": table_rows_out,
                })
                continue

            # Hardware inspection checklist (Ch 5, Page 34)
            if headers_raw[0] == "Holat":
                table_rows_out = []
                for ri, r in enumerate(tbl.rows[1:], 1):
                    vals = [c.text.strip() for c in r.cells]
                    cid = f"CH5-CHK-{ri:02d}"
                    c_obj = {
                        "id": cid,
                        "chapter": 5,
                        "sectionTitle": current_sub["title"] if current_sub else "Noutbuk va kompyuter tekshirish checklisti",
                        "tableType": "checklist",
                        "num": ri,
                        "page": 34,
                        "command": normalize_uzbek_prose(vals[1]),
                        "purpose": normalize_uzbek_prose(vals[1]),
                        "explanation": normalize_uzbek_prose(vals[2]),
                        "safetyLevel": "safe",
                        "sourceOriginal": " | ".join(vals),
                    }
                    checklist_items.append(c_obj)
                    items.append(c_obj)
                    table_rows_out.append({
                        "itemId": cid,
                        "cells": ["☐", c_obj["command"], c_obj["explanation"]],
                        "safety": "safe",
                    })
                doc_blocks.append({
                    "kind": "checklist_table",
                    "chapter": 5,
                    "page": 34,
                    "headers": headers_norm,
                    "rows": table_rows_out,
                })
                continue

            # Standard numbered data tables (# | ...)
            sub_raw = current_sub["sourceOriginal"] if current_sub else ""
            if current_ch_num == 5 and headers_raw[0] == "#":
                prefix, ttype, s_min, s_max = "CH5-SCN", "scenario", 32, 34
            elif sub_raw in SECTION_PREFIX_MAP:
                prefix, ttype, s_min, s_max = SECTION_PREFIX_MAP[sub_raw]
            else:
                raise ValueError(f"Unmapped subsection table: Ch {current_ch_num}, sub={sub_raw!r}, hdr={headers_raw}")

            table_block_rows = []
            for r in tbl.rows[1:]:
                raw_cells = [c.text.strip() for c in r.cells]
                num_str = raw_cells[0].strip()
                num = int(re.sub(r"\D+", "", num_str))
                item_id = f"{prefix}-{num:02d}"
                fill = cell_fill(r.cells[0])
                row_raw = " | ".join(raw_cells)
                saf = detect_safety(fill, row_raw)

                if ttype == "compare":
                    cmd_str = normalize_command_display(raw_cells[1])
                    ps_str = normalize_command_display(raw_cells[2])
                    purpose_str = normalize_uzbek_prose(raw_cells[3])
                    exp_str = f"CMD: {cmd_str}  ↔  PowerShell: {ps_str}. {purpose_str}"
                    pg = 31
                    item_obj = {
                        "id": item_id,
                        "chapter": current_ch_num,
                        "sectionTitle": current_sub["title"],
                        "tableType": ttype,
                        "num": num,
                        "page": pg,
                        "command": f"{cmd_str} ↔ {ps_str}",
                        "cmdVariant": cmd_str,
                        "psVariant": ps_str,
                        "purpose": purpose_str,
                        "explanation": exp_str,
                        "safetyLevel": saf,
                        "sourceFill": fill,
                        "sourceOriginal": row_raw,
                    }
                    cells_disp = [num_str, cmd_str, ps_str, purpose_str]
                elif ttype == "scenario":
                    muammo = normalize_uzbek_prose(raw_cells[1])
                    yechim_raw = raw_cells[2]
                    yechim_lines = [normalize_uzbek_prose(ln.strip()) for ln in yechim_raw.splitlines() if ln.strip()]
                    pg = find_page_for_text(raw_cells[1][:24], pdf_pages, s_min, s_max)
                    item_obj = {
                        "id": item_id,
                        "chapter": 5,
                        "sectionTitle": "5. MUAMMO → YECHIM: 18 TA REAL SSENARIY",
                        "tableType": "scenario",
                        "num": num,
                        "page": pg,
                        "command": muammo,
                        "purpose": muammo,
                        "explanation": "\n".join(yechim_lines),
                        "stepsRaw": yechim_lines,
                        "safetyLevel": saf,
                        "sourceFill": fill,
                        "sourceOriginal": row_raw,
                    }
                    cells_disp = [num_str, muammo, "\n".join(yechim_lines)]
                else:
                    raw_col1 = raw_cells[1]
                    # For mouse/touchpad, normalize Uzbek prose in action name
                    if ttype in ("mouse", "touchpad"):
                        cmd_disp = normalize_uzbek_prose(re.sub(r"\s*\n\s*", " ", raw_col1))
                    else:
                        cmd_disp = normalize_command_display(raw_col1)
                        # Also normalize Uzbek connector words inside compound shortcut labels (New Uzbek Alphabet)
                        if ttype == "shortcut":
                            cmd_disp = cmd_disp.replace("Öng klik", "Öng klik").replace("O‘ng klik", "Öng klik").replace("g‘ildirak", "ğildirak").replace("G‘ildirak", "Ğildirak").replace("siçqonça", "sicqonca").replace("sichqoncha", "sicqonca").replace("tagi çizilgan", "tagi cizilgan").replace("tagi chizilgan", "tagi cizilgan").replace("ç", "c").replace("Ç", "C")
                        elif ttype == "cmd" and ("sudrash" in cmd_disp or "sudraş" in cmd_disp):
                            cmd_disp = cmd_disp.replace("sudrash", "sudraş")

                    if cols == 4:
                        purp_disp = normalize_uzbek_prose(raw_cells[2])
                        exp_disp = normalize_uzbek_prose(raw_cells[3])
                    else:
                        col2_norm = normalize_uzbek_prose(raw_cells[2])
                        purp_disp = col2_norm
                        exp_disp = col2_norm

                    pg = find_page_for_text(raw_col1.replace("\n", " ")[:24] or raw_cells[2][:24], pdf_pages, s_min, s_max)
                    # Special check: refine page for split tables
                    if s_min < s_max:
                        probe = raw_col1.replace("\n", " ")
                        pg_alt = find_page_for_text(probe, pdf_pages, s_min, s_max)
                        pg = pg_alt
                    item_obj = {
                        "id": item_id,
                        "chapter": current_ch_num,
                        "sectionTitle": current_sub["title"] if current_sub else "",
                        "tableType": ttype,
                        "num": num,
                        "page": pg,
                        "command": cmd_disp,
                        "purpose": purp_disp,
                        "explanation": exp_disp,
                        "safetyLevel": saf,
                        "sourceFill": fill,
                        "sourceOriginal": row_raw,
                    }
                    cells_disp = [num_str, cmd_disp, purp_disp, exp_disp] if cols == 4 else [num_str, cmd_disp, purp_disp]

                items.append(item_obj)
                table_block_rows.append({
                    "itemId": item_id,
                    "cells": cells_disp,
                    "safety": saf,
                    "page": item_obj["page"],
                })

            # Group table block into reader pages cleanly (split rows across exact PDF page numbers if needed)
            pages_in_tbl = sorted({r["page"] for r in table_block_rows})
            if len(pages_in_tbl) == 1:
                doc_blocks.append({
                    "kind": "data_table",
                    "chapter": current_ch_num,
                    "subsection": current_sub["title"] if current_sub else "",
                    "page": pages_in_tbl[0],
                    "tableType": ttype,
                    "headers": headers_norm,
                    "rows": table_block_rows,
                })
            else:
                for pnum in pages_in_tbl:
                    sub_rows = [r for r in table_block_rows if r["page"] == pnum]
                    doc_blocks.append({
                        "kind": "data_table",
                        "chapter": current_ch_num,
                        "subsection": current_sub["title"] if current_sub else "",
                        "page": pnum,
                        "continued": pnum != pages_in_tbl[0],
                        "tableType": ttype,
                        "headers": headers_norm,
                        "rows": sub_rows,
                    })

    # Front/back meta items
    meta_items = [
        {"id": "META-01", "title": "Muqova — Windows Ustasi", "page": 1, "type": "cover"},
        {"id": "META-02", "title": "Mundarija va Kitob bölimlari", "page": 2, "type": "toc"},
        {"id": "META-03", "title": "Şartli belgilar va xavfsizlik darajalari", "page": 2, "type": "legend"},
        {"id": "META-04", "title": "Şaxsiy qaydlar varaği", "page": 25, "type": "notes"},
        {"id": "META-05", "title": "Naşr ma’lumotlari va Windows 10 ESU izohi", "page": 35, "type": "colophon"},
        {"id": "META-06", "title": "Orqa muqova — MEHNATKAŞ Öquv Markazi", "page": 36, "type": "backcover"},
    ]

    # Build strict 36-page index
    pages_36 = []
    for pnum in range(1, 37):
        if pnum == 1:
            pages_36.append({"page": 1, "chapter": 0, "title": "Muqova", "blocks": [{"kind": "cover", "image": "assets/img/cover.png"}]})
        elif pnum == 36:
            pages_36.append({"page": 36, "chapter": 6, "title": "Orqa muqova", "blocks": [{"kind": "backcover", "image": "assets/img/back-cover.png"}]})
        else:
            pblocks = [b for b in doc_blocks if b["page"] == pnum]
            ch_id = pblocks[0]["chapter"] if pblocks else next((c for c, (a, b) in CHAPTER_RANGES.items() if a <= pnum <= b), 0)
            ch_title = next((c["title"] for c in chapters if c["number"] == ch_id), "")
            pages_36.append({"page": pnum, "chapter": ch_id, "title": ch_title, "blocks": pblocks})

    # Verify uniqueness of IDs
    ids = [it["id"] for it in items]
    if len(ids) != len(set(ids)):
        dups = [x for x in ids if ids.count(x) > 1]
        raise RuntimeError(f"Duplicate item IDs found: {set(dups)}")

    # Final New Uzbek Latin pass across ALL items' prose fields (catches any hardcoded special items)
    for it_obj in items:
        it_obj["sectionTitle"] = to_new_uzbek_prose(it_obj.get("sectionTitle", ""))
        it_obj["purpose"] = to_new_uzbek_prose(it_obj.get("purpose", ""))
        it_obj["explanation"] = to_new_uzbek_prose(it_obj.get("explanation", ""))
        if it_obj.get("tableType") in ("mouse", "touchpad", "scenario", "maintenance", "checklist"):
            it_obj["command"] = to_new_uzbek_prose(it_obj.get("command", ""))
        if it_obj.get("stepsRaw"):
            it_obj["stepsRaw"] = [to_new_uzbek_prose(s) for s in it_obj["stepsRaw"]]
    for ch in chapters:
        ch["title"] = to_new_uzbek_prose(ch["title"])
        for sb in ch.get("subsections", []):
            sb["title"] = to_new_uzbek_prose(sb["title"])
    for bx in boxes:
        bx["title"] = to_new_uzbek_prose(bx.get("title", ""))
        if bx.get("type") != "script":
            bx["lines"] = [to_new_uzbek_prose(ln) for ln in bx.get("lines", [])]
    for pg in pages_36:
        pg["title"] = to_new_uzbek_prose(pg.get("title", ""))
        for blk in pg.get("blocks", []):
            if blk.get("title"):
                blk["title"] = to_new_uzbek_prose(blk["title"])
            if blk.get("subsection"):
                blk["subsection"] = to_new_uzbek_prose(blk["subsection"])
            if blk.get("kind") == "box" and blk.get("boxType") != "script":
                blk["lines"] = [to_new_uzbek_prose(ln) for ln in blk.get("lines", [])]
            if blk.get("kind") == "top20_item":
                blk["explanation"] = to_new_uzbek_prose(blk.get("explanation", ""))
            if blk.get("kind") in ("toc_table", "legend_table"):
                blk["headers"] = [to_new_uzbek_prose(h) for h in blk.get("headers", [])]
                for r in blk.get("rows", []):
                    r["cells"] = [to_new_uzbek_prose(c) for c in r.get("cells", [])]
            if blk.get("kind") == "data_table":
                blk["headers"] = [to_new_uzbek_prose(h) for h in blk.get("headers", [])]
                for r in blk.get("rows", []):
                    new_cells = list(r["cells"])
                    if blk.get("tableType") == "compare" and len(new_cells) >= 4:
                        new_cells[3] = to_new_uzbek_prose(new_cells[3])
                    elif blk.get("tableType") == "scenario" and len(new_cells) >= 3:
                        new_cells[1] = to_new_uzbek_prose(new_cells[1])
                        new_cells[2] = "\n".join(to_new_uzbek_prose(ln) for ln in new_cells[2].split("\n"))
                    else:
                        if blk.get("tableType") in ("mouse", "touchpad") and len(new_cells) >= 2:
                            new_cells[1] = to_new_uzbek_prose(new_cells[1])
                        for ci in range(2, len(new_cells)):
                            new_cells[ci] = to_new_uzbek_prose(new_cells[ci])
                    r["cells"] = new_cells

    output = {
        "meta": {
            "title": "Windows Ustasi",
            "publisher": "MEHNATKAŞ Öquv Markazi",
            "authors": "MEHNATKAŞ jamoasi",
            "editor": "Azizbek Abduraşidov - azizbekce",
            "totalPages": 36,
            "windowsSupportNote": "Windows 10/11 ucun. Windows 10 ning odatiy qöllab-quvvatlanişi 2025-yil 14-oktabrda tugagan. Iste’molci ESU dasturi 2027-yil 12-oktabrgaca, ayrim tijoriy ESU dasturlari esa uyğun naşrlar ucun 2028-yil 10-oktabrgaca xavfsizlik yangilanişlarini berişi mumkin. Ba’zi buyruqlar Windows versiyasi va tahririga (Home/Pro) qarab farq qilişi mumkin.",
        },
        "metaItems": meta_items,
        "chapters": chapters,
        "tocRows": toc_rows,
        "legendRows": legend_rows,
        "colophon": colophon_lines,
        "personalNotesMeta": personal_notes_meta,
        "boxes": boxes,
        "exercises": exercises,
        "quizzes": quizzes,
        "items": items,
        "pages": pages_36,
    }

    OUT_PATH.write_text(json.dumps(output, ensure_ascii=False, indent=2), encoding="utf-8")

    # Report summary
    by_ch = {}
    for it in items:
        by_ch[it["chapter"]] = by_ch.get(it["chapter"], 0) + 1
    print(f"EXTRACTED OK -> {OUT_PATH.name}")
    print(f"  Chapters: {len(chapters)} (incl. Mundarija)")
    print(f"  Boxes: {len(boxes)}")
    print(f"  Exercises: {len(exercises)} | Quizzes: {len(quizzes)}")
    print(f"  Total teachable items: {len(items)}")
    for c, cnt in sorted(by_ch.items()):
        print(f"    Ch {c}: {cnt}")
    print(f"  Pages built: {len(pages_36)}")


if __name__ == "__main__":
    main()
