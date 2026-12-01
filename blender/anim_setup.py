# Анимация ножниц: перенос pose() из src/three/ScissorsCut.tsx (SNAP=26, FLY_AT=29, FLY_DUR=12, CUT_DUR=44).
# Кадр Blender = локальный кадр l (0..43).
import bpy, math

SNAP = 26
FLY_AT = SNAP + 3
FLY_DUR = 12
CUT_DUR = FLY_AT + FLY_DUR + 3
REST_POS = (-0.45, -0.3, 0)
REST_ROT = (0.22, 0.16, 0)


def c01(x): return min(1, max(0, x))
def expoOut(t): return 1 if t >= 1 else 1 - 2 ** (-10 * t)
def expoIn(t): return 0 if t <= 0 else 2 ** (10 * t - 10)
def lerp(a, b, t): return a + (b - a) * t


def pose(l):
    e = expoOut(c01(l / 12))
    op = 0.2 + 0.6 * expoOut(c01((l - 2) / 10)) if l < 17 else 0.8 * (1 - expoIn(c01((l - 17) / (SNAP - 17))))
    kick = math.exp(-(l - SNAP) / 3) * math.sin((l - SNAP) * 1.1) if l >= SNAP else 0
    turn = expoOut(c01((l - FLY_AT) / 8))
    fly = c01((l - FLY_AT) / FLY_DUR) ** 2.2
    pos = (lerp(REST_POS[0] - (1 - e) * 13, -1.2, fly), lerp(REST_POS[1] + (1 - e) * 0.4, 0.25, fly), kick * 0.15 + fly * 11.6)
    rot = (REST_ROT[0] + (1 - e) * 0.3 + kick * 0.03, REST_ROT[1] - (1 - e) * 0.5 - turn * 0.35, (1 - e) * 0.08 + turn * 0.12)
    return pos, rot, (0 if l >= SNAP else op), fly


def setup():
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 0, CUT_DUR - 1
    root = bpy.data.objects['Scissors']
    A, B = bpy.data.objects['Half_A'], bpy.data.objects['Half_B']
    root.rotation_mode = 'ZYX'
    for o in (root, A, B):
        o.animation_data_clear()
    sc.animation_data_clear()
    for l in range(CUT_DUR):
        pos, rot, op, fly = pose(l)
        ang = math.radians(1 + op * 31)
        root.location = pos
        root.rotation_euler = rot
        A.rotation_euler = (0, 0, ang / 2)
        B.rotation_euler = (math.pi, 0, -ang / 2)
        sc.view_settings.exposure = math.log2((1.15 + fly * 0.6) / 1.15)
        root.keyframe_insert('location', frame=l)
        root.keyframe_insert('rotation_euler', frame=l)
        A.keyframe_insert('rotation_euler', frame=l)
        B.keyframe_insert('rotation_euler', frame=l)
        sc.view_settings.keyframe_insert('exposure', frame=l)
    # линейная интерполяция между покадровыми ключами (для размытия движения)
    for o in (root, A, B, sc):
        ad = o.animation_data
        if not ad or not ad.action:
            continue
        try:
            curves = ad.action.fcurves
        except AttributeError:
            curves = [fc for layer in ad.action.layers for strip in layer.strips for bag in strip.channelbags for fc in bag.fcurves]
        for fc in curves:
            for k in fc.keyframe_points:
                k.interpolation = 'LINEAR'
    cam = bpy.data.objects['Camera']
    cam.location = (0, 0, 12.5)
    cam.rotation_euler = (0, 0, 0)
    sc.render.use_motion_blur = True
    sc.render.motion_blur_shutter = 0.5
    sc.render.resolution_percentage = 100
    sc.cycles.samples = 96
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.film_transparent = True
    sc.render.filepath = bpy.path.abspath('//frames/f_')
    print('frames', sc.frame_start, sc.frame_end)


setup()
