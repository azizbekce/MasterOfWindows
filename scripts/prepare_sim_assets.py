# -*- coding: utf-8 -*-
"""
Processes Nano Banana 3 photorealistic studio assets for Windows Ustasi v7:
- Transparent cutouts & exact hit-zone measurement for the studio wireless mouse
- Exact glass touchpad rectangle coordinates on the CNC aluminum Ultrabook deck
- Optimized 16:9 studio desk backdrop, Windows Spotlight 4K wallpaper, YouTube hardware frame
- Procedural high-DPI 3D sculptural Windows 11 Bloom satin-glass wallpaper
"""
from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

BRAIN = Path(r"C:\Users\azizb\.gemini\antigravity\brain\08ebba01-b689-49fa-9784-fc8c62df7dba")
OUT = Path(r"c:\Users\azizb\VisualStudioCode\MasterOfWindows\assets\img\sim")
OUT.mkdir(parents=True, exist_ok=True)


def process_mouse():
    src = BRAIN / "top_down_wireless_mouse_1798077149441.jpg"
    im = Image.open(src).convert("RGBA")
    w, h = im.size
    px = im.load()

    # Flood-fill outer pure-white studio backdrop from corners
    visited = bytearray(w * h)
    stack = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]
    for sx, sy in stack:
        visited[sy * w + sx] = 1

    while stack:
        x, y = stack.pop()
        r, g, b, _ = px[x, y]
        # Pure white / near-white studio paper background
        if r > 241 and g > 241 and b > 241 and max(r, g, b) - min(r, g, b) < 12:
            # Smooth edge alpha feathering near mouse boundary
            lum = (r + g + b) / 3.0
            if lum >= 248:
                px[x, y] = (255, 255, 255, 0)
            else:
                alpha = int(max(0, min(255, (248 - lum) * 32)))
                px[x, y] = (r, g, b, alpha)
            for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if 0 <= nx < w and 0 <= ny < h:
                    idx = ny * w + nx
                    if not visited[idx]:
                        visited[idx] = 1
                        stack.append((nx, ny))

    # Find tight bounding box of opaque mouse body
    bbox = im.getbbox()
    cropped = im.crop(bbox)
    # Resize to crisp 360px wide preserving aspect ratio
    cw, ch = cropped.size
    target_w = 340
    target_h = int(round(ch * (target_w / cw)))
    final_mouse = cropped.resize((target_w, target_h), Image.Resampling.LANCZOS)
    out_path = OUT / "hw-mouse.png"
    final_mouse.save(out_path, optimize=True)
    print(f"hw-mouse.png: {final_mouse.size} ({out_path.stat().st_size} bytes), orig_bbox={bbox} in {(w, h)}")


def process_touchpad():
    src = BRAIN / "top_down_laptop_touchpad_palmrest_clean_1798077178928.jpg"
    im = Image.open(src).convert("RGB")
    im_resized = im.resize((1120, 630), Image.Resampling.LANCZOS)
    out_path = OUT / "touchpad-deck.jpg"
    im_resized.save(out_path, quality=88, optimize=True)
    print(f"touchpad-deck.jpg: {im_resized.size} ({out_path.stat().st_size} bytes)")


def process_backdrops():
    items = [
        ("studio_workstation_backdrop_v2_1798077189580.jpg", "studio-backdrop.jpg", (1280, 720), 86),
        ("windows11_spotlight_wallpaper_1798077171466.jpg", "win11-spotlight.jpg", (1280, 720), 88),
        ("pc_hardware_cinematic_frame_1798077160807.jpg", "yt-hardware.jpg", (960, 540), 86),
    ]
    for src_name, dst_name, sz, q in items:
        im = Image.open(BRAIN / src_name).convert("RGB").resize(sz, Image.Resampling.LANCZOS)
        dst = OUT / dst_name
        im.save(dst, quality=q, optimize=True)
        print(f"{dst_name}: {im.size} ({dst.stat().st_size} bytes)")


def generate_bloom_wallpaper():
    """Render a lush multi-layered 3D sculptural cobalt-cyan silk ribbon Bloom wallpaper."""
    W, H = 960, 540
    base = Image.new("RGBA", (W, H), (7, 21, 52, 255))
    px = base.load()

    # Smooth deep sapphire-indigo studio gradient backdrop
    for y in range(H):
        ny = y / H
        for x in range(W):
            nx = x / W
            dx = nx - 0.54
            dy = ny - 0.46
            d2 = dx * dx + dy * dy
            glow = math.exp(-d2 * 4.2)
            r = int(6 + 24 * glow + 10 * (1 - ny))
            g = int(18 + 82 * glow + 22 * (1 - nx * 0.5))
            b = int(48 + 145 * glow + 35 * (1 - ny * 0.6))
            px[x, y] = (min(255, r), min(255, g), min(255, b), 255)

    # Layer 6 translucent sculpted 3D silk petals with specular rim highlights
    petals = [
        # (cx, cy, rx, ry, angle_deg, c_inner, c_rim)
        (0.38, 0.54, 0.28, 0.19, -28, (18, 78, 196), (96, 195, 255)),
        (0.62, 0.52, 0.29, 0.19, 26, (15, 68, 184), (86, 210, 255)),
        (0.36, 0.38, 0.24, 0.16, 18, (29, 108, 228), (145, 228, 255)),
        (0.64, 0.37, 0.25, 0.16, -20, (25, 98, 220), (130, 224, 255)),
        (0.50, 0.30, 0.22, 0.18, 4, (37, 130, 244), (186, 240, 255)),
        (0.50, 0.58, 0.23, 0.16, -4, (14, 58, 165), (72, 186, 250)),
    ]

    for cx, cy, rx, ry, ang, cin, crim in petals:
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        lpx = layer.load()
        rad = math.radians(ang)
        ca, sa = math.cos(rad), math.sin(rad)
        x0 = max(0, int((cx - 0.36) * W))
        x1 = min(W, int((cx + 0.36) * W))
        y0 = max(0, int((cy - 0.32) * H))
        y1 = min(H, int((cy + 0.32) * H))
        for y in range(y0, y1):
            dy = (y / H) - cy
            for x in range(x0, x1):
                dx = (x / W) - cx
                ux = (dx * ca + dy * sa) / rx
                uy = (-dx * sa + dy * ca) / ry
                # Warped silk fold equation
                uy_w = uy + 0.22 * math.sin(ux * 2.6)
                rr = ux * ux + uy_w * uy_w
                if rr < 1.0:
                    edge = math.sqrt(rr)
                    # Smooth 3D subsurface + fresnel rim lighting
                    fresnel = math.pow(edge, 2.3)
                    fold = 0.5 + 0.5 * math.cos((ux - uy_w) * 3.1)
                    t = min(1.0, 0.25 * fold + 0.78 * fresnel)
                    cr = int(cin[0] * (1 - t) + crim[0] * t)
                    cg = int(cin[1] * (1 - t) + crim[1] * t)
                    cb = int(cin[2] * (1 - t) + crim[2] * t)
                    alpha = int(235 * (1.0 - math.pow(edge, 14)))
                    lpx[x, y] = (cr, cg, cb, alpha)
        layer = layer.filter(ImageFilter.GaussianBlur(radius=1.2))
        base = Image.alpha_composite(base, layer)

    final_bloom = base.convert("RGB").resize((1280, 720), Image.Resampling.LANCZOS)
    final_bloom = ImageEnhance.Contrast(final_bloom).enhance(1.08)
    out_path = OUT / "win11-bloom.jpg"
    final_bloom.save(out_path, quality=90, optimize=True)
    print(f"win11-bloom.jpg: {final_bloom.size} ({out_path.stat().st_size} bytes)")


if __name__ == "__main__":
    process_mouse()
    process_touchpad()
    process_backdrops()
    generate_bloom_wallpaper()
