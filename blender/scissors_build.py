# Генератор позолоченных парикмахерских ножниц для промо Brass.
# Форма задаётся полем расстояний (SDF) в numpy -> openvdb -> полигоны.
# Единицы как в three.js-сцене промо: ось винта = начало координат, лезвие вдоль +X,
# остриё x=3.66, плоскость контакта половин z=0, камера смотрит вдоль -Z.
import bpy, bmesh, math
import numpy as np
import openvdb as vdb

VOX = 0.004
TIP = 3.66


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def ell(p, q, a, b):
    """приближённое расстояние до эллипса с полуосями a,b (сечение ободка)"""
    k0 = np.sqrt((p / a) ** 2 + (q / b) ** 2)
    k1 = np.sqrt((p / a ** 2) ** 2 + (q / b ** 2) ** 2) + 1e-9
    return k0 * (k0 - 1) / k1


def sstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def bezier(p0, p1, p2, n=160):
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * np.array(p0) + 2 * (1 - t) * t * np.array(p1) + t ** 2 * np.array(p2)


def polyline_dist(X, Y, pts):
    """расстояние в плоскости XY до ломаной и параметр t (0..1) ближайшей точки"""
    best = np.full(X.shape, 1e9, np.float32)
    bt = np.zeros(X.shape, np.float32)
    n = len(pts) - 1
    for i in range(n):
        ax, ay = pts[i]
        bx, by = pts[i + 1]
        dx, dy = bx - ax, by - ay
        L2 = dx * dx + dy * dy
        s = np.clip(((X - ax) * dx + (Y - ay) * dy) / L2, 0, 1)
        d = np.hypot(X - ax - s * dx, Y - ay - s * dy)
        m = d < best
        best = np.where(m, d, best)
        bt = np.where(m, (i + s) / n, bt)
    return best, bt


def ring_radial(X, Y, cx, cy, rx, ry, rot=0.0):
    """знаковое расстояние в плоскости до осевой линии эллиптического кольца"""
    c, s = math.cos(rot), math.sin(rot)
    lx = (X - cx) * c + (Y - cy) * s
    ly = -(X - cx) * s + (Y - cy) * c
    q = np.sqrt((lx / rx) ** 2 + (ly / ry) ** 2) + 1e-9
    g = np.sqrt((lx / rx ** 2) ** 2 + (ly / ry ** 2) ** 2) / q + 1e-9
    return (q - 1) / g, np.arctan2(ly / ry, lx / rx)


# ------------------------------------------------------------------ параметры половин
HALVES = {
    # короткое кольцо (большой палец), половина спереди
    'A': dict(ring=(-2.02, -0.60, 0.47, 0.40, -0.12), shank=((-0.10, -0.10), (-0.85, -0.20)), tang=False),
    # длинное кольцо (пальцы) с упором, половина сзади
    'B': dict(ring=(-2.42, -0.60, 0.49, 0.41, 0.10), shank=((-0.10, -0.10), (-1.00, -0.20)), tang=True),
}
RING_A = 0.050   # полуширина ободка в плоскости (~2.4 мм полный)
RING_B = 0.060   # полутолщина ободка по Z
INS_GAP = 0.030


def blade_sdf(X, Y, Z):
    t = np.clip((X - 0.15) / (TIP - 0.15), 0, 1)
    W = (0.25 + 0.06 * sstep(0.0, 0.22, t) - 0.18 * t) * np.clip(1 - t ** 3.0, 0, 1) ** 0.85 + 1e-4
    ye = -0.03
    e = Y - ye                       # от режущей кромки внутрь
    u = np.clip(e / W, 0, 1)
    T = 0.086 - 0.064 * t            # толщина полотна
    z0 = 0.002
    zin = z0 + 0.007 * (1 - t) * 4 * u * (1 - u)     # вогнутая внутренняя сторона
    conv = T * np.power(np.sin(np.pi / 2 * np.minimum(u / 0.82, 1)), 0.75)  # выпуклая наружная
    fac = 0.0 + np.maximum(e, 0) * math.tan(math.radians(40))                         # узкая фаска заточки
    zout = z0 + np.maximum(0.007, np.minimum(conv, fac))
    d_in = zin - Z
    d_out = (Z - zout) * 0.85
    d_edge = ye - Y
    d_spine = Y - (ye + W)
    b = smax(d_out, d_spine, 0.022)          # скруглённая спинка
    b = np.maximum(b, d_in)
    b = np.maximum(b, d_edge)
    b = np.maximum(b, X - TIP)
    b = np.maximum(b, -X)
    return b


def boss_sdf(X, Y, Z, R=0.235, z0=0.002, z1=0.094, r=0.028):
    rad = np.hypot(X, Y)
    zc, h = (z0 + z1) / 2, (z1 - z0) / 2
    dx = rad - R + r
    dz = np.abs(Z - zc) - h + r
    return np.hypot(np.maximum(dx, 0), np.maximum(dz, 0)) + np.minimum(np.maximum(dx, dz), 0) - r


def half_sdf(X2, Y2, Z, p, inserts=False):
    cx, cy, rx, ry, rot = p['ring']
    rr, ang = ring_radial(X2, Y2, cx, cy, rx, ry, rot)
    rr = rr[..., None]
    if inserts:
        return ell(rr + RING_A + INS_GAP, Z, 0.036, 0.047)
    ring = ell(rr, Z, RING_A, RING_B)
    # точка крепления хвостовика на кольце (угол 40° по эллипсу)
    a = math.radians(42)
    c, s = math.cos(rot), math.sin(rot)
    lx, ly = rx * math.cos(a), ry * math.sin(a)
    attach = (cx + lx * c - ly * s, cy + lx * s + ly * c)
    p0, p1 = p['shank']
    pts = bezier(p0, p1, attach)
    dl, tt = polyline_dist(X2, Y2, pts)
    dl, tt = dl[..., None], tt[..., None]
    w = 0.105 - (0.105 - RING_A - 0.008) * sstep(0.0, 1.0, tt)
    h = 0.044 + (RING_B - 0.044) * sstep(0.2, 1.0, tt)
    zc = 0.048 * (1 - sstep(0.28, 0.92, tt))
    shank = ell(dl, Z - zc, w, h)
    m = smin(boss_sdf(X2[..., None], Y2[..., None], Z), blade_sdf(X2[..., None], Y2[..., None], Z), 0.05)
    m = smin(m, shank, 0.10)
    m = smin(m, ring, 0.07)
    if p['tang']:
        a0 = math.radians(238)
        lx, ly = rx * math.cos(a0), ry * math.sin(a0)
        s0 = np.array((cx + lx * c - ly * s, cy + lx * s + ly * c))
        tp = bezier(s0, s0 + (-0.02, -0.27), s0 + (-0.30, -0.39), 60)
        dl2, t2 = polyline_dist(X2, Y2, tp)
        dl2, t2 = dl2[..., None], t2[..., None]
        tang = ell(dl2, Z, 0.072 - 0.030 * t2, 0.060 - 0.016 * t2)
        end = tp[-1]
        ball = np.sqrt((X2[..., None] - end[0]) ** 2 + (Y2[..., None] - end[1]) ** 2 + Z ** 2) - 0.050
        tang = smin(tang, ball, 0.03)
        m = smin(m, tang, 0.07)
    # у оси и лезвия внутренняя сторона строго плоская (z >= 0.002)
    wclip = np.clip((X2[..., None] + 0.5) / 0.25, 0, 1)
    m = np.maximum(m, (0.002 - Z) - (1 - wclip) * 1.0)
    return m


def screw_sdf(X2, Y2, Z):
    X, Y = X2[..., None], Y2[..., None]
    rad = np.hypot(X, Y)
    disc = boss_sdf(X, Y, Z, R=0.150, z0=0.090, z1=0.108, r=0.006)
    dome = (np.sqrt((rad / 0.118) ** 2 + ((Z - 0.104) / 0.040) ** 2) - 1) * 0.04
    dome = np.maximum(dome, 0.100 - Z)
    m = smin(disc, dome, 0.008)
    # прорезь
    c, s = math.cos(0.6), math.sin(0.6)
    ly = -X * s + Y * c
    slot = np.maximum(np.abs(ly) - 0.011, 0.128 - Z)
    m = smax(m, -slot, 0.003)
    # гайка с обратной стороны
    nut = boss_sdf(X, Y, Z, R=0.135, z0=-0.104, z1=-0.090, r=0.006)
    return np.minimum(m, nut)


def build_mesh(name, fn, xr, yr, zr, vox=VOX):
    xs = np.arange(xr[0], xr[1], vox, dtype=np.float32)
    ys = np.arange(yr[0], yr[1], vox, dtype=np.float32)
    zs = np.arange(zr[0], zr[1], vox, dtype=np.float32)
    band = 3 * vox
    grid = vdb.FloatGrid(band)
    CH = 120
    for i0 in range(0, len(xs), CH):
        X2, Y2 = np.meshgrid(xs[i0:i0 + CH], ys, indexing='ij')
        d = fn(X2, Y2, zs[None, None, :]).astype(np.float32)
        d = np.clip(d, -band, band)
        grid.copyFromArray(np.ascontiguousarray(d), (i0, 0, 0), 0.0)
    pts, quads = grid.convertToQuads(0.0)
    pts = pts * vox + np.array([xr[0], yr[0], zr[0]], np.float32)
    me = bpy.data.meshes.get(name) or bpy.data.meshes.new(name)
    me.clear_geometry()
    me.vertices.add(len(pts))
    me.vertices.foreach_set('co', pts.ravel())
    me.loops.add(len(quads) * 4)
    me.loops.foreach_set('vertex_index', quads[:, ::-1].ravel().astype(np.int32))
    me.polygons.add(len(quads))
    me.polygons.foreach_set('loop_start', np.arange(0, len(quads) * 4, 4, dtype=np.int32))
    me.update()
    me.validate()
    me.shade_smooth()
    return me


def get_obj(name, me, parent=None):
    ob = bpy.data.objects.get(name)
    if ob is None:
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
    else:
        ob.data = me
    if parent is not None:
        ob.parent = parent
    return ob


def build_all():
    root = bpy.data.objects.get('Scissors')
    if root is None:
        root = bpy.data.objects.new('Scissors', None)
        bpy.context.scene.collection.objects.link(root)
        root.empty_display_size = 0.5
    root.rotation_mode = 'ZYX'  # = порядок 'XYZ' в three.js
    res = {}
    for k, p in HALVES.items():
        me = build_mesh('Half_' + k, lambda X2, Y2, Z, p=p: half_sdf(X2, Y2, Z, p), (-3.15, 3.72), (-1.42, 0.42), (-0.08, 0.13))
        ob = get_obj('Half_' + k, me, root)
        ins = build_mesh('Insert_' + k, lambda X2, Y2, Z, p=p: half_sdf(X2, Y2, Z, p, True), (-3.1, -1.4), (-1.1, -0.1), (-0.07, 0.07), 0.003)
        io = get_obj('Insert_' + k, ins, ob)
        res[k] = (ob, io, len(me.polygons), len(ins.polygons))
    sm = build_mesh('Screw', screw_sdf, (-0.17, 0.17), (-0.17, 0.17), (-0.12, 0.16), 0.0015)
    get_obj('Screw', sm, root)
    bpy.data.objects['Half_B'].rotation_euler = (math.pi, 0, 0)
    print({k: v[2:] for k, v in res.items()}, 'screw', len(sm.polygons))


if __name__ == '__main__' or True:
    build_all()
