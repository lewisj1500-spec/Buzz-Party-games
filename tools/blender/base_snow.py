# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_snow.py pydir snapshot.npz who out.glb : contestants made on the "Snow" film rig (Blender Studio, CC-BY): red, white
import sys;sys.path.insert(0,sys.argv[-4]);from base_tailor import *;from base_paint import *
NZ=sys.argv[-3];WHO=sys.argv[-2];OUT=sys.argv[-1];D=np.load(NZ);TX=NZ.replace('snow.npz','snow_textures/');RE=WHO=='red';rng=np.random.default_rng(6)
j=lambda n,e=0:G(D['j_'+n][e][None])[0];bodyV=G(D['body_v']);mid=lambda n:np.mean([j('FK-%s%d.L'%(f,n)) for f in('Index','Middle','Ring','Pinky')],0)
P=dict(hips=[0,.84,.0],spine=[0,.96,.02],chest=[0,1.12,.025],neck=[0,1.425,.002],head=[0,1.500,.012],clavL=[.035,1.352,.004],armL=j('FK-Upperarm.L')+[-.012,-.006,0],foreL=j('FK-Forearm.L'),handL=j('FK-Hand.L'),fingAL=mid(1),fingBL=mid(2),thumbL=j('FK-Thumb2.L'),legL=j('FK-Thigh.L'),shinL=j('FK-Shin.L'),footL=j('FK-Foot.L'))
P['deltL']=np.array(P['armL']);P['twistL']=.45*P['foreL']+.55*P['handL']
E=G(D['eyes_v']);E=E[E[:,0]>0];q=np.linalg.lstsq(np.c_[2*E,np.ones(len(E))],(E**2).sum(1),rcond=None)[0];P['eyeL']=q[:3];er=float(np.sqrt(q[3]+(q[:3]**2).sum()))
hd=P['fingAL']-P['handL'];pn=np.cross(hd,j('FK-Pinky1.L')-j('FK-Index1.L'));pn*=np.sign(-pn[0]);P['palm']=pn/np.linalg.norm(pn);print('eye',P['eyeL'],er)
C=dict(red=dict(S=1.045,skin=(.80,.52,.37),blush=(.86,.36,.27),lip=(.68,.36,.27),iris=(.36,.21,.09)),white=dict(S=1.055,skin=(.50,.30,.205),blush=(.60,.25,.18),lip=(.52,.25,.22),iris=(.24,.14,.08)))[WHO]
def warp(X):
    d=np.zeros_like(X);x,y,z=X.T;sx=np.sign(x);ax=abs(x);g=lambda c,r:np.exp(-(((ax-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2));low=np.clip(1.605-y,0,.135)*sm(1.40,1.455,y);nk=sm(1.475,1.435,y+np.clip(z-.08,0,1)*-.3)
    if RE:
        k=g((.070,1.500,.075),(.036,.040,.065));d[:,0]+=sx*.017*k;d[:,1]-=.005*k                               # a jaw like a drawer
        k=g((.095,1.570,.08),(.030,.045,.06));d[:,0]+=sx*.008*k
        k=g((0,1.490,.150),(.040,.024,.045));d[:,2]+=.012*k;d[:,0]+=x*.28*k;d[:,1]-=.007*k                        # chin
        k=g((0,1.582,.180),(.030,.024,.036));d[:,0]+=x*.30*k+.0022*k;d[:,2]+=.006*k;d[:,1]-=.003*k;k=g((0,1.618,.155),(.012,.014,.02));d[:,2]+=.006*k;d[:,0]+=.0022*k   # a nose that met a door
        k=g((.038,1.662,.150),(.035,.014,.03));d[:,2]+=.005*k;d[:,1]-=.002*k
        d[:,0]+=x*.26*nk;d[:,2]+=z*.14*nk
    else:
        d[:,1]-=low*.17;d[:,1]+=np.clip(y-1.67,0,.2)*.10                                                       # long, noble face
        k=g((.085,1.535,.08),(.030,.035,.06));d[:,0]-=sx*.007*k;k=g((.088,1.598,.10),(.028,.018,.05));d[:,0]+=sx*.006*k;d[:,2]+=.003*k
        k=g((0,1.585,.182),(.022,.030,.034));d[:,2]+=.009*k;d[:,1]-=.007*k;d[:,0]+=x*.06*k;k=g((0,1.622,.152),(.012,.018,.02));d[:,2]+=.007*k
        k=g((.142,1.62,.0),(.03,.06,.05));d[:,1]+=(y-1.62)*.20*k;d[:,0]+=sx*.004*k
        k=g((0,1.482,.155),(.030,.022,.04));d[:,2]+=.004*k;d[:,0]-=x*.10*k;d[:,0]-=x*.05*nk
    return X+d
KS=('head','gums_upper','gums_lower','teeth_upper','teeth_lower','tongue','eyebrows');X0={k:G(D['x_%s_neutral'%k]) for k in KS};HD={};HN={}
for k in KS:
    n0=G(D['m_%s_neutral'%k]);HD[k]={};HN[k]={}
    for m in MOODS+['brows','smirk','browl','level']:HD[k][m]=G(D['x_%s_%s'%(k,m)])-X0[k];HN[k][m]=G(D['m_%s_%s'%(k,m)])-n0
    r=(dict(smirk=1.05,browl=.55,level=.8,blink=.13) if RE else dict(smirk=.95,browl=.9,blink=.16,brows=.2)) if k in('head','eyebrows') else {};B=sum((HD[k][m]*a for m,a in r.items()),np.zeros_like(n0));BN=sum((HN[k][m]*a for m,a in r.items()),np.zeros_like(n0))
    if r:
        for m in('sad','angry','think','shock','oh','laugh','smile','smug'):HD[k][m]=HD[k][m]-B;HN[k][m]=HN[k][m]-BN
        HD[k]['blink']=HD[k]['blink']*(1-r.get('blink',0))
    if 'upper' in k:
        for m,a in(('laugh',.005),('smile',.004),('talk',.004)):HD[k][m]=HD[k][m]+[0,-a,0]
    if 'lower' in k:
        for m in MOODS:HD[k][m]=HD[k][m]+np.array([0,-.0115,-.006])*{'laugh':1,'smile':.5,'talk':.95,'shock':1,'oh':.7}.get(m,0)
    if k.startswith(('gums','teeth')):                                                         # behind closed lips the teeth sit further back
        back=np.stack([-.14*X0[k][:,0],0*X0[k][:,0],np.full(len(X0[k]),-.010)],1)
        for m,a in(('laugh',1),('smile',.9),('talk',1),('shock',1),('oh',.6)):HD[k][m]=HD[k][m]-back*a*.55
    else:back=0
    HD[k]['base']=back+B+([0,-.006,-.004] if 'lower' in k else 0);HN[k]['base']=n0+BN
# ---------- pictures
N=2048;A=np.full((N,N,3),.12,np.float32);R=np.full((N,N,3),[1,.55,0],np.float32);HS=1360
tile=lambda k:np.floor(D[k+'_uv0'][D[k+'_loop']].mean(1)[:,0]).astype(int)
im=np.asarray(Image.open(TX+'skin_diffuse.1001.png').convert('RGB').resize((HS,HS),Image.LANCZOS)).astype(np.float32)/255
hT,bT=D['head_tri'],D['body_tri'];hm_=D['head_mat'];hk=(tile('head')==0)&(hm_<2);bk=tile('body')==0;VV=np.concatenate([X0['head'],bodyV]);Q=posmap(VV,np.concatenate([hT[hk],bT[bk]+len(X0['head'])]),np.concatenate([D['head_uv0'][D['head_loop']][hk],D['body_uv0'][D['body_loop']][bk]]),HS)
f=Face(im,Q);sk0=np.median(im[(f.y>1.68)&(f.y<1.71)&(f.z>.12)],0);yy,xx=np.mgrid[0:HS,0:HS]/HS;ins=(yy>.775)&((xx<.36)|(xx>.64))
red=im[...,0]/np.maximum(im[...,1],.02)/(sk0[0]/sk0[1]);lipk=(np.clip((red-1.12)/.16,0,1)*(f.x<.046)*(f.y>1.508)*(f.y<1.556)*(f.z>.13)*~ins);print('skin',sk0,'lip',(lipk>.7).sum(),red[(f.x<.02)&(abs(f.y-1.525)<.006)&(f.z>.14)][:4]);lipk=np.asarray(Image.fromarray((lipk*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.8))).astype(np.float32)/255
f.A=np.array(C['skin'])*(1+(np.clip(im/sk0,0,1.7)-1)*.7)
f.mix(f.spot((.066,1.580,.13),(.026,.018,.05)),C['blush'],.40);f.mix(f.spot((0,1.582,.186),(.024,.014,.02)),C['blush'],.30)
f.line([(.030,1.577),(.042,1.560),(.050,1.540),(.049,1.524)],.0015,(.74,.62,.60));f.line([(.022,1.598),(.040,1.591),(.060,1.597)],.0011,(.82,.72,.70))
if RE:
    for y_ in(1.690,1.700):f.line([(0,y_-.002),(.03,y_),(.055,y_-.004)],.0011,(.88,.80,.78))
    f.line([(0,1.490),(.0004,1.482),(0,1.474)],.0016,(.70,.60,.58))
else:
    for y_ in(1.684,1.694,1.704):f.line([(0,y_-.002),(.03,y_),(.058,y_-.004)],.0013,(.74,.68,.66))
    f.line([(.020,1.592),(.040,1.584),(.063,1.592)],.0011,(.76,.70,.70));f.line([(.052,1.560),(.062,1.540),(.061,1.518)],.0013,(.80,.74,.72))
    for a,b_ in((.005,.007),(.0,.0),(-.005,-.006)):f.line([(.082,1.624+a),(.089,1.625+a+b_*.6),(.097,1.626+a+b_*1.6)],.0011,(.74,.66,.64),0)
    f.line([(.006,1.645),(.0085,1.655),(.007,1.666)],.0011,(.76,.70,.70))
# where hair and beard grow
def scalp(x,y,z,w=.006):
    e=1.727-.075*sm(.118,.085,z)-.040*sm(.02,-.02,z)-.075*sm(-.02,-.06,z) if RE else 1.738-.030*sm(.055,.095,x)*sm(.14,.09,z)-.050*sm(.095,.060,z)-.095*sm(-.004,-.022,z)-.020*sm(-.02,-.06,z)
    return sm(-w,w,y-e)*(1-sm(.108,.120,x)*sm(1.690,1.665,y))
def beardk(x,y,z):
    e=1.535+.075*sm(.072,.110,x);k=sm(e+.006,e-.012,y)*(1-sm(.100,.109,x)*sm(1.52,1.535,y))*sm(1.462,1.478,y+.0)*sm(.015,.045,z);k=np.maximum(k,np.exp(-(((x)/.050)**4+((y-1.5545+.012*(x/.05)**2)/.0072)**4))*(z>.12)*.9);return k*(1-np.exp(-(((x)/.036)**4+((y-1.531)/.0165)**4)))
def stub(k,col,a):f.mix(k*(.75+.35*rng.random(k.shape)),col,a)
hairc=np.array([.030,.020,.018]) if RE else np.array([.86,.85,.82])
stub(scalp(f.x,f.y,f.z)*(f.z<.16),np.array(C['skin'])*.25+hairc if RE else hairc*.80,.78 if RE else .75)
stub(beardk(f.x,f.y,f.z),np.array(C['skin'])*.30+hairc if RE else hairc*.85,.50 if RE else .9)
f.mix(f.spot((0,1.533,.165),(.034,.020,.03)),C['lip'],.6);f.A[ins]=[.14,.018,.02];A[:HS,:HS]=np.clip(f.A,0,1);R[:HS,:HS,1]=(.50 if RE else .42)*(1-lipk)+.38*lipk;R[:HS,:HS][ins]=[1,1,1]
hx,hs=HS+8,N-HS-8;im=np.asarray(Image.open(TX+'skin_diffuse.1003.png').convert('RGB').resize((hs,hs),Image.LANCZOS)).astype(np.float32)/255;hm=np.median(im[im.sum(2)>.4],0);h=np.array(C['skin'])*(1+(np.clip(im/hm,0,1.7)-1)*.7);h[im.sum(2)<.2]=C['skin'];A[:hs,hx:hx+hs]=np.clip(h,0,1);R[:hs,hx:hx+hs,1]=.5
CELL={};SW=dict(red=dict(cloth=((.74,.030,.035),.60,0),satin=((.55,.012,.022),.46,0),shirt=((.045,.04,.05),.45,0),gold=((.95,.66,.20),.24,.8),shoe=((.05,.03,.03),.14,0),sole=((.03,.02,.02),.6,0),lining=((.10,.02,.04),.45,0),square=((.95,.93,.90),.5,0),brow=((.035,.022,.018),.7,0),teeth=((.96,.94,.90),.2,0),gum=((.40,.12,.12),.9,.4),tongue=((.40,.085,.085),.85,.5),deep=((.10,.015,.018),1,1),button=((.05,.03,.03),.2,0)),
 white=dict(cloth=((.90,.84,.70),.62,0),satin=((.96,.92,.82),.36,0),shirt=((.60,.72,.88),.55,0),gold=((.95,.66,.20),.24,.8),shoe=((.36,.16,.065),.18,0),sole=((.10,.05,.03),.6,0),lining=((.42,.24,.12),.45,0),square=((.45,.10,.20),.4,0),brow=((.88,.87,.84),.8,0),teeth=((.95,.92,.86),.2,0),gum=((.32,.10,.10),.9,.4),tongue=((.40,.085,.085),.85,.5),deep=((.10,.015,.018),1,1),button=((.42,.22,.10),.3,0)))[WHO]
SW['lip']=(C['lip'],.36,0)
for i,(n,(c,r,m)) in enumerate(SW.items()):x,y=1384+(i%10)*66,1356+(i//10)*66;A[y:y+62,x:x+62]=c;R[y:y+62,x:x+62]=[1,r,m];CELL[n]=((x+31)/N,(y+31)/N)
eR=84;ex,ey=1474,1590;A[ey-eR:ey+eR,ex-eR:ex+eR]=eye(eR,C['iris'],.42,.18);R[ey-eR:ey+eR,ex-eR:ex+eR]=[1,.10,0]
hb=(8,1376,900,664);x,y,w_,h_=hb;A[y:y+h_,x:x+w_]=strands(h_,w_,((.022,.014,.012),(.060,.038,.030),(.16,.10,.075)) if RE else ((.66,.64,.62),(.86,.85,.82),(.97,.96,.94)),2,.8,.75);R[y:y+h_,x:x+w_]=[1,.32 if RE else .62,0]
hair=lambda U,k,x=x,y=y,w_=w_,h_=h_:np.stack([(x+10+(w_-20)*np.clip(U[:,0]*.42+.29*(k%3),0,1))/N,(y+8+(h_-16)*U[:,1])/N],1)
b=Body(P);cc=lambda n:CELL[n];hw=lambda V:weights(len(V),head=1.)
def whead(V):
    y=V[:,1];k=sm(1.462,1.525,y+np.clip(V[:,2]-.05,0,.1)*.55);c=sm(1.435,1.395,y);return weights(len(V),neck=(1-k)*(1-c),head=k,chest=(1-k)*c)
def hpart(k,ratio,uv,keep=None,W=None,post=None):
    T=D[k+'_tri'];keep=np.ones(len(T),bool) if keep is None else keep;v,t,u=cut(T,D[k+'_loop'],D[k+'_uv0'],keep);Y=warp(X0[k]+HD[k]['base']);Y=post(Y) if post else Y;n=HN[k]['base']+normals(Y,T)-normals(X0[k],T);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    p=Part(k,Y[v],t,uv(u) if callable(uv) else np.repeat([uv],len(v),0),W=(W or whead)(X0[k][v]),D={m:HD[k][m][v] for m in MOODS},head=True,N=n[v]);p.DN={m:HN[k][m][v] for m in MOODS};b.parts.append(simplify(p,ratio));return p
cen=X0['head'][hT].mean(1);huv=lambda u:np.stack([u[:,0]*HS/N,(1-u[:,1])*HS/N],1)
hpart('head',.62,huv,hk&(cen[:,1]>(1.412 if RE else 1.36))&~((cen[:,1]<1.440)&(abs(cen[:,0])>.062))&~((cen[:,1]<1.432)&(cen[:,2]<.0))&~((cen[:,1]<1.452)&(abs(cen[:,0])>.085)))
# skull
hpart('head',.7,cc('lip'),hm_>=2);b.parts[-1].name='lips'
v,t,u=cut(bT,D['body_loop'],D['body_uv0'],bk&(bodyV[bT].mean(1)[:,1]>1.46));SKV=warp(bodyV);p=Part('skull',SKV[v],t,huv(u),W=whead(bodyV[v]));b.parts.append(p)
for k in('gums_upper','gums_lower'):hpart(k,.33,cc('gum' if k=='gums_upper' else 'deep'),None,hw)
for k in('teeth_upper','teeth_lower'):hpart(k,.13,cc('teeth'),((X0[k][D[k+'_tri']].mean(1)[:,2]>.128)&(abs(X0[k][D[k+'_tri']].mean(1)[:,0])<.016))|(k=='teeth_upper'),hw)
hpart('tongue',.5,cc('tongue'),None,hw)
def brow(V):
    q=V.copy();ax=abs(q[:,0]);c=np.linspace(.008,.085,10);md=np.interp(ax,c,[np.mean(V[abs(ax-a)<.012,1]) for a in c]);tp=1-.55*sm(.050,.082,ax);k=(1.05 if RE else 1.15)*tp;q[:,1]=md+(V[:,1]-md)*k+(.0015 if RE else .0035)*np.exp(-((ax-.052)/.018)**2);q[:,2]+=.0015+(0 if RE else .003);return q
hpart('eyebrows',1,cc('brow'),None,hw,brow)
for S_ in 'LR':V,T,U,n=eyeball(b.P['eye'+S_],er,ex,ey,eR);b.parts.append(Part('eye'+S_,V,T,U,W=weights(len(V),**{'eye'+S_:1.}),N=n))
# hands
uv=D['body_uv0'];LP=D['body_loop'];c=bodyV[bT].mean(1);v,t,u=cut(bT,LP,uv,(tile('body')==2)|((tile('body')==1)&(c[:,1]<.99)&(c[:,1]>.8)&(abs(c[:,0])>.30)));V=bodyV[v];ww=D['body_w'];gw=list(D['body_groups']);W=weights(len(v));U=np.where(u[:,:1]>=2,np.stack([(hx+(u[:,0]-2)*hs)/N,(1-u[:,1])*hs/N],1),[(hx+.5*hs*.36)/N,.40*hs/N])
for S_ in 'LR':
    g=lambda f_:sum(ww[v][:,i] for i,n in enumerate(gw) if n.startswith('DEF') and n.endswith('.'+S_) and f_(n));fn=['Finger_'+a for a in('Index','Middle','Ring','Pinky')];g2=g(lambda n:any(x+'2' in n for x in fn));fa=g(lambda n:any(x+'1' in n for x in fn))+g2*.45;fb=g(lambda n:any(x+'3' in n for x in fn))+g2*.55;tt=g(lambda n:'Thumb2' in n or 'Thumb3' in n);q=np.maximum(fa+fb+tt,1);fa,fb,tt=fa/q,fb/q,tt/q
    X=b.warm(V,S_)*(1-np.clip(fa+fb+tt,0,1))[:,None];fingers(X,S_,fa,fb,g(lambda n:'Index' in n and 'Carpal' not in n)/q);X[:,IX['thumb'+S_]]+=tt;m=(V[:,0]>0)==(S_=='L');W[m]=X[m]
b.parts.append(simplify(Part('hands',V,t,U,W=W,N=G(D['body_n'])[v]),.42))
# trousers and shoes
T=D['pants_tri'];V=G(D['pants_v']);s_=np.sign(V[:,0]);k=sm(.90,.60,V[:,1]);w=1.12 if RE else 1.02;hem=sm(.40,.05,V[:,1]);V=np.stack([s_*.082+(V[:,0]-s_*.082)*(1+(w-1)*k+.16*hem)+s_*(.010 if RE else 0)*k,V[:,1]-.012*hem,V[:,2]*(1+(w-1)*k+.16*hem)],1);b.parts.append(simplify(Part('trousers',V,T,np.repeat([cc('cloth')],len(V),0),W=b.wleg(V)),.38))
for s in(1,-1):
    for nm,h0,h1,gw_ in(('shoe',.012,1,0),('sole',0,0,.0035)):
        z=np.linspace(-.072,.178,14);o=[]
        for a,zz in enumerate(z):
            t=a/13;w=.043*np.clip(1-abs((t-.52)/.56)**3.4,.03,1)*(1-.12*np.exp(-((t-.36)/.16)**2));h=(.090*(1-sm(.20,.72,t))+.040-.012*sm(.7,1,t))*(.45+.55*sm(-.05,.09,t))*(1-.55*sm(.90,1.,t)) if h1 else .016;th=np.linspace(0,2*np.pi,14,endpoint=False);o.append(np.stack([s*(.086+.014*t)+(w+gw_)*np.sin(th),h0+h*.5+h*.5*np.sign(np.cos(th))*abs(np.cos(th))**.8,np.full(14,zz)],1))
        V,T=grid(np.array(o),True);T=T if ((V-V.reshape(14,14,3).mean(1).repeat(14,0))*normals(V,T)).sum()>0 else T[:,::-1];b.add('shoe',(V,T),cc(nm),b.wleg)
# the suit
if RE:
    JK=[[.785,.196,.166,-.122],[.88,.192,.168,-.122],[.97,.184,.172,-.106],[1.06,.180,.176,-.090],[1.15,.190,.180,-.098],[1.23,.208,.178,-.114],[1.30,.214,.166,-.122],[1.350,.212,.142,-.118],[1.380,.200,.126,-.112],[1.405,.160,.112,-.106],[1.422,.128,.104,-.100],[1.442,.106,.098,-.104]];GAP=[[.785,.085],[.90,.050],[1.0,.010],[1.05,-.005],[1.12,.020],[1.20,.044],[1.30,.064],[1.40,.066],[1.442,.062]];lap=[[1.06,.010],[1.10,.040],[1.18,.066],[1.26,.092],[1.315,.072],[1.36,.058],[1.43,.036]];sr=(.066,.063,.056,.051)
else:
    JK=[[.780,.172,.152,-.112],[.88,.168,.154,-.112],[.97,.156,.156,-.094],[1.06,.148,.158,-.074],[1.15,.158,.160,-.082],[1.23,.182,.158,-.102],[1.30,.196,.150,-.112],[1.350,.196,.128,-.108],[1.380,.180,.112,-.100],[1.404,.138,.096,-.092],[1.422,.104,.086,-.084],[1.442,.078,.076,-.076]];GAP=[[.780,.010],[.90,-.004],[1.10,-.006],[1.16,.016],[1.24,.040],[1.32,.054],[1.40,.054],[1.442,.050]];lap=[[1.11,.010],[1.15,.046],[1.22,.070],[1.28,.100],[1.325,.070],[1.36,.054],[1.43,.034]];sr=(.058,.052,.047,.045)
t=Tailor(b,JK,GAP);t.torso(cc('cloth'),cc('lining'),rows=22,cols=33);t.lapels(cc('satin' if RE else 'cloth'),lap,18,.0075);t.collar(cc('satin' if RE else 'cloth'),.022,.018);t.sleeves(cc('cloth'),sr,pad=-.004,drop=.013,cuff=cc('shirt'),n=16)
ys=np.linspace(.86,1.435,18);xs=np.linspace(-.9,.9,17);V,T=grid(np.array([t.ring(y_,xs,-.013)-[0,1,0]*(sm(1.36,1.43,y_)*(.010 if RE else .012)*np.exp(-(xs/.35)**2))[:,None] for y_ in ys]));T=T if normals(V,T)[:,2].mean()>0 else T[:,::-1];b.add('shirt',(V,T),cc('shirt'),b.wtorso)
J2=[[1.36,.12,.11,-.10],[1.425,.093 if RE else .072,.088 if RE else .072,-.090 if RE else -.072],[1.452,.091 if RE else .069,.085 if RE else .070,-.089 if RE else -.070]];t2=Tailor(b,J2,[[1.3,.010],[1.46,.012 if RE else .010]],.9);t2.collar(cc('shirt'),.016,.018)
fr=t.front
if RE:
    b.add('button',ball([0,1.05,fr(1.05)+.005],[.0115,.0115,.006],10),cc('button'),b.wtorso);b.add('button',ball([.004,.965,fr(.965)+.004],[.0115,.0115,.006],10),cc('button'),b.wtorso)
else:
    for y_ in(.93,1.02,1.10):
        for s in(1,-1):r=t.ring(y_,np.array([s*t.start(y_,.050)]),.005)[0];b.add('button',ball(r,[.0105,.0105,.006],10),cc('button'),b.wtorso)
    o=[]                                                                                          # a silk cravat
    for y_,w,z_ in((1.440,.024,.070),(1.425,.034,.086),(1.400,.036,.100),(1.36,.042,.116),(1.30,.044,.140),(1.24,.034,.152)):q=np.linspace(-1,1,9);o.append(np.stack([w*q,np.full(9,y_)-.004*q*q,z_+.012*(1-q*q)+.0028*np.cos(q*9.4)],1))
    V,T=grid(np.array(o));T=T if normals(V,T)[:,2].mean()>0 else T[:,::-1];b.add('cravat',(V,T),cc('square'),b.wtorso);b.add('pin',ball([0,1.375,.128],[.007,.007,.005],8),cc('gold'),b.wtorso)
a=.74 if RE else .72;r=t.ring(1.245,np.array([a]),.004)[0];dd=np.array([np.cos(.66),0,-np.sin(.66)]);nn=np.array([np.sin(.66),0,np.cos(.66)]);sq=[]
for i,(dx,hh,rt) in enumerate(((-.014,.030,.25),(0,.036,-.05),(.014,.027,-.4))):V,T=ball([0,0,0],[.012,hh*.7,.004],10);V=V@rz(rt).T;V[:,1]+=hh*.35;sq.append((r+(V[:,:1]+dx)*dd+V[:,1:2]*[0,1,0]+(V[:,2:3]+.002*i)*nn,T))
b.add('square',join(*sq),cc('square'),b.wtorso)
# ---------- hair
n=0
def L(p,w,th,rows=20,m=12,g=.09,k=.36,out=(0,1.62,.0)):
    global n;V,T,U=lock(warp(np.array(p,float)) if not RE else p,w,th,m,rows,3,g,n*1.7,out=out);b.parts.append(simplify(Part('lock',V,T,hair(U,n),W=hw(V)),k));n+=1
T=bT[bk];HX=np.concatenate([X0['head'],bodyV]);AT=np.concatenate([hT[hk],bT[bk]+len(X0['head'])]);WX=np.concatenate([warp(X0['head']+HD['head']['base']),SKV]);n1=welded(WX,AT);x_,y_,z_=abs(HX[:,0]),HX[:,1],HX[:,2]
if RE:
    k=sm(1.728,1.750,y_-.10*np.clip(-z_,0,.06));kk=(k[AT]>.0).any(1);q,i=np.unique(AT[kk],return_inverse=True);p=Part('cap',WX[q]+n1[q]*((.012+.016*sm(-.04,.05,HX[q,2]))*k[q]-.002)[:,None],i.reshape(-1,3),hair(np.c_[HX[q,0]*4+.5,np.clip(.6-HX[q,2]*2,0,1)],1),W=hw(q));b.parts.append(simplify(p,.5))
    for i,x0 in enumerate(np.linspace(-.066,.066,8)):
        u=x0/.066;h=.018*(1-.55*u*u)+.006*(i%2);L([(x0,1.722-.006*u*u,.128-.022*u*u),(x0*1.06+.004,1.768,.152-.028*u*u),(x0*1.10+.010,1.808+h,.128-.022*u*u),(x0*1.12+.012,1.826+h,.070),(x0*1.10+.010,1.822+h*.6,.010),(x0*1.02+.005,1.797,-.050),(x0*.92,1.752,-.090),(x0*.8,1.720,-.106)],.0165,.019)
    for s in(1,-1):L([(s*.076,1.726,.105),(s*.090,1.762,.108),(s*.094,1.790,.070),(s*.092,1.796,.010),(s*.082,1.775,-.050),(s*.066,1.735,-.088)],.016,.017)
else:
    # close white hair, brushed back in waves; a trimmed beard
    X,Y,n2,t_,k,_=shell(HX,WX,AT,lambda X:scalp(abs(X[:,0]),X[:,1],X[:,2],.010)*(X[:,1]>1.5));h=(.0135+.013*sm(1.745,1.785,X[:,1])*sm(.10,.05,abs(X[:,0])))*k*(1+.6*sm(1.70,1.77,X[:,1]))+.0022*np.sin(X[:,2]*170+np.sin(X[:,0]*60)*1.4)*k-.0012;b.parts.append(simplify(Part('cap',Y+n2*h[:,None],t_,hair(np.c_[X[:,0]*4+.5,np.clip(.6-X[:,2]*2,0,1)],1),W=hw(X)),.30))
    for i,x0 in enumerate(np.linspace(-.062,.062,7)):
        u=x0/.062;h=.012*(1-u*u)+.004*(i%2);L([(x0,1.728-.010*u*u,.122-.020*u*u),(x0*1.08,1.768+h,.128-.026*u*u),(x0*1.14,1.796+h,.090),(x0*1.18,1.808+h,.030),(x0*1.12,1.796,-.030),(x0*1.0,1.765,-.080)],.0165,.014)
    um=D['head_uv0'][D['head_loop']].mean(1);out_=~((1-um[:,1]>.775)&((um[:,0]<.36)|(um[:,0]>.64)));H=X0['head'];X,Y,n2,t_,k,DD=shell(H,warp(H+HD['head']['base']),hT[hk&out_],lambda X:beardk(abs(X[:,0]),X[:,1],X[:,2])*(X[:,2]>.02),{m:HD['head'][m] for m in MOODS})
    h=(.0095+.007*sm(1.52,1.48,X[:,1])+.0014*np.sin(X[:,0]*260)*np.sin(X[:,1]*230))*k-.0012;p=Part('beard',Y+n2*h[:,None],t_,hair(np.c_[X[:,0]*4+.5,np.clip((1.60-X[:,1])*5,0,1)],2),W=whead(X),D=DD,head=True);p.DN={m:0*DD[m] for m in MOODS};b.parts.append(simplify(p,.27))
for q in b.parts:
    if not all(np.isfinite(x).all() for x in (q.V,q.N,q.W)):print('NAN',q.name)
fb_=(1575,1492,464,548);weave(A,R,fb_,SW['cloth'][0],rng);fabric(b.parts,b.P,fb_,N,cc('cloth'),('jacket','sleeve','trousers','gusset','collar'))
light(b.parts)
for q in b.parts:
    if q.name in('lock','cap','beard') and not RE:q.ao=np.clip(.62+.40*q.ao,0,1)
for q in b.parts:
    if q.name in('eyeL','eyeR'):q.ao=np.clip(.72+.3*q.ao,0,1)
cnt={}
for q in b.parts:cnt[q.name]=cnt.get(q.name,0)+len(q.T)
print(cnt);lo=min(q.V[:,1].min() for q in b.parts)
for q in b.parts:q.V=q.V-[0,lo,0]
for k in b.P:b.P[k]=b.P[k]-[0,lo,0]
COL=Image.fromarray((np.clip(A,0,1)*255).astype('u1'));ORM=Image.fromarray((np.clip(R,0,1)*255).astype('u1'));write(OUT,b.parts,b.P,b.F,C['S'],COL,ORM,b.palm,b.extra);COL.resize((900,900)).save(OUT+'.jpg')
