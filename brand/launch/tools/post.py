"""Post-render steps for the sticker packs (01 and 02). Run after tools/render.mjs:

    python3 brand/launch/tools/post.py

1. Cut lines: traces the outer edge of every transparent sticker render into an SVG
   at real size (mm), one magenta hairline path per shape, named CutContour.
   Give these to the printer with the PDF. A punched hole (the tag) is traced too.
2. WhatsApp pack: each sticker centred on 512 x 512 with a 16 px margin, as WebP
   under 100 KB, plus a 96 x 96 tray icon. WhatsApp needs 3 to 30 stickers a pack.

Needs: pip install opencv-python-headless pillow
"""
import json
import pathlib

import cv2
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
PACKS = [  # (render folder, WhatsApp folder, tray icon sticker)
    (ROOT / "out" / "sticker-pack", ROOT / "out" / "whatsapp", "01-mark"),
    (ROOT / "out" / "sticker-pack-2", ROOT / "out" / "whatsapp-2", "01-road-certified"),
]
SPOT = ("-foil", "-glow", "-holo")  # finish layers: printed, not cut and not for WhatsApp
CUT = "#EC008C"


def trace(png: pathlib.Path, w_mm: float, h_mm: float) -> str:
    img = cv2.imread(str(png), cv2.IMREAD_UNCHANGED)
    alpha = img[:, :, 3]
    mask = (alpha > 127).astype(np.uint8) * 255
    contours, hier = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    sx, sy = w_mm / img.shape[1], h_mm / img.shape[0]
    paths = []
    for c in contours:
        if cv2.contourArea(c) < 40:  # specks
            continue
        c = cv2.approxPolyDP(c, 0.7, True)
        pts = " ".join(f"{p[0][0] * sx:.2f},{p[0][1] * sy:.2f}" for p in c)
        paths.append(f'<path d="M{pts}Z"/>')
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w_mm}mm" height="{h_mm}mm" viewBox="0 0 {w_mm} {h_mm}">\n'
        f'<g id="CutContour" fill="none" stroke="{CUT}" stroke-width="0.088">\n' + "\n".join(paths) + "\n</g>\n</svg>\n"
    )


def webp(src: pathlib.Path, dst: pathlib.Path) -> int:
    im = Image.open(src).convert("RGBA")
    im.thumbnail((480, 480), Image.LANCZOS)
    canvas = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    canvas.paste(im, ((512 - im.width) // 2, (512 - im.height) // 2), im)
    for q in (90, 82, 74, 66, 58, 50):
        canvas.save(dst, "WEBP", quality=q, method=6)
        if dst.stat().st_size < 100_000:
            break
    return dst.stat().st_size


def main() -> None:
    for pack, wa, tray in PACKS:
        if (pack / "manifest.json").exists():
            run(pack, wa, tray)


def run(PACK: pathlib.Path, WA: pathlib.Path, tray_id: str) -> None:
    manifest = json.loads((PACK / "manifest.json").read_text())
    cuts = PACK / "cut"
    cuts.mkdir(exist_ok=True)
    WA.mkdir(parents=True, exist_ok=True)
    singles = [a for a in manifest if a["kind"] == "sticker" and not a["name"].endswith(SPOT)]
    for a in singles:
        png = PACK / f"{a['name']}.png"
        if not png.exists():  # already traced on an earlier run
            continue
        if a["name"].endswith("-cutmask"):
            # Transparent twin of the kiss-cut sheet: trace it, then drop the mask render.
            (cuts / a["name"].replace("-cutmask", "-cut.svg")).write_text(trace(png, a["w_mm"], a["h_mm"]))
            png.unlink()
            continue
        (cuts / f"{a['name']}-cut.svg").write_text(trace(png, a["w_mm"], a["h_mm"]))
        size = webp(png, WA / f"{a['name']}.webp")
        print(f"{a['name']}: cut line, webp {size // 1024} KB")
    tray = Image.open(PACK / f"{tray_id}.png").convert("RGBA")
    tray.thumbnail((96, 96), Image.LANCZOS)
    out = Image.new("RGBA", (96, 96), (0, 0, 0, 0))
    out.paste(tray, ((96 - tray.width) // 2, (96 - tray.height) // 2), tray)
    out.save(WA / "tray.png", optimize=True)
    print("tray.png", (WA / "tray.png").stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
