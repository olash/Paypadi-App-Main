"""Blender helpers for the photographic merch mockups (run with the bpy module).

Units: Blender metres. Texture maps come from fabric.py, in millimetres.
"""
import math
import numpy as np
import bpy
from scipy.ndimage import map_coordinates


def reset(width=1800, height=1125, samples=160):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = samples
    s.cycles.adaptive_threshold = 0.015
    s.cycles.use_denoising = True
    s.cycles.denoiser = "OPENIMAGEDENOISE"
    s.cycles.max_bounces = 8
    s.cycles.transparent_max_bounces = 16
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.cycles.blur_glossy = 1.0
    s.render.resolution_x, s.render.resolution_y = width, height
    s.render.resolution_percentage = 100
    s.render.film_transparent = False
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGB"
    s.view_settings.view_transform = "Standard"
    s.view_settings.exposure = 0.0
    w = bpy.data.worlds.new("World")
    s.world = w
    bg = w.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.42, 0.40, 0.38, 1)
    bg.inputs["Strength"].default_value = 0.12
    return s


def image(path, colorspace="sRGB"):
    im = bpy.data.images.load(path, check_existing=True)
    im.colorspace_settings.name = colorspace
    im.alpha_mode = "STRAIGHT"
    return im


def material(name, albedo=None, color=None, rough=None, roughness=0.9, bump=None, bump_strength=0.25,
             bump_distance=0.0006, sheen=0.0, metallic=0.0, coat=0.0, alpha_from_albedo=False,
             transmission=0.0, ior=1.45, specular=0.5, uv=None):
    m = bpy.data.materials.new(name)
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    links = nt.links

    def tex(img, cs):
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = image(img, cs)
        n.interpolation = "Cubic"
        if uv:
            u = nt.nodes.new("ShaderNodeUVMap")
            u.uv_map = uv
            links.new(u.outputs["UV"], n.inputs["Vector"])
        return n

    if albedo:
        a = tex(albedo, "sRGB")
        links.new(a.outputs["Color"], p.inputs["Base Color"])
        if alpha_from_albedo:
            links.new(a.outputs["Alpha"], p.inputs["Alpha"])
    elif color is not None:
        p.inputs["Base Color"].default_value = (*color, 1)
    if rough:
        r = tex(rough, "Non-Color")
        links.new(r.outputs["Color"], p.inputs["Roughness"])
    else:
        p.inputs["Roughness"].default_value = roughness
    if bump:
        b = tex(bump, "Non-Color")
        bn = nt.nodes.new("ShaderNodeBump")
        bn.inputs["Strength"].default_value = bump_strength
        bn.inputs["Distance"].default_value = bump_distance
        links.new(b.outputs["Color"], bn.inputs["Height"])
        links.new(bn.outputs["Normal"], p.inputs["Normal"])
    p.inputs["Sheen Weight"].default_value = sheen
    p.inputs["Sheen Roughness"].default_value = 0.45
    p.inputs["Metallic"].default_value = metallic
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Coat Roughness"].default_value = 0.08
    p.inputs["Transmission Weight"].default_value = transmission
    p.inputs["IOR"].default_value = ior
    p.inputs["Specular IOR Level"].default_value = specular
    return m


def heightfield(name, w_mm, h_mm, height_mm, mat, step_mm=2.0, loc=(0, 0, 0), rot_deg=0.0):
    """A grid the size of a texture, raised by a height map (mm, image rows top-down)."""
    nx, ny = max(2, int(w_mm / step_mm)), max(2, int(h_mm / step_mm))
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=nx, y_subdivisions=ny, size=1, calc_uvs=True)
    ob = bpy.context.active_object
    ob.name = name
    me = ob.data
    n = len(me.vertices)
    co = np.zeros(n * 3, np.float32)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    u, v = co[:, 0] + 0.5, co[:, 1] + 0.5
    H, W = height_mm.shape
    z = map_coordinates(height_mm, [(1 - v) * (H - 1), u * (W - 1)], order=1, mode="nearest")
    co[:, 0] = (u - 0.5) * w_mm / 1000
    co[:, 1] = (v - 0.5) * h_mm / 1000
    co[:, 2] = z / 1000
    me.vertices.foreach_set("co", co.ravel())
    me.update()
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.materials.append(mat)
    ob.location = loc
    ob.rotation_euler = (0, 0, math.radians(rot_deg))
    return ob


def floor(mat, size=(4, 3), loc=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc)
    ob = bpy.context.active_object
    ob.scale = (size[0], size[1], 1)
    ob.data.materials.append(mat)
    return ob


def area_light(name, loc, target=(0, 0, 0), size=1.0, size_y=None, energy=500, color=(1, 0.97, 0.92)):
    li = bpy.data.lights.new(name, "AREA")
    li.shape = "RECTANGLE"
    li.size, li.size_y = size, size_y or size
    li.energy = energy
    li.color = color
    ob = bpy.data.objects.new(name, li)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    look_at(ob, target)
    return ob


def look_at(ob, target):
    from mathutils import Vector
    d = Vector(target) - Vector(ob.location)
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def camera(loc, target, lens=70, fstop=None, focus=None, shift=(0, 0)):
    cam = bpy.data.cameras.new("Camera")
    cam.lens = lens
    cam.sensor_width = 36
    cam.shift_x, cam.shift_y = shift
    if fstop:
        cam.dof.use_dof = True
        cam.dof.aperture_fstop = fstop
        cam.dof.focus_distance = focus
    ob = bpy.data.objects.new("Camera", cam)
    bpy.context.collection.objects.link(ob)
    ob.location = loc
    look_at(ob, target)
    bpy.context.scene.camera = ob
    return ob


def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
