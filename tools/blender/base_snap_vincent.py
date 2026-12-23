# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# vx.py: Vincent rig -> npz : neutral and expressions, limit positions on the cage topology
import sys;sys.path.insert(0,sys.argv[-3]);from base_rig import *;import numpy as np,math
R=Rig(sys.argv[-2],'RIG-Vincent');out=sys.argv[-1]
O={}
dg=bpy.context.evaluated_depsgraph_get()
def ev(o,lev,exact=False):
    for m in o.modifiers:
        if m.type=='SUBSURF':m.levels=max(lev,1);m.show_viewport=True;m.show_only_control_edges=False
        if m.type in('CORRECTIVE_SMOOTH','VERTEX_WEIGHT_MIX','SMOOTH','MASK') and m.type!='MASK':m.show_viewport=True
    bpy.context.view_layer.update();e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=e.to_mesh();n=len(me.vertices);v=np.empty(n*3,'f4');me.vertices.foreach_get('co',v);v=v.reshape(-1,3)
    nn=np.empty(n*3,'f4');me.vertices.foreach_get('normal',nn);nn=nn.reshape(-1,3)
    M=np.array(o.matrix_world);v=v@M[:3,:3].T+M[:3,3]
    q=None
    if exact:
        q=[list(p.vertices) for p in me.polygons]; uv=np.empty(len(me.loops)*2,'f4');me.uv_layers.active and me.uv_layers.active.data.foreach_get('uv',uv);mi=[p.material_index for p in me.polygons];q=(q,uv.reshape(-1,2),mi)
    e.to_mesh_clear();return v,nn,q
H=bpy.data.objects['GEO-vincent_head'];B=bpy.data.objects['GEO-vincent_body'];HA=bpy.data.objects['GEO-vincent_hair']
def topo(o,k):
    me=o.data;O[k+'_nv']=len(me.vertices);me.calc_loop_triangles();T=me.loop_triangles
    O[k+'_tri']=np.array([t.vertices[:] for t in T]);O[k+'_loop']=np.array([t.loops[:] for t in T]);O[k+'_mat']=np.array([t.material_index for t in T])
    for i,l in enumerate(me.uv_layers):uv=np.empty(len(me.loops)*2,'f4');l.data.foreach_get('uv',uv);O[k+'_uv%d'%i]=uv.reshape(-1,2);print(k,'uv',l.name,l.active_render)
    O[k+'_groups']=np.array([g.name for g in o.vertex_groups]);W=[(v.index,g.group,g.weight) for v in me.vertices for g in v.groups if g.weight>.001];O[k+'_w']=np.array(W,'f4');print(k,[m and m.name for m in me.materials],len(me.polygons))
topo(H,'head');topo(B,'body')
for n in NAMES:
    R.reset();expr(R,n);v,nn,_=ev(H,1);O['x_'+n]=v[:len(H.data.vertices)];O['n_'+n]=nn[:len(H.data.vertices)]
for o,t in((HA,1),(bpy.data.objects['GEO-vincent_eyeball_L'],1),(bpy.data.objects['GEO-vincent_eyeball_cornea_L'],1),(bpy.data.objects['GEO-vincent_eyeglasses'],1)):
    R.reset();v,nn,q=ev(o,t,True);k=o.name.replace('GEO-vincent_','');O[k+'_v']=v;O[k+'_n']=nn;O[k+'_poly']=np.array([(p+[-1])[:4] for p in q[0]]);O[k+'_uvl']=q[1];O[k+'_mat']=np.array(q[2]);print(k,len(v),v.min(0),v.max(0))
# body: as built, and with the arms lowered by the film rig itself
for a in(0,.55,.8):
    R.reset()
    for S in 'LR':R.r.pose.bones['properties_arm_'+S]['ik_arm_'+S]=1.0
    R.r.update_tag();R.rot('arm_fk_',(0,1,0),a);R.rot('hand_fk_',(0,1,0),a*.9);v,nn,_=ev(B,1);O['b_%d'%round(a*100)]=v[:len(B.data.vertices)];O['bn_%d'%round(a*100)]=nn[:len(B.data.vertices)]
    M=R.r.matrix_world
    for b in('arm_fk_L','forearm_fk_L','hand_fk_L','shoulder_L','thigh_fk_L','shin_fk_L','foot_fk_L','neck_1_fk','head_fk','spine_1_fk','spine_2_fk','spine_3_fk','fing_mid_1_def_L','fing_mid_2_def_L','fing_mid_3_def_L','fing_mid_4_def_L','fing_ind_2_def_L','fing_lit_2_def_L','fing_thumb_1_def_L','fing_thumb_2_def_L','fing_thumb_3_def_L','eye_ctrl_L','eye_def_L','eye_L'):
        p=R.r.pose.bones.get(b)
        if p:O['j%d_%s'%(round(a*100),b)]=np.array([M@p.head,M@p.tail])
        else:print('no',b)
np.savez(out,**O)
bpy.data.images['vincent_color'].save(filepath=out.replace('.npz','_skin.png'))
for k,v in O.items():
    if k.startswith('j'):print(k,v.round(3).tolist())
