# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_blue.py snapshot.npz skin.png out.glb : the round one in the bowling shirt, tailored on the "Vincent" film rig (Blender Studio, CC-BY)
import sys;sys.path.insert(0,sys.argv[-4]);from base_tailor import *
D=np.load(sys.argv[-3]);SK=Image.open(sys.argv[-2]).convert('RGB');OUT=sys.argv[-1];rng=np.random.default_rng(5)
B=G(D['b_55']);H0=G(D['x_neutral']);jt=lambda n,e=0:G(D['j55_'+n][e][None])[0]
S=1.03
# ---------- joints
P=dict(hips=[0,.757,.0],spine=[0,.90,.018],chest=[0,1.06,.015],neck=[0,1.325,-.004],head=[0,1.425,.012])
P={k:np.array(v,float) for k,v in P.items()};a=.55
P['clavL']=np.array([.022,1.262,0.]);P['armL']=np.array([.112,1.238,-.008]);P['foreL']=jt('forearm_fk_L');P['handL']=jt('hand_fk_L');P['deltL']=P['armL'].copy()
P['twistL']=.45*P['foreL']+.55*P['handL'];kn=np.mean([jt('fing_%s_2_def_L'%f) for f in('ind','mid','lit')],0);k2=np.mean([jt('fing_ind_2_def_L',1),jt('fing_mid_2_def_L',1),jt('fing_lit_2_def_L',1)],0)
P['fingAL']=P['idxAL']=kn;P['fingBL']=P['idxBL']=k2;P['thumbL']=jt('fing_thumb_2_def_L');P['legL']=jt('thigh_fk_L');P['shinL']=jt('shin_fk_L');P['footL']=jt('foot_fk_L')
E=G(D['eyeball_L_v']);A_=np.c_[2*E,np.ones(len(E))];s_=np.linalg.lstsq(A_,(E**2).sum(1),rcond=None)[0];P['eyeL']=s_[:3];er=float(np.sqrt(s_[3]+(s_[:3]**2).sum()))
for k in[k for k in P if k.endswith('L')]:P[k[:-1]+'R']=P[k]*[-1,1,1]
I=np.eye(3);F={n:I for n in NAMES};F['clavL']=F['deltL']=rz(-.26);F['armL']=rotTo(P['foreL']-P['armL']);F['foreL']=F['twistL']=rotTo(P['handL']-P['foreL']);hd=kn-P['handL'];F['handL']=F['idxAL']=F['idxBL']=F['fingAL']=F['fingBL']=F['thumbL']=rotTo(hd)
F['legL']=rotTo(P['shinL']-P['legL']);F['shinL']=rotTo(P['footL']-P['shinL']);M=np.diag([-1.,1,1])
for k in[k for k in F if k.endswith('L')]:F[k[:-1]+'R']=M@F[k]@M
ac=jt('fing_lit_2_def_L')-jt('fing_ind_2_def_L');pn=np.cross(hd,ac);pn/=np.linalg.norm(pn);pn*=np.sign(-pn[1]);palm=F['handL'].T@pn;print('palm',palm,'eye',P['eyeL'],er)
db=F['armL'].T@F['clavL'];extra={'deltL':quat(db).tolist(),'deltR':quat(M@db@M).tolist()}
# ---------- weights by place
def wtorso(V):
    y=V[:,1];h=1-sm(.82,.94,y);c=sm(.97,1.12,y);n=sm(1.30,1.37,y);W=weights(len(V));W[:,IX['hips']]=h;W[:,IX['chest']]=c*(1-n);W[:,IX['neck']]=n;W[:,IX['spine']]=1-h-c
    for S_,d in(('L',1),('R',-1)):
        k=sm(.07,.17,V[:,0]*d)*sm(1.12,1.20,y)*.75;W*=(1-k)[:,None];W[:,IX['delt'+S_]]+=k
        k=sm(.80,.68,y)*sm(-.02,.10,V[:,0]*d)*.35;W[:,IX['leg'+S_]]+=k;W[:,IX['hips']]-=k
    return np.clip(W,0,1)
def warm(V,S_):
    m=V*[1 if S_=='L' else -1,1,1];A,E_,H_=P['armL'],P['foreL'],P['handL'];u=(E_-A)/np.linalg.norm(E_-A);v=(H_-E_)/np.linalg.norm(H_-E_);t=(m-A)@u;l=np.linalg.norm(E_-A);k=(m-E_)@(u+v)/np.linalg.norm(u+v);e=sm(-.045,.045,k);r=sm(-.01,.075,t);q=(m-E_)@v;L=np.linalg.norm(H_-E_);h=sm(L-.014,L+.018,q)*(e>.99);tw=sm(L*.3,L*.8,q)*e
    W=weights(len(V));W[:,IX['delt'+S_]]=(1-r);W[:,IX['arm'+S_]]=r*(1-e);W[:,IX['fore'+S_]]=e*(1-tw)*(1-h);W[:,IX['twist'+S_]]=e*tw*(1-h);W[:,IX['hand'+S_]]=e*h;return W
def wleg(V):
    y=V[:,1];W=weights(len(V));up=sm(.66,.80,y);sh=sm(.485,.365,y);ft=sm(.105,.06,y);s=sm(-.03,.03,V[:,0])
    W[:,IX['hips']]=up
    for S_,k in(('L',s),('R',1-s)):W[:,IX['leg'+S_]]=(1-up)*(1-sh)*k;W[:,IX['shin'+S_]]=(1-up)*sh*(1-ft)*k;W[:,IX['foot'+S_]]=(1-up)*sh*ft*k
    return W
# ---------- picture: skin of the film figure, older and sun-tanned; plain cloth colours in the unused corner
A=np.asarray(SK).astype(np.float32)/255;R_=np.full((2048,2048,3),[1,.52,0],np.float32)
def blur(x,r):return np.asarray(Image.fromarray((np.clip(x,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
im=Image.fromarray((A*255).astype('u1'));clean=np.asarray(im.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.MinFilter(17)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32)/255
yy,xx=np.mgrid[0:2048,0:2048].astype(np.float32);bl=lambda x,y,rx,ry:np.exp(-(((xx-x)/rx)**2+((yy-y)/ry)**2))
frk=np.clip(bl(698,650,170,75)+bl(1000,650,170,75)+bl(845,590,260,50),0,1)*(1-np.clip(bl(805,665,30,26)*2+bl(880,665,30,26)*2,0,1));frk=np.clip(frk*1.8,0,1)[...,None];A=A*(1-frk)+clean*frk
wet=((A[...,0]<.56)&(A[...,1]<.17)&(A[...,0]>2.4*A[...,1]))[...,None];wet=blur(wet[...,0].astype(np.float32),1.5)[...,None];A=A*(1-.62*wet)
hands=(yy>960)&(xx<1800);hh=np.zeros((2048,2048),np.float32);hh[hands]=1;hh=blur(hh,3)[...,None]*.8;A=A*(1-hh)+clean*hh
isskin=((A[...,0]>A[...,2]*1.12)&(A[...,0]>.55)).astype(np.float32)[...,None];tan=A*np.array([1.00,.84,.76]);tan=tan*1.03;A=A*(1-isskin)+tan*isskin
ln=Image.new('L',(2048,2048),0);dr=ImageDraw.Draw(ln)
def stroke(p,w):
    t=np.linspace(0,1,60);n=len(p)-1;from math import comb
    q=sum(comb(n,i)*(1-t)[:,None]**(n-i)*t[:,None]**i*np.array(p[i],float) for i in range(n+1))
    for i,(x,y) in enumerate(q):r=w*np.sin(np.pi*(i+.7)/60.4)**.6;dr.ellipse((x-r,y-r,x+r,y+r),fill=255)
for k,yv in enumerate((262,300,336)):stroke([(690-10*k,yv+14),(845,yv-26+8*k),(1000+10*k,yv+14)],3.4)
for sx in(1,-1):
    X=lambda x:845+sx*x
    stroke([(X(90),585),(X(150),618),(X(232),578)],3.6)                      # bags under the eyes
    stroke([(X(110),610),(X(160),642),(X(225),610)],2.4)
    for dy in(-14,6,26):stroke([(X(258),510+dy),(X(300),506+dy*1.8)],2.6)       # crow's feet
    stroke([(X(95),668),(X(135),715),(X(118),790)],4.2)                       # from nose to mouth
    stroke([(X(12),392),(X(22),420),(X(14),452)],3)                              # between the brows
L0=np.asarray(ln.filter(ImageFilter.GaussianBlur(4))).astype(np.float32)[...,None]/255;L1=np.asarray(ln.filter(ImageFilter.GaussianBlur(13))).astype(np.float32)[...,None]/255
A=A*(1-.17*L0*[.8,1,1.05])*(1-.24*np.clip(L1*1.5,0,1)*[.6,1,1.1])
bag=np.clip(bl(690,592,66,30)+bl(1000,592,66,30),0,1)[...,None];A*=1-bag*[.10,.20,.14]
nose=(bl(845,625,75,50))[...,None];A*=1-nose*[.0,.09,.08]
st=(np.clip(bl(845,860,330,120)+bl(845,735,150,38)+bl(520,800,110,140)+bl(1170,800,110,140),0,1)*sm(640,790,yy))[...,None]*isskin;st*=.75+.5*rng.random((2048,2048,1))*.6;A=A*(1-st*[.17,.13,.07])
lum=np.asarray(SK.convert('L')).astype(np.float32)/255
chk=np.clip(bl(640,650,110,75)+bl(1050,650,110,75),0,1)[...,None]*isskin;A=A*(1-.38*chk)+np.array([.88,.40,.34])*.38*chk
br=(yy<140)&(yy>70)&(xx>715)&(xx<980);k=np.clip((lum-.25)/.3,0,1)[...,None];A=np.where(br[...,None],np.array([.50,.48,.46])*(1-k)+np.array([.82,.80,.77])*k,A)
tee=(yy<76)&(yy>8)&(xx>676)&(xx<1012);A[tee]=[.93,.91,.85];R_[tee]=[1,.22,0]
R_[isskin[...,0]>.5]=[1,.50,0]
# plain colours
SW={'cloth':((.03,.16,.62),.62,0),'cream':((.95,.90,.78),.6,0),'shirt':((.95,.94,.92),.65,0),'gold':((.93,.62,.16),.30,.65),'black':((.05,.035,.03),.3,0),'sole':((.93,.90,.84),.6,0),'trouser':((.30,.27,.25),.75,0),'cap':((.025,.12,.46),.8,0),'mouth':((.36,.05,.06),.35,0),'hair':((.80,.78,.75),.6,0),'strap':((.10,.055,.03),.4,0),'shoe':((.03,.14,.52),.4,0)};CELL={}
A[1660:2048,0:560]=.1
for i,(n,(c,r,m)) in enumerate(SW.items()):
    x,y=20+(i%5)*66,1680+(i//5)*66;A[y:y+60,x:x+60]=c;R_[y:y+60,x:x+60]=[1,r,m];CELL[n]=((x+30)/2048,(y+30)/2048)
# eye: 170 px disc, direction from the axis = distance from the middle
ex,ey,eR=450,1770,84;yy2,xx2=np.mgrid[-eR:eR,-eR:eR]+.5;r=np.hypot(xx2,yy2)/eR;th=np.arctan2(yy2,xx2);e=np.ones((2*eR,2*eR,3))*[.955,.945,.93];e*=1-.10*np.clip(r-.55,0,1)[...,None]*[.3,1,1]
ir=.36;q=np.clip(r/ir,0,1);iris=np.array([.25,.42,.58])*(.62+.75*(1-abs(q-.62)))[...,None]*(1+.10*np.sin(th*23)[...,None]*(q>.45)[...,None]);k=(1-sm(ir-.02,ir+.012,r))[...,None];e=e*(1-k)+iris*k;k=np.exp(-((r-ir+.012)/.022)**2)[...,None]*.75;e=e*(1-k)+np.array([.05,.09,.13])*k;k=(1-sm(.150,.172,r))[...,None];e=e*(1-k)+np.array([.012,.012,.02])*k
A[ey-eR:ey+eR,ex-eR:ex+eR]=np.clip(e,0,1);R_[ey-eR:ey+eR,ex-eR:ex+eR]=[1,.10,0]
weave(A,R_,(8,1886,340,156),SW['cloth'][0],rng);R_=R_*(1-(wet>.35))+np.array([1,1,1],np.float32)*(wet>.35);COL=Image.fromarray((np.clip(A,0,1)*255).astype('u1'));ORM=Image.fromarray((np.clip(R_,0,1)*255).astype('u1'))
def plain(n,name):return np.repeat(np.array([CELL[name]]),n,0)
parts=[]
def add(name,VT,c,W,**k):V,T=VT;p=Part(name,V,T,plain(len(V),c),W=W(V) if callable(W) else W,**k);parts.append(p);return p
# ---------- body pieces kept from the film figure
def cut(V,T,loop,uv,keep,N=None):
    """triangles -> own points per (vertex,uv)"""
    T=T[keep];l=loop[keep];key=np.stack([T.ravel(),np.round(uv[l.ravel(),0]*8192),np.round(uv[l.ravel(),1]*8192)],1).astype(np.int64);u,i,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);v=T.ravel()[i];return v,inv.reshape(-1,3),uv[l.ravel()[i]]*[1,-1]+[0,1]
T=D['body_tri'];m=D['body_mat'];LP=D['body_loop'];uv=D['body_uv0'];Nb=G(D['bn_55'])
cen=B[T].mean(1);Lh=np.linalg.norm(P['handL']-P['foreL']);vv=(P['handL']-P['foreL'])/Lh;along=((cen*np.stack([np.sign(cen[:,0]),np.ones(len(cen)),np.ones(len(cen))],1)-P['foreL'])@vv)
gw={n:i for i,n in enumerate(D['body_groups'])};ww=np.zeros((D['body_nv'],len(gw)),'f4');w_=D['body_w'];ww[w_[:,0].astype(int),w_[:,1].astype(int)]=w_[:,2]
v,t,u=cut(B,T,LP,uv,(m==2)&(cen[:,1]>.5)&(abs(cen[:,0])>.12))
W=weights(len(v))
for S_ in 'LR':
    sd=(B[v][:,0]>0)==(S_=='L');base=warm(B[v],S_);g=lambda pat:sum(ww[v][:,i] for n,i in gw.items() if n.endswith('_'+S_) and pat(n))
    fa=g(lambda n:'fing_' in n and 'thumb' not in n and '_2_def' in n);fb=g(lambda n:'fing_' in n and 'thumb' not in n and('_3_def' in n or '_4_def' in n));tt=g(lambda n:'thumb_2_def' in n or 'thumb_3_def' in n);tot=np.clip(fa+fb+tt,0,1);X=base*(1-tot)[:,None];fingers(X,S_,fa,fb,g(lambda n:'fing_ind' in n and 'fix' not in n and '_1_' not in n));X[:,IX['thumb'+S_]]+=tt;W[sd]=X[sd]
parts.append(Part('hands',B[v],t,u,W=W,N=Nb[v]))
Bp=B.copy();y=Bp[:,1];up=sm(.45,.78,y);s_=np.sign(Bp[:,0])*sm(0,.02,abs(Bp[:,0]));Bp[:,0]=s_*.064+(Bp[:,0]-s_*.064)*(1.34+.02*up)+s_*.016;Bp[:,2]=Bp[:,2]*(1.28+.22*up)+.012*up;hem=sm(.30,.12,y);Bp[:,1]=y-.055*hem
def piece(name,mats,c,Wf,V=Bp,cond=None):
    k=np.isin(m,mats)
    if cond is not None:k&=cond
    q,i=np.unique(T[k],return_inverse=True);add(name,(V[q],i.reshape(-1,3)),c,Wf)
piece('trousers',[1],'trouser',wleg);piece('shoes',[6],'shoe',wleg,B*[1.12,1,1.06]);piece('soles',[7],'sole',wleg,B*[1.12,1,1.06])

bd=Body({k:v for k,v in P.items() if not k.endswith('R')});cc=lambda n:CELL[n];n0=len(parts);bd.parts=parts
JK=[[.770,.176,.168,-.120],[.84,.198,.212,-.132],[.91,.206,.234,-.128],[.98,.201,.226,-.116],[1.05,.188,.194,-.106],[1.12,.172,.156,-.106],[1.18,.168,.132,-.108],[1.225,.156,.110,-.104],[1.255,.128,.092,-.096],[1.282,.092,.076,-.086],[1.302,.074,.066,-.078]];GAP=[[.770,.006],[.86,-.003],[1.14,-.004],[1.20,.016],[1.26,.030],[1.302,.034]]
t=Tailor(bd,JK,GAP,.86);t.torso(cc('cloth'),cc('cloth'),rows=22,cols=37,hang=.006);t.lapels(cc('cream'),[[1.165,.006],[1.185,.034],[1.215,.062],[1.245,.058],[1.292,.030]],10,.007);t.collar(cc('cream'),.020,.014)
xs=np.linspace(-.9,.9,13);V_,T_=grid(np.array([t.ring(y_,xs,-.010)-[0,1,0]*(sm(1.20,1.29,y_)*.022*np.exp(-(xs/.4)**2))[:,None] for y_ in np.linspace(1.10,1.300,9)]));T_=T_ if normals(V_,T_)[:,2].mean()>0 else T_[:,::-1];bd.add('tee',(V_,T_),cc('shirt'),wtorso)
ys=np.linspace(.775,1.215,20);o=[]
for y_ in ys:
    w=float(curve(JK,np.array([y_]))[0][0]);a=[np.arcsin(min(1,q/w)**(1/.86)) for q in np.linspace(.082,.122,5)];g=t.ring(y_,np.array(a),.0032);g=np.concatenate([t.ring(y_,np.array(a[:1])-.004,-.002),g,t.ring(y_,np.array(a[-1:])+.004,-.002)]);o.append(g)
V_,T_=grid(np.array(o));T_=T_ if normals(V_,T_)[:,2].mean()>0 else T_[:,::-1]
for q in((V_,T_),mirror(V_,T_)):bd.add('panel',q,cc('cream'),wtorso)
for y_ in(.84,.92,1.0,1.08,1.15):add('button',ball([.002,y_,t.front(y_)+.003],[.0085,.0085,.005],8),'cream',wtorso)
A0,E0=P['armL'],P['foreL'];u0=(E0-A0)/np.linalg.norm(E0-A0);pt=[A0-u0*.034+[-.030,-.010,0],A0-u0*.024+[-.012,-.008,0],A0-u0*.004+[-.002,-.004,0],A0+u0*.035,A0+u0*.075,A0+u0*.110,A0+u0*.138,A0+u0*.142,A0+u0*.136,A0+u0*.10];rd=[(.030,.040),(.048,.058),(.056,.066),(.060,.068),(.061,.068),(.062,.068),(.063,.069),(.0615,.067),(.058,.063),(.052,.056)];sl=tube(pt,rd,20,(True,False));bn=tube([A0+u0*.120,A0+u0*.121,A0+u0*.1395,A0+u0*.1405],[(.060,.066),(.0645,.0705),(.0650,.0710),(.0610,.0665)],20)
for S_ in 'LR':
    f=(lambda q:q) if S_=='L' else (lambda q:mirror(*q));w=lambda V,S_=S_:warm(V,S_);add('sleeve',f(sl),'cloth',w);add('gusset',f(ball(A0+[-.024,-.050,0],[.038,.048,.056],12)),'cloth',lambda V,S_=S_:weights(len(V),**{'delt'+S_:.5,'chest':.3,'arm'+S_:.2}));add('band',f(bn),'cream',w)
# ---------- the head: heavier, a bigger nose, softer jowls; every expression of the film rig
X=H0.copy();d=np.zeros_like(X);g3=lambda c,r:np.exp(-(((X-np.array(c))/np.array(r))**2).sum(1))
for sx in(1,-1):
    k=g3([.062*sx,1.418,.095],[.038,.040,.05]);d[:,0]+=sx*.0075*k;d[:,1]-=.0045*k                                # jowls
    k=g3([.095*sx,1.505,.0],[.03,.05,.05]);d+=((X-[.075*sx,1.50,0])*.16)*k[:,None]                               # ears
    k=g3([.045*sx,1.505,.132],[.020,.007,.02]);d[:,2]+=.0032*k                                                  # bags
k=g3([0,1.488,.180],[.030,.030,.034]);d+=((X-[0,1.492,.145])*[.30,.20,.20])*k[:,None]
k=g3([0,1.375,.125],[.05,.028,.05]);d+=((X-[0,1.395,.09])*[.14,.12,.10])*k[:,None]
ax=abs(X[:,0]);d[:,0]+=np.sign(X[:,0])*.013*sm(.045,.085,ax)
low=np.clip(1.47-X[:,1],0,.12)*sm(1.29,1.34,X[:,1]);d[:,1]+=low*.16;hi=np.clip(X[:,1]-1.57,0,.2);d[:,1]-=hi*.25
for sx in(1,-1):k=g3([.066*sx,1.455,.105],[.032,.034,.05]);d[:,0]+=sx*.011*k;d[:,2]+=.007*k;k=g3([.052*sx,1.390,.09],[.045,.036,.055]);d[:,0]+=sx*.024*k;d[:,1]-=.004*k
k=g3([0,1.355,.115],[.055,.022,.05]);d[:,2]+=.016*k;d[:,1]-=.006*k;d[:,0]+=X[:,0]*.35*k;k=g3([0,1.492,.185],[.034,.030,.036]);d+=((X-[0,1.492,.150])*[.30,.10,.22])*k[:,None];nk=sm(1.36,1.32,X[:,1]);d[:,0]+=X[:,0]*.62*nk;d[:,2]+=X[:,2]*.22*nk
hm=D['head_mat'];mo=np.unique(D['head_tri'][hm==2]);d[mo]=0
v,t,u=cut(X,D['head_tri'],D['head_loop'],D['head_uv0'],np.ones(len(hm),bool));Nx=G(D['n_neutral']);HD={};HN={}
for n in MOODS+['brows','smirk','browl','level']:HD[n]=G(D['x_'+n])-H0;HN[n]=G(D['n_'+n])-Nx
# teeth: the upper row comes down a little whenever he shows them
hg={n_:i for i,n_ in enumerate(D['head_groups'])};hw=D['head_w'];tu=np.zeros(len(H0));
for n_,i in hg.items():
    if n_.startswith('teeth_up'):q_=hw[hw[:,1]==i];tu[q_[:,0].astype(int)]=np.maximum(tu[q_[:,0].astype(int)],q_[:,2])
tm_=np.zeros(len(H0),bool);tm_[mo]=True;tu=np.where(tm_,tu,0)
for n,k in(('laugh',.0085),('smile',.0045),('talk',.0065),('shock',.004)):HD[n][:,1]-=tu*k;HD[n][:,2]+=tu*k*.25
tl=np.zeros(len(H0))
for n_,i in hg.items():
    if n_.startswith('teeth_low'):q_=hw[hw[:,1]==i];tl[q_[:,0].astype(int)]=np.maximum(tl[q_[:,0].astype(int)],q_[:,2])
tl=np.where(tm_,tl,0);d[:,1]-=.0125*tl;d[:,2]-=.007*tl
for n,k in(('laugh',1),('smile',.55),('talk',.95),('shock',1),('oh',.7)):HD[n]=HD[n]+tl[:,None]*np.array([0,-.0125,-.007])*k
# a face that is glad to see you, even at rest
RS=dict(smirk=1.0,browl=.6,brows=.30,level=.5,blink=.12);BD=sum(HD[m]*k for m,k in RS.items())*(1-tm_)[:,None];BN=sum(HN[m]*k for m,k in RS.items())
for n in('sad','angry','think','shock','oh','laugh','smile','smug'):HD[n]=HD[n]-BD;HN[n]=HN[n]-BN
wh=lambda V:(lambda k:weights(len(V),neck=(1-k),head=k))(sm(1.375,1.445,V[:,1]-(V[:,2]-.02)*.35)) if len(V) else None
def whead(V):
    k=sm(1.375,1.445,V[:,1]+np.clip(V[:,2]-.03,0,.1)*1.0);c_=sm(1.33,1.27,V[:,1]);return weights(len(V),neck=(1-k)*(1-c_),head=k,chest=(1-k)*c_)
d=d+BD;Nx=Nx+BN;Xd=X+d;t=t[~((tl[v][t].min(1)>.3)&(H0[v][t].mean(1)[:,2]<.108))];hp=Part('face',Xd[v],t,u,W=whead(X[v]),D={n:HD[n][v] for n in MOODS},head=True);full=normals(Xd,D['head_tri']);dl=full-normals(X,D['head_tri']);nn=Nx+dl;nn/=np.linalg.norm(nn,axis=1,keepdims=True);hp.N=nn[v];hp.DN={n:HN[n][v] for n in MOODS};parts.append(simplify(hp,.62))
# a flat cap, grey hair showing under it
def hat():
    yb=1.641;th=np.linspace(0,2*np.pi,33)[:-1];o=[];c_,s_=np.cos(th),np.sin(th);z0=.026
    for h,a,f,b_,dz in((-.016,.094,.122,.112,0),(-.004,.103,.131,.120,0),(.010,.110,.140,.126,0),(.026,.125,.162,.140,.0),(.042,.129,.164,.146,-.002),(.060,.121,.146,.142,-.006),(.074,.095,.108,.118,-.010),(.082,.055,.060,.072,-.014),(.0845,.012,.012,.014,-.016),(.0848,.0005,.0005,.0005,-.016)):
        o.append(np.stack([a*s_*(1+.012*np.sin(th*8)*(h>.03)),yb+h-.010*c_*(h<.05)-.012*c_*sm(.02,.08,h)+0*c_,z0+dz+np.where(c_>0,f*c_,b_*c_)],1))
    V,T=grid(np.array(o),True);T=T if ((V-[0,1.62,.02])*normals(V,T)).sum()>0 else T[:,::-1];return V,T
hat_=hat();add('cap',hat_,'cap',lambda V:weights(len(V),head=1.))
q=np.linspace(-1.0,1.0,17);o=[]
for r0,dy in((.0,.004),(.45,.006),(.85,.0),(1.,-.007),(.98,-.012),(.6,-.006),(.0,-.004)):o.append(np.stack([(.100+.012*r0)*np.sin(q*1.0)*1.0,1.6325+dy-.020*r0*np.cos(q)-.010*np.cos(q),.026+.124*np.cos(q*1.0)+.050*r0*np.cos(q*1.35).clip(0)],1))
V_,T_=grid(np.array(o));T_=T_ if normals(V_,T_)[:34,1].mean()>0 else T_[:,::-1];add('peak',(V_,T_),'cap',lambda V:weights(len(V),head=1.));add('knob',ball([0,1.726,.012],[.012,.007,.012],10),'cap',lambda V:weights(len(V),head=1.))
hn=0
for sx in(1,-1):
    for i_,ph in enumerate(np.radians([80,94,108,122,136,150,164,178])):
        qf=lambda r,y_:[sx*r*np.sin(ph),y_,.022+r*1.10*np.cos(ph)];j_=.006*(i_%2);en=1.545 if i_<1 else 1.538 if i_<3 else 1.480+.008*(i_-3)*0;V_,T_,U_=lock([qf(.096,1.647),qf(.108,1.612),qf(.113,(1.605+en)/2-j_),qf(.110,en+.014-j_),qf(.119,en-j_)],.020,.015,10,10,2,.14,hn*1.3,out=(0,1.55,.02));hn+=1;q_=Part('hairs',V_,T_,plain(len(V_),'hair'),W=weights(len(V_),head=1.));parts.append(simplify(q_,.5))
V_,T_=ball([0,1.545,.012],[.098,.085,.104],14);V_[:,2]=np.minimum(V_[:,2],.03);add('back',(V_,T_),'hair',lambda V:weights(len(V),head=1.))
# moustache: rides on the upper lip in every expression
sk=np.unique(D['head_tri'][hm==0]);Q=Xd[sk]
def lip(x,y_):
    q=Q[Q[:,2]>.10];dd=(q[:,0]-x)**2+(q[:,1]-y_)**2;return np.sort(q[np.argsort(dd)[:5],2])[-2:].mean()
def ride(d,V):
    """the moustache moves in one smooth piece"""
    x=abs(V[:,0]);return np.stack([np.polyval(np.polyfit(x,d[:,k],2),x) for k in range(3)],1)
def tash(sx):
    xs=np.linspace(.0005,.056,15);pth=[];ra=[]
    for i,x in enumerate(xs):
        t_=i/14;y_=1.4545-.004*t_-.016*t_**2.0+.016*t_**6;pth.append([sx*x,y_,lip(x,y_)+.0035]);ra.append((.0125*(1-t_**2.4)**.7+.0015,.0110*(1-t_**2.2)**.6+.0015))
    z=np.array([q[2] for q in pth]);f_=np.polyval(np.polyfit(xs,z,2),xs);z=f_+max(0,(z-f_).max())*.7
    for q,a_ in zip(pth,z):q[2]=a_+.0015
    return tube(pth,ra,12,(True,True),up=(0,1,0))
for sx in(1,-1):
    V_,T_=tash(sx);N_=normals(V_,T_);dd=((V_[:,None]-Q[None])**2).sum(-1);i=np.argsort(dd,1)[:,:6];w=1/(np.take_along_axis(dd,i,1)+2e-5);w/=w.sum(1,keepdims=True)
    q=Part('tash',V_,T_,None,W=weights(len(V_),head=1.),D={n:ride((HD[n][sk][i]*w[...,None]).sum(1),V_) for n in MOODS},head=True);q.DN={n:np.zeros_like(V_) for n in MOODS}
    q.D['laugh']=q.D['laugh']+[0,.004,.006];q.D['smile']=q.D['smile']+[0,.002,.004];q.U=plain(len(V_),'hair');parts.append(q)
# eyes
for S_ in 'LR':
    c=P['eye'+S_];n=20;a_=np.concatenate([np.linspace(0,.75,9),np.linspace(.9,2.2,8)]);b_=np.linspace(0,2*np.pi,n,endpoint=False);V_=np.stack([np.outer(np.sin(a_),np.cos(b_)),np.outer(np.sin(a_),np.sin(b_)),np.outer(np.cos(a_),np.ones(n))],-1);uu=np.stack([ex+eR*.97*np.clip(a_[:,None]/1.45,0,1)*np.cos(b_),ey-eR*.97*np.clip(a_[:,None]/1.45,0,1)*np.sin(b_)],-1).reshape(-1,2)/2048
    V_,T_=grid(V_*er*np.array([1,1,.985])+c,True)
    if ((V_-c)*normals(V_,T_)).sum()<0:T_=T_[:,::-1]
    q=Part('eye'+S_,V_,T_,uu,W=weights(len(V_),**{'eye'+S_:1.}),N=(V_-c)/np.linalg.norm(V_-c,axis=1,keepdims=True));parts.append(q)
for q in parts:
    if not all(np.isfinite(x).all() for x in (q.V,q.N,q.W)) or (q.D and not all(np.isfinite(x).all() for x in list(q.D.values())+list(q.DN.values()))):print('NAN',q.name,np.argwhere(~np.isfinite(q.V))[:3])
fb_=(8,1886,340,156)
HD['blink']*=1-RS['blink'];fabric(parts,P,fb_,2048,CELL['cloth'],('jacket','sleeve','trousers','gusset'))
light(parts)
for q in parts:
    if q.name.startswith('eye'):q.ao=np.clip(.72+.3*q.ao,0,1)
print({q.name:len(q.T) for q in parts});HDN=('face','cap','peak','knob','hairs','back','tash','eyeL','eyeR')
for q in parts:
    if q.name in HDN:q.V=q.V-np.outer(.048*sm(1.27,1.37,q.V[:,1]),[0,1,0])
for k in('head','eyeL','eyeR'):P[k]=P[k]-[0,.048,0]
P['neck']=P['neck']-[0,.014,0]
sq=lambda y:np.where(y<.80,y*.88,y-.096)
for q in parts:
    if q.name in('trousers','shoes','soles'):q.V=np.c_[q.V[:,0],sq(q.V[:,1]),q.V[:,2]]
    else:q.V=q.V-[0,.096,0]
for k in P:P[k]=np.array([P[k][0],sq(P[k][1]) if k[:-1] in('leg','shin','foot') else P[k][1]-.096,P[k][2]])
lo=min(q.V[:,1].min() for q in parts)
for q in parts:q.V=q.V-[0,lo,0]
for k in P:P[k]=P[k]-[0,lo,0]
if '--atlas' in sys.argv:COL.save(OUT+'.png')
write(OUT,parts,P,F,S,COL,ORM,palm,extra);COL.resize((900,900)).save(OUT+'.jpg')
