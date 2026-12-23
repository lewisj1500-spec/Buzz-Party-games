# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_host.py snapshot.npz skin.png out.glb : the presenter, tailored on the "Vincent" film rig (Blender Studio, CC-BY)
import sys;sys.path.insert(0,sys.argv[-4]);from base_tailor import *
D=np.load(sys.argv[-3]);SK=Image.open(sys.argv[-2]).convert('RGB');OUT=sys.argv[-1];rng=np.random.default_rng(5)
B=G(D['b_55']);H0=G(D['x_neutral']);jt=lambda n,e=0:G(D['j55_'+n][e][None])[0]
S=1.075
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
isskin=((A[...,0]>A[...,2]*1.12)&(A[...,0]>.55)).astype(np.float32)[...,None];tan=A*np.array([1.00,.83,.70]);tan=tan*1.02;A=A*(1-isskin)+tan*isskin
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
# silver hair, dark at the back of the head, brows still pepper
hr=((A[...,0]>A[...,1]*1.35)&(A[...,0]<.72)&(yy>1330)&(xx>1290));lum=np.asarray(SK.convert('L')).astype(np.float32)/255;k=np.clip((lum-.17)/.20,0,1)[...,None];A=np.where(hr[...,None],(np.array([.27,.27,.31])*(1-k)+np.array([.93,.93,.94])*k),A);R_[hr]=[1,.42,0]
br=(yy<140)&(yy>70)&(xx>715)&(xx<980);k=np.clip((lum-.25)/.3,0,1)[...,None];A=np.where(br[...,None],np.array([.10,.095,.11])*(1-k)+np.array([.36,.35,.38])*k,A)
tee=(yy<76)&(yy>8)&(xx>676)&(xx<1012);A[tee]=[.93,.91,.85];R_[tee]=[1,.22,0]
R_[isskin[...,0]>.5]=[1,.50,0]
# plain colours
SW={'suit':((.235,.075,.40),.60,0),'satin':((.085,.03,.16),.36,0),'shirt':((.93,.92,.90),.62,0),'gold':((.93,.62,.16),.30,.65),'black':((.035,.03,.04),.16,0),'sole':((.10,.06,.05),.6,0),'lining':((.62,.13,.30),.45,0),'plum':((.42,.10,.38),.38,0),'mouth':((.36,.05,.06),.35,0),'white':((.95,.93,.88),.2,0)};CELL={}
A[1660:2048,0:560]=.1
for i,(n,(c,r,m)) in enumerate(SW.items()):
    x,y=20+(i%5)*66,1680+(i//5)*66;A[y:y+60,x:x+60]=c;R_[y:y+60,x:x+60]=[1,r,m];CELL[n]=((x+30)/2048,(y+30)/2048)
# eye: 170 px disc, direction from the axis = distance from the middle
ex,ey,eR=450,1770,84;yy2,xx2=np.mgrid[-eR:eR,-eR:eR]+.5;r=np.hypot(xx2,yy2)/eR;th=np.arctan2(yy2,xx2);e=np.ones((2*eR,2*eR,3))*[.955,.945,.93];e*=1-.10*np.clip(r-.55,0,1)[...,None]*[.3,1,1]
ir=.36;q=np.clip(r/ir,0,1);iris=np.array([.20,.47,.62])*(.62+.75*(1-abs(q-.62)))[...,None]*(1+.10*np.sin(th*23)[...,None]*(q>.45)[...,None]);k=(1-sm(ir-.02,ir+.012,r))[...,None];e=e*(1-k)+iris*k;k=np.exp(-((r-ir+.012)/.022)**2)[...,None]*.75;e=e*(1-k)+np.array([.05,.09,.13])*k;k=(1-sm(.150,.172,r))[...,None];e=e*(1-k)+np.array([.012,.012,.02])*k
A[ey-eR:ey+eR,ex-eR:ex+eR]=np.clip(e,0,1);R_[ey-eR:ey+eR,ex-eR:ex+eR]=[1,.10,0]
weave(A,R_,(8,1886,340,156),SW['suit'][0],rng);R_=R_*(1-(wet>.35))+np.array([1,1,1],np.float32)*(wet>.35);COL=Image.fromarray((np.clip(A,0,1)*255).astype('u1'));ORM=Image.fromarray((np.clip(R_,0,1)*255).astype('u1'))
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
v,t,u=cut(B,T,LP,uv,(m==2)&(cen[:,1]>.5)&(along>Lh-.045))
W=weights(len(v))
for S_ in 'LR':
    sd=(B[v][:,0]>0)==(S_=='L');base=warm(B[v],S_);g=lambda pat:sum(ww[v][:,i] for n,i in gw.items() if n.endswith('_'+S_) and pat(n))
    fa=g(lambda n:'fing_' in n and 'thumb' not in n and '_2_def' in n);fb=g(lambda n:'fing_' in n and 'thumb' not in n and('_3_def' in n or '_4_def' in n));tt=g(lambda n:'thumb_2_def' in n or 'thumb_3_def' in n);tot=np.clip(fa+fb+tt,0,1);X=base*(1-tot)[:,None];fingers(X,S_,fa,fb,g(lambda n:'fing_ind' in n and 'fix' not in n and '_1_' not in n));X[:,IX['thumb'+S_]]+=tt;W[sd]=X[sd]
parts.append(Part('hands',B[v],t,u,W=W,N=Nb[v]))
# trousers: longer, a little wider at the hem
Bp=B.copy();y=Bp[:,1];k=sm(.42,.10,y);cx=np.sign(Bp[:,0])*.064;Bp[:,0]=cx+(Bp[:,0]-cx)*(1+.22*k);Bp[:,2]=Bp[:,2]+(Bp[:,2]+.03)*.22*k;Bp[:,1]=np.where(y<.42,.42-(.42-y)*(1+.17),y)
def piece(name,mats,c,Wf,V=Bp,cond=None):
    k=np.isin(m,mats)
    if cond is not None:k&=cond
    q,i=np.unique(T[k],return_inverse=True);add(name,(V[q],i.reshape(-1,3)),c,Wf)
piece('trousers',[1],'suit',wleg);piece('socks',[5],'gold',wleg,B);piece('shoes',[6],'black',wleg,B);piece('soles',[7],'sole',wleg,B)
sh=B.copy();fr=np.exp(-(sh[:,0]/.07)**2)*(sh[:,2]>.02);piece('shirt',[0],'shirt',wtorso,sh,(abs(cen[:,0])<.105)&(cen[:,1]>.94))
# trouser stripes in satin
def side(y_):
    q=Bp[np.unique(T[m==1])];o=[]
    for yy_ in y_:s=q[(abs(q[:,1]-yy_)<.035)&(q[:,0]>0)];i=np.argsort(-s[:,0])[:3];o.append([s[i,0].max()+.0012,yy_,np.median(s[i,2])])
    return np.array(o)
ys=np.linspace(.70,.075,14);c=side(ys);c[1:-1]=(c[:-2]+2*c[1:-1]+c[2:])/4;gz=np.stack([c+[-.0025,0,.011],c+[.0012,0,.006],c+[.0012,0,-.006],c+[-.0025,0,-.011]],1);V_,T_=grid(gz)
if (normals(V_,T_)[:,0]).mean()<0:T_=T_[:,::-1]
for q in((V_,T_),mirror(V_,T_)):add('stripe',q,'satin',wleg)
# ---------- the dinner jacket, cut on rings: height, half width, front, back
JK=[[.675,.146,.112,-.108],[.76,.142,.120,-.104],[.85,.128,.122,-.090],[.945,.117,.119,-.078],[1.04,.130,.118,-.080],[1.13,.146,.112,-.090],[1.19,.153,.102,-.094],[1.235,.146,.086,-.092],[1.268,.120,.070,-.088],[1.292,.088,.056,-.080],[1.312,.064,.046,-.070]]
GAP=[[.675,.060],[.76,.040],[.86,.016],[.945,-.004],[1.0,.012],[1.08,.034],[1.16,.050],[1.24,.056],[1.312,.052]]
def ring(y_,th,off=0,p=.78):
    w,f,b=[float(q[0]) for q in curve(JK,np.array([y_]))];s,c=np.sin(th),np.cos(th);x=(w+off)*np.sign(s)*abs(s)**p;z=np.where(c>0,(f+off),-(b-off))*np.sign(c)*abs(c)**p
    return np.stack([x,np.full_like(x,y_),z],-1)
def start(y_,add_=0):
    w=float(curve(JK,np.array([y_]))[0][0]);g_=float(curve(GAP,np.array([y_]))[0][0])+add_;return np.sign(g_)*np.arcsin(min(1,abs(g_)/w)**(1/.78))
rows=np.concatenate([[.675,.683],np.linspace(.70,1.312,21)]);n=39;out=[]
for i,y_ in enumerate(rows):
    a0=start(y_);u_=np.linspace(0,1,n);th=a0+u_*(2*np.pi-2*a0);r=ring(y_,th)
    r[:,2]+=.004*np.sin(th*5+y_*9)*sm(.95,.70,y_)*(1-sm(-.5,.2,np.cos(th)))      # soft hang of the skirt
    inn=ring(y_,np.array([a0+.05,a0]),-.006);inn2=inn[::-1]*[-1,1,1]
    out.append(np.concatenate([inn,r,inn2]))
g_=np.array(out);hem=g_[1:2].copy();hem[...,0]*=.95;hem[...,2]*=.95;hem[...,1]+=.012;g_=np.concatenate([hem,g_]);V_,T_=grid(g_)
if ((V_-[0,0,.01])*normals(V_,T_)*[1,0,1]).sum()<0:T_=T_[:,::-1]
add('jacket',(V_,T_),'suit',wtorso);cc=V_[T_].mean(1);kk=(cc[:,1]<.725)|((cc[:,2]>.05)&(abs(cc[:,0])<.10)&(cc[:,1]<.97));qq,ii=np.unique(T_[kk],return_inverse=True);add('lining',(V_[qq]*[.965,1,.965],ii.reshape(-1,3)[:,::-1]),'lining',wtorso)
# shawl lapels and collar
ly=np.linspace(.965,1.30,20);wd=curve([[.965,.006],[1.0,.030],[1.08,.052],[1.17,.066],[1.235,.056],[1.30,.040]],ly)[0];out=[]
for y_,w_ in zip(ly,wd):
    a0=start(y_,-.004);W0=float(curve(JK,np.array([y_]))[0][0]);a1=start(y_,w_);tt=np.linspace(a0,a1,7);r=ring(y_,tt,.0065);r[:,2]+=.004*np.sin(np.linspace(0,np.pi,7));r=np.concatenate([ring(y_,tt[:1],-.003),r,ring(y_,tt[-1:]+.01,-.001)]);out.append(r)
V_,T_=grid(np.array(out))
if normals(V_,T_)[:,2].mean()<0:T_=T_[:,::-1]
for q in((V_,T_),mirror(V_,T_)):add('lapel',q,'satin',wtorso)
out=[]
for k,(y_,of) in enumerate(((1.288,.003),(1.290,.010),(1.306,.010),(1.326,.008),(1.336,.003),(1.330,-.005),(1.308,-.006))):
    yb=min(y_,1.312);a0=start(yb,-.002);th=np.linspace(a0,2*np.pi-a0,41);r=ring(yb,th,of);fr=np.clip(np.cos(th),0,1);r[:,1]=y_-fr*.020-(.012*(k>2))*fr;out.append(r)
V_,T_=grid(np.array(out))
if ((V_[41:120]-[0,1.3,0])*normals(V_,T_)[41:120]).sum()<0:T_=T_[:,::-1]
add('collar',(V_,T_),'satin',wtorso)
# sleeves, cuffs, links
S0,E0,H1=P['armL'],P['foreL'],P['handL'];u0=(E0-S0)/np.linalg.norm(E0-S0);v0=(H1-E0)/np.linalg.norm(H1-E0)
pt=[S0-u0*.030+[-.030,.004,0],S0-u0*.022+[-.012,.006,0],S0-u0*.004+[-.002,.002,0],S0+u0*.03,S0+u0*.07,S0+u0*.11,S0+u0*.15,E0-u0*.018+v0*0,E0+(v0-u0)*.004,E0+v0*.022,E0+v0*.06,E0+v0*.10,E0+v0*.15,E0+v0*(Lh-.034),E0+v0*(Lh-.026),E0+v0*(Lh-.027),E0+v0*(Lh-.06)]
rd=[(.030,.040),(.047,.056),(.055,.063),(.056,.062),(.053,.058),(.050,.054),(.048,.051),(.0465,.049),(.0465,.049),(.046,.048),(.044,.046),(.042,.044),(.041,.043),(.0405,.0425),(.039,.041),(.034,.036),(.032,.034)]
sl=tube(pt,rd,22,(True,False));cf=tube([E0+v0*(Lh-.05),E0+v0*(Lh-.012),E0+v0*(Lh-.008),E0+v0*(Lh-.010),E0+v0*(Lh-.04)],[(.0335,.036),(.034,.0365),(.032,.0345),(.028,.030),(.027,.029)],20)
bt=[ball(E0+v0*(Lh-.046-.016*i)+np.array([.030,.026,-.018]),.0042,8) for i in range(3)];lk=ball(E0+v0*(Lh-.021)+np.array([.028,.02,-.004]),.0055,8)
for S_ in 'LR':
    f=(lambda q:q) if S_=='L' else (lambda q:mirror(*q));w=lambda V,S_=S_:warm(V,S_)
    add('sleeve',f(sl),'suit',w);add('gusset',f(ball(S0+[-.024,-.046,0],[.035,.045,.052],12)),'suit',lambda V,S_=S_:weights(len(V),**{'delt'+S_:.5,'chest':.3,'arm'+S_:.2}));add('cuff',f(cf),'shirt',w);add('link',f(lk),'gold',w)
    for b in bt:add('button',f(b),'satin',w)
# button, studs, pocket square, cummerbund, bow tie
fz=lambda y_:float(curve(JK,np.array([y_]))[1][0]);add('button',ball([0,.948,fz(.948)+.006],[.0095,.0095,.005],10),'gold',wtorso)
def shz(x,y_):
    q=B[np.unique(T[m==0])];q=q[(q[:,2]>0)];d=(q[:,0]-x)**2+(q[:,1]-y_)**2;i=np.argsort(d)[:4];return q[i,2].mean()
for y_ in(1.03,1.09,1.15):add('stud',ball([0,y_,shz(0,y_)+.003],[.0062,.0062,.004],8),'black',wtorso)
r=ring(1.135,np.array([.72]),.004)[0];sq=[]
for i,(dx,hh_,rt) in enumerate(((-.014,.030,.25),(.0,.036,-.05),(.014,.027,-.4))):
    V_,T_=ball([0,0,0],[.012,hh_*.7,.004],10);V_=V_@rz(rt).T;V_[:,1]+=hh_*.35;d_=np.array([np.cos(.62),0,-np.sin(.62)]);nn=np.array([np.sin(.62),0,np.cos(.62)]);V_=r+(V_[:,:1]+dx)*d_+V_[:,1:2]*[0,1,0]+(V_[:,2:3]+.002*i)*nn;sq.append((V_,T_))
add('square',join(*sq),'gold',wtorso);V_,T_=grid(np.stack([r+d_*x+np.array([0,y_,0])+nn*z for y_,z in((.006,.001),(.005,.006),(-.004,.007),(-.006,.001)) for x in np.linspace(-.029,.029,6)]).reshape(4,6,3))
if (normals(V_,T_)@nn).mean()<0:T_=T_[:,::-1]
add('pocket',(V_,T_),'satin',wtorso)
c=np.array([0,1.268,.083]);lobe=[]
nx,ny=9,12;xs=np.linspace(0,1,nx);lp=[]
for x in xs:
    hh_=.013+.026*sm(0,.8,x)-.004*sm(.85,1,x);dp=.008+.011*np.sin(np.pi*min(x*.9+.1,1));th=np.linspace(0,2*np.pi,ny,endpoint=False);wr=1+.13*np.cos(th*4)*(1-x);lp.append(np.stack([np.full(ny,.008+.060*x-.004*x*np.cos(2*th)),np.sin(th)*hh_*wr,np.cos(th)*dp*(1-.65*sm(.75,1,x))-.012*x*x],1))
V_,T_=grid(np.array(lp),True);k=len(V_);V_=np.concatenate([V_,lp[-1].mean(0)[None]]);i=(nx-1)*ny+np.arange(ny);T_=np.concatenate([T_,np.stack([np.roll(i,-1),i,np.full(ny,k)],1)]);N_=normals(V_,T_)
if (N_[:k]*(V_[:k]-np.repeat(np.array(lp).mean(1),ny,0))).sum()<0:T_=T_[:,::-1]
V_=V_@rz(.05).T;kt=ball([0,0,.004],[.0125,.016,.0135],10)
for q in((V_,T_),mirror(V_@rz(.06).T,T_),kt):
    if q[1] is T_:pass
    add('bow',(q[0]+c,q[1]),'gold',lambda V:weights(len(V),chest=.75,neck=.25))
# ---------- the head: heavier, a bigger nose, softer jowls; every expression of the film rig
X=H0.copy();d=np.zeros_like(X);g3=lambda c,r:np.exp(-(((X-np.array(c))/np.array(r))**2).sum(1))
for sx in(1,-1):
    k=g3([.062*sx,1.418,.095],[.038,.040,.05]);d[:,0]+=sx*.0075*k;d[:,1]-=.0045*k                                # jowls
    k=g3([.095*sx,1.505,.0],[.03,.05,.05]);d+=((X-[.075*sx,1.50,0])*.16)*k[:,None]                               # ears
    k=g3([.045*sx,1.505,.132],[.020,.007,.02]);d[:,2]+=.0032*k                                                  # bags
k=g3([0,1.488,.180],[.030,.030,.034]);d+=((X-[0,1.492,.145])*[.30,.20,.20])*k[:,None]
k=g3([0,1.375,.125],[.05,.028,.05]);d+=((X-[0,1.395,.09])*[.14,.12,.10])*k[:,None]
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
RS=dict(smirk=1.2,browl=.9,brows=.2,blink=.2);BD=sum(HD[m]*k for m,k in RS.items())*(1-tm_)[:,None];BN=sum(HN[m]*k for m,k in RS.items())
for n in('sad','angry','think','shock','oh','laugh','smile','smug'):HD[n]=HD[n]-BD;HN[n]=HN[n]-BN
wh=lambda V:(lambda k:weights(len(V),neck=(1-k),head=k))(sm(1.375,1.445,V[:,1]-(V[:,2]-.02)*.35)) if len(V) else None
def whead(V):
    k=sm(1.375,1.445,V[:,1]+np.clip(V[:,2]-.03,0,.1)*1.0);c_=sm(1.33,1.27,V[:,1]);return weights(len(V),neck=(1-k)*(1-c_),head=k,chest=(1-k)*c_)
d=d+BD;Nx=Nx+BN;Xd=X+d;t=t[~((tl[v][t].min(1)>.3)&(H0[v][t].mean(1)[:,2]<.108))];hp=Part('face',Xd[v],t,u,W=whead(X[v]),D={n:HD[n][v] for n in MOODS},head=True);full=normals(Xd,D['head_tri']);dl=full-normals(X,D['head_tri']);nn=Nx+dl;nn/=np.linalg.norm(nn,axis=1,keepdims=True);hp.N=nn[v];hp.DN={n:HN[n][v] for n in MOODS};parts.append(hp)
# hair: the same sweep, higher and grey; thinned to what a TV can see
hv=G(D['hair_v']);hp4=D['hair_poly'];ht=np.concatenate([hp4[:,[0,1,2]],hp4[hp4[:,3]>=0][:,[0,2,3]]]);
import bpy
me=bpy.data.meshes.new('h');me.from_pydata(hv.tolist(),[],ht.tolist());uvw=D['hair_uvl'];ul=me.uv_layers.new(name='u');st_=np.concatenate([[0],np.cumsum((hp4>=0).sum(1))[:-1]]);lo=np.concatenate([np.stack([st_,st_+1,st_+2],1),np.stack([st_,st_+2,st_+3],1)[hp4[:,3]>=0]]);ul.data.foreach_set('uv',uvw[lo.ravel()].astype('f4').ravel());ob=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(ob);md=ob.modifiers.new('d','DECIMATE');md.ratio=min(1,5200/len(ht));md.use_collapse_triangulate=True;e_=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());me=e_.to_mesh();me.calc_loop_triangles();hv=np.array([q.co[:] for q in me.vertices]);ht=np.array([q.vertices[:] for q in me.loop_triangles]);hl=np.array([q.loops[:] for q in me.loop_triangles]);uvw=np.array([q.uv[:] for q in me.uv_layers[0].data])
k=sm(1.60,1.70,hv[:,1]);hv[:,1]+=k*.012+.010*sm(.05,.17,hv[:,2])*k;hv[:,0]*=1+.03*sm(1.62,1.5,hv[:,1])
v,t,u=cut(hv,ht,hl,uvw,np.ones(len(ht),bool));N_=normals(hv,ht);parts.append(Part('hair',hv[v],t,u,W=weights(len(v),head=1.),N=N_[v]))
# moustache: rides on the upper lip in every expression
sk=np.unique(D['head_tri'][hm==0]);Q=Xd[sk]
def lip(x,y_):
    q=Q[Q[:,2]>.10];dd=(q[:,0]-x)**2+(q[:,1]-y_)**2;return np.sort(q[np.argsort(dd)[:5],2])[-2:].mean()
def ride(d,V):
    """the moustache moves in one smooth piece"""
    x=abs(V[:,0]);return np.stack([np.polyval(np.polyfit(x,d[:,k],2),x) for k in range(3)],1)
def tash(sx):
    xs=np.linspace(.0005,.047,15);pth=[];ra=[]
    for i,x in enumerate(xs):
        t_=i/14;y_=1.4555-.004*t_-.016*t_**2.2;pth.append([sx*x,y_,lip(x,y_)+.0035]);ra.append((.0088*(1-t_**2.4)**.7+.0012,.0085*(1-t_**2.2)**.6+.0012))
    z=np.array([q[2] for q in pth]);f_=np.polyval(np.polyfit(xs,z,2),xs);z=f_+max(0,(z-f_).max())*.7
    for q,a_ in zip(pth,z):q[2]=a_+.0015
    return tube(pth,ra,12,(True,True),up=(0,1,0))
for sx in(1,-1):
    V_,T_=tash(sx);N_=normals(V_,T_);dd=((V_[:,None]-Q[None])**2).sum(-1);i=np.argsort(dd,1)[:,:6];w=1/(np.take_along_axis(dd,i,1)+2e-5);w/=w.sum(1,keepdims=True)
    q=Part('tash',V_,T_,None,W=weights(len(V_),head=1.),D={n:ride((HD[n][sk][i]*w[...,None]).sum(1),V_) for n in MOODS},head=True);q.DN={n:np.zeros_like(V_) for n in MOODS}
    q.U=np.repeat([[1700/2048,1690/2048]],len(V_),0)+rng.random((len(V_),2))*.0;parts.append(q)
# eyes
for S_ in 'LR':
    c=P['eye'+S_];n=20;a_=np.concatenate([np.linspace(0,.75,9),np.linspace(.9,2.2,8)]);b_=np.linspace(0,2*np.pi,n,endpoint=False);V_=np.stack([np.outer(np.sin(a_),np.cos(b_)),np.outer(np.sin(a_),np.sin(b_)),np.outer(np.cos(a_),np.ones(n))],-1);uu=np.stack([ex+eR*.97*np.clip(a_[:,None]/1.45,0,1)*np.cos(b_),ey-eR*.97*np.clip(a_[:,None]/1.45,0,1)*np.sin(b_)],-1).reshape(-1,2)/2048
    V_,T_=grid(V_*er*np.array([1,1,.985])+c,True)
    if ((V_-c)*normals(V_,T_)).sum()<0:T_=T_[:,::-1]
    q=Part('eye'+S_,V_,T_,uu,W=weights(len(V_),**{'eye'+S_:1.}),N=(V_-c)/np.linalg.norm(V_-c,axis=1,keepdims=True));parts.append(q)
for q in parts:
    k={'face':.62,'hands':.70,'trousers':.6,'shoes':.7,'hair':.85}.get(q.name)
    if k:simplify(q,k)
for q in parts:
    if not all(np.isfinite(x).all() for x in (q.V,q.N,q.W)) or (q.D and not all(np.isfinite(x).all() for x in list(q.D.values())+list(q.DN.values()))):print('NAN',q.name,np.argwhere(~np.isfinite(q.V))[:3])
fb_=(8,1886,340,156)
fabric(parts,P,fb_,2048,CELL['suit'],('jacket','sleeve','trousers','gusset'))
light(parts)
for q in parts:
    if q.name.startswith('eye'):q.ao=np.clip(.72+.3*q.ao,0,1)
print({q.name:len(q.T) for q in parts});lo=min(q.V[:,1].min() for q in parts)
for q in parts:q.V=q.V-[0,lo,0]
for k in P:P[k]=P[k]-[0,lo,0]
if '--atlas' in sys.argv:COL.save(OUT+'.png')
write(OUT,parts,P,F,S,COL,ORM,palm,extra);COL.resize((900,900)).save(OUT+'.jpg')
