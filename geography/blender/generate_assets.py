"""Generate small original low-poly, metric GLB props with Blender's bundled glTF exporter."""
import bpy
import math
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'frontend', 'public', 'models')

def mat(name, color):
    m = bpy.data.materials.new(name); m.diffuse_color = (*color, 1.0); m.use_nodes = True
    shader = m.node_tree.nodes.get('Principled BSDF')
    if shader:
        shader.inputs['Base Color'].default_value = (*color, 1.0)
        shader.inputs['Roughness'].default_value = 0.82
    return m

WALL = mat('pared_pintada', (0.72, 0.64, 0.51)); ROOF = mat('techo_concreto', (0.34, 0.34, 0.31))
GLASS = mat('vidrio_azul_opaco', (0.18, 0.34, 0.38)); METAL = mat('metal_grafito', (0.18, 0.21, 0.21))
WOOD = mat('madera', (0.39, 0.25, 0.13)); LEAF = mat('follaje', (0.20, 0.34, 0.18))
SIGNAL_RED = mat('luz_roja', (0.72, 0.08, 0.04)); SIGNAL_AMBER = mat('luz_ambar', (0.82, 0.46, 0.04)); SIGNAL_GREEN = mat('luz_verde', (0.08, 0.47, 0.18))
CURB = mat('hormigon_claro', (0.59, 0.58, 0.52))

def cube(name, loc, scale, material):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o=bpy.context.object; o.name=name; o.dimensions=scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.data.materials.append(material); return o

def cylinder(name, loc, radius, depth, material, vertices=8):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc); o=bpy.context.object; o.name=name; o.data.materials.append(material); return o

def ico(name, loc, radius, material, subdivisions=1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdivisions, radius=radius, location=loc); o=bpy.context.object; o.name=name; o.data.materials.append(material); return o

def export_asset(name, builder):
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
    bpy.ops.object.select_all(action='DESELECT')
    builder()
    objects=[obj for obj in bpy.context.scene.objects if obj.type == 'MESH']
    for obj in objects: obj.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    dest=os.path.join(OUT, name + '.glb'); os.makedirs(os.path.dirname(dest), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=dest, export_format='GLB', use_selection=True, export_apply=True)
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
    print('GENERATED', name, os.path.getsize(dest), 'bytes', len(objects), 'objects')

def residential():
    cube('volumen_residencial', (0,1.6,0), (8,3.2,7), WALL); cube('azotea', (0,3.3,0), (8.4,.25,7.4), ROOF)
    for x in (-2,0,2): cube('ventana', (x,2,3.53), (1.05,1.05,.06), GLASS)
    cube('puerta', (3,1,3.56), (1,2,.07), WOOD)

def commercial():
    cube('local_comercial', (0,2,0), (9,4,7), WALL); cube('cubierta', (0,4.1,0), (9.4,.25,7.4), ROOF)
    cube('persiana_comercial', (-1.4,1.5,3.54), (4.6,2.7,.08), METAL); cube('vitrina', (2.7,1.7,3.55), (1.8,2.5,.07), GLASS)
    cube('marquesina', (0,3.75,3.9), (8,.22,.8), SIGNAL_AMBER)

def two_storey():
    cube('planta_baja', (0,1.6,0), (8,3.2,7), WALL); cube('planta_alta', (0,4.5,0), (7.5,2.6,6.7), WALL); cube('techo', (0,5.85,0), (8,.25,7), ROOF)
    for y in (2.2,4.5):
        for x in (-2,0,2): cube('ventana', (x,y,3.53), (1,1,.06), GLASS)
    cube('puerta', (3,1,3.55), (.9,2,.08), WOOD)

def street_light():
    cylinder('poste', (0,3,0), .09, 6, METAL); cube('brazo', (.65,5.8,0), (1.4,.09,.09), METAL); cube('luminaria', (1.25,5.65,0), (.55,.22,.35), SIGNAL_AMBER)

def vehicle_signal():
    cylinder('poste', (0,2.6,0), .08, 5.2, METAL); cube('caja', (0,4.3,0), (.7,1.9,.42), METAL)
    for y,m in ((4.85,SIGNAL_RED),(4.3,SIGNAL_AMBER),(3.75,SIGNAL_GREEN)): cylinder('lente', (0,y,.24), .21,.09,m,12)

def pedestrian_signal():
    cylinder('poste', (0,2,0), .07,4, METAL); cube('caja', (0,3.5,0), (.7,1,.4), METAL)
    ico('peaton', (0,3.65,.24), .2, SIGNAL_GREEN, 1); cube('espera', (0,3.25,.24), (.28,.12,.08), SIGNAL_RED)

def bench():
    for x in (-.8,.8): cube('pata', (x,.35,0), (.12,.7,.8), METAL)
    cube('asiento', (0,.75,0), (2,.16,.8), WOOD); cube('respaldo', (0,1.2,-.32), (2,.8,.15), WOOD)

def tree():
    cylinder('tronco', (0,1.5,0), .18,3,WOOD); ico('copa_inferior',(0,3.3,0),1.25,LEAF,2); ico('copa_superior',(.25,4.1,.15),.9,LEAF,1)

def curb():
    cube('bordillo', (0,.12,0), (4,.24,.35), CURB)

def barrier():
    for x in (-1.1,1.1): cube('soporte',(x,.48,0),(.2,.96,.5),METAL)
    cube('travesano',(0,.85,0),(2.8,.42,.55),SIGNAL_RED)

for name, builder in [('residential_1f',residential),('commercial_store',commercial),('residence_2f',two_storey),('street_light',street_light),('traffic_signal',vehicle_signal),('pedestrian_signal',pedestrian_signal),('bench',bench),('tree',tree),('curb',curb),('barrier',barrier)]:
    export_asset(name, builder)
