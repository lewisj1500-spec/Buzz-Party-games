# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# poses of the "Vincent" rig, in world directions (character looks along -Y)
import bpy
from mathutils import Vector,Matrix,Quaternion
class Rig:
    def __init__(s,f,rig):
        bpy.ops.wm.open_mainfile(filepath=f,use_scripts=False);s.r=bpy.data.objects[rig];s.reset()
    def reset(s):
        for b in s.r.pose.bones:b.matrix_basis=Matrix()
    def mv(s,n,x=0,y=0,z=0):
        for S in((n[-1]+'L',n[-1]+'R') if n[-1] in'_.' else ('',)):
            b=s.r.pose.bones[n[:-1]+S if S else n];m=(s.r.matrix_world@b.bone.matrix_local).to_3x3();b.location+=m.normalized().inverted()@Vector((x*(-1 if S[-1:]=='R' or n[-2:] in('_R','.R') else 1),y,z))   # x means outwards, also where one side is named
    def rot(s,n,ax,a):
        for S in((n[-1]+'L',n[-1]+'R') if n[-1] in'_.' else ('',)):
            b=s.r.pose.bones[n[:-1]+S if S else n];m=(s.r.matrix_world@b.bone.matrix_local).to_3x3().normalized();k=Vector(ax);
            if S[-1:]=='R':k=Vector((k.x,-k.y,-k.z))
            q=Quaternion(m.inverted()@k,a);b.matrix_basis=b.matrix_basis@q.to_matrix().to_4x4()
    def scale(s,n,k):
        for S in((n[-1]+'L',n[-1]+'R') if n[-1] in'_.' else ('',)):s.r.pose.bones[n[:-1]+S if S else n].scale=k
def lips(m,k):
    m('lip_up_ctrl_mstr_mid',0,0,k)
    for i in(1,2,3):m('lip_up_ctrl_%d_mstr_'%i,0,0,k)
def expr(R,n):
    m=R.mv
    if n=='brows':m('brow_ctrl_',0,0,.013);m('eyelid_up_ctrl_',0,0,.003)
    if n=='smile':m('mouth_corner_',.014,.006,.012);m('cheek_ctrl_',0,0,.008);m('eyelid_low_ctrl_',0,0,.004);R.rot('maxi',(1,0,0),.075);lips(m,.007)
    if n=='laugh':m('mouth_corner_',.016,.006,.012);R.rot('maxi',(1,0,0),.30);m('cheek_ctrl_',0,0,.012);m('eyelid_low_ctrl_',0,0,.003);m('eyelid_up_ctrl_',0,0,.003);m('brow_ctrl_',0,0,.008);lips(m,.007)
    if n=='sad':m('mouth_corner_',-.002,.004,-.012);m('brow_ctrl_1_',0,0,.012);m('brow_ctrl_3_',0,0,-.006);m('eyelid_up_ctrl_',0,0,-.007)
    if n=='shock':R.rot('maxi',(1,0,0),.34);m('mouth_corner_',-.010,0,0);m('brow_ctrl_',0,0,.016);m('eyelid_up_ctrl_',0,0,.008);m('eyelid_low_ctrl_',0,0,-.004)
    if n=='think':m('mouth_corner_L',.008,.004,.004);m('mouth_corner_R',.010,0,-.002);m('brow_ctrl_L',0,0,.014);m('brow_ctrl_R',0,0,-.007);m('eyelid_up_ctrl_R',0,0,-.007);m('eyelid_low_ctrl_R',0,0,.005)
    if n=='angry':m('mouth_corner_',-.004,0,-.008);m('brow_ctrl_1_',-.004,0,-.014);m('brow_ctrl_3_',0,0,.004);m('eyelid_up_ctrl_',0,0,-.006);m('nose_frown_ctrl_',0,0,.008)
    if n=='blink':m('eyelid_up_ctrl_',0,0,-.05);m('eyelid_low_ctrl_',0,0,.008)
    if n=='talk':R.rot('maxi',(1,0,0),.20);m('mouth_corner_',.004,0,.002);lips(m,.005)
    if n=='oh':R.rot('maxi',(1,0,0),.14);m('mouth_corner_',-.018,-.004,0)
    if n=='smug':m('mouth_corner_L',.018,.006,.016);m('cheek_ctrl_L',0,0,.008);m('brow_ctrl_L',0,0,.012);m('eyelid_up_ctrl_',0,0,-.008);m('mouth_corner_R',.004,0,0)
    if n=='smirk':m('mouth_corner_L',.018,.006,.015);m('mouth_corner_R',.013,.005,.009);m('cheek_ctrl_L',0,0,.008);m('cheek_ctrl_R',0,0,.005);m('eyelid_low_ctrl_',0,0,.003)
    if n=='browl':m('brow_ctrl_L',0,0,.013)
    if n=='level':m('brow_ctrl_1_',0,0,-.007)
    # one muscle at a time: a face in motion is put together from these (src/scene/cast/face.js)
    if n=='browr':m('brow_ctrl_R',0,0,.013)
    if n=='worry':m('brow_ctrl_1_',0,0,.013);m('brow_ctrl_3_',0,0,-.007)
    if n=='frown':m('brow_ctrl_1_',-.005,0,-.013);m('brow_ctrl_3_',0,0,.001);m('nose_frown_ctrl_',0,0,.005)
    if n=='grinl':m('mouth_corner_L',.016,.006,.013);m('cheek_ctrl_L',0,0,.007)
    if n=='grinr':m('mouth_corner_R',.016,.006,.013);m('cheek_ctrl_R',0,0,.007)
    if n=='down':m('mouth_corner_',-.002,.004,-.011)
    if n=='purse':m('mouth_corner_',-.011,-.003,0)
    if n=='squint':m('eyelid_low_ctrl_',0,0,.007);m('eyelid_up_ctrl_',0,0,-.004)
    if n=='wide':m('eyelid_up_ctrl_',0,0,.007);m('eyelid_low_ctrl_',0,0,-.002)
NAMES=['browr','worry','frown','grinl','grinr','down','purse','squint','wide','smirk','browl','level','neutral','smile','laugh','sad','shock','think','angry','blink','talk','oh','smug','brows']
