"""Photographic merch mockups, rendered in Blender (Cycles) from the real print files.

    pip install bpy pillow opencv-python-headless scipy     # bpy needs the Python version it was built for
    node brand/launch/tools/render.mjs merch                 # print files first: out/merch/*.png
    python brand/launch/tools/merch3d/render.py              # every scene
    python brand/launch/tools/merch3d/render.py tees caps    # some scenes
    QUICK=1 python ...                                       # small, fast previews

Writes out/merch/photo-<scene>.png. Texture maps are cached in out/merch/.build (not committed).
Each scene is built from simple geometry, fold and weave maps drawn in fabric.py and
the print artwork itself, so the photos always match the files sent to the printer.
"""
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np  # noqa: E402
import cv2  # noqa: E402
import fabric as F  # noqa: E402
import surfaces as S  # noqa: E402
import tee as T  # noqa: E402
import objects as O  # noqa: E402
import scene as B  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
ART = os.path.join(ROOT, "out", "merch")
STK = os.path.join(ROOT, "out", "sticker-pack")
BUILD = os.path.join(ART, ".build")
os.makedirs(BUILD, exist_ok=True)
O.B_OUT = BUILD
QUICK = os.environ.get("QUICK") == "1"
RES = (900, 563, 40) if QUICK else (1800, 1125, 200)
AMBER, INK, CREAM = "#F39200", "#1A1714", "#EFE8DC"


def cached(name, make):
    """Run make() once; keep its (canvas, height) result between runs."""
    import pickle
    p = os.path.join(BUILD, name + ".pkl")
    if os.path.exists(p):
        return pickle.load(open(p, "rb"))
    r = make()
    pickle.dump(r, open(p, "wb"))
    return r


def backdrop(kind, w_m, h_m, px_per_mm=0.9, seed=3):
    p = os.path.join(BUILD, f"{kind}-{seed}")
    if not os.path.exists(p + "-albedo.png"):
        w, h = int(w_m * 1000 * px_per_mm), int(h_m * 1000 * px_per_mm)
        if kind == "concrete":
            rgb, rough, bump = S.concrete(w, h, seed)
        elif kind == "asphalt":
            rgb, rough, bump = S.asphalt(w, h, seed)
        else:
            rgb, rough, bump = S.wood(w, h, px_per_mm, seed)
        F.save_rgba(p + "-albedo.png", rgb)
        cv2.imwrite(p + "-rough.png", (np.clip(rough, 0, 1) * 255).astype(np.uint8))
        F.save_gray16(p + "-bump.png", bump, -1, 2)
    m = B.material(kind, albedo=p + "-albedo.png", rough=p + "-rough.png", bump=p + "-bump.png",
                   bump_strength=0.35, bump_distance=0.001, specular=0.4)
    B.floor(m, (w_m, h_m))


def tee_obj(name, colour, art, box, back=True, seed=1, loc=(0, 0, 0), rot=0.0, flat=2.4):
    prefix = os.path.join(BUILD, name)
    cv, h = cached(name, lambda: T.build(prefix, colour, art, box, back=back, seed=seed, flat=flat))
    m = B.material(name, albedo=prefix + "-albedo.png", rough=prefix + "-rough.png", bump=prefix + "-bump.png",
                   bump_strength=0.2, bump_distance=0.0004, sheen=0.25 if colour != INK else 0.45, alpha_from_albedo=True)
    # y: the texture's origin is the neck; centre the shirt on loc
    return B.heightfield(name, cv.w_mm, cv.h_mm, h, m, 2.0, loc=(loc[0], loc[1], loc[2] + 0.0005), rot_deg=rot)


def caps_tex():
    for key, col, thr, seed in (("capA", AMBER, INK, 2), ("capB", "#1E1A17", AMBER, 3)):
        if not os.path.exists(os.path.join(BUILD, key + "-crown-albedo.png")):
            O.cap_textures(os.path.join(BUILD, key), col, thr, f"{ART}/cap-front-embroidery.png", f"{ART}/cap-side-embroidery.png", seed)


def lights(key=(-2.2, 0.8, 0.95), key_e=120, fill=(1.4, -0.6, 0.9), fill_e=14, key_size=0.6, target=(0, 0, 0)):
    B.area_light("key", key, target, size=key_size, energy=key_e)
    B.area_light("fill", fill, target, size=1.6, energy=fill_e, color=(0.95, 0.97, 1.0))


# ---------- scenes ----------
def scene_tees():
    B.reset(*RES)
    backdrop("concrete", 4.0, 2.8)
    tee_obj("tee-amber-back", AMBER, f"{ART}/tee-back-ink-on-amber.png", (-150, 95, 300), seed=4, loc=(-0.74, 0.05, 0), rot=-7)
    tee_obj("tee-ink-back", INK, f"{ART}/tee-back-amber-on-ink.png", (-150, 95, 300), seed=7, loc=(0.02, -0.04, 0.0), rot=3)
    tee_obj("tee-cream-born", CREAM, f"{ART}/tee-born-on-the-danfo.png", (-140, 105, 280), back=False, seed=11, loc=(0.78, 0.06, 0), rot=-4)
    lights(key=(-2.6, 1.0, 1.25), key_e=210, fill=(1.8, -0.8, 1.2), fill_e=26)
    B.camera((0, 0, 3.3), (0, 0, 0), lens=50)
    return "tees"


def scene_tee_front():
    B.reset(*RES)
    backdrop("concrete", 2.4, 1.8, seed=5)
    tee_obj("tee-amber-front", AMBER, f"{ART}/tee-chest-symbol.png", (62, 118, 90), back=False, seed=6, loc=(-0.06, 0.05, 0), rot=8, flat=1.3)
    caps_tex()
    O.cap("capB", os.path.join(BUILD, "capB"), loc=(0.44, -0.24, 0), rot_deg=-35)
    lights(key=(-1.9, 0.9, 1.0), key_e=105, fill=(1.4, -0.9, 0.8), fill_e=12)
    B.camera((0.06, -1.25, 2.05), (0.05, -0.04, 0.0), lens=50, fstop=8.0, focus=2.4)
    return "tee-front"


def scene_street():
    B.reset(*RES)
    backdrop("asphalt", 3.0, 2.2, px_per_mm=1.1, seed=13)
    prefix = os.path.join(BUILD, "bib")
    cv, h = cached("bib", lambda: O.bib_textures(prefix, f"{ART}/bib-back.png"))
    O.flat_object("bib", prefix, cv, h, loc=(-0.28, 0.02, 0), rot=-5, metal=True, sheen=0.2)
    caps_tex()
    O.cap("capA", os.path.join(BUILD, "capA"), loc=(0.26, 0.17, 0), rot_deg=-28)
    O.cap("capB", os.path.join(BUILD, "capB"), loc=(0.42, -0.14, 0), rot_deg=16)
    lan = B.material("lanyard", albedo=f"{ART}/lanyard-repeat.png", roughness=0.55, sheen=0.5)
    for n in lan.node_tree.nodes:
        if n.bl_idname == "ShaderNodeTexImage":
            n.extension = "REPEAT"
    t = np.linspace(0, 1, 260)
    path = np.stack([150 + 120 * np.cos(t * 2 * np.pi * 1.0 + 0.4) + 120 * t, -330 + 70 * np.sin(t * 2 * np.pi) + 60 * t], 1)
    O.strip("lanyard", path, 20, 1.2, lan, z_mm=0.4, u_scale_mm=300, loc=(0.0, 0.0, 0))
    O.ring("clip", (0.395 - 0.0, 0.28 - 0.0, 0.0015), R=0.012, r=0.0016)
    lights(key=(-1.9, 1.2, 1.05), key_e=115, fill=(1.5, -1.0, 0.9), fill_e=14)
    B.camera((0.02, -1.1, 1.55), (0.02, 0.0, 0.0), lens=48, fstop=5.6, focus=1.9)
    return "street-team"


def scene_accessories():
    B.reset(*RES)
    backdrop("wood", 2.6, 1.9, px_per_mm=1.2, seed=5)
    prefix = os.path.join(BUILD, "tote")
    cv, h = cached("tote", lambda: O.tote_textures(prefix, f"{ART}/tote.png"))
    O.flat_object("tote", prefix, cv, h, loc=(-0.36, 0.1, 0), rot=6, sheen=0.15, bump_strength=0.35)
    for key, art, loc, rot, seed in (("fan-front", "fan-front.png", (0.1, 0.12, 0), -14, 9), ("fan-back", "fan-back.png", (0.38, 0.06, 0.0), 22, 10)):
        p = os.path.join(BUILD, key)
        cv, h = cached(key, lambda: O.disc_textures(p, f"{ART}/{art}", 220, seed))
        O.flat_object(key, p, cv, h, loc=loc, rot=rot, sheen=0.0, specular=0.35)
    O.pouch("pouch", f"{ART}/pouch-front.png", loc=(0.06, -0.27, 0), rot=-4)
    O.wristband("wristband", f"{ART}/wristband.png", AMBER, loc=(0.36, -0.24, 0), rot=30)
    p = os.path.join(BUILD, "keyring")
    cv, h = cached("keyring", lambda: O.slab_textures(p, f"{STK}/05-danfo.png", 86))
    O.flat_object("keyring", p, cv, h, loc=(0.52, -0.08, 0), rot=-12, sheen=0.0, coat=1.0, step=0.5, specular=0.6)
    O.ring("keyring-ring", (0.49, 0.0, 0.0014), R=0.0135, r=0.0013)
    O.pin("pin", f"{STK}/01-mark.png", loc=(0.6, -0.27, 0.0), size_mm=30, rot=10)
    lights(key=(-1.7, 1.1, 1.0), key_e=100, fill=(1.4, -1.0, 0.8), fill_e=12)
    B.camera((0.06, -1.0, 1.3), (0.06, -0.04, 0.0), lens=46, fstop=5.6, focus=1.6)
    return "accessories"


SCENES = {"tees": scene_tees, "tee-front": scene_tee_front, "street": scene_street, "accessories": scene_accessories}

if __name__ == "__main__":
    want = sys.argv[1:] or list(SCENES)
    for k in want:
        t0 = time.time()
        name = SCENES[k]()
        out = os.path.join(ART, f"photo-{name}{'-quick' if QUICK else ''}.png")
        B.render(out)
        print(f"{name}: {out} in {time.time() - t0:.0f}s", flush=True)
