# Материалы, студийный свет, камера (как в three.js: pos 0,0,12.5, fov 32 по вертикали), Cycles, прозрачный фон.
import bpy, math


def mat_gold():
    m = bpy.data.materials.get('Gold') or bpy.data.materials.new('Gold')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    b.inputs['Base Color'].default_value = (0.90, 0.56, 0.16, 1)  # ~#F3C66E в линейном
    b.inputs['Metallic'].default_value = 1.0
    try:
        b.inputs['Specular Tint'].default_value = (1.0, 0.85, 0.55, 1)
    except Exception:
        pass
    # продольные риски: шум, растянутый вдоль оси X объекта
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (0.6, 260, 260)
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 3.0
    nz.inputs['Detail'].default_value = 6.0
    rmp = nt.nodes.new('ShaderNodeMapRange')
    rmp.inputs['To Min'].default_value = 0.12
    rmp.inputs['To Max'].default_value = 0.20
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.04
    bump.inputs['Distance'].default_value = 0.0005
    L = nt.links
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    L.new(mp.outputs['Vector'], nz.inputs['Vector'])
    L.new(nz.outputs['Fac'], rmp.inputs['Value'])
    L.new(rmp.outputs['Result'], b.inputs['Roughness'])
    L.new(nz.outputs['Fac'], bump.inputs['Height'])
    L.new(bump.outputs['Normal'], b.inputs['Normal'])
    L.new(b.outputs[0], out.inputs['Surface'])
    return m


def mat_rubber():
    m = bpy.data.materials.get('Rubber') or bpy.data.materials.new('Rubber')
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (0.80, 0.80, 0.78, 1)
    b.inputs['Roughness'].default_value = 0.45
    return m


def area(name, loc, size, power, rot_to=(0, 0, 0), shape='RECTANGLE', size_y=None, color=(1, 1, 1)):
    ob = bpy.data.objects.get(name)
    if ob is None:
        li = bpy.data.lights.new(name, 'AREA')
        ob = bpy.data.objects.new(name, li)
        bpy.context.scene.collection.objects.link(ob)
    li = ob.data
    li.shape = shape
    li.size = size
    if size_y:
        li.size_y = size_y
    li.energy = power
    li.color = color
    ob.location = loc
    # направить на точку rot_to
    from mathutils import Vector
    d = Vector(rot_to) - Vector(loc)
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    ob.visible_camera = False
    return ob


def setup():
    sc = bpy.context.scene
    g, r = mat_gold(), mat_rubber()
    for n in ('Half_A', 'Half_B', 'Screw'):
        o = bpy.data.objects[n]
        o.data.materials.clear(); o.data.materials.append(g)
    for n in ('Insert_A', 'Insert_B'):
        o = bpy.data.objects[n]
        o.data.materials.clear(); o.data.materials.append(r)
    for n in ('Light',):
        o = bpy.data.objects.get(n)
        if o: bpy.data.objects.remove(o)
    # большой софтбокс сверху-спереди, стрипы по бокам, контровой сзади-сверху
    area('Key_Softbox', (1.5, 6.0, 7.0), 6.0, 2500, (0.5, 0, 0), size_y=3.0)
    area('Fill_Front', (-2.0, -5.0, 9.0), 4.0, 600, (0, 0, 0), size_y=2.0)
    area('Strip_L', (-8.0, 1.0, 3.0), 0.6, 1400, (0, 0, 0), size_y=8.0)
    area('Strip_R', (8.5, -1.0, 3.5), 0.6, 1400, (0, 0, 0), size_y=8.0)
    area('Top_Strip', (0.5, 2.5, 9.0), 10.0, 900, (0.5, 0, 0), size_y=0.5)
    # мир: тёмная студия (в отражениях — почти чёрный), фон в кадре прозрачный
    w = sc.world or bpy.data.worlds.new('World')
    sc.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = (0.012, 0.011, 0.010, 1)
    bg.inputs['Strength'].default_value = 1.0
    # камера как в three.js
    cam = bpy.data.objects.get('Camera')
    cam.location = (0, 0, 12.5)
    cam.rotation_euler = (0, 0, 0)
    cam.data.sensor_fit = 'VERTICAL'
    cam.data.angle_y = math.radians(32)
    cam.data.clip_start = 0.05
    sc.camera = cam
    try:
        sc.render.engine = 'CYCLES'
    except TypeError as e:
        print(e)
    sc.cycles.samples = 96
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
    sc.render.fps = 30
    sc.view_settings.view_transform = 'AgX'
    try:
        sc.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        pass
    # GPU, если есть
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI'):
        try:
            prefs.compute_device_type = t
            devs = prefs.get_devices_for_type(t)
            if any(d.type != 'CPU' for d in devs):
                for d in devs: d.use = True
                sc.cycles.device = 'GPU'
                print('GPU', t)
                break
        except Exception:
            pass
    else:
        prefs.compute_device_type = 'NONE'
        print('CPU only')


setup()
