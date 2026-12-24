# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_rain.py pydir snapshot.npz who out.glb : contestants made on the "Rain" film rig (Blender Studio, CC-BY): yellow, green
import sys;sys.path.insert(0,sys.argv[-4]);from base_tailor import *;from base_hair import *;from base_paint import *;from base_tailor import cut,simplify
from PIL import Image;NZ=sys.argv[-3];WHO=sys.argv[-2];OUT=sys.argv[-1];D=np.load(NZ);TX=NZ.replace('.npz','_TEX_');YE=WHO=='yellow';rng=np.random.default_rng(4)
j=lambda n,e=0:G(D['j_'+n][e][None])[0];bodyV=G(D['body_v'])
mid=lambda n,e=0:np.mean([j('FK-%s%d.L'%(f,n),e) for f in('Index','Middle','Ring','Pinky')],0)
P=dict(hips=[0,.84,.0],spine=[0,.95,.02],chest=[0,1.085,.020],neck=[0,1.291,.010],head=[0,1.375,.020],clavL=[.023,1.252,.008],armL=j('FK-Upperarm.L'),foreL=j('FK-Forearm.L'),handL=j('FK-Hand.L'),fingAL=mid(1),fingBL=mid(2),thumbL=j('FK-Thumb2.L'),legL=j('FK-Thigh.L'),shinL=j('FK-Shin.L'),footL=j('FK-Foot.L'))
P['deltL']=P['armL'].copy();P['twistL']=.45*P['foreL']+.55*P['handL']
E=G(D['eyes_v']);E=E[E[:,0]>0];q=np.linalg.lstsq(np.c_[2*E,np.ones(len(E))],(E**2).sum(1),rcond=None)[0];P['eyeL']=q[:3];er=float(np.sqrt(q[3]+(q[:3]**2).sum()))
hd=P['fingAL']-P['handL'];ac=j('FK-Pinky1.L')-j('FK-Index1.L');pn=np.cross(hd,ac);pn*=np.sign(-pn[0]);P['palm']=pn/np.linalg.norm(pn);eye0=P['eyeL'].copy();print('eye',eye0,er)
C=dict(yellow=dict(S=1.045,skin=(.90,.64,.49),blush=(.90,.40,.36),lip=(.72,.15,.20),iris=(.20,.52,.42)),green=dict(S=1.10,skin=(.49,.29,.19),blush=(.60,.20,.15),lip=(.52,.035,.10),iris=(.30,.17,.08)))[WHO]
# ---------- the shape of the face: one smooth change for all pieces of the head
def warp(X):
    d=np.zeros_like(X);x,y,z=X.T;sx=np.sign(x);ax=abs(x);g=lambda c,r:np.exp(-(((ax-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2));fr=sm(.02,.09,z)
    low=np.clip(1.462-y,0,.11)*sm(1.295,1.345,y)
    if YE:
        d[:,1]-=low*.17;k=g((.082,1.438,.10),(.030,.022,.05));d[:,0]+=sx*.0075*k;d[:,2]+=.004*k             # longer face, high cheek bones
        k=g((.070,1.375,.09),(.030,.026,.05));d[:,0]+=sx*.0075*k;d[:,1]-=.003*k                                 # a fuller jaw
        k=g((0,1.352,.135),(.030,.022,.04));d[:,2]+=.007*k                                                       # chin
        k=g((0,1.436,.170),(.022,.022,.028));d[:,2]+=.012*k;d[:,1]-=.004*k;d[:,0]-=x*.18*k;k=g((0,1.462,.15),(.013,.018,.02));d[:,2]+=.007*k   # a real nose
        k=g((.072,1.412,.10),(.030,.022,.05));d[:,0]+=sx*.0050*k;d[:,2]+=.0055*k;k=g((.052,1.424,.125),(.024,.016,.04));d[:,2]+=.0028*k
        k=g((0,1.391,.158),(.034,.015,.018));d[:,2]+=.0022*k;d[:,0]+=x*.09*k;d[:,1]+=(y-1.390)*.08*k                            # lips
        k=g((.035,1.38,.13),(.016,.022,.03));d[:,2]+=.002*k
        k=sm(1.345,1.29,y);d[:,0]+=x*.06*k
    else:
        d[:,1]-=low*.30;k=g((.082,1.440,.10),(.030,.018,.05));d[:,0]+=sx*.010*k;d[:,2]+=.004*k;k=g((.072,1.405,.11),(.024,.016,.05));d[:,0]-=sx*.004*k;k=g((.066,1.372,.085),(.032,.026,.05));d[:,0]+=sx*.012*k;d[:,1]-=.004*k                                  # square, open face
        k=g((0,1.436,.165),(.032,.018,.030));d[:,0]+=x*.20*k;d[:,2]+=.003*k;k=g((0,1.462,.15),(.012,.016,.02));d[:,2]+=.006*k                                          # broad nose
        k=g((0,1.391,.158),(.036,.016,.018));d[:,0]+=x*.16*k;d[:,1]+=(y-1.390)*.36*k;d[:,2]+=.004*k
        k=g((0,1.352,.135),(.030,.020,.04));d[:,2]+=.003*k;d[:,0]+=x*.18*k
        e=np.exp(-(((ax-eye0[0])/.052)**4+((y-eye0[1])/.036)**4))*sm(.05,.09,z);d+=-(np.stack([ax,y,z],1)-eye0)*[1,1,.85]*np.where(np.stack([x<0]*3,1),[-1,1,1],1)*.15*e[:,None]
    return X+d
X0={k:G(D['x_%s_neutral'%k]) for k in('head','gums_upper','gums_lower','tongue','eyebrows','eyelashes')};HD={};HN={}
for k in X0:
    n0=G(D['m_%s_neutral'%k]);HD[k]={};HN[k]={}
    for m in MOODS+['brows','smirk','browl','level']:HD[k][m]=G(D['x_%s_%s'%(k,m)])-X0[k];HN[k][m]=G(D['m_%s_%s'%(k,m)])-n0
    r=dict(smirk=.34,browl=.18,level=.25,wide=.34,brows=.30) if YE else dict(smirk=.34,browl=.35,level=.2,wide=.40);r=r if k not in('gums_upper','gums_lower','tongue') else {}
    B=sum((HD[k][m]*a for m,a in r.items()),np.zeros_like(n0));BN=sum((HN[k][m]*a for m,a in r.items()),np.zeros_like(n0))
    if r:
        for m in('sad','angry','think','shock','oh','laugh','smile','smug'):HD[k][m]=HD[k][m]-B;HN[k][m]=HN[k][m]-BN
        HD[k]['blink']=HD[k]['blink']*(1-r.get('blink',0))-HD[k]['wide']*r.get('wide',0);HN[k]['blink']=HN[k]['blink']-HN[k]['wide']*r.get('wide',0);HD[k]['wide']=HD[k]['wide']*(1-r.get('wide',0))
    if 'lower' in k:
        for m in MOODS:HD[k][m]=HD[k][m]+np.array([0,-.0115,-.006])*{'laugh':1,'smile':.5,'talk':.95,'shock':1,'oh':.7}.get(m,0)
    if k.startswith(('gums','teeth')):                                                         # behind closed lips the teeth sit further back
        back=np.stack([-.14*X0[k][:,0],0*X0[k][:,0],np.full(len(X0[k]),-.010)],1)
        for m,a in(('laugh',1),('smile',.9),('talk',1),('shock',1),('oh',.6)):HD[k][m]=HD[k][m]-back*a*1
    else:back=0
    HD[k]['base']=back+B+([0,-.006,-.004] if 'lower' in k else 0);HN[k]['base']=n0+BN
# ---------- pictures
N=2048;A=np.full((N,N,3),.12,np.float32);R=np.full((N,N,3),[1,.55,0],np.float32);HS=1360
im=np.asarray(Image.open(TX+'rain_body_diffuse_1001_png_2.png').convert('RGB').resize((HS,HS),Image.LANCZOS)).astype(np.float32)/255
uvh=D['head_uv0'][D['head_loop']]-[2,0];Q=posmap(X0['head'],D['head_tri'],uvh,HS)
f=Face(im,Q);sk0=np.median(im[(f.y>1.52)&(f.y<1.56)&(f.z>.1)],0);print('skin was',sk0)
red=im[...,0]/np.maximum(im[...,1],.02)/(sk0[0]/sk0[1]);lipk=np.clip((red-1.13)/.16,0,1)*(f.x<.040)*(f.y>1.368)*(f.y<1.413)*(f.z>.115)
lipk=np.asarray(Image.fromarray((lipk*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32)/255
ins=np.zeros((HS,HS),bool);w=HS/286;ins[:int(102*w),:int(125*w)]=True   # inside of the mouth
rel=np.clip(im/sk0,.0,1.7);f.A=np.array(C['skin'])*(1+(rel-1)*(.32 if YE else .75));t=sm(1.33,1.29,f.y)[...,None];f.A=f.A*(1-t)+np.array(C['skin'])*t
f.mix(f.spot((.070,1.432,.12),(.026,.018,.05)),C['blush'],.42 if YE else .28);f.mix(f.spot((0,1.436,.172),(.020,.014,.02)),C['blush'],.22)
f.mul(f.spot((.112,1.455,.01),(.022,.045,.05)),(1.,.86,.84));f.mul(f.spot((0,1.430,.17),(.018,.012,.03)),(1.,.90,.88))                               # ears and nose: thin skin, more blood
if YE:
    f.mix(f.spot((.049,1.499,.130),(.034,.0115,.04)),(.74,.50,.45),.34);f.mix(f.spot((.066,1.492,.125),(.020,.009,.04)),(.50,.31,.31),.30)
    f.line([(.027,1.432),(.035,1.420),(.040,1.410)],.0011,(.95,.89,.88));f.mix(f.spot((.045,1.449,.13),(.030,.0085,.04)),np.array(C['skin'])*[1.03,1.02,1.02],.75)
    for y_ in(1.325,1.308):f.line([(.0,y_-.002),(.025,y_),(.044,y_+.005)],.0024,(.955,.925,.915))
else:
    f.mul(f.spot((.049,1.452,.13),(.030,.008,.04)),(.80,.76,.78));f.line([(.027,1.434),(.036,1.419),(.040,1.404)],.0013,(.80,.72,.70))
    f.line([(.026,1.449),(.044,1.4425),(.064,1.447)],.0010,(.84,.76,.76))
    f.mix(f.spot((.050,1.498,.130),(.034,.0115,.04)),(.62,.38,.12),.50);f.line([(0,1.540),(.03,1.5415),(.056,1.537)],.0011,(.88,.82,.82))
    for a_,b_ in((.003,.004),(-.003,-.004)):f.line([(.093,1.476+a_),(.099,1.477+a_+b_*.6),(.105,1.478+a_+b_*1.4)],.0009,(.84,.76,.74),0)
lk=lipk[...,None]*(.92 if YE else .85);sh=np.clip(im/np.median(im[lipk>.8],0),.5,1.4);f.A=f.A*(1-lk)+np.array(C['lip'])*(.45+.55*sh)*lk
ins&=f.y<1.45
if YE:hy=np.interp(f.x,[0,.05,.08,.104,.115,.135],[1.590,1.586,1.566,1.531,1.497,1.45]);f.mix(sm(-.009,.006,f.y-hy+.003*np.sin(f.sx*900)+.002*np.sin(f.sx*2300))*(f.z>.02),(.60,.43,.23),.9)
f.A[ins]=(np.array([.15,.018,.022])*np.clip(im/im[int(50*w),int(60*w)],.3,1.5))[ins];A[:HS,:HS]=np.clip(f.A,0,1)
r_=np.full((HS,HS),.50,np.float32);r_=r_*(1-lipk)+(.24 if YE else .40)*lipk;R[:HS,:HS,1]=r_;R[:HS,:HS][ins]=[1,1,1]
hx,hs=HS+8,N-HS-8;im=np.asarray(Image.open(TX+'rain_hands_diffuse_png_0.png').convert('RGB').resize((hs,hs),Image.LANCZOS)).astype(np.float32)/255;b=im[im.sum(2)>.4];hm=np.median(b,0);h=np.array(C['skin'])*(1+(np.clip(im/hm,0,1.7)-1)*.6);h[im.sum(2)<.2]=C['skin']
yy,xx=np.mgrid[0:hs,0:hs]/hs
A[:hs,hx:hx+hs]=np.clip(h,0,1);R[:hs,hx:hx+hs,1]=.5
CELL={}
SW=dict(yellow=dict(cloth=((.88,.62,.14),.78,0),satin=((.90,.66,.22),.44,0),shirt=((.95,.93,.90),.42,0),gold=((.95,.66,.20),.24,.8),shoe=((.82,.56,.12),.26,0),dark=((.10,.05,.05),.5,0),brow=((.30,.17,.08),.9,0),lash=((.02,.015,.02),.5,0),lining=((.62,.10,.30),.45,0),skin=(C['skin'],.5,0),teeth=((.94,.92,.88),.34,0),gum=((.40,.12,.12),.9,.4),tongue=((.40,.085,.085),.85,.5),deep=((.10,.015,.018),1,1),nail=((.74,.045,.17),.2,0),trim=((.88,.62,.14),.7,0)),
 green=dict(cloth=((.045,.40,.24),.78,0),satin=((.03,.27,.165),.42,0),knit=((.92,.86,.72),.85,0),shirt=((.93,.90,.82),.6,0),gold=((.90,.62,.22),.3,.7),shoe=((.03,.29,.17),.26,0),dark=((.10,.10,.12),.6,0),brow=((.045,.03,.025),.7,0),lash=((.02,.015,.02),.5,0),lining=((.1,.2,.1),.6,0),skin=(C['skin'],.5,0),teeth=((.94,.92,.88),.34,0),gum=((.32,.10,.10),.9,.4),tongue=((.40,.085,.085),.85,.5),deep=((.10,.015,.018),1,1),nail=((.8,.6,.2),.3,0),trim=((.95,.72,.15),.6,0),frame=((.05,.03,.03),.14,0),denim=((.07,.08,.12),.7,0)))[WHO]
for i,(n,(c,r,m)) in enumerate(SW.items()):x,y=1384+(i%10)*66,1360-4+(i//10)*66;A[y:y+62,x:x+62]=c;R[y:y+62,x:x+62]=[1,r,m];CELL[n]=((x+31)/N,(y+31)/N)
eR=84;ex,ey=1384+90,1500+90;A[ey-eR:ey+eR,ex-eR:ex+eR]=eye(eR,C['iris'],.42,.175);R[ey-eR:ey+eR,ex-eR:ex+eR]=[1,.10,0]
hb=(8,1376,900,664);x,y,w_,h_=hb;A[y:y+h_,x:x+w_]=strands(h_,w_,((.62,.40,.16),(.80,.57,.27),(.90,.71,.40)) if YE else ((.018,.012,.010),(.050,.032,.026),(.13,.085,.06)),2,.8,.62);R[y:y+h_,x:x+w_]=[1,.40 if YE else .5,0]
hair=lambda U,k,x=x,y=y,w_=w_,h_=h_:np.stack([(x+10+(w_-20)*np.clip(U[:,0]*.42+.29*(k%3),0,1))/N,(y+8+(h_-16)*U[:,1])/N],1)
if not YE:                                                                                   # cable knit
    kx,ky,kw,kh=916,1376,450,664;v,u=np.mgrid[0:kh,0:kw].astype(np.float32);c=u%90;st=.5+.5*np.sin((v/9+abs((u%15)-7.5)/7.5*1.1)*np.pi);cb=np.zeros_like(u)
    for ph in(0,np.pi):q=np.exp(-((c-45-15*np.sin(v/26+ph))/8.5)**2)*(.75+.25*np.cos(v/26+ph));cb=np.maximum(cb,q)
    k=.62+.22*st+.42*cb-.30*np.exp(-((c-12)/3)**2)-.30*np.exp(-((c-78)/3)**2);A[ky:ky+kh,kx:kx+kw]=np.array(SW['knit'][0])*np.clip(k,.25,1.5)[...,None];R[ky:ky+kh,kx:kx+kw]=[1,.88,0]
b=Body(P);S=C['S'];cc=lambda n:CELL[n]
# ---------- head pieces
def whead(V):
    y=V[:,1];k=sm(1.335,1.395,y+np.clip(V[:,2]-.05,0,.1)*.9);c=sm(1.305,1.275,y);return weights(len(V),neck=(1-k)*(1-c),head=k,chest=(1-k)*c)
def hpart(k,ratio,uv,keep=None,W=None,post=None):
    T=D[k+'_tri'];keep=np.ones(len(T),bool) if keep is None else keep;v,t,u=cut(T,D[k+'_loop'],D[k+'_uv0'],keep);X=X0[k]+HD[k]['base'];Y=warp(X)
    if post:Y=post(Y)
    n=HN[k]['base']+normals(Y,T)-normals(X0[k],T)*1.;n=n if k!='head' else n;n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    p=Part(k,Y[v],t,uv(u) if callable(uv) else np.repeat([uv],len(v),0),W=(W or whead)(X0[k][v]),D={m:HD[k][m][v] for m in MOODS},head=True,N=n[v]);p.DN={m:HN[k][m][v] for m in MOODS};b.parts.append(simplify(p,ratio,cKDTree(NECK).query(X0[k][v])[0]<1e-3 if k=='head' else None));return p
BT_=D['body_tri'];rb=border(BT_);rb=rb[bodyV[rb][:,1]>1.2];NECK=bodyV[rb]
hw=lambda V:weights(len(V),head=1.)
hpart('head',.36,lambda u:np.stack([(u[:,0]-2)*HS/N,(1-u[:,1])*HS/N],1))
for k in('gums_upper','gums_lower'):
    dy=-.0016 if k=='gums_upper' else 0
    for m,a in(('laugh',.0045),('smile',.003),('talk',.003)):HD[k][m]=HD[k][m]+([0,-a,.0] if k=='gums_upper' else 0)
    hpart(k,.10,cc('gum' if k=='gums_upper' else 'deep'),D[k+'_mat']==0,hw);hpart(k,.13,cc('teeth'),(D[k+'_mat']==1)&((X0[k][D[k+'_tri']].mean(1)[:,2]>.118)|(k=='gums_upper')),hw);b.parts[-1].name='teeth_'+k[5:]
hpart('tongue',.5,cc('tongue'),None,hw)
def brow(V):
    q=V.copy();ax=abs(q[:,0]);mid_=np.interp(ax,np.linspace(.01,.10,10),[np.mean(V[(abs(ax-c)<.012),1]) if (abs(ax-c)<.012).any() else np.nan for c in np.linspace(.01,.10,10)]);mid_=np.where(np.isnan(mid_),V[:,1],mid_)
    if YE:q[:,1]=mid_+(V[:,1]-mid_)*.42+.004*np.exp(-((ax-.062)/.020)**2)+.0065*np.exp(-((ax-.012)/.022)**2)+.003
    else:q[:,1]=mid_+(V[:,1]-mid_)*.80
    return q
def lash(V):
    """a fine line that runs out to a point at the outer corner"""
    ax=abs(V[:,0]);b=np.linspace(ax.min(),ax.max(),9);c=np.stack([np.interp(ax,b,[V[abs(ax-x)<.006][:,j].mean() for x in b]) for j in(1,2)],1);q=V.copy();q[:,1:]=c+(V[:,1:]-c)*(1-.72*sm(ax.max()-.026,ax.max()-.002,ax))[:,None];return q+np.stack([np.sign(V[:,0])*.0025*sm(.05,.09,ax),.0030*sm(.04,.09,ax),0*ax],1)
film=hpart('eyebrows',.99,cc('brow'),None,hw,brow);b.parts.pop();la_=hpart('eyelashes',1,cc('lash'),None,hw,lash if YE else None);la_.D['blink']=la_.D['blink']+onlid(b.parts[0],la_.V+la_.D['blink'],.0012)
for S_ in 'LR':V,T,U,n=eyeball(b.P['eye'+S_],er*(1 if YE else .865),ex,ey,eR);b.parts.append(Part('eye'+S_,V,T,U,W=weights(len(V),**{'eye'+S_:1.}),N=n))
hv=warp(X0['head']+HD['head']['base']);skn=Skin(hv,normals(hv,D['head_tri']),{m:HD['head'][m] for m in MOODS});strand_box(A,R,(1392,1688,120,150),((.17,.085,.035),(.34,.20,.09),(.56,.37,.19)) if YE else ((.016,.011,.009),(.036,.024,.020),(.085,.058,.046)),rng,.5,.75);BB=(1392,1688,120,150)
q=film.V[film.V[:,0]>0];xs=np.linspace(q[:,0].min()+.002,q[:,0].max()-.002,7);md=[q[abs(q[:,0]-x)<.008][:,1].mean() for x in xs];print('brow',np.round(np.c_[xs,md],4).tolist())
bw=eyebrow(skn,[[x,y,h] for x,y,h in zip(xs,md,(.0030,.0042,.0044,.0040,.0033,.0026,.0016) if YE else (.0050,.0066,.0068,.0060,.0048,.0036,.0020))],BB,hw,MOODS,(0,1.48,0),thick=.0028 if YE else .0036,tufts=8,lean=.30,soft=True);b.parts+=bw+flip(bw)
if YE:
    h0=b.parts[0];r_,ih=cKDTree(X0['head']).query(bodyV[rb]);ok_=r_<1e-3;rb,ih=rb[ok_],ih[ok_];src=hv[ih];d_,i_=cKDTree(src).query(h0.V,4);w_n=1/(d_+1e-5);w_n/=w_n.sum(1,keepdims=True);h0.V=h0.V+((bodyV[rb]-src)[i_]*w_n[...,None]).sum(1)*(1-sm(.0,.030,d_[:,0]))[:,None];print('rim',len(rb))
    RIM=cKDTree(bodyV[rb]);n_h=normals(h0.V,h0.T);n_b=normals(bodyV,BT_)[rb];d_,i_=RIM.query(h0.V);k_=d_<1.5e-3;acc=n_b.copy();np.add.at(acc,i_[k_],n_h[k_]);acc/=np.linalg.norm(acc,axis=1,keepdims=True);RN=acc;h0.N[k_]=acc[i_[k_]];f_=sm(.045,.0,d_)[:,None];h0.W=h0.W*(1-f_)+b.wtorso(h0.V)*f_
# ---------- hands
T=D['body_tri'];LP=D['body_loop'];uv=D['body_uv0'];c=bodyV[T].mean(1);k=uv[LP][:,:,0].min(1)>=1;v,t,u=cut(T,LP,uv,k);V=bodyV[v];ww=D['body_w'];gw=list(D['body_groups']);W=weights(len(v))
for S_ in 'LR':
    g=lambda f:sum(ww[v][:,i] for i,n in enumerate(gw) if n.startswith('DEF') and n.endswith('.'+S_) and f(n));fn=('Index','Middle','Ring','Pinky');fa=g(lambda n:any(x+'1' in n or x+'2' in n for x in fn));fb=g(lambda n:any(x+'3' in n or x+'4' in n for x in fn))
    fa=g(lambda n:any(x+'1' in n for x in fn))*.8+g(lambda n:any(x+'2' in n for x in fn))*.5;fb=fb+g(lambda n:any(x+'2' in n for x in fn))*.5;tt=g(lambda n:'Thumb2' in n or 'Thumb3' in n or 'Thumb_2' in n or 'Thumb_3' in n);s=fa+fb+tt;q=np.maximum(s,1);fa,fb,tt=fa/q,fb/q,tt/q
    X=b.warm(V,S_)*(1-np.clip(s,0,1))[:,None];fingers(X,S_,fa,fb,g(lambda n:'Index' in n)/q);X[:,IX['thumb'+S_]]+=tt;m=(V[:,0]>0)==(S_=='L');W[m]=X[m]
b.parts.append(simplify(Part('hands',V,t,np.stack([(hx+(u[:,0]-1)*hs)/N,(1-u[:,1])*hs/N],1),W=W,N=G(D['body_n'])[v]),.30))
def region(src,keep,uvc,Wf,ratio,mod=None,name=None):
    T=D[src+'_tri'][keep];q,i=np.unique(T,return_inverse=True);V=G(D[src+'_v'])[q];V=mod(V) if mod else V;p=Part(name or src,V,i.reshape(-1,3),np.repeat([cc(uvc)],len(q),0),W=Wf(V));b.parts.append(simplify(p,ratio,cKDTree(NECK).query(V)[0]<1e-3 if name=='chest' else None));return p
if YE:region('body',(uv[LP][:,:,0].max(1)<1)&(c[:,1]>1.09)&(abs(c[:,0])<.082+.043*sm(1.22,1.29,c[:,1]))&(c[:,2]>-.03),'skin',b.wtorso,1,name='chest');q=b.parts[-1];d_,i_=RIM.query(q.V);k_=d_<1.5e-3;q.N[k_]=RN[i_[k_]]
def leg(V):
    q=V.copy();k=sm(.46,.10,V[:,1])*(1 if YE else .45);s=np.sign(V[:,0]);cx=s*(.074+.012*k);w=1+.85*k;q[:,0]=cx+(V[:,0]-cx)*w+s*.012*sm(.5,.8,V[:,1])*(abs(V[:,0])>.03);q[:,2]=.0+(V[:,2])*(1+.85*k)+.012*k-.010*sm(.62,.84,V[:,1])*(V[:,2]<0);q[:,1]=np.where(V[:,1]<.46,.46-(.46-V[:,1])*(.46-.012)/(.46-.123),V[:,1]);return q
region('jeans',np.ones(len(D['jeans_tri']),bool),'cloth' if YE else 'denim',b.wleg,.20,leg,'trousers')
for s in(1,-1):
    z=np.linspace(-.05,.158,12);o=[]
    for a,zz in enumerate(z):
        t=a/11;w=.030*np.clip(1-((t-.45)/.62)**4,.04,1)*(1-.45*sm(.72,1,t));h=.052*(1-sm(.15,.75,t))+.017;w*=.35+.65*sm(-.08,.10,t);th=np.linspace(0,2*np.pi,12,endpoint=False);o.append(np.stack([s*(.074+.010*t)+w*np.sin(th),np.maximum(.002,h*.5+h*.5*np.cos(th)),np.full(12,zz)],1))
    V,T=grid(np.array(o),True);T=T if ((V-V.reshape(12,12,3).mean(1).repeat(12,0))*normals(V,T)).sum()>0 else T[:,::-1];b.add('shoe',(V,T),cc('shoe'),b.wleg)
JK=[[.775,.200,.146,-.104],[.85,.197,.150,-.108],[.93,.176,.142,-.094],[1.005,.146,.134,-.068],[1.055,.138,.134,-.060],[1.12,.142,.146,-.066],[1.175,.146,.146,-.074],[1.222,.148,.124,-.078],[1.258,.126,.096,-.076],[1.285,.088,.074,-.066],[1.302,.064,.062,-.056]]
GAP=[[.775,.075],[.87,.045],[.96,.008],[1.0,-.005],[1.06,.022],[1.14,.050],[1.22,.060],[1.302,.054]]
TL=t=Tailor(b,JK,GAP);t.torso(cc('cloth'),cc('lining'),rows=20,cols=33);t.lapels(cc('satin'),[[1.01,.010],[1.05,.036],[1.12,.054],[1.18,.066],[1.235,.050],[1.292,.040]],16);t.collar(cc('satin'));t.sleeves(cc('cloth'),(.056,.049,.043,.041),pad=-.002,drop=.012,cuff=cc('satin'),flare=.004,n=16)
if YE:
    ys=np.linspace(.80,1.196,13);V,T=grid(np.array([t.ring(y_,np.linspace(-.95,.95,17),-.012+.004*np.sin(y_*60)*0)-[0,.022*0,0]-np.stack([0*np.linspace(-1,1,17),(.030*np.exp(-(np.linspace(-1,1,17)/.35)**2))*(y_>1.18),0*np.linspace(-1,1,17)],1) for y_ in ys]));T=T if normals(V,T)[:,2].mean()>0 else T[:,::-1];b.add('blouse',(V,T),cc('shirt'),b.wtorso)
else:
    ys=np.linspace(.80,1.292,20);xs=np.linspace(-1.15,1.15,25);V,T=grid(np.array([t.ring(y_,xs,-.012)-[0,1,0]*(sm(1.24,1.29,y_)*.012*np.exp(-(xs/.4)**2))[:,None] for y_ in ys]));T=T if normals(V,T)[:,2].mean()>0 else T[:,::-1];u=np.tile((xs+1.15)/2.3,len(ys));b.add('knit',(V,T),np.stack([(kx+6+(kw-12)*u)/N,(ky+8+(kh-16)*np.clip((1.31-V[:,1])/.52,0,1))/N],1),b.wtorso)
    Tailor(b,[[1.22,.10,.088,-.070],[1.283,.070,.068,-.050],[1.306,.066,.064,-.047]],[[1.2,.0],[1.32,.0]],.9).collar([(kx+45)/N,(ky+300)/N],.026,.006)
b.add('button',ball([0,1.0,t.front(1.0)+.006],[.012,.012,.006],10),cc('gold'),b.wtorso)
if YE:
    b.add('necklace',ball([0,1.218,.112],[.011,.013,.007],8),cc('gold'),b.wtorso)
    th=np.linspace(-1.9,1.9,17);nk=np.stack([.062*np.sin(th),1.262-.044*np.clip(np.cos(th),0,1)**1.6,.030+.078*np.cos(th)],1);b.add('chain',tube(nk,np.full(17,.0034),6),cc('gold'),b.wtorso)
# earrings: big gold hoops
for s in(1,-1):
    th=np.linspace(0,2*np.pi,17);c0=np.array([s*(.141 if YE else .139),1.393 if YE else 1.386,.030]);q=np.stack([np.full(17,c0[0])+s*.004,c0[1]+(.031 if YE else .034)*np.cos(th),c0[2]+(.026 if YE else .032)*np.sin(th)],1);b.add('hoop',tube(q,np.full(17,.0048),7,up=(1,0,0)),cc('gold'),hw);b.add('stud',ball([s*.139,1.428,.030],.008,8),cc('gold'),hw)
if YE:
    # hair: one big golden blow-dry, parted on her right, swept over in one flow and turned out at the shoulder. Two sheets that meet in the parting
    strand_box(A,R,hb,((.56,.375,.175),(.79,.605,.345),(.90,.755,.50)),rng,.46,.38)
    onskin=lambda x,y,o=.0015:(x,y,float(skn.z(np.array([[x,y,0]]))[0])+o)
    K=lambda x,y,z:(x*.90,1.50+(y-1.50)*(.885 if y>1.5 else .97),.02+(z-.02)*.93)
    def side(s,x0):
        # six guides: the hairline on the skin; the roll above it; over the temple; over the ear; behind the ear; down the back
        a=lambda *p:[K(x0+(x*s-x0) if i else x0+x,y,z) for i,(x,y,z) in enumerate(p)];w=1 if s>0 else 0
        line=[onskin(x0*.9,1.586)]+[onskin(x*s,y) for x,y in((.008 if w else .050,1.590 if w else 1.583),(.044 if w else .070,1.586 if w else 1.570),(.077 if w else .090,1.566 if w else 1.547),(.102,1.530),(.114,1.496))]+[K(.139*s,1.462,.062),K(.153*s,1.415,.066),K(.170*s,1.374,.078),K(.198*s,1.356,.094),K(.226*s,1.370,.106),K(.236*s,1.392,.112),K(.226*s,1.412,.112)]
        return Sheet([line,a((0,1.622,.112),(.004+.004*w,1.650,.138),(.050,1.664-.004*(1-w),.138),(.096,1.634,.120),(.140,1.566,.102),(.162,1.496,.090),(.156,1.430,.076),(.166,1.380,.082),(.200,1.352,.100),(.238,1.366,.114),(.250,1.398,.118),(.238,1.422,.118)),
         a((0,1.654,.096),(.012,1.698,.112),(.062,1.720,.102),(.118,1.686,.078),(.170,1.610,.060),(.195,1.524,.050),(.180,1.440,.042),(.188,1.376,.048),(.226,1.338,.062),(.266,1.348,.072),(.284,1.384,.075),(.272,1.412,.075)),
         a((-.004,1.690,.060),(.020,1.738,.064),(.074,1.748,.044),(.138,1.704,.014),(.188,1.618,-.004),(.210,1.520,-.012),(.190,1.430,-.012),(.194,1.360,-.008),(.230,1.318,-.004),(.270,1.326,.0),(.290,1.362,.003),(.278,1.390,.004)),
         a((-.002,1.702,.010),(.024,1.748,.004),(.074,1.742,-.036),(.126,1.686,-.080),(.164,1.600,-.114),(.176,1.504,-.124),(.158,1.418,-.110),(.160,1.348,-.112),(.186,1.304,-.130),(.220,1.312,-.156),(.236,1.346,-.168),(.226,1.372,-.164)),
         a((-.006*s,1.700,-.040),(-.002,1.728,-.062),(.0,1.706,-.114),(.0,1.644,-.158),(.0,1.552,-.182),(.0,1.466,-.172),(.0,1.388,-.152),(.0,1.328,-.154),(.0,1.294,-.182),(.0,1.302,-.220),(.0,1.336,-.240),(.0,1.360,-.234))],[0,.12,.30,.52,.78,1.],flip=-s)
    n=0;hg=np.random.default_rng(3)
    def H(q,w=.15):
        global n;V,T,U=q;p=Part('strand',V,T,in_box(hb,U,n,w,N),W=hw(V));b.parts.append(p);n+=1;return p
    for s,x0,m in((1,-.034,15),(-1,-.034,13)):
        S_=side(s,x0);V,T,U=S_.under(0,1.03,.02,.80,.009,16,10);b.parts.append(Part('under',V,T,in_box(hb,U,3,.5,N),W=hw(V)));ph=hg.random(4)*6.28
        at_=np.array((.035,.185,.345,.51,.68,.87));dt=np.array((.17,.24,.25,.25,.26,.38))
        for i,(q,d) in enumerate(zip(at_,dt)):                                                    # six thick locks a side, from the parting to a flicked, soft end
            H(S_.curl(q,d,0,.965+.035*np.sin(i*2.4+s),.0150,24,9,.006,i+90,deep=.009,root=.72,taper=.76,full=1.3,ridge=.10,point=.03),.24)
        for i in range(m):                                                                        # finer ones combed over them; they run out in the furrows
            q=(i+.5)/m;j_=np.argmin(abs(q-(at_[1:]+at_[:-1])/2));mq=(at_[j_]+at_[j_+1])/2;S0=q+(mq-q)*.35;H(S_.lock(S0,1.15/m,0,.50+.20*hg.random()+.08*(abs(q-mq)<.05),.0062+.002*hg.random(),14,5,.6*(mq-q),i+20*(s>0),.0105+.0016*(i%2),fly=-.012,point=.12),.12)
    # the fringe: from the parting across the forehead, over the outer end of one brow, into the hair at the side
    fo=lambda pts,o:[onskin(x,y,o_) for (x,y),o_ in zip(pts,o)]
    F1=fo([(-.034,1.590),(-.004,1.589),(.030,1.572),(.060,1.543),(.083,1.507),(.101,1.468),(.112,1.436)],[.004,.013,.017,.017,.015,.014,.018]);F2=[K(-.034,1.640,.100),K(.0,1.655,.140),K(.052,1.640,.147),K(.096,1.592,.134),K(.128,1.535,.116),K(.146,1.475,.100),K(.158,1.420,.092)];FR=Sheet([F1,[(np.array(p)+np.array(q))/2+[0,.004,.006] for p,q in zip(F1,F2)],F2],[0,.5,1],flip=-1);print('fringe',np.round(FR.N[36,20],2))
    for i,(q,d_) in enumerate(((.10,.30),(.34,.34),(.58,.34),(.84,.34))):H(FR.curl(q,d_,0,1.0-.03*(i%2)+.02*(i==0),.0085,15,9,.02,i+140,deep=.002,root=.55,low=.5),.2)
else:
    # a big round head of curls; small ones lie on the skin along the hairline
    cu=Curls([0,1.595,-.018],[.172,.158,.155],lambda z:np.interp(z,[-.12,-.06,-.025,.015,.040,.070,.100,.135],[1.430,1.436,1.478,1.500,1.510,1.548,1.570,1.580]),(hv,D['head_tri']),np.random.default_rng(9))
    cu.paint(A,R,hb,((.013,.009,.008),(.070,.046,.037),(.34,.245,.195)),rng,lambda d:.55*sm(.50,.80,abs(d[:,0]))*sm(.0,.35,d[:,2])*sm(.45,.05,d[:,1]))
    V,T,Nn=cu.mesh(.40);V,T,U,Nn=cu.uv(V,T,Nn,hb,N);b.parts.append(Part('curl',V,T,U,W=hw(V),N=Nn));print('curls',len(cu.P))
    # glasses
    fz=lambda x:.1625-2.3*x*x
    for s in(1,-1):
        th=np.linspace(0,2*np.pi,25);x=.0480+.0375*np.sign(np.cos(th))*abs(np.cos(th))**.86;y=1.4700+.0275*np.sign(np.sin(th))*abs(np.sin(th))**.86+.0060*np.clip((x-.040)/.04,0,1)**2*(np.sin(th)>-.3);b.add('frame',tube(np.stack([s*x,y,fz(x)],1),np.full(25,.0036),7,up=(0,0,1)),cc('frame'),hw)
        b.add('frame',tube([[s*.088,1.484,fz(.088)],[s*.099,1.4845,.128],[s*.119,1.482,.075],[s*.131,1.480,.030],[s*.134,1.468,.004]],[(.0045,.006),(.004,.0065),(.0035,.0055),(.003,.005),(.003,.004)],7,(True,True),up=(1,0,0)),cc('frame'),hw)
    b.add('frame',tube([[-.012,1.478,fz(.012)],[-.006,1.482,.1645],[.006,1.482,.1645],[.012,1.478,fz(.012)]],np.full(4,.0042),7),cc('frame'),hw)
hs_=.955 if YE else .90;p0=b.P['head'].copy()
for q in b.parts:
    k=q.W[:,[IX['head'],IX['eyeL'],IX['eyeR']]].sum(1)[:,None];q.V=q.V+(p0-q.V)*(1-hs_)*k
    if q.D:q.D={m:d*hs_ for m,d in q.D.items()}
for e_ in 'LR':b.P['eye'+e_]=p0+(b.P['eye'+e_]-p0)*hs_
for q in b.parts:
    if not all(np.isfinite(x).all() for x in (q.V,q.N,q.W)):print('NAN',q.name)
shoulders(b.parts,b.P,JK,.78,*path_of(b.parts,16),b.wtorso,b.warm,cols=37,top=.031,neck=(.066,1.300),whole=TL);fb_=(1575,1492,464,548);weave(A,R,fb_,SW['cloth'][0],rng);cloth(b.parts,b.P,37,.775,1.302);fabric(b.parts,b.P,fb_,N,cc('cloth'),('jacket','sleeve','trousers','gusset'))
thin(b.parts,button=.5,trousers=.6,shoe=.55,lining=.7);light(b.parts);ease(b.parts)
if YE:                                                                                       # the inside of the hair lies in its own shadow; one light along the seam of the neck
    for q in b.parts:
        if q.name in('strand','under'):n_=normals(q.V,q.T);d_=q.V-[0,0,.0];d_=np.stack([d_[:,0],0*d_[:,0],d_[:,2]],1);d_/=np.linalg.norm(d_,axis=1,keepdims=True)+1e-9;k_=sm(.10,-.45,(n_*d_).sum(1)+.25*n_[:,1])*sm(1.60,1.50,q.V[:,1]);q.ao=q.ao*(1-.72*k_)*(1-(.45*sm(1.54,1.44,q.V[:,1]) if q.name=='under' else 0))
    two=[q for q in b.parts if q.name in('head','chest')];o_=[q.ao[cKDTree(q.V).query(NECK)[1]] for q in two];m_=sum(o_)/2
    for q,a_ in zip(two,o_):d_,i_=cKDTree(NECK).query(q.V);q.ao=q.ao+(m_-a_)[i_]*(1-sm(.0,.03,d_))
for q in b.parts:
    if YE and q.name=='chest':q.ao=np.clip(.45+.60*q.ao,0,1)
    if q.name=='head':q.ao=np.clip(.45+.60*q.ao,0,1) if YE else np.clip(.25+.78*q.ao,0,1);q.ao=np.maximum(q.ao,.86*sm(.003,.008,abs(q.D['blink'][:,1])))      # lids are folded away at rest, but seen in the light when they close
for q in b.parts:
    if q.name.startswith('eye') and len(q.name)==4:q.ao=np.clip(.72+.3*q.ao,0,1)
cnt={}
for q in b.parts:cnt[q.name]=cnt.get(q.name,0)+len(q.T)
print(cnt);lo=min(q.V[:,1].min() for q in b.parts)
for q in b.parts:q.V=q.V-[0,lo,0]
for k in b.P:b.P[k]=b.P[k]-[0,lo,0]
COL=Image.fromarray((np.clip(A,0,1)*255).astype('u1'));ORM=Image.fromarray((np.clip(R,0,1)*255).astype('u1'));write(OUT,b.parts,b.P,b.F,S,COL,ORM,b.palm,b.extra);COL.resize((900,900)).save(OUT+'.jpg')
