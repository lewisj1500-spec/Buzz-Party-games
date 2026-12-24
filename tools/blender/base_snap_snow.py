# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# vs.py: Snow rig -> npz. Cage topology, limit positions; body in arms-down pose, face in every expression
import sys;sys.path.insert(0,sys.argv[-4]);from base_rig import *;import numpy as np,re
f,out,who=sys.argv[-3:];R=Rig(f,'RIG-Snow');O={};r=R.r
def arms(a):
    q=r.pose.bones['Properties']
    for k in q.keys():
        if k in('ik_left_arm','ik_right_arm') or (k.startswith('ik_') and any(x in k for x in('thumb','index','middle','ring','pinky')) and 'stretch' not in k):q[k]=type(q[k])(0)
    r.update_tag();R.rot('FK-UpperArm.',(0,1,0),a);R.rot('FK-Forearm.',(0,1,0),.05)
def ex(n):
    m=R.mv;L='ACT-Lips_Corner.';J=lambda a:R.rot('Jaw',(1,0,0),a);U=lambda k:m('MSTR-Lip_Top',0,0,k);W=lambda k:m('MSTR-Lip_Bottom',0,0,k);B=lambda k:m('MSTR-Eyebrow.',0,0,k);E=lambda a,b=0:(m('MSTR-Eyelid_Upper.',0,0,a),m('MSTR-Eyelid_Lower.',0,0,b));K=lambda k,S='.':m('CheekRaiser'+S,0,0,k)
    if n=='smile':m(L,.018,.002,.016);J(.06);U(.003);K(.008);E(0,.004)
    if n=='laugh':m(L,.020,.002,.018);J(.28);U(.004);K(.012);E(.003,.003);B(.008)
    if n=='sad':m(L,-.002,0,-.016);m('Eyebrow1.',0,0,.012);m('Eyebrow3.',0,0,-.005);E(-.007);W(.002)
    if n=='shock':m(L,-.010,0,0);J(.32);B(.018);E(.008,-.004)
    if n=='think':m('ACT-Lips_Corner.L',.006,0,.004);m('ACT-Lips_Corner.R',-.014,0,-.003);m('MSTR-Eyebrow.L',0,0,.016);m('MSTR-Eyebrow.R',0,0,-.010);m('MSTR-Eyelid_Upper.R',0,0,-.009);m('MSTR-Eyelid_Lower.R',0,0,.004)
    if n=='angry':m(L,-.004,0,-.010);m('Eyebrow1.',-.004,0,-.014);m('Eyebrow2.',0,0,-.007);m('Eyebrow3.',0,0,.005);E(-.007,.002);U(.003)
    if n=='blink':E(-.04,.006)
    if n=='talk':m(L,.003,0,.002);J(.18);U(.002)
    if n=='oh':m(L,-.018,-.003,0);J(.14)
    if n=='smug':m('ACT-Lips_Corner.L',.020,.002,.020);K(.008,'.L');m('MSTR-Eyebrow.L',0,0,.014);E(-.008,.002)
    if n=='smirk':m('ACT-Lips_Corner.L',.020,.002,.018);m('ACT-Lips_Corner.R',.014,.002,.010);K(.008,'.L');K(.005,'.R');E(0,.003)
    if n=='browl':m('MSTR-Eyebrow.L',0,0,.014)
    if n=='level':m('Eyebrow1.',0,0,-.007);m('Eyebrow2.',0,0,-.003)
    if n=='brows':B(.013);E(.002)
    if n=='browr':m('MSTR-Eyebrow.R',0,0,.014)
    if n=='worry':m('Eyebrow1.',0,0,.014);m('Eyebrow3.',0,0,-.006)
    if n=='frown':m('Eyebrow1.',-.005,0,-.013);m('Eyebrow2.',0,0,-.006);m('Eyebrow3.',0,0,.002)
    if n in('grinl','grinr'):m('ACT-Lips_Corner.'+n[-1].upper(),.018,.002,.016);K(.008,'.'+n[-1].upper())
    if n=='down':m(L,-.001,0,-.017);U(.005);W(.006)
    if n=='purse':m(L,-.013,-.002,0)
    if n=='squint':E(-.004,.006)
    if n=='wide':E(.007,-.002)
for o in bpy.data.objects:
    if o.type=='MESH' and o.data.uv_layers:
        for l in o.data.uv_layers:
            if l.active_render:o.data.uv_layers.active=l;break
MS=[o for o in bpy.data.collections['CH-snow'].all_objects if o.type=='MESH' and o.data.materials and not o.hide_render and not o.name.startswith('WGT')]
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
BN={'FK-Upperarm.L':'FK-UpperArm.L','FK-Forearm.L':0,'FK-Hand.L':'FK-Wrist.L','MSTR-Clavicle.L':'Shoulder.L','FK-Neck':0,'FK-Head':0,'FK-Thigh.L':0,'FK-Shin.L':'FK-Knee.L','FK-Foot.L':0,'MSTR-Eye.L':'Eye.L','FK-Chest':0,'FK-RibCage':0,'FK-Spine':0}
for f_ in('Index','Middle','Ring','Pinky','Thumb'):
    for i in(1,2,3):BN['FK-%s%d.L'%(f_,i)]='FK-Finger_%s%d.L'%(f_,i)
for k,b in BN.items():p=r.pose.bones[b or k];O['j_'+k]=np.array([M@p.head,M@p.tail]);print(k,O['j_'+k].round(3).tolist())
HS=[(o,o.name.replace('GEO-%s-'%who,'').replace('GEO-%s_'%who,'')) for o in MS];HS=[(o,k) for o,k in HS if any(k.startswith(x) for x in('head','eyebrow','eyelash','gums','teeth','tongue'))]
for n in NAMES:
    R.reset();arms(1.12);ex(n);bpy.context.view_layer.update()
    for o,k in HS:v,n_,me,e=snap(o);nc=O[k+'_nc'];O['x_%s_%s'%(k,n)]=v[:nc];O['m_%s_%s'%(k,n)]=n_[:nc];e.to_mesh_clear()
np.savez(out,**O)
print({n:float(np.linalg.norm(O["x_head_"+n]-O["x_head_neutral"],axis=1).max().round(4)) for n in NAMES})
for k in O:
    if k.endswith("_uv0"):q=O[k];print(k,q.min(0).round(2) if len(q) else "",q.max(0).round(2) if len(q) else "",np.unique(O[k[:-4]+"_mat"]))
