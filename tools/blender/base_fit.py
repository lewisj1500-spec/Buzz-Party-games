# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_fit.py: clothes and weights by place for one wearer, whichever film rig it comes from. fit(...) first says who it is; then:
# mir along around onarm apart: where a place is; worn hung cloth dyed Lying: how cloth moves, hangs and looks; finish: light and file
from base_tailor import *;from base_paint import *;from base_wear import *
QUICK=os.environ.get('QUICK');WIDE=.104;b=at=BV=BT=arm=clavk=rng=OUT=A=R=N=Aj=Ej=Hj=bis=pit=None      # pit: the armpit, where little light gets in
def fit(body,atlas,V,T,arm_,clav_,g,out):
    """body: Body with its joints; V,T: the wearer's own skin; arm_, clav_: how much of the arm and of the shoulder blade every point of it is"""
    global b,at,BV,BT,arm,clavk,rng,OUT,A,R,N,Aj,Ej,Hj,bis
    b,at,BV,BT,arm,clavk,rng,OUT=body,atlas,V,T,arm_,clav_,g,out;A,R,N=at.A,at.R,at.N;Aj,Ej,Hj=b.P['armL'],b.P['foreL'],b.P['handL'];bis=(b.u+b.v)/np.linalg.norm(b.u+b.v)
def simplify(p,ratio,lock=None,plain=False):
    """as in base_tailor.py, with points that must stay"""
    if ratio>=.99:return p
    d=tempfile.mkdtemp()+'/';p.V.astype('f4').tofile(d+'v');(np.concatenate([p.N*.5,p.U],1)*(0 if plain else 1)).astype('f4').tofile(d+'a');p.T.astype('u4').tofile(d+'i');(np.zeros(len(p.V),'u1') if lock is None else lock.astype('u1')).tofile(d+'l');subprocess.run(['node','--input-type=module','-e',SIMP,d,str(len(p.T)*3),'5',str(ratio)],check=True);p.T=np.fromfile(d+'o','u4').reshape(-1,3).astype(int);shutil.rmtree(d);u,i=np.unique(p.T,return_inverse=True);p.T=i.reshape(-1,3)
    for k in('V','N','U','W'):setattr(p,k,getattr(p,k)[u])
    if p.D:p.D={m:x[u] for m,x in p.D.items()};p.DN={m:x[u] for m,x in p.DN.items()}
    return p
def rounder(p):
    """every triangle in four, bent outwards by the normals: gives simplify() something to choose from, so that an outline stays round. Picture, weights and expressions go along"""
    q,T=split(p.T);d=p.V[q[:,1]]-p.V[q[:,0]];l=((p.N[q[:,0]]-p.N[q[:,1]])*d).sum(1)[:,None]*-.125;m=lambda a:np.concatenate([a,a[q].mean(1)]);n=p.N[q].mean(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;V=np.concatenate([p.V,p.V[q].mean(1)+l*n]);N_=np.concatenate([p.N,n]);k=Part(p.name,V,T,m(p.U),W=m(p.W),D={a:m(x) for a,x in p.D.items()} if p.D else None,head=p.head,N=N_)
    if p.D:k.DN={a:m(x) for a,x in p.DN.items()}
    return k
def shutline(h,L,off,r=.0035):
    """what brings the lashes L in front of the closed lids of the head piece h: on closed eyes they lie on the skin, not in it"""
    V,T,_=finer(h.V+h.D['blink'],h.T,(),3);n=normals(V,T);k=(n[:,2]>.15)&(V[:,2]>.08);V=V[k];z=np.array([V[i,2].max() if len(i) else -1 for i in cKDTree(V[:,:2]).query_ball_point(L[:,:2],r)]);o=np.zeros_like(L);o[:,2]=np.clip(z+off-L[:,2],0,.012);return o
# ---------- where a place is on the wearer
def mir(V):return np.stack([abs(V[...,0]),V[...,1],V[...,2]],-1)
def along(m):return np.where((m-Ej)@bis<0,(m-Aj)@b.u/b.La,1+(m-Ej)@b.v/b.Lf)
def around(m):
    """angle about the arm: 0 on the outside, + towards the front"""
    t=np.clip(along(m),-.3,2.6);k=sm(.85,1.15,t)[...,None];c=np.where((t<1)[...,None],Aj+np.clip(t,-.3,1)[...,None]*b.La*b.u,Ej+(np.clip(t,1,2.6)-1)[...,None]*b.Lf*b.v);d=b.u*(1-k)+b.v*k;r=m-c;r=r-(r*d).sum(-1,keepdims=True)*d;e1=np.cross([0,0,1.],d);e1=np.where(e1[...,:1]<0,-e1,e1);e1=e1/np.linalg.norm(e1,axis=-1,keepdims=True);e2=np.cross(d,e1);e2=np.where(e2[...,2:]<0,-e2,e2);return np.arctan2((r*e2).sum(-1),(r*e1).sum(-1)),np.linalg.norm(r,axis=-1)
def onarm(m,wide=None):
    """1 on the sleeve, 0 on the trunk"""
    t=along(m);f=lambda a,c:np.linalg.norm(m-a-np.clip(((m-a)@(c-a))/((c-a)@(c-a)),0,1)[...,None]*(c-a),axis=-1);y=m[...,1];side=(WIDE if wide is None else wide)+.40*np.clip(Aj[1]-.045-y,0,.5);return sm(.0,.10,t)*sm(-.012,.020,m[...,0]-side)
def apart(X,y,low=.075,gap=.0052):
    """where the sleeve ends and the trunk begins, by which of the two is nearer: 0-1 like onarm(), and a field that keeps them apart below the armpit"""
    V,T,(a,)=finer(BV,BT,(arm,),1);P_=X.reshape(-1,3);dA=cKDTree(V[a>.5]).query(P_,distance_upper_bound=.12,workers=2)[0];dT=cKDTree(V[a<.5]).query(P_,distance_upper_bound=.12,workers=2)[0];s_=np.clip(dT,0,.12)-np.clip(dA,0,.12);s_=np.where(dA>.119,-.1,s_).reshape(y.shape);m=mir(X);k=sm(Aj[1]-low-.03,Aj[1]-low+.012,y);o=onarm(m);return o*k+sm(-.012,.012,s_)*(1-k)*sm(-.05,.05,along(m)),np.where((m[...,0]>.05)&(np.minimum(dA,dT).reshape(y.shape)<.10),gap-.5*abs(s_)-.03*k,-.1)
def worn(V,T,a,skirt=False,soft=14,sure=(.22,.45)):
    """weights of cloth: trunk by height, arm along the arm, joined the way the film rig joins them"""
    m=mir(V);a0=near(V,BV,arm,6);cl=near(V,BV,clavk,6);t=along(m);lb=np.asarray(a,float);a=np.where(lb>.5,np.maximum(a0,sm(.02,.30,t)),a0*sm(Aj[1]-.115,Aj[1]-.045,m[:,1]));a=soften(V,T,np.clip(a,0,1),soft);a=np.where(lb>.5,np.maximum(a,sm(*sure,t)),a);y=V[:,1];hy,sy,cy,ny=(b.P[k][1] for k in('hips','spine','chest','neck'));h=1-sm(hy+.05,sy+.05,y);c=sm(cy-.09,cy+.07,y);n=sm(ny-.02,ny+.05,y);W=weights(len(V));W[:,IX['hips']]=h;W[:,IX['chest']]=c*(1-n);W[:,IX['neck']]=n;W[:,IX['spine']]=np.clip(1-h-c,0,1);L=(V[:,0]>0)
    for S_,s_ in(('L',L),('R',~L)):k=np.clip(cl,0,1)*s_*.55*c*(1-n);W[:,IX['clav'+S_]]+=k;W[:,IX['chest']]-=k
    W*=(1-a)[:,None]
    for S_,s_ in(('L',L),('R',~L)):X=b.warm(V,S_);X[:,IX['arm'+S_]]+=X[:,IX['delt'+S_]];X[:,IX['delt'+S_]]=0;W+=X*(a*s_)[:,None]
    for S_ in 'LR':k=W[:,IX['arm'+S_]];r=W[:,IX['chest']]+W[:,IX['clav'+S_]];q=np.minimum(4*k*r,1)*.5;W[:,IX['delt'+S_]]+=(k+r)*q;W[:,IX['arm'+S_]]-=k*q;W[:,IX['chest']]-=W[:,IX['chest']]*q;W[:,IX['clav'+S_]]-=W[:,IX['clav'+S_]]*q
    ly,ky=b.P['legL'][1],b.P['shinL'][1];k=sm(ly+.05,ly-(.13+.14*sm(.0,-.09,V[:,2]) if skirt else .10),y)*(.96 if skirt else 1);w=.11 if skirt else .03;l=sm(-w,w,V[:,0]);kn=sm(ky+.10,ky-.14,y)*(.70 if skirt else 1);H_=W[:,IX['hips']].copy();W[:,IX['hips']]=H_*(1-k)
    for S_,q in(('L',l),('R',1-l)):W[:,IX['leg'+S_]]+=H_*k*q*(1-kn);W[:,IX['shin'+S_]]+=H_*k*q*kn
    return np.clip(W,0,1)/np.clip(W,0,1).sum(1,keepdims=True)
def hung(name,V,T,body,pin,frames,grow,**k):
    """drape(), remembered beside the result, because it takes minutes"""
    import hashlib;h=hashlib.md5(b''.join(np.asarray(x,float).round(5).tobytes() for x in(V,pin,grow,body[0]))+repr((frames,sorted(k.items()))).encode()).hexdigest()[:10];f=OUT+'.%s-%s.npy'%(name,h)
    if os.path.exists(f):return np.load(f)
    W=drape(V,T,body,pin,frames,grow,**k);np.save(f,W);return W
class Lying:
    """things that lie on a surface V,N: at(P, off) keeps their place and moves them to that height above it"""
    def __init__(s,V,N_,pick=None):k=np.ones(len(V),bool) if pick is None else pick;s.V=V[k];s.N=N_[k];s.t=cKDTree(s.V)
    def at(s,P,off=0.,k=8):
        P=np.asarray(P,float);d,i=s.t.query(P,k);w=1/(d+2e-3)**2;w/=w.sum(1,keepdims=True);n=(s.N[i]*w[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True);q=(s.V[i]*w[...,None]).sum(1);return P-n*((P-q)*n).sum(1)[:,None]+n*(off if np.ndim(off)==0 else np.asarray(off)[:,None]),n
def smooth(P,n):P=np.array(P,float);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];return np.stack(curve(np.c_[t/t[-1],P],np.linspace(0,1,n)),1)
def edge(name,on,wear,P,w,sec,field,u0,u1,side=1,ratio=.7,k=6,off=.002):
    """a turned or knitted edge: from the path P outwards by w, lying on the garment on (Lying); sec: how far out (0-1), how high"""
    q,n=on.at(P,off,k);d=np.gradient(q,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);x=np.cross(d,n)*side;w=np.broadcast_to(w,len(P));R=[]
    for a,h in sec:p,_=on.at(q+x*(w*a)[:,None],h,k);R.append(p)
    V,T=grid(np.stack(R,1));f=normals(V,T);T=T if (f*np.repeat(n,len(sec),0)).sum()>0 else T[:,::-1];L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];U=np.stack([np.repeat(u0+(u1-u0)*L/L[-1],len(sec)),np.tile(np.linspace(0,1,len(sec)),len(P))],1);p=Part(name,V,T,at.uv(field,U),W=wear(V));b.parts.append(simplify(p,ratio));return p
def turned(t,dt,r,n,c0=None):
    """a turned-up cuff round the left arm: rings at t+dt (0 shoulder, 1 elbow, 2 wrist) with radius r"""
    d,o,L=(b.u,Aj,b.La) if t<1 else (b.v,Ej,b.Lf);z=0 if t<1 else 1;e1=np.cross(d,[0,0,1.]);e1/=np.linalg.norm(e1);e2=np.cross(d,e1);q=np.linspace(0,2*np.pi,n,endpoint=False);c=np.cos(q)[:,None]*e1+np.sin(q)[:,None]*e2;R=np.stack([o+(t+g-z)*L*d+c*x for g,x in zip(dt,r)]);V,T=grid(R,True);k=n*3+np.arange(n*2);f=((V[k]-np.repeat(R.mean(1),n,0)[k])*normals(V,T)[k]).sum();return V,(T if f>0 else T[:,::-1])
def cloth(name,V,T,N_,U,W,ratio,hi=None,fine=None):
    """thin a finished garment, keep what is lost as relief; fine(V): where the net stays close, because it bends hard there"""
    p=Part(name,V,T,U,W=W,N=N_);k=None
    if fine is not None:p=simplify(p,max(ratio,.34));k=fine(p.V);ratio=min(1.,ratio/max(ratio,.34)+k.mean()*.6)
    p=simplify(p,ratio,k);bake(at,p,*(hi or (V,T,U,N_)));m=np.stack([nd.median_filter(at.M[...,i],5) for i in range(3)],-1);k=np.linalg.norm(at.M-m,axis=-1)>.30;at.M[k]=m[k]/np.maximum(np.linalg.norm(m[k],axis=1,keepdims=True),1e-6);b.parts.append(p);return p
def calm(V,T,U,CV,p,r0=.050,r1=.085):
    """no folds and no relief close to p (the armpit), where the pattern of the cloth is laid too tight"""
    k=raster(U[T]*N,np.linalg.norm(mir(V)-p,axis=1)[T][...,None],N,fill=9.)[...,0];k=sm(r1,r0,k)[...,None];h=k[::2,::2];M=at.M*(1-h)+np.array([0,0,1.])*h;at.M[:]=M/np.linalg.norm(M,axis=-1,keepdims=True);return CV*(1-k[...,0])
def dyed(n,col,rough,cav,twill=.05,sheen=0.,print_=None):
    """cloth in a field: weave, uneven dye, depth of the folds (cav: whole picture), a tone-in-tone print"""
    x,y,w,h=at.F[n];v,u=np.mgrid[0:h,0:w].astype(np.float32);tw=np.sin((u+v)*2*np.pi/4.);c=cav[y:y+h,x:x+w];k=1+twill*tw*.5+.06*(rng.random((h,w))-.5)+.05*noise(rng,h,w,70,90)+.04*noise(rng,h,w,16,16)-.30*np.clip(c,0,1.2)+.13*np.clip(-c,0,1.2)
    if print_ is not None:k=k*(1+print_(u,v))
    A[y:y+h,x:x+w]=np.clip(np.array(col)*k[...,None]+np.clip(k-1,0,1)[...,None]*.10,0,1);R[y:y+h,x:x+w]=np.stack([np.ones((h,w)),np.clip(rough+.08*noise(rng,h,w,30,30)-sheen*np.clip(-c,0,1),.2,1),np.zeros((h,w))],-1);return tw
def sewn(n,lines,w=1.5,dark=.34,stitch=6.5,step=6,relief=2.4):
    """seams in the field n: lines [[u,v]..] (0-1) as grooves; stitch: rows of small stitches so many picture points beside them (0: none, -: only on one side)"""
    from PIL import ImageDraw
    x,y,w_,h_=at.F[n];k=3;g=Image.new('L',(w_*k,h_*k),0);t=Image.new('L',(w_*k,h_*k),0);dg,dt=ImageDraw.Draw(g),ImageDraw.Draw(t)
    for L in lines:
        P=np.array(L,float)*[w_-12,h_-12]+6;l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];m=max(4,int(l[-1]/1.5));q=np.linspace(0,l[-1],m);Q=np.stack([np.interp(q,l,P[:,j]) for j in(0,1)],1);Q=nd.gaussian_filter1d(Q,3,axis=0,mode='nearest');d=np.gradient(Q,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;e=np.stack([-d[:,1],d[:,0]],1);dg.line([tuple(p) for p in Q*k],fill=255,width=max(1,int(w*k)))
        if stitch:
            for s_ in((1,-1) if stitch>0 else (1,)):
                O=Q+e*s_*abs(stitch)
                for a in np.arange(step/2,l[-1]-step/2,step):p=[np.interp([a-step*.30,a+step*.30],q,O[:,j]) for j in(0,1)];dt.line([(p[0][0]*k,p[1][0]*k),(p[0][1]*k,p[1][1]*k)],fill=255,width=max(1,int(1.5*k)))
    f=lambda I,r:np.asarray(I.filter(ImageFilter.GaussianBlur(r*k)).resize((w_,h_),Image.BOX)).astype(np.float32)/255
    G_,T_=f(g,.8),f(t,.35);soft=f(g,3.2);A[y:y+h_,x:x+w_]*=(1-dark*np.clip(G_*1.3,0,1)-.20*np.clip(soft*1.6,0,1)+.24*T_)[...,None];at.relief(at.F[n],-relief*G_-relief*.5*soft+1.3*T_,.9)
def disc(on,p,r,h=.0036,n=14,holes=True):
    """a button at p on the garment on (Lying), turned to its surface"""
    c,q=on.at(np.array([p],float),0.);q=q[0];c=c[0];e1=np.cross([0,1.,0],q);e1/=np.linalg.norm(e1);e2=np.cross(q,e1);a=np.linspace(0,2*np.pi,n,endpoint=False);R_=[c+(np.cos(a)[:,None]*e1+np.sin(a)[:,None]*e2)*r*x+q*h*z for x,z in((.92,-.5),(1.,.45),(.93,.95),(.80,1.),(.68,.70),(.02,.66))];V,T=grid(np.array(R_),True);T=T if (normals(V,T)[n:2*n]*(V[n:2*n]-c)).sum()>0 else T[:,::-1];return V,T
# what things are made of, for src/scene/cast/skin.js
MINE=dict(placket='cotton',jacket='cotton',collar='knit',welt='knit',tee='cotton',trousers='wool',plait='hair',ankle='skin',forearm='skin',legs='satin',dress='cotton',shawl='satin',belt='satin',knot='satin',tail='satin',edge='satin',cuff='satin',vest='knit',vrib='knit',shirt='cotton',shirtcollar='cotton',bow='satin',socks='knit',blazer='wool',lapel='satin',flap='wool',pullover='knit',neck='knit',bowling='cotton',facing='cotton',peak='wool',crown='wool',strap='wool',pants='cotton')
def finish(S,hs_=1.):
    p0=b.P['head'].copy()
    for q in b.parts:
        k=q.W[:,[IX['head'],IX['eyeL'],IX['eyeR']]].sum(1)[:,None];q.V=q.V+(p0-q.V)*(1-hs_)*k
        if q.D:q.D={m:d*hs_ for m,d in q.D.items()}
    for e_ in 'LR':b.P['eye'+e_]=p0+(b.P['eye'+e_]-p0)*hs_
    for q in b.parts:
        if not all(np.isfinite(x).all() for x in (q.V,q.N,q.W,q.U)):print('NAN',q.name)
    small=('button','placket');light([q for q in b.parts if q.name not in small],16 if QUICK else 44)                       # small things on top throw no shade of their own: the thin cloth has no points to end it
    for q in b.parts:
        if q.name in small:q.ao=np.full(len(q.V),.96)
        if q.name=='shirtcollar':q.ao=np.maximum(q.ao,.78)
        if q.name in('jacket','dress','blazer','bowling') and pit is not None:q.ao=q.ao*(1-.42*sm(.085,.020,np.linalg.norm(mir(q.V)-pit,axis=1)))
    for q in b.parts:
        if q.name=='head':q.ao=np.clip(.42+.62*q.ao,0,1)
        if q.name[:4]=='gums' and 'teeth' in at.C and np.allclose(q.U[0],at.C['teeth']):q.ao=np.maximum(q.ao,.84)                                  # measured with the mouth shut, seen when it opens
        if q.name.startswith('eye') and len(q.name)==4:q.ao=np.clip(.72+.3*q.ao,0,1)
        if q.name in('lock','cap','plait','curl'):q.ao=np.clip(.34+.70*q.ao,0,1)
    for q in b.parts:q.kind=KIND[MINE.get(q.name,MADE.get(q.name,'plain'))]
    cnt={}
    for q in b.parts:cnt[q.name]=cnt.get(q.name,0)+len(q.T)
    print(cnt);lo=min(q.V[:,1].min() for q in b.parts)
    for q in b.parts:q.V=q.V-[0,lo,0]
    for k in b.P:b.P[k]=b.P[k]-[0,lo,0]
    col,orm,rel=at.pictures();write(OUT,b.parts,b.P,b.F,S,col,orm,b.palm,b.extra,84,rel);col.resize((1024,1024)).save(OUT+'.jpg');rel.save(OUT+'.n.jpg',quality=90)
