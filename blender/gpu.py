import bpy
p = bpy.context.preferences.addons['cycles'].preferences
p.compute_device_type = 'OPTIX'
for d in p.get_devices_for_type('OPTIX'):
    d.use = d.type != 'CPU'
bpy.context.scene.cycles.device = 'GPU'
print('GPU set')
