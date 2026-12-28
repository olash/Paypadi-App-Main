"""Backdrops for the merch photos: poured concrete and a worn wooden table, as texture maps."""
import numpy as np
import cv2
from fabric import fbm, noise, srgb


def concrete(w_px, h_px, seed=3, tone="#A9A297"):
    shp = (h_px, w_px)
    base = srgb(tone)
    big = 0.45 * fbm(shp, 420, seed, 3)     # slow cloudy variation, like trowel marks
    mid = fbm(shp, 14, seed + 5, 4)
    fine = noise(shp, 0.8, seed + 7)
    rng = np.random.default_rng(seed)
    pits = np.zeros(shp, np.float32)        # small air holes
    for _ in range(int(w_px * h_px / 40000)):
        x, y = rng.integers(0, w_px), rng.integers(0, h_px)
        cv2.circle(pits, (int(x), int(y)), int(rng.choice([1, 1, 2, 3])), 1.0, -1)
    pits = cv2.GaussianBlur(pits, (0, 0), 0.7)
    lum = 1 + 0.06 * big + 0.018 * mid + 0.03 * fine - 0.16 * pits
    rgb = base[None, None, :] * lum[..., None]
    rgb[..., 2] *= 1 + 0.015 * big       # cooler where lighter
    rough = np.clip(0.78 + 0.08 * mid - 0.1 * np.clip(big, 0, None), 0.5, 0.95)
    bump = 0.5 + 0.05 * mid + 0.08 * fine - 0.5 * pits
    return np.clip(rgb, 0, 1), rough, bump


def wood(w_px, h_px, px_per_mm, seed=5, tone="#8A5A36", plank_mm=140):
    """Planks run along x."""
    shp = (h_px, w_px)
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h_px, 0:w_px].astype(np.float32)
    ymm, xmm = yy / px_per_mm, xx / px_per_mm
    plank = (ymm // plank_mm).astype(int)
    py = (ymm % plank_mm) / plank_mm
    warp = fbm(shp, 60 * px_per_mm, seed, 3) * 9 + plank * 37.0
    stretch = cv2.resize(fbm((max(8, h_px // 6), max(8, w_px // 60)), 2.5, seed + 2, 3), (w_px, h_px))
    rings = np.sin((ymm + warp + stretch * 6) * 2 * np.pi / rng.uniform(3.2, 4.6))
    grain = cv2.resize(noise((h_px, max(8, w_px // 40)), 0.8, seed + 4), (w_px, h_px)) * 0.5
    base = srgb(tone)
    tint = np.array([rng.uniform(0.86, 1.1) for _ in range(int(plank.max()) + 2)], np.float32)[plank]
    lum = tint * (1 + 0.08 * rings + 0.06 * grain + 0.05 * fbm(shp, 200, seed + 8, 3))
    gap = np.exp(-((np.minimum(py, 1 - py) * plank_mm) / 0.8) ** 2)
    lum *= 1 - 0.75 * gap
    rgb = base[None, None, :] * lum[..., None]
    rough = np.clip(0.55 + 0.1 * grain + 0.25 * gap, 0.35, 0.9)
    bump = 0.5 + 0.06 * rings + 0.05 * grain - 0.4 * gap
    return np.clip(rgb, 0, 1), rough, bump


def wall(w_px, h_px, seed=11, tone="#7FA3B4"):
    """Painted plaster: flat paint over uneven render, with a few chips."""
    shp = (h_px, w_px)
    big = fbm(shp, 300, seed, 3)
    mid = fbm(shp, 18, seed + 2, 4)
    chips = (fbm(shp, 30, seed + 4, 4) > 2.4).astype(np.float32)
    chips = cv2.GaussianBlur(chips, (0, 0), 1.2)
    paint = srgb(tone)[None, None, :] * (1 + 0.05 * big + 0.02 * mid)[..., None]
    plaster = srgb("#CFC6B8")[None, None, :] * (1 + 0.05 * mid)[..., None]
    rgb = paint * (1 - chips[..., None]) + plaster * chips[..., None]
    rough = np.clip(0.8 + 0.05 * mid, 0.6, 0.95)
    bump = 0.5 + 0.15 * mid - 0.3 * chips + 0.1 * big
    return np.clip(rgb, 0, 1), rough, bump


def asphalt(w_px, h_px, seed=13, tone="#56524D"):
    """Fine road asphalt, faded by sun: dark binder with grey and pale stone chips."""
    shp = (h_px, w_px)
    rng = np.random.default_rng(seed)
    base = srgb(tone)
    big = 0.5 * fbm(shp, 300, seed, 3)
    stones = np.zeros(shp, np.float32)
    for _ in range(int(w_px * h_px / 260)):
        x, y = rng.integers(0, w_px), rng.integers(0, h_px)
        r = int(rng.choice([1, 1, 2, 2, 3]))
        cv2.circle(stones, (int(x), int(y)), r, float(rng.uniform(-0.6, 1.0)), -1)
    stones = cv2.GaussianBlur(stones, (0, 0), 0.6)
    lum = 1 + 0.06 * big + 0.28 * stones + 0.05 * noise(shp, 0.7, seed + 2)
    rgb = base[None, None, :] * lum[..., None]
    rough = np.clip(0.86 - 0.08 * stones, 0.6, 0.95)
    bump = 0.5 + 0.35 * np.abs(stones) + 0.05 * noise(shp, 1.0, seed + 3)
    return np.clip(rgb, 0, 1), rough, bump
