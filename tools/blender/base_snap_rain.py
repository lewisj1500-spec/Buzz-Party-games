# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# vr.py: Rain rig -> npz. Cage topology, limit positions; body in arms-down pose, face in every expression
import sys;sys.path.insert(0,sys.argv[-4]);from base_rig import *;import numpy as np,re
f,out,who=sys.argv[-3:];R=Rig(f,'RIG-'+who);O={};r=R.r
IK=[b for b in r.pose.bones if 'ik_arm_left' in b.keys()]
def arms(a):
    for b in IK:
        for k in('ik_arm_left','ik_arm_right'):b[k]=0.0
    r.update_tag();R.rot('FK-Upperarm.',(0,1,0),a);R.rot('FK-Forearm.',(0,1,0),.06)
def ex(n):
    m=R.mv;L='ACT-Lips_Corner.';J=lambda a:R.rot('MSTR-Jaw',(1,0,0),a);U=lambda k:m('MSTR-UpperLip',0,0,k);W=lambda k:m('MSTR-LowerLip',0,0,k);B=lambda k:m('MSTR-Eyebrow.',0,0,k);E=lambda a,b=0:(m('ACT-Eyelid_Upper.',0,0,a),m('ACT-Eyelid_Lower.',0,0,b))
    if n=='smile':m(L,.016,.002,.012);J(.07);U(.003);m('ACT-Cheek_Outer.',0,0,.010);E(0,.004)
    if n=='laugh':m(L,.018,.002,.014);J(.30);U(.004);m('ACT-Cheek_Outer.',0,0,.014);E(.003,.003);B(.010)
    if n=='sad':m(L,-.002,0,-.013);m('GRP-Eyebrow_4.',0,0,.010);m('GRP-Eyebrow_2.',0,0,-.004);E(-.008);W(.002)
    if n=='shock':m(L,-.008,0,0);J(.34);B(.020);E(.008,-.004)
    if n=='think':m('ACT-Lips_Corner.L',.006,0,.004);m('ACT-Lips_Corner.R',-.012,0,-.003);m('MSTR-Eyebrow.L',0,0,.018);m('MSTR-Eyebrow.R',0,0,-.010);m('ACT-Eyelid_Upper.R',0,0,-.009);m('ACT-Eyelid_Lower.R',0,0,.004)
    if n=='angry':m(L,-.004,0,-.008);m('GRP-Eyebrow_4.',-.004,0,-.014);m('GRP-Eyebrow_3.',0,0,-.006);m('GRP-Eyebrow_1.',0,0,.004);E(-.007,.002);m('ACT-Sneer.',0,0,.008)
    if n=='blink':E(-.04,.006)
    if n=='talk':m(L,.003,0,.002);J(.19);U(.002)
    if n=='oh':m(L,-.016,-.003,0);J(.15)
    if n=='smug':m('ACT-Lips_Corner.L',.018,.002,.016);m('ACT-Cheek_Outer.L',0,0,.008);m('MSTR-Eyebrow.L',0,0,.014);E(-.008,.002)
    if n=='smirk':m('ACT-Lips_Corner.L',.018,.002,.015);m('ACT-Lips_Corner.R',.013,.002,.009);m('ACT-Cheek_Outer.L',0,0,.008);m('ACT-Cheek_Outer.R',0,0,.005);E(0,.003)
    if n=='browl':m('MSTR-Eyebrow.L',0,0,.014)
    if n=='level':m('GRP-Eyebrow_4.',0,0,-.007);m('GRP-Eyebrow_3.',0,0,-.003)
    if n=='brows':B(.013);E(.002)
    if n=='browr':m('MSTR-Eyebrow.R',0,0,.014)
    if n=='worry':m('GRP-Eyebrow_4.',0,0,.012);m('GRP-Eyebrow_2.',0,0,-.005)
    if n=='frown':m('GRP-Eyebrow_4.',-.005,0,-.013);m('GRP-Eyebrow_3.',0,0,-.006);m('GRP-Eyebrow_1.',0,0,.002)
    if n in('grinl','grinr'):m('ACT-Lips_Corner.'+n[-1].upper(),.016,.002,.014);m('ACT-Cheek_Outer.'+n[-1].upper(),0,0,.008)
    if n=='down':m(L,-.002,0,-.015);U(.003);W(.004)
    if n=='purse':m(L,-.012,-.002,0)
    if n=='squint':E(-.004,.006)
    if n=='wide':E(.007,-.002)
MS=[o for o in bpy.data.collections['CH-'+who].all_objects if o.type=='MESH' and not o.hide_render and not o.name.startswith('WGT')]
for o in MS:
    for m in o.modifiers:
        if m.type=='MASK':m.show_viewport=False
        if m.type=='SUBSURF':m.levels=1;m.show_viewport=True
        if m.type=='SOLIDIFY':m.show_viewport=False
KE={}
def snap(o):
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=e.to_mesh();n=len(me.vertices);v=np.empty(n*3,'f4');me.vertices.foreach_get('co',v);k=np.empty(n*3,'f4');me.vertices.foreach_get('normal',k);M=np.array(o.matrix_world);v=v.reshape(-1,3)@M[:3,:3].T+M[:3,3];return v,k.reshape(-1,3),me,e
FACE=('head','eyebrows','eyelashes','gums','tongue','teeth','body');print([o.name for o in MS])
def cagen(o):
    n=len(o.data.vertices);return n*(2 if any(m.type=='MIRROR' for m in o.modifiers) else 1)
R.reset();arms(1.12);bpy.context.view_layer.update()
for o in MS:
    k=o.name.replace('GEO-%s-'%who,'').replace('GEO-%s_'%who,'')
    # cage with every modifier but the subdivision, for topology
    ss=[m for m in o.modifiers if m.type=='SUBSURF']
    for m in ss:m.show_viewport=False
    bpy.context.view_layer.update();v,n_,me,e=snap(o);nc=len(v);me.calc_loop_triangles();T=me.loop_triangles
    O[k+'_tri']=np.array([t.vertices[:] for t in T]);O[k+'_loop']=np.array([t.loops[:] for t in T]);O[k+'_mat']=np.array([t.material_index for t in T]);uv=np.zeros(len(me.loops)*2,'f4')
    if me.uv_layers.active:me.uv_layers.active.data.foreach_get('uv',uv)
    O[k+'_uv0']=uv.reshape(-1,2);g=[x.name for x in o.vertex_groups];W=np.zeros((nc,len(g)),'f4')
    for x in me.vertices:
        for q in x.groups:W[x.index,q.group]=q.weight
    O[k+'_groups']=np.array(g);O[k+'_w']=W;e.to_mesh_clear()
    for m in ss:m.show_viewport=True
    bpy.context.view_layer.update();v,n_,me,e=snap(o);O[k+'_v']=v[:nc];O[k+'_n']=n_[:nc];e.to_mesh_clear();O[k+'_nc']=nc;print(k,nc,len(O[k+'_tri']),[m and m.name for m in o.data.materials],v.min(0).round(3),v.max(0).round(3))
M=r.matrix_world
for b in('FK-Upperarm.L','FK-Forearm.L','FK-Hand.L','MSTR-Clavicle.L','FK-Neck','FK-Head','DEF-Thigh1.L','DEF-Shin1.L','DEF-Foot.L','FK-Thigh.L','FK-Shin.L','FK-Foot.L','MSTR-Eye.L','FK-Index1.L','FK-Index2.L','FK-Middle1.L','FK-Middle2.L','FK-Pinky1.L','FK-Pinky2.L','FK-Ring1.L','FK-Ring2.L','FK-Thumb1.L','FK-Thumb2.L','FK-Thumb3.L','FK-Chest','FK-RibCage','FK-Spine'):
    p=r.pose.bones.get(b)
    if p:O['j_'+b]=np.array([M@p.head,M@p.tail]);print(b,O['j_'+b].round(3).tolist())
HS=[(o,o.name.replace('GEO-%s-'%who,'').replace('GEO-%s_'%who,'')) for o in MS];HS=[(o,k) for o,k in HS if any(k.startswith(x) for x in('head','eyebrow','eyelash','gums','teeth','tongue')) or(who=='snow' and k=='body')]
for n in NAMES:
    R.reset();arms(1.12);ex(n);bpy.context.view_layer.update()
    for o,k in HS:v,n_,me,e=snap(o);nc=O[k+'_nc'];O['x_%s_%s'%(k,n)]=v[:nc];O['m_%s_%s'%(k,n)]=n_[:nc];e.to_mesh_clear()
np.savez(out,**O)
for i in bpy.data.images:
    if re.search('body_diffuse|hands_diffuse|hair_diffuse|skin_diffuse|eyes',i.name):
        for j,q in enumerate(i.packed_files):open(out.replace('.npz','_%s_%d.png'%(re.sub(r'\W','_',i.name),j)),'wb').write(q.packed_file.data)
