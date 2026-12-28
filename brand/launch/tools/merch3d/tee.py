"""Tee texture set: albedo with print, roughness, detail bump and fold height."""
import numpy as np
import cv2
import fabric as F


def build(out_prefix, colour, print_art=None, print_box=None, back=True, seed=1, rib=None, label=None, flat=1.0):
    """print_box = (x_mm, y_mm, w_mm) with the neck centre top as origin."""
    outline = F.wobble(F.tee_outline(back=True), seed + 40)
    cv = F.Canvas(outline)
    m = cv.mask()
    base = F.srgb(colour)
    heather = F.fbm((cv.H, cv.W), 3, seed + 21, 3)
    k = F.knit(cv, seed)
    alb = base[None, None, :] * (1 + 0.012 * heather + 0.012 * k)[..., None]

    # collar rib along the neckline
    neck_back = F.bezier((-96, 0), (0, 22), (96, 0), 40)
    neck = neck_back if back else F.bezier((-96, 0), (0, 128), (96, 0), 40)
    rib_band = cv.blur(cv.line(neck if back else neck, 18 * 2, 1.0), 0.4) * m
    ribs = 0.5 + 0.5 * np.sin(np.arctan2(cv.Y + 60, cv.X) * 420)
    rib_tex = rib_band * ribs
    rib_col = F.srgb(rib or colour)
    alb = alb * (1 - rib_band[..., None] * 0.6) + rib_col * (0.9 + 0.06 * ribs)[..., None] * rib_band[..., None] * 0.6

    if not back:
        # inside of the back panel shows through the front scoop
        scoop = cv.fill(np.vstack([F.bezier((-96, 0), (0, 22), (96, 0), 30), F.bezier((96, 0), (0, 128), (-96, 0), 30)]))
        scoop = np.clip(scoop - cv.line(neck, 18, 1.0), 0, 1)
        alb = alb * (1 - 0.32 * scoop[..., None])
        if label is not None:
            lab = F.place(cv, label, -22, 20, 44)
            alb = F.over(alb, lab)

    rough = np.full((cv.H, cv.W), 0.93, np.float32)
    bump = 0.03 * k + 0.25 * rib_tex
    # hems: bottom and sleeve cuffs, double needle
    hem = F.bezier((283, 742), (0, 752), (-283, 742), 30)
    cuff_r = np.array([(418, 176), (310, 330)])
    cuff_l = cuff_r * [-1, 1]
    st = np.zeros((cv.H, cv.W), np.float32)
    for path in (hem, cuff_r, cuff_l):
        F.stitches(cv, path, 16, 3.0, st)
        F.stitches(cv, path, 22, 3.0, st)
        line = cv.line(F.offset_polyline(cv, path, 19), 12, 1.0)
        bump += 0.35 * cv.blur(line, 2.0)
    for side in (-1, 1):  # shoulder seams
        F.stitches(cv, [(side * 96, 0), (side * 242, 46)], 0, 2.6, st)
        bump += 0.4 * cv.blur(cv.line([(side * 96, 0), (side * 242, 46)], 1.2), 1.0)
    alb *= (1 - 0.18 * st[..., None])
    bump -= 0.5 * st

    pmask = np.zeros((cv.H, cv.W), np.float32)
    if print_art is not None:
        x, y, w = print_box
        lay = F.place(cv, F.load_art(print_art), x, y, w)
        ink = lay[..., :3] * (1 + 0.025 * F.noise((cv.H, cv.W), 1.2, seed + 5))[..., None]
        a = lay[..., 3:4]
        alb = alb * (1 - a) + ink * a
        pmask = lay[..., 3]
        rough = rough * (1 - pmask) + 0.62 * pmask
        bump = bump * (1 - 0.6 * pmask) + 0.12 * cv.blur(pmask, 0.25)

    height = F.pillow(m) + F.tee_folds(cv, seed, flat) * np.clip(F.inside_distance(m) / 25, 0, 1)
    F.save_rgba(out_prefix + "-albedo.png", alb, m)
    cv2.imwrite(out_prefix + "-rough.png", (np.clip(rough, 0, 1) * 255).astype(np.uint8))
    F.save_gray16(out_prefix + "-bump.png", bump, -1.5, 1.5)
    return cv, height
