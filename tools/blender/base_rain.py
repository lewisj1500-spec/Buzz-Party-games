# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_rain.py pydir snapshot.npz who out.glb : contestants made on the "Rain" film rig (Blender Studio, CC-BY): yellow, green
import sys;sys.path.insert(0,sys.argv[-4]);from base_tailor import *;from base_paint import *
from PIL import Image;NZ=sys.argv[-3];WHO=sys.argv[-2];OUT=sys.argv[-1];D=np.load(NZ);TX=NZ.replace('.npz','_TEX_');YE=WHO=='yellow';rng=np.random.default_rng(4)
j=lambda n,e=0:G(D['j_'+n][e][None])[0];bodyV=G(D['body_v'])
mid=lambda n,e=0:np.mean([j('FK-%s%d.L'%(f,n),e) for f in('Index','Middle','Ring','Pinky')],0)
P=dict(hips=[0,.84,.0],spine=[0,.95,.02],chest=[0,1.085,.020],neck=[0,1.291,.010],head=[0,1.375,.020],clavL=[.023,1.252,.008],armL=j('FK-Upperarm.L'),foreL=j('FK-Forearm.L'),handL=j('FK-Hand.L'),fingAL=mid(1),fingBL=mid(2),thumbL=j('FK-Thumb2.L'),legL=j('FK-Thigh.L'),shinL=j('FK-Shin.L'),footL=j('FK-Foot.L'))
P['deltL']=P['armL'].copy();P['twistL']=.45*P['foreL']+.55*P['handL']
E=G(D['eyes_v']);E=E[E[:,0]>0];q=np.linalg.lstsq(np.c_[2*E,np.ones(len(E))],(E**2).sum(1),rcond=None)[0];P['eyeL']=q[:3];er=float(np.sqrt(q[3]+(q[:3]**2).sum()))
hd=P['fingAL']-P['handL'];ac=j('FK-Pinky1.L')-j('FK-Index1.L');pn=np.cross(hd,ac);pn*=np.sign(-pn[0]);P['palm']=pn/np.linalg.norm(pn);eye0=P['eyeL'].copy();print('eye',eye0,er)
C=dict(yellow=dict(S=1.045,skin=(.90,.64,.49),blush=(.90,.40,.36),lip=(.74,.045,.17),iris=(.20,.52,.42)),green=dict(S=1.10,skin=(.49,.29,.19),blush=(.60,.20,.15),lip=(.52,.035,.10),iris=(.30,.17,.08)))[WHO]
# ---------- the shape of the face: one smooth change for all pieces of the head
def warp(X):
    d=np.zeros_like(X);x,y,z=X.T;sx=np.sign(x);ax=abs(x);g=lambda c,r:np.exp(-(((ax-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2));fr=sm(.02,.09,z)
    low=np.clip(1.462-y,0,.11)*sm(1.295,1.345,y)
    if YE:
        d[:,1]-=low*.17;k=g((.082,1.438,.10),(.030,.022,.05));d[:,0]+=sx*.0075*k;d[:,2]+=.004*k             # longer face, high cheek bones
        k=g((.070,1.375,.09),(.030,.026,.05));d[:,0]+=sx*.0075*k;d[:,1]-=.003*k                                 # a fuller jaw
        k=g((0,1.352,.135),(.030,.022,.04));d[:,2]+=.007*k                                                       # chin
        k=g((0,1.436,.170),(.022,.022,.028));d[:,2]+=.012*k;d[:,1]-=.004*k;d[:,0]-=x*.18*k;k=g((0,1.462,.15),(.013,.018,.02));d[:,2]+=.007*k   # a real nose
        k=g((0,1.391,.158),(.034,.015,.018));d[:,2]+=.0035*k;d[:,0]+=x*.13*k;d[:,1]+=(y-1.390)*.22*k                            # lips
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
    r=dict(smirk=1.05,browl=.45,level=.7,blink=.10,brows=.25) if YE else dict(smirk=.95,browl=.95,level=.5,blink=.22);r=r if k not in('gums_upper','gums_lower','tongue') else {}
    B=sum((HD[k][m]*a for m,a in r.items()),np.zeros_like(n0));BN=sum((HN[k][m]*a for m,a in r.items()),np.zeros_like(n0))
    if r:
        for m in('sad','angry','think','shock','oh','laugh','smile','smug'):HD[k][m]=HD[k][m]-B;HN[k][m]=HN[k][m]-BN
        HD[k]['blink']=HD[k]['blink']*(1-r.get('blink',0))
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
rel=np.clip(im/sk0,.0,1.7);f.A=np.array(C['skin'])*(1+(rel-1)*(.55 if YE else .75));t=sm(1.33,1.29,f.y)[...,None];f.A=f.A*(1-t)+np.array(C['skin'])*t
f.mix(f.spot((.070,1.432,.12),(.026,.018,.05)),C['blush'],.42);f.mix(f.spot((0,1.436,.172),(.020,.014,.02)),C['blush'],.22)
if YE:
    f.mix(f.spot((.049,1.500,.130),(.036,.0125,.04)),(.34,.50,.66),.42);f.mix(f.spot((.066,1.492,.125),(.022,.010,.04)),(.28,.20,.40),.40)
    f.line([(.026,1.434),(.035,1.420),(.040,1.408)],.0010,(.92,.84,.83));f.line([(.026,1.449),(.044,1.4415),(.066,1.447)],.0011,(.87,.76,.74))
    for a,b in((.004,.007),(-.001,.0),(-.006,-.006)):f.line([(.092,1.476+a),(.099,1.477+a+b*.6),(.106,1.478+a+b*1.6)],.0010,(.80,.68,.66),0)
    f.line([(.0,1.541),(.03,1.5425),(.058,1.538)],.0012,(.90,.82,.80));pass
    for y_ in(1.325,1.308):f.line([(.0,y_-.002),(.025,y_),(.044,y_+.005)],.0011,(.88,.80,.78))
else:
    f.mul(f.spot((.049,1.452,.13),(.030,.008,.04)),(.80,.76,.78));f.line([(.027,1.434),(.036,1.419),(.040,1.404)],.0013,(.80,.72,.70))
    f.line([(.026,1.449),(.044,1.4425),(.064,1.447)],.0010,(.84,.76,.76))
    f.mix(f.spot((.050,1.498,.130),(.034,.0115,.04)),(.62,.38,.12),.50);f.line([(0,1.540),(.03,1.5415),(.056,1.537)],.0011,(.88,.82,.82))
    for a_,b_ in((.003,.004),(-.003,-.004)):f.line([(.093,1.476+a_),(.099,1.477+a_+b_*.6),(.105,1.478+a_+b_*1.4)],.0009,(.84,.76,.74),0)
lk=lipk[...,None]*(.92 if YE else .85);sh=np.clip(im/np.median(im[lipk>.8],0),.5,1.4);f.A=f.A*(1-lk)+np.array(C['lip'])*(.45+.55*sh)*lk
ins&=f.y<1.45;f.A[ins]=(np.array([.15,.018,.022])*np.clip(im/im[int(50*w),int(60*w)],.3,1.5))[ins];A[:HS,:HS]=np.clip(f.A,0,1)
r_=np.full((HS,HS),.50,np.float32);r_=r_*(1-lipk)+(.24 if YE else .40)*lipk;R[:HS,:HS,1]=r_;R[:HS,:HS][ins]=[1,1,1]
hx,hs=HS+8,N-HS-8;im=np.asarray(Image.open(TX+'rain_hands_diffuse_png_0.png').convert('RGB').resize((hs,hs),Image.LANCZOS)).astype(np.float32)/255;b=im[im.sum(2)>.4];hm=np.median(b,0);h=np.array(C['skin'])*(1+(np.clip(im/hm,0,1.7)-1)*.6);h[im.sum(2)<.2]=C['skin']
yy,xx=np.mgrid[0:hs,0:hs]/hs
A[:hs,hx:hx+hs]=np.clip(h,0,1);R[:hs,hx:hx+hs,1]=.5
CELL={}
SW=dict(yellow=dict(cloth=((.96,.66,.03),.62,0),satin=((.98,.70,.12),.52,0),shirt=((.95,.93,.90),.42,0),gold=((.95,.66,.20),.24,.8),shoe=((.93,.60,.05),.22,0),dark=((.10,.05,.05),.5,0),brow=((.30,.17,.08),.7,0),lash=((.02,.015,.02),.5,0),lining=((.62,.10,.30),.45,0),skin=(C['skin'],.5,0),teeth=((.96,.94,.90),.2,0),gum=((.40,.12,.12),.9,.4),tongue=((.40,.085,.085),.85,.5),deep=((.10,.015,.018),1,1),nail=((.74,.045,.17),.2,0),trim=((.95,.60,.035),.62,0)),
 green=dict(cloth=((.02,.42,.17),.60,0),satin=((.015,.30,.12),.50,0),knit=((.92,.86,.72),.85,0),shirt=((.93,.90,.82),.6,0),gold=((.90,.62,.22),.3,.7),shoe=((.02,.30,.12),.22,0),dark=((.10,.10,.12),.6,0),brow=((.045,.03,.025),.7,0),lash=((.02,.015,.02),.5,0),lining=((.1,.2,.1),.6,0),skin=(C['skin'],.5,0),teeth=((.96,.94,.90),.2,0),gum=((.32,.10,.10),.9,.4),tongue=((.40,.085,.085),.85,.5),deep=((.10,.015,.018),1,1),nail=((.8,.6,.2),.3,0),trim=((.95,.72,.15),.6,0),frame=((.05,.03,.03),.14,0),denim=((.07,.08,.12),.7,0)))[WHO]
for i,(n,(c,r,m)) in enumerate(SW.items()):x,y=1384+(i%10)*66,1360-4+(i//10)*66;A[y:y+62,x:x+62]=c;R[y:y+62,x:x+62]=[1,r,m];CELL[n]=((x+31)/N,(y+31)/N)
eR=84;ex,ey=1384+90,1500+90;A[ey-eR:ey+eR,ex-eR:ex+eR]=eye(eR,C['iris'],.42,.175);R[ey-eR:ey+eR,ex-eR:ex+eR]=[1,.10,0]
hb=(8,1376,900,664);x,y,w_,h_=hb;A[y:y+h_,x:x+w_]=strands(h_,w_,((.74,.46,.15),(.92,.68,.30),(1.,.84,.48)) if YE else ((.018,.012,.010),(.050,.032,.026),(.13,.085,.06)),2,.8,.62);R[y:y+h_,x:x+w_]=[1,.40 if YE else .5,0]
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
    p=Part(k,Y[v],t,uv(u) if callable(uv) else np.repeat([uv],len(v),0),W=(W or whead)(X0[k][v]),D={m:HD[k][m][v] for m in MOODS},head=True,N=n[v]);p.DN={m:HN[k][m][v] for m in MOODS};b.parts.append(simplify(p,ratio));return p
hw=lambda V:weights(len(V),head=1.)
hpart('head',.36,lambda u:np.stack([(u[:,0]-2)*HS/N,(1-u[:,1])*HS/N],1))
for k in('gums_upper','gums_lower'):
    dy=-.0016 if k=='gums_upper' else 0
    for m,a in(('laugh',.0045),('smile',.003),('talk',.003)):HD[k][m]=HD[k][m]+([0,-a,.0] if k=='gums_upper' else 0)
    hpart(k,.10,cc('gum' if k=='gums_upper' else 'deep'),D[k+'_mat']==0,hw);hpart(k,.13,cc('teeth'),(D[k+'_mat']==1)&((X0[k][D[k+'_tri']].mean(1)[:,2]>.118)|(k=='gums_upper')),hw)
hpart('tongue',.5,cc('tongue'),None,hw)
def brow(V):
    q=V.copy();ax=abs(q[:,0]);mid_=np.interp(ax,np.linspace(.01,.10,10),[np.mean(V[(abs(ax-c)<.012),1]) if (abs(ax-c)<.012).any() else np.nan for c in np.linspace(.01,.10,10)]);mid_=np.where(np.isnan(mid_),V[:,1],mid_)
    if YE:q[:,1]=mid_+(V[:,1]-mid_)*.42+.004*np.exp(-((ax-.062)/.020)**2)+.0065*np.exp(-((ax-.012)/.022)**2)+.003
    else:q[:,1]=mid_+(V[:,1]-mid_)*.80
    return q
hpart('eyebrows',.5,cc('brow'),None,hw,brow);hpart('eyelashes',1,cc('lash'),None,hw,(lambda V:V+np.where(V[:,1:2]>1.478,1,0)*np.stack([np.sign(V[:,0])*.0030*sm(.05,.09,abs(V[:,0])),.0035*sm(.03,.08,abs(V[:,0])),0*V[:,0]],1)) if YE else None)
for S_ in 'LR':V,T,U,n=eyeball(b.P['eye'+S_],er*(1 if YE else .865),ex,ey,eR);b.parts.append(Part('eye'+S_,V,T,U,W=weights(len(V),**{'eye'+S_:1.}),N=n))
# ---------- hands
T=D['body_tri'];LP=D['body_loop'];uv=D['body_uv0'];c=bodyV[T].mean(1);k=uv[LP][:,:,0].min(1)>=1;v,t,u=cut(T,LP,uv,k);V=bodyV[v];ww=D['body_w'];gw=list(D['body_groups']);W=weights(len(v))
for S_ in 'LR':
    g=lambda f:sum(ww[v][:,i] for i,n in enumerate(gw) if n.startswith('DEF') and n.endswith('.'+S_) and f(n));fn=('Index','Middle','Ring','Pinky');fa=g(lambda n:any(x+'1' in n or x+'2' in n for x in fn));fb=g(lambda n:any(x+'3' in n or x+'4' in n for x in fn))
    fa=g(lambda n:any(x+'1' in n for x in fn))*.8+g(lambda n:any(x+'2' in n for x in fn))*.5;fb=fb+g(lambda n:any(x+'2' in n for x in fn))*.5;tt=g(lambda n:'Thumb2' in n or 'Thumb3' in n or 'Thumb_2' in n or 'Thumb_3' in n);s=fa+fb+tt;q=np.maximum(s,1);fa,fb,tt=fa/q,fb/q,tt/q
    X=b.warm(V,S_)*(1-np.clip(s,0,1))[:,None];fingers(X,S_,fa,fb,g(lambda n:'Index' in n)/q);X[:,IX['thumb'+S_]]+=tt;m=(V[:,0]>0)==(S_=='L');W[m]=X[m]
b.parts.append(simplify(Part('hands',V,t,np.stack([(hx+(u[:,0]-1)*hs)/N,(1-u[:,1])*hs/N],1),W=W,N=G(D['body_n'])[v]),.30))
def region(src,keep,uvc,Wf,ratio,mod=None,name=None):
    T=D[src+'_tri'][keep];q,i=np.unique(T,return_inverse=True);V=G(D[src+'_v'])[q];V=mod(V) if mod else V;p=Part(name or src,V,i.reshape(-1,3),np.repeat([cc(uvc)],len(q),0),W=Wf(V));b.parts.append(simplify(p,ratio));return p
if YE:region('body',(uv[LP][:,:,0].max(1)<1)&(c[:,1]>1.09)&(abs(c[:,0])<.125)&(c[:,2]>-.03),'skin',b.wtorso,.5,name='chest')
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
t=Tailor(b,JK,GAP);t.torso(cc('cloth'),cc('lining'),rows=20,cols=33);t.lapels(cc('satin'),[[1.01,.010],[1.05,.036],[1.12,.054],[1.18,.066],[1.235,.050],[1.292,.040]],16);t.collar(cc('satin'));t.sleeves(cc('cloth'),(.056,.049,.043,.041),pad=-.002,drop=.012,cuff=cc('satin'),flare=.004,n=16)
if YE:
    ys=np.linspace(.80,1.165,12);V,T=grid(np.array([t.ring(y_,np.linspace(-.95,.95,17),-.012+.004*np.sin(y_*60)*0)-[0,.022*0,0]-np.stack([0*np.linspace(-1,1,17),(.030*np.exp(-(np.linspace(-1,1,17)/.35)**2))*(y_>1.15),0*np.linspace(-1,1,17)],1) for y_ in ys]));T=T if normals(V,T)[:,2].mean()>0 else T[:,::-1];b.add('blouse',(V,T),cc('shirt'),b.wtorso)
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
    # hair: one big golden blow-dry, in thick locks around a solid core
    V,T=ball([0,1.565,-.018],[.135,.118,.128],20);k=sm(1.50,1.585,V[:,1]);V[:,2]=np.where(V[:,2]>.03,.03+(V[:,2]-.03)*(.15+.85*k),V[:,2]);b.add('core',(V,T),hair(np.c_[V[:,0]*3+.5,np.clip((1.68-V[:,1])*2,0,1)],1),hw)
    V,T=ball([0,1.43,-.055],[.145,.140,.085],14);b.add('core2',(V,T),hair(np.c_[V[:,0]*3+.5,np.clip((1.60-V[:,1])*2.5,0,1)],1),hw)
    n=0
    def L(p,w,th,rows=22,m=14,g=.07,k=.31):
        global n;V,T,U=lock(p,w,th,m,rows,3,g,n*1.7,out=(0,1.50,.0));b.parts.append(simplify(Part('lock',V,T,hair(U,n),W=hw(V)),k));n+=1
    for s in(1,-1):
        for i,ph in enumerate(np.radians([74,102,130,160])):                                    # long outer locks, turned out at the shoulder
            j_=.014*(i%2);q=lambda r,y,dp=0:[r*np.sin(ph+dp)*s,y,r*np.cos(ph+dp)*.90-.010]
            L([q(.030,1.672),q(.095,1.706+j_,-.06),q(.160,1.672+j_,-.02),q(.190,1.590,.04),q(.194,1.500,.05),q(.180,1.430,.02),q(.176,1.375-j_,-.02),q(.190,1.330-j_,-.03),q(.216,1.316-j_,-.02),q(.238,1.336-j_,.0)],.064,.036)
        for i,ph in enumerate(np.radians([88,116,146,174])):                                      # the layer below
            q=lambda r,y,dp=0:[r*np.sin(ph+dp)*s,y,r*np.cos(ph+dp)*.92-.014];L([q(.13,1.52),q(.160,1.42),q(.150,1.35),q(.156,1.295),q(.180,1.268),q(.204,1.280)],.052,.028,14)
    # the front: a high sweep from a side parting, lying on the hairline
    for p,w,th in(([(-.034,1.592,.116),(-.012,1.632,.143),(.034,1.650,.140),(.086,1.622,.122),(.132,1.560,.100),(.158,1.490,.082),(.160,1.425,.078),(.176,1.378,.088),(.200,1.378,.098)],.044,.026),
      ([(-.036,1.610,.106),(-.012,1.676,.124),(.050,1.702,.108),(.112,1.672,.078),(.160,1.600,.058),(.182,1.520,.045),(.180,1.440,.050),(.200,1.380,.058)],.052,.032),
      ([(-.030,1.594,.116),(-.056,1.630,.134),(-.094,1.606,.118),(-.128,1.550,.100),(-.154,1.484,.082),(-.158,1.424,.078),(-.174,1.376,.088),(-.198,1.376,.098)],.040,.025),
      ([(-.032,1.610,.106),(-.062,1.674,.110),(-.114,1.664,.082),(-.160,1.596,.058),(-.182,1.516,.045),(-.180,1.436,.050),(-.200,1.378,.058)],.050,.032),
      ([(-.022,1.640,.092),(.0,1.722,.070),(.030,1.738,.0),(.035,1.70,-.080),(.03,1.62,-.13)],.066,.034),([(-.03,1.640,.086),(-.064,1.716,.050),(-.078,1.716,-.02),(-.075,1.67,-.09),(-.06,1.60,-.13)],.060,.034)):L(p,w,th)
else:
    # a big round afro: a soft dark core with springy rings all over it
    c0=np.array([0,1.590,-.022]);ra=np.array([.168,.150,.150]);V,T=ball(c0,ra*.90,20);fr=sm(1.60,1.545,V[:,1]);V[:,2]=np.where(V[:,2]>.0,V[:,2]*(1-.75*fr),V[:,2]);b.add('core',(V,T),hair(np.array([[.5,.4]]),1)[0],hw)
    n_=250;i=np.arange(n_)+.5;y_=1-2*i/n_;ph=i*2.39996;rr=np.sqrt(1-y_*y_);U_=np.stack([rr*np.cos(ph),y_,rr*np.sin(ph)],1);H=c0+U_*ra*.92;ok=(H[:,1]>1.468)&~((H[:,2]>.012)&(H[:,1]<1.578));H,U_=H[ok],U_[ok];print('curls',len(H))
    for a,(h0,nr) in enumerate(zip(H,U_)):
        tx=np.cross(nr,[0,1,.2]);tx/=np.linalg.norm(tx);ty=np.cross(nr,tx);big=1.55+.45*rng.random();tt=np.linspace(0,1.3*2*np.pi,13);ph=rng.random()*6.28;sg=1 if rng.random()<.5 else -1;u_=tt/tt[-1]
        ax_=nr*.75+tx*rng.normal(0,.35)+ty*rng.normal(0,.35);ax_/=np.linalg.norm(ax_);e1=np.cross(ax_,tx);e1/=np.linalg.norm(e1);e2=np.cross(ax_,e1);rr=.0125*big*(1-.35*u_)
        pth=h0+nr*.001+ax_*(u_*.013*big)[:,None]+e1*(rr*np.cos(sg*tt+ph))[:,None]+e2*(rr*np.sin(sg*tt+ph))[:,None];V,T=tube(pth,.0080*big*(1-u_**4*.75),6,(True,True),up=tuple(ax_+[.01,.02,.03]));U=np.stack([(np.arange(len(V))%6)/6,np.clip(np.arange(len(V))/len(V),0,1)],1);b.parts.append(simplify(Part('curl',V,T,hair(U,a),W=hw(V)),.24))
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
fb_=(1575,1492,464,548);weave(A,R,fb_,SW['cloth'][0],rng);fabric(b.parts,b.P,fb_,N,cc('cloth'),('jacket','sleeve','trousers','gusset'))
light(b.parts)
for q in b.parts:
    if q.name=='head':q.ao=np.clip(.45+.60*q.ao,0,1) if YE else np.clip(.25+.78*q.ao,0,1)
for q in b.parts:
    if q.name.startswith('eye') and len(q.name)==4:q.ao=np.clip(.72+.3*q.ao,0,1)
cnt={}
for q in b.parts:cnt[q.name]=cnt.get(q.name,0)+len(q.T)
print(cnt);lo=min(q.V[:,1].min() for q in b.parts)
for q in b.parts:q.V=q.V-[0,lo,0]
for k in b.P:b.P[k]=b.P[k]-[0,lo,0]
COL=Image.fromarray((np.clip(A,0,1)*255).astype('u1'));ORM=Image.fromarray((np.clip(R,0,1)*255).astype('u1'));write(OUT,b.parts,b.P,b.F,S,COL,ORM,b.palm,b.extra);COL.resize((900,900)).save(OUT+'.jpg')
