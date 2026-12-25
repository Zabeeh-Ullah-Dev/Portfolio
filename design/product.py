import bpy as b, math as m, sys, os
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1 :]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
output = os.path.join(root, "design", "renders")
os.makedirs(output, exist_ok=True)
for n in map(int, args[1:]):
    b.ops.wm.read_factory_settings(use_empty=True)
    sc = b.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.samples = 18 if args[0] == "final" else 3
    sc.cycles.max_bounces = 2
    sc.cycles.use_denoising = False
    sc.cycles.sample_clamp_indirect = 1.5
    sc.render.resolution_x = 1600
    sc.render.resolution_y = 1000
    sc.render.resolution_percentage = 85 if args[0] == "final" else 34
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    w = b.data.worlds.new("studio")
    sc.world = w
    w.color = (0.095, 0.095, 0.105)

    def mat(col, metal=0, r=0.33):
        x = b.data.materials.new("m")
        x.use_nodes = True
        bs = x.node_tree.nodes["Principled BSDF"]
        bs.inputs["Base Color"].default_value = (*col, 1)
        bs.inputs["Metallic"].default_value = metal
        bs.inputs["Roughness"].default_value = r
        return x

    col = [
        (1, 0.153, 0.018),
        (0.018, 0.15, 0.78),
        (0.48, 0.71, 0.021),
        (0.32, 0.18, 0.86),
        (0.015, 0.49, 0.28),
    ][n]
    accent = mat(col, 0.32)
    black = mat((0.009, 0.009, 0.012), 0.34)
    silver = mat((0.23, 0.24, 0.27), 0.88, 0.23)
    key = mat((0.025, 0.025, 0.028), 0.27)
    wall = mat(
        [
            (0.22, 0.057, 0.014),
            (0.012, 0.028, 0.072),
            (0.044, 0.069, 0.017),
            (0.29, 0.23, 0.54),
            (0.016, 0.155, 0.104),
        ][n],
        0.3,
        0.48,
    )

    def group(pos, rot=(0, 0, 0), par=None):
        o = b.data.objects.new("pivot", None)
        sc.collection.objects.link(o)
        o.parent = par
        o.location = pos
        o.rotation_euler = rot
        return o

    def box(pos, size, material, r=0.01, parent=None):
        b.ops.mesh.primitive_cube_add()
        o = b.context.object
        o.dimensions = size
        b.ops.object.transform_apply(location=False, rotation=False, scale=True)
        o.parent = parent
        o.location = pos
        if r:
            u = o.modifiers.new("radius", "BEVEL")
            u.width = r
            u.segments = 5
            o.modifiers.new("normals", "WEIGHTED_NORMAL")
        o.data.materials.append(material)
        return o

    def aim(o, t):
        o.rotation_euler = (Vector(t) - o.location).to_track_quat("-Z", "Y").to_euler()

    def lamp(loc, power, width, c, target=(0, 0, 1)):
        b.ops.object.light_add(type="AREA", location=loc)
        o = b.context.object
        aim(o, target)
        l = o.data
        l.energy = power
        l.shape = "RECTANGLE"
        l.size = width
        l.size_y = 1
        l.color = c

    def display(parent, name, W, H):
        b.ops.mesh.primitive_plane_add(size=1)
        o = b.context.object
        o.parent = parent
        o.location = (0, -0.074, H / 2 + 0.115)
        o.rotation_euler[0] = m.pi / 2
        o.scale = (W, H, 1)
        x = mat((0, 0, 0))
        tree = x.node_tree
        pic = tree.nodes.new("ShaderNodeTexImage")
        pic.image = b.data.images.load(
            os.path.join(root, "frontend", "public", name + ".webp")
        )
        em = tree.nodes.new("ShaderNodeEmission")
        em.inputs[1].default_value = 1.4 if n in [1, 2] else 2.4
        tree.links.new(pic.outputs[0], em.inputs[0])
        tree.links.new(em.outputs[0], tree.nodes.get("Material Output").inputs[0])
        o.data.materials.append(x)

    b.ops.object.camera_add(
        location=([-0.55, 0.32, 0, 0.48, -0.5][n], -12, [3.72, 4.7, 3.96, 4.1, 3.6][n])
    )
    cam = b.context.object
    sc.camera = cam
    cam.data.lens = [48, 46, 46, 47, 49][n]
    aim(cam, (0, -0.72, 1.5))
    a = [-13, 16, -12, 12, -16][n]
    base = group((-0.46 if n == 2 else 0, 0.12, 0), (0, 0, m.radians(a)))
    box((0, -1.46, 0.094), (4.88, 3.04, 0.17), silver, 0.08, base)
    box((0, -1.46, 0.173), (4.84, 3.02, 0.035), silver, 0.014, base)
    box((0, -2.35, 0.19), (1.86, 0.975, 0.012), key, 0.005, base)
    box((0, -2.35, 0.196), (1.84, 0.955, 0.01), silver, 0.005, base)
    box((0, -0.97, 0.193), (4.29, 1.675, 0.025), black, 0.01, base)
    for j in range(6):
        for k in range(15):
            if j == 5 and 5 <= k <= 9:
                continue
            box(
                ((k - 7) * 0.282, -0.27 - j * 0.275, 0.22),
                (0.257, 0.247, 0.052),
                key,
                0.025,
                base,
            )
    box((0, -1.645, 0.22), (1.61, 0.247, 0.052), key, 0.024, base)
    size = 3.17 if n == 0 else 2.98
    lid = group((0, 0, 0.175), (-0.204, 0, 0), base)
    box((0, 0, size / 2 + 0.09), (4.88, 0.11, size + 0.18), silver, 0.054, lid)
    box((0, -0.053, size / 2 + 0.09), (4.85, 0.024, size + 0.16), black, 0.011, lid)
    display(lid, ["study", "viz", "project2", "project3", "dash"][n], 4.70, size)
    if n == 2:
        phone = group((2.31, -2.3, 0), (-0.122, 0, 0.149))
        box((0, 0, 1.154), (1.094, 0.143, 2.308), silver, 0.071, phone)
        box((0, -0.04, 1.154), (1.068, 0.05, 2.29), black, 0.025, phone)
        display(phone, "mobile2", 0.98, 2.12)
    box((0, -1, -0.21), (13, 6, 0.42), black if n in [1, 2] else wall, 0.08)
    box((0, 4, 2), (30, 0.1, 17), wall)
    for k in range(-26, 27):
        o = box(
            (k * 0.42, 3.7, 2),
            (0.38 if n != 1 else 0.095, 0.38, 13),
            accent if n in [0, 3] else wall,
            0.06,
        )
        o.rotation_euler[1] = [0.55, -0.48, 0, 0.77, 0.24][n]
        o.rotation_euler[2] = 0.34
    if n in [1, 2, 4]:
        b.ops.mesh.primitive_torus_add(
            major_radius=[0, 3.1, 3.75, 0, 3][n],
            minor_radius=0.18 if n == 1 else 0.58,
            major_segments=120,
            minor_segments=40,
            location=(1 if n == 2 else -1, 2.25, 0.95),
            rotation=(1.57, 0, 0),
        )
        b.context.object.data.materials.append(accent)
    lamp((-4, -4, 6), 300, 5, (0.95, 0.94, 1))
    lamp((3, -2, 4), 180, 3, (1, 0.91, 0.85))
    lamp((4, 1.8, 4), 890, 4, col)
    lamp((-3, 1.9, 2), 280, 3, col, (-3, 4, 2))
    lamp((2, 1.4, 2), 330, 2, col, (3, 4, 3))
    sc.render.filepath = os.path.join(output, "real%d.png" % n)
    b.ops.render.render(write_still=True)
