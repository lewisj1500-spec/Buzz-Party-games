# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_men.py : what the big men on the "Vincent" film rig (Blender Studio, CC-BY) share: base_big.py (contestant 8), base_velvet.py (contestant 10) and base_gary.py (crew, the stagehand) begin with it. Bodies, faces, eyes, moustaches, arms
import sys,os;sys.path.insert(0,sys.argv[-4]);sys.path+=[p for p in os.environ.get('BASE_PY','').split(':') if p]
from base_fit import *;import base_fit
from base_hair import Skin,eyebrow,moustache,flip,strand_box,near_moves
GA=sys.argv[-2]=='gary';BIG=GA or sys.argv[-2]=='big'                                                          # Gary has the frame of the big one, but a face, a skin and colours of his own
NZ=sys.argv[-3];OUT=sys.argv[-1];D=np.load(NZ);rng=np.random.default_rng(5);ip=np.interp;tab=lambda t:(lambda y:curve(t,np.clip(y,min(r[0] for r in t),max(r[0] for r in t))))
S_=1.13 if GA else 1.17 if BIG else 1.03;C=dict(skin=(.880,.645,.530),blush=(.88,.38,.32),lip=(.76,.40,.35),iris=(.24,.150,.075)) if GA else dict(skin=(.925,.690,.600),blush=(.90,.42,.34),lip=(.80,.43,.38),iris=(.24,.35,.36)) if BIG else dict(skin=(.640,.455,.350),blush=(.64,.32,.25),lip=(.50,.255,.22),iris=(.17,.080,.035));B0=G(D['b_55']);H0=G(D['x_neutral']);BT,bm=D['body_tri'],D['body_mat'];jt=lambda n,e=0:G(D['j55_'+n][e][None])[0];three=lambda e:np.mean([jt('fing_%s_2_def_L'%f,e) for f in('ind','mid','lit')],0)
P=dict(hips=[0,.757,.0],spine=[0,.90,.018],chest=[0,1.06,.015],neck=[0,1.325,-.004],head=[0,1.425,.012],clavL=[.022,1.262,0.],armL=[.112,1.238,-.008],foreL=jt('forearm_fk_L'),handL=jt('hand_fk_L'),fingAL=three(0),fingBL=three(1),thumbL=jt('fing_thumb_2_def_L'),legL=jt('thigh_fk_L'),shinL=jt('shin_fk_L'),footL=jt('foot_fk_L'));P={k:np.array(v,float) for k,v in P.items()};P['deltL']=P['armL'].copy();P['twistL']=.45*P['foreL']+.55*P['handL']
E=G(D['eyeball_L_v']);q=np.linalg.lstsq(np.c_[2*E,np.ones(len(E))],(E**2).sum(1),rcond=None)[0];eye0=q[:3];er=float(np.sqrt(q[3]+(q[:3]**2).sum()))
hd=P['fingAL']-P['handL'];pn=np.cross(hd,jt('fing_lit_2_def_L')-jt('fing_ind_2_def_L'));pn*=np.sign(-pn[1])
# ---------- build: BIG the widest shoulders of all, a chest like a barrel; the other one short and round, very upright
u=(P['foreL']-P['armL'])/np.linalg.norm(P['foreL']-P['armL']);m=B0*np.c_[np.sign(B0[:,:1]),np.ones((len(B0),2))];ta=(m-P['armL'])@u;da=np.linalg.norm(m-P['armL']-ta[:,None]*u,axis=1);isarm=np.zeros(len(B0),bool);isarm[np.unique(BT[(bm==2)])]=True;isarm&=B0[:,1]>.5;arm=np.where(isarm,1.,sm(.0,.05,ta)*sm(.078,.056,da)*(m[:,0]>.09));leg=sm(.80,.66,B0[:,1])*(1-arm)
sleeve=np.zeros(len(B0),bool);sleeve[np.unique(BT[bm==0])]=True;BUILD=dict(torso=tab([[.60,1.05,1,1],[1.05,1.16,1.10,1.06],[1.15,1.30,1.12,1.10],[1.26,1.30,1.12,1.12],[1.36,1.42,1.18,1.12]]) if BIG else tab([[.60,1,1,1],[1.15,1.04,1.0,1.0],[1.26,1.04,1.0,1.0],[1.36,1.30,1.12,1.02]]),arm=(lambda t:ip(t,[0,.2,.5,1,2],[1.24,1.24,1.20,1.1,1])) if BIG else (lambda t:ip(t,[0,.2,.5,1,2],[1.0,.90,.86,.86,1])),leg=lambda y:0*y+1.,shift=.046 if BIG else .012,up=.004 if BIG else 0)
fg=Figure(B0,BT,arm,leg,P,BUILD);V1_=fg.V;BUILD['arm']=(lambda t:ip(t,[0,.7,1,1.3,1.6,2,2.5],[1.50,1.74,1.66,1.78,1.58,1.30,1.24])) if BIG else (lambda t:ip(t,[0,.7,1,1.3,1.6,2,2.5],[1.1,1.1,1.1,1.1,1.08,1.08,1.08]));V2_=fg.warp(B0,arm,leg);BV=np.where((sleeve&(arm>0))[:,None],V1_,V2_);FP=dict(fg.P);a_=.66 if BIG else .78;o_=FP['armL'].copy();ro=np.array([[np.cos(a_),-np.sin(a_),0],[np.sin(a_),np.cos(a_),0],[0,0,1.]])
for k in('foreL','handL','fingAL','fingBL','thumbL','twistL'):FP[k]=o_+ro@(FP[k]-o_)
FP['palm']=ro@(pn/np.linalg.norm(pn));sg_=np.where(BV[:,:1]<0,-1.,1.);m_=BV*np.c_[sg_,sg_*0+1,sg_*0+1];m_=m_+((m_-o_)@ro.T+o_-m_)*arm[:,None];BV=m_*np.c_[sg_,sg_*0+1,sg_*0+1];FP['eyeL']=eye0.copy();b=Body(FP);clavk=sm(.03,.09,abs(BV[:,0]))*sm(1.14,1.23,BV[:,1])
base_fit.MINE.update(collar='knit',waist='plain',turnup='cotton',strap='plain',crown='cotton',peak='cotton',pouch='plain',tape='plain',radio='plain',**{'pass':'plain'}) if GA else base_fit.MINE.update(collar='cotton',band='cotton',waist='wool',turnup='wool',brace='plain',band_='plain',brass='plain') if BIG else base_fit.MINE.update(jacket='wool',lapel='satin',cuff='satin',scarf='satin',frog='satin',tee='cotton')
# ---------- the faces
def warp(X):
    d=np.zeros_like(X);x,y,z=X.T;sx=np.sign(x);ax=abs(x);g=lambda c,r:np.exp(-(((ax-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2))
    low=np.clip(1.47-y,0,.12)*sm(1.29,1.34,y);nk=sm(1.36,1.32,y)
    if GA:                                                                                                     # soft and round: full cheeks low down, a small snub nose, a gentle chin on a second one, ears that stick out a little
        k=g((.064,1.425,.085),(.040,.044,.06));d[:,0]+=sx*.0125*k;d[:,1]-=.0030*k;k=g((.095,1.505,.0),(.03,.05,.05));d+=((X-np.stack([sx*.075,0*y+1.50,0*z],1))*[.30,.10,.10])*k[:,None]
        k=g((0,1.488,.180),(.030,.030,.036));d+=((X-[0,1.498,.150])*[.10,.16,-.20])*k[:,None];d[:,1]+=.0050*k;k=g((0,1.525,.165),(.012,.022,.03));d[:,2]-=.0030*k
        k=g((.064,1.462,.105),(.034,.030,.05));d[:,0]+=sx*.0100*k;d[:,2]+=.0080*k;d[:,1]+=.0010*k;k=g((.040,1.550,.125),(.040,.014,.05));d[:,2]-=.0010*k;d[:,1]+=.0020*k
        k=g((0,1.375,.125),(.05,.028,.05));d+=((X-[0,1.395,.09])*[.26,.02,-.06])*k[:,None];k=g((0,1.352,.100),(.058,.022,.05));d[:,2]+=.0050*k;d[:,0]+=x*.40*k;d[:,1]-=.001*k;k=g((0,1.356,.135),(.034,.026,.040));d[:,2]-=.0105*k;d[:,1]+=.0050*k;k=g((0,1.325,.080),(.060,.024,.045));d[:,2]+=.0120*k;d[:,1]-=.0060*k     # (and more under it)
        d[:,0]+=sx*.006*sm(.045,.085,ax);d[:,1]+=low*.10;d[:,0]+=x*.92*nk;d[:,2]+=z*.44*nk
    elif BIG:                                                                                                  # kind and broad: a square jaw, a short strong nose, heavy brows
        k=g((.066,1.415,.075),(.042,.045,.06));d[:,0]+=sx*.0105*k;k=g((.095,1.505,.0),(.03,.05,.05));d+=((X-np.stack([sx*.075,0*y+1.50,0*z],1))*.08)*k[:,None]
        k=g((0,1.488,.180),(.030,.028,.034));d+=((X-[0,1.490,.150])*[.26,.06,.02])*k[:,None];k=g((0,1.525,.165),(.012,.022,.03));d[:,0]+=x*.34*k;d[:,2]+=.0025*k
        k=g((.036,1.556,.125),(.040,.016,.05));d[:,2]+=.0052*k;d[:,1]-=.0022*k;k=g((0,1.375,.125),(.05,.028,.05));d+=((X-[0,1.395,.09])*[.22,.10,.10])*k[:,None]
        k=g((.064,1.465,.105),(.030,.028,.05));d[:,0]+=sx*.0065*k;d[:,2]+=.0060*k;d[:,1]+=.002*k;d[:,0]+=sx*.004*sm(.045,.085,ax);d[:,1]+=low*.02;d[:,0]+=x*1.02*nk;d[:,2]+=z*.46*nk
    else:                                                                                                      # round and proud: full cheeks, a high bridge, a firm small chin on a second one
        k=g((.062,1.420,.090),(.040,.040,.055));d[:,0]+=sx*.0080*k;d[:,1]-=.0020*k;k=g((.095,1.505,.0),(.03,.05,.05));d+=((X-np.stack([sx*.075,0*y+1.50,0*z],1))*.16)*k[:,None]
        k=g((0,1.488,.180),(.030,.030,.034));d+=((X-[0,1.496,.150])*[.24,.22,.12])*k[:,None];k=g((0,1.520,.165),(.013,.020,.03));d[:,2]+=.0062*k;d[:,0]+=x*.20*k
        k=g((.040,1.550,.125),(.040,.014,.05));d[:,2]+=.0036*k;k=g((.066,1.462,.100),(.032,.032,.05));d[:,0]+=sx*.0085*k;d[:,2]+=.0070*k;d[:,1]+=.0012*k
        k=g((0,1.372,.125),(.034,.024,.04));d[:,2]+=.0010*k;d[:,0]+=x*.22*k;k=g((0,1.352,.100),(.055,.022,.05));d[:,2]+=.0040*k;d[:,0]+=x*.34*k;d[:,1]-=.002*k;d[:,0]+=sx*.0085*sm(.045,.085,ax);d[:,1]+=low*.13
        hi=np.clip(y-1.58,0,.2);d[:,1]+=hi*.20*np.exp(-(x/.075)**2-((z-.02)/.10)**2);d[:,0]+=x*.13*sm(1.525,1.585,y)*sm(-.02,.02,y-1.5);d[:,0]+=x*.80*nk;d[:,2]+=z*.52*nk;k=g((0,1.366,.128),(.022,.016,.035));d[:,2]+=.0070*k;d*=1-.92*sm(1.75,1.12,np.linalg.norm(np.stack([ax,y,z],1)-eye0,axis=1)/er)[:,None]     # (the lids stay on the eye)
    return X+d
ht,hm=D['head_tri'],D['head_mat'];uvh=D['head_uv0'][D['head_loop']];lab=charts(ht,uvh);HD={};HN={};n0=G(D['n_neutral'])
for m_ in dict.fromkeys(MOODS+['brows','smirk','browl','level']):HD[m_]=G(D['x_'+m_])-H0;HN[m_]=G(D['n_'+m_])-n0
tm=np.zeros(len(H0),bool);tm[np.unique(ht[hm==2])]=True;gr={n:i for i,n in enumerate(D['head_groups'])};hw_=D['head_w'];BW=np.setdiff1d(np.unique(ht[hm==1]),np.unique(ht[hm==0]))
def group(p,add=False):
    o=np.zeros(len(H0))
    for n,i in gr.items():
        if n.startswith(p):q=hw_[hw_[:,1]==i];j=q[:,0].astype(int);o[j]=np.minimum(o[j]+q[:,2],1) if add else np.maximum(o[j],q[:,2])
    return o if add else np.where(tm,o,0)
tu,tl,tn=group('teeth_up'),group('teeth_low'),group('tongue',True)
for n,k in(('laugh',.0085),('smile',.0045),('talk',.0065),('shock',.004)):HD[n][:,1]-=tu*k;HD[n][:,2]+=tu*k*.25
for n,k in(('laugh',1),('smile',.55),('talk',.95),('shock',1),('oh',.7)):HD[n]=HD[n]+tl[:,None]*np.array([0,-.0125,-.007])*k
for n,k in(('laugh',1),('talk',.8),('shock',1.5),('oh',.8)):HD[n]=HD[n]+tn[:,None]*np.array([0,-.011,-.009])*k
RS=(dict(smirk=.30,smile=.10,brows=.40,level=.10,wide=.10,browl=.0) if GA else dict(smirk=.22,smile=.40,brows=.42,level=.20,wide=.08,browl=.0) if BIG else dict(smirk=.42,smile=.42,browl=.0,brows=.48,level=.24,wide=.05));BD=sum(HD[m_]*k for m_,k in RS.items())*(1-tm)[:,None];BN=sum(HN[m_]*k for m_,k in RS.items())
for n in('sad','angry','think','shock','oh','laugh','smile','smug'):HD[n]=HD[n]-BD;HN[n]=HN[n]-BN
HD['blink']=HD['blink']-HD['wide']*RS['wide'];HN['blink']=HN['blink']-HN['wide']*RS['wide'];HD['wide']=HD['wide']*(1-RS['wide']);top_=sm(1.665,1.605,H0[:,1])[:,None]
if GA:
    for m_,k in(('browl',.80),('browr',.80),('worry',.78),('shock',.85)):HD[m_]=HD[m_]*(1-(1-k)*sm(1.535,1.555,H0[:,1])[:,None])      # his brows stay below the cap
for m_ in HD:HD[m_]=HD[m_]*top_
HX=np.where(tm[:,None],H0,warp(H0)+BD)
if GA or not BIG:                                                                                              # a round chin instead of Vincent's pointed one
    ck=(np.exp(-((H0[:,0]/.050)**2+((H0[:,1]-1.352)/.034)**2+((H0[:,2]-.115)/.055)**2)**2)*(~tm)*(hm_skin:=np.isin(np.arange(len(H0)),ht[(hm==0)&(lab!=0)])))[:,None];Ml=links(len(H0),ht);X_=HX
    for _ in range(60 if GA else 26):X_=X_+ck*.6*(Ml@X_-X_)
    HX=X_+normals(X_,ht)*(.0020 if GA else .0035)*ck
HX=HX-np.outer(tl,[0,.0125,.007]);RAW=normals(H0,ht);HNN=n0+BN+normals(HX,ht)-RAW;HNN/=np.linalg.norm(HNN,axis=1,keepdims=True)+1e-9
# ---------- pictures
at=Atlas();N=at.N;A,R=at.A,at.R;fit(b,at,BV,BT,arm,clavk,rng,OUT);base_fit.WIDE=.158 if BIG else .124;Aj,Ej,Hj=b.P['armL'],b.P['foreL'],b.P['handL'];cc=lambda n:at.C[n];hw=lambda V:weights(len(V),head=1.);T=BT
FX,FY=1236,668;uvn=np.stack([uvh[...,0]*FX,(1-uvh[...,1])/.5401*FY],-1)/N;J=raster(uvn*N,np.concatenate([H0[ht],uvh,np.repeat(hm[:,None,None],3,1).astype(float),np.repeat((lab==0)[:,None,None],3,1).astype(float)],2),FX,FY,fill=None,pad=6);ok=~np.isnan(J[...,0]);Q=J[...,:3];src=np.asarray(Image.open(NZ.replace('.npz','_skin.png')).convert('RGB').resize((2048,2048),Image.LANCZOS)).astype(np.float32)/255;at2=lambda im,U,V:np.stack([nd.map_coordinates(im[...,c],[(1-V)*2048-.5,U*2048-.5],order=1,mode='nearest') for c in range(3)],-1).astype(np.float32)
im=at2(src,np.nan_to_num(J[...,3]),np.nan_to_num(J[...,4]));mt=np.round(np.nan_to_num(J[...,5]));inside=ok&(np.nan_to_num(J[...,6])>.5);teeth=ok&(mt==2);skin=np.array(C['skin']);f=Face(im.copy(),Q);sk0=np.median(im[ok&(f.y>1.59)&(f.y<1.63)&(f.z>.1)],0);blur=lambda k,r:np.asarray(Image.fromarray((np.clip(k,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
red=im[...,0]/np.maximum(im[...,1],.02)/(sk0[0]/sk0[1]);lipk=blur(np.clip((red-1.10)/.18,0,1)*(f.x<.036)*(f.y>1.405)*(f.y<1.452)*(f.z>.115)*~inside*~teeth,1.2);rel=np.clip(im/sk0,.3,1.5);f.A=skin*(1+(rel-1)*.34)
if GA:                                                                                                         # red cheeks and ears from carrying things, a soft shadow where he shaved yesterday
    f.mix(f.spot((.064,1.470,.12),(.034,.026,.055)),C['blush'],.36);f.mix(f.spot((0,1.488,.185),(.022,.018,.028)),C['blush'],.26);f.mix(f.spot((.105,1.52,.0),(.022,.04,.05)),C['blush'],.46);f.mul(f.spot((.038,1.500,.13),(.022,.008,.04)),(.94,.87,.87));f.mix(f.spot((0,1.600,.14),(.06,.03,.06)),np.minimum(skin*1.05,1),.35);f.mix(f.spot((0,1.505,.18),(.007,.024,.03)),np.minimum(skin*1.10,1),.30)
    f.mul(np.clip(f.spot((0,1.382,.13),(.058,.036,.07))+f.spot((.070,1.41,.06),(.026,.050,.055)),0,1),(.90,.865,.855));f.line([(.018,1.4985),(.036,1.4905),(.056,1.4955)],.0011,(.93,.84,.83));f.line([(.025,1.482),(.038,1.466)],.0014,(.93,.84,.82))
elif BIG:                                                                                                      # freckles all over, red cheeks, ginger stubble where the beard begins
    f.mix(f.spot((.062,1.476,.12),(.030,.022,.055)),C['blush'],.32);f.mix(f.spot((0,1.484,.185),(.022,.018,.028)),C['blush'],.30);f.mix(f.spot((.105,1.52,.0),(.022,.04,.05)),C['blush'],.40);f.mul(f.spot((.038,1.500,.13),(.022,.008,.04)),(.93,.84,.84));f.mix(f.spot((0,1.600,.14),(.06,.03,.06)),np.minimum(skin*1.05,1),.35);f.mix(f.spot((0,1.505,.18),(.007,.024,.03)),np.minimum(skin*1.08,1),.30)
    f.mix(np.clip(f.spot((0,1.385,.13),(.060,.040,.07))+f.spot((.072,1.42,.06),(.024,.060,.055)),0,1),(.70,.38,.22),.45);f.line([(.018,1.4985),(.036,1.4905),(.056,1.4955)],.0012,(.90,.78,.77));f.line([(.024,1.482),(.037,1.466),(.044,1.448)],.0015,(.89,.77,.74))
    for y_,w_ in((1.594,.036),(1.609,.040)):f.line([(0,y_),(w_*.5,y_+.0025),(w_,y_-.004)],.0012,(.95,.89,.87))
    fw=ok&(~inside)&(~teeth)&(f.z>.03)&(f.y>1.44);fw=fw*(np.exp(-((f.x-.034)/.030)**2-((f.y-1.492)/.018)**2)+.30*np.exp(-(f.x/.07)**2-((f.y-1.590)/.030)**2)+.10*np.exp(-((f.x-.075)/.02)**2-((f.y-1.50)/.035)**2));fw=fw.ravel()/fw.sum()
    for k in rng.choice(fw.size,430,p=fw):r=.0007+.0010*rng.random();k=np.unravel_index(k,f.x.shape);bx=(slice(max(k[0]-14,0),k[0]+15),slice(max(k[1]-14,0),k[1]+15));q=np.exp(-((f.sx[bx]-f.sx[k])**2+(f.y[bx]-f.y[k])**2+(f.z[bx]-f.z[k])**2)/r**2)*(.22+.40*rng.random());f.A[bx]=f.A[bx]*(1-q[...,None]*(1-np.array([.80,.56,.44])))
else:                                                                                                          # a clean head that shines, heavy lids, a chin shaved an hour ago
    f.mix(f.spot((.064,1.474,.12),(.030,.022,.055)),C['blush'],.22);f.mix(f.spot((0,1.484,.190),(.022,.018,.028)),C['blush'],.18);f.mul(f.spot((.038,1.498,.13),(.025,.0105,.04)),(.87,.80,.79));f.mul(f.spot((.036,1.545,.13),(.026,.008,.04)),(.86,.78,.76));f.mix(f.spot((0,1.505,.18),(.007,.024,.03)),np.minimum(skin*1.16,1),.35);f.mix(f.spot((0,1.610,.13),(.06,.035,.07)),np.minimum(skin*1.13,1),.45)
    f.mul(np.clip(f.spot((0,1.380,.13),(.052,.030,.06))+f.spot((.062,1.40,.08),(.034,.040,.055)),0,1),(.84,.82,.82));f.mul(f.spot((0,1.350,.10),(.08,.020,.05)),(.80,.74,.72));f.line([(.022,1.480),(.036,1.463),(.045,1.441),(.045,1.424)],.0018,(.72,.61,.58));f.line([(.018,1.4985),(.036,1.4895),(.056,1.4950)],.0015,(.87,.80,.78));f.line([(.026,1.4900),(.040,1.4840),(.052,1.4865)],.0012,(.92,.87,.86))
    for a,b_ in((.0045,.007),(-.0005,.0005),(-.0055,-.006)):f.line([(.079,1.520+a),(.084,1.5205+a+b_*.6),(.090,1.521+a+b_*1.4)],.0011,(.80,.72,.70),0)
    for y_,w_ in((1.590,.042),(1.606,.048),(1.622,.040)):f.line([(0,y_),(w_*.5,y_+.0025),(w_,y_-.004)],.0014,(.85,.78,.76))
    for a,b_ in((.006,.0075),(-.0005,.0005),(-.0065,-.0075)):f.line([(.0650,1.5205+a*.55),(.0672,1.5205+a*.8+b_*.25),(.0694,1.5205+a+b_*.6)],.0011,(.84,.77,.75))                 # he laughs a lot
Ew=np.linalg.norm(np.stack([f.x,f.y,f.z],-1)-eye0,axis=-1)/er;f.mul(np.clip(1-abs(Ew-1.0)/.05,0,1)*(f.y>eye0[1])*(f.z>.09)*.7,(.42,.30,.28));f.mul(np.clip(1-abs(Ew-1.0)/.04,0,1)*(f.y<=eye0[1])*(f.z>.09)*.4,(.66,.48,.45))
sh=np.clip(im/np.median(im[lipk>.6],0),.5,1.4) if (lipk>.6).any() else 1.;lk=lipk[...,None]*.80;f.A=f.A*(1-lk)+np.array(C['lip'])*(.5+.5*sh)*lk;pore=noise(rng,FY,FX,3,3)*.5+noise(rng,FY,FX,7,7);f.A*=(1+.030*pore+.035*noise(rng,FY,FX,60,60))[...,None];f.A[inside]=(np.array([.17,.022,.024])*np.clip(im/np.maximum(np.median(im[inside],0),.05),.4,1.4))[inside];f.A[teeth]=(.92,.89,.83)
hk=np.maximum(sm(1.503,1.540,f.y)*sm(.084,.062,f.z)*(f.x>.045)*(f.x<.080),sm(1.440,1.475,f.y)*sm(.0,-.02,f.z))*(~teeth)*(~inside);f.mix(hk*np.clip(.78+.25*pore,0,1),(.30,.205,.145) if GA else (.66,.36,.22) if BIG else (.30,.20,.15),.10)
A[:FY,:FX]=np.where(ok[...,None],np.clip(f.A,0,1),skin);r_=np.full((FY,FX),.56,np.float32)-.10*f.spot((0,1.60,.14),(.05,.03,.06))-.14*f.spot((0,1.49,.19),(.016,.03,.03))+.03*pore;r_=r_ if BIG else r_-.13*sm(1.615,1.655,f.y);r_=r_*(1-lipk)+.42*lipk;R[:FY,:FX,1]=r_;R[:FY,:FX][inside]=[1,.9,0];R[:FY,:FX][teeth]=[1,.30,0];at.relief((0,0,FX,FY),pore*.42*(1-lipk),.5)
at.cells(1040,956,dict(tee=((.86,.82,.72),.75,0),sole=((.12,.085,.065),.75,0),lid=((.085,.055,.040) if GA else (.20,.095,.060) if BIG else (.05,.032,.026),.5,0),skin=(C['skin'],.55,0),shoe=((.115,.080,.060) if GA else (.30,.165,.085) if BIG else (.035,.030,.034),.50 if BIG else .22,0),sock=((.16,.16,.18) if GA else (.33,.30,.26) if BIG else (.10,.085,.10),.85,0),brass=((.72,.56,.30),.34,.8),gold=((.95,.68,.26),.24,.85),button=((.90,.85,.74) if BIG else (.95,.68,.26),.28,0 if BIG else .85),lace=((.80,.66,.42),.8,0)))
ex,ey,eR=1130,1132,84;A[ey-eR:ey+eR,ex-eR:ex+eR]=eye(eR,C['iris'],.41,.17);R[ey-eR:ey+eR,ex-eR:ex+eR]=[1,.09,0]
for n_,r_ in (dict(front=(1244,4,800,434),back=(1244,442,800,434),strap=(4,680,1228,60),waist=(4,746,1228,60),turnup=(4,812,1228,60),collar=(4,884,900,64),peak=(910,884,1130,64),hair=(4,956,440,620),arms=(630,956,404,250),crown=(640,1222,352,352),card=(1000,1222,140,190),pouch=(1000,1420,280,154),tape=(1150,1222,130,190),sleeveL=(4,1584,560,460),sleeveR=(568,1584,560,460),legL=(1290,956,374,1088),legR=(1670,956,374,1088)) if GA else dict(front=(1244,4,800,434),back=(1244,442,800,434),brace=(4,680,1228,60),waist=(4,746,1228,60),turnup=(4,812,1228,60),collar=(4,884,900,64),band=(910,884,1130,64),hair=(4,956,440,620),arms=(630,956,404,250),boot=(640,1222,352,352),teef=(1000,1222,280,352),sleeveL=(4,1584,560,460),sleeveR=(568,1584,560,460),legL=(1290,956,374,1088),legR=(1670,956,374,1088)) if BIG else
    dict(front=(1244,4,800,434),back=(1244,442,800,434),scarf=(4,680,1228,92),shirtcollar=(4,776,1228,92),lapel=(4,884,1500,64),cuff=(1512,884,532,64),arms=(630,956,404,250),puff=(640,1222,352,352),teef=(1000,1222,280,352),frog=(4,956,440,300),sleeveL=(4,1584,560,460),sleeveR=(568,1584,560,460),legL=(1290,956,374,1088),legR=(1670,956,374,1088))).items():at.field(n_,*r_)
TB,BB=(450,956,120,300),(450,1262,120,300)
if GA:strand_box(A,R,TB,((.12,.075,.050),(.24,.155,.105),(.38,.26,.18)),rng,.50,.60);strand_box(A,R,BB,((.13,.080,.055),(.23,.150,.100),(.36,.25,.17)),rng,.52,.65)
elif BIG:strand_box(A,R,TB,((.36,.125,.035),(.66,.275,.085),(.90,.48,.19)),rng,.50,.60);strand_box(A,R,BB,((.34,.125,.040),(.60,.26,.09),(.80,.42,.18)),rng,.52,.65)
else:strand_box(A,R,TB,((.045,.036,.033),(.135,.108,.098),(.62,.59,.565)),rng,.44,.72);strand_box(A,R,BB,((.030,.022,.020),(.085,.064,.056),(.24,.21,.20)),rng,.48,.65)
# ---------- head and eyes
def whead(V):k=sm(1.375,1.445,V[:,1]+np.clip(V[:,2]-.03,0,.1));c=sm(1.33,1.27,V[:,1]);return weights(len(V),neck=(1-k)*(1-c),head=k,chest=(1-k)*c)
keep=~((tl[ht].min(1)>.3)&(H0[ht].mean(1)[:,2]<.108))&~((HX[ht][...,1].max(1)<(1.250 if GA else 1.285))&(hm==0))&~np.isin(ht,BW).all(1);v,t,uu=cut(ht,np.arange(len(ht)*3).reshape(-1,3),uvn.reshape(-1,2),keep);p=Part('head',HX[v]-(HNN[v]*[1,0,1])*(.012*sm(1.318,1.296,H0[v][:,1]))[:,None],t,uu,W=np.where(tm[v][:,None],hw(v),whead(H0[v])),D={m_:HD[m_][v] for m_ in MOODS},head=True,N=HNN[v]);p.DN={m_:HN[m_][v] for m_ in MOODS};p=rounder(p);b.parts.append(simplify(p,(4300 if BIG else 5200)/len(p.T)))
for S2 in 'LR':V,T_,U,n=eyeball(b.P['eye'+S2],er*np.array([1,1,.985]),ex,ey,eR);t_=(1 if S2=='L' else -1)*(.095 if BIG else .135);Ry=np.array([[np.cos(t_),0,np.sin(t_)],[0,1,0],[-np.sin(t_),0,np.cos(t_)]]);V=(V-b.P['eye'+S2])@Ry.T+b.P['eye'+S2];n=n@Ry.T;b.parts.append(Part('eye'+S2,V,T_,U,W=weights(len(V),**{'eye'+S2:1.}),N=n))
for s in(1,-1):
    e_=eye0*[s,1,1];q=HX-e_;w_=np.linalg.norm(q,axis=1)/er;k=np.where((w_>.97)&(w_<1.07)&(q[:,2]>.25*er)&(q[:,1]>-.10*er)&(~tm))[0];a=np.arctan2(q[k,1]+.35*er,q[k,0]*s);z=[]
    for lo_ in np.linspace(.25,2.75,13):
        c_=k[abs(a-lo_)<.12]
        if len(c_):z.append(c_[np.argmin(np.linalg.norm(q[c_][:,:2]+[0,.35*er],axis=1))])
    z=np.array(list(dict.fromkeys(z)));sf=lambda X:.5*X+.25*(np.r_[X[:1],X[:-1]]+np.r_[X[1:],X[-1:]]);C_=sf(HX[z]);n=sf(HNN[z]);n/=np.linalg.norm(n,axis=1,keepdims=True);t_=np.linspace(0,1,len(z));r_=.0013*np.sin(np.pi*np.clip(t_*.9+.05,0,1))**.6
    V,T_=tube(C_+n*.0006,np.stack([r_,r_],1),5,up=(0,0,1));o_=np.repeat(np.arange(len(z)),5);p=Part('lash',V,T_,np.repeat([cc('lid')],len(V),0),W=hw(V),D={m_:(sf(HD[m_][z]))[o_] for m_ in MOODS},head=True);p.DN={m_:0*p.D[m_] for m_ in MOODS};p.D['blink']=p.D['blink']+shutline(b.parts[0],p.V+p.D['blink'],.0008);b.parts.append(p)
sk=np.unique(ht[(hm==0)&(lab!=0)]);skn=Skin(HX[sk],HNN[sk],{n:HD[n][sk] for n in MOODS});br_=HX[BW];br_=br_[br_[:,0]>0];xs=np.linspace(br_[:,0].min()+.004,br_[:,0].max()-.004,6);md=[br_[abs(br_[:,0]-x_)<.008][:,1].mean() for x_ in xs]
if GA:md=[y_+(.0034-.0052*i/5) for i,y_ in enumerate(md)]
HB=(.0046,.0066,.0072,.0068,.0056,.0034) if GA else (.0050,.0074,.0082,.0076,.0062,.0036) if BIG else (.0060,.0088,.0097,.0090,.0070,.0040)
if not BIG:md=[y_+(.0030-.0060*i/5) for i,y_ in enumerate(md)]                                          # friendly: the inner ends a little higher
bw=eyebrow(skn,[[x_,y_+.0015,h_] for x_,y_,h_ in zip(xs,md,HB)],BB,hw,MOODS,(0,1.55,.0),thick=.0054 if BIG else .0070,tufts=9,lean=.42);bw=[simplify(q,.62) for q in bw];b.parts+=bw+flip(bw)
def lipz(x,y):q=skn.X[skn.X[:,2]>.10];d=(q[:,0]-x)**2+(q[:,1]-y)**2;return np.sort(q[np.argsort(d)[:5],2])[-2:].mean()
def tache(xs,yf,rf,n,tip,body,ratio,lift=.0042):
    """a moustache along xs, both halves"""
    pth=[];ra=[]
    for x_ in xs:t_=(x_-xs[0])/(xs[-1]-xs[0]);y_=yf(t_);pth.append([x_,y_,lipz(min(x_,.062),y_)-max(x_-.062,0)*.55+lift]);ra.append(rf(t_))
    pth=np.array(pth);f_=np.polyval(np.polyfit(xs,pth[:,2],2),xs);pth[:,2]=f_+max(0,(pth[:,2]-f_).max())*.7;ta=moustache(skn,np.c_[pth,ra],TB,hw,MOODS,(0,1.46,.03),n=n,tip=tip,body=body)
    for q in ta:q.D['laugh']=q.D['laugh']+[0,.004,.006];q.D['smile']=q.D['smile']+[0,.002,.004]
    if not BIG:                                                                                                # the mouth may grow as wide as it likes, a moustache keeps its shape
        for q in ta:q.D['smug']=q.D['smug']*[.42,.85,1.]+[0,0,.0025];q.D['smile']=q.D['smile']*[.7,1,1];q.D['laugh']=q.D['laugh']*[.8,1,1]
    ta=[simplify(q,ratio) for q in ta];b.parts+=ta+flip(ta);return pth
if GA:pass
elif BIG:tache(np.linspace(.0010,.0560,13),lambda t:1.4545-.004*t-.030*t**1.7,lambda t:(.0132*(1-t**3.)**.7+.0022,.0115*(1-t**2.4)**.6+.0022),9,.0020,.86,.48)
else:tache(np.linspace(.0010,.0730,15),lambda t:1.4570-.003*t-.0165*t**1.35+.0045*sm(.72,1.,t),lambda t:(.0156*(1-t**2.5)**.75+.0024,.0130*(1-t**2.3)**.7+.0022),12,.0022,.84,.58)
# ---------- arms and hands of the film figure
LP=D['body_loop'];ub=D['body_uv0'];cen=B0[BT].mean(1);k=(bm==2)&(cen[:,1]>.5)&(abs(cen[:,0])>.125);k&=BIG|(along(mir(BV[BT].mean(1)))>1.66);uq=ub[LP][k].reshape(-1,2);lo,hi=uq.min(0),uq.max(0);x_,y_,w_,h_=at.F['arms'];gx,gy=np.meshgrid((np.arange(w_)-4+.5)/(w_-8),(np.arange(h_)-4+.5)/(h_-8));hi_=at2(src,lo[0]+gx.ravel()*(hi-lo)[0],hi[1]-gy.ravel()*(hi-lo)[1]).reshape(h_,w_,3);hm_=np.median(hi_.reshape(-1,3)[hi_.sum(2).ravel()>1.2],0);A[y_:y_+h_,x_:x_+w_]=np.clip(skin*(1+(np.clip(hi_/hm_,.4,1.5)-1)*.45)*(1+.05*noise(rng,h_,w_,14,14))[...,None],0,1);R[y_:y_+h_,x_:x_+w_]=[1,.56,0]
if BIG and not GA:                                                                                             # freckles on the arms as well
    q=np.zeros((h_,w_),np.float32);q[rng.integers(0,h_,1500),rng.integers(0,w_,1500)]=1;q=nd.gaussian_filter(q,1.1);q/=q.max();A[y_:y_+h_,x_:x_+w_]*=1-q[...,None]*.55*(1-np.array([.80,.56,.44]))
v,t,u_=cut(BT,LP,ub,k);V=BV[v];uu=(u_-lo)/(hi-lo);uu=np.stack([(x_+4+uu[:,0]*(w_-8))/N,(y_+4+(1-uu[:,1])*(h_-8))/N],1);gw={n:i for i,n in enumerate(D['body_groups'])};ww=np.zeros((len(B0),len(gw)),'f4');q=D['body_w'];ww[q[:,0].astype(int),q[:,1].astype(int)]=q[:,2];W=weights(len(v))
for S2 in 'LR':
    g=lambda pt:sum(ww[v][:,i] for n,i in gw.items() if n.endswith('_'+S2) and pt(n));fa=g(lambda n:'fing_' in n and 'thumb' not in n and '_2_def' in n);fb_=g(lambda n:'fing_' in n and 'thumb' not in n and('_3_def' in n or '_4_def' in n));tt=g(lambda n:'thumb_2_def' in n or 'thumb_3_def' in n);X=b.warm(V,S2)*(1-np.clip(fa+fb_+tt,0,1))[:,None];fingers(X,S2,fa,fb_,g(lambda n:'fing_ind' in n and 'fix' not in n and '_1_' not in n));X[:,IX['thumb'+S2]]+=tt;m=(V[:,0]>0)==(S2=='L');W[m]=X[m]
nB=normals(BV,BT);b.parts.append(simplify(Part('hands',V,t,uu,W=W,N=nB[v]),.50))
from scipy.sparse.csgraph import connected_components as cc_
def whole(V,T,*A_):
    lb=cc_(links(len(V),T),False)[1];k=lb==np.bincount(lb).argmax();T=T[k[T[:,0]]];u,i=np.unique(T,return_inverse=True);return (V[u],i.reshape(-1,3),*[a[u] for a in A_])
def sew(o):
    V=np.concatenate([q[0] for q in o]);ofs=np.cumsum([0]+[len(q[0]) for q in o]);T=np.concatenate([q[1]+k for q,k in zip(o,ofs)]);n,U,W,c=[np.concatenate([q[i] for q in o]) for i in(2,3,4,5)];return weld(V,T,U,n,W,c)
if BIG:_wr=base_fit.write;base_fit.write=lambda *a:_wr(*a[:9],78,*a[10:])                                    # so much hair takes room in the file: his picture is packed a little tighter
SZ=np.ones(3)                                                                                               # how big the shoes are
def film(name,mats,uv,W,ratio,cond=None):
    k=np.isin(bm,mats)
    if cond is not None:k&=cond
    q,i=np.unique(BT[k],return_inverse=True);i=i.reshape(-1,3);v=B0[q]*SZ+np.sign(B0[q][:,:1])*[.012 if BIG else .007,0,0];b.parts.append(simplify(Part(name,v,i,np.repeat([cc(uv)],len(q),0),W=W(v)),ratio))
def wfoot(V):W=weights(len(V));L=V[:,0]>0;k=sm(.10,.16,V[:,1])*.7;W[:,IX['footL']]=L*(1-k);W[:,IX['footR']]=(~L)*(1-k);W[:,IX['shinL']]=L*k;W[:,IX['shinR']]=(~L)*k;return W
RED=np.array([.74,.03,.034]);C1=lambda U3,T3,c3:raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0]
def trunk(JK):
    """a trunk by its outline (y, half width, front, back), as a field over points X"""
    def f(y,X):w_,zf,zb=[a.reshape(y.shape) for a in JK(y.ravel())];zc,hz=(zf+zb)/2,(zf-zb)/2;return ((abs(X[...,0]/w_)**2.25+abs((X[...,2]-zc)/hz)**2.25)**(1/2.25)-1)*np.minimum(w_,hz)
    return f
def bodily(JK,k=.018):
    """that trunk joined with the shoulders, arms and neck of the film figure: one body to hang clothes on"""
    AV=np.concatenate([BV,HX]);keepT=BT[(bm==0)|((bm==2)&(cen[:,1]>.5))];AT=np.concatenate([keepT,ht[(hm==0)&(lab!=0)]+len(BV)]);g=Field([-.60,.46,-.18],[.60,1.40,.27],.0085);X=g.pts();y=X[...,1];FT=trunk(JK)(y,X)+2.*np.clip(.62-y,0,1)+1.5*np.clip(y-1.29,0,1);DU=nd.gaussian_filter(smin(g.of(AV,AT),FT,k),.8);V,Q_=nets(g,DU);T=tri(Q_);V=relax(V,T,5,F=(g,DU,0.));V,T=whole(V,T);print('body',len(V));return V,T
