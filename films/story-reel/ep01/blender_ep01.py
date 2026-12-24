#!/usr/bin/env python3
"""Kentongan Biru — episode test animasi cerita kampung, 3D ASLI (Blender).

Seluruh scene dibangun prosedural dari primitif: karakter toy/block toon-3D
(Rian, Nadia, Mbah Wiryo, Bimo + anak kucing), pos ronda kampung, kentongan
biru, pencahayaan sore keemasan -> senja gudang -> interior malam satu lampu
-> pagi cerah. Kamera hard-cut antar-scene mengikuti 10 segmen VO yang sudah
ada (audio di-reuse dari render 2.5D, digabung di tahap ffmpeg di luar).

Jalankan headless, contoh di Colab GPU:
  blender -b -P blender_ep01.py -- --out-dir /content/frames --samples 32
  blender -b -P blender_ep01.py -- --still 40,300,900 --out-dir /content/stills
"""
import argparse
import math
import os
import sys

import bpy
from mathutils import Vector

FPS = 24
# Durasi segmen VO + jeda 0,30 dtk antar-segmen (sesuai audio reuse), total 82,32.
DURATIONS = [6.12, 6.94, 7.87, 7.42, 7.92, 7.85, 6.29, 9.24, 8.50, 11.17]
PAD = 0.30
TOTAL = sum(DURATIONS) + PAD * len(DURATIONS)

# ---------------------------------------------------------------- util dasar
def srgb(hexstr):
    h = hexstr.lstrip("#")
    rgb = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
                 for c in rgb) + (1.0,)

MATS = {}
def mat(name, color, rough=0.55, sss=0.0, metallic=0.0, emission=None, estr=0.0):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = srgb(color)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metallic
    if sss:
        for key in ("Subsurface Weight", "Subsurface"):
            if key in bsdf.inputs:
                bsdf.inputs[key].default_value = sss
                break
        if "Subsurface Radius" in bsdf.inputs:
            bsdf.inputs["Subsurface Radius"].default_value = (0.6, 0.25, 0.12)
    if emission:
        for key in ("Emission Color", "Emission"):
            if key in bsdf.inputs:
                bsdf.inputs[key].default_value = srgb(emission)
                break
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = estr
    MATS[name] = m
    return m

def batik_mat():
    """Batik cokelat prosedural: voronoi + noise jadi motif sederhana."""
    if "batik" in MATS:
        return MATS["batik"]
    m = bpy.data.materials.new("batik")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.7
    tex = nt.nodes.new("ShaderNodeTexCoord")
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 14.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.35
    ramp.color_ramp.elements[0].color = srgb("#5a3a22")
    ramp.color_ramp.elements[1].position = 0.55
    ramp.color_ramp.elements[1].color = srgb("#a9743c")
    e = ramp.color_ramp.elements.new(0.85)
    e.color = srgb("#d9a75a")
    nt.links.new(tex.outputs["Object"], vor.inputs["Vector"])
    nt.links.new(vor.outputs["Distance"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    MATS["batik"] = m
    return m

def link(obj, parent=None, material=None):
    if material:
        obj.data.materials.append(material)
    if parent:
        obj.parent = parent
    return obj

def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    o.location = loc
    if parent:
        o.parent = parent
    return o

def rbox(name, loc, dims, material, parent=None, bevel=0.04, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        mod = o.modifiers.new("bev", "BEVEL")
        mod.width = min(bevel, min(dims) * 0.45)
        mod.segments = 3
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=mod.name)
        for p in o.data.polygons:
            p.use_smooth = True
    return link(o, parent, material)

def sphere(name, loc, scale, material, parent=None, seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, segments=seg,
                                         ring_count=max(8, seg // 2))
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for p in o.data.polygons:
        p.use_smooth = True
    return link(o, parent, material)

def cyl(name, loc, radius, depth, material, parent=None, rot=(0, 0, 0), verts=20):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=radius, depth=depth,
                                        rotation=rot, vertices=verts)
    o = bpy.context.active_object
    o.name = name
    for p in o.data.polygons:
        p.use_smooth = True
    return link(o, parent, material)

def cone(name, loc, r1, r2, depth, material, parent=None, rot=(0, 0, 0), verts=20):
    bpy.ops.mesh.primitive_cone_add(location=loc, radius1=r1, radius2=r2,
                                    depth=depth, rotation=rot, vertices=verts)
    o = bpy.context.active_object
    o.name = name
    for p in o.data.polygons:
        p.use_smooth = True
    return link(o, parent, material)

def prism(name, loc, w, d, h, material, parent=None):
    """Atap prisma segitiga memanjang sumbu X."""
    x, y, z = w / 2, d / 2, h
    verts = [(-x, -y, 0), (x, -y, 0), (x, y, 0), (-x, y, 0),
             (-x, 0, z), (x, 0, z)]
    faces = [(0, 1, 5, 4), (3, 2, 5, 4), (0, 4, 3), (1, 2, 5), (0, 3, 2, 1)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.location = loc
    return link(o, parent, material)

def text_obj(name, body, loc, size, material, parent=None, rot=(math.radians(90), 0, 0)):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = size
    cu.align_x = "CENTER"
    cu.align_y = "CENTER"
    cu.extrude = 0.012
    cu.bevel_depth = 0.004
    o = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = rot
    if material:
        cu.materials.append(material)
    if parent:
        o.parent = parent
    return o

def key(obj, frame, loc=None, rot=None, scale=None):
    if loc is not None:
        obj.location = loc
        obj.keyframe_insert("location", frame=frame)
    if rot is not None:
        obj.rotation_euler = rot
        obj.keyframe_insert("rotation_euler", frame=frame)
    if scale is not None:
        obj.scale = scale
        obj.keyframe_insert("scale", frame=frame)

# ---------------------------------------------------------------- karakter
SKIN = lambda: mat("skin", "#c97e4a", rough=0.5, sss=0.25)
SKIN2 = lambda: mat("skin2", "#b56f3e", rough=0.5, sss=0.25)

def make_character(name, shirt, pants, shoes, skin="#c97e4a", hair="#17130f",
                   scale=1.0, kind="rian"):
    root = empty(name)
    body = empty(name + "_body", parent=root)
    m_skin = mat("skin_" + name, skin, rough=0.5, sss=0.25)
    m_hair = mat("hair", hair, rough=0.42)
    m_shirt = batik_mat() if kind == "mbah" else mat("shirt_" + name, shirt, rough=0.62)
    m_pants = mat("pants_" + name, pants, rough=0.68)
    m_shoes = mat("shoes_" + name, shoes, rough=0.45)

    # kaki pendek + sepatu chunky
    for s in (-1, 1):
        rbox(name + "_leg", (0.13 * s, 0, 0.30), (0.20, 0.22, 0.55), m_pants, body, 0.07)
        rbox(name + "_shoe", (0.13 * s, -0.05, 0.07), (0.23, 0.36, 0.14), m_shoes, body, 0.06)
    # torso pendek membulat
    rbox(name + "_torso", (0, 0, 0.86), (0.62, 0.40, 0.62), m_shirt, body, 0.14)
    if kind == "bimo":  # hoodie: kantong + tudung di punggung
        rbox(name + "_pocket", (0, -0.21, 0.72), (0.36, 0.05, 0.20),
             mat("hoodie_dark", "#54687c", rough=0.7), body, 0.03)
        sphere(name + "_hood", (0, 0.20, 1.16), (0.24, 0.16, 0.20), m_shirt, body)
    if kind == "mbah":  # kancing batik
        for i in range(3):
            sphere(name + "_btn", (0, -0.205, 1.02 - i * 0.17), (0.028,) * 3,
                   mat("gold", "#d9a75a", rough=0.35, metallic=0.4), body, seg=12)

    # lengan: pivot bahu -> silinder ke bawah + tangan bola
    arms = {}
    for side, s in (("L", -1), ("R", 1)):
        piv = empty(name + "_arm" + side, (0.36 * s, 0, 1.08), parent=body)
        cyl(name + "_armmesh" + side, (0.03 * s, 0, -0.24), 0.085, 0.48, m_shirt, piv)
        sphere(name + "_hand" + side, (0.05 * s, 0, -0.52), (0.095,) * 3, m_skin, piv)
        arms[side] = piv

    # kepala besar kotak membulat (±1/3 tinggi badan)
    head = empty(name + "_head", (0, 0, 1.18), parent=body)
    rbox(name + "_skull", (0, 0, 0.34), (0.66, 0.56, 0.66), m_skin, head, 0.20)
    for s in (-1, 1):  # telinga
        sphere(name + "_ear", (0.34 * s, 0, 0.32), (0.07, 0.05, 0.09), m_skin, head)
    # rambut massa hitam / peci / topi
    if kind == "mbah":
        cyl(name + "_peci", (0, 0, 0.68), 0.30, 0.20, mat("peci", "#14100c", rough=0.5), head)
        sphere(name + "_pecitop", (0, 0, 0.77), (0.30, 0.30, 0.07),
               mat("peci", "#14100c", rough=0.5), head)
        # alis + kumis putih
        for s in (-1, 1):
            rbox(name + "_brow", (0.15 * s, -0.285, 0.50), (0.17, 0.03, 0.045),
                 mat("white_hair", "#e8e2d4", rough=0.8), head, 0.015,
                 rot=(0, 0, -0.18 * s))
        rbox(name + "_mustache", (0, -0.29, 0.20), (0.30, 0.04, 0.07),
             mat("white_hair", "#e8e2d4", rough=0.8), head, 0.03)
    elif kind == "nadia":
        rbox(name + "_hair", (0, 0.05, 0.62), (0.68, 0.52, 0.24), m_hair, head, 0.10)
        # kuncir samping
        cyl(name + "_pony", (0.40, 0.10, 0.42), 0.09, 0.42, m_hair, head,
            rot=(0.25, -0.35, 0))
        sphere(name + "_ponyball", (0.48, 0.16, 0.22), (0.10,) * 3, m_hair, head)
        # topi merah terbalik
        sphere(name + "_cap", (0, 0, 0.72), (0.34, 0.34, 0.18),
               mat("cap_red", "#c93a30", rough=0.55), head)
        rbox(name + "_brim", (0, 0.38, 0.66), (0.34, 0.26, 0.04),
             mat("cap_red", "#c93a30", rough=0.55), head, 0.02)
    else:
        rbox(name + "_hair", (0, 0.04, 0.63), (0.69, 0.55, 0.26), m_hair, head, 0.11)
        rbox(name + "_fringe", (0, -0.24, 0.58), (0.66, 0.10, 0.18), m_hair, head, 0.05)

    # wajah: mata oval putih + pupil, hidung, mulut, blush
    eyes = []
    for s in (-1, 1):
        e = sphere(name + "_eye", (0.155 * s, -0.265, 0.38), (0.105, 0.045, 0.14),
                   mat("eye_white", "#ffffff", rough=0.25), head)
        sphere(name + "_pupil", (0.155 * s, -0.305, 0.38), (0.045, 0.025, 0.06),
               mat("pupil", "#1a120c", rough=0.3), head, seg=16)
        eyes.append(e)
        if kind != "mbah":
            rbox(name + "_brow", (0.155 * s, -0.28, 0.56), (0.16, 0.025, 0.04),
                 m_hair, head, 0.012, rot=(0, 0, 0.10 * s))
        sphere(name + "_blush", (0.24 * s, -0.27, 0.24), (0.07, 0.02, 0.045),
               mat("blush", "#e08a5f", rough=0.7), head, seg=16)
    cone(name + "_nose", (0, -0.30, 0.30), 0.045, 0.01, 0.09, m_skin, head,
         rot=(math.radians(-90), 0, 0))
    mouth = sphere(name + "_mouth", (0, -0.285, 0.16), (0.085, 0.03, 0.045),
                   mat("mouth", "#6e2f22", rough=0.5), head, seg=16)
    root.scale = (scale,) * 3
    return {"root": root, "body": body, "head": head, "arms": arms,
            "eyes": eyes, "mouth": mouth, "scale": scale}

def make_cat():
    root = empty("Kucing")
    m = mat("cat_orange", "#e8913a", rough=0.75, sss=0.1)
    m2 = mat("cat_cream", "#f7ddba", rough=0.8)
    sphere("cat_body", (0, 0, 0.16), (0.30, 0.26, 0.20), m, root)
    sphere("cat_belly", (0, -0.10, 0.13), (0.22, 0.18, 0.15), m2, root)
    head = empty("cat_head", (0, -0.20, 0.34), parent=root)
    sphere("cat_skull", (0, 0, 0), (0.20, 0.18, 0.18), m, head)
    for s in (-1, 1):
        cone("cat_ear", (0.12 * s, 0, 0.18), 0.075, 0.01, 0.16, m, head,
             rot=(0, -0.25 * s, 0))
        cone("cat_earin", (0.12 * s, -0.045, 0.17), 0.04, 0.005, 0.10,
             mat("cat_pink", "#f2a7a0", rough=0.7), head, rot=(0, -0.25 * s, 0))
        # mata tertutup: garis melengkung tipis
        rbox("cat_eye", (0.085 * s, -0.165, 0.02), (0.09, 0.015, 0.018),
             mat("pupil", "#1a120c", rough=0.4), head, 0.006, rot=(0, 0, 0.25 * s))
        sphere("cat_paw", (0.16 * s, -0.24, 0.06), (0.08, 0.11, 0.06), m2, root)
    cone("cat_nose", (0, -0.18, -0.03), 0.028, 0.005, 0.04,
         mat("cat_pink", "#f2a7a0", rough=0.7), head, rot=(math.radians(-90), 0, 0))
    # ekor melingkar di samping
    bpy.ops.mesh.primitive_torus_add(location=(0.30, 0.05, 0.10),
                                     major_radius=0.20, minor_radius=0.045,
                                     major_segments=24, minor_segments=10,
                                     rotation=(math.radians(90), 0, 0.6))
    tail = bpy.context.active_object
    tail.name = "cat_tail"
    link(tail, root, m)
    return {"root": root, "head": head}

# ---------------------------------------------------------------- environment
def build_environment():
    env = {}
    m_ground = mat("ground", "#c9a06b", rough=0.95)
    m_road = mat("road", "#9c8468", rough=0.95)
    m_wood = mat("wood", "#7a5230", rough=0.8)
    m_wood_dark = mat("wood_dark", "#5a3b22", rough=0.85)
    m_cream = mat("cream", "#f2e3c2", rough=0.85)
    m_roof = mat("roof", "#9a4a32", rough=0.8)
    m_blue = mat("kentongan_blue", "#2e7fd9", rough=0.35)
    m_leaf = mat("leaf", "#4e7d3a", rough=0.9)
    m_leaf2 = mat("leaf2", "#63924a", rough=0.9)

    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 6, 0))
    ground = bpy.context.active_object
    ground.name = "Ground"
    link(ground, None, m_ground)
    rbox("Road", (0, -2.6, 0.01), (30, 3.4, 0.04), m_road, bevel=0.01)
    rbox("Sidewalk", (0, -0.75, 0.03), (30, 0.5, 0.08), mat("pave", "#b8a888", rough=0.95), bevel=0.01)

    # --- pos ronda (pusat belakang) ---
    pos = empty("PosRonda", (0, 2.6, 0))
    rbox("pos_platform", (0, 0, 0.22), (4.6, 2.6, 0.44), m_wood, pos, 0.04)
    rbox("pos_backwall", (0, 1.15, 1.55), (4.6, 0.16, 2.7), m_cream, pos, 0.03)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl("pos_post", (2.05 * sx, 1.05 * sy, 1.75), 0.11, 3.1, m_wood_dark, pos)
    prism("pos_roof", (0, 0, 3.25), 5.6, 3.8, 1.15, m_roof, pos)
    rbox("pos_beam", (0, -1.05, 3.05), (4.4, 0.14, 0.18), m_wood_dark, pos, 0.02)
    # papan nama + spanduk
    rbox("sign_board", (0, -1.14, 2.62), (2.5, 0.08, 0.52),
         mat("sign_green", "#2e6b4f", rough=0.6), pos, 0.03)
    text_obj("sign_text", "POS RONDA RT 03", (0, -1.20, 2.62), 0.34,
             mat("sign_white", "#fff6e0", rough=0.5), pos)
    banners = {}
    for keyname, label, col in (("lomba", "LOMBA KEBERSIHAN", "#b8432f"),
                                ("juara", "JUARA 1 KEBERSIHAN", "#2e6b4f")):
        b = empty("banner_" + keyname, (0, -1.55, 3.95), parent=pos)
        rbox("banner_cloth", (0, 0, 0), (4.3, 0.06, 0.78), m_cream, b, 0.02)
        text_obj("banner_text", label, (0, -0.06, 0), 0.52,
                 mat("banner_" + keyname, col, rough=0.55), b)
        banners[keyname] = b
    # bendera segitiga warna-warni di bawah spanduk
    flag_cols = ["#c93a30", "#e8a33a", "#2e8b6e", "#2e7fd9", "#e8d44a"]
    for i in range(9):
        cone("flag", (-2.0 + i * 0.5, -1.35, 3.32), 0.16, 0.001, 0.34,
             mat("flag" + str(i % 5), flag_cols[i % 5], rough=0.7), pos,
             rot=(math.pi, 0, 0), verts=4)
    env["banners"] = banners

    # --- kentongan biru tergantung (pivot ayun di balok) ---
    kpiv = empty("KentonganPivot", (1.55, 1.55, 3.02))
    cyl("kentongan_rope", (0, 0, -0.30), 0.025, 0.6, m_wood_dark, kpiv)
    kent = empty("Kentongan", (0, 0, -1.05), parent=kpiv)
    cyl("kent_body", (0, 0, 0), 0.30, 0.95, m_blue, kent)
    sphere("kent_top", (0, 0, 0.48), (0.30, 0.30, 0.16), m_blue, kent)
    sphere("kent_bot", (0, 0, -0.48), (0.30, 0.30, 0.16), m_blue, kent)
    rbox("kent_slit", (0, -0.28, 0), (0.10, 0.08, 0.62),
         mat("kent_dark", "#123a5e", rough=0.6), kent, 0.03)
    for dz in (-0.34, 0.34):
        bpy.ops.mesh.primitive_torus_add(location=(0, 0, dz), major_radius=0.305,
                                         minor_radius=0.028, major_segments=28,
                                         minor_segments=8)
        ring = bpy.context.active_object
        ring.name = "kent_ring"
        link(ring, kent, mat("kent_ring", "#1c5fa8", rough=0.4))
    env["kentongan_pivot"] = kpiv
    env["kentongan"] = kent

    # ember cat biru + kuas
    bucket = empty("Bucket", (-1.15, 0.55, 0))
    cone("bucket_body", (0, 0, 0.24), 0.24, 0.32, 0.48,
         mat("bucket", "#3c4a57", rough=0.5, metallic=0.3), bucket)
    cyl("bucket_paint", (0, 0, 0.47), 0.29, 0.04, m_blue, bucket)
    env["bucket"] = bucket

    # jejak kaki kecil bercat biru (muncul scene 4+)
    prints = empty("Footprints", (0, 0, 0))
    for i in range(7):
        x = 1.35 - i * 0.42
        y = 1.15 - i * 0.30 + (0.13 if i % 2 else -0.13)
        sphere("print", (x, y, 0.015), (0.075, 0.11, 0.012), m_blue, prints, seg=14)
        sphere("print_toe", (x, y - 0.13, 0.015), (0.05, 0.045, 0.012), m_blue, prints, seg=12)
    env["prints"] = prints

    # --- rumah-rumah latar + pohon + pagar ---
    house_cols = ["#e8d9b8", "#dfc9a8", "#cfe0d8", "#ecd2c0"]
    for i, (hx, hw, hh) in enumerate([(-6.4, 3.6, 2.6), (-3.9, 3.0, 2.2),
                                      (4.1, 3.2, 2.4), (6.8, 3.8, 2.9)]):
        h = empty("House", (hx, 5.2 + (i % 2) * 0.7, 0))
        rbox("house_body", (0, 0, hh / 2), (hw, 2.2, hh),
             mat("house" + str(i), house_cols[i], rough=0.9), h, 0.03)
        prism("house_roof", (0, 0, hh), hw + 0.7, 2.9, 1.0,
              mat("roof2", "#8a5a40", rough=0.85), h)
        for wx in (-hw / 4, hw / 4):
            rbox("house_win", (wx, -1.12, hh * 0.58), (0.55, 0.06, 0.7),
                 mat("window", "#7fa8b8", rough=0.25, metallic=0.2), h, 0.02)
        rbox("house_door", (0, -1.12, 0.65), (0.7, 0.06, 1.3), m_wood_dark, h, 0.02)
    for tx, ts in ((-3.1, 1.15), (3.3, 1.3), (-5.6, 0.95), (5.9, 1.0)):
        t = empty("Tree", (tx, 3.6, 0))
        cyl("trunk", (0, 0, 0.9 * ts), 0.13 * ts, 1.8 * ts, m_wood_dark, t)
        sphere("canopy", (0, 0, 2.3 * ts), (1.05 * ts, 0.95 * ts, 0.95 * ts), m_leaf, t, seg=18)
        sphere("canopy2", (0.55 * ts, 0.2, 2.85 * ts), (0.7 * ts,) * 3, m_leaf2, t, seg=16)
        sphere("canopy3", (-0.6 * ts, -0.1, 2.8 * ts), (0.62 * ts,) * 3, m_leaf2, t, seg=16)
    for i in range(13):  # pagar bambu rendah
        x = -6.0 + i * 1.0
        if abs(x) < 2.6:
            continue
        cyl("fence", (x, 1.9, 0.42), 0.045, 0.85, mat("bamboo", "#b89a5e", rough=0.85))

    # --- lampu gang + tangga (scene Bimo) ---
    lamp = empty("GangLamp", (2.9, 1.7, 0))
    cyl("lamp_pole", (0, 0, 1.7), 0.06, 3.4, mat("pole", "#3c4a57", rough=0.5, metallic=0.4), lamp)
    cyl("lamp_arm", (-0.35, 0, 3.38), 0.045, 0.8, mat("pole", "#3c4a57", rough=0.5, metallic=0.4),
        lamp, rot=(0, math.radians(90), 0))
    bulb = sphere("lamp_bulb", (-0.72, 0, 3.28), (0.13,) * 3,
                  mat("bulb", "#fff2cc", rough=0.3, emission="#ffd98a", estr=0.0), lamp)
    cone("lamp_shade", (-0.72, 0, 3.44), 0.26, 0.08, 0.18,
         mat("pole", "#3c4a57", rough=0.5, metallic=0.4), lamp)
    env["bulb"] = bulb
    ladder = empty("Ladder", (2.35, 1.55, 0))
    ladder.rotation_euler = (math.radians(-14), 0, 0)
    for s in (-1, 1):
        rbox("ladder_rail", (0.24 * s, 0, 1.35), (0.07, 0.07, 2.7), m_wood, ladder, 0.02)
    for i in range(6):
        cyl("ladder_rung", (0, 0, 0.35 + i * 0.42), 0.03, 0.48, m_wood, ladder,
            rot=(0, math.radians(90), 0))
    env["ladder"] = ladder

    # --- gudang pos (scene 7-8): struktur gelap di kiri ---
    shed = empty("Shed", (-3.4, 2.2, 0))
    rbox("shed_body", (0, 0.5, 1.35), (2.6, 1.8, 2.7), mat("shed_wall", "#8a6f4d", rough=0.9), shed, 0.03)
    prism("shed_roof", (0, 0.5, 2.7), 3.1, 2.4, 0.8, m_roof, shed)
    rbox("shed_doorhole", (0.3, -0.42, 1.05), (1.15, 0.1, 2.1),
         mat("shed_dark", "#241a10", rough=1.0), shed, 0.02)
    door = rbox("shed_door", (-0.55, -0.62, 1.05), (1.05, 0.07, 2.05), m_wood_dark, shed, 0.02,
                rot=(0, 0, math.radians(38)))
    env["shed_door"] = door

    # --- interior malam (scene 9): meja + lampu di dalam pos ---
    table = empty("Table", (0.9, 2.9, 0.44))
    rbox("table_top", (0, 0, 0.62), (1.5, 0.8, 0.08), m_wood, table, 0.02)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl("table_leg", (0.65 * sx, 0.3 * sy, 0.3), 0.045, 0.6, m_wood_dark, table)
    cyl("desk_lamp_stem", (0.45, 0.15, 0.85), 0.035, 0.4, mat("pole", "#3c4a57", rough=0.5, metallic=0.4), table)
    cone("desk_lamp_shade", (0.45, 0.15, 1.12), 0.24, 0.10, 0.24,
         mat("lamp_shade", "#2e6b4f", rough=0.5), table)
    sphere("desk_bulb", (0.45, 0.15, 1.02), (0.09,) * 3,
           mat("desk_bulb", "#ffe9b8", rough=0.3, emission="#ffc46b", estr=0.0), table)
    env["desk_bulb"] = table.children[-1]
    env["table"] = table

    # stiker board Nadia
    sticker = empty("StickerBoard", (0, 0, 0))
    rbox("sticker_board", (0, 0, 0), (0.62, 0.04, 0.44), mat("sticker_bg", "#fff6e0", rough=0.6), sticker, 0.02)
    text_obj("sticker_text", "TIM BERSIH", (0, -0.035, 0.08), 0.17,
             mat("sticker_red", "#b8432f", rough=0.55), sticker)
    text_obj("sticker_price", "5 RIBU", (0, -0.035, -0.13), 0.15,
             mat("sticker_teal", "#1f7a6d", rough=0.55), sticker)
    env["sticker"] = sticker

    # payung Nadia (selalu dibawa padahal cerah)
    umb = empty("Umbrella", (0, 0, 0))
    cyl("umb_stick", (0, 0, 0.45), 0.022, 0.95, m_wood_dark, umb)
    cone("umb_canopy", (0, 0, 0.92), 0.62, 0.05, 0.30,
         mat("umb_red", "#c93a30", rough=0.6), umb, verts=12)
    env["umbrella"] = umb
    return env

# ---------------------------------------------------------------- lighting
def build_lights():
    world = bpy.data.worlds.new("World")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = srgb("#f7c98a")
    bg.inputs[1].default_value = 0.55

    sun_data = bpy.data.lights.new("Sun", "SUN")
    sun_data.energy = 4.2
    sun_data.color = (1.0, 0.72, 0.45)
    sun_data.angle = math.radians(4)
    sun = bpy.data.objects.new("Sun", sun_data)
    bpy.context.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(58), math.radians(12), math.radians(-128))

    rim_data = bpy.data.lights.new("Rim", "AREA")
    rim_data.energy = 260
    rim_data.color = (1.0, 0.8, 0.55)
    rim_data.shape = "DISK"
    rim_data.size = 4.0
    rim = bpy.data.objects.new("Rim", rim_data)
    bpy.context.collection.objects.link(rim)
    rim.location = (-4.5, 5.5, 4.5)
    rim.rotation_euler = (math.radians(65), 0, math.radians(140))

    fill_data = bpy.data.lights.new("Fill", "AREA")
    fill_data.energy = 90
    fill_data.color = (0.75, 0.85, 1.0)
    fill_data.size = 5.0
    fill = bpy.data.objects.new("Fill", fill_data)
    bpy.context.collection.objects.link(fill)
    fill.location = (3.5, -5.0, 3.2)
    fill.rotation_euler = (math.radians(72), 0, math.radians(-18))

    lamp_data = bpy.data.lights.new("DeskLamp", "POINT")
    lamp_data.energy = 0.0
    lamp_data.color = (1.0, 0.72, 0.38)
    lamp_data.shadow_soft_size = 0.25
    lamp = bpy.data.objects.new("DeskLamp", lamp_data)
    bpy.context.collection.objects.link(lamp)
    lamp.location = (1.35, 2.95, 1.55)

    gang_data = bpy.data.lights.new("GangLampLight", "POINT")
    gang_data.energy = 0.0
    gang_data.color = (1.0, 0.85, 0.55)
    gang = bpy.data.objects.new("GangLampLight", gang_data)
    bpy.context.collection.objects.link(gang)
    gang.location = (2.18, 1.7, 3.28)
    return {"world_bg": bg, "sun": sun, "rim": rim, "fill": fill,
            "desk": lamp, "gang": gang}

# preset cahaya per scene: (world_color, world_str, sun_energy, sun_color,
#                           rim, fill, desk, gang)
LIGHT_PRESETS = {
    "sore":  ("#f7c98a", 0.55, 4.2, (1.0, 0.72, 0.45), 260, 90, 0, 0),
    "senja": ("#8a6a72", 0.30, 1.5, (1.0, 0.55, 0.35), 140, 40, 0, 0),
    "gudang": ("#5d5a6e", 0.20, 0.8, (1.0, 0.6, 0.4), 90, 55, 14, 0),
    "malam": ("#2c3550", 0.10, 0.12, (0.6, 0.7, 1.0), 30, 12, 26, 0),
    "pagi":  ("#bfe0f2", 0.65, 4.6, (1.0, 0.88, 0.7), 220, 110, 0, 0),
    "gang":  ("#f2bd85", 0.50, 3.6, (1.0, 0.7, 0.45), 240, 85, 0, 30),
}

def key_lighting(lights, frame, preset):
    wc, ws, se, sc, rim_e, fill_e, desk_e, gang_e = LIGHT_PRESETS[preset]
    bg = lights["world_bg"]
    bg.inputs[0].default_value = srgb(wc)
    bg.inputs[0].keyframe_insert("default_value", frame=frame)
    bg.inputs[1].default_value = ws
    bg.inputs[1].keyframe_insert("default_value", frame=frame)
    sun = lights["sun"].data
    sun.energy = se
    sun.keyframe_insert("energy", frame=frame)
    sun.color = sc
    sun.keyframe_insert("color", frame=frame)
    for obj, val in ((lights["rim"], rim_e), (lights["fill"], fill_e),
                     (lights["desk"], desk_e), (lights["gang"], gang_e)):
        obj.data.energy = val
        obj.data.keyframe_insert("energy", frame=frame)

# ---------------------------------------------------------------- storyboard
# gesture: paint, talk, point, hold, shock, search, peek, confess, calm, wave, idle
# state karakter: (x, y, hadap_derajat, gesture)  hadap 0 = ke kamera (-Y)
SCENES = [
    dict(light="sore", cam=((0.0, 0.9, 1.55), 5.6),
         chars={"Rian": (-0.55, 0.75, 18, "paint")}, kent="hang", title=True),
    dict(light="sore", cam=((0.1, 0.9, 1.5), 4.6),
         chars={"Rian": (-0.85, 0.8, 32, "talk"), "Mbah": (0.95, 0.95, -30, "calm")},
         kent="hang"),
    dict(light="sore", cam=((-0.1, 0.7, 1.35), 4.8),
         chars={"Nadia": (-0.75, 0.65, 12, "hold"), "Rian": (0.85, 0.85, -24, "talk")},
         kent="hang", sticker=True, umbrella=True),
    dict(light="sore", cam=((0.2, 0.55, 1.05), 4.2),
         chars={"Rian": (0.15, 0.75, 0, "shock")}, kent="gone", prints=True),
    dict(light="gang", cam=((0.35, 0.9, 1.5), 5.0),
         chars={"Rian": (-0.95, 0.8, 38, "point"), "Bimo": (1.15, 1.0, -36, "idle")},
         kent="gone", prints=True),
    dict(light="gang", cam=((0.45, 0.95, 1.55), 5.0),
         chars={"Rian": (-0.95, 0.8, 30, "talk"), "Bimo": (1.05, 1.0, -18, "point_up")},
         kent="gone", prints=True),
    dict(light="gudang", cam=((-2.6, 1.15, 1.25), 4.4),
         chars={"Rian": (-2.15, 0.95, -14, "peek")}, kent="shed", prints=True),
    dict(light="gudang", cam=((-2.35, 1.0, 1.3), 4.9),
         chars={"Nadia": (-3.05, 1.15, 22, "confess"), "Rian": (-1.55, 0.85, -26, "talk")},
         kent="shed_cat", cat=(-2.35, 0.95, 0), umbrella=True),
    dict(light="malam", cam=((0.15, 2.0, 1.45), 4.3),
         chars={"Mbah": (-0.75, 2.05, 26, "calm"), "Rian": (0.35, 1.95, -22, "talk")},
         kent="table", cat=(0.85, 2.75, 0.72)),
    dict(light="pagi", cam=((0.0, 0.8, 1.6), 6.4),
         chars={"Bimo": (-1.85, 0.85, 10, "wave"), "Rian": (-0.62, 0.7, 4, "wave"),
                "Nadia": (0.55, 0.7, -4, "hold"), "Mbah": (1.7, 0.9, -12, "calm")},
         kent="hang", cat=(0.0, 0.05, 0), sticker=True, juara=True),
]

def gesture_pose(gesture, t, phase):
    """Return (armL_rot, armR_rot, head_tilt_z, head_nod_x, body_bob, body_lean)."""
    s = math.sin
    idle_l = (0.10 * s(t * 1.7 + phase), 0, 0.14)
    idle_r = (0.10 * s(t * 1.7 + phase + 1.2), 0, -0.14)
    bob = 0.018 * s(t * 3.4 + phase)
    if gesture == "paint":
        return idle_l, (-2.15 + 0.55 * s(t * 5.2), 0, -0.35), 0.06 * s(t * 2.6), -0.12, bob, 0.05
    if gesture == "talk":
        return (0.35 * s(t * 3.1 + phase), 0, 0.30), \
               (-0.45 + 0.4 * s(t * 3.7 + phase), 0, -0.38), \
               0.07 * s(t * 2.2 + phase), 0.05 * s(t * 4.4), bob, 0.03
    if gesture == "point":
        return idle_l, (-1.45 + 0.08 * s(t * 6.0), 0, -0.10), 0.05, -0.06, bob, 0.08
    if gesture == "point_up":
        return idle_l, (-2.7 + 0.10 * s(t * 3.0), 0, -0.25), -0.10, -0.28, bob, -0.04
    if gesture == "hold":
        return (-0.95, 0, 0.42), (-0.95, 0, -0.42), 0.08 * s(t * 2.4), 0.03, bob * 1.4, 0.02
    if gesture == "shock":
        return (-2.5 + 0.12 * s(t * 9.0), 0, 0.55), \
               (-2.5 + 0.12 * s(t * 9.0 + 1.0), 0, -0.55), \
               0.0, -0.16, 0.03 * abs(s(t * 4.5)), -0.06
    if gesture == "peek":
        return (-0.7, 0, 0.3), (-0.5, 0, -0.3), 0.30, 0.10, bob * 0.5, 0.22
    if gesture == "confess":
        return (-0.55 + 0.15 * s(t * 2.6), 0, 0.35), \
               (-0.55 + 0.15 * s(t * 2.6 + 1.4), 0, -0.35), \
               0.12, 0.30 + 0.05 * s(t * 2.0), bob * 0.6, 0.10
    if gesture == "calm":
        return (0.06 * s(t * 1.3 + phase), 0, 0.12), \
               (-0.30 + 0.18 * s(t * 1.9 + phase), 0, -0.22), \
               0.05 * s(t * 1.5), 0.06 * s(t * 1.8), bob * 0.6, 0.02
    if gesture == "wave":
        return idle_l, (-2.85 + 0.45 * s(t * 7.0), 0, -0.30), \
               0.08 * s(t * 3.0 + phase), -0.05, 0.035 * abs(s(t * 3.5 + phase)), 0.0
    return idle_l, idle_r, 0.04 * s(t * 1.8 + phase), 0.03 * s(t * 2.6), bob, 0.0

def animate(chars, cat, env, lights, cam):
    starts, acc = [], 0.0
    for d in DURATIONS:
        starts.append(acc)
        acc += d + PAD
    frame_of = lambda t: max(1, int(round(t * FPS)) + 1)
    total_frames = frame_of(TOTAL)
    phases = {"Rian": 0.0, "Nadia": 1.7, "Mbah": 3.1, "Bimo": 4.6}

    for si, scene in enumerate(SCENES):
        t0, t1 = starts[si], starts[si] + DURATIONS[si]
        f0, f1 = frame_of(t0), frame_of(t1) - 1
        # pencahayaan: keyframe di awal scene (hard cut) + tahan sampai akhir
        key_lighting(lights, f0, scene["light"])
        key_lighting(lights, f1, scene["light"])
        # banner juara vs lomba
        for k, b in env["banners"].items():
            on = (k == "juara") == bool(scene.get("juara"))
            key(b, f0, scale=(1, 1, 1) if on else (0.001,) * 3)
            key(b, f1, scale=(1, 1, 1) if on else (0.001,) * 3)
        # jejak kaki
        ps = (1, 1, 1) if scene.get("prints") else (0.001,) * 3
        key(env["prints"], f0, scale=ps)
        key(env["prints"], f1, scale=ps)
        # kentongan: posisi/ayun per scene
        kpiv, kent = env["kentongan_pivot"], env["kentongan"]
        mode = scene.get("kent", "hang")
        for f in range(f0, f1 + 1, 4):
            t = (f - 1) / FPS
            lt = t - t0
            if mode == "hang":
                key(kpiv, f, loc=(1.55, 1.55, 3.02), scale=(1, 1, 1),
                    rot=(0.16 * math.sin(lt * 2.6) * math.exp(-lt * 0.25), 0,
                         0.10 * math.sin(lt * 2.1 + 1.0) * math.exp(-lt * 0.25)))
                key(kent, f, loc=(0, 0, -1.05), rot=(0, 0, 0))
            elif mode == "gone":
                key(kpiv, f, scale=(0.001,) * 3)
            elif mode in ("shed", "shed_cat"):
                # tergeletak di mulut gudang, berayun pelan karena kucing
                key(kpiv, f, loc=(-3.05, 1.55, 0.62), scale=(1, 1, 1),
                    rot=(0, 0, 0.05 * math.sin(lt * 3.2)))
                key(kent, f, loc=(0, 0, 0), rot=(math.radians(88), 0, math.radians(18)))
            elif mode == "table":
                key(kpiv, f, loc=(-0.15, 2.95, 1.62), scale=(0.92,) * 3, rot=(0, 0, 0))
                key(kent, f, loc=(0, 0, -0.55), rot=(0, 0, 0))
        # kucing
        catpos = scene.get("cat")
        for f in range(f0, f1 + 1, 4):
            t = (f - 1) / FPS
            if catpos:
                breathe = 1.0 + 0.03 * math.sin(t * 2.4)
                key(cat["root"], f, loc=catpos, scale=(breathe, breathe, 1.0),
                    rot=(0, 0, math.radians(8 * math.sin(t * 0.7))))
                key(cat["head"], f, rot=(0.06 * math.sin(t * 1.8), 0,
                                         0.08 * math.sin(t * 1.1)))
            else:
                key(cat["root"], f, scale=(0.001,) * 3)
        # stiker + payung mengikuti Nadia
        nadia = scene["chars"].get("Nadia")
        for obj, flag, off in ((env["sticker"], "sticker", (0, -0.42, 0.95)),
                               (env["umbrella"], "umbrella", (0.62, 0.10, 0.95))):
            if scene.get(flag) and nadia:
                nx, ny = nadia[0], nadia[1]
                sc = chars["Nadia"]["scale"]
                key(obj, f0, loc=(nx + off[0] * sc, ny + off[1], off[2] * sc),
                    scale=(1, 1, 1), rot=(0, 0, math.radians(nadia[2])))
                key(obj, f1, loc=(nx + off[0] * sc, ny + off[1], off[2] * sc),
                    scale=(1, 1, 1), rot=(0, 0, math.radians(nadia[2])))
            else:
                key(obj, f0, scale=(0.001,) * 3)
                key(obj, f1, scale=(0.001,) * 3)
        # karakter
        for name, ch in chars.items():
            state = scene["chars"].get(name)
            if not state:
                key(ch["root"], f0, scale=(0.001,) * 3)
                key(ch["root"], f1, scale=(0.001,) * 3)
                continue
            x, y, face, gesture = state
            key(ch["root"], f0, loc=(x, y, 0), scale=(ch["scale"],) * 3,
                rot=(0, 0, math.radians(face)))
            key(ch["root"], f1, loc=(x, y, 0), scale=(ch["scale"],) * 3,
                rot=(0, 0, math.radians(face)))
            for f in range(f0, f1 + 1, 3):
                t = (f - 1) / FPS
                arm_l, arm_r, tilt, nod, bob, lean = gesture_pose(
                    gesture, t, phases[name])
                key(ch["body"], f, loc=(0, 0, bob), rot=(lean, 0, 0.02 * math.sin(t * 2.0 + phases[name])))
                key(ch["arms"]["L"], f, rot=arm_l)
                key(ch["arms"]["R"], f, rot=arm_r)
                key(ch["head"], f, rot=(nod, 0.10 * math.sin(t * 1.6 + phases[name]), tilt))
                # kedip tiap ~3,4 dtk
                blink = 0.12 if (t + phases[name]) % 3.4 < 0.11 else 1.0
                for e in ch["eyes"]:
                    key(e, f, scale=(1, 1, blink))
                # mulut: narator bicara terus, lain sesekali
                if name == "Rian" or gesture in ("confess", "hold", "calm"):
                    m = 0.55 + 0.75 * abs(math.sin(t * 9.0 + phases[name])) \
                        * (0.6 + 0.4 * math.sin(t * 2.3))
                else:
                    m = 0.45
                key(ch["mouth"], f, scale=(1, 1, m))
        # kamera: hard cut + push-in pelan
        (tx, ty, tz), dist = scene["cam"]
        dist *= 1.30  # pull-back: signage & karakter tidak terpotong
        for f, d in ((f0, dist), (f1, dist * 0.92)):
            loc = Vector((tx + 0.35, ty - d, tz + 0.55))
            direction = Vector((tx, ty, tz)) - loc
            rot = direction.to_track_quat("-Z", "Y").to_euler()
            key(cam, f, loc=tuple(loc), rot=tuple(rot))
    # interpolasi: CONSTANT untuk lompatan antar-scene ditangani keyframe rapat;
    # sisanya bezier halus default.
    return total_frames

def add_title():
    """Judul besar 3D di pembuka, melayang di depan pos ronda, hilang scene 2."""
    grp = empty("Title", (0, -0.2, 3.45))
    text_obj("title1", "KENTONGAN", (0, 0, 0.30), 0.40,
             mat("title_cream", "#fff0cd", rough=0.4, emission="#ffdf9e", estr=0.35), grp)
    text_obj("title2", "BIRU", (0, 0, -0.22), 0.48,
             mat("title_blue", "#5db2ff", rough=0.4, emission="#3d9bff", estr=0.4), grp)
    f_end = int(round(DURATIONS[0] * FPS))
    key(grp, 1, loc=(0, -0.2, 3.1), scale=(0.001,) * 3)
    key(grp, 10, loc=(0, -0.2, 3.45), scale=(1, 1, 1))
    key(grp, max(11, f_end - 14), loc=(0, -0.2, 3.50), scale=(1, 1, 1))
    key(grp, f_end, loc=(0, -0.2, 3.85), scale=(0.001,) * 3)
    key(grp, f_end + 2, scale=(0.001,) * 3)

# ---------------------------------------------------------------- main
def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--out-dir", default="/content/frames")
    ap.add_argument("--samples", type=int, default=32)
    ap.add_argument("--resolution-percent", type=int, default=100)
    ap.add_argument("--frame-start", type=int, default=1)
    ap.add_argument("--frame-end", type=int, default=0)
    ap.add_argument("--still", default="", help="daftar frame pisah koma")
    ap.add_argument("--denoise", type=int, default=1, help="1=OIDN, 0=tanpa denoise")
    ap.add_argument("--width", type=int, default=720)
    ap.add_argument("--height", type=int, default=1280)
    args = ap.parse_args(argv)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    chars = {
        "Rian": make_character("Rian", "#e8b93a", "#6e4a2e", "#f4f1e8", kind="rian"),
        "Nadia": make_character("Nadia", "#1f8a7d", "#2e3a5e", "#c93a30",
                                skin="#d18a52", scale=0.78, kind="nadia"),
        "Mbah": make_character("Mbah", "#7a4a28", "#3f5e3a", "#4a3626",
                               skin="#a86a3e", scale=0.94, kind="mbah"),
        "Bimo": make_character("Bimo", "#64788e", "#2c2c30", "#2e7fd9",
                               skin="#bd7743", scale=1.02, kind="bimo"),
    }
    # kuas cat di tangan kanan Rian
    brush = empty("Brush", (0, 0, 0), parent=chars["Rian"]["arms"]["R"])
    cyl("brush_handle", (0.05, -0.05, -0.62), 0.028, 0.34,
        mat("wood", "#7a5230", rough=0.8), brush, rot=(0.5, 0, 0))
    rbox("brush_tip", (0.05, -0.13, -0.80), (0.11, 0.05, 0.14),
         mat("kentongan_blue", "#2e7fd9", rough=0.35), brush, 0.02, rot=(0.5, 0, 0))
    # tongkat Mbah Wiryo
    cane = empty("Cane", (0, 0, 0), parent=chars["Mbah"]["arms"]["L"])
    cyl("cane_stick", (-0.05, -0.02, -0.85), 0.03, 0.95,
        mat("wood_dark", "#5a3b22", rough=0.85), cane)

    cat = make_cat()
    env = build_environment()
    lights = build_lights()

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 38
    cam_data.dof.use_dof = True
    cam_data.dof.focus_distance = 5.2
    cam_data.dof.aperture_fstop = 5.6
    cam = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam)
    scene.camera = cam

    total_frames = animate(chars, cat, env, lights, cam)
    add_title()

    # render settings: Cycles GPU
    scene.render.engine = "CYCLES"
    scene.cycles.device = "GPU"
    scene.cycles.samples = args.samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.10
    scene.cycles.use_denoising = bool(args.denoise)
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.denoising_prefilter = "FAST"
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 0
    scene.cycles.volume_bounces = 0
    scene.cycles.transparent_max_bounces = 4
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.cycles.use_persistent_data = True
    scene.render.use_persistent_data = True
    scene.render.resolution_x = args.width
    scene.render.resolution_y = args.height
    scene.render.resolution_percentage = args.resolution_percent
    scene.render.fps = FPS
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.frame_start = 1
    scene.frame_end = total_frames

    prefs = bpy.context.preferences.addons["cycles"].preferences
    for backend in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type in ("OPTIX", "CUDA")]
            if gpus:
                for d in prefs.devices:
                    d.use = d.type in ("OPTIX", "CUDA")
                print("CYCLES_BACKEND", backend, [d.name for d in gpus], flush=True)
                break
        except Exception as exc:
            print("backend", backend, "gagal:", exc, flush=True)

    os.makedirs(args.out_dir, exist_ok=True)
    if args.still:
        for fr in [int(x) for x in args.still.split(",") if x.strip()]:
            scene.frame_set(fr)
            scene.render.filepath = os.path.join(args.out_dir, f"still_{fr:04d}.png")
            bpy.ops.render.render(write_still=True)
            print("STILL_OK", fr, flush=True)
        return
    scene.frame_start = max(1, args.frame_start)
    scene.frame_end = args.frame_end or total_frames
    scene.render.filepath = os.path.join(args.out_dir, "frame_")
    scene.render.use_file_extension = True
    print(f"RENDER {scene.frame_start}-{scene.frame_end} "
          f"{args.width}x{args.height}@{args.resolution_percent}% "
          f"samples={args.samples}", flush=True)
    bpy.ops.render.render(animation=True)
    print("RENDER_DONE", flush=True)

if __name__ == "__main__":
    main()
