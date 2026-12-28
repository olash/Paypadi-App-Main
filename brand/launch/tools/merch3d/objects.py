"""Merch objects for the photo scenes: caps, flat goods (tote, bib, fan, keyring),
strips (lanyard, strap), a silicone wristband, an enamel pin and a waist pouch."""
import math
import numpy as np
import cv2
import bpy
import fabric as F
import scene as B

TAU = 2 * math.pi


def mesh_object(name, verts, faces, uvs=None, mat=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    if uvs is not None:
        layer = me.uv_layers.new(name="UVMap")
        loop_vi = np.zeros(len(me.loops), np.int32)
        me.loops.foreach_get("vertex_index", loop_vi)
        layer.data.foreach_set("uv", np.asarray(uvs, np.float32)[loop_vi].ravel())
    me.update()
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if mat:
        me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    return ob


def grid_faces(nu, nv, wrap_u=False):
    faces = []
    cols = nu if wrap_u else nu - 1
    for j in range(nv - 1):
        for i in range(cols):
            a = j * nu + i
            b = j * nu + (i + 1) % nu
            faces.append((a, b, b + nu, a + nu))
    return faces


def solidify(ob, thickness, offset=-1.0):
    mod = ob.modifiers.new("solid", "SOLIDIFY")
    mod.thickness = thickness
    mod.offset = offset
    mod.use_even_offset = True
    return mod


# ---------- cap ----------
RX, RY, RZ = 0.097, 0.105, 0.100


def cap_textures(prefix, colour, thread, front_art, side_art, seed=2):
    """Crown map in (u = around, v = up) space. Front panel centred at u = 0.5."""
    W, H = 2048, 1024
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    u, v = xx / W, 1 - yy / H
    base = F.srgb(colour)
    twill = np.sin((xx * 0.9 + yy * 0.9)) * 0.5
    alb = base[None, None, :] * (1 + 0.02 * F.noise((H, W), 1.0, seed) + 0.015 * twill)[..., None]
    bump = 0.12 * twill + 0.06 * F.noise((H, W), 0.8, seed + 1)
    seam = np.zeros((H, W), np.float32)
    st = np.zeros((H, W), np.float32)
    for su in (0.5 - 1 / 6, 0.5 + 1 / 6, 0.5 - 1 / 3, 0.5 + 1 / 3, 0.0, 1.0):
        dx = np.abs(u - su) * W
        seam = np.maximum(seam, np.exp(-(dx / 2.2) ** 2))
        for off in (-7, 7):
            line = np.exp(-((dx - abs(off)) / 1.0) ** 2) * (np.sin(yy * 0.55) > 0.1)
            st = np.maximum(st, line * (v < 0.97))
    # eyelets on the four rear panels
    eye = np.zeros((H, W), np.float32)
    for eu in (0.5 - 0.25, 0.5 + 0.25, 0.5 - 5 / 12, 0.5 + 5 / 12):
        cv2.ellipse(eye, (int(eu * W), int((1 - 0.74) * H)), (15, 13), 0, 0, 360, 1.0, 5, cv2.LINE_AA)
        cv2.ellipse(eye, (int(eu * W), int((1 - 0.74) * H)), (6, 5), 0, 0, 360, 2.0, -1, cv2.LINE_AA)
    hole = (eye > 1.5).astype(np.float32)
    ring = np.clip(eye, 0, 1) * (1 - hole)
    thr = F.srgb(thread)
    alb = alb * (1 - 0.25 * seam[..., None]) * (1 - 0.15 * st[..., None])
    alb = alb * (1 - ring[..., None]) + thr * ring[..., None] * 0.9
    alb = alb * (1 - hole[..., None]) + np.array([0.03, 0.03, 0.03]) * hole[..., None]
    bump += -0.6 * seam - 0.25 * st + 0.4 * ring - 0.6 * hole
    rough = np.full((H, W), 0.88, np.float32)

    def embroider(art_path, cu, cv_, w_mm, h_mm, sat_angle):
        art = F.load_art(art_path)
        a = art[..., 3]
        ys, xs = np.nonzero(a > 0.02)
        a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        theta = (1 - cv_) * math.pi / 2
        pu = W / (TAU * math.hypot(RX, RY) / math.sqrt(2) * math.sin(theta) * 1000)
        pv = H / (math.pi / 2 * RZ * 1000)
        ww, hh = int(w_mm * pu), int(h_mm * pv)
        m = cv2.resize(a, (ww, hh), interpolation=cv2.INTER_AREA)
        full = np.zeros((H, W), np.float32)
        x0, y0 = int(cu * W - ww / 2), int((1 - cv_) * H - hh / 2)
        full[y0:y0 + hh, x0:x0 + ww] = m
        satin = 0.5 + 0.5 * np.sin((xx * math.cos(sat_angle) + yy * math.sin(sat_angle)) * 1.9)
        edge = cv2.GaussianBlur(full, (0, 0), 1.6)
        return full, satin, edge

    em, satin, edge = embroider(front_art, 0.5, 0.5, 50, 50, 0.9)
    es, satin2, edge2 = embroider(side_art, 0.5 + 0.26, 0.3, 44, 13, 1.57)
    for m, s, e in ((em, satin, edge), (es, satin2, edge2)):
        col = thr[None, None, :] * (0.8 + 0.3 * s)[..., None]
        ao = np.clip(cv2.GaussianBlur(m, (0, 0), 4) - m, 0, 1)
        alb = alb * (1 - 0.35 * ao[..., None])
        alb = alb * (1 - m[..., None]) + col * m[..., None]
        bump += 2.6 * e + 0.6 * s * m
        rough = rough * (1 - m) + 0.5 * m
    F.save_rgba(prefix + "-crown-albedo.png", alb)
    cv2.imwrite(prefix + "-crown-rough.png", (np.clip(rough, 0, 1) * 255).astype(np.uint8))
    F.save_gray16(prefix + "-crown-bump.png", bump, -1.5, 2.5)
    # brim: (u = across, v = out); rows of stitching parallel to the edge
    bw, bh = 1024, 384
    yy2, xx2 = np.mgrid[0:bh, 0:bw].astype(np.float32)
    vb = 1 - yy2 / bh
    rows = np.zeros((bh, bw), np.float32)
    for k in range(1, 8):
        rows = np.maximum(rows, np.exp(-((vb - (1 - k * 0.075)) * bh / 0.9) ** 2) * (np.sin(xx2 * 0.9) > -0.2))
    balb = base[None, None, :] * (1 + 0.02 * F.noise((bh, bw), 1.0, seed + 4))[..., None] * (1 - 0.18 * rows[..., None])
    F.save_rgba(prefix + "-brim-albedo.png", balb)
    F.save_gray16(prefix + "-brim-bump.png", -rows + 0.03 * F.noise((bh, bw), 0.8, seed + 5), -1.2, 0.3)


def cap(name, prefix, loc=(0, 0, 0), rot_deg=0.0):
    crown_m = B.material(name + "-crown", albedo=prefix + "-crown-albedo.png", rough=prefix + "-crown-rough.png",
                         bump=prefix + "-crown-bump.png", bump_strength=0.8, bump_distance=0.0009, sheen=0.35, specular=0.25)
    brim_m = B.material(name + "-brim", albedo=prefix + "-brim-albedo.png", bump=prefix + "-brim-bump.png",
                        roughness=0.9, bump_strength=0.45, bump_distance=0.0006, sheen=0.3, specular=0.25)
    nu, nv = 240, 80
    seams = np.radians([-180, -120, -60, 60, 120, 180])
    verts, uvs = [], []
    for j in range(nv):
        v = j / (nv - 1)
        theta = (1 - v) * math.pi / 2 * 0.995
        for i in range(nu):
            phi = i / nu * TAU - math.pi  # 0 at the front
            s_ = math.sin(theta)
            # panels puff out a little between the seams
            k = np.searchsorted(seams, phi)
            lo, hi = seams[max(k - 1, 0)], seams[min(k, len(seams) - 1)]
            loc_s = 0.5 if hi == lo else (phi - lo) / (hi - lo)
            puff = 1 + 0.018 * math.sin(math.pi * loc_s) * s_ ** 0.7
            front = 1 + 0.05 * max(0.0, math.cos(phi)) * s_
            x = RX * s_ * math.sin(phi) * puff
            y = -RY * s_ * math.cos(phi) * front * puff
            z = RZ * max(0.0, math.cos(theta)) ** 0.6 * (1 + 0.14 * math.cos(phi) * s_ ** 1.2) * (1 + (puff - 1) * s_)
            verts.append((x, y, z))
            uvs.append((i / nu, v))
    faces = grid_faces(nu, nv, wrap_u=True)
    top = len(verts)
    verts.append((0, 0, RZ * 1.012))
    uvs.append((0.5, 1.0))
    base_j = (nv - 1) * nu
    for i in range(nu):
        faces.append((base_j + i, base_j + (i + 1) % nu, top))
    # uv seam: duplicate wrap so the texture does not smear; acceptable at the back seam
    crown = mesh_object(name + "-crown", verts, faces, uvs, crown_m)
    solidify(crown, 0.0025)
    # button
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.009, location=(0, 0, RZ * 1.012 + 0.001), segments=24, ring_count=12)
    btn = bpy.context.active_object
    btn.scale = (1, 1, 0.45)
    btn.data.materials.append(crown_m)
    bpy.ops.object.shade_smooth()
    # brim
    a0 = math.radians(78)
    na, nt = 120, 20
    bv, buv = [], []
    for j in range(nt):
        t = j / (nt - 1)
        for i in range(na):
            a = -a0 + 2 * a0 * i / (na - 1)
            bx, by = RX * 0.985 * math.sin(a), -RY * 1.035 * math.cos(a)
            ox, oy = (RX + 0.008) * math.sin(a), -(RY + 0.074) * math.cos(a)
            px, py = bx + (ox - bx) * t, by + (oy - by) * t
            depth = math.hypot(ox - bx, oy - by) * t
            pz = -0.24 * depth - 3.2 * px * px * t
            bv.append((px, py, pz + 0.0015))
            buv.append((i / (na - 1), t))
    brim = mesh_object(name + "-brim", bv, grid_faces(na, nt), buv, brim_m)
    solidify(brim, 0.003)
    bev = brim.modifiers.new("round", "BEVEL")
    bev.width, bev.segments = 0.0012, 3
    parent = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(parent)
    for o in (crown, btn, brim):
        o.parent = parent
    # rest the cap: tilt back so the brim tip and the crown back both touch
    parent.rotation_euler = (math.radians(-4.2), 0, math.radians(rot_deg))
    parent.location = (loc[0], loc[1], loc[2] + 0.0085)
    return parent


# ---------- flat goods ----------
def flat_textures(prefix, cv, mask, albedo, rough, bump, alpha=None, metal=None):
    F.save_rgba(prefix + "-albedo.png", albedo, mask if alpha is None else alpha)
    cv2.imwrite(prefix + "-rough.png", (np.clip(rough, 0, 1) * 255).astype(np.uint8))
    F.save_gray16(prefix + "-bump.png", bump, -1.5, 1.5)
    if metal is not None:
        cv2.imwrite(prefix + "-metal.png", (np.clip(metal, 0, 1) * 255).astype(np.uint8))


def flat_object(name, prefix, cv, height, loc=(0, 0, 0), rot=0.0, step=2.0, sheen=0.25, bump_strength=0.25, coat=0.0,
                metal=False, specular=0.5):
    m = B.material(name, albedo=prefix + "-albedo.png", rough=prefix + "-rough.png", bump=prefix + "-bump.png",
                   bump_strength=bump_strength, bump_distance=0.0004, sheen=sheen, alpha_from_albedo=True, coat=coat,
                   specular=specular)
    if metal:
        nt = m.node_tree
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = B.image(prefix + "-metal.png", "Non-Color")
        nt.links.new(t.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Metallic"])
    return B.heightfield(name, cv.w_mm, cv.h_mm, height, m, step, loc=(loc[0], loc[1], loc[2] + 0.0004), rot_deg=rot)


def tote_textures(prefix, art_path, seed=6):
    w, h = 380, 420
    body = F.rect_outline(w, h, 4)
    # handles lie in loose arcs above the opening
    cv = F.Canvas(np.vstack([body, [(-150, -200), (150, -200)]]), margin=30)
    m = cv.fill(F.wobble(body, seed, 2.0, 8))
    handles = np.zeros_like(m)
    for sx, lift in ((-1, 185), (1, 170)):
        pts = F.bezier((sx * 135 - 20, 6), (sx * 60 + 15 * sx, -lift * 1.25), (sx * 20 - 30 * sx * 0, 4), 50)
        pts[:, 0] += sx * 12
        cv.line(pts, 25, 1.0, handles)
    handles = np.clip(handles, 0, 1)
    full = np.clip(m + handles, 0, 1)
    canvas_col = F.srgb("#E8DDC6")
    weave = F.canvas_weave(cv, seed)
    alb = canvas_col[None, None, :] * (1 + 0.03 * weave + 0.02 * F.fbm((cv.H, cv.W), 30, seed + 2, 3))[..., None]
    alb = alb * (1 - 0.08 * handles[..., None])  # handles are a heavier webbing, slightly darker
    lay = F.place(cv, F.load_art(art_path), -150, 50, 300)
    a = lay[..., 3:4] * m[..., None]
    alb = alb * (1 - a) + lay[..., :3] * (0.96 + 0.04 * weave[..., None]) * a
    st = np.zeros_like(m)
    F.stitches(cv, F.bezier((-190, 0), (0, 0), (190, 0), 20), 18, 3.2, st)
    for sx in (-1, 1):
        cv.line([(sx * 128, 2), (sx * 128, 40), (sx * 152, 40), (sx * 152, 2)], 0.6, 1.0, st, closed=True)
    alb *= (1 - 0.25 * st[..., None])
    rough = 0.94 - 0.2 * a[..., 0]
    bump = 0.35 * weave - 0.5 * st + 0.1 * cv.blur(a[..., 0], 0.3)
    height = F.pillow(m, 1.8, 5.0, 14) + 1.2 * F.noise((cv.H, cv.W), 70 * F.PX, seed + 3) * (m > 0.5)
    height += F.ridge_field(cv, [((-170, 120), (-40, 160), (60, 240), 22, 2.5), ((30, 330), (120, 300), (180, 360), 16, 2.0),
                                 ((-180, 30), (0, 45), (180, 28), 8, 2.2)]) * m
    height = np.maximum(height, F.pillow(handles, 2.2, 3.0, 4) + 2.5 * handles * (1 - m))
    flat_textures(prefix, cv, full, alb, rough, bump)
    return cv, height


def bib_textures(prefix, art_path, seed=8):
    outline = F.wobble(F.bib_outline(), seed, 2.5, 8)
    cv = F.Canvas(outline)
    m = cv.mask()
    amber = F.srgb("#F39200")
    # knitted mesh: a grid of small holes
    hx = np.sin(cv.X * TAU / 2.4)
    hy = np.sin((cv.Y + 0.6 * (np.floor(cv.X / 2.4) % 2)) * TAU / 2.4)
    holes = np.clip((hx * hy - 0.35) * 3, 0, 1) * (F.inside_distance(m) > 9)
    alb = amber[None, None, :] * (1 + 0.03 * F.noise((cv.H, cv.W), 1.0, seed))[..., None]
    lay = F.place(cv, F.load_art(art_path), -180, 80, 360)
    a = lay[..., 3:4]
    alb = alb * (1 - a) + lay[..., :3] * a
    refl = np.zeros_like(m)
    for y in (590, 640):
        refl = np.maximum(refl, cv.fill(F.rect_outline(540, 34, 1) + [0, y]))
    refl *= m
    silver = np.array([0.74, 0.74, 0.72], np.float32) * (1 + 0.05 * np.sin((cv.X + cv.Y) * 2.6))[..., None]
    alb = alb * (1 - refl[..., None]) + silver * refl[..., None]
    binding = np.clip(cv.line(outline, 14, 1.0, closed=True) * m, 0, 1)  # bound edges
    alb = alb * (1 - binding[..., None] * 0.5) + amber * 0.82 * binding[..., None] * 0.5
    alpha = m * (1 - holes * (1 - a[..., 0]) * (1 - refl) * (1 - binding))
    rough = 0.85 - 0.3 * refl - 0.15 * a[..., 0]
    bump = -0.5 * holes + 0.3 * binding + 0.2 * refl
    metal = refl * 0.55
    height = F.pillow(m, 1.6, 4.5, 10) + F.scatter_folds(cv, seed, (-250, 40, 250, 680), 11) * np.clip(F.inside_distance(m) / 20, 0, 1)
    flat_textures(prefix, cv, m, alb, rough, bump, alpha=alpha, metal=metal)
    return cv, np.maximum(height, 0)


def disc_textures(prefix, art_path, d_mm, seed=9, handle=True):
    """Hand fan: two printed card discs glued on a flat wooden paddle."""
    r = d_mm / 2
    circ = np.array([(r * math.cos(t), r * math.sin(t) + r) for t in np.linspace(0, TAU, 160, endpoint=False)])
    hnd = F.rect_outline(24, 210, 5) + [0, d_mm - 30]
    cv = F.Canvas(np.vstack([circ, hnd]), margin=20)
    disc = cv.fill(circ)
    stick = cv.fill(hnd) * (1 - disc)
    lay = F.place(cv, F.load_art(art_path), -r, 0, d_mm, d_mm)
    card = lay[..., :3] * (1 + 0.012 * F.noise((cv.H, cv.W), 1.2, seed))[..., None]
    woodc = F.srgb("#C08A55")
    grain = np.sin(cv.X * 0.9 + 2.5 * F.noise((cv.H, cv.W), 40, seed + 1))
    wd = woodc[None, None, :] * (1 + 0.06 * grain + 0.01 * F.noise((cv.H, cv.W), 1, seed + 2))[..., None]
    alb = card * disc[..., None] + wd * stick[..., None]
    full = np.clip(disc + stick, 0, 1)
    rough = 0.55 * disc + 0.7 * stick
    bump = 0.05 * F.noise((cv.H, cv.W), 1.0, seed + 3) * disc + 0.05 * grain * stick
    # card warps a little, but never dips below the table
    height = disc * np.clip(1.5 + 0.6 * F.noise((cv.H, cv.W), 60 * F.PX, seed + 4), 0.9, 2.6) + stick * 3.2
    height = cv2.GaussianBlur(height, (0, 0), 0.8)
    flat_textures(prefix, cv, full, alb, rough, bump)
    return cv, height


def slab_textures(prefix, art_path, w_mm, thick_mm=3.0, seed=10):
    """Acrylic keyring cut to the sticker's shape (the art's alpha)."""
    art = F.load_art(art_path)
    h_mm = w_mm * art.shape[0] / art.shape[1]
    cv = F.Canvas(F.rect_outline(w_mm, h_mm, 1) + [0, 0], margin=8)
    lay = F.place(cv, art, -w_mm / 2, 0, w_mm, h_mm)
    m = (lay[..., 3] > 0.5).astype(np.float32)
    m = cv2.GaussianBlur(m, (0, 0), 0.6)
    alb = lay[..., :3]
    rough = np.full_like(m, 0.08)
    bump = np.zeros_like(m)
    d = F.inside_distance(m)
    height = np.where(m > 0.5, thick_mm - 0.6 * np.exp(-d / 0.5), 0).astype(np.float32)
    flat_textures(prefix, cv, m, alb, rough, bump)
    return cv, height


# ---------- strips ----------
def strip(name, path_mm, width_mm, thick_mm, mat, z_mm=0.0, u_scale_mm=None, loc=(0, 0, 0)):
    """A flat ribbon along a 2D path (mm), lying on the floor. UV u runs along the length."""
    p = np.asarray(path_mm, float)
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    t = np.gradient(p, axis=0)
    t /= np.linalg.norm(t, axis=1, keepdims=True)
    n = np.stack([-t[:, 1], t[:, 0]], 1)
    verts, uvs = [], []
    for k in range(len(p)):
        for s in (-0.5, 0.5):
            q = p[k] + n[k] * s * width_mm
            verts.append((q[0] / 1000, -q[1] / 1000, z_mm / 1000))
            uvs.append((seg[k] / (u_scale_mm or seg[-1]), s + 0.5))
    faces = [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(p) - 1)]
    ob = mesh_object(name, verts, faces, uvs, mat)
    solidify(ob, thick_mm / 1000, offset=1.0)
    ob.location = (loc[0], loc[1], loc[2])
    return ob


def ribbon_material(name, art_path, base_hex, tile_mm, width_mm):
    m = B.material(name, albedo=art_path, roughness=0.6, sheen=0.4)
    nt = m.node_tree
    tex = [n for n in nt.nodes if n.bl_idname == "ShaderNodeTexImage"][0]
    tex.extension = "REPEAT"
    return m


# ---------- small hard goods ----------
def wristband(name, art_path, colour, loc, rot=0.0, R=0.032, w=0.012, t=0.0022):
    """Silicone band lying on its side, debossed text inked in."""
    nu, nv = 256, 24
    verts, uvs = [], []
    for j in range(nv):
        a = j / (nv - 1) * TAU
        # rounded-rectangle cross-section: radius out, height up
        dr = t / 2 * math.cos(a)
        dz = w / 2 * max(-1, min(1, 1.35 * math.sin(a)))
        for i in range(nu):
            phi = i / nu * TAU
            r = R + dr
            verts.append((r * math.cos(phi), r * math.sin(phi), dz + w / 2))
            uvs.append((i / nu, j / (nv - 1)))
    ob = mesh_object(name, verts, grid_faces(nu, nv, wrap_u=True), uvs, None)
    # texture: art wraps the outside (cross-section a near 0 => v near 0 and 1)
    art = F.load_art(art_path)
    Wt, Ht = 4096, 256
    col = F.srgb(colour)
    tex = np.ones((Ht, Wt, 3), np.float32) * col
    a = cv2.resize(art[..., 3], (Wt // 2, int(Ht * 0.38)))
    band = np.zeros((Ht, Wt), np.float32)
    y0 = int(Ht * 0.31)
    band[y0:y0 + a.shape[0], Wt // 4:Wt // 4 + a.shape[1]] = a
    band = np.roll(band, -int(Ht * 0.5), axis=0)  # outside wall sits at v = 0 / 1
    ink = F.srgb("#1A1714")
    tex = tex * (1 - band[..., None]) + ink * band[..., None]
    p = f"{B_OUT}/{name}"
    F.save_rgba(p + "-albedo.png", tex)
    F.save_gray16(p + "-bump.png", -band, -1, 0)
    m = B.material(name, albedo=p + "-albedo.png", bump=p + "-bump.png", roughness=0.42, bump_strength=0.6,
                   bump_distance=0.0006, specular=0.45, coat=0.15)
    ob.data.materials.append(m)
    ob.location = loc
    ob.rotation_euler = (0, 0, math.radians(rot))
    return ob


def pin(name, art_path, loc, size_mm=28, rot=0.0):
    """Hard-enamel pin: gold rim, amber and ink enamel split by gold lines."""
    art = F.load_art(art_path)
    S = 512
    a = cv2.resize(art, (S, S), interpolation=cv2.INTER_AREA)
    shape = (a[..., 3] > 0.5).astype(np.uint8)
    ink = ((a[..., :3].sum(2) < 0.6) & (shape > 0)).astype(np.uint8)
    rim = shape - cv2.erode(shape, np.ones((15, 15), np.uint8))
    lines = cv2.dilate(ink, np.ones((7, 7), np.uint8)) - ink
    gold = np.clip(rim + lines, 0, 1).astype(np.float32)
    amber, inkc, goldc = F.srgb("#F39200"), F.srgb("#1A1714"), np.array([0.93, 0.74, 0.38], np.float32)
    alb = np.where(gold[..., None] > 0.5, goldc, np.where(ink[..., None] > 0, inkc, amber))
    p = f"{B_OUT}/{name}"
    F.save_rgba(p + "-albedo.png", cv2.GaussianBlur(alb.astype(np.float32), (0, 0), 0.7), shape.astype(np.float32))
    cv2.imwrite(p + "-metal.png", (cv2.GaussianBlur(gold, (0, 0), 0.7) * 255).astype(np.uint8))
    cv2.imwrite(p + "-rough.png", ((0.22 - 0.1 * (1 - gold)) * 255).astype(np.uint8))
    F.save_gray16(p + "-bump.png", cv2.GaussianBlur(gold, (0, 0), 1.2), 0, 1)
    h = shape.astype(np.float32) * 1.6 + cv2.GaussianBlur(gold, (0, 0), 1.0) * 0.25
    h = cv2.GaussianBlur(h, (0, 0), 1.0)
    m = B.material(name, albedo=p + "-albedo.png", rough=p + "-rough.png", bump=p + "-bump.png", bump_strength=0.5,
                   bump_distance=0.0003, alpha_from_albedo=True, coat=0.6)
    nt = m.node_tree
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = B.image(p + "-metal.png", "Non-Color")
    nt.links.new(t.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Metallic"])
    return B.heightfield(name, size_mm, size_mm, h, m, size_mm / 160, loc=loc, rot_deg=rot)


def ring(name, loc, R=0.014, r=0.0012, rot=0.0):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=16, location=loc)
    ob = bpy.context.active_object
    ob.name = name
    bpy.ops.object.shade_smooth()
    m = B.material(name, color=(0.82, 0.82, 0.84), roughness=0.18, metallic=1.0)
    ob.data.materials.append(m)
    ob.rotation_euler = (0, 0, math.radians(rot))
    return ob


def pouch(name, art_path, loc, rot=0.0):
    """Driver waist pouch, lying face up: a soft rounded box in black nylon with the print on top."""
    w, d, h = 0.25, 0.11, 0.055
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, h / 2))
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = (w, d, h)
    bpy.ops.object.transform_apply(scale=True)
    bv = ob.modifiers.new("bevel", "BEVEL")
    bv.width, bv.segments, bv.limit_method = 0.022, 8, "NONE"
    sub = ob.modifiers.new("sub", "SUBSURF")
    sub.levels = sub.render_levels = 2
    # top-down planar UVs
    me = ob.data
    while me.uv_layers:
        me.uv_layers.remove(me.uv_layers[0])
    uv = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv = (co.x / w + 0.5, co.y / d + 0.5)
    art = F.load_art(art_path)
    Wt, Ht = 2000, 880
    nylon = F.srgb("#211D1A")
    rip = (np.sin(np.arange(Wt)[None, :] * 0.6) > 0.95) | (np.sin(np.arange(Ht)[:, None] * 0.6) > 0.95)
    tex = np.ones((Ht, Wt, 3), np.float32) * nylon * (1 + 0.15 * rip[..., None])
    aw = int(Wt * 0.6)
    ah = int(aw * art.shape[0] / art.shape[1])
    lay = cv2.resize(art, (aw, ah), interpolation=cv2.INTER_AREA)
    x0, y0 = (Wt - aw) // 2, (Ht - ah) // 2 + 20
    a = lay[..., 3:4]
    tex[y0:y0 + ah, x0:x0 + aw] = tex[y0:y0 + ah, x0:x0 + aw] * (1 - a) + lay[..., :3] * a
    zip_y = int(Ht * 0.12)
    tex[zip_y - 6:zip_y + 6] = np.array([0.05, 0.05, 0.05])
    teeth = (np.sin(np.arange(Wt) * 1.4) > 0)[None, :, None]
    tex[zip_y - 3:zip_y + 3] = np.where(teeth, np.array([0.12, 0.12, 0.12]), np.array([0.04, 0.04, 0.04]))
    p = f"{B_OUT}/{name}"
    F.save_rgba(p + "-albedo.png", tex)
    m = B.material(name, albedo=p + "-albedo.png", roughness=0.52, sheen=0.5, specular=0.6)
    me.materials.append(m)
    ob.location = loc
    ob.rotation_euler = (0, 0, math.radians(rot))
    bpy.ops.object.shade_smooth()
    return ob


B_OUT = "."
