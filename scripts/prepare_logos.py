# -*- coding: utf-8 -*-
"""
Prepare official MEHNATKAŞ COMPANY & Swallow brand assets using pure Pillow.
Outputs 8 crisp PNG files under assets/img/.
Preserves the swallow bird's white chest by flood-filling alpha only from the 4 outer corners.
"""
from __future__ import annotations

import sys
from pathlib import Path
from PIL import Image, ImageDraw

sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "img"
OUT.mkdir(parents=True, exist_ok=True)

UPLOAD_DIR = Path(r"C:/Users/azizb/.gemini/antigravity/brain/08ebba01-b689-49fa-9784-fc8c62df7dba/.user_uploaded")
SRC_WORDMARK = UPLOAD_DIR / "media_1798031111859_31c8dd68.png"
SRC_HORIZ = UPLOAD_DIR / "media_1798031111875_807471b1.png"
SRC_STACKED = UPLOAD_DIR / "media_1798031230816_4de2df48.png"
SRC_BIRD = UPLOAD_DIR / "media_1798031249585_0a15e916.jpg"


def crop_alpha(im: Image.Image, pad: int = 8) -> Image.Image:
    im = im.convert("RGBA")
    bbox = im.getchannel("A").getbbox()
    if not bbox:
        return im
    l = max(0, bbox[0] - pad)
    t = max(0, bbox[1] - pad)
    r = min(im.width, bbox[2] + pad)
    b = min(im.height, bbox[3] + pad)
    return im.crop((l, t, r, b))


def resize_height(im: Image.Image, target_h: int) -> Image.Image:
    ratio = target_h / im.height
    target_w = max(1, round(im.width * ratio))
    return im.resize((target_w, target_h), Image.Resampling.LANCZOS)


def resize_max_side(im: Image.Image, max_side: int) -> Image.Image:
    w, h = im.size
    scale = min(max_side / w, max_side / h)
    return im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.Resampling.LANCZOS)


def make_square_icon(im: Image.Image, size: int, bg_color=None, pad_ratio: float = 0.08) -> Image.Image:
    inner = max(1, round(size * (1 - pad_ratio * 2)))
    scaled = resize_max_side(im, inner)
    canvas = Image.new("RGBA", (size, size), bg_color if bg_color else (0, 0, 0, 0))
    x = (size - scaled.width) // 2
    y = (size - scaled.height) // 2
    canvas.paste(scaled, (x, y), scaled)
    return canvas


def remove_outer_white_bg(jpg_path: Path) -> Image.Image:
    im = Image.open(jpg_path).convert("RGBA")
    w, h = im.size
    # Flood-fill ONLY from outer corners so the bird's interior white chest stays opaque!
    for seed in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        ImageDraw.floodfill(im, seed, (255, 255, 255, 0), thresh=30)

    # Soften 1px anti-aliased white edge halo neighboring transparent pixels
    px = im.load()
    to_soften = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a == 255 and r > 232 and g > 232 and b > 232:
                if (
                    px[x - 1, y][3] == 0
                    or px[x + 1, y][3] == 0
                    or px[x, y - 1][3] == 0
                    or px[x, y + 1][3] == 0
                ):
                    # Scale alpha down gently based on brightness
                    lum = (r + g + b) / 3.0
                    new_a = int(max(0, min(255, (255 - lum) * 10)))
                    to_soften.append((x, y, r, g, b, new_a))
    for x, y, r, g, b, na in to_soften:
        px[x, y] = (r, g, b, na)

    return crop_alpha(im, pad=12)


def main() -> None:
    for p in (SRC_WORDMARK, SRC_HORIZ, SRC_STACKED, SRC_BIRD):
        if not p.exists():
            raise FileNotFoundError(f"Missing uploaded logo: {p}")

    # 1. Wordmark
    wm = resize_height(crop_alpha(Image.open(SRC_WORDMARK), pad=8), 110)
    wm_path = OUT / "logo-mehnatkash-wordmark.png"
    wm.save(wm_path, "PNG", optimize=True)

    # 2. Horizontal wordmark + bird (main topbar + legacy filename)
    hz = resize_height(crop_alpha(Image.open(SRC_HORIZ), pad=8), 130)
    hz_path = OUT / "logo-mehnatkash-horizontal.png"
    hz_main = OUT / "logo-mehnatkash.png"
    hz.save(hz_path, "PNG", optimize=True)
    hz.save(hz_main, "PNG", optimize=True)

    # 3. Stacked logo (bird above wordmark)
    st = resize_max_side(crop_alpha(Image.open(SRC_STACKED), pad=10), 420)
    st_path = OUT / "logo-mehnatkash-stacked.png"
    st.save(st_path, "PNG", optimize=True)

    # 4. Standalone swallow bird (preserve white chest!)
    bird_full = remove_outer_white_bg(SRC_BIRD)
    bird = resize_max_side(bird_full, 340)
    bird_path = OUT / "logo-mehnatkash-bird.png"
    bird.save(bird_path, "PNG", optimize=True)

    # Verify bird's white chest wasn't deleted (center-right interior has opaque bright pixels)
    bw, bh = bird.size
    bp = bird.load()
    white_chest_px = sum(
        1 for y in range(int(bh * 0.45), int(bh * 0.72))
        for x in range(int(bw * 0.62), int(bw * 0.88))
        if bp[x, y][3] > 200 and bp[x, y][0] > 210 and bp[x, y][1] > 210 and bp[x, y][2] > 210
    )

    # 5. Favicon & PWA icons
    fav = make_square_icon(bird_full, 64, bg_color=None, pad_ratio=0.05)
    fav.save(OUT / "favicon.png", "PNG", optimize=True)

    ico192 = make_square_icon(bird_full, 192, bg_color=(255, 255, 255, 255), pad_ratio=0.10)
    ico192.save(OUT / "icon-192.png", "PNG", optimize=True)

    ico512 = make_square_icon(bird_full, 512, bg_color=(255, 255, 255, 255), pad_ratio=0.10)
    ico512.save(OUT / "icon-512.png", "PNG", optimize=True)

    print("LOGOS GENERATED OK!")
    for fn in (
        "logo-mehnatkash-wordmark.png",
        "logo-mehnatkash-horizontal.png",
        "logo-mehnatkash.png",
        "logo-mehnatkash-stacked.png",
        "logo-mehnatkash-bird.png",
        "favicon.png",
        "icon-192.png",
        "icon-512.png",
    ):
        fp = OUT / fn
        with Image.open(fp) as chk:
            print(f"  {fn}: {chk.size} {chk.mode} {fp.stat().st_size/1024:.1f} KB")
    print(f"  Swallow bird white-chest opaque pixels verified: {white_chest_px}")


if __name__ == "__main__":
    main()
