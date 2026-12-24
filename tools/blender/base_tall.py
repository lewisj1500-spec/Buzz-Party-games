# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_tall.py pydir vincent.npz tall out.glb : contestant 6, a lanky, bookish man in his thirties on the "Vincent" film rig (Blender Studio, CC-BY): long nose, side parting, round glasses, knitted tank top, bow tie, corduroys
import sys,os;sys.path.insert(0,sys.argv[-4]);sys.path+=[p for p in os.environ.get('BASE_PY','').split(':') if p]
from base_fit import *;import base_fit
NZ=sys.argv[-3];OUT=sys.argv[-1];D=np.load(NZ);rng=np.random.default_rng(6);ip=np.interp;tab=lambda t:(lambda y:curve(t,np.clip(y,min(r[0] for r in t),max(r[0] for r in t))))
S_=1.14;C=dict(skin=(.905,.690,.580),blush=(.88,.42,.36),lip=(.77,.43,.38),iris=(.29,.25,.11));B0=G(D['b_55']);H0=G(D['x_neutral']);BT,bm=D['body_tri'],D['body_mat'];jt=lambda n,e=0:G(D['j55_'+n][e][None])[0];three=lambda e:np.mean([jt('fing_%s_2_def_L'%f,e) for f in('ind','mid','lit')],0)
P=dict(hips=[0,.757,.0],spine=[0,.90,.018],chest=[0,1.06,.015],neck=[0,1.318,-.006],head=[0,1.425,.012],clavL=[.022,1.262,0.],armL=[.106,1.240,-.009],foreL=jt('forearm_fk_L'),handL=jt('hand_fk_L'),fingAL=three(0),fingBL=three(1),thumbL=jt('fing_thumb_2_def_L'),legL=jt('thigh_fk_L'),shinL=jt('shin_fk_L'),footL=jt('foot_fk_L'));P={k:np.array(v,float) for k,v in P.items()};P['deltL']=P['armL'].copy();P['twistL']=.45*P['foreL']+.55*P['handL']
E=G(D['eyeball_L_v']);q=np.linalg.lstsq(np.c_[2*E,np.ones(len(E))],(E**2).sum(1),rcond=None)[0];eye0=q[:3];er=float(np.sqrt(q[3]+(q[:3]**2).sum()))
hd=P['fingAL']-P['handL'];pn=np.cross(hd,jt('fing_lit_2_def_L')-jt('fing_ind_2_def_L'));pn*=np.sign(-pn[1])
# ---------- build: narrow and long. Arms and legs are told apart by place
u=(P['foreL']-P['armL'])/np.linalg.norm(P['foreL']-P['armL']);m=B0*np.c_[np.sign(B0[:,:1]),np.ones((len(B0),2))];ta=(m-P['armL'])@u;da=np.linalg.norm(m-P['armL']-ta[:,None]*u,axis=1);isarm=np.zeros(len(B0),bool);isarm[np.unique(BT[(bm==2)])]=True;isarm&=B0[:,1]>.5;arm=np.where(isarm,1.,sm(.0,.05,ta)*sm(.078,.056,da)*(m[:,0]>.09));leg=sm(.80,.66,B0[:,1])*(1-arm)
sleeve=np.zeros(len(B0),bool);sleeve[np.unique(BT[bm==0])]=True;BUILD=dict(torso=tab([[.60,.98,.96,1.0],[.86,.95,.90,.98],[1.0,.93,.88,.98],[1.15,.93,.90,1.0],[1.26,.95,.94,1.0],[1.36,.92,.95,.95]]),arm=lambda t:ip(t,[0,.2,.5,1,2],[.92,.72,.66,.70,1]),leg=lambda y:ip(y,[0,.10,.3,.5,.75],[1.02,.96,.86,.86,.93]),shift=.0,up=0)
fg=Figure(B0,BT,arm,leg,P,BUILD);V1_=fg.V;BUILD['arm']=lambda t:ip(t,[0,1,1.6,2,2.5],[.86,.86,.90,1.0,1.03]);V2_=fg.warp(B0,arm,leg);BV=np.where((sleeve&(arm>0))[:,None],V1_,V2_);FP=dict(fg.P0);FP['eyeL']=eye0.copy();FP['palm']=pn/np.linalg.norm(pn);b=Body(FP);clavk=sm(.03,.09,abs(BV[:,0]))*sm(1.14,1.23,BV[:,1])
# ---------- the face
def warp(X):
    d=np.zeros_like(X);x,y,z=X.T;sx=np.sign(x);ax=abs(x);g=lambda c,r:np.exp(-(((ax-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2));low=np.clip(1.47-y,0,.12)*sm(1.30,1.345,y)
    d[:,1]+=low*.10;d[:,0]-=x*.05*sm(1.50,1.40,y)*sm(1.32,1.35,y)                                                                                 # long, narrow jaw
    k=g((0,1.488,.180),(.024,.030,.034));d[:,2]+=.017*k;d[:,1]-=.0060*k;d[:,0]-=x*.10*k;k=g((0,1.528,.155),(.014,.018,.022));d[:,2]+=.007*k             # the nose: long, with a small bump
    k=g((0,1.478,.195),(.018,.014,.020));d[:,1]-=.0045*k;k=g((.018,1.482,.160),(.012,.012,.02));d[:,0]-=sx*.0020*k
    k=g((0,1.362,.125),(.034,.020,.04));d[:,2]+=.007*k;d[:,1]-=.004*k                                                                                # chin
    k=g((.058,1.470,.105),(.026,.030,.045));d[:,0]-=sx*.0050*k;d[:,2]-=.003*k;k=g((.066,1.505,.105),(.022,.016,.04));d[:,0]+=sx*.0035*k;d[:,2]+=.003*k   # hollow cheeks, cheek bones
    k=g((.097,1.52,.0),(.03,.05,.05));o=np.stack([sx*.080,0*y+1.515,0*z+.0],1);d+=(X-o)*[.20,.10,.10]*k[:,None]                                          # ears
    k=g((0,1.60,.14),(.06,.03,.05));d[:,2]+=.005*k;k=g((.022,1.482,.170),(.016,.016,.026));d[:,0]-=sx*.0035*k;return X+d
ht,hm=D['head_tri'],D['head_mat'];uvh=D['head_uv0'][D['head_loop']];lab=charts(ht,uvh);HD={};HN={};n0=G(D['n_neutral'])
for m_ in dict.fromkeys(MOODS+['brows','smirk','browl','level']):HD[m_]=G(D['x_'+m_])-H0;HN[m_]=G(D['n_'+m_])-n0
tm=np.zeros(len(H0),bool);tm[np.unique(ht[hm==2])]=True;gr={n:i for i,n in enumerate(D['head_groups'])};hw_=D['head_w']
def group(p):
    o=np.zeros(len(H0))
    for n,i in gr.items():
        if n.startswith(p):q=hw_[hw_[:,1]==i];o[q[:,0].astype(int)]=np.maximum(o[q[:,0].astype(int)],q[:,2])
    return np.where(tm,o,0)
tu,tl=group('teeth_up'),group('teeth_low')
for n,k in(('laugh',.0085),('smile',.0045),('talk',.0065),('shock',.004)):HD[n][:,1]-=tu*k;HD[n][:,2]+=tu*k*.25
for n,k in(('laugh',1),('smile',.55),('talk',.95),('shock',1),('oh',.7)):HD[n]=HD[n]+tl[:,None]*np.array([0,-.0125,-.007])*k
RS=dict(smirk=.55,browl=.35,brows=.35,level=.6,blink=.10);BD=sum(HD[m_]*k for m_,k in RS.items())*(1-tm)[:,None];BN=sum(HN[m_]*k for m_,k in RS.items())
for n in('sad','angry','think','shock','oh','laugh','smile','smug'):HD[n]=HD[n]-BD;HN[n]=HN[n]-BN
HD['blink']=HD['blink']*(1-RS['blink']);top_=sm(1.632,1.585,H0[:,1])[:,None]
for m_ in HD:HD[m_]=HD[m_]*top_                                                                     # nothing moves under the hair
HX=warp(H0+BD)-np.outer(tl,[0,.0125,.007]);RAW=normals(H0,ht);HNN=n0+BN+normals(HX,ht)-RAW;HNN/=np.linalg.norm(HNN,axis=1,keepdims=True)+1e-9
# ---------- pictures
at=Atlas();N=at.N;A,R=at.A,at.R;fit(b,at,BV,BT,arm,clavk,rng,OUT);base_fit.WIDE=.098;Aj,Ej,Hj=b.P['armL'],b.P['foreL'],b.P['handL'];cc=lambda n:at.C[n];hw=lambda V:weights(len(V),head=1.);T=BT
FX,FY=1236,668;uvn=np.stack([uvh[...,0]*FX,(1-uvh[...,1])/.5401*FY],-1)/N;J=raster(uvn*N,np.concatenate([H0[ht],uvh,np.repeat(hm[:,None,None],3,1).astype(float),np.repeat((lab==0)[:,None,None],3,1).astype(float)],2),FX,FY,fill=None,pad=6);ok=~np.isnan(J[...,0]);Q=J[...,:3];src=np.asarray(Image.open(NZ.replace('.npz','_skin.png')).convert('RGB').resize((2048,2048),Image.LANCZOS)).astype(np.float32)/255;at2=lambda im,U,V:np.stack([nd.map_coordinates(im[...,c],[(1-V)*2048-.5,U*2048-.5],order=1,mode='nearest') for c in range(3)],-1).astype(np.float32)
im=at2(src,np.nan_to_num(J[...,3]),np.nan_to_num(J[...,4]));mt=np.round(np.nan_to_num(J[...,5]));inside=ok&(np.nan_to_num(J[...,6])>.5);teeth=ok&(mt==2);brow=ok&(mt==1);skin=np.array(C['skin']);f=Face(im.copy(),Q);sk0=np.median(im[ok&(f.y>1.59)&(f.y<1.63)&(f.z>.1)],0);blur=lambda k,r:np.asarray(Image.fromarray((np.clip(k,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
red=im[...,0]/np.maximum(im[...,1],.02)/(sk0[0]/sk0[1]);lipk=blur(np.clip((red-1.10)/.18,0,1)*(f.x<.036)*(f.y>1.405)*(f.y<1.452)*(f.z>.115)*~inside*~teeth,1.2);rel=np.clip(im/sk0,.3,1.5);f.A=skin*(1+(rel-1)*.40)
f.mix(f.spot((.062,1.480,.12),(.026,.020,.05)),C['blush'],.34);f.mix(f.spot((0,1.478,.195),(.020,.015,.025)),C['blush'],.34);f.mix(f.spot((.105,1.52,.0),(.022,.04,.05)),C['blush'],.36);f.mul(f.spot((.040,1.503,.13),(.026,.008,.04)),(.88,.80,.83));f.mix(f.spot((0,1.600,.14),(.06,.03,.06)),np.minimum(skin*1.08,1),.35);f.mix(f.spot((0,1.505,.18),(.006,.028,.03)),np.minimum(skin*1.12,1),.35)
f.mul(f.spot((0,1.352,.10),(.07,.020,.05)),(.88,.80,.77));f.mul(np.clip(f.spot((0,1.385,.13),(.050,.030,.06))+f.spot((.055,1.40,.08),(.03,.035,.05)),0,1),(.955,.945,.95))                             # shaved this morning
f.line([(.022,1.480),(.034,1.462),(.040,1.440)],.0013,(.88,.79,.77));f.line([(.018,1.4995),(.036,1.4925),(.056,1.498)],.0011,(.88,.80,.80))
for _ in range(230):
    s=1 if rng.random()<.5 else -1;px=s*abs(rng.normal(.036,.022));py=rng.normal(1.497,.016);r=.0006+.0008*rng.random();w_=np.exp(-(((f.sx-px)**2+(f.y-py)**2)/r**2))*(f.z>.08);f.mul(w_*.55,(.80,.58,.46))
Ew=np.linalg.norm(np.stack([f.x,f.y,f.z],-1)-eye0,axis=-1)/er;f.mul(np.clip(1-abs(Ew-1.0)/.05,0,1)*(f.y>eye0[1])*(f.z>.09)*.8,(.34,.24,.22));f.mul(np.clip(1-abs(Ew-1.0)/.04,0,1)*(f.y<=eye0[1])*(f.z>.09)*.4,(.62,.48,.45))
sh=np.clip(im/np.median(im[lipk>.6],0),.5,1.4) if (lipk>.6).any() else 1.;lk=lipk[...,None]*.80;f.A=f.A*(1-lk)+np.array(C['lip'])*(.5+.5*sh)*lk;pore=noise(rng,FY,FX,3,3)*.5+noise(rng,FY,FX,7,7);f.A*=(1+.028*pore+.04*noise(rng,FY,FX,60,60))[...,None];f.A[inside]=(np.array([.20,.03,.03])*np.clip(im/np.maximum(np.median(im[inside],0),.05),.4,1.4))[inside];f.A[teeth]=(.90,.87,.81);st=strands(FY,FX,((.20,.085,.04),(.34,.16,.075),(.50,.25,.12)),3,.8,.6);f.A[brow]=st[brow];hk=np.maximum(sm(1.503,1.540,f.y)*sm(.084,.062,f.z)*(f.x>.045)*(f.x<.080),sm(1.432,1.475,f.y)*sm(.0,-.02,f.z))*(~brow)*(~teeth)*(~inside);f.mix(hk*np.clip(.78+.25*pore,0,1),(.185,.092,.052),.80)               # cropped hair round the ears and in the nape
A[:FY,:FX]=np.where(ok[...,None],np.clip(f.A,0,1),skin);r_=np.full((FY,FX),.56,np.float32)-.10*f.spot((0,1.60,.14),(.05,.03,.06))-.12*f.spot((0,1.49,.19),(.010,.03,.03))+.03*pore;r_=r_*(1-lipk)+.42*lipk;R[:FY,:FX,1]=r_;R[:FY,:FX][inside]=[1,.9,0];R[:FY,:FX][teeth]=[1,.30,0];R[:FY,:FX][brow]=[1,.8,0];at.relief((0,0,FX,FY),pore*.35*(1-lipk),.5)
at.cells(1040,956,dict(shirt=((.93,.90,.83),.70,0),frame=((.16,.065,.03),.16,0),gold=((.92,.66,.28),.25,.85),shoe=((.42,.20,.085),.32,0),sole=((.10,.055,.035),.6,0),sock=((.47,.10,.12),.8,0),skin=(C['skin'],.55,0),button=((.97,.95,.90),.25,0),knot=((.085,.10,.22),.55,0)))
ex,ey,eR=1130,1132,84;A[ey-eR:ey+eR,ex-eR:ex+eR]=eye(eR,C['iris'],.40,.17);R[ey-eR:ey+eR,ex-eR:ex+eR]=[1,.09,0]
for n_,r_ in dict(front=(1244,4,800,434),back=(1244,442,800,434),rib=(4,884,2040,64),bow=(4,680,320,196),hair=(4,956,620,620),arms=(630,956,404,250),sleeveL=(4,1584,560,460),sleeveR=(568,1584,560,460),chest=(640,1220,500,350),legL=(1290,956,374,1088),legR=(1670,956,374,1088)).items():at.field(n_,*r_)
# ---------- head and eyes
def whead(V):k=sm(1.375,1.445,V[:,1]+np.clip(V[:,2]-.03,0,.1));c=sm(1.33,1.27,V[:,1]);return weights(len(V),neck=(1-k)*(1-c),head=k,chest=(1-k)*c)
keep=~((tl[ht].min(1)>.3)&(H0[ht].mean(1)[:,2]<.108))&~((HX[ht][...,1].max(1)<1.285)&(hm==0));v,t,uu=cut(ht,np.arange(len(ht)*3).reshape(-1,3),uvn.reshape(-1,2),keep);p=Part('head',HX[v]-(HNN[v]*[1,0,1])*(.012*sm(1.318,1.296,H0[v][:,1]))[:,None],t,uu,W=np.where(tm[v][:,None],hw(v),whead(H0[v])),D={m_:HD[m_][v] for m_ in MOODS},head=True,N=HNN[v]);p.DN={m_:HN[m_][v] for m_ in MOODS};b.parts.append(simplify(p,.60))
for S2 in 'LR':V,T_,U,n=eyeball(b.P['eye'+S2],er*np.array([1,1,.985]),ex,ey,eR);b.parts.append(Part('eye'+S2,V,T_,U,W=weights(len(V),**{'eye'+S2:1.}),N=n))
for s in(1,-1):                                                                                          # a dark edge on the upper lids: it shows him blinking
    e_=eye0*[s,1,1];q=HX-e_;w_=np.linalg.norm(q,axis=1)/er;k=np.where((w_>.97)&(w_<1.07)&(q[:,2]>.25*er)&(q[:,1]>-.10*er)&(hm==0))[0] if len(hm)==len(HX) else np.where((w_>.97)&(w_<1.07)&(q[:,2]>.25*er)&(q[:,1]>-.10*er)&(~tm))[0]
    a=np.arctan2(q[k,1]+.35*er,q[k,0]*s);z=[]
    for lo_ in np.linspace(.25,2.75,13):
        c_=k[abs(a-lo_)<.12]
        if len(c_):z.append(c_[np.argmin(np.linalg.norm(q[c_][:,:2]+[0,.35*er],axis=1))])
    z=np.array(list(dict.fromkeys(z)));sf=lambda X:.5*X+.25*(np.r_[X[:1],X[:-1]]+np.r_[X[1:],X[-1:]]);C_=sf(HX[z]);n=sf(HNN[z]);n/=np.linalg.norm(n,axis=1,keepdims=True);t_=np.linspace(0,1,len(z));r_=.0013*np.sin(np.pi*np.clip(t_*.9+.05,0,1))**.6
    V,T_=tube(C_+n*.0006,np.stack([r_,r_],1),5,up=(0,0,1));o_=np.repeat(np.arange(len(z)),5) if len(V)==5*len(z) else cKDTree(C_).query(V)[1];p=Part('lash',V,T_,np.repeat([cc('sole')],len(V),0),W=hw(V),D={m_:(sf(HD[m_][z]))[o_] for m_ in MOODS},head=True);p.DN={m_:0*p.D[m_] for m_ in MOODS};p.D['blink']=p.D['blink']+shutline(b.parts[0],p.V+p.D['blink'],.0008);b.parts.append(p);print('lid',len(z))
# ---------- arms and hands of the film figure
LP=D['body_loop'];ub=D['body_uv0'];cen=B0[BT].mean(1);k=(bm==2)&(cen[:,1]>.5)&(abs(cen[:,0])>.125);uq=ub[LP][k].reshape(-1,2);lo,hi=uq.min(0),uq.max(0);x_,y_,w_,h_=at.F['arms'];gx,gy=np.meshgrid((np.arange(w_)-4+.5)/(w_-8),(np.arange(h_)-4+.5)/(h_-8));hi_=at2(src,lo[0]+gx.ravel()*(hi-lo)[0],hi[1]-gy.ravel()*(hi-lo)[1]).reshape(h_,w_,3);hm_=np.median(hi_.reshape(-1,3)[hi_.sum(2).ravel()>1.2],0);A[y_:y_+h_,x_:x_+w_]=np.clip(skin*(1+(np.clip(hi_/hm_,.4,1.5)-1)*.45),0,1);R[y_:y_+h_,x_:x_+w_]=[1,.56,0]
v,t,u_=cut(BT,LP,ub,k);V=BV[v];uu=(u_-lo)/(hi-lo);uu=np.stack([(x_+4+uu[:,0]*(w_-8))/N,(y_+4+(1-uu[:,1])*(h_-8))/N],1);gw={n:i for i,n in enumerate(D['body_groups'])};ww=np.zeros((len(B0),len(gw)),'f4');q=D['body_w'];ww[q[:,0].astype(int),q[:,1].astype(int)]=q[:,2];W=weights(len(v))
for S2 in 'LR':
    g=lambda pt:sum(ww[v][:,i] for n,i in gw.items() if n.endswith('_'+S2) and pt(n));fa=g(lambda n:'fing_' in n and 'thumb' not in n and '_2_def' in n);fb_=g(lambda n:'fing_' in n and 'thumb' not in n and('_3_def' in n or '_4_def' in n));tt=g(lambda n:'thumb_2_def' in n or 'thumb_3_def' in n);X=b.warm(V,S2)*(1-np.clip(fa+fb_+tt,0,1))[:,None];fingers(X,S2,fa,fb_,g(lambda n:'fing_ind' in n and 'fix' not in n and '_1_' not in n));X[:,IX['thumb'+S2]]+=tt;m=(V[:,0]>0)==(S2=='L');W[m]=X[m]
nB=normals(BV,BT);b.parts.append(simplify(Part('hands',V,t,uu,W=W,N=nB[v]),.55))
# ---------- the shirt: sleeves turned up above the elbow; most of the rest is hidden
SK=(bm==0)|(bm==2)|(bm==1);AV=np.concatenate([BV,HX]);keepT=BT[(bm!=3)&(bm!=4)];AT=np.concatenate([keepT,ht[(hm==0)&(lab!=0)]+len(BV)]);TE=.80
g=Field([-.34,.82,-.15],[.34,1.39,.17],.0065);D0=g.of(AV,AT);X=g.pts();m=mir(X);tt=along(m);y=X[...,1];oa,gp=apart(X,y,.070,.009);D1=nd.gaussian_filter(D0,1.2);ea=ip(tt,[0,.25,.6,.8],[.007,.017,.020,.018]);S=smax(nd.gaussian_filter(D1-(.0035*(1-oa)+ea*oa),.8),gp,.004);V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));m=mir(V0);t0,a0=along(m),g.at(oa,V0);nz=.0;rn=np.hypot(V0[:,0],V0[:,2]-nz);nr=np.minimum(V0[:,1]-(1.335-.55*np.clip(V0[:,2]-.0,0,.07)),.074-rn)
def whole(V,T,*A_):
    from scipy.sparse.csgraph import connected_components as cc_;lb=cc_(links(len(V),T),False)[1];k=lb==np.bincount(lb).argmax();T=T[k[T[:,0]]];u,i=np.unique(T,return_inverse=True);return (V[u],i.reshape(-1,3),*[a[u] for a in A_])
V0,T0,(t0,a0)=clip(V0,T0,np.maximum.reduce([nr,np.where(a0>.5,t0-TE,.86-V0[:,1])]),(t0,a0));V0,T0,t0,a0=whole(V0,T0,t0,a0);pin=np.clip(np.maximum.reduce([(1-sm(.0,.12,t0))*(a0>.5),1.*(a0<=.5),sm(TE-.07,TE-.04,t0)*(a0>.5)]),0,1);print('shirt',len(V0),len(T0));V1=hung('shirt',V0,T0,(AV,AT),pin,30,.10*(1-pin),stiff=12,bend=1.6,quality=5);V1=relax(V1,T0,2,.4);k=(sm(.075,.050,abs(V0[:,0]))*sm(1.12,1.15,V0[:,1])*sm(.0,.02,V0[:,2]))[:,None];V1=V1*(1-k)+relax(V0,T0,10,.5)*k;Ns=normals(V1,T0);cav=cavity(V1,T0);Ws=worn(V1,T0,a0);SH=(V0,V1,T0,Ns,Ws,t0,a0,cav)
ph,_=around(mir(V0));sp_,cp_=np.sin(ph),np.cos(ph);hole=lambda V:np.minimum(abs(V[:,0])-.092,.075*(1-((V[:,1]-1.212)/.098)**2-((V[:,2]+.004)/.070)**2));vw=lambda y:.057*np.clip((y-1.150)/.150,0,1.15)**.85
vis=np.maximum(hole(V0)+.030,np.where((V0[:,2]>0)&(V0[:,1]>1.13),vw(V0[:,1])+.018-abs(V0[:,0]),-1));vis=np.maximum(vis,np.where(V0[:,1]>1.27,.085-np.hypot(V0[:,0],V0[:,2]),-1));vis=np.where((V0[:,2]>.02)&(V0[:,1]>1.10)&(V0[:,1]<1.272)&(abs(V0[:,0])<.060)&(a0<.5),-1,vis);V2,T2,(N2,W2,c2,t2,a2,p2,R2)=clip(V1,T0,-vis,(Ns,Ws,cav,t0,a0,np.stack([sp_,cp_],1),V0));o=[]
for sg,v,t,(n,w,c_,tc,ac,p_,r0) in pieces(V2,T2,[a2-.5],(N2,W2,c2,t2,a2,p2,R2)):
    if sg[0]<0:
        o.append((v,t,n,np.repeat([cc('shirt')],len(v),0),w,c_))
        continue
    for s2,v,t,(n,w,c_,tc,p_) in pieces(v,t,[p_[:,0]*.05],(n,w,c_,tc,p_)):
        for q,sd in((v[t[:,0],0]>0,'L'),(v[t[:,0],0]<=0,'R')):
            if q.any():a,i=np.unique(t[q],return_inverse=True);pp=abs(np.arctan2(p_[a][:,0],p_[a][:,1]))*(-1 if s2[0]<0 else 1);o.append((v[a],i.reshape(-1,3),n[a],at.uv('sleeve'+sd,np.stack([pp/(2*np.pi)+.5,(tc[a]+.12)/(TE+.12)],1)),w[a],c_[a]))
def sew(o):
    V=np.concatenate([q[0] for q in o]);ofs=np.cumsum([0]+[len(q[0]) for q in o]);T=np.concatenate([q[1]+k for q,k in zip(o,ofs)]);n,U,W,c=[np.concatenate([q[i] for q in o]) for i in(2,3,4,5)];return weld(V,T,U,n,W,c)
V3,T3,U3,N3,W3,c3=sew(o);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0];cloth('shirt',V3,T3,N3,U3,W3,.13);stripe=lambda u,v:-.10*((u%26)<2.2)
for n_ in('sleeveL','sleeveR'):tw=dyed(n_,(.93,.90,.83),.70,CV,.02,0,stripe)
# the front: a smooth piece of its own over the chest, with a stitched strip where it buttons up, one side over the other
gx,gy=np.arange(-.092,.0921,.006),np.arange(1.128,1.3041,.006);Dc=nd.gaussian_filter(g.of(AV,AT),1.);zq=np.linspace(.11,.0,111);col=np.stack([g.at(Dc,np.stack(list(np.meshgrid(gx,gy,indexing='ij'))+[np.full((len(gx),len(gy)),z_)],-1).reshape(-1,3)) for z_ in zq],1);hit=col<.0062;hz_=np.where(hit.any(1),zq[hit.argmax(1)],.0).reshape(len(gx),len(gy));hz_=nd.gaussian_filter(hz_,1.3,mode='nearest');XX,YY=np.meshgrid(gx,gy,indexing='ij');rim_=sm(.080,.092,abs(XX));print('chest',np.round(hz_[len(gx)//2,::4],3))
V,T_=grid(np.stack([XX,YY,hz_-.010*rim_],-1));T_=T_ if normals(V,T_)[:,2].sum()>0 else T_[:,::-1];k=(abs(V[:,0])<np.where(V[:,1]>1.272,.046,vw(V[:,1])+.019))[T_].all(1);u,i=np.unique(T_[k],return_inverse=True);V,T_=V[u],i.reshape(-1,3);U=at.uv('chest',np.stack([V[:,0]/.22+.5,(1.345-V[:,1])/.205],1));q=Part('shirt',V,T_,U,W=near(V,V1,Ws,6));b.parts.append(simplify(q,.40))
x_,y_,w_,h_=at.F['chest'];PX=(w_-12)/.22;bw_=.0135*PX;fold_=lambda u:u-w_/2;dyed('chest',(.93,.90,.83),.70,.0*CV,.02,0,lambda u,v:-.10*((abs(fold_(u))>bw_+4)&((fold_(u)+13)%38<2.6))-.16*np.exp(-((fold_(u)-bw_)/1.3)**2)-.05*np.exp(-((fold_(u)+bw_)/1.3)**2)-.13*(abs(abs(fold_(u))-bw_+6)<.9)*(v%7<4.2));u=np.arange(w_)[None].repeat(h_,0).astype(np.float32);at.relief(at.F['chest'],3.2*sm(bw_+1.5,bw_-1.5,abs(fold_(u))),.8)
wS=lambda V:near(V,V1,Ws,6);tr=np.linalg.norm(V1[(a0>.5)&(V1[:,0]>0)&(abs(t0-TE+.05)<.05)]-(Aj+((t0[(a0>.5)&(V1[:,0]>0)&(abs(t0-TE+.05)<.05)])[:,None]*b.La*b.u)),axis=1).mean()
for s in(1,-1):
    V,T_=turned(TE,[-.150,-.155,-.135,-.075,-.010,.012,.004,-.03,-.05],tr+np.array([.001,.005,.0085,.0095,.0095,.0065,.000,-.004,-tr*.65]),24);ang=np.tile(np.linspace(0,1,24),9);U=np.stack([ang,np.repeat(np.linspace(.80,.99,9),24)],1);V,T_=(V,T_) if s>0 else mirror(V,T_);b.parts.append(Part('cuff',V,T_,at.uv('sleeveL',U),W=wS(V)))
# ---------- the tank top: thick knitting, ribbed edges
RED=np.array([.74,.030,.035]);RB=np.array([.50,.018,.024]);g=Field([-.20,.80,-.16],[.20,1.37,.18],.0060);D0=g.of(AV,AT);X=g.pts();m=mir(X);y=X[...,1];oa,gp=apart(X,y,.070,.009);et=ip(y,[.82,.87,.89,.95,1.05,1.15,1.25,1.33],[.012,.013,.020,.024,.018,.014,.012,.010]);S=smax(nd.gaussian_filter(D0-et,1.4),gp,.004);S=np.maximum(S,np.where(oa>.5,.03,-1));V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,10,F=(g,S,0.));nr=np.minimum(V0[:,1]-(1.322-.55*np.clip(V0[:,2],0,.07)),.079-np.hypot(V0[:,0],V0[:,2]))
vee=np.where((V0[:,2]>0)&(V0[:,1]>1.150),vw(V0[:,1])-abs(V0[:,0]),-1.);V0,T0,_=clip(V0,T0,np.maximum.reduce([hole(V0),vee,nr,.838-V0[:,1]]));V0,T0=whole(V0,T0);V0,T0,_=finer(V0,T0,(),0);bd=border(T0);nk=np.zeros(len(V0));nk[bd]=1;nk=np.clip(soften(V0,T0,nk,5)*3,0,1);pin=np.clip(np.maximum.reduce([.8*nk*(V0[:,1]>1.08),sm(1.24,1.28,V0[:,1]),1-sm(.872,.884,V0[:,1])]),0,1);print('vest',len(V0),len(T0));V1=hung('vest',V0,T0,(AV,AT),pin,28,.085*(1-pin),stiff=18,bend=5,quality=5);V1=relax(V1,T0,3,.4);Nv=normals(V1,T0);cav=cavity(V1,T0);Wv=worn(V1,T0,np.zeros(len(V1)));k=.85*sm(1.215,1.150,V1[:,1])
for S2 in 'LR':
    for n_ in('arm','delt','clav'):q=Wv[:,IX[n_+S2]]*k;Wv[:,IX[n_+S2]]-=q;Wv[:,IX['chest']]+=q                                  # the knitting stays at the ribs when an arm goes up
th=np.arctan2(V0[:,0]/1.2,V0[:,2]);o=[]
for s2,v,t,(n,w,c_,h,r0) in pieces(V1,T0,[.876-V0[:,1],V0[:,2]],(Nv,Wv,cav,th,V0)):
    f_=s2[1]>0;h=np.where((not f_)&(h<0),h+2*np.pi,h);u=(h/np.pi+.5) if f_ else (h-np.pi)/np.pi+.5
    if s2[0]<0:U=at.uv('front' if f_ else 'back',np.stack([u,(1.335-r0[:,1])/(1.335-.876)],1))
    else:h=np.where(h<-np.pi/2,h+2*np.pi,h);U=at.uv('rib',np.stack([.42+.56*(h/(2*np.pi)+.25),(.880-r0[:,1])/.044],1))
    o.append((v,t,n,U,w,c_))
V3,T3,U3,N3,W3,c3=sew(o);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0];V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:np.ones(len(v),bool),.005,.012);cloth('vest',V4,T4,N4,U4,W4,.13)
def knit(n):
    """stocking stitch with diamonds, tone in tone"""
    x,y,w,h=at.F[n];v,u=np.mgrid[0:h,0:w].astype(np.float32);p,q=100.,108.;a=(u-w/2)/p+(v-60)/q;c=(u-w/2)/p-(v-60)/q;d=(np.floor(a)+np.floor(c))%2;ln=lambda z:np.clip(1-abs((z+.5)%1-.5)*p/2.6,0,1);l=np.maximum(ln(a+.5),ln(c+.5));tw=dyed(n,RED,.88,CV,0,0,lambda *_:.10-.24*d+.16*l*(1-d*.3));st=np.sin((v+np.where((u%8)<4,1,-1)*((u%4)-2)*1.1)*2*np.pi/6)*np.sin((u%4)/4*np.pi)**.6;A[y:y+h,x:x+w]*=(1+.085*st)[...,None];at.relief(at.F[n],st*1.1+d*1.6+nd.gaussian_filter(l,1)*1.2,.75)
for n_ in('front','back'):knit(n_)
x_,y_,w_,h_=at.F['rib'];dyed('rib',RB,.88,CV,0);rb=np.sin(np.arange(w_)*2*np.pi/12)[None].repeat(h_,0);A[y_:y_+h_,x_:x_+w_]*=(.90+.22*rb)[...,None];at.relief(at.F['rib'],rb*2.4,1.)
on=Lying(V1,Nv);wV=lambda V:near(V,V1,Wv,6);SEC=[[0,-.004],[-.06,.002],[.02,.0050],[.35,.0062],[.75,.0056],[1.,.0020],[1.02,-.001]];fr=Cling(V0,V1,Nv,V0[:,2]>.0);f3=lambda x,y:fr.at([[x,y]],0)[0][0]
yv=np.linspace(1.153,1.272,9);nc=np.array([0,1.31,.0]);g_,Lp=loop(V1,T0,lambda v:(v[:,1]>1.10)&(abs(v[:,0])<.088)&(np.hypot(v[:,0],v[:,2])<.125),nc,90,2);k=(Lp[:,2]<.030)&(Lp[:,1]>1.24);bk=Lp[k];bk=bk[np.argsort(np.where(np.arctan2(bk[:,0],bk[:,2])>0,np.arctan2(bk[:,0],bk[:,2]),np.arctan2(bk[:,0],bk[:,2])+2*np.pi))]   # from his left over the back to his right
PC=smooth([f3(vw(v_)*1.0,v_) for v_ in yv]+list(bk[2:-2:4])+[f3(-vw(v_),v_) for v_ in yv[::-1]],70)
def around_(name,PC,w,u0,u1,ratio=.75):
    q,n=on.at(PC,.002);d=np.gradient(q,axis=0);i=len(PC)//2;c0=PC.mean(0);sd=1 if ((np.cross(d,n))*(PC-c0)).sum()>0 else -1;return edge(name,on,wV,PC,w,SEC,'rib',u0,u1,sd,ratio)
around_('vrib',PC,.017,.02,.40)
for s in(1,-1):
    c0=np.array([s*.105,1.205,-.004]);g_,Lp=loop(V1,T0,lambda v:(v[:,0]*s>.060)&(v[:,1]>1.07)&(np.hypot(v[:,1]-1.21,v[:,2]+.004)>.03)&(abs(v[:,0])>.075),c0,64,3,(1,2));Lp=np.concatenate([Lp,Lp[:2]]);around_('vrib',Lp,.015,.02,.36)
# ---------- collar of the shirt, bow tie, placket
rk=[]
for a in np.linspace(-np.pi,np.pi,48,endpoint=False):d=np.array([np.sin(a),0,np.cos(a)]);q=HX[(abs(HX[:,1]-1.318)<.016)];r=(q-[0,0,-.004])@d;c_=np.hypot(q[:,0],q[:,2]+.004);rk.append(r[(r/np.maximum(c_,1e-6)>.93)].max() if (r/np.maximum(c_,1e-6)>.93).any() else np.nan)
rk=np.array(rk);k=np.isnan(rk);rk[k]=np.interp(np.where(k)[0],np.where(~k)[0],rk[~k]);rk=nd.gaussian_filter1d(rk,2,mode='wrap');an_=np.linspace(-np.pi,np.pi,48,endpoint=False);RN_=lambda a:np.interp((a+np.pi)%(2*np.pi)-np.pi,np.r_[an_,np.pi],np.r_[rk,rk[0]])
R_=[];aa=np.linspace(.075,2*np.pi-.075,60);cf=np.cos(aa);yt=1.338-.026*sm(-.6,1,cf);ln_=.030+.026*np.exp(-((np.minimum(aa,2*np.pi-aa)-.40)/.26)**2)
for s_,rr_,dy in((0,.0035,-.030),(0,.0035,-.004),(0,.0055,.0010),(0,.0085,.0005),(.18,.0115,0),(.55,.0165,0),(.92,.0215,0),(1.,.0215,-.0005),(1.,.0185,.0008),(.9,.017,.001)):
    fr_=np.minimum(aa,2*np.pi-aa);sg=np.where(aa<np.pi,1,-1);a2_=fr_+.30*s_*np.exp(-(fr_/.35)**2);a2_=a2_*sg;r=RN_(a2_)+rr_;R_.append(np.stack([np.sin(a2_)*r,yt-s_*ln_+dy,-.004+np.cos(a2_)*r],1))
V,T_=grid(np.stack(R_,1));n=normals(V,T_);k=np.arange(len(V))%10;k=(k>3)&(k<7);T_=T_ if (n[k]*(V[k]-[0,1.3,-.004])*[1,0,1]).sum()>0 else T_[:,::-1];wC=lambda V:weights(len(V),neck=.45*sm(1.28,1.33,V[:,1]),chest=1-.45*sm(1.28,1.33,V[:,1]));b.parts.append(simplify(Part('shirtcollar',V,T_,np.repeat([cc('shirt')],len(V),0),W=wC(V)),.8))
x_,y_,w_,h_=at.F['bow'];v,u=np.mgrid[0:h_,0:w_].astype(np.float32);A[y_:y_+h_,x_:x_+w_]=(.085,.10,.22);dots=np.hypot((u+np.floor(v/16)%2*8)%16-8,v%16-8)<3.0;A[y_:y_+h_,x_:x_+w_][dots]=(.93,.80,.52);R[y_:y_+h_,x_:x_+w_]=[1,.52,0]
# the shade of the collar's points on the shirt
from PIL import ImageDraw
x_,y_,w_,h_=at.F['chest'];sh_=Image.new('L',(w_,h_),0);fr_=np.linspace(.075,1.0,24);a2_=fr_+.30*np.exp(-(fr_/.35)**2);r_=RN_(a2_)+.0215
for s in(1,-1):
    lo_=np.stack([s*np.sin(a2_)*r_,1.338-.026*sm(-.6,1,np.cos(fr_))-(.030+.026*np.exp(-((fr_-.40)/.26)**2))-.0030],1);q=np.concatenate([lo_,[[lo_[-1,0],1.34],[lo_[0,0],1.34]]]);ImageDraw.Draw(sh_).polygon([((X_/.22+.5)*(w_-12)+6,(1.345-Y_)/.205*(h_-12)+6) for X_,Y_ in q],fill=255)
A[y_:y_+h_,x_:x_+w_]*=1-.30*(np.asarray(sh_.filter(ImageFilter.GaussianBlur(2.2))).astype(np.float32)/255)[...,None]*np.array([.8,1.,1.15],np.float32)
bc=np.array([0,1.300,-.004+RN_(0.)+.0215])
for s in(1,-1):
    for lay_,(dz,dy,sc_) in enumerate(((0,.0,1.),(-.007,-.003,.93))):
        xs=np.array([.003,.010,.022,.036,.047,.050])*sc_;pth=np.stack([s*xs,bc[1]+dy-.10*xs*(1 if lay_==0 else 2.0),bc[2]+dz-.0040-.17*xs-1.2*xs**2],1);V,T_=tube(pth,[(.0070,.0055),(.0105,.0075),(.0165,.0085),(.0205,.0075),(.0215,.0052),(.0205,.0022)],16,(False,True),up=(0,0,1));U=np.stack([np.clip(abs(V[:,0])/.055,0,1)*.9,np.clip((V[:,1]-bc[1])/.05+.5,0,1)],1);b.parts.append(Part('bow',V,T_,at.uv('bow',U),W=wC(V)))
V,T_=ball(bc+[0,0,.0015],[.0085,.0105,.0080],12);b.add('bow',(V,T_),at.uv('bow',np.stack([V[:,0]*8+.5,(V[:,1]-bc[1])*20+.5],1)),wC);fS=Cling(SH[0],SH[1],SH[3],(SH[0][:,2]>0)&(SH[6]<.5))
p_=[p for p in b.parts if p.name=='shirt'][1];k=(p_.V[:,2]>.03)&(abs(p_.V[:,0])<.05);fr_=cKDTree(p_.V[k][:,:2]);fz=lambda y:np.sort(p_.V[k][fr_.query([0,y],6)[1]][:,2])[-3:].mean()
for y_ in(1.182,1.236):
    q=np.linspace(0,2*np.pi,14,endpoint=False);V,T_=grid(np.stack([np.stack([r*np.cos(q),y_+r*np.sin(q),0*q+fz(y_)+z_],1) for r,z_ in((.0050,-.002),(.0056,.0012),(.0052,.0024),(.0044,.0025),(.0038,.0017),(.0003,.0016))]),True);T_=T_ if normals(V,T_)[14*4:,2].sum()>0 else T_[:,::-1];b.add('button',(V,T_),cc('knot'),b.wtorso)
# ---------- corduroys: hung from the waist, breaking on the shoes
LX=lambda y:ip(y,[.0,b.P['footL'][1],b.P['shinL'][1],b.P['legL'][1]],[.064,b.P['footL'][0],b.P['shinL'][0],b.P['legL'][0]]);LZ=lambda y:ip(y,[.0,b.P['footL'][1],b.P['shinL'][1],b.P['legL'][1]],[-.022,-.026,.010,.012])
g=Field([-.19,.015,-.15],[.19,.93,.19],.0070);D0=g.of(AV,AT,1);X=g.pts();m=mir(X);y=X[...,1];cy=np.hypot(m[...,0]-LX(y),m[...,2]-LZ(y))-ip(y,[0,.06,.25,.45,.62],[.0555,.0555,.058,.062,.062]);cy=np.where(y<.62,cy,.2);foot=y<.115;D_=np.where(foot,.2,nd.gaussian_filter(D0,1.)-ip(y,[.1,.5,.75,.83,.9],[.012,.013,.014,.008,.006]));S=smin(D_,cy,.012);S=np.maximum(S,np.where(y<.66,.006-m[...,0],-1));S=nd.gaussian_filter(S,.8);V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));V0,T0,_=clip(V0,T0,np.maximum(V0[:,1]-.888,.034+.32*np.clip(V0[:,2]+.030,0,.08)-V0[:,1]));V0,T0=whole(V0,T0);pin=sm(.845,.865,V0[:,1]);print('trousers',len(V0),len(T0));V1=hung('trousers',V0,T0,(AV,AT),pin,36,ip(V0[:,1],[.10,.22,.70,.75],[.004,.030,.035,.05])*(1-pin),stiff=12,bend=3,quality=5);k=.85*sm(.135,.055,V0[:,1])[:,None];V1=V1*(1-k)+V0*k;V1=relax(V1,T0,2,.4);Nt=normals(V1,T0);cav=cavity(V1,T0);Wt=worn(V1,T0,np.zeros(len(V1)));o=[]
sx=np.sign(V0[:,0]);ps=np.stack([V0[:,2]-LZ(V0[:,1]),abs(V0[:,0])-LX(V0[:,1])],1)
for s1,v,t,(n,w,c_,p_,r0) in pieces(V1,T0,[V0[:,0]],(Nt,Wt,cav,ps,V0)):
    for s2,v2,t2_,(n,w2,c2_,p2_,r2) in pieces(v,t,[p_[:,0]],(n,w,c_,p_,r0)):pp=abs(np.arctan2(p2_[:,0],p2_[:,1]))*(-1 if s2[0]<0 else 1);o.append((v2,t2_,n,at.uv('legR' if s1[0]<0 else 'legL',np.stack([pp/(2*np.pi)+.5,(.892-r2[:,1])/(.892-.034)],1)),w2,c2_))
V3,T3,U3,N3,W3,c3=sew(o);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0];V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:v[:,1]<.2,.004,.014);cloth('trousers',V4,T4,N4,U4,W4,.105)
for n_ in('legL','legR'):
    x_,y_,w_,h_=at.F[n_];dyed(n_,(.30,.215,.135),.85,CV,0);co=np.sin(np.arange(w_)*2*np.pi/7)[None].repeat(h_,0);A[y_:y_+h_,x_:x_+w_]*=(1+.13*co)[...,None];at.relief(at.F[n_],co*1.3,.8)
# ---------- shoes, socks
def film(name,mats,uv,W,ratio,cond=None):
    k=np.isin(bm,mats)
    if cond is not None:k&=cond
    q,i=np.unique(BT[k],return_inverse=True);i=i.reshape(-1,3);v=BV[q];b.parts.append(simplify(Part(name,v,i,np.repeat([cc(uv)],len(q),0),W=W(v)),ratio))
def wfoot(V):W=weights(len(V));L=V[:,0]>0;k=sm(.10,.16,V[:,1])*.7;W[:,IX['footL']]=L*(1-k);W[:,IX['footR']]=(~L)*(1-k);W[:,IX['shinL']]=L*k;W[:,IX['shinR']]=(~L)*k;return W
film('shoes',[6],'shoe',wfoot,.75);film('shoes',[7],'sole',wfoot,.6);film('socks',[5],'sock',wfoot,.6);film('socks',[2],'sock',b.wleg,.6,cen[:,1]<.5)
# ---------- hair: parted on his left, combed over with a wave, short behind
strand_field(at,'hair',((.150,.068,.036),(.265,.125,.064),(.43,.225,.118)),rng,.47,.45,.55,.55);sk=ht[(hm==0)&(lab!=0)];hf=Field([-.16,1.32,-.13],[.16,1.78,.24],.0065);q=HX.copy();k=(q[:,1]>1.468)&(q[:,1]<1.560)&(q[:,2]<.048);q[k,0]=np.clip(q[k,0],-.0725,.0725);HF=hf.of(q,sk,1);hn=0     # (the head without its ears)
def hair(U,k,wide=.16):x=(k*.381966)%1*(1-wide);return at.uv('hair',np.stack([x+wide*U[:,0],.015+.97*U[:,1]],1),2)
def lay(P_,w,th_,rows=14,n=8,k=.40,wide=.16,**a):
    global hn;V,T,U=tress(P_,w,th_,rows,n,seed=hn,out=(0,1.55,.0),**a);b.parts.append(simplify(Part('lock',V,T,hair(U,hn,wide),W=hw(V)),k));hn+=1
def over(pts,lift,n=13):
    P_=smooth(pts,n);P_=onto(hf,HF,P_,.0);L=ip(np.linspace(0,1,n),np.linspace(0,1,len(lift)),lift);P_=P_+hf.grad(HF,onto(hf,HF,P_,.006))*L[:,None]
    for _ in range(3):P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
    return P_
line=1.649-.061*sm(.050,.085,abs(H0[:,0]))-.022*sm(.10,.05,H0[:,2])-.120*sm(-.005,-.035,H0[:,2]);k=sm(-.004,.008,H0[:,1]-line)*(1-sm(.080,.088,abs(H0[:,0]))*sm(1.575,1.555,H0[:,1]))*(~tm);kk=(k[ht]>.02).any(1)&(hm==0)&(lab!=0);q_,i=np.unique(ht[kk],return_inverse=True);n1=normals(HX,ht);b.parts.append(simplify(Part('cap',HX[q_]+n1[q_]*(.008*k[q_]-.0010)[:,None],i.reshape(-1,3),at.uv('hair',np.c_[np.clip(H0[q_,0]*4+.5,0,1),np.clip(.62-H0[q_,2]*2.5,0,1)]),W=hw(q_)),.7))
wr=np.random.default_rng(4)
for s in(1,-1):                                                                                          # round the ears and down the neck
    for i,(z0,z1,y1) in enumerate(((.072,.058,1.566),(.056,.046,1.528),(.040,.030,1.548),(.016,.000,1.556),(-.006,-.030,1.545),(-.024,-.046,1.505),(-.042,-.054,1.478))):lay(over([[s*.070,1.632-.004*i,z0],[s*.084,1.600,(z0+z1)/2],[s*.086,y1,z1]],(.003,.007+.002*min(i,2),.0035+.0015*min(i,2))),(.012,.0145,.012,.006),(.005,.0070,.0055,.003),12,taper=(.5,.35))
for i,a in enumerate(np.linspace(-1.05,1.05,9)):lay(over([[.010+.045*np.sin(a),1.668,-.018-.014*np.cos(a)],[.082*np.sin(a),1.610,-.050*np.cos(a)-.02],[.082*np.sin(a),1.530,-.058*np.cos(a)-.012],[.062*np.sin(a),(1.448,1.462,1.440,1.456,1.436,1.459,1.443,1.464,1.450)[i],-.052*np.cos(a)-.008]],(.006,.012,.010,.006)),(.012,.0165,.0165,.0125,.008),(.006,.0085,.008,.006,.004),16,taper=(.5,.4))
for i,z in enumerate(np.linspace(.112,-.030,6)):lay(over([[.034,1.70,z],[.052,1.68,z-.002],[.070,1.650,z-.006],[.084,1.612,z-.016-.10*max(z,0)]],(.000,.009,.013,.008)),(.012,.0155,.0145,.009),(.005,.0085,.008,.004),13,taper=(.3,.35))      # the small side of the parting
for i,z in enumerate(np.linspace(.128,-.040,10)):                                                          # the large side, the front ones in a wave
    w_=sm(.05,.128,z);lay(over([[.052,1.69,z],[.030,1.70,z+.006*w_],[.008,1.70,z+.018*w_],[-.034,1.70,z+.012*w_],[-.070,1.645,z-.012],[-.090,1.600+.008*w_,z-.030-.02*w_]],(-.003,.010+.004*w_,.020+.018*w_,.022+.020*w_,.015+.010*w_,.009)),(.0120,.0165,.0180,.0165,.0095),(.005,.0105+.003*w_,.0115+.004*w_,.0095,.0045),18,taper=(.3,.35))
for i,(P_,L_) in enumerate((                                                                                # the edge over the forehead
    ([[.047,1.662,.143],[.014,1.668,.156],[-.030,1.658,.152],[-.070,1.622,.118],[-.092,1.580,.066]],(.002,.013,.018,.015,.007)),
    ([[.047,1.676,.134],[.012,1.684,.146],[-.034,1.676,.142],[-.072,1.636,.106],[-.094,1.590,.050]],(.004,.021,.027,.021,.010)))):lay(over(P_,L_),(.0100,.0155,.0175,.0155,.0085),(.0045,.0085,.0095,.0085,.0040),18,taper=(.5,.35))
for (x,z,dx) in((-.004,-.030,.012),(.010,-.034,-.010)):q=onto(hf,HF,[[x,1.70,z]],.012)[0];lay(np.array([q,q+[dx*.4,.018,-.010],q+[dx,.032,-.026],q+[dx*1.5,.034,-.042]]),(.0045,.0042,.0028),(.004,.0038,.0025),10,6,.6,.08,taper=(.6,.1))
# ---------- round glasses
gz=eye0[2]+er*.985+.0190;rg=.0272;gx=eye0[0]+.0050      # in front of the big nose
for s in(1,-1):
    a=np.linspace(0,2*np.pi,27);c_=np.array([s*gx,eye0[1]-.001,gz]);ring=np.stack([c_[0]+rg*np.cos(a)*1.02,c_[1]+rg*np.sin(a)*.98,c_[2]-.40*(rg*np.cos(a)*s)-.05*rg*np.sin(a)],1);V,T_=tube(ring,np.full(27,.0021),7,up=(0,0,1));b.add('frame',(V,T_),cc('frame'),hw)
    o_=ring[0 if s>0 else 13];V,T_=tube([o_,o_+[s*.008,.001,-.006],[s*.090,eye0[1]+.006,.055],[s*.097,eye0[1]+.002,.010],[s*.097,eye0[1]-.012,-.012]],[(.0022,.0028)]*5,7);b.add('frame',(V,T_),cc('frame'),hw)
x0=gx-rg*1.02;gz+=.40*rg-.004;V,T_=tube([[-x0,eye0[1]+.004,gz+.004],[-x0*.4,eye0[1]+.0085,gz+.0075],[x0*.4,eye0[1]+.0085,gz+.0075],[x0,eye0[1]+.004,gz+.004]],np.full(4,.0021),7,up=(0,1,0));b.add('frame',(V,T_),cc('gold'),hw)
finish(S_,1.0)
