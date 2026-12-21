import argparse
import math
import os
import sys

import bpy


def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    p = argparse.ArgumentParser(description="Render a simple 3-second Blender cube animation")
    p.add_argument("--out", default="out/blender-cube.mp4", help="Output .mp4 path")
    p.add_argument("--duration", type=float, default=3.0, help="Duration in seconds")
    p.add_argument("--fps", type=int, default=30, help="Frames per second")
    p.add_argument("--resolution", type=int, default=720, help="Square output resolution")
    return p.parse_args(argv)


def clean_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup_scene(duration, fps, resolution):
    scene = bpy.context.scene
    engine_items = bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys()
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engine_items else "BLENDER_EEVEE"
    scene.render.fps = fps
    scene.frame_start = 1
    scene.frame_end = max(2, int(duration * fps))
    scene.render.resolution_x = resolution
    scene.render.resolution_y = resolution
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "FFMPEG"
    scene.render.ffmpeg.format = "MPEG4"
    scene.render.ffmpeg.codec = "H264"
    scene.render.ffmpeg.constant_rate_factor = "MEDIUM"
    scene.render.ffmpeg.ffmpeg_preset = "GOOD"
    scene.render.ffmpeg.gopsize = fps
    scene.render.filepath = ""
    scene.render.film_transparent = False

    world = bpy.data.worlds.new("World")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.06, 0.09, 0.16, 1.0)
        bg.inputs[1].default_value = 1.0
    return scene


def add_material(name, color):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = color
        bsdf.inputs["Roughness"].default_value = 0.35
        bsdf.inputs["Metallic"].default_value = 0.1
    return mat


def make_cube(scene):
    bpy.ops.mesh.primitive_cube_add(size=2, location=(0, 0, 1))
    cube = bpy.context.active_object
    cube.name = "AnimCube"
    mat = add_material("CubeMat", (0.95, 0.35, 0.35, 1.0))
    if cube.data.materials:
        cube.data.materials[0] = mat
    else:
        cube.data.materials.append(mat)
    try:
        bevel = cube.modifiers.new(name="Bevel", type='BEVEL')
        bevel.width = 0.06
        bevel.segments = 2
    except Exception:
        pass

    start = scene.frame_start
    end = scene.frame_end
    mid = (start + end) // 2

    cube.rotation_euler = (math.radians(20), math.radians(20), 0.0)
    cube.location = (0, 0, 1.0)
    cube.keyframe_insert(data_path="rotation_euler", frame=start)
    cube.keyframe_insert(data_path="location", frame=start)

    cube.rotation_euler = (math.radians(20), math.radians(200), math.radians(180))
    cube.location = (0, 0, 1.25)
    cube.keyframe_insert(data_path="rotation_euler", frame=mid)
    cube.keyframe_insert(data_path="location", frame=mid)

    cube.rotation_euler = (math.radians(20), math.radians(380), math.radians(360))
    cube.location = (0, 0, 1.0)
    cube.keyframe_insert(data_path="rotation_euler", frame=end)
    cube.keyframe_insert(data_path="location", frame=end)

    for fcurve in cube.animation_data.action.fcurves:
        for kp in fcurve.keyframe_points:
            kp.interpolation = 'BEZIER'
    return cube


def make_floor():
    bpy.ops.mesh.primitive_plane_add(size=20, location=(0, 0, 0))
    floor = bpy.context.active_object
    floor.name = "Floor"
    mat = add_material("FloorMat", (0.12, 0.16, 0.22, 1.0))
    floor.data.materials.append(mat)
    return floor


def make_camera():
    bpy.ops.object.camera_add(location=(4.8, -4.8, 3.5), rotation=(math.radians(65), 0, math.radians(45)))
    cam = bpy.context.active_object
    cam.name = "Camera"
    bpy.context.scene.camera = cam
    return cam


def make_lights():
    bpy.ops.object.light_add(type='SUN', location=(3, -2, 6))
    sun = bpy.context.active_object
    sun.data.energy = 3.0
    sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(25))

    bpy.ops.object.light_add(type='AREA', location=(-3, 3, 4))
    area = bpy.context.active_object
    area.data.energy = 300
    area.data.size = 3
    area.rotation_euler = (math.radians(70), 0, math.radians(-35))


def main():
    args = parse_args()
    clean_scene()
    scene = setup_scene(args.duration, args.fps, args.resolution)
    make_floor()
    make_cube(scene)
    make_camera()
    make_lights()

    out = os.path.abspath(args.out)
    out_dir = os.path.dirname(out)
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)

    scene.render.filepath = out
    print(f"Rendering to: {out}")
    print(f"Frames: {scene.frame_start}-{scene.frame_end} @ {scene.render.fps}fps")
    bpy.ops.render.render(animation=True)
    print("Render complete")


if __name__ == "__main__":
    main()
