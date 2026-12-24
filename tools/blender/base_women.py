# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_women.py: what contestants 3 (base_curls.py), 5 (base_silver.py), 7 (base_plait.py), 9 (base_bob.py), 11 (base_waves.py) and the floor manager (base_sandra.py) share, made on the "Rain" film rig (Blender Studio, CC-BY): build, face, skin, hands, how clothes hang
# silver: a sturdy woman in her fifties, silver hair swept up high, wrap dress, big necklace. plait: a woman in her thirties, sharp fringe, long plait, blouson jacket. green: a woman in her fifties, a big head of greying curls, glasses, hoops, blazer.
# bob: a tall, slim woman in her forties, sharp dark bob with a fringe and one silver strand, long sleeveless coat. waves: a curvy woman in her thirties, long dark waves, wide headband, belted jumpsuit.
# sandra: no contestant but crew: a wiry woman of fifty, short greying hair, glasses pushed up, headset, clipboard, black roll-neck, trousers, trainers.
import sys,os;sys.path.insert(0,sys.argv[-4]);sys.path+=[p for p in os.environ.get('BASE_PY','').split(':') if p]
from base_fit import *;import base_fit
NZ=sys.argv[-3];WHO=sys.argv[-2];OUT=sys.argv[-1];D=np.load(NZ);TX=NZ.replace('.npz','_TEX_');SI=WHO=='silver';GR=WHO=='green';BO=WHO=='bob';WA=WHO=='waves';SA=WHO=='sandra';rng=np.random.default_rng(8);QUICK=os.environ.get('QUICK')
EXTRA=[m for m in os.environ.get('FACE_EXTRA','').split(',') if m and m not in MOODS];MOODS.extend(EXTRA)
j=lambda n,e=0:G(D['j_'+n][e][None])[0];mid=lambda n,e=0:np.mean([j('FK-%s%d.L'%(f,n),e) for f in('Index','Middle','Ring','Pinky')],0);tab=lambda t:(lambda y:curve(t,np.clip(y,min(r[0] for r in t),max(r[0] for r in t))));ip=np.interp
P=dict(hips=[0,.84,.0],spine=[0,.95,.02],chest=[0,1.085,.020],neck=[0,1.291,.010],head=[0,1.375,.020],clavL=[.023,1.252,.008],armL=j('FK-Upperarm.L'),foreL=j('FK-Forearm.L'),handL=j('FK-Hand.L'),fingAL=mid(1),fingBL=mid(2),thumbL=j('FK-Thumb2.L'),legL=j('FK-Thigh.L'),shinL=j('FK-Shin.L'),footL=j('FK-Foot.L'))
P['deltL']=np.array(P['armL']);P['twistL']=.45*P['foreL']+.55*P['handL'];E=G(D['eyes_v']);E=E[E[:,0]>0];q=np.linalg.lstsq(np.c_[2*E,np.ones(len(E))],(E**2).sum(1),rcond=None)[0];eye0=q[:3];er=float(np.sqrt(q[3]+(q[:3]**2).sum()))
# ---------- build
BUILD=dict(silver=dict(torso=tab([[.55,1.2,1.2,1.2],[.80,1.26,1.30,1.22],[.92,1.40,1.62,1.22],[1.01,1.62,1.70,1.30],[1.10,1.50,1.56,1.36],[1.17,1.38,1.44,1.34],[1.25,1.22,1.20,1.26],[1.30,1.22,1.16,1.2],[1.36,1.2,1.12,1.1]]),arm=lambda t:ip(t,[-.2,.3,1,1.6,2.0,2.4],[1.45,1.50,1.34,1.22,1.12,1.06]),leg=lambda y:ip(y,[0,.08,.28,.47,.7,.9],[1.05,1.10,1.22,1.24,1.26,1.2]),shift=.026,up=-.012,legx=.014),
 plait=dict(torso=tab([[.55,1,1,1],[.80,.97,1,.95],[1.01,1.02,1.0,1.0],[1.17,1.04,.96,1.0],[1.25,1.10,1.0,1.02],[1.36,.94,.96,.96]]),arm=lambda t:ip(t,[-.2,.3,1,2.0],[1.02,1.0,.98,1.0]),leg=lambda y:ip(y,[0,.47,.9],[1,.96,.97]),shift=.012,up=0),
 green=dict(torso=tab([[.55,1.08,1.10,1.10],[.70,1.10,1.16,1.18],[.80,1.10,1.18,1.26],[.90,1.20,1.18,1.20],[1.0,1.30,1.06,1.45],[1.05,1.33,1.06,1.60],[1.10,1.24,1.14,1.45],[1.15,1.18,1.10,1.28],[1.20,1.16,1.07,1.12],[1.25,1.13,1.04,1.06],[1.30,1.04,1.02,1.02],[1.36,1.0,1.0,1.0]]),arm=lambda t:ip(t,[-.2,.3,1,2.0,2.4],[1.18,1.20,1.14,1.06,1.02]),leg=lambda y:ip(y,[0,.10,.47,.9],[1.02,1.05,1.10,1.12]),shift=.014,up=0,legx=.006),
 bob=dict(torso=tab([[.55,1,1,1],[.80,.93,.95,.92],[.92,.93,.92,.92],[1.01,.96,.92,.96],[1.17,.99,.90,.98],[1.25,1.06,.94,1.0],[1.30,.90,.92,.92],[1.36,.86,.90,.90]]),arm=lambda t:ip(t,[-.2,.3,1,2.0,2.4],[.98,.90,.88,.93,.98]),leg=lambda y:ip(y,[0,.10,.47,.9],[.96,.93,.90,.92]),shift=.012,up=-.006),
 sandra=dict(torso=tab([[.55,1,1,1],[.80,.96,1,.93],[.92,1.03,1.05,.95],[1.01,1.09,1.08,1.0],[1.17,1.03,.92,1.0],[1.25,1.10,.96,1.02],[1.30,.93,.94,.94],[1.36,.88,.92,.92]]),arm=lambda t:ip(t,[-.2,.3,1,2.0,2.4],[1.0,.92,.90,.97,1.03]),leg=lambda y:ip(y,[0,.10,.47,.9],[1,.96,.92,.95]),shift=.013,up=-.004),
 waves=dict(torso=tab([[.55,1.06,1.10,1.10],[.70,1.16,1.10,1.24],[.80,1.25,1.12,1.36],[.90,1.24,1.12,1.30],[.97,1.12,1.08,1.14],[1.02,1.05,1.05,1.08],[1.07,1.08,1.12,1.08],[1.12,1.15,1.30,1.09],[1.17,1.16,1.32,1.08],[1.22,1.14,1.18,1.07],[1.30,1.06,1.05,1.05],[1.36,1.0,1.0,1.0]]),arm=lambda t:ip(t,[-.2,.3,1,2.0,2.4],[1.18,1.18,1.12,1.05,1.02]),leg=lambda y:ip(y,[0,.10,.47,.7,.9],[1.02,1.06,1.12,1.18,1.18]),shift=.016,up=-.002,legx=.016))[WHO]
bodyV=G(D['body_v']);BT=D['body_tri'];arm=limb(D,('Upperarm','Forearm','Hand','Index','Middle','Ring','Pinky','Thumb'));leg=limb(D,('Thigh','Shin','Foot','Toe'));q=np.maximum(arm+leg,1);arm,leg=arm/q,leg/q;clavk=limb(D,('Clavicle',))
hd=P['fingAL']-P['handL'];pn=np.cross(hd,j('FK-Pinky1.L')-j('FK-Index1.L'));pn*=np.sign(-pn[0]);fg=Figure(bodyV,BT,arm,leg,P,BUILD);FP=fg.P;FP['eyeL']=eye0.copy();FP['palm']=pn/np.linalg.norm(pn);BV=fg.V
OPEN=dict(silver=.52,green=.26,waves=.30,bob=.10,sandra=.12).get(WHO)
if OPEN:                                                                                                 # her arms opened sideways: a broad trunk and full sleeves need the room
    o_=FP['armL'].copy();o_=np.array(o_,float);a_=OPEN;ro=np.array([[np.cos(a_),-np.sin(a_),0],[np.sin(a_),np.cos(a_),0],[0,0,1.]])
    for k in('foreL','handL','fingAL','fingBL','thumbL','twistL'):
        if k in FP:FP[k]=o_+ro@(FP[k]-o_)
    FP['palm']=ro@FP['palm'];sg_=np.where(BV[:,:1]<0,-1.,1.);m_=BV*np.c_[sg_,sg_*0+1,sg_*0+1];m_=m_+((m_-o_)@ro.T+o_-m_)*arm[:,None];BV=m_*np.c_[sg_,sg_*0+1,sg_*0+1]
def necked(X):
    """the neck of the head piece in the build of the body"""
    w,f,b=BUILD['torso'](X[:,1]);k=(1-sm(1.325,1.372,X[:,1]))*(1-sm(.085,.11,X[:,2])*sm(1.315,1.33,X[:,1]));return X+(np.stack([X[:,0]*w,X[:,1],np.where(X[:,2]>0,X[:,2]*f,X[:,2]*b)],1)-X)*k[:,None]
# ---------- the face: one smooth change for all pieces of the head
C=dict(silver=dict(S=1.0,skin=(.905,.665,.545),blush=(.88,.40,.36),lip=(.66,.17,.20),iris=(.22,.32,.37),hs=.97,eye=.95),plait=dict(S=1.085,skin=(.645,.415,.285),blush=(.72,.29,.19),lip=(.60,.22,.19),iris=(.28,.15,.07),hs=.92,eye=1.0),green=dict(S=1.10,skin=(.505,.300,.200),blush=(.62,.215,.155),lip=(.56,.075,.105),iris=(.30,.17,.08),hs=.90,eye=.915),
 bob=dict(S=1.13,skin=(.862,.628,.470),blush=(.86,.41,.31),lip=(.62,.105,.125),iris=(.125,.075,.045),hs=.875,eye=.98),sandra=dict(S=1.06,skin=(.865,.635,.530),blush=(.84,.39,.33),lip=(.72,.435,.375),iris=(.27,.33,.33),hs=.905,eye=.93),waves=dict(S=1.045,skin=(.708,.490,.358),blush=(.74,.30,.23),lip=(.66,.135,.150),iris=(.225,.120,.050),hs=.955,eye=1.0))[WHO]
def warp(X):
    d=np.zeros_like(X);x,y,z=X.T;sx=np.sign(x);ax=abs(x);g=lambda c,r:np.exp(-(((ax-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2));low=np.clip(1.462-y,0,.11)*sm(1.295,1.345,y)
    if SI:
        d[:,1]-=low*.06;k=g((.078,1.400,.085),(.036,.040,.055));d[:,0]+=sx*.0115*k;d[:,1]-=.003*k;d[:,2]+=.004*k                                     # broad, soft jaw
        k=g((.080,1.440,.100),(.032,.026,.05));d[:,0]+=sx*.011*k;d[:,2]+=.007*k                                                                     # round cheeks
        k=g((.095,1.50,.05),(.03,.05,.07));d[:,0]+=sx*.005*k;k=g((0,1.352,.135),(.036,.022,.04));d[:,0]+=x*.30*k;d[:,2]+=.004*k                       # chin
        k=g((0,1.330,.085),(.055,.022,.05));d[:,1]-=.012*k;d[:,2]+=.006*k;d[:,0]+=x*.12*k                                                           # a second one
        k=g((0,1.434,.168),(.026,.020,.028));d[:,0]+=x*.26*k;d[:,2]+=.009*k;d[:,1]-=.0015*k;k=g((0,1.462,.15),(.013,.018,.02));d[:,2]+=.005*k            # nose
        k=g((0,1.391,.158),(.040,.015,.018));d[:,0]+=x*.12*k;k=g((.044,1.418,.13),(.010,.020,.03));d[:,2]-=.0022*k                                    # the smile's fold
        k=g((.040,1.446,.125),(.026,.010,.03));d[:,2]+=.0026*k
    elif GR:
        d[:,1]-=low*.20;k=g((.078,1.440,.100),(.030,.022,.05));d[:,0]+=sx*.0090*k;d[:,2]+=.005*k                                                    # round, high cheeks
        k=g((.068,1.378,.085),(.034,.030,.055));d[:,0]+=sx*.0060*k;d[:,1]-=.002*k;k=g((.054,1.424,.125),(.022,.018,.04));d[:,2]+=.0038*k               # a soft, open jaw
        k=g((0,1.436,.165),(.032,.018,.030));d[:,0]+=x*.19*k;d[:,2]+=.0035*k;k=g((0,1.462,.15),(.013,.018,.02));d[:,2]+=.006*k                       # broad, soft nose
        k=g((0,1.391,.158),(.038,.016,.018));d[:,0]+=x*.12*k;d[:,1]+=(y-1.390)*.24*k;d[:,2]+=.003*k;k=g((0,1.352,.135),(.030,.022,.04));d[:,2]+=.004*k;d[:,0]+=x*.12*k
        e=np.exp(-(((ax-eye0[0])/.052)**4+((y-eye0[1])/.036)**4))*sm(.05,.09,z);d+=-(np.stack([ax,y,z],1)-eye0)*[1,1,.85]*np.where(np.stack([x<0]*3,1),[-1,1,1],1)*.095*e[:,None]     # eyes a little smaller than the others'
    elif BO:
        d[:,1]-=low*.17;k=g((.074,1.385,.080),(.034,.040,.055));d[:,0]-=sx*.0080*k                                                                  # a long oval, slim jaw
        k=g((.080,1.448,.105),(.026,.018,.05));d[:,0]+=sx*.0052*k;d[:,2]+=.0052*k                                                                   # high, broad cheek bones
        k=g((0,1.350,.135),(.026,.020,.04));d[:,2]+=.004*k;d[:,0]-=x*.12*k                                                                         # chin
        k=g((0,1.482,.15),(.016,.022,.03));d[:,2]-=.0020*k;k=g((0,1.436,.168),(.028,.022,.030));d[:,2]+=.0035*k;d[:,1]+=.0010*k;d[:,0]-=x*.17*k       # the bridge of the nose starts lower, small soft tip
        k=g((.052,1.507,.120),(.034,.012,.04));d[:,2]+=.0060*k;d[:,1]-=.0020*k                                                                      # lids that lie flat and smooth under the brow
        k=g((.028,1.478,.125),(.0075,.0085,.03));d[:,1]-=.0032*k;d[:,2]+=.0016*k;k=g((.076,1.482,.115),(.018,.020,.04));d[:,1]+=.0042*k;d[:,0]+=sx*.0016*k   # a soft fold over the inner corner, eyes that rise outwards
        k=g((.041,1.420,.130),(.0115,.024,.03));d[:,2]+=.0026*k;k=g((.046,1.4445,.128),(.030,.0075,.03));d[:,2]+=.0014*k                                    # smooth from nose to mouth and under the eyes
        k=g((0,1.390,.158),(.038,.016,.018));d[:,0]+=x*.02*k;d[:,1]+=(y-1.390)*.10*k;d[:,2]+=.0014*k
    elif SA:
        d[:,1]-=low*.20;k=g((.074,1.385,.080),(.034,.040,.055));d[:,0]-=sx*.0062*k;k=g((.082,1.447,.10),(.026,.017,.05));d[:,0]+=sx*.0072*k;d[:,2]+=.0042*k     # a long face with strong cheek bones
        k=g((.064,1.410,.100),(.020,.018,.04));d[:,0]-=sx*.0040*k;d[:,2]-=.0030*k;k=g((0,1.350,.135),(.030,.020,.04));d[:,2]+=.0070*k;d[:,0]+=x*.08*k             # lean under them, a firm chin
        k=g((0,1.436,.170),(.026,.024,.028));d[:,2]+=.0100*k;d[:,1]-=.0040*k;d[:,0]-=x*.15*k;k=g((0,1.466,.15),(.012,.024,.02));d[:,2]+=.0110*k                 # a straight, sharp nose
        k=g((0,1.391,.158),(.040,.016,.018));d[:,1]-=(y-1.391)*.30*k;d[:,0]+=x*.05*k;k=g((.044,1.418,.13),(.010,.022,.03));d[:,2]-=.0024*k                          # thin lips, the fold beside them
        k=g((.050,1.505,.120),(.034,.011,.04));d[:,2]+=.0046*k;d[:,1]-=.0026*k;k=g((.078,1.480,.115),(.018,.018,.04));d[:,1]-=.0014*k                               # lids that have seen a lot
    elif WA:
        d[:,1]-=low*.10;k=g((.078,1.436,.100),(.032,.024,.05));d[:,0]+=sx*.0110*k;d[:,2]+=.0075*k                                                   # round, full cheeks
        k=g((.070,1.380,.085),(.034,.030,.055));d[:,0]+=sx*.0050*k;k=g((0,1.352,.135),(.030,.020,.04));d[:,2]+=.004*k;d[:,0]-=x*.04*k                 # soft jaw, small chin
        k=g((0,1.436,.168),(.028,.020,.028));d[:,0]-=x*.03*k;d[:,2]+=.0055*k;d[:,1]-=.0005*k;k=g((0,1.468,.15),(.013,.022,.02));d[:,2]+=.0070*k        # a proper nose
        k=g((0,1.391,.158),(.040,.017,.018));d[:,0]+=x*.13*k;d[:,1]+=(y-1.391)*.26*k;d[:,2]+=.0034*k                                                 # full lips
        k=g((.074,1.480,.115),(.020,.022,.04));d[:,1]+=.0020*k
    else:
        d[:,1]-=low*.23;k=g((.074,1.385,.080),(.034,.040,.055));d[:,0]-=sx*.0075*k;k=g((.082,1.446,.10),(.028,.018,.05));d[:,0]+=sx*.0065*k;d[:,2]+=.004*k     # oval, high cheek bones
        k=g((0,1.350,.135),(.026,.020,.04));d[:,2]+=.006*k;d[:,0]-=x*.10*k                                                                       # chin
        k=g((0,1.436,.170),(.026,.024,.028));d[:,2]+=.007*k;d[:,1]-=.0025*k;d[:,0]-=x*.10*k;k=g((0,1.464,.15),(.013,.022,.02));d[:,2]+=.0085*k            # straight, longer nose
        k=g((0,1.390,.158),(.038,.016,.018));d[:,0]+=x*.09*k;d[:,1]+=(y-1.390)*.20*k;d[:,2]+=.0025*k                                                  # full lips
        k=g((.074,1.480,.115),(.020,.022,.04));d[:,1]+=.0045*k;d[:,0]+=sx*.002*k                                                                   # eyes that rise outwards
        d[:,0]-=x*.03*sm(1.40,1.34,y)
    k=sm(.088,.108,ax)*sm(1.405,1.425,y)*sm(.075,.055,z)*(1-sm(1.52,1.545,y));o=np.stack([sx*.092,0*y+1.462,0*z+.018],1);d+=(o-X)*[.26,.14,.14]*k[:,None]
    return necked(X+d)
X0={k:G(D['x_%s_neutral'%k]) for k in('head','gums_upper','gums_lower','tongue','eyebrows','eyelashes')};HD={};HN={};REST_=dict(smirk=.34,browl=.18,smile=.30,brows=.35,blink=.10) if SI else dict(smirk=.44,smile=.15,browl=.24,brows=.30,blink=.10) if GR else dict(smirk=.40,smile=.36,browl=.24,brows=.26,blink=.07) if BO else dict(smirk=.20,smile=.12,browl=.34,brows=.08,blink=.17) if SA else dict(smirk=.24,smile=.55,browl=.08,brows=.40,blink=.07) if WA else dict(smirk=.42,smile=.16,browl=.32,brows=.20,level=.0,blink=.12)
for k in X0:
    n0=G(D['m_%s_neutral'%k]);HD[k]={};HN[k]={}
    for m in dict.fromkeys(MOODS+['brows','smirk','browl','level']):HD[k][m]=G(D['x_%s_%s'%(k,m)])-X0[k];HN[k][m]=G(D['m_%s_%s'%(k,m)])-n0
    r=REST_ if k not in('gums_upper','gums_lower','tongue') else {};B_=sum((HD[k][m]*a for m,a in r.items()),np.zeros_like(n0));BN=sum((HN[k][m]*a for m,a in r.items()),np.zeros_like(n0))
    if r:
        for m in('sad','angry','think','shock','oh','laugh','smile','smug'):HD[k][m]=HD[k][m]-B_;HN[k][m]=HN[k][m]-BN
        HD[k]['blink']=HD[k]['blink']*(1-r.get('blink',0))
    if 'lower' in k:
        for m in MOODS:HD[k][m]=HD[k][m]+np.array([0,-.0115,-.006])*{'laugh':1,'smile':.5,'talk':.95,'shock':1,'oh':.7}.get(m,0)
    if k.startswith('gums'):
        back=np.stack([-.14*X0[k][:,0],0*X0[k][:,0],np.full(len(X0[k]),-.010)],1)
        for m,a in(('laugh',1),('smile',.9),('talk',1),('shock',1),('oh',.6)):HD[k][m]=HD[k][m]-back*a
    else:back=0
    HD[k]['base']=back+B_+([0,-.006,-.004] if 'lower' in k else 0);HN[k]['base']=n0+BN
# ---------- pictures
at=Atlas();N=at.N;A,R=at.A,at.R;ht=D['head_tri'];uvh=D['head_uv0'][D['head_loop']]-[2,0];lab=charts(ht,uvh);uvn=uvh.copy()
PUT={5:(4,4,1300),1:(996,4,690),8:(1118,4,690),4:(996,176,690),7:(1104,176,690),0:(996,306,690),9:(1100,306,690),3:(1204,306,690),10:(1204,350,690),2:(996,436,600),6:(996,640,600)}
for c,(px,py,s_) in PUT.items():
    k=lab==c;u=uvh[k].reshape(-1,2);uvn[k]=np.stack([(px+(uvh[k][...,0]-u[:,0].min())*s_)/N,(py+(u[:,1].max()-uvh[k][...,1])*s_)/N],-1)
HW,HH=1236,884;J=raster(uvn*N,np.concatenate([X0['head'][ht],uvh],2),HW,HH,fill=None,pad=8);ok=~np.isnan(J[...,0]);Q=J[...,:3];src=np.asarray(Image.open(TX+'rain_body_diffuse_1001_png_2.png').convert('RGB').resize((2048,2048),Image.LANCZOS)).astype(np.float32)/255
im=np.stack([nd.map_coordinates(src[...,c],[np.nan_to_num((1-J[...,4])*2048-.5),np.nan_to_num(J[...,3]*2048-.5)],order=1,mode='nearest') for c in range(3)],-1).astype(np.float32);inside=np.zeros((HH,HW),bool);inside[432:636,992:1236]=True
f=Face(im.copy(),Q);sk0=np.median(im[ok&(f.y>1.52)&(f.y<1.56)&(f.z>.1)],0);red=im[...,0]/np.maximum(im[...,1],.02)/(sk0[0]/sk0[1]);blur=lambda k,r:np.asarray(Image.fromarray((np.clip(k,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
lipk=blur(np.clip((red-1.13)/.16,0,1)*(f.x<.040)*(f.y>1.368)*(f.y<1.413)*(f.z>.115)*~inside,1.5);skin=np.array(C['skin']);rel=np.clip(im/sk0,0,1.7);f.A=skin*(1+(rel-1)*.45);t=sm(1.33,1.29,f.y)[...,None];f.A=f.A*(1-t)+skin*t
# warmth where blood runs near the skin, cooler round the mouth and under the eyes
f.mix(f.spot((.068,1.432,.12),(.030,.021,.05)),C['blush'],.44 if SI else .34);f.mix(f.spot((0,1.434,.172),(.022,.015,.02)),C['blush'],.24);f.mix(f.spot((.125,1.46,.02),(.022,.04,.05)),C['blush'],.26);f.mix(f.spot((0,1.352,.14),(.024,.014,.03)),C['blush'],.12);f.mul(f.spot((.045,1.449,.13),(.030,.008,.04)),(.90,.84,.86) if SI else (.84,.80,.82))
f.mul(f.spot((0,1.335,.09),(.07,.018,.05)),(.86,.78,.76));f.mix(f.spot((0,1.545,.12),(.06,.03,.06)),np.minimum(skin*1.10,1),.35);f.mix(f.spot((0,1.455,.17),(.006,.028,.03)),np.minimum(skin*1.16,1),.40);f.mix(f.spot((.062,1.455,.12),(.022,.006,.04)),np.minimum(skin*1.15,1),.30)
if SI:
    f.mix(f.spot((.049,1.501,.130),(.036,.0115,.04)),(.62,.50,.55),.42);f.mix(f.spot((.064,1.494,.125),(.022,.009,.04)),(.42,.31,.38),.40);dk=(.90,.84,.82)
    f.line([(.026,1.436),(.038,1.424),(.0465,1.406),(.045,1.392)],.0014,(.84,.74,.72));f.line([(.024,1.4485),(.044,1.4405),(.066,1.4465)],.0012,(.90,.82,.81));f.line([(.030,1.4425),(.046,1.4365),(.060,1.440)],.0010,(.95,.90,.89))
    for a,b in((.004,.006),(-.001,.001),(-.006,-.005)):f.line([(.0885,1.476+a),(.093,1.4765+a+b*.6),(.0975,1.477+a+b*1.4)],.0010,(.94,.90,.88),0)
    for y_,w_ in((1.546,.052),(1.560,.046)):f.line([(0,y_),(.03,y_+.002),(w_,y_-.004)],.0012,(.955,.91,.90))
    f.line([(.0085,1.494),(.010,1.503),(.0085,1.511)],.0010,(.94,.89,.87));f.line([(.040,1.384),(.0445,1.372),(.043,1.360)],.0011,(.92,.85,.84))
    for y_ in(1.322,1.308,1.297):f.line([(0,y_-.003),(.03,y_),(.052,y_+.006)],.0013,(.84,.74,.72))
    for _ in range(70):
        px,py=rng.normal(0,.05),rng.uniform(1.42,1.56);f.mul(np.exp(-(((f.sx-px)**2+(f.y-py)**2)/(.0007+.0008*rng.random())**2))*(f.z>.06)*.30,(.80,.62,.52))
elif GR:
    f.mix(f.spot((.050,1.499,.130),(.034,.0115,.04)),(.50,.29,.13),.42);f.mix(f.spot((.067,1.492,.125),(.019,.008,.04)),(.17,.09,.075),.42);dk=(.84,.76,.74)
    f.line([(.027,1.434),(.037,1.420),(.0425,1.404)],.0013,(.80,.71,.69));f.line([(.026,1.4485),(.044,1.4420),(.064,1.4470)],.0010,(.86,.78,.78))
    for a,b in((.0035,.005),(-.0035,-.0045)):f.line([(.0895,1.476+a),(.094,1.4765+a+b*.6),(.099,1.477+a+b*1.4)],.0009,(.88,.81,.79),0)
    f.line([(0,1.548),(.028,1.5495),(.050,1.545)],.0011,(.93,.88,.87))
    for y_ in(1.322,1.306):f.line([(0,y_-.002),(.025,y_),(.044,y_+.005)],.0011,(.86,.79,.77))
elif BO:
    f.mix(f.spot((.050,1.499,.130),(.036,.0105,.04)),(.56,.36,.30),.34);f.mix(f.spot((.068,1.490,.125),(.019,.0075,.04)),(.16,.09,.08),.55)
    f.mix(f.spot((.052,1.452,.125),(.040,.013,.045)),skin*.985,.40);f.line([(.0265,1.435),(.0375,1.4225),(.0445,1.4055)],.0013,(.84,.755,.735));f.line([(.0245,1.4478),(.044,1.4402),(.065,1.4460)],.0011,(.885,.815,.80));f.line([(.031,1.4418),(.046,1.4362),(.059,1.4392)],.0009,(.95,.905,.90))
    for a,b in((.0042,.006),(-.0005,.001),(-.0055,-.005)):f.line([(.0887,1.4765+a),(.0932,1.477+a+b*.6),(.0980,1.4775+a+b*1.4)],.0010,(.87,.80,.78),0)
    f.line([(.0405,1.3835),(.0448,1.3725)],.0010,(.90,.83,.82))
    f.mul(f.spot((.018,1.4090,.145),(.030,.0085,.05)),(.86,.79,.755));f.mul(f.spot((.047,1.4040,.130),(.014,.014,.05)),(.85,.78,.745))                                 # when she smiles this swells up into the light: without it a pale ring around the lips
elif SA:
    f.mix(f.spot((.050,1.499,.130),(.034,.0100,.04)),(.70,.49,.42),.24);dk=(.90,.84,.82)
    f.line([(.026,1.436),(.038,1.423),(.0460,1.405)],.0013,(.87,.79,.77));f.line([(.024,1.4480),(.044,1.4400),(.066,1.4460)],.0011,(.91,.85,.84));f.mix(f.spot((.050,1.447,.13),(.034,.011,.04)),skin,.45)
    for a,b in((.004,.006),(-.001,.001),(-.006,-.005)):f.line([(.0885,1.476+a),(.093,1.4765+a+b*.6),(.0975,1.477+a+b*1.4)],.0010,(.90,.84,.82),0)
    for y_,w_ in((1.542,.046),(1.555,.050)):f.line([(0,y_),(.03,y_+.002),(w_,y_-.004)],.0012,(.945,.89,.88))
    f.line([(.0075,1.494),(.0090,1.504),(.0075,1.513)],.0011,(.90,.82,.80));f.line([(.041,1.383),(.0450,1.374)],.0010,(.94,.89,.88));f.mix(f.spot((0,1.434,.172),(.018,.013,.02)),C['blush'],.16)
    for _ in range(60):
        px,py=rng.normal(0,.05),rng.uniform(1.42,1.56);f.mul(np.exp(-(((f.sx-px)**2+(f.y-py)**2)/(.0006+.0008*rng.random())**2))*(f.z>.06)*.30,(.80,.62,.52))
elif WA:
    f.mix(f.spot((.050,1.500,.130),(.035,.0115,.04)),(.52,.30,.20),.42);f.mix(f.spot((.068,1.492,.125),(.018,.008,.04)),(.22,.11,.08),.45)
    f.mix(f.spot((.046,1.449,.13),(.032,.011,.04)),np.minimum(skin*1.05,1),.50);f.line([(.028,1.433),(.0385,1.420),(.0435,1.406)],.0012,(.92,.85,.82));f.line([(.030,1.4480),(.046,1.4425),(.062,1.4470)],.0009,(.94,.88,.86))
    for _ in range(46):
        px,py=rng.normal(0,.045),rng.normal(1.446,.018);f.mul(np.exp(-(((f.sx-px)**2+(f.y-py)**2)/(.0006+.0007*rng.random())**2))*(f.z>.06)*.32,(.78,.58,.46))
else:
    f.mix(f.spot((.050,1.500,.130),(.034,.012,.04)),(.46,.25,.17),.45);f.mix(f.spot((.068,1.492,.125),(.018,.008,.04)),(.22,.12,.10),.45)
    f.line([(.027,1.434),(.036,1.419),(.040,1.404)],.0012,(.86,.78,.76));f.line([(.026,1.4485),(.044,1.4425),(.064,1.4475)],.0010,(.88,.81,.80));pass
    for y_ in(1.322,1.306):f.line([(0,y_-.002),(.025,y_),(.044,y_+.005)],.0011,(.86,.79,.77))
# the line of the lashes, drawn on the edge of the lid
Ew=X0['head']+HD['head']['base'];dl=np.linalg.norm(np.stack([f.x,f.y,f.z],-1)-eye0,axis=-1)/er
f.mul(np.clip(1-abs(dl-1.0)/.055,0,1)*(f.y>eye0[1]-.002)*(f.z>.09)*.9,(.18,.12,.12) if not SI else (.30,.22,.22));f.mul(np.clip(1-abs(dl-1.0)/.045,0,1)*(f.y<=eye0[1]-.002)*(f.z>.09)*.5,(.50,.38,.36))
sh=np.clip(im/np.median(im[lipk>.8],0),.5,1.4);lk=lipk[...,None]*.92;lipc=np.array(C['lip'])*(.45+.55*sh);lipc=lipc*(1-.16*sm(1.394,1.401,f.y))[...,None];f.A=f.A*(1-lk)+lipc*lk;f.mix(f.spot((0,1.3835,.17),(.016,.0032,.02)),np.minimum(np.array(C['lip'])*1.5+.10,1),.42)
pore=noise(rng,HH,HW,3,3)*.5+noise(rng,HH,HW,7,7);f.A*=(1+.030*pore+.045*noise(rng,HH,HW,60,60))[...,None];f.A[inside]=(np.array([.17,.02,.024])*np.clip(im/np.maximum(np.median(im[inside&ok],0),.05),.4,1.4))[inside]
A[:HH,:HW]=np.where(ok[...,None],np.clip(f.A,0,1),skin);r_=np.full((HH,HW),.56,np.float32)-.10*f.spot((0,1.545,.12),(.05,.03,.06))-.12*f.spot((0,1.445,.17),(.010,.03,.03))-.07*f.spot((.064,1.452,.12),(.025,.012,.04))+.03*pore;r_=r_*(1-lipk)+(.30 if SI else .34)*lipk;R[:HH,:HW,1]=r_;R[:HH,:HW][inside]=[1,1,1];at.relief((0,0,HW,HH),pore*.35*(1-lipk)+0*r_,.5)
# ---------- the wearer
b=Body({k:v for k,v in FP.items()});hw=lambda V:weights(len(V),head=1.);cc=lambda n:at.C[n]
def common(x,y,sw,ex,ey,eR=84):
    """plain colours, eye"""
    at.cells(x,y,sw);A[ey-eR:ey+eR,ex-eR:ex+eR]=eye(eR,C['iris'],.42,.17);R[ey-eR:ey+eR,ex-eR:ex+eR]=[1,.09,0]
    for S_ in 'LR':V,T,U,n=eyeball(b.P['eye'+S_],er*C['eye'],ex,ey,eR);b.parts.append(Part('eye'+S_,V,T,U,W=weights(len(V),**{'eye'+S_:1.}),N=n))
def whead(V):y=V[:,1];k=sm(1.335,1.395,y+np.clip(V[:,2]-.05,0,.1)*.9);c=sm(1.315,1.280,y);return weights(len(V),neck=(1-k)*(1-c),head=k,chest=(1-k)*c)
# neck of the head piece and body are one skin: the same points and the same light along the seam
RE=border(BT);RE=RE[bodyV[RE][:,1]>1.2];rd,RH=cKDTree(X0['head']).query(bodyV[RE]);RE,RH=RE[rd<1e-3],RH[rd<1e-3]
def seam(Y):
    d,i=cKDTree(Y[RH]).query(Y,4);w=1/(d+1e-5);w/=w.sum(1,keepdims=True);return Y+((BV[RE]-Y[RH])[i]*w[...,None]).sum(1)*(1-sm(.0,.030,d[:,0]))[:,None]
RN=normals(np.concatenate([BV,seam(warp(X0['head']+HD['head']['base']))]),np.concatenate([BT,ht+len(BV)]));RN=RN[RE]+RN[len(BV)+RH];RN/=np.linalg.norm(RN,axis=1,keepdims=True)
def onrim(V):return cKDTree(BV[RE]).query(V)[0]<1e-4
def rimmed(V,n):d,i=cKDTree(BV[RE]).query(V);k=d<1e-4;n=n.copy();n[k]=RN[i[k]];return n
def hpart(k,ratio,uv,keep=None,W=None,post=None,wide=None):
    T=D[k+'_tri'];keep=np.ones(len(T),bool) if keep is None else keep
    if wide is not None:u0=wide;loop=np.arange(len(T)*3).reshape(-1,3);v,t,u=cut(T,loop,u0.reshape(-1,2),keep)
    else:v,t,u=cut(T,D[k+'_loop'],D[k+'_uv0'],keep)
    Y=warp(X0[k]+HD[k]['base']);Y=post(Y) if post else Y;Y=seam(Y) if k=='head' else Y;n=HN[k]['base']+normals(Y,T)-normals(X0[k],T);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    n=rimmed(Y,n) if k=='head' else n;p=Part(k,Y[v],t,u if wide is not None else np.repeat([uv],len(v),0),W=(W or whead)(X0[k][v]),D={m:HD[k][m][v] for m in MOODS},head=True,N=n[v]);p.DN={m:HN[k][m][v] for m in MOODS};b.parts.append(simplify(p,ratio,onrim(p.V) if k=='head' else None,k[0]=='g'));return p
def headparts(brow,lash,ratio=.31):
    h0=hpart('head',ratio,None,wide=uvn)
    for k in('gums_upper','gums_lower'):
        for m,a in((('laugh',.0045),('smile',.003),('talk',.003)) if SI else (('laugh',.0098),('smile',.006),('talk',.009),('shock',.006))):HD[k][m]=HD[k][m]+(np.stack([X0[k][:,0]*.14*(m=='laugh' and not SI),0*X0[k][:,0]-a,0*X0[k][:,0]+.0060*(not SI)],1) if k=='gums_upper' else np.array([0,-.0130,-.0110])*(m=='laugh' and not SI))      # her fuller lip would hide the teeth
        hpart(k,.05,cc('gum' if k=='gums_upper' else 'deep'),(D[k+'_mat']==0)&(X0[k][D[k+'_tri']].mean(1)[:,2]>.098),hw);hpart(k,.18 if GR else .30,cc('teeth'),(D[k+'_mat']==1)&((X0[k][D[k+'_tri']].mean(1)[:,2]>.118)|(k=='gums_upper')),hw)
    hpart('tongue',.5,cc('tongue'),None,hw);hpart('eyebrows',.6,cc('brow'),None,hw,brow);p=hpart('eyelashes',1,cc('lash'),None,hw,lash);p.D['blink']=p.D['blink']+shutline(h0,p.V+p.D['blink'],.0012)     # on closed eyes the lashes lie on the skin, not in it
def browline(V):
    ax=abs(V[:,0]);c=np.linspace(.01,.10,10);y=np.array([np.mean(V[abs(ax-a)<.012,1]) if (abs(ax-a)<.012).any() else np.nan for a in c]);g=~np.isnan(y);return np.interp(ax,c[g],y[g]),ax
def hands(x,y,s,ratio=.26):
    im=np.asarray(Image.open(TX+'rain_hands_diffuse_png_0.png').convert('RGB').resize((s,s),Image.LANCZOS)).astype(np.float32)/255;hm=np.median(im[im.sum(2)>.4],0);h=skin*(1+(np.clip(im/hm,0,1.7)-1)*.6);h[im.sum(2)<.2]=skin;h=h*([.915,.840,.795] if SI else 1);A[y:y+s,x:x+s]=np.clip(h,0,1);R[y:y+s,x:x+s]=[1,.64 if SI else .55,0]
    LP=D['body_loop'];uv=D['body_uv0'];k=uv[LP][:,:,0].min(1)>=1;v,t,u=cut(BT,LP,uv,k);V=BV[v];ww=D['body_w'];gw=list(D['body_groups']);W=weights(len(v));fn=('Index','Middle','Ring','Pinky')
    for S_ in 'LR':
        g=lambda f_:sum(ww[v][:,i] for i,n in enumerate(gw) if n.startswith('DEF') and n.endswith('.'+S_) and f_(n));two=g(lambda n:any(x_+'2' in n for x_ in fn));fa=g(lambda n:any(x_+'1' in n for x_ in fn))*.8+two*.5;fb_=g(lambda n:any(x_+'3' in n or x_+'4' in n for x_ in fn))+two*.5;tt=g(lambda n:'Thumb2' in n or 'Thumb3' in n or 'Thumb_2' in n or 'Thumb_3' in n);q=np.maximum(fa+fb_+tt,1);fa,fb_,tt=fa/q,fb_/q,tt/q
        X=b.warm(V,S_)*(1-np.clip(fa+fb_+tt,0,1))[:,None];fingers(X,S_,fa,fb_,g(lambda n:'Index' in n)/q);X[:,IX['thumb'+S_]]+=tt;m=(V[:,0]>0)==(S_=='L');W[m]=X[m]
    n=normals(BV,BT);b.parts.append(simplify(Part('hands',V,t,np.stack([(x+(u[:,0]-1)*s)/N,(y+(1-u[:,1])*s)/N],1),W=W,N=n[v]),ratio,np.isin(v,np.unique(BT[~k]))))
# ---------- for the tailors of 9 and 11
def whole(V,T,*A_):
    """only what hangs together with the biggest piece"""
    from scipy.sparse.csgraph import connected_components as cc_;lb=cc_(links(len(V),T),False)[1];k=lb==np.bincount(lb).argmax();T=T[k[T[:,0]]];u,i=np.unique(T,return_inverse=True);return (V[u],i.reshape(-1,3),*[a[u] for a in A_])
def sew(o):
    """the pieces (V,T,N,U,W,c) as one net"""
    V=np.concatenate([q[0] for q in o]);ofs=np.cumsum([0]+[len(q[0]) for q in o]);T=np.concatenate([q[1]+k for q,k in zip(o,ofs)]);n,U,W,c=[np.concatenate([q[i] for q in o]) for i in(2,3,4,5)];return weld(V,T,U,n,W,c)
def chestly(W,top=.42):
    """lapels and the cloth under them belong to the chest: never more shoulder than this in one place (gusset.js tells sleeves by it)"""
    k=[IX[n+S2] for S2 in 'LR' for n in('delt','arm','clav')];a=W[:,k].sum(1);f=np.minimum(1,top/np.maximum(a,1e-6));W=W.copy();W[:,k]*=f[:,None];W[:,IX['chest']]+=a*(1-f);return W
def evened(V,T,k=10):
    """open edges without teeth: every point of an edge moves between its two neighbours on it"""
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);q,c=np.unique(np.sort(e,1),axis=0,return_counts=True);q=q[c==1];n=np.bincount(q.ravel(),minlength=len(V));V=V.copy();i=np.nonzero(n==2)[0]
    for a in [.5,-.53]*(k//2):
        s_=np.zeros_like(V);np.add.at(s_,q[:,0],V[q[:,1]]);np.add.at(s_,q[:,1],V[q[:,0]]);V[i]+=a*(s_[i]/2-V[i])
    return V
def heeled(V,h=.027):
    """the heel stays, the toes go down"""
    q=V.copy();q[:,1]-=h*sm(-.015,.078,V[:,2])*sm(.135,.055,V[:,1])*(V[:,1]<.3);return q
fit(b,at,BV,BT,arm,clavk,rng,OUT);Aj,Ej,Hj=b.P['armL'],b.P['foreL'],b.P['handL']
