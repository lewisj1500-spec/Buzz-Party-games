# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_snow.py pydir snapshot.npz who out.glb : contestants made on the "Snow" film rig (Blender Studio, CC-BY): red, white
import sys;sys.path.insert(0,sys.argv[-4]);from base_hair import *;from base_paint import *;from base_tailor import *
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
    r=(dict(smirk=.40,browl=.22,level=.3,wide=.30) if RE else dict(smirk=.34,browl=.30,wide=.42,brows=.2)) if k in('head','eyebrows') else {};B=sum((HD[k][m]*a for m,a in r.items()),np.zeros_like(n0));BN=sum((HN[k][m]*a for m,a in r.items()),np.zeros_like(n0))
    if r:
        for m in('sad','angry','think','shock','oh','laugh','smile','smug'):HD[k][m]=HD[k][m]-B;HN[k][m]=HN[k][m]-BN
        HD[k]['blink']=HD[k]['blink']*(1-r.get('blink',0))-HD[k]['wide']*r.get('wide',0);HN[k]['blink']=HN[k]['blink']-HN[k]['wide']*r.get('wide',0);HD[k]['wide']=HD[k]['wide']*(1-r.get('wide',0))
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
f.mul(f.spot((.118,1.610,.0),(.022,.045,.05)),(1.,.84,.82));f.mul(f.spot((0,1.575,.19),(.020,.014,.03)),(1.,.88,.86))                              # ears and nose: thin skin, more blood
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
g_=rng.random((150,190,150)).astype(np.float32);grain=.6*nd.map_coordinates(g_,[(f.sx+.15)/.0021,(f.y-1.42)/.0021,(f.z+.15)/.0021],order=1,mode='wrap')+.4*nd.map_coordinates(g_,[(f.sx+.15)/.0052+7,(f.y-1.42)/.0052,(f.z+.15)/.0052],order=1,mode='wrap')
def stub(k,col,a):f.mix(np.clip(k*(.62+.62*grain),0,1),col,a)
hairc=np.array([.030,.020,.018]) if RE else np.array([.86,.85,.82]);sk_=np.maximum(scalp(f.x,f.y,f.z)*(f.z<.16),.9*beardk(f.x,f.y,f.z));sk_=np.maximum(sk_,sm(.055,.080,f.x)*sm(1.650,1.672,f.y)*(f.z<.14));f.A=f.A*(1-sk_[...,None])+np.array(C['skin'])*sk_[...,None]                 # the film figure's own shaved head must not shine through
stub(scalp(f.x,f.y-(0 if RE else .008),f.z)*(f.z<.16)*((.42+.58*sm(1.610,1.715,f.y)) if RE else 1),np.array(C['skin'])*.25+hairc if RE else hairc*.80,.78 if RE else .75)
stub(beardk(f.x,f.y,f.z),np.array(C['skin'])*.30+hairc if RE else hairc*.85,.50 if RE else .9)
f.mix(f.spot((0,1.533,.165),(.034,.020,.03)),C['lip'],.6);f.A[ins]=[.14,.018,.02];A[:HS,:HS]=np.clip(f.A,0,1);R[:HS,:HS,1]=(.50 if RE else .42)*(1-lipk)+.38*lipk;R[:HS,:HS][ins]=[1,1,1]
hx,hs=HS+8,N-HS-8;im=np.asarray(Image.open(TX+'skin_diffuse.1003.png').convert('RGB').resize((hs,hs),Image.LANCZOS)).astype(np.float32)/255;hm=np.median(im[im.sum(2)>.4],0);h=np.array(C['skin'])*(1+(np.clip(im/hm,0,1.7)-1)*.7);h[im.sum(2)<.2]=C['skin'];A[:hs,hx:hx+hs]=np.clip(h,0,1);R[:hs,hx:hx+hs,1]=.5
CELL={};SW=dict(red=dict(cloth=((.64,.085,.10),.78,0),satin=((.42,.04,.06),.42,0),shirt=((.045,.04,.05),.45,0),gold=((.95,.66,.20),.24,.8),shoe=((.05,.03,.03),.14,0),sole=((.03,.02,.02),.6,0),lining=((.10,.02,.04),.45,0),square=((.95,.93,.90),.5,0),brow=((.05,.032,.026),.9,0),teeth=((.94,.92,.88),.34,0),gum=((.40,.12,.12),.9,.4),tongue=((.40,.085,.085),.85,.5),deep=((.10,.015,.018),1,1),button=((.05,.03,.03),.2,0)),
 white=dict(cloth=((.86,.80,.69),.78,0),satin=((.90,.86,.77),.42,0),shirt=((.60,.72,.88),.55,0),gold=((.95,.66,.20),.24,.8),shoe=((.36,.16,.065),.18,0),sole=((.10,.05,.03),.6,0),lining=((.42,.24,.12),.45,0),square=((.45,.10,.20),.4,0),brow=((.74,.73,.70),.9,0),teeth=((.94,.92,.88),.34,0),gum=((.32,.10,.10),.9,.4),tongue=((.40,.085,.085),.85,.5),deep=((.10,.015,.018),1,1),button=((.42,.22,.10),.3,0)))[WHO]
SW['lip']=(C['lip'],.36,0)
for i,(n,(c,r,m)) in enumerate(SW.items()):x,y=1384+(i%10)*66,1356+(i//10)*66;A[y:y+62,x:x+62]=c;R[y:y+62,x:x+62]=[1,r,m];CELL[n]=((x+31)/N,(y+31)/N)
eR=84;ex,ey=1474,1590;A[ey-eR:ey+eR,ex-eR:ex+eR]=eye(eR,C['iris'],.42,.18);R[ey-eR:ey+eR,ex-eR:ex+eR]=[1,.10,0]
hb=(8,1376,900,664);x,y,w_,h_=hb;A[y:y+h_,x:x+w_]=strands(h_,w_,((.022,.014,.012),(.060,.038,.030),(.16,.10,.075)) if RE else ((.52,.50,.49),(.72,.71,.69),(.86,.85,.83)),2,.8,.75);R[y:y+h_,x:x+w_]=[1,.32 if RE else .62,0]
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
for k in('gums_upper','gums_lower'):hpart(k,.16,cc('gum' if k=='gums_upper' else 'deep'),None,hw)
for k in('teeth_upper','teeth_lower'):hpart(k,.13,cc('teeth'),((X0[k][D[k+'_tri']].mean(1)[:,2]>.128)&(abs(X0[k][D[k+'_tri']].mean(1)[:,0])<.016))|(k=='teeth_upper'),hw)
hpart('tongue',.5,cc('tongue'),None,hw)
def brow(V):
    q=V.copy();ax=abs(q[:,0]);c=np.linspace(.008,.085,10);md=np.interp(ax,c,[np.mean(V[abs(ax-a)<.012,1]) for a in c]);tp=1-.55*sm(.050,.082,ax);k=(1.05 if RE else 1.15)*tp;q[:,1]=md+(V[:,1]-md)*k+(.0015 if RE else .0035)*np.exp(-((ax-.052)/.018)**2);q[:,2]+=.0015+(0 if RE else .003);return q
film=hpart('eyebrows',1,cc('brow'),None,hw,brow);b.parts.pop()
hv=warp(X0['head']+HD['head']['base']);nv=normals(hv,hT);skn=Skin(hv,nv,{m:HD['head'][m] for m in MOODS});BB=(1392,1700,120,150);TB=(920,1380,220,640);strand_box(A,R,BB,((.018,.012,.010),(.060,.038,.030),(.17,.11,.08)) if RE else ((.44,.43,.42),(.74,.73,.71),(.93,.92,.90)),rng,.5,.75)
q=film.V[film.V[:,0]>0];xs=np.linspace(q[:,0].min()+.002,q[:,0].max()-.002,7);md=[q[abs(q[:,0]-x)<.008][:,1].mean() for x in xs];print('brow',np.round(np.c_[xs,md],4).tolist());bw=eyebrow(skn,[[x,y,h] for x,y,h in zip(xs,md,(.0062,.0082,.0084,.0074,.0060,.0046,.0026) if RE else (.0068,.0094,.0098,.0088,.0074,.0058,.0034))],BB,hw,MOODS,(0,1.62,0),thick=.0042 if RE else .0056,tufts=8,soft=RE);b.parts+=bw+flip(bw)
b.parts+=lidline(hv,nv,hT,{m:HD['head'][m] for m in MOODS},b.P['eyeL'],er,hw,MOODS,cc('brow') if RE else cc('sole'))
for S_ in 'LR':V,T,U,n=eyeball(b.P['eye'+S_],er,ex,ey,eR);b.parts.append(Part('eye'+S_,V,T,U,W=weights(len(V),**{'eye'+S_:1.}),N=n))
# hands
uv=D['body_uv0'];LP=D['body_loop'];c=bodyV[bT].mean(1);v,t,u=cut(bT,LP,uv,(tile('body')==2)|((tile('body')==1)&(c[:,1]<.99)&(c[:,1]>.8)&(abs(c[:,0])>.30)));V=bodyV[v];ww=D['body_w'];gw=list(D['body_groups']);W=weights(len(v));U=np.where(u[:,:1]>=2,np.stack([(hx+(u[:,0]-2)*hs)/N,(1-u[:,1])*hs/N],1),[(hx+.5*hs*.36)/N,.40*hs/N])
for S_ in 'LR':
    g=lambda f_:sum(ww[v][:,i] for i,n in enumerate(gw) if n.startswith('DEF') and n.endswith('.'+S_) and f_(n));fn=['Finger_'+a for a in('Index','Middle','Ring','Pinky')];g2=g(lambda n:any(x+'2' in n for x in fn));fa=g(lambda n:any(x+'1' in n for x in fn))+g2*.45;fb=g(lambda n:any(x+'3' in n for x in fn))+g2*.55;tt=g(lambda n:'Thumb2' in n or 'Thumb3' in n);q=np.maximum(fa+fb+tt,1);fa,fb,tt=fa/q,fb/q,tt/q
    X=b.warm(V,S_)*(1-np.clip(fa+fb+tt,0,1))[:,None];fingers(X,S_,fa,fb,g(lambda n:'Index' in n and 'Carpal' not in n)/q);X[:,IX['thumb'+S_]]+=tt;m=(V[:,0]>0)==(S_=='L');W[m]=X[m]
b.parts.append(simplify(Part('hands',V,t,U,W=W,N=G(D['body_n'])[v]),.32))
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
TL=t=Tailor(b,JK,GAP);t.torso(cc('cloth'),cc('lining'),rows=22,cols=33);t.lapels(cc('satin' if RE else 'cloth'),lap,18,.0075);t.collar(cc('satin' if RE else 'cloth'),.022,.018);t.sleeves(cc('cloth'),sr,pad=-.004,drop=.013,cuff=cc('shirt'),n=16)
ys=np.linspace(.86,1.435,18);xs=np.linspace(-.9,.9,17);V,T=grid(np.array([t.ring(y_,xs,-.013)-[0,1,0]*(sm(1.36,1.43,y_)*(.0 if RE else .012)*np.exp(-(xs/.35)**2))[:,None] for y_ in ys]));T=T if normals(V,T)[:,2].mean()>0 else T[:,::-1];b.add('shirt',(V,T),cc('shirt'),b.wtorso)
J2=[[1.36,.12,.11,-.10],[1.425,.093 if RE else .072,.088 if RE else .072,-.090 if RE else -.072],[1.452,.091 if RE else .069,.085 if RE else .070,-.089 if RE else -.070]];t2=Tailor(b,J2,[[1.3,-.002 if RE else .010],[1.46,-.002 if RE else .010]],.9);t2.collar(cc('shirt'),.016,.010 if RE else .018)
fr=t.front
if RE:
    b.add('button',ball([0,1.05,fr(1.05)+.005],[.0115,.0115,.006],10),cc('button'),b.wtorso);b.add('button',ball([.004,.965,fr(.965)+.004],[.0115,.0115,.006],10),cc('button'),b.wtorso)
else:
    for y_ in(.93,1.02,1.10):
        for s in(1,-1):r=t.ring(y_,np.array([s*t.start(y_,.050)]),.005)[0];b.add('button',ball(r,[.0105,.0105,.006],10),cc('button'),b.wtorso)
    o=[]                                                                                          # a silk cravat
    for y_,w,z_ in((1.440,.024,.070),(1.425,.034,.086),(1.400,.036,.100),(1.36,.042,.116),(1.30,.044,.140),(1.24,.034,.152)):q=np.linspace(-1,1,9);o.append(np.stack([w*q,np.full(9,y_)-.004*q*q,z_+.012*(1-q*q)+.0028*np.cos(q*9.4)],1))
    V,T=grid(np.array(o));T=T if normals(V,T)[:,2].mean()>0 else T[:,::-1];b.add('cravat',(V,T),cc('square'),b.wtorso);b.add('pin',ball([0,1.375,.128],[.007,.007,.005],8),cc('gold'),b.wtorso)
t.pocket(cc('square'),cc('satin' if RE else 'cloth'),1.225 if RE else 1.205,.86 if RE else .90)
# ---------- hair
n=0
def L(p,w,th,rows=20,m=12,g=.09,k=.36,out=(0,1.62,.0)):
    global n;V,T,U=lock(warp(np.array(p,float)) if not RE else p,w,th,m,rows,3,g,n*1.7,out=out);b.parts.append(simplify(Part('lock',V,T,hair(U,n),W=hw(V)),k));n+=1
T=bT[bk];HX=np.concatenate([X0['head'],bodyV]);AT=np.concatenate([hT[hk],bT[bk]+len(X0['head'])]);WX=np.concatenate([warp(X0['head']+HD['head']['base']),SKV]);n1=welded(WX,AT);sk1=cKDTree(SKV)
for p in b.parts:
    if p.name in('head','skull'):_,i=cKDTree(WX).query(p.V);d,_=sk1.query(p.V);k=(1 if p.name=='skull' else 1-sm(.002,.012,d))*np.ones(len(p.V));p.N=p.N*(1-k)[:,None]+n1[i]*k[:,None];p.N/=np.linalg.norm(p.N,axis=1,keepdims=True)
x_,y_,z_=abs(HX[:,0]),HX[:,1],HX[:,2]
if RE:
    strand_box(A,R,hb,((.020,.013,.011),(.075,.047,.036),(.215,.140,.100)),rng,.40,.62)
    k=sm(1.728,1.750,y_-.10*np.clip(-z_,0,.06));kk=(k[AT]>.0).any(1);q,i=np.unique(AT[kk],return_inverse=True);p=Part('cap',WX[q]+n1[q]*((.010+.010*sm(-.04,.05,HX[q,2]))*k[q]-.002)[:,None],i.reshape(-1,3),in_box(hb,np.c_[HX[q,0]*4+.5,np.clip(.6-HX[q,2]*2,0,1)],1,.5,N),W=hw(q));b.parts.append(simplify(p,.4))
    n=0;hg=np.random.default_rng(4)
    def H(q,w=.15,name='strand'):
        global n;V,T,U=q;b.parts.append(Part(name,V,T,in_box(hb,U,n,w,N),W=hw(V)));n+=1
    side=[(.088,1.712,.086),(.095,1.735,.082),(.099,1.752,.060),(.101,1.759,.032),(.100,1.760,.002),(.097,1.753,-.028),(.089,1.740,-.060),(.073,1.724,-.088),(.050,1.702,-.108)];gd=[[(-x,y,z) for x,y,z in side]]
    for x0 in(-.058,-.020,.020,.058):                                                          # the quiff: up from the forehead, over and back, all of it leaning to one side; the sides lie on the head
        u=x0/.080;e=1-u*u;gd.append([(x0*1.02,1.722-.010*u*u,.124-.028*u*u),(x0*1.09+.002,1.752,.143-.034*u*u),(x0*1.15+.005,1.790+.008*e,.153-.044*u*u),(x0*1.20+.010,1.814+.032*e,.126-.038*u*u),(x0*1.20+.013,1.816+.034*e,.076-.022*u*u),(x0*1.17+.012,1.804+.024*e,.020),(x0*1.10+.009,1.782+.014*e,-.032),(x0*.98+.006,1.748+.006*e,-.074),(x0*.78+.002,1.708,-.106)])
    gd.append(side)
    S_=Sheet(gd,[0,.20,.40,.60,.80,1.],flip=1);print('quiff',np.round(S_.N[36,20],2));V,T,U=S_.under(0,1,.0,.9,.010,18,14);b.parts.append(Part('under',V,T,in_box(hb,U,3,.5,N),W=hw(V)))
    for i,(q,d,t0,t1,h) in enumerate(((.06,.18,0,.86,.010),(.20,.21,.0,.98,.016),(.36,.22,.0,.90,.020),(.52,.22,.0,1.0,.021),(.685,.22,.0,.92,.019),(.835,.20,.0,.99,.015),(.945,.17,.0,.84,.010))):H(S_.curl(q,d,t0,t1,h,20,9,.02,i+30,deep=.006,root=.62,taper=.55,full=1.2,ridge=.10,point=.04),.24)
    for i in range(10):q=(i+.5)/10;H(S_.lock(q+.03*hg.normal(),.10,.02+.05*hg.random(),.55+.30*hg.random(),.0065,13,5,.05,i+60,.013+.003*(i%2),root=.25,fly=.004*(i%3),point=.10,back=.6),.10)
else:
    # white hair brushed back from a high forehead, full over the ears; a trimmed beard with a moustache
    strand_box(A,R,hb,((.36,.35,.36),(.68,.67,.66),(.92,.91,.89)),rng,.55,.42);strand_box(A,R,TB,((.38,.37,.37),(.70,.69,.67),(.92,.91,.89)),rng,.60,.45)
    n=0;hg=np.random.default_rng(4);hd_=Head(WX,AT);mv=lambda P:np.array(P,float)
    def H(q,w=.15,name='strand'):
        global n;V,T,U=q;b.parts.append(Part(name,V,T,in_box(hb,U,n,w,N),W=hw(V)));n+=1
    def side(s):
        return [hd_.on([(.109*s,1.636,.060),(.120*s,1.650,.044),(.125*s,1.655,.010),(.122*s,1.634,-.030),(.106*s,1.596,-.064),(.082*s,1.566,-.086),(.060*s,1.548,-.094)],[.003,.012,.017,.019,.018,.016,.020]),
          hd_.on([(.101*s,1.691,.079),(.113*s,1.713,.060),(.120*s,1.722,.012),(.117*s,1.706,-.032),(.098*s,1.668,-.074),(.066*s,1.615,-.104),(.044*s,1.560,-.102)],[.003,.016,.021,.022,.021,.019,.022]),
          hd_.on([(.085*s,1.723,.096),(.098*s,1.757,.088),(.108*s,1.782,.024),(.103*s,1.766,-.030),(.082*s,1.720,-.078),(.052*s,1.645,-.112),(.031*s,1.566,-.106)],[.003,.020,.024,.024,.022,.020,.022])]
    mid_=[hd_.on([(x0*.95,1.742-.006*(x0/.06)**2,.116-.020*(x0/.06)**2),(x0*1.04+.003,1.778,.116-.018*(x0/.06)**2),(x0*1.14+.006,1.808,.070),(x0*1.14+.006,1.812,.010),(x0*1.06+.004,1.778,-.056),(x0*.8,1.690,-.110),(x0*.42,1.568,-.108)],[.003,.024+.008*(1-(x0/.06)**2),.030+.006*(1-(x0/.06)**2),.028,.024,.021,.022]) for x0 in(-.058,-.020,.020,.058)]
    S_=Sheet(side(-1)+mid_+side(1)[::-1],[0,.11,.22,.34,.45,.55,.66,.78,.89,1.],flip=1,n=110);print('hair',np.round(S_.N[55,20],2));V,T,U=S_.under(0,1,.0,.97,.007,28,15,both=False);b.parts.append(Part('under',V,T,in_box(hb,U,3,.6,N),W=hw(V)))
    m=13
    for i in range(m):q=(i+.5)/m;H(S_.curl(q,1.62/m*(1-.12*(i in(0,m-1))),0,.94+.05*np.sin(i*2.2),.0105+.002*np.sin(i*1.7+1),18,8,.012,i+30,deep=.004,root=.66,taper=.66,full=1.3,ridge=.10,point=.05),.24)
    for i in range(16):q=(i+.5)/16;H(S_.lock(q+.012*hg.normal(),.055,.02+.16*hg.random(),.50+.36*hg.random(),.0040,11,5,.022,i+60,.0072+.0012*(i%2),root=.2,fly=-.0065,point=.10),.10)
    # beard: a soft body on the chin and jaw, locks combed down over it, all of it goes with the jaw
    um=D['head_uv0'][D['head_loop']].mean(1);out_=~((1-um[:,1]>.775)&((um[:,0]<.36)|(um[:,0]>.64)));Hh=X0['head'];BD=lambda X:beardk(abs(X[:,0]),X[:,1],X[:,2])*sm(.034,.042,X[:,2]);X,Y,n2,t_,k,DD=shell(Hh,hv,hT[hk&out_],BD,{m:HD['head'][m] for m in MOODS})
    h=(.0085+.0020*sm(1.52,1.48,X[:,1]))*k-.0012;p=Part('beard',Y+n2*h[:,None],t_,in_box(TB,np.c_[np.clip(X[:,0]*4+.5,0,1),np.clip((1.62-X[:,1])*6,0,1)],0,None,N),W=whead(X),D=DD,head=True);p.DN={m:0*DD[m] for m in MOODS};b.parts.append(simplify(p,.24));body_=b.parts[-1]
    to=cKDTree(Hh);lip_=lambda V:V
    def fw(P):d,i=to.query(P,6);w=1/(d+1e-3)**2;w/=w.sum(1,keepdims=True);return P+((hv-Hh)[i]*w[...,None]).sum(1)
    bw_=lambda V,V0:near(V,hv,whead(Hh),8);sk_=(Hh[:,2]>.0)&(Hh[:,1]<1.66);k9=0
    def tuft(P,w,th,s,seed):
        global k9
        V,T,U=tress(P,w,th,8,6,out=(0,1.56,.02),taper=(.12,.0),groove=.10,ridges=2,seed=seed);W=bw_(V,None);W/=W.sum(1,keepdims=True);p=Part('beard',V,T,in_box(TB,U,k9,.26,N),W=W,D=near_moves(V,hv[sk_],{m:HD['head'][m][sk_] for m in MOODS},MOODS),head=True);p.DN={m:np.zeros_like(V) for m in MOODS};b.parts.append(p);k9+=1
    bg=np.random.default_rng(12)
    for s in(1,-1):
        for i,(x,y0,z,len_,w) in enumerate(((.106,1.606,.048,.072,.0095),(.103,1.588,.062,.080,.0105),(.097,1.560,.074,.078,.0110),(.086,1.545,.092,.076,.0110),(.072,1.538,.110,.072,.0110),(.056,1.534,.124,.064,.0105),(.098,1.540,.062,.066,.0100),(.080,1.524,.090,.062,.0105),(.062,1.514,.110,.058,.0105),(.044,1.505,.126,.054,.0105),(.026,1.504,.137,.052,.0105),(.009,1.503,.142,.052,.0100),(.070,1.494,.092,.050,.0100),(.050,1.488,.112,.048,.0100),(.030,1.484,.127,.046,.0100),(.012,1.482,.133,.046,.0095),(.0,1.512,.146,.066,.0125))):
            if x==0 and s<0:continue
            q=np.linspace(0,1,6);len_=len_*bg.uniform(.85,1.12);bend=bg.normal(0,.004);P=fw(np.stack([s*(x-.014*q*(x>.03)+bend*np.sin(q*2.6)),y0-len_*q,z+.014*q-.006*q*q],1));c0_=1-sm(.026,.044,x);P[:,0]=P[:,0]*(1-c0_)+s*(x-.004*q*(x>0))*c0_;P=hd_.on(P,.0055+.0062*np.sin(np.pi*np.clip(q*.85+.06,0,1))+.0012*(i%2)+.0035*sm(1.52,1.495,y0-.3*len_*q));P[-1]=P[-2]+(P[-2]-P[-3])*1.1+[-s*.002,-.004,.003];tuft(P,w*bg.uniform(.9,1.12),.0046,s,i)
    c_=fw(np.array([[.0015,1.5595,.159],[.016,1.5600,.158],[.030,1.5545,.150],[.043,1.5440,.140],[.053,1.5300,.130],[.058,1.5160,.124]]));c_=hd_.on(c_,[.006,.0075,.0075,.007,.0065,.006]);ta=moustache(skn,np.c_[c_,np.array([[.0050,.0056],[.0088,.0072],[.0092,.0072],[.0080,.0066],[.0058,.0056],[.0028,.0030]])],TB,hw,MOODS,(0,1.56,.03),n=7);b.parts+=ta+flip(ta)
for q in b.parts:
    if not all(np.isfinite(x).all() for x in (q.V,q.N,q.W)):print('NAN',q.name)
shoulders(b.parts,b.P,JK,.78,*path_of(b.parts,16),b.wtorso,b.warm,cols=37,top=.049 if RE else .043,neck=(.112,1.438) if RE else (.082,1.440),whole=TL);fb_=(1575,1492,464,548);weave(A,R,fb_,SW['cloth'][0],rng);cloth(b.parts,b.P,37,JK[0][0],1.442,collar='satin' if RE else 'wool',lapel='satin' if RE else 'wool');fabric(b.parts,b.P,fb_,N,cc('cloth'),('jacket','sleeve','trousers','gusset','collar'))
thin(b.parts,button=.5,shoe=.5,trousers=.6,lining=.6);light(b.parts);ease(b.parts)
for q in b.parts:
    if q.name in('strand','under','cap','beard','tash') and not RE:q.ao=np.clip(.62+.40*q.ao,0,1) if q.name in('beard','tash') else np.clip(.40+.62*q.ao,0,1)
for q in b.parts:
    if q.name in('eyeL','eyeR'):q.ao=np.clip(.72+.3*q.ao,0,1)
cnt={}
for q in b.parts:cnt[q.name]=cnt.get(q.name,0)+len(q.T)
print(cnt);lo=min(q.V[:,1].min() for q in b.parts)
for q in b.parts:q.V=q.V-[0,lo,0]
for k in b.P:b.P[k]=b.P[k]-[0,lo,0]
COL=Image.fromarray((np.clip(A,0,1)*255).astype('u1'));ORM=Image.fromarray((np.clip(R,0,1)*255).astype('u1'));write(OUT,b.parts,b.P,b.F,C['S'],COL,ORM,b.palm,b.extra);COL.resize((900,900)).save(OUT+'.jpg')
