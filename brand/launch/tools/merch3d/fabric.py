"""Texture maps for the photographic merch mockups: garment shapes, fabric folds,
stitching and prints, drawn in millimetres and returned as numpy arrays.

Everything is seeded, so a re-render gives the same folds.
"""
import numpy as np
import cv2
from PIL import Image

PX = 3.0  # texture pixels per millimetre


# ---------- shapes ----------
def bezier(p0, p1, p2, n=24):
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * np.array(p0) + 2 * (1 - t) * t * np.array(p1) + t ** 2 * np.array(p2)


def chaikin(pts, it=3, closed=True):
    pts = np.asarray(pts, float)
    for _ in range(it):
        a = pts
        b = np.roll(pts, -1, axis=0) if closed else pts[1:]
        a = a if closed else pts[:-1]
        q = 0.75 * a + 0.25 * b
        r = 0.25 * a + 0.75 * b
        pts = np.empty((len(q) * 2, 2))
        pts[0::2], pts[1::2] = q, r
    return pts


def tee_outline(back=True):
    """A size-L tee lying flat, in mm. Origin at the neck's centre top, y down."""
    neck = bezier((-96, 0), (0, 22 if back else 150), (96, 0)) if back else bezier((-96, 0), (0, 128), (96, 0))
    right = [(96, 0), (168, 22), (242, 46), (330, 108), (418, 176), (310, 330), (292, 292), (280, 252),
             (281, 500), (283, 742)]
    hem = bezier((283, 742), (0, 752), (-283, 742), 30)
    left = [(-x, y) for x, y in reversed(right)]
    pts = np.vstack([neck, right[1:], hem[1:], left[1:-1]])
    return chaikin(pts, 2)


def rect_outline(w, h, r=6):
    pts = [(-w / 2 + r, 0), (w / 2 - r, 0), (w / 2, r), (w / 2, h - r), (w / 2 - r, h), (-w / 2 + r, h), (-w / 2, h - r), (-w / 2, r)]
    return chaikin(pts, 2)


def bib_outline():
    """Training bib (street-team vest), back view, mm. Origin at the neck centre, y down."""
    right = [(86, 0), (128, 4), (166, 10)] + [tuple(p) for p in bezier((166, 10), (176, 196), (262, 232), 16)[1:]] + [(266, 470), (268, 700)]
    hem = bezier((268, 700), (0, 708), (-268, 700), 24)
    left = [(-x, y) for x, y in reversed(right)]
    neck = bezier((-86, 0), (0, 74), (86, 0), 20)
    return chaikin(np.vstack([neck, right[1:], hem[1:], left[1:-1]]), 2)


def scatter_folds(cv, seed, box, n=9, amp=(1.5, 5.0), sig=(8, 22)):
    """Random soft folds inside box = (x0, y0, x1, y1) in mm."""
    rng = np.random.default_rng(seed)
    x0, y0, x1, y1 = box
    R = []
    for _ in range(n):
        p0 = (rng.uniform(x0, x1), rng.uniform(y0, y1))
        ang = rng.uniform(0, np.pi)
        L = rng.uniform(120, 360)
        p2 = (p0[0] + np.cos(ang) * L, p0[1] + np.sin(ang) * L)
        p1 = ((p0[0] + p2[0]) / 2 + rng.uniform(-40, 40), (p0[1] + p2[1]) / 2 + rng.uniform(-40, 40))
        R.append((p0, p1, p2, rng.uniform(*sig), rng.uniform(-amp[0], amp[1])))
    return ridge_field(cv, R) + 1.8 * noise((cv.H, cv.W), 90 * PX, seed + 1)


class Canvas:
    """A texture area in mm: origin offset so that the shape fits with a margin."""

    def __init__(self, outline, margin=40):
        o = np.asarray(outline)
        self.x0, self.y0 = o[:, 0].min() - margin, o[:, 1].min() - margin
        self.w_mm = o[:, 0].max() + margin - self.x0
        self.h_mm = o[:, 1].max() + margin - self.y0
        self.W, self.H = int(round(self.w_mm * PX)), int(round(self.h_mm * PX))
        self.outline = o
        yy, xx = np.mgrid[0:self.H, 0:self.W].astype(np.float32)
        self.X = xx / PX + self.x0  # mm
        self.Y = yy / PX + self.y0

    def px(self, pts):
        return ((np.asarray(pts) - [self.x0, self.y0]) * PX)

    def fill(self, pts, value=1.0, img=None):
        img = np.zeros((self.H, self.W), np.float32) if img is None else img
        p = np.round(self.px(pts) * 16).astype(np.int32)
        cv2.fillPoly(img, [p], value, lineType=cv2.LINE_AA, shift=4)
        return img

    def mask(self):
        return self.fill(self.outline)

    def line(self, pts, width_mm, value=1.0, img=None, closed=False):
        img = np.zeros((self.H, self.W), np.float32) if img is None else img
        p = np.round(self.px(pts) * 16).astype(np.int32)
        cv2.polylines(img, [p], closed, value, max(1, int(round(width_mm * PX))), lineType=cv2.LINE_AA, shift=4)
        return img

    def blur(self, img, sigma_mm):
        return cv2.GaussianBlur(img, (0, 0), max(0.3, sigma_mm * PX))


def noise(shape, sigma_px, seed):
    rng = np.random.default_rng(seed)
    n = rng.standard_normal(shape).astype(np.float32)
    n = cv2.GaussianBlur(n, (0, 0), sigma_px)
    return n / (n.std() + 1e-6)


def fbm(shape, base_sigma_px, seed, octaves=5, gain=0.55):
    out = np.zeros(shape, np.float32)
    amp, s = 1.0, base_sigma_px
    for i in range(octaves):
        out += amp * noise(shape, max(0.6, s), seed + i * 17)
        amp *= gain
        s /= 2.1
    return out / (out.std() + 1e-6)


def inside_distance(mask):
    m = (mask > 0.5).astype(np.uint8)
    return cv2.distanceTransform(m, cv2.DIST_L2, 5) / PX  # mm to the edge


# ---------- folds ----------
def ridge_field(cv, ridges):
    """ridges: list of (p0, p1, p2, sigma_mm, amp_mm). Soft ridges (+) and creases (-)."""
    h = np.zeros((cv.H, cv.W), np.float32)
    for p0, p1, p2, sig, amp in ridges:
        line = cv.line(bezier(p0, p1, p2, 40), 1.0)
        # taper toward both ends so folds fade out like real fabric
        t = cv.blur(line, sig)
        ends = np.zeros_like(line)
        for p in (p0, p2):
            q = cv.px([p])[0]
            cv2.circle(ends, (int(q[0]), int(q[1])), int(sig * PX * 2.2), 1.0, -1)
        t *= 1 - 0.7 * cv.blur(ends, sig)
        h += amp * t / (t.max() + 1e-6)
    return h


def tee_folds(cv, seed=1, flat=1.0):
    rng = np.random.default_rng(seed)
    R = []
    j = lambda s: rng.uniform(-s, s)
    for side in (-1, 1):
        ax, ay = 282 * side, 255
        for k in range(rng.integers(3, 6)):  # armpit fans
            ang = np.radians(rng.uniform(100, 160)) if side > 0 else np.radians(rng.uniform(20, 80))
            L = rng.uniform(150, 320)
            p2 = (ax + np.cos(ang) * L, ay + np.sin(ang) * L * 0.85)
            p1 = ((ax + p2[0]) / 2 + j(35), (ay + p2[1]) / 2 + j(35))
            R.append(((ax + j(10), ay + j(16)), p1, p2, rng.uniform(7, 14), rng.uniform(-1.5, 5.5)))
        for k in range(rng.integers(2, 4)):  # along the sleeve
            R.append(((side * (240 + j(16)), 60 + j(14)), (side * (320 + j(24)), 160 + j(24)), (side * (372 + j(14)), 240 + j(18)),
                      rng.uniform(6, 10), rng.uniform(-1.5, 4.0)))
    for k in range(2):  # long drapes, shoulder to the opposite hem
        sx = rng.choice([-1, 1])
        R.append(((sx * rng.uniform(120, 220), rng.uniform(60, 140)), (j(80), rng.uniform(330, 450)), (-sx * rng.uniform(100, 240), rng.uniform(640, 730)),
                  rng.uniform(26, 42), rng.uniform(3.5, 6.0)))
    for k in range(rng.integers(4, 7)):  # waves across the lower body
        y = rng.uniform(430, 715)
        x0 = rng.uniform(-275, -60)
        x1 = x0 + rng.uniform(200, 470)
        R.append(((x0, y + j(30)), ((x0 + x1) / 2, y + j(55)), (min(x1, 278), y + j(30)), rng.uniform(9, 18), rng.uniform(-2.0, 4.5)))
    for k in range(4):  # crinkles under the collar
        x = j(80)
        R.append(((x - 35, 34 + j(8)), (x + j(10), 62 + j(16)), (x + 35, 46 + j(8)), rng.uniform(3, 5.5), rng.uniform(1.0, 2.2)))
    h = ridge_field(cv, R) * flat
    h += 2.4 * noise((cv.H, cv.W), 100 * PX, seed + 9) + 0.7 * noise((cv.H, cv.W), 38 * PX, seed + 10) + 0.18 * noise((cv.H, cv.W), 5 * PX, seed + 11)
    # crisp packing creases: folded in thirds, then in half; a ridge with a soft valley beside it
    def crease(pts, a):
        nonlocal h
        ln = cv.line(pts, 0.8)
        h += a * cv.blur(ln, 1.1) - 0.45 * a * cv.blur(ln, 5.0) / max(1e-6, cv.blur(ln, 5.0).max()) * cv.blur(ln, 1.1).max()
    for x in (-140 + j(8), 140 + j(8)):
        crease([(x, 20), (x + j(6), 380), (x + j(6), 745)], rng.uniform(0.5, 0.9))
    crease([(-282, 395 + j(6)), (0, 392 + j(6)), (282, 397 + j(6))], rng.uniform(0.5, 0.8))
    return h


def wobble(pts, seed, amp=3.5, sigma=10):
    """Fabric never lies dead straight: push the outline in and out a little."""
    pts = np.asarray(pts, float)
    rng = np.random.default_rng(seed)
    n = len(pts)
    off = cv2.GaussianBlur(rng.standard_normal((1, n)).astype(np.float32), (0, 0), sigma).ravel()
    off = off / (np.abs(off).max() + 1e-6) * amp
    t = np.roll(pts, -1, 0) - np.roll(pts, 1, 0)
    nrm = np.stack([t[:, 1], -t[:, 0]], 1)
    nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-9
    return pts + nrm * off[:, None]


def pillow(mask, edge_mm=2.6, body_mm=9.0, falloff=9):
    d = inside_distance(mask)
    return np.where(mask > 0.02, edge_mm + (body_mm - edge_mm) * (1 - np.exp(-d / falloff)), 0).astype(np.float32)


# ---------- surface detail ----------
def offset_polyline(cv, pts, inset_mm):
    """Points moved inward (toward the mask) by inset_mm, for hems and stitching."""
    m = cv.mask()
    d = inside_distance(m)
    gy, gx = np.gradient(cv2.GaussianBlur(d, (0, 0), 3))
    out = []
    for x, y in pts:
        px, py = cv.px([(x, y)])[0]
        ix, iy = int(np.clip(px, 0, cv.W - 1)), int(np.clip(py, 0, cv.H - 1))
        g = np.array([gx[iy, ix], gy[iy, ix]])
        n = g / (np.linalg.norm(g) + 1e-6)
        out.append((x + n[0] * inset_mm, y + n[1] * inset_mm))
    return np.array(out)


def stitches(cv, pts, inset_mm, pitch_mm=3.0, img=None):
    """A dashed stitch line inset from an edge path."""
    img = np.zeros((cv.H, cv.W), np.float32) if img is None else img
    p = offset_polyline(cv, pts, inset_mm)
    seg = np.cumsum(np.r_[0, np.linalg.norm(np.diff(p, axis=0), axis=1)])
    n = int(seg[-1] / pitch_mm)
    for i in range(n):
        a, b = i * pitch_mm, i * pitch_mm + pitch_mm * 0.62
        pa = np.array([np.interp(a, seg, p[:, 0]), np.interp(a, seg, p[:, 1])])
        pb = np.array([np.interp(b, seg, p[:, 0]), np.interp(b, seg, p[:, 1])])
        cv.line([pa, pb], 0.55, 1.0, img)
    return img


def knit(cv, seed, scale=1.0):
    """Fine jersey texture: vertical wales plus fibre noise. Values around 0."""
    wales = np.sin(cv.X * (2 * np.pi / (0.9 * scale))) * 0.35
    fib = noise((cv.H, cv.W), 0.7, seed) * 0.6 + noise((cv.H, cv.W), 2.5, seed + 1) * 0.4
    return (wales + fib).astype(np.float32)


def canvas_weave(cv, seed, pitch=1.1):
    a = np.sin(cv.X * 2 * np.pi / pitch) * np.sin(cv.Y * 2 * np.pi / pitch)
    slub = noise((cv.H, cv.W), 1.2, seed) * 0.5 + noise((cv.H, cv.W), 9, seed + 3) * 0.35
    return (0.6 * a + slub).astype(np.float32)


# ---------- prints ----------
def load_art(path):
    im = Image.open(path).convert("RGBA")
    return np.asarray(im).astype(np.float32) / 255.0


def place(cv, art, x_mm, y_mm, w_mm, h_mm=None, rot=0.0):
    """Art (RGBA float) resized to w_mm and placed with its top-left at (x_mm, y_mm). Returns an RGBA layer."""
    h_mm = h_mm or w_mm * art.shape[0] / art.shape[1]
    w, h = max(1, int(round(w_mm * PX))), max(1, int(round(h_mm * PX)))
    a = cv2.resize(art, (w, h), interpolation=cv2.INTER_AREA)
    a[..., :3] *= a[..., 3:4]  # premultiply before warping
    M = np.float32([[1, 0, (x_mm - cv.x0) * PX], [0, 1, (y_mm - cv.y0) * PX]])
    if rot:
        c = ((x_mm - cv.x0 + w_mm / 2) * PX, (y_mm - cv.y0 + h_mm / 2) * PX)
        R = cv2.getRotationMatrix2D(c, rot, 1.0)
        M = (np.vstack([R, [0, 0, 1]]) @ np.vstack([M, [0, 0, 1]]))[:2].astype(np.float32)
    layer = cv2.warpAffine(a, M, (cv.W, cv.H), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    rgb = layer[..., :3] / np.maximum(layer[..., 3:4], 1e-4)
    return np.dstack([rgb, layer[..., 3]])


def over(base_rgb, layer):
    a = layer[..., 3:4]
    return base_rgb * (1 - a) + layer[..., :3] * a


def srgb(hexstr):
    h = hexstr.lstrip("#")
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


def save_rgba(path, rgb, alpha=None):
    rgb = np.clip(rgb, 0, 1)
    arr = np.dstack([rgb, np.clip(alpha, 0, 1)]) if alpha is not None else rgb
    mode = "RGBA" if alpha is not None else "RGB"
    Image.fromarray((arr * 255 + 0.5).astype(np.uint8), mode).save(path)


def save_gray16(path, g, lo=None, hi=None):
    lo = float(g.min()) if lo is None else lo
    hi = float(g.max()) if hi is None else hi
    v = np.clip((g - lo) / (hi - lo + 1e-9), 0, 1)
    cv2.imwrite(path, (v * 65535).astype(np.uint16))
    return lo, hi
