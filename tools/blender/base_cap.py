# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_cap.py pydir vincent.npz blue out.glb : contestant 1, the round old joker in the bowling shirt on the "Vincent" film rig (Blender Studio, CC-BY): cloth cap, white moustache, a rosy nose
import sys,os;sys.path.insert(0,sys.argv[-4]);sys.path+=[p for p in os.environ.get('BASE_PY','').split(':') if p]
from base_fit import *;import base_fit
from base_hair import Skin,eyebrow,moustache,flip,strand_box
NZ=sys.argv[-3];OUT=sys.argv[-1];D=np.load(NZ);rng=np.random.default_rng(5);ip=np.interp;tab=lambda t:(lambda y:curve(t,np.clip(y,min(r[0] for r in t),max(r[0] for r in t))))
S_=1.03;C=dict(skin=(.895,.655,.555),blush=(.88,.40,.34),lip=(.72,.36,.33),iris=(.19,.37,.55));B0=G(D['b_55']);H0=G(D['x_neutral']);BT,bm=D['body_tri'],D['body_mat'];jt=lambda n,e=0:G(D['j55_'+n][e][None])[0];three=lambda e:np.mean([jt('fing_%s_2_def_L'%f,e) for f in('ind','mid','lit')],0)
P=dict(hips=[0,.757,.0],spine=[0,.90,.018],chest=[0,1.06,.015],neck=[0,1.325,-.004],head=[0,1.425,.012],clavL=[.022,1.262,0.],armL=[.112,1.238,-.008],foreL=jt('forearm_fk_L'),handL=jt('hand_fk_L'),fingAL=three(0),fingBL=three(1),thumbL=jt('fing_thumb_2_def_L'),legL=jt('thigh_fk_L'),shinL=jt('shin_fk_L'),footL=jt('foot_fk_L'));P={k:np.array(v,float) for k,v in P.items()};P['deltL']=P['armL'].copy();P['twistL']=.45*P['foreL']+.55*P['handL']
E=G(D['eyeball_L_v']);q=np.linalg.lstsq(np.c_[2*E,np.ones(len(E))],(E**2).sum(1),rcond=None)[0];eye0=q[:3];er=float(np.sqrt(q[3]+(q[:3]**2).sum()))
hd=P['fingAL']-P['handL'];pn=np.cross(hd,jt('fing_lit_2_def_L')-jt('fing_ind_2_def_L'));pn*=np.sign(-pn[1])
# ---------- build: arms of a man who used to carry things, opened sideways round a big belly
u=(P['foreL']-P['armL'])/np.linalg.norm(P['foreL']-P['armL']);m=B0*np.c_[np.sign(B0[:,:1]),np.ones((len(B0),2))];ta=(m-P['armL'])@u;da=np.linalg.norm(m-P['armL']-ta[:,None]*u,axis=1);isarm=np.zeros(len(B0),bool);isarm[np.unique(BT[(bm==2)])]=True;isarm&=B0[:,1]>.5;arm=np.where(isarm,1.,sm(.0,.05,ta)*sm(.078,.056,da)*(m[:,0]>.09));leg=sm(.80,.66,B0[:,1])*(1-arm)
sleeve=np.zeros(len(B0),bool);sleeve[np.unique(BT[bm==0])]=True;BUILD=dict(torso=tab([[.60,1,1,1],[1.15,1.04,1.0,1.0],[1.26,1.04,1.0,1.0],[1.36,1.25,1.1,1.0]]),arm=lambda t:ip(t,[0,.2,.5,1,2],[1.0,.90,.84,.84,1]),leg=lambda y:0*y+1.,shift=.0,up=0)
fg=Figure(B0,BT,arm,leg,P,BUILD);V1_=fg.V;BUILD['arm']=lambda t:ip(t,[0,.7,1,1.3,1.6,2,2.5],[1.12,1.18,1.18,1.22,1.16,1.10,1.08]);V2_=fg.warp(B0,arm,leg);BV=np.where((sleeve&(arm>0))[:,None],V1_,V2_);FP=dict(fg.P0);a_=.78;o_=FP['armL'].copy();ro=np.array([[np.cos(a_),-np.sin(a_),0],[np.sin(a_),np.cos(a_),0],[0,0,1.]])
for k in('foreL','handL','fingAL','fingBL','thumbL','twistL'):FP[k]=o_+ro@(FP[k]-o_)
FP['palm']=ro@(pn/np.linalg.norm(pn));sg_=np.where(BV[:,:1]<0,-1.,1.);m_=BV*np.c_[sg_,sg_*0+1,sg_*0+1];m_=m_+((m_-o_)@ro.T+o_-m_)*arm[:,None];BV=m_*np.c_[sg_,sg_*0+1,sg_*0+1];FP['eyeL']=eye0.copy();b=Body(FP);clavk=sm(.03,.09,abs(BV[:,0]))*sm(1.14,1.23,BV[:,1])
# ---------- the face: heavier, a big soft nose, jowls
def warp(X):
    d=np.zeros_like(X);x,y,z=X.T;sx=np.sign(x);ax=abs(x);g=lambda c,r:np.exp(-(((ax-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2))
    k=g((.062,1.418,.095),(.038,.040,.05));d[:,0]+=sx*.0080*k;d[:,1]-=.0045*k                                                                      # jowls
    k=g((.095,1.505,.0),(.03,.05,.05));d+=((X-np.stack([sx*.075,0*y+1.50,0*z],1))*.13)*k[:,None]                                               # ears
    k=g((0,1.488,.180),(.030,.030,.034));d+=((X-[0,1.492,.145])*[.30,.20,.20])*k[:,None];k=g((0,1.492,.185),(.034,.030,.036));d+=((X-[0,1.492,.150])*[.30,.10,.22])*k[:,None]      # the nose
    k=g((0,1.375,.125),(.05,.028,.05));d+=((X-[0,1.395,.09])*[.14,.12,.10])*k[:,None];d[:,0]+=sx*.012*sm(.045,.085,ax)
    low=np.clip(1.47-y,0,.12)*sm(1.29,1.34,y);d[:,1]+=low*.16;hi=np.clip(y-1.57,0,.2);d[:,1]-=hi*.25
    k=g((.066,1.462,.105),(.030,.030,.05));d[:,0]+=sx*.012*k;d[:,2]+=.010*k;d[:,1]+=.003*k;k=g((.052,1.390,.09),(.045,.036,.055));d[:,0]+=sx*.022*k;d[:,1]-=.004*k               # cheeks that sit high, because he laughs a lot
    k=g((0,1.355,.115),(.055,.022,.05));d[:,2]+=.014*k;d[:,1]-=.005*k;d[:,0]+=x*.33*k;nk=sm(1.36,1.32,y);d[:,0]+=x*.62*nk;d[:,2]+=z*.22*nk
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
RS=dict(smirk=.54,smile=.14,browl=.12,brows=.46,level=.40,wide=.10);BD=sum(HD[m_]*k for m_,k in RS.items())*(1-tm)[:,None];BN=sum(HN[m_]*k for m_,k in RS.items())
for n in('sad','angry','think','shock','oh','laugh','smile','smug'):HD[n]=HD[n]-BD;HN[n]=HN[n]-BN
HD['blink']=HD['blink']-HD['wide']*RS['wide'];HN['blink']=HN['blink']-HN['wide']*RS['wide'];HD['wide']=HD['wide']*(1-RS['wide']);top_=sm(1.632,1.585,H0[:,1])[:,None]
for m_ in HD:HD[m_]=HD[m_]*top_                                                                     # nothing moves under the cap
HX=np.where(tm[:,None],H0,warp(H0)+BD)-np.outer(tl,[0,.0125,.007]);RAW=normals(H0,ht);HNN=n0+BN+normals(HX,ht)-RAW;HNN/=np.linalg.norm(HNN,axis=1,keepdims=True)+1e-9
# ---------- pictures
at=Atlas();N=at.N;A,R=at.A,at.R;fit(b,at,BV,BT,arm,clavk,rng,OUT);base_fit.WIDE=.112;Aj,Ej,Hj=b.P['armL'],b.P['foreL'],b.P['handL'];cc=lambda n:at.C[n];hw=lambda V:weights(len(V),head=1.);T=BT
FX,FY=1236,668;uvn=np.stack([uvh[...,0]*FX,(1-uvh[...,1])/.5401*FY],-1)/N;J=raster(uvn*N,np.concatenate([H0[ht],uvh,np.repeat(hm[:,None,None],3,1).astype(float),np.repeat((lab==0)[:,None,None],3,1).astype(float)],2),FX,FY,fill=None,pad=6);ok=~np.isnan(J[...,0]);Q=J[...,:3];src=np.asarray(Image.open(NZ.replace('.npz','_skin.png')).convert('RGB').resize((2048,2048),Image.LANCZOS)).astype(np.float32)/255;at2=lambda im,U,V:np.stack([nd.map_coordinates(im[...,c],[(1-V)*2048-.5,U*2048-.5],order=1,mode='nearest') for c in range(3)],-1).astype(np.float32)
im=at2(src,np.nan_to_num(J[...,3]),np.nan_to_num(J[...,4]));mt=np.round(np.nan_to_num(J[...,5]));inside=ok&(np.nan_to_num(J[...,6])>.5);teeth=ok&(mt==2);skin=np.array(C['skin']);f=Face(im.copy(),Q);sk0=np.median(im[ok&(f.y>1.59)&(f.y<1.63)&(f.z>.1)],0);blur=lambda k,r:np.asarray(Image.fromarray((np.clip(k,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
red=im[...,0]/np.maximum(im[...,1],.02)/(sk0[0]/sk0[1]);lipk=blur(np.clip((red-1.10)/.18,0,1)*(f.x<.036)*(f.y>1.405)*(f.y<1.452)*(f.z>.115)*~inside*~teeth,1.2);rel=np.clip(im/sk0,.3,1.5);f.A=skin*(1+(rel-1)*.34)
f.mix(f.spot((.064,1.476,.12),(.031,.024,.055)),C['blush'],.30);f.mix(f.spot((0,1.484,.190),(.026,.021,.030)),C['blush'],.52);f.mix(f.spot((.105,1.52,.0),(.022,.04,.05)),C['blush'],.38);f.mix(f.spot((0,1.375,.13),(.034,.016,.03)),C['blush'],.10);f.mix(f.spot((.045,1.500,.13),(.028,.008,.04)),(.74,.47,.42),.34)
f.mix(f.spot((0,1.600,.14),(.06,.03,.06)),np.minimum(skin*1.07,1),.35);f.mix(f.spot((0,1.505,.18),(.007,.024,.03)),np.minimum(skin*1.12,1),.30);f.mul(f.spot((0,1.350,.10),(.08,.020,.05)),(.88,.80,.77));f.mul(np.clip(f.spot((0,1.385,.13),(.055,.034,.06))+f.spot((.060,1.40,.08),(.036,.040,.055)),0,1),(.965,.950,.950))        # shaved this morning
f.line([(.022,1.480),(.036,1.463),(.043,1.440),(.041,1.424)],.0017,(.85,.73,.70));f.line([(.018,1.4985),(.036,1.4905),(.058,1.4965)],.0013,(.87,.76,.75));f.line([(.024,1.4915),(.040,1.4855),(.056,1.4890)],.0011,(.93,.86,.85))
for a,b_ in((.0045,.007),(-.0005,.0005),(-.0055,-.006)):f.line([(.079,1.520+a),(.084,1.5205+a+b_*.6),(.090,1.521+a+b_*1.4)],.0011,(.89,.80,.78),0)
for y_,w_ in((1.592,.040),(1.606,.046),(1.620,.042)):f.line([(0,y_),(w_*.5,y_+.0025),(w_,y_-.004)],.0013,(.93,.86,.84))
f.line([(.0075,1.540),(.0095,1.549),(.0080,1.557)],.0010,(.91,.83,.81))
for _ in range(60):s=1 if rng.random()<.5 else -1;px=s*abs(rng.normal(.05,.03));py=rng.normal(1.50,.045);r=.0007+.0009*rng.random();w_=np.exp(-(((f.sx-px)**2+(f.y-py)**2)/r**2))*(f.z>.05);f.mul(w_*.28,(.84,.66,.56))
Ew=np.linalg.norm(np.stack([f.x,f.y,f.z],-1)-eye0,axis=-1)/er;f.mul(np.clip(1-abs(Ew-1.0)/.05,0,1)*(f.y>eye0[1])*(f.z>.09)*.7,(.42,.30,.28));f.mul(np.clip(1-abs(Ew-1.0)/.04,0,1)*(f.y<=eye0[1])*(f.z>.09)*.4,(.66,.48,.45))
sh=np.clip(im/np.median(im[lipk>.6],0),.5,1.4) if (lipk>.6).any() else 1.;lk=lipk[...,None]*.80;f.A=f.A*(1-lk)+np.array(C['lip'])*(.5+.5*sh)*lk;pore=noise(rng,FY,FX,3,3)*.5+noise(rng,FY,FX,7,7);f.A*=(1+.030*pore+.035*noise(rng,FY,FX,60,60))[...,None];f.A[inside]=(np.array([.17,.022,.024])*np.clip(im/np.maximum(np.median(im[inside],0),.05),.4,1.4))[inside];f.A[teeth]=(.90,.87,.80)
hk=np.maximum(sm(1.503,1.540,f.y)*sm(.084,.062,f.z)*(f.x>.045)*(f.x<.080),sm(1.440,1.475,f.y)*sm(.0,-.02,f.z))*(~teeth)*(~inside);f.mix(hk*np.clip(.78+.25*pore,0,1),(.70,.64,.60),.70)
A[:FY,:FX]=np.where(ok[...,None],np.clip(f.A,0,1),skin);r_=np.full((FY,FX),.56,np.float32)-.10*f.spot((0,1.60,.14),(.05,.03,.06))-.14*f.spot((0,1.49,.19),(.016,.03,.03))+.03*pore;r_=r_*(1-lipk)+.42*lipk;R[:FY,:FX,1]=r_;R[:FY,:FX][inside]=[1,.9,0];R[:FY,:FX][teeth]=[1,.30,0];at.relief((0,0,FX,FY),pore*.42*(1-lipk),.5)
at.cells(1040,956,dict(tee=((.945,.935,.915),.72,0),cream=((.90,.85,.73),.62,0),button=((.965,.945,.90),.22,0),shoe=((.10,.20,.56),.36,0),sole=((.93,.90,.84),.6,0),lid=((.17,.085,.070),.5,0),skin=(C['skin'],.55,0),lace=((.93,.90,.84),.7,0)))
ex,ey,eR=1130,1132,84;A[ey-eR:ey+eR,ex-eR:ex+eR]=eye(eR,C['iris'],.41,.17);R[ey-eR:ey+eR,ex-eR:ex+eR]=[1,.09,0]
for n_,r_ in dict(front=(1244,4,800,434),back=(1244,442,800,434),panelL=(4,680,600,92),panelR=(4,776,600,92),collar=(612,680,620,92),band=(612,776,620,92),strap=(4,884,1100,64),peak=(1112,884,932,64),hair=(4,956,440,620),arms=(630,956,404,250),crown=(640,1222,352,352),teef=(1000,1222,280,352),sleeveL=(4,1584,560,460),sleeveR=(568,1584,560,460),legL=(1290,956,374,1088),legR=(1670,956,374,1088)).items():at.field(n_,*r_)
TB,BB=(450,956,120,300),(450,1262,120,300);strand_box(A,R,TB,((.60,.58,.55),(.86,.84,.80),(.99,.98,.95)),rng,.52,.55);strand_box(A,R,BB,((.42,.40,.38),(.70,.68,.65),(.93,.91,.88)),rng,.52,.65)
# ---------- head and eyes
def whead(V):k=sm(1.375,1.445,V[:,1]+np.clip(V[:,2]-.03,0,.1));c=sm(1.33,1.27,V[:,1]);return weights(len(V),neck=(1-k)*(1-c),head=k,chest=(1-k)*c)
keep=~((tl[ht].min(1)>.3)&(H0[ht].mean(1)[:,2]<.108))&~((HX[ht][...,1].max(1)<1.285)&(hm==0))&~np.isin(ht,BW).all(1);v,t,uu=cut(ht,np.arange(len(ht)*3).reshape(-1,3),uvn.reshape(-1,2),keep);p=Part('head',HX[v]-(HNN[v]*[1,0,1])*(.012*sm(1.318,1.296,H0[v][:,1]))[:,None],t,uu,W=np.where(tm[v][:,None],hw(v),whead(H0[v])),D={m_:HD[m_][v] for m_ in MOODS},head=True,N=HNN[v]);p.DN={m_:HN[m_][v] for m_ in MOODS};p=rounder(p);b.parts.append(simplify(p,4300/len(p.T)))
for S2 in 'LR':V,T_,U,n=eyeball(b.P['eye'+S2],er*np.array([1,1,.985]),ex,ey,eR);b.parts.append(Part('eye'+S2,V,T_,U,W=weights(len(V),**{'eye'+S2:1.}),N=n))
for s in(1,-1):                                                                                          # a dark edge on the upper lids: it shows him blinking
    e_=eye0*[s,1,1];q=HX-e_;w_=np.linalg.norm(q,axis=1)/er;k=np.where((w_>.97)&(w_<1.07)&(q[:,2]>.25*er)&(q[:,1]>-.10*er)&(~tm))[0];a=np.arctan2(q[k,1]+.35*er,q[k,0]*s);z=[]
    for lo_ in np.linspace(.25,2.75,13):
        c_=k[abs(a-lo_)<.12]
        if len(c_):z.append(c_[np.argmin(np.linalg.norm(q[c_][:,:2]+[0,.35*er],axis=1))])
    z=np.array(list(dict.fromkeys(z)));sf=lambda X:.5*X+.25*(np.r_[X[:1],X[:-1]]+np.r_[X[1:],X[-1:]]);C_=sf(HX[z]);n=sf(HNN[z]);n/=np.linalg.norm(n,axis=1,keepdims=True);t_=np.linspace(0,1,len(z));r_=.0013*np.sin(np.pi*np.clip(t_*.9+.05,0,1))**.6
    V,T_=tube(C_+n*.0006,np.stack([r_,r_],1),5,up=(0,0,1));o_=np.repeat(np.arange(len(z)),5);p=Part('lash',V,T_,np.repeat([cc('lid')],len(V),0),W=hw(V),D={m_:(sf(HD[m_][z]))[o_] for m_ in MOODS},head=True);p.DN={m_:0*p.D[m_] for m_ in MOODS};p.D['blink']=p.D['blink']+shutline(b.parts[0],p.V+p.D['blink'],.0008);b.parts.append(p)
sk=np.unique(ht[(hm==0)&(lab!=0)]);skn=Skin(HX[sk],HNN[sk],{n:HD[n][sk] for n in MOODS});br_=HX[BW];br_=br_[br_[:,0]>0];xs=np.linspace(br_[:,0].min()+.004,br_[:,0].max()-.004,6);md=[br_[abs(br_[:,0]-x_)<.008][:,1].mean() for x_ in xs]
bw=eyebrow(skn,[[x_,y_+.0015,h_] for x_,y_,h_ in zip(xs,md,(.0052,.0076,.0084,.0080,.0066,.0040))],BB,hw,MOODS,(0,1.55,.0),thick=.0058,tufts=9,lean=.42);bw=[simplify(q,.62) for q in bw];b.parts+=bw+flip(bw)
def lipz(x,y):q=skn.X[skn.X[:,2]>.10];d=(q[:,0]-x)**2+(q[:,1]-y)**2;return np.sort(q[np.argsort(d)[:5],2])[-2:].mean()
xs=np.linspace(.0010,.0605,13);pth=[];ra=[]                                                                # the moustache: thick and white, its ends turned up a little
for i,x_ in enumerate(xs):t_=i/12;y_=1.4540-.005*t_-.021*t_**1.8+.021*t_**5;pth.append([x_,y_,lipz(x_,y_)+.0042]);ra.append((.0150*(1-t_**2.8)**.7+.0016,.0125*(1-t_**2.2)**.6+.0018))
pth=np.array(pth);f_=np.polyval(np.polyfit(xs,pth[:,2],2),xs);pth[:,2]=f_+max(0,(pth[:,2]-f_).max())*.7;ta=moustache(skn,np.c_[pth,ra],TB,hw,MOODS,(0,1.46,.03),n=11,tip=.0030,body=.84)
for q in ta:q.D['laugh']=q.D['laugh']+[0,.004,.006];q.D['smile']=q.D['smile']+[0,.002,.004]
ta=[simplify(q,.66) for q in ta];b.parts+=ta+flip(ta)
# ---------- arms and hands of the film figure
LP=D['body_loop'];ub=D['body_uv0'];cen=B0[BT].mean(1);k=(bm==2)&(cen[:,1]>.5)&(abs(cen[:,0])>.125);uq=ub[LP][k].reshape(-1,2);lo,hi=uq.min(0),uq.max(0);x_,y_,w_,h_=at.F['arms'];gx,gy=np.meshgrid((np.arange(w_)-4+.5)/(w_-8),(np.arange(h_)-4+.5)/(h_-8));hi_=at2(src,lo[0]+gx.ravel()*(hi-lo)[0],hi[1]-gy.ravel()*(hi-lo)[1]).reshape(h_,w_,3);hm_=np.median(hi_.reshape(-1,3)[hi_.sum(2).ravel()>1.2],0);A[y_:y_+h_,x_:x_+w_]=np.clip(skin*(1+(np.clip(hi_/hm_,.4,1.5)-1)*.45)*(1+.05*noise(rng,h_,w_,14,14))[...,None],0,1);R[y_:y_+h_,x_:x_+w_]=[1,.56,0]
v,t,u_=cut(BT,LP,ub,k);V=BV[v];uu=(u_-lo)/(hi-lo);uu=np.stack([(x_+4+uu[:,0]*(w_-8))/N,(y_+4+(1-uu[:,1])*(h_-8))/N],1);gw={n:i for i,n in enumerate(D['body_groups'])};ww=np.zeros((len(B0),len(gw)),'f4');q=D['body_w'];ww[q[:,0].astype(int),q[:,1].astype(int)]=q[:,2];W=weights(len(v))
for S2 in 'LR':
    g=lambda pt:sum(ww[v][:,i] for n,i in gw.items() if n.endswith('_'+S2) and pt(n));fa=g(lambda n:'fing_' in n and 'thumb' not in n and '_2_def' in n);fb_=g(lambda n:'fing_' in n and 'thumb' not in n and('_3_def' in n or '_4_def' in n));tt=g(lambda n:'thumb_2_def' in n or 'thumb_3_def' in n);X=b.warm(V,S2)*(1-np.clip(fa+fb_+tt,0,1))[:,None];fingers(X,S2,fa,fb_,g(lambda n:'fing_ind' in n and 'fix' not in n and '_1_' not in n));X[:,IX['thumb'+S2]]+=tt;m=(V[:,0]>0)==(S2=='L');W[m]=X[m]
nB=normals(BV,BT);b.parts.append(simplify(Part('hands',V,t,uu,W=W,N=nB[v]),.50))
# ---------- the belly: a round trunk joined with the film figure's shoulders and arms, one body to hang clothes on
from scipy.sparse.csgraph import connected_components as cc_
def whole(V,T,*A_):
    lb=cc_(links(len(V),T),False)[1];k=lb==np.bincount(lb).argmax();T=T[k[T[:,0]]];u,i=np.unique(T,return_inverse=True);return (V[u],i.reshape(-1,3),*[a[u] for a in A_])
def sew(o):
    V=np.concatenate([q[0] for q in o]);ofs=np.cumsum([0]+[len(q[0]) for q in o]);T=np.concatenate([q[1]+k for q,k in zip(o,ofs)]);n,U,W,c=[np.concatenate([q[i] for q in o]) for i in(2,3,4,5)];return weld(V,T,U,n,W,c)
JK=tab([[.60,.156,.118,-.104],[.70,.162,.140,-.110],[.770,.166,.166,-.112],[.84,.184,.200,-.120],[.91,.192,.220,-.116],[.98,.187,.212,-.104],[1.05,.167,.180,-.094],[1.12,.146,.142,-.094],[1.18,.136,.118,-.096],[1.225,.128,.096,-.092],[1.255,.112,.080,-.084],[1.282,.078,.064,-.074],[1.302,.062,.055,-.066]])
AV=np.concatenate([BV,HX]);keepT=BT[(bm==0)|((bm==2)&(cen[:,1]>.5))];AT=np.concatenate([keepT,ht[(hm==0)&(lab!=0)]+len(BV)]);g=Field([-.42,.56,-.18],[.42,1.40,.27],.0085);X=g.pts();y=X[...,1];w_,zf,zb=[a.reshape(y.shape) for a in JK(y.ravel())];zc,hz=(zf+zb)/2,(zf-zb)/2;rr=(abs(X[...,0]/w_)**2.25+abs((X[...,2]-zc)/hz)**2.25)**(1/2.25);FT=(rr-1)*np.minimum(w_,hz)+2.*np.clip(.62-y,0,1)+1.5*np.clip(y-1.29,0,1);D0=g.of(AV,AT);DU=nd.gaussian_filter(smin(D0,FT,.018),.8);UV_,Q_=nets(g,DU);UT=tri(Q_);UV_=relax(UV_,UT,5,F=(g,DU,0.));UV_,UT=whole(UV_,UT);print('body',len(UV_))
BLUE=np.array([.10,.20,.56]);CREAM=(.90,.85,.73);HEM=.772;TE=.82
vw=lambda y:ip(y,[1.140,1.155,1.17,1.20,1.24,1.302],[-.006,.0,.010,.024,.034,.036])
g=Field([-.38,.735,-.185],[.38,1.37,.29],.0068);D0=g.of(UV_,UT);X=g.pts();m=mir(X);tt=along(m);y=X[...,1]
def sleeved(m,y):return sm(.0,.12,along(m))*sm(-.010,.018,m[...,0]-(.118+.65*np.clip(Aj[1]-.040-y,0,.5)))
oa=sleeved(m,y);d_ax=np.linalg.norm(m-(Aj+np.clip((m-Aj)@b.u,0,b.La*.95)[...,None]*b.u),axis=-1)
def trunk_(y,X):w_,zf,zb=[a.reshape(y.shape) for a in JK(y.ravel())];zc,hz=(zf+zb)/2,(zf-zb)/2;return ((abs(X[...,0]/w_)**2.25+abs((X[...,2]-zc)/hz)**2.25)**(1/2.25)-1)*np.minimum(w_,hz)
et=ip(y,[.77,.84,.95,1.10,1.20,1.27,1.32],[.020,.016,.014,.014,.012,.009,.007]);sl=np.maximum(d_ax-ip(tt,[0,.25,.5,.82,1],[.050,.0560,.0600,.0645,.0650]),-.2);S=nd.gaussian_filter(smin(trunk_(y,X)-et,np.where(tt>-.30,sl,.2),.016),.9)
V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));m=mir(V0);t0,a0=along(m),g.at(oa,V0);nr=np.minimum(V0[:,1]-(1.300-.55*np.clip(V0[:,2]-.0,0,.07)),.088-np.hypot(V0[:,0],V0[:,2]));op=np.where((V0[:,2]>0)&(V0[:,1]>1.10),vw(V0[:,1])-abs(V0[:,0]),-1.);V0,T0,(t0,a0)=clip(V0,T0,np.maximum.reduce([np.where(a0>.5,-1,nr),np.where(a0>.5,-1,op),np.where(a0>.5,-1,HEM-V0[:,1]),np.where(a0>.5,t0-TE,-1)]),(t0,a0));V0,T0,t0,a0=whole(V0,T0,t0,a0)
e=border(T0);nk=np.zeros(len(V0));nk[e]=(a0[e]<.5)&(V0[e][:,1]>1.10);nk=np.clip(soften(V0,T0,nk,6)*3,0,1);yv=V0[:,1];pin=np.clip(np.maximum.reduce([sm(1.262,1.285,yv)*(a0<.5),nk*.9,.45*np.exp(-(V0[:,0]/.014)**2)*(V0[:,2]>0)*(a0<.5),.35*sm(1.20,1.24,yv)*(a0<.5),sm(TE-.05,TE-.02,t0)*(a0>.5)]),0,1);grow=(1-pin)*np.where(a0>.5,.10,ip(yv,[.78,.92,1.05,1.2],[.085,.050,.080,.075]));print('shirt',len(V0),len(T0));V1=hung('shirt',V0,T0,(UV_,UT),pin,32,grow,stiff=13,bend=1.8,quality=5);V1=relax(V1,T0,2,.4);Vs=V1
for _ in range(3):Vs=relax(Vs,T0,10,.5)+0;M_=links(len(Vs),T0);k=np.ones(len(Vs),bool);k[border(T0)]=False;Vs[k]=Vs[k]+.6*((M_@Vs)[k]-Vs[k]);Vs[k]=Vs[k]+.6*((M_@Vs)[k]-Vs[k])
V1=V1+(Vs-V1)*((a0<.5)*np.maximum(sm(1.205,1.235,V0[:,1]),(V0[:,2]>0)*sm(1.12,1.15,V0[:,1])*sm(.115,.085,abs(V0[:,0]))))[:,None]                      # calm under the collar
q=(abs(a0-.5)<.4)&(V0[:,1]<Aj[1]-.030)&(V0[:,0]>0)&(V0[:,1]>1.02);base_fit.pit=V0[q].mean(0) if q.any() else None;print('armpit',base_fit.pit)
Nj=normals(V1,T0);cav=cavity(V1,T0);Wj=worn(V1,T0,a0);ph,_=around(mir(V0));sp_,cp_=np.sin(ph),np.cos(ph);ZC=.045;TH=lambda V:np.arctan2(V[:,0]/1.0,V[:,2]-ZC);YT=1.312;vv_=lambda V:(YT-V[:,1]+.6*sm(1.17,1.27,V[:,1])*np.maximum(abs(V[:,0])-.05,0))/(YT-HEM);xa=lambda y:.080-.034*sm(1.11,1.26,y);xb=lambda y:xa(y)+.040;o=[]
for sg,v,t,(n,w,c_,tc,h,p_,r0) in pieces(V1,T0,[a0-.5],(Nj,Wj,cav,t0,TH(V0),np.stack([sp_,cp_],1),V0)):
    if sg[0]<0:
        for s2,v,t,(n,w,c_,h,r0) in pieces(v,t,[r0[:,2]-ZC],(n,w,c_,h,r0)):
            if s2[0]>0:
                for s3,v3,t3,(n3,w3,c3_,h3,r3) in pieces(v,t,[abs(r0[:,0])-xa(r0[:,1]),abs(r0[:,0])-xb(r0[:,1])],(n,w,c_,h,r0)):
                    if s3==(1,-1):
                        for sd,q in(('L',v3[t3[:,0],0]>0),('R',v3[t3[:,0],0]<=0)):
                            if q.any():a,i=np.unique(t3[q],return_inverse=True);o.append((v3[a],i.reshape(-1,3),n3[a],at.uv('panel'+sd,np.stack([vv_(r3[a]),(abs(r3[a][:,0])-xa(r3[a][:,1]))/.040],1)),w3[a],c3_[a]))
                    else:o.append((v3,t3,n3,at.uv('front',np.stack([h3/np.pi+.5,vv_(r3)],1)),w3,c3_))
            else:h=np.where(h<0,h+2*np.pi,h);o.append((v,t,n,at.uv('back',np.stack([(h-np.pi)/np.pi+.5,vv_(r0)],1)),w,c_))
    else:
        for s2,v,t,(n,w,c_,tc,p_) in pieces(v,t,[p_[:,0]*.05],(n,w,c_,tc,p_)):
            for q,sd in((v[t[:,0],0]>0,'L'),(v[t[:,0],0]<=0,'R')):
                if q.any():a,i=np.unique(t[q],return_inverse=True);pp=abs(np.arctan2(p_[a][:,0],p_[a][:,1]))*(-1 if s2[0]<0 else 1);o.append((v[a],i.reshape(-1,3),n[a],at.uv('sleeve'+sd,np.stack([pp/(2*np.pi)+.5,(tc[a]+.35)/(TE+.35)],1)),w[a],c_[a]))
V3,T3,U3,N3,W3,c3=sew(o);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0];V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:(v[:,1]<.82)|((abs(v[:,0])<.10)&(v[:,1]>1.12))|(along(mir(v))>TE-.12)&(abs(v[:,0])>.13),.004,.018);cloth('bowling',V4,T4,N4,U4,W4,.115)
for n_ in('front','back','sleeveL','sleeveR'):tw=dyed(n_,BLUE,.68,CV,.03);at.relief(at.F[n_],tw*.35,.25)
for n_ in('panelL','panelR'):tw=dyed(n_,CREAM,.66,CV,.02);at.relief(at.F[n_],tw*.35,.25);sewn(n_,[[[0,.035],[1,.035]],[[0,.965],[1,.965]]],dark=.30,stitch=0,w=2.);sewn(n_,[[[0,.10],[1,.10]],[[0,.90],[1,.90]]],dark=0.,relief=0.,stitch=-.5,step=7)
for n_ in('collar','band'):dyed(n_,CREAM,.66,CV*0,.02);x_,y_,w_,h_=at.F[n_];wr_=noise(rng,h_,w_,120,14);A[y_:y_+h_,x_:x_+w_]*=(1+.05*wr_)[...,None];at.relief(at.F[n_],wr_*1.6,.5)
sewn('collar',[[[.0,.88],[1,.88]]],dark=0.,relief=0.,stitch=-.5,step=6);sewn('band',[[[0,.12],[1,.12]],[[0,.88],[1,.88]]],dark=0.,relief=0.,stitch=-.5,step=6)
zf_=Cling(V0,V0,Nj,(V0[:,2]>ZC)&(a0<.5));zk_=Cling(V0,V0,Nj,(V0[:,2]<ZC)&(a0<.5))
def place(pts,back=False,n=24):
    """a line drawn on him in x,y -> places in the picture field"""
    q=np.array(pts,float);t=np.linspace(0,1,len(q));xy=np.stack(curve(np.c_[t,q],np.linspace(0,1,n)),1);V=(zk_ if back else zf_).at(xy)[0];h=TH(V);h=np.where(back&(h<0),h+2*np.pi,h);return np.stack([(h-np.pi)/np.pi+.5 if back else h/np.pi+.5,vv_(V)],1)
sewn('front',[place([[-.013,1.160],[-.013,1.0],[-.013,.90],[-.013,HEM+.004]])],stitch=0,w=2.,dark=.42);sewn('front',[place([[.013,1.150],[.013,1.0],[.013,.90],[.013,HEM+.004]]),np.array([[.0,1],[1,1]])-[0,.030]],dark=0.,relief=0.,stitch=-.5)
sewn('back',[place([[-.150,1.176],[-.06,1.182],[.06,1.182],[.150,1.176]],True)],stitch=-6);sewn('back',[place([[s*.030,1.178],[s*.034,1.06],[s*.040,.95]],True) for s in(1,-1)],stitch=0,dark=.22);sewn('back',[np.array([[0,1],[1,1]])-[0,.030]],dark=0.,relief=0.,stitch=-.5)
# ---------- collar, sleeve bands, buttons
tr_=a0<.5;onT=Lying(V1,Nj,tr_);fr=Cling(V0,V1,Nj,(V0[:,2]>.0)&tr_);wearT=lambda V:near(V,V1[tr_],Wj[tr_],6);wearA=lambda V:near(V,V1[~tr_],Wj[~tr_],6);f3=lambda x,y:fr.at([[x,y]],0)[0][0];ye=np.array([1.166,1.185,1.21,1.235,1.258]);left=[f3(max(vw(v),.003),v) for v in ye];right=[f3(-max(vw(v),.003),v) for v in ye]
g_,Lp=loop(V1,T0,lambda v:(v[:,1]>1.235)&(np.hypot(v[:,0],v[:,2])<.115),np.array([0,1.28,.0]),90,3);k=(Lp[:,2]<.020)&(Lp[:,1]>1.255);bk=Lp[k];qa=np.arctan2(bk[:,0],bk[:,2]);bk=bk[np.argsort(np.where(qa>0,qa,qa+2*np.pi))];PC=smooth([f3(.002,1.156)]+left+list(bk[2:-2:5])+right[::-1]+[f3(-.002,1.156)],96);PC=nd.gaussian_filter1d(PC,1.2,axis=0,mode='nearest');L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(PC,axis=0),axis=1))];L/=L[-1];hf_=np.minimum(L,1-L)*2;i_=np.argmin(abs(PC[:len(PC)//3,1]-1.224));hn_=hf_[i_];print('notch',hn_)
wc=ip(hf_/hn_,[0,.12,.45,.80,.92,.995,1.075,1.30,1.7,2.4,9.],[.012,.028,.050,.060,.0635,.032,.067,.061,.050,.046,.046]);onN=Lying(V1,Nj);q,n=onN.at(PC,.002);d=np.gradient(q,axis=0);sd=1 if (np.cross(d,n)[16]*[1,0,0]).sum()>0 else -1
edge('collar',onN,lambda V:near(V,V1,Wj,8),PC,wc,[[-.10,-.010],[-.17,.001],[-.15,.0066],[-.02,.0100],[.22,.0106],[.55,.0084],[.90,.0060],[1.0,.0050],[1.004,.0004]],'collar',.01,.99,sd,.80,10)
for s in(1,-1):
    k=(a0>.5)&(V1[:,0]*s>0);cw=V1[k&(t0>TE-.06)].mean(0);g_,Lw=loop(V1,T0,lambda v:(v[:,0]*s>.13)&(along(mir(v))>TE-.10)&(v[:,1]>.95),cw,34,2);Lw=np.concatenate([Lw,Lw[:3]]);onA=Lying(V1[k],Nj[k]);d=np.gradient(Lw,axis=0)[4];sd=1 if (np.cross(d,onA.at(Lw[4:5])[1][0])@(-b.u*[s,1,1]))>0 else -1;edge('band',onA,wearA,Lw,.026,[[.02,-.012],[-.06,-.003],[-.07,.0030],[.02,.0052],[.5,.0056],[.95,.0050],[1.,.0040],[1.004,.0000]],'band',.01 if s>0 else .51,.48 if s>0 else .98,sd,.85)
for y_ in(.835,.910,.985,1.060,1.132):c_=f3(.0,y_);V,T_=disc(onT,c_,.0088,.0042,10);b.add('button',(V,T_),cc('button'),wearT(c_[None]).repeat(len(V),0))
# ---------- the white undershirt in the open collar
Dt=nd.gaussian_filter(D0,1.2);tv,tq=nets(g,Dt,.0040);tt_=tri(tq);tv=relax(tv,tt_,5,F=(g,Dt,.0040));tv,tt_,_=clip(tv,tt_,np.maximum.reduce([abs(tv[:,0])-np.maximum(vw(tv[:,1]),0)-.046,1.110-tv[:,1],-.02-tv[:,2],tv[:,1]-(1.306-.30*np.clip(tv[:,2],0,.07))]));n=normals(tv,tt_);tv=tv-n*(.0035*sm(.006,.018,abs(tv[:,0])-np.maximum(vw(tv[:,1]),0)))[:,None];n=normals(tv,tt_);U=at.uv('teef',np.stack([tv[:,0]/.18+.5,(1.32-tv[:,1])/.22],1));b.parts.append(simplify(Part('tee',tv,tt_,U,W=worn(tv,tt_,np.zeros(len(tv))),N=n),.16));x_,y_,w_,h_=at.F['teef'];dyed('teef',(.945,.935,.915),.74,CV*0,.0);rb=np.sin(np.arange(w_)*2*np.pi/5)[None];Y=np.linspace(1.32,1.10,h_)[:,None];nb_=sm(1.2695,1.270,Y);A[y_:y_+h_,x_:x_+w_]*=(1-.05*nb_*(rb>0))[...,None];at.relief(at.F['teef'],nb_*(1.5+rb),.8)
# ---------- trousers: hung under the belly, breaking on the shoes
LX=lambda y:ip(y,[.0,.3,.6,.75],[.078,.080,.082,.084]);LZ=lambda y:ip(y,[.0,b.P['footL'][1],b.P['shinL'][1],b.P['legL'][1]],[-.022,-.026,.008,.012]);SZ=np.array([1.12,1,1.06])
g=Field([-.22,.015,-.16],[.22,.88,.23],.0072);D0=g.of(UV_,UT,1);X=g.pts();m=mir(X);y=X[...,1];cy=np.hypot(m[...,0]-LX(y),(m[...,2]-LZ(y))*.96)-ip(y,[0,.06,.25,.45,.62,.70],[.064,.064,.069,.076,.082,.082]);cy=np.where(y<.83,cy+.5*np.clip(y-.70,0,1),.2);DU=trunk_(y,X)-.003+1.6*np.clip(.735-y,0,1);S=smin(DU,cy,.036);S=np.maximum(S,np.where(y<.655,.006-m[...,0],-1));S=nd.gaussian_filter(S,.8);V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));V0,T0,_=clip(V0,T0,np.maximum(V0[:,1]-.835,.036+.30*np.clip(V0[:,2]+.030,0,.08)-V0[:,1]));V0,T0=whole(V0,T0);pin=np.maximum(sm(.770,.790,V0[:,1]),0);print('trousers',len(V0),len(T0));LV=fg.warp(B0,arm,leg)*[1.10,1,1];lk_=(leg>.5)&(B0[:,1]<.66);qT=BT[lk_[BT].all(1)&(bm!=6)&(bm!=7)];V1=hung('trousers',V0,T0,(np.concatenate([UV_,LV]),np.concatenate([UT[UV_[UT][...,1].mean(1)>.745],qT+len(UV_)])),pin,36,ip(V0[:,1],[.10,.22,.60,.72],[.006,.034,.040,.045])*(1-pin),stiff=12,bend=3,quality=5);k=.85*sm(.135,.055,V0[:,1])[:,None];V1=V1*(1-k)+V0*k;V1=relax(V1,T0,2,.4);Nt=normals(V1,T0);V1=V1-Nt*(.0065*sm(HEM-.006,HEM+.010,V1[:,1]))[:,None];cav=cavity(V1,T0);Wt=worn(V1,T0,np.zeros(len(V1)));o=[];ps=np.stack([V0[:,2]-LZ(V0[:,1]),abs(V0[:,0])-LX(V0[:,1])],1)
for s1,v,t,(n,w,c_,p_,r0) in pieces(V1,T0,[V0[:,0]],(Nt,Wt,cav,ps,V0)):
    for s2,v2,t2_,(n,w2,c2_,p2_,r2) in pieces(v,t,[p_[:,0]],(n,w,c_,p_,r0)):pp=abs(np.arctan2(p2_[:,0],p2_[:,1]))*(-1 if s2[0]<0 else 1);o.append((v2,t2_,n,at.uv('legR' if s1[0]<0 else 'legL',np.stack([pp/(2*np.pi)+.5,(.840-r2[:,1])/(.840-.034)],1)),w2,c2_))
V3,T3,U3,N3,W3,c3=sew(o);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0];V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:v[:,1]<.2,.004,.014);cloth('trousers',V4,T4,N4,U4,W4,.105)
for n_ in('legL','legR'):tw=dyed(n_,(.315,.270,.235),.80,CV,.05);at.relief(at.F[n_],tw*.4,.25);sewn(n_,[[[.75,.12],[.75,.98]]],stitch=0,dark=.10,relief=-1.6,w=2.5);sewn(n_,[[[.985,.05],[.985,.99]]],stitch=0,dark=.25)
def film(name,mats,uv,W,ratio,cond=None):
    k=np.isin(bm,mats)
    if cond is not None:k&=cond
    q,i=np.unique(BT[k],return_inverse=True);i=i.reshape(-1,3);v=B0[q]*SZ+np.sign(B0[q][:,:1])*[.007,0,0];b.parts.append(simplify(Part(name,v,i,np.repeat([cc(uv)],len(q),0),W=W(v)),ratio))
def wfoot(V):W=weights(len(V));L=V[:,0]>0;k=sm(.10,.16,V[:,1])*.7;W[:,IX['footL']]=L*(1-k);W[:,IX['footR']]=(~L)*(1-k);W[:,IX['shinL']]=L*k;W[:,IX['shinR']]=(~L)*k;return W
film('shoes',[6],'shoe',wfoot,.55);film('shoes',[7],'sole',wfoot,.45);film('socks',[5],'tee',wfoot,.6)
# ---------- white hair at the sides and in the neck, brushed back over the ears
strand_field(at,'hair',((.56,.545,.52),(.83,.815,.785),(.985,.975,.95)),rng,.47,.5,.6,.5);skT=ht[(hm==0)&(lab!=0)];hf=Field([-.17,1.32,-.15],[.17,1.80,.24],.0065);q=HX.copy();k=(q[:,1]>1.455)&(q[:,1]<1.565)&(q[:,2]<.050);q[k,0]=np.clip(q[k,0],-.0865,.0865);HF=hf.of(q,skT,1);hn=0     # (the head without its ears)
def hair(U,k,wide=.18):x=(k*.381966)%1*(1-wide);return at.uv('hair',np.stack([x+wide*U[:,0],.015+.97*U[:,1]],1),2)
def lay(P_,w,th_,rows=14,n=8,k=.40,wide=.18,**a):
    global hn;V,T,U=tress(P_,w,th_,rows,n,seed=hn,out=(0,1.55,.0),**a);b.parts.append(simplify(Part('lock',V,T,hair(U,hn,wide),W=hw(V)),k));hn+=1
def over(pts,lift,n=13):
    P_=smooth(pts,n);P_=onto(hf,HF,P_,.0);L=ip(np.linspace(0,1,n),np.linspace(0,1,len(lift)),lift);P_=P_+hf.grad(HF,onto(hf,HF,P_,.006))*L[:,None]
    for _ in range(3):P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
    return P_
line=1.625-.115*sm(-.005,-.035,H0[:,2]);k=sm(-.004,.008,H0[:,1]-line)*(1-sm(.080,.088,abs(H0[:,0]))*sm(1.575,1.555,H0[:,1]))*(~tm);kk=(k[ht]>.02).any(1)&(hm==0)&(lab!=0);q_,i=np.unique(ht[kk],return_inverse=True);n1=normals(HX,ht);v_=HX[q_]+n1[q_]*(.006*k[q_]-.0010)[:,None];b.parts.append(simplify(Part('cap',v_,i.reshape(-1,3),at.uv('hair',np.c_[np.clip(H0[q_,0]*4+.5,0,1),np.clip(.62-H0[q_,2]*2.5,0,1)]),W=hw(q_)),.4))
YB=1.648                                                                                             # where the cap sits
for s in(1,-1):
    for lay_,(dl,dw,nn) in enumerate(((0.,1.,9),(.0060,.72,8))):                                          # a full layer, finer locks on top of it
        for i in range(nn):
            r=(i+.5*lay_)/8;z0=.066-.120*r;x0=.083-.010*r;yt=YB-.004-.006*(i%2);ye_=(1.560,1.546,1.538,1.550,1.545,1.532,1.515,1.500,1.486)[i]+.010*lay_+.004*s*(i%2);back=.018+.010*r;lay(over([[s*x0,yt+.012,z0],[s*(x0+.004),yt-.020,z0-.002],[s*(x0+.006),(yt+ye_)/2,z0-back*.5],[s*(x0+.002),ye_,z0-back]],(.001,.009+dl,.0155+dl+.004*np.sin(i*2.1),.0095+dl)),np.array((.0115,.0165,.0160,.0065))*dw,np.array((.0055,.0100,.0105,.0040))*(1 if not lay_ else .7),13,k=.34,taper=(.7,.12),ridges=2,groove=.10)
for lay_ in(0,1):
    for i,a in enumerate(np.linspace(-1.18,1.18,10-lay_)):ye_=(1.462,1.450,1.466,1.446,1.458,1.448,1.464,1.452,1.462,1.456)[i]+.014*lay_;lay(over([[.090*np.sin(a),YB+.004,-.060*np.cos(a)-.01],[.090*np.sin(a),1.590,-.060*np.cos(a)-.014],[.084*np.sin(a),1.525,-.058*np.cos(a)-.012],[.070*np.sin(a),ye_,-.054*np.cos(a)-.008]],(.007,.012+.004*lay_,.013+.005*lay_,.0085+.003*lay_)),np.array((.012,.0175,.0170,.0080))*(1-.25*lay_),(.005,.0095,.0090,.0040),14,k=.33,taper=(.7,.12),ridges=2,groove=.10)
# ---------- the cap: eight soft panels that sag over a band, a peak, a button
ringa=np.linspace(0,2*np.pi,72,endpoint=False);Zc=.026;RB_=nd.gaussian_filter1d(1/np.hypot(np.sin(ringa)/.1055,np.cos(ringa)/np.where(np.cos(ringa)>0,.1320,.1200)),2,mode='wrap')
tilt=lambda x,z:.035*(z-Zc);c_r,s_r=np.cos(ringa),np.sin(ringa);print('cap ring',np.round(RB_[::9],3))
out_=np.stack([s_r,0*s_r,c_r],1);BP=np.stack([s_r*RB_,0*s_r,Zc+c_r*RB_],1);BP[:,1]=YB+tilt(BP[:,0],BP[:,2]);bvv,btt,buu=band(BP,out_,np.tile([0,1.,0],(72,1)),[[-.008,-.0125],[.0005,-.0145],[.0040,-.0120],[.0046,-.002],[.0044,.010],[.0010,.0150],[-.006,.013]],True);b.parts.append(simplify(Part('strap',bvv,btt,at.uv('strap',buu),W=hw(bvv)),.8))
# the crown: eight panels, full at the sides, sagging over the band behind and lying down on the peak in front
NA,ns=144,60;af=np.linspace(0,2*np.pi,NA,endpoint=False);sa,ca=np.sin(af),np.cos(af);RF=np.interp(af,np.r_[ringa,2*np.pi],np.r_[RB_,RB_[0]]);fr_=sm(-.15,.95,ca);bk_=sm(-.1,.9,-ca);q=np.linspace(0,1,ns)[:-1];KQ=[0,.05,.11,.18,.26,.35,.45,.58,.76,1]
kr=curve(np.c_[KQ,[.985,1.060,1.150,1.225,1.250,1.205,1.075,.84,.48,.010],[.985,1.075,1.180,1.262,1.275,1.190,1.040,.80,.45,.010]],q);yh=curve(np.c_[KQ,[.0125,.0085,.0070,.0140,.0290,.0440,.0560,.0650,.0700,.0720],[.0110,.0040,-.0005,.0030,.0130,.0265,.0390,.0510,.0610,.0680]],q);fold=np.random.default_rng(3)
def wave(n,lo,hi):return sum(fold.normal()*np.sin(k*af+fold.uniform(0,6.28))/k**.5 for k in range(lo,hi))/n
sg1,sg2,sg3=wave(2.2,3,8),wave(2.2,5,12),wave(2.,9,20);rows=[]
for i in range(ns-1):
    Q=q[i];kk=kr[0][i]*(1-fr_)+kr[1][i]*fr_;yy=yh[0][i]*(1-fr_)+yh[1][i]*fr_;mix_=sm(.45,.8,Q);r_=(RF*(1-mix_)+RF.mean()*mix_)*kk;seam_=abs(np.cos(4*(af)))**6;up_=sm(.05,.28,Q)*sm(1.,.72,Q);low=np.exp(-((Q-.17)/.085)**2)
    puff=.0040*up_*(1-seam_)-.0020*up_*seam_;r_=r_+puff*(1-.4*mix_)+low*(.0042*sg1+.0016*sg3);y_=yy+low*(-.0038*sg1+.0020*sg2)+.0022*np.exp(-((Q-.40)/.14)**2)*(sg2+.5*np.roll(sg1,9))+.0010*np.exp(-((Q-.05)/.05)**2)*np.sin(af*24)*(1-fr_*.6)-.0045*np.exp(-(((Q-.70)/.16)**2+((np.angle(np.exp(1j*(af-2.5))))/.55)**2));rows.append(np.stack([sa*r_,y_,Zc+ca*r_],1))
cr=np.array(rows);cr[...,1]+=YB+tilt(cr[...,0],cr[...,2])+.010*bk_[None]*sm(.02,.055,cr[...,1])-.004*fr_[None]*sm(.02,.05,cr[...,1]);cr[...,2]+=.006*sm(.01,.05,cr[...,1]-YB);cs,ct=grid(cr,True);cs=np.concatenate([cs,cr[-1].mean(0)[None]+[0,.0004,0]]);i=(ns-2)*NA+np.arange(NA);cen_=np.array([0,YB+.022,Zc]);ct=np.concatenate([ct,np.stack([i,np.roll(i,-1),np.full(NA,len(cs)-1)],1)]);f_=np.cross(cs[ct[:,1]]-cs[ct[:,0]],cs[ct[:,2]]-cs[ct[:,0]]);ct=ct if (f_*(cs[ct].mean(1)-cen_)).sum()>0 else ct[:,::-1]
qr=np.r_[np.repeat(np.linspace(0,1,ns-1),NA)*.985,1.];ar=np.r_[np.tile(af,ns-1),0.];nc_=normals(cs,ct);cc_v=cavity(cs,ct);U=at.uv('crown',np.stack([.5+.5*(1-qr)**.90*np.sin(ar),.5+.5*(1-qr)**.90*np.cos(ar)],1));CV=raster(U[ct]*N,cc_v[ct][...,None],N,fill=0.)[...,0];cloth('crown',cs,ct,nc_,U,hw(cs),.085);tw=dyed('crown',BLUE*[.86,.88,.90],.82,CV,.06);at.relief(at.F['crown'],tw*.5,.3);sewn('crown',[[[.5+.012*np.sin(a),.5+.012*np.cos(a)],[.5+.25*np.sin(a),.5+.25*np.cos(a)],[.5+.485*np.sin(a),.5+.485*np.cos(a)]] for a in np.arange(8)*np.pi/4],stitch=4,step=5,dark=.40,relief=2.8)
V,T_=ball(cs[-1]+[0,.0015,0],[.0105,.0055,.0105],12);b.add('peak',(V,T_),at.uv('strap',np.stack([V[:,0]*4+.5,.5+(V[:,2]-cs[-1][2])*20],1)),hw)
dyed('strap',BLUE*[.80,.82,.84],.80,CV*0,.05);sewn('strap',[[[0,.30],[1,.30]],[[0,.78],[1,.78]]],dark=0.,relief=0.,stitch=-.5,step=6);dyed('peak',BLUE*[.80,.82,.84],.76,CV*0,.05);sewn('peak',[[[.0,v_],[1,v_]] for v_ in(.26,.38,.50)],dark=.0,relief=0.,stitch=-.5,step=6)
q=np.linspace(-1,1,25);o=[];RBf=lambda a:np.interp(a%(2*np.pi),np.r_[ringa,2*np.pi],np.r_[RB_,RB_[0]])
for r0,dy in((-.06,-.0030),(.30,-.0055),(.62,-.0095),(.88,-.0150),(1.,-.0190),(1.012,-.0212),(1.,-.0234),(.86,-.0200),(.60,-.0145),(.30,-.0110),(-.06,-.0095)):e_=np.clip(1-abs(q)**3.2,0,1)**.8;a=q*1.10;r_=RBf(a)+.004*(1-e_)+.058*r0*e_;drop=.018*r0*e_*(q*q)+.003*r0*e_;o.append(np.stack([np.sin(a)*r_,YB+tilt(0,Zc+np.cos(a)*r_)+dy*(.35+.65*e_)-.0085-drop,Zc+np.cos(a)*r_],1))
V_,T_=grid(np.array(o));T_=T_ if normals(V_,T_)[25:75,1].mean()>0 else T_[:,::-1];U=at.uv('peak',np.stack([np.tile((q+1)/2,len(o)),np.repeat(np.linspace(0,1,len(o)),25)],1));b.parts.append(simplify(Part('peak',V_,T_,U,W=hw(V_)),.75))
# ---------- shorter: a lower head, shorter legs
HDN=('head','eyeL','eyeR','lash','brow','tash','lock','cap','strap','crown','peak')
for q in b.parts:
    if q.name in HDN:q.V=q.V-np.outer(.048*sm(1.27,1.37,q.V[:,1]),[0,1,0])
for k in('head','eyeL','eyeR'):b.P[k]=b.P[k]-[0,.048,0]
b.P['neck']=b.P['neck']-[0,.014,0];sq=lambda y:np.where(y<.80,y*.88,y-.096)
for q in b.parts:q.V=np.c_[q.V[:,0],sq(q.V[:,1]) if q.name in('trousers','shoes','socks') else q.V[:,1]-.096,q.V[:,2]]
for k in b.P:b.P[k]=np.array([b.P[k][0],sq(b.P[k][1]) if k[:-1] in('leg','shin','foot') else b.P[k][1]-.096,b.P[k][2]])
if base_fit.pit is not None:base_fit.pit=base_fit.pit-[0,.096,0]
finish(S_,1.0)
