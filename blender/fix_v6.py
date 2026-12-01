import bpy, numpy as np, sys
D = r'C:\Users\user\Documents\Portfolio\brass-promo\blender\\'
exec(open(D + 'scissors_build.py', encoding='utf-8').read())
O = bpy.data.objects
for n, m in (('Half_A', 'Gold'), ('Half_B', 'Gold'), ('Screw', 'Gold'), ('Insert_A', 'Rubber'), ('Insert_B', 'Rubber')):
    o = O[n]
    if not o.data.materials:
        o.data.materials.append(bpy.data.materials[m])
# свет: убрать подсветку снизу, основной — сверху
O['Reflect_Low'].data.energy = 0
O['Fill_Front'].data.energy = 150
O['Key_Softbox'].data.energy = 3500
ns = {}
exec(open(D + 'scene_setup.py', encoding='utf-8').read().replace('\nsetup()\n', '\n'), ns)
ns['area']('Top_Rim', (0.5, 7.0, 2.5), 10.0, 1800, (0.5, 0, 0), size_y=0.6)
# ловец теней за ножницами: тень ложится на фон ролика через альфу
p = O.get('ShadowCatcher')
if p is None:
    me = bpy.data.meshes.new('ShadowCatcher')
    s = 30
    me.from_pydata([(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)], [], [(0, 1, 2, 3)])
    p = bpy.data.objects.new('ShadowCatcher', me)
    bpy.context.scene.collection.objects.link(p)
p.location = (0, 0, -1.6)
p.is_shadow_catcher = True
bpy.ops.wm.save_mainfile()

if 'still' in sys.argv:
    sc = bpy.context.scene
    for fr in (20, 26):
        sc.frame_set(fr)
        sc.render.filepath = D + f'still_v6_{fr}.png'
        sc.render.use_motion_blur = False
        bpy.ops.render.render(write_still=True)
        im = bpy.data.images.load(sc.render.filepath, check_existing=False)
        a = np.array(im.pixels[:], np.float32).reshape(-1, 4)
        al = a[:, 3:4]
        bg = np.array([0.09, 0.06, 0.045], np.float32)
        a[:, :3] = a[:, :3] * al + bg * (1 - al)
        a[:, 3] = 1
        im.pixels.foreach_set(a.ravel())
        im.filepath_raw = D + f'still_v6_{fr}_dark.png'
        im.file_format = 'PNG'
        im.save()
    sc.render.use_motion_blur = True
print('done')
