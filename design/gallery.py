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
    sc.cycles.samples = 42 if args[0] == "final" else 3
    sc.cycles.max_bounces = 2
    sc.cycles.use_denoising = False
    sc.cycles.sample_clamp_indirect = 1.5
    sc.render.resolution_x = 1600
    sc.render.resolution_y = 1000
    sc.render.resolution_percentage = 85 if args[0] == "final" else 25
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
        (0.02, 0.62, 0.39),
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
            (0.12, 0.34, 0.25),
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

    white = mat((0.75, 0.76, 0.73), 0.32)
    b.ops.object.camera_add(location=(0, -12, [4.6, 3.3, 3.7, 5, 3][n]))
    cam = b.context.object
    sc.camera = cam
    cam.data.lens = 51
    aim(cam, (0, 0, 2.35))

    def panel(pic, width, pos, rot, edge=black):
        im = b.data.images.load(
            os.path.join(root, "frontend", "public", pic + ".webp"), check_existing=True
        )
        h = width * im.size[1] / im.size[0]
        part = group(pos, rot)
        center = h / 2 + 0.115
        box((0, 0.035, center), (width + 0.21, 0.20, h + 0.23), silver, 0.095, part)
        box((0, -0.05, center), (width + 0.174, 0.042, h + 0.185), edge, 0.02, part)
        display(part, pic, width, h)

    def disc(z, r, h, finish):
        b.ops.mesh.primitive_cylinder_add(
            vertices=144, radius=r, depth=h, location=(0, 0, z)
        )
        o = b.context.object
        o.data.materials.append(finish)
        u = o.modifiers.new("radius", "BEVEL")
        u.width = 0.035
        u.segments = 4
        o.modifiers.new("normals", "WEIGHTED_NORMAL")

    box((0, 5, 2), (40, 0.1, 24), white if n in (3, 4) else wall)
    box((0, 0, -0.18), (30, 30, 0.36), [wall, black, wall, white, white][n])
    if n == 0:
        disc(0.13, 3.42, 0.26, accent)
        disc(0.27, 3.31, 0.08, silver)
        disc(0.33, 3.26, 0.07, wall)
        for i in range(3):
            b.ops.mesh.primitive_torus_add(
                major_radius=3.6 + i * 0.63,
                minor_radius=0.27,
                major_segments=150,
                minor_segments=32,
                location=(-0.6, 2.6, 1.65),
                rotation=(1.57, 0, 0),
            )
            b.context.object.data.materials.append(accent)
        panel("study", 5.64, (0, -0.26, 0.61), (-0.19, -0.045, -0.27), white)
    elif n == 1:
        for j in range(23):
            box(((j - 11) * 0.62, 3.6, 2), (0.52, 0.5, 13), wall, 0.04).rotation_euler[
                1
            ] = -0.55
            box(((j - 11) * 0.62, 3.35, 2), (0.038, 0.035, 13), accent).rotation_euler[
                1
            ] = -0.55
        for j in range(4):
            box(
                (0, 0.2, 0.07 + j * 0.126),
                (7.2 - 0.3 * j, 3.1 - 0.3 * j, 0.115),
                accent if j == 2 else black,
                0.045,
            )
        panel("code", 4.95, (-1.23, 0.41, 1.35), (-0.18, 0, 0.24))
        panel("viz", 4.92, (1.03, -0.66, 0.55), (-0.12, 0, -0.22))
    elif n == 2:
        box((-0.7, 0.5, 0.32), (6.35, 2.98, 0.64), key, 0.04).rotation_euler[2] = 0.21
        for j in range(32):
            box(((j - 16) * 0.4, 3.55, 2), (0.3, 0.78, 10), wall, 0.045).rotation_euler[
                2
            ] = 0.66
        panel("project2", 5.65, (-0.67, 0, 0.64), (-0.1, 0, 0.21))
        disc(0.15, 3.72, 0.3, black)
        panel("mobile2", 1.32, (2.42, -1.44, 0.47), (-0.13, 0, -0.22))
    elif n == 3:
        for j in range(19):
            h = 0.12 + (j / 6) ** 2
            box(
                ((j - 9) * 0.75, 3, h / 2),
                (0.735, 3, h),
                white if j % 4 else accent,
                0.04,
            )
        panel("project3", 5.62, (0.43, -0.3, 0.59), (-0.26, 0.075, -0.24), white)
        panel("split", 1.54, (-2.21, -1.46, 0.53), (-0.16, -0.1, 0.26), white)
    else:
        for i in range(5):
            box((0, 1.6, 0.07 + i * 0.14), (13, 7.2 - i * 0.88, 0.14), white, 0.015)
        for i in [-1, 1]:
            for j in range(4):
                box(
                    ((3.66 + j * 0.85) * i, 2, 3), (0.48, 3.7, 10), white, 0.065
                ).rotation_euler[2] = (i * 0.39)
        box((0, 4, 3), (6.2, 0.3, 8), accent)
        panel("project4", 5.9, (0, 0, 0.70), (-0.078, 0, 0))
    lamp((-4, -4, 6), 460, 5, (0.98, 0.94, 1))
    lamp((3, -2, 4), 210, 3, (1, 0.92, 0.85))
    lamp((4, 1.8, 6), 940, 4, col)
    lamp((-3, 1.9, 2), 480, 3, col, (-3, 4, 2))
    lamp((2, 1.4, 2), 330, 2, col, (3, 4, 3))
    sc.render.filepath = os.path.join(output, "stage%d.png" % n)
    b.ops.render.render(write_still=True)
    if args[0] == "final":
        import subprocess

        for tag, width in [("stage", 1360), ("thumb", 328)]:
            path = os.path.join(
                root, "frontend", "public", "studio", tag + str(n) + ".webp"
            )
            subprocess.run(
                [
                    "convert",
                    sc.render.filepath,
                    "-resize",
                    str(width),
                    "-quality",
                    "90",
                    path,
                ],
                check=True,
            )
