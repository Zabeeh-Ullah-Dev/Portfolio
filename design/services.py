import os

output = os.path.join(os.path.dirname(os.path.abspath(__file__)), "renders")
os.makedirs(output, exist_ok=True)
import bpy as b, math as m
from mathutils import Vector

sc = b.context.scene
b.ops.object.select_all(action="SELECT")
b.ops.object.delete()
sc.render.engine = "CYCLES"
sc.cycles.samples = 18
sc.cycles.use_denoising = False
sc.cycles.max_bounces = 4
sc.render.resolution_x = 1000
sc.render.resolution_y = 870
sc.render.resolution_percentage = 100
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"
sc.world.node_tree.nodes["Background"].inputs[0].default_value = (0.12, 0.12, 0.13, 1)


def mat(n, col, metal, r):
    x = b.data.materials.new(n)
    x.use_nodes = True
    bs = x.node_tree.nodes["Principled BSDF"]
    bs.inputs["Base Color"].default_value = (*col, 1)
    bs.inputs["Metallic"].default_value = metal
    bs.inputs["Roughness"].default_value = r
    return x


orange = mat("vermilion", (1, 0.077, 0.012), 0.44, 0.25)
black = mat("graphite", (0.035, 0.037, 0.041), 0.76, 0.25)
chrome = mat("brushed", (0.46, 0.47, 0.5), 0.94, 0.23)
floor = mat("floor", (0.013, 0.013, 0.014), 0.28, 0.42)


def aim(o, t):
    o.rotation_euler = (Vector(t) - o.location).to_track_quat("-Z", "Y").to_euler()


b.ops.object.camera_add(location=(6, -9, 6.8))
cam = b.context.object
sc.camera = cam
cam.data.type = "ORTHO"
aim(cam, (0, 0, 1.3))


def lamp(loc, energy, size, c):
    b.ops.object.light_add(type="AREA", location=loc)
    l = b.context.object
    aim(l, (0, 0, 1))
    l.data.energy = energy
    l.data.shape = "RECTANGLE"
    l.data.size = size
    l.data.size_y = size * 0.42
    l.data.color = c


lamp((-4, -5, 7), 820, 5, (1, 0.94, 0.87))
lamp((1, 4, 5), 1060, 4, (1, 0.96, 0.94))
lamp((4, -2, 3), 370, 3, (1, 0.42, 0.18))
b.ops.mesh.primitive_plane_add(size=200)
b.context.object.data.materials.append(floor)
objs = []


def box(x, y, z, w, d, h, material, bev=0.04, rot=(0, 0, 0)):
    b.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    a = b.context.object
    a.dimensions = (w, d, h)
    b.ops.object.transform_apply(location=False, rotation=False, scale=True)
    a.rotation_euler = rot
    mod = a.modifiers.new("soft", "BEVEL")
    mod.width = bev
    mod.segments = 5
    a.modifiers.new("normal", "WEIGHTED_NORMAL")
    a.data.materials.append(material)
    objs.append(a)


def render(i, size, cz):
    cam.data.ortho_scale = size
    aim(cam, (0, 0, cz))
    sc.render.filepath = os.path.join(output, "art%d.png" % i)
    b.ops.render.render(write_still=True)
    for a in objs:
        b.data.objects.remove(a, do_unlink=True)
    objs.clear()


for i in range(19):
    a = i * 0.079
    box(
        0,
        0,
        0.07 + i * 0.13,
        2.95,
        2.3,
        0.102,
        (
            orange
            if i in (18, 17, 16, 15, 14, 13, 12, 11, 10)
            else chrome if i == 9 else black
        ),
        0.034,
        (0, 0, a - 0.36),
    )
render(0, 6.1, 1.19)
for x in range(-1, 2):
    for y in range(-1, 2):
        for z in range(3):
            k = (x == 1) + (y == -1) + (z == 2)
            box(
                x,
                y,
                z + 0.48 + (0.51 if k == 3 else 0),
                0.94,
                0.94,
                0.94,
                orange if k >= 2 else chrome if (x + y + z) % 4 == 1 else black,
                0.095,
            )
render(1, 6.65, 1.62)
for i in range(11):
    for j in range(9):
        h = 0.15 + 2.9 * (0.5 + 0.5 * m.cos(i * 0.55 + j * 0.48 - 5)) * (
            0.22 + 0.78 * i / 10
        )
        box(
            (i - 5) * 0.335,
            (j - 4) * 0.335,
            h * 0.5,
            0.30,
            0.30,
            h,
            orange if h > 1.07 else chrome if h > 0.68 else black,
            0.025,
        )
render(2, 6.4, 1.12)
for i in range(3):
    b.ops.mesh.primitive_torus_add(
        major_radius=0.855,
        minor_radius=0.235,
        major_segments=96,
        minor_segments=32,
        location=((i - 1) * 1.13, 0, 0.93 + i * 0.32),
        rotation=(m.pi / 4 if i != 1 else -m.pi / 4, -0.22, 0),
    )
    a = b.context.object
    b.ops.object.shade_smooth()
    a.data.materials.append([black, orange, chrome][i])
    objs.append(a)
render(3, 5.85, 1.28)
for i in range(50):
    a = i * 2 * m.pi / 50
    box(
        1.28 * m.cos(a),
        1.28 * m.sin(a),
        1.07 + 0.32 * m.sin(a * 3),
        1.1,
        0.095,
        1.34,
        orange if i < 22 else chrome if i < 29 else black,
        0.035,
        (0.35, m.sin(2 * a) * 0.66, a),
    )
render(4, 6, 1.1)
