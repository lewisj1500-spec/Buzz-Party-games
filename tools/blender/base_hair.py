# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_hair.py: hair of contestants 0 to 4 and the host. Locks lie on a surface (a distance field), every lock is a smooth flat tube that keeps its points,
# strands are painted along the way the hair runs; brows and moustaches are bundles of small locks that ride on the skin in every expression.
import sys,os
sys.path+=[p for p in os.environ.get('BASE_PY','').split(':') if p and p not in sys.path]
from base_wear import *
from base_tailor import simplify
def blur2(x,r):return nd.gaussian_filter(x,r,mode='nearest')
def flow_of(L,mask,s0=1.2,s1=6.,far=26.):
    """which way painted strands run: unit steps in picture points (x right, y down); weak places ask their neighbours"""
    m=mask.astype(float);L=np.where(mask,L,0);g=blur2(L,s0)/np.maximum(blur2(m,s0),.05);gx,gy=np.gradient(g,axis=1),np.gradient(g,axis=0);e=nd.binary_erosion(mask,iterations=4);gx,gy=gx*e,gy*e
    f=lambda r:(blur2(gx*gx-gy*gy,r),blur2(2*gx*gy,r));a,b=f(s1);c,d=f(far);k=np.hypot(c,d).mean()*.15;a,b=a+c*.25,b+d*.25;t=.5*np.arctan2(b,a)+np.pi/2;return np.cos(t),np.sin(t)
def lic(dx,dy,rng,L=30,grains=((0.,1.),(1.6,1.4),(3.5,1.2)),step=1.):
    """noise smeared along the flow: strands. mean 0, spread about 1"""
    h,w=dx.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);c2,s2=dx*dx-dy*dy,2*dx*dy;o=np.zeros((h,w),np.float32)
    N=[]
    for s,a in grains:n=rng.normal(size=(h,w)).astype(np.float32);n=blur2(n,s) if s else n;N.append((n/n.std(),a))
    for sg in(1,-1):
        x,y=xx.copy(),yy.copy();ux,uy=dx*sg,dy*sg
        for i in range(L):
            for n,a in N:o+=a*nd.map_coordinates(n,[y,x],order=1,mode='nearest')*(1-i/L)
            x=x+ux*step;y=y+uy*step;a_=nd.map_coordinates(c2,[y,x],order=1,mode='nearest');b_=nd.map_coordinates(s2,[y,x],order=1,mode='nearest');t=.5*np.arctan2(b_,a_);vx,vy=np.cos(t),np.sin(t);q=np.sign(vx*ux+vy*uy);q[q==0]=1;ux,uy=vx*q,vy*q
    o-=blur2(o,14);return o/np.maximum(np.sqrt(blur2(o*o,20)),1e-6)
def tones(v,cols):
    """dark, middle, light by v 0-1"""
    v=np.clip(v,0,1)[...,None];c=np.array(cols,float);return np.where(v<.5,c[0]*(1-2*v)+c[1]*2*v,c[1]*(2-2*v)+c[2]*(2*v-1))
def way(dx,dy):
    """the flow as red and blue of the roughness picture: twice the angle to the picture's upright, so that both ends of a strand are alike. Read in src/scene/cast/skin.js"""
    t=2*np.arctan2(dx,dy);return .5+.5*np.cos(t),.55+.45*np.sin(t)
def strand_box(A,R,box,cols,rng,rough=.5,contrast=.8,wave=.6,streak=.22):
    """combed hair in a piece of the picture, root at the top: fine strands that come and go along their length"""
    x,y,w,h=box;g=np.random.default_rng(int(rng.integers(1e6)));u=np.arange(w)[None];v=np.zeros((h,w),np.float32)
    for q,a in((1.2,.95),(2.4,1.),(5.,.65),(13.,.45)):
        n=g.normal(size=(h+80,w+40));n=nd.gaussian_filter(n,(max(30.,q*16),q*.55))[40:-40,20:-20];v+=a*n/n.std()
    v/=v.std();f=nd.gaussian_filter(g.normal(size=(h,w)),(22,.8));f/=f.std();t=np.linspace(0,1,h)[:,None];v=.52+contrast*.20*v+streak*.35*f*.6-.24*(1-t)**3;A[y:y+h,x:x+w]=tones(v,cols);R[y:y+h,x:x+w]=np.stack([np.ones((h,w)),np.clip(rough+.06*f,.2,1),np.zeros((h,w))],-1)
def in_box(box,U,k=0,wide=None,N=2048,edge=5):
    """0-1 in a strand box; wide: each lock k takes another slice of that width, so that no two are alike"""
    x,y,w,h=box;u=np.clip(U[:,0],0,1)
    if wide:u=(k*.381966)%1*(1-wide)+wide*u
    return np.stack([(x+edge+(w-2*edge)*u)/N,(y+edge+(h-2*edge)*np.clip(U[:,1],0,1))/N],1)
class Skin:
    """living skin with small hair on it. X, N: rest; D: how every expression moves it"""
    def __init__(s,X,N_,D,zmin=.06):k=X[:,2]>zmin;s.X=X[k];s.N=N_[k];s.D={m:d[k] for m,d in D.items()};s.t=cKDTree(s.X);s.p=cKDTree(s.X[:,:2])
    def z(s,P,X=None,k=5):
        """height of the skin in front of the places x,y"""
        X=s.X if X is None else X;t=s.p if X is s.X else cKDTree(X[:,:2]);d,i=t.query(np.asarray(P)[:,:2],k);w=1/(d+4e-4)**2;w/=w.sum(1,keepdims=True);return (X[i,2]*w).sum(1)
    def ride(s,C,moods,deg=4,half=.004,off=.0008,lifted=True):
        """hair along the line C (one side of the face) moves in one smooth piece and never sinks into the skin: returns f(V) -> {mood: movement}"""
        a=abs(C[:,0]);d,i=s.t.query(C,6);w=1/(d+1e-3)**2;w/=w.sum(1,keepdims=True);lo,hi=a.min(),a.max();u=lambda x:np.clip((abs(x)-lo)/(hi-lo),-.05,1.05);z0=s.z(C);out={}
        for m in moods:
            f=[np.polyfit(u(C[:,0]),(s.D[m][i]*w[...,None]).sum(1)[:,k],deg) for k in range(3)];P=C+np.stack([np.polyval(q,u(C[:,0])) for q in f],1);L=np.zeros(len(C))
            if lifted:
                Y=s.X+s.D[m]
                for h in(-half,0,half):L=np.maximum(L,s.z(P+[0,h,0],Y)-s.z(C+[0,h,0])-(P[:,2]-C[:,2]))
                L=nd.gaussian_filter1d(nd.maximum_filter1d(np.clip(L,0,.02),3,mode='nearest'),1.2,mode='nearest')
            out[m]=(f,L)
        o=np.argsort(a);return lambda V:{m:np.stack([np.polyval(q,u(V[:,0])) for q in f],1)+np.interp(abs(V[:,0]),a[o],L[o])[:,None]*[0,0,1] for m,(f,L) in out.items()}
def small(name,V,T,U,ride,W,moods):
    p=Part(name,V,T,U,W=W,D=ride(V),head=True);p.DN={m:np.zeros_like(V) for m in moods};return p
def eyebrow(skin,line,box,W,moods,out,name='brow',thick=.0042,tufts=8,seed=0,lean=.5,rise=.0012,soft=False):
    """one eyebrow: line [[x,y,half height]..] from the nose outwards; a flat body with small tufts that lie across it and make its edge"""
    g=np.random.default_rng(seed);L=np.array(line,float);t=np.linspace(0,1,len(L));u=np.linspace(0,1,16);x,y,h=curve(np.c_[t,L],u);C=np.stack([x,y,x*0],1);C[:,2]=skin.z(C)+rise;C[:,2]=nd.gaussian_filter1d(C[:,2],1.2,mode='nearest');f=skin.ride(C,moods,half=float(h.max())*.7);o=[]
    at=lambda s,e:np.stack([np.interp(s,u,C[:,k]) for k in range(3)],-1)+np.outer(e*np.interp(s,u,h),[0,1,0])
    V,T,U=tress(C[1:-1],h[1:-1]*.86,np.full(14,thick)*np.r_[.7,np.ones(9),.9,.75,.6,.5],12,8,out=out,taper=(.32 if soft else .50,.0),groove=.06,ridges=2,seed=seed);o.append(small(name,V,T,in_box(box,U,seed,.5),f,W(V),moods))
    for i in range(tufts):
        a=(.05 if soft else -.02)+(.73 if soft else .80)*i/(tufts-1);b_=a+.27+.07*g.random();up=1-1.5*sm(.35,.85,a);q=np.linspace(0,1,5);e=(-.62*up+(1.62*up+.10*g.normal())*q**.8*lean*1.5) if up>0 else (.70*(1-q)-.15*q);s=np.clip(a+(b_-a)*q,-.04,1.05);P=at(s,e);P[:,2]+=thick*(.62-.35*q);w=np.interp(np.clip(a+.1,0,1),u,h)*(.46+.08*g.random())
        V,T,U=tress(P,w,thick*.62,6,6,out=out,taper=(.12 if soft else .55,.0),groove=.0,ridges=2);o.append(small(name,V,T,in_box(box,U,i+3,.3),f,W(V),moods))
    return o
def moustache(skin,mid,box,W,moods,out,name='tash',n=9,seed=1,tip=.0022,body=.80):
    """one half of a moustache: mid [[x,y,z,radius up, radius out]..] from under the nose to the tip"""
    g=np.random.default_rng(seed);L=np.array(mid,float);t=np.linspace(0,1,len(L));u=np.linspace(0,1,18);M=np.stack(curve(np.c_[t,L],u),1);C=M[:,:3];f=skin.ride(C,moods,deg=2,lifted=False);o=[];at=lambda s:np.stack([np.interp(s,u,M[:,k]) for k in range(5)],-1)
    V,T,U=tress(C,M[:,3]*body,M[:,4]*body,13,9,out=out,taper=(.45,.0),groove=.05,ridges=2);o.append(small(name,V,T,in_box(box,U,0,.5),f,W(V),moods))
    for i in range(n):
        e=1-2*(i+.5)/n;e=np.sign(e)*abs(e)**.8;a=(.10*g.random()+.07*(1-e))*(.5+(i%2));b_=np.clip(.70+.34*g.random()-(.18*abs(e)),.5,1.03);q=np.linspace(0,1,7);m=at(a+(b_-a)*q);k=np.sqrt(max(0,1-e*e));fl=1+.18*sm(.6,1,q)
        P=m[:,:3]+np.stack([0*q,e*m[:,3]*.72*fl+tip*sm(.7,1,q)*(.5-g.random()),k*m[:,4]*.55+.0008],1);V,T,U=tress(P,.0002+m[:,3]*(.40+.08*g.random()),.0002+m[:,4]*.42,9,7,out=out,taper=(.42,.0),groove=.08,ridges=2,seed=i);o.append(small(name,V,T,in_box(box,U,i+1,.32),f,W(V),moods))
    return o
def flip(parts):
    """the same on the other side"""
    o=[]
    for p in parts:
        q=Part(p.name,p.V*[-1,1,1],p.T[:,::-1],p.U,W=p.W.copy(),D={m:d*[-1,1,1] for m,d in p.D.items()} if p.D else None,head=p.head);q.DN={m:d*[-1,1,1] for m,d in p.DN.items()} if p.D else None
        for n,i in IX.items():
            if n.endswith('L'):k=IX[n[:-1]+'R'];q.W[:,[i,k]]=q.W[:,[k,i]]
        o.append(q)
    return o
def onlid(h,L,off,r=.0035):
    """what brings the lashes L in front of the closed lids of the head piece h"""
    V,T,_=finer(h.V+h.D['blink'],h.T,(),3);n=normals(V,T);k=(n[:,2]>.15)&(V[:,2]>.08);V=V[k];z=np.array([V[i,2].max() if len(i) else -1 for i in cKDTree(V[:,:2]).query_ball_point(L[:,:2],r)]);o=np.zeros_like(L);o[:,2]=np.clip(z+off-L[:,2],0,.012);return o
def lidline(X,N_,T,D,eye,er,W,moods,uv,r=.0013,skip=None,name='lid',off=.0009,span=(.25,2.75)):
    """a thin dark edge on the upper lids: closed eyes read as closed. X,N,T,D: the skin of the head and how it moves"""
    out=[];sf=lambda A:.5*A+.25*(np.r_[A[:1],A[:-1]]+np.r_[A[1:],A[-1:]]);ok=np.ones(len(X),bool) if skip is None else ~skip;F_,FT,_=finer(X+D['blink'],T,(),2);n_=normals(F_,FT);k_=(n_[:,2]>.15)&(F_[:,2]>eye[2]);F_=F_[k_];ft=cKDTree(F_[:,:2])
    for s in(1,-1):
        q=X-eye*[s,1,1];w=np.linalg.norm(q,axis=1)/er;k=np.where((w>.96)&(w<1.08)&(q[:,2]>.22*er)&(q[:,1]>-.12*er)&ok)[0];a=np.arctan2(q[k,1]+.35*er,q[k,0]*s);z=[]
        for lo in np.linspace(*span,14):
            c=k[abs(a-lo)<.12]
            if len(c):z.append(c[np.argmin(np.linalg.norm(q[c][:,:2]+[0,.35*er],axis=1))])
        z=np.array(list(dict.fromkeys(z)));C=sf(X[z]);n=sf(N_[z]);n/=np.linalg.norm(n,axis=1,keepdims=True);t=np.linspace(0,1,len(z));t2=np.linspace(0,1,16);up=lambda A:np.stack(curve(np.c_[t,A],t2),1);R=r*np.sin(np.pi*np.clip(t2*.86+.09,0,1))**.7;V,T_=tube(up(C+n*off),np.stack([R,R],1),5,up=(0,0,1));o=np.repeat(np.arange(16),5);DD={m:up(sf(D[m][z]))[o] for m in moods}
        L=V+DD['blink'];zz=np.array([F_[i,2].max() if len(i) else -1 for i in ft.query_ball_point(L[:,:2],.0035)]);DD['blink']=DD['blink']+np.c_[0*zz,0*zz,np.clip(zz+off-L[:,2],0,.012)]
        p=Part(name,V,T_,np.repeat([uv],len(V),0),W=W(V),D=DD,head=True);p.DN={m:np.zeros_like(V) for m in moods};out.append(p)
    return out
# ---------- a head of hair as sheets: guides from root to tip, everything between them flows along. Locks are strips of the sheet, raised in the middle, so neighbours can never gape or cross
class Sheet:
    def __init__(s,guides,at,n=72,m=72,flip=1):
        """guides: polylines [[x,y,z]..] root to tip, at: their places 0-1 across the sheet; flip: which side is outside"""
        t=np.linspace(0,1,m);G_=[]
        for g in guides:
            g=np.array(g,float);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(g,axis=0),axis=1))];P=np.stack(curve(np.c_[l/l[-1],g],np.linspace(0,1,200)),1)
            for _ in range(3):P[1:-1]=.5*P[1:-1]+.25*(P[:-2]+P[2:])
            P=nd.gaussian_filter1d(P,5,axis=0,mode='nearest');P[0]=g[0];l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];G_.append(np.stack([np.interp(t,l/l[-1],P[:,k]) for k in range(3)],1))
        G_=np.array(G_);u=np.linspace(0,1,n);s.P=np.stack([np.stack(curve(np.c_[at,G_[:,j]],u),1) for j in range(m)],1);s.P=nd.gaussian_filter1d(s.P,1.5,axis=0,mode='nearest');a,b=np.gradient(s.P,axis=0),np.gradient(s.P,axis=1);N_=np.cross(a,b)*flip;s.N=nd.gaussian_filter(N_/(np.linalg.norm(N_,axis=-1,keepdims=True)+1e-9),(1.5,1.5,0),mode='nearest');s.N/=np.linalg.norm(s.N,axis=-1,keepdims=True)+1e-9;s.n,s.m,s.flip=n,m,flip
    def at(s,S,T):
        """places and outward directions; a little beyond the edges it runs on straight"""
        S,T=np.asarray(S,float),np.asarray(T,float);S0,T0=np.clip(S,0,1),np.clip(T,0,1);c=[S0*(s.n-1),T0*(s.m-1)];f=lambda A:np.stack([nd.map_coordinates(A[...,k],c,order=1,mode='nearest') for k in range(3)],-1);P,N_=f(s.P),f(s.N);h=.02
        if (S!=S0).any():P=P+(P-np.stack([nd.map_coordinates(s.P[...,k],[np.clip(S0-np.sign(S-S0)*h,0,1)*(s.n-1),c[1]],order=1) for k in range(3)],-1))*(abs(S-S0)/h)[...,None]
        if (T!=T0).any():P=P+(P-np.stack([nd.map_coordinates(s.P[...,k],[c[0],np.clip(T0-h,0,1)*(s.m-1)],order=1) for k in range(3)],-1))*((T-T0)/h)[...,None]
        return P,N_/(np.linalg.norm(N_,axis=-1,keepdims=True)+1e-9)
    def lock(s,s0,ds,t0=0.,t1=1.,h=.008,rows=18,cols=7,sway=0.,seed=0,layer=0.,point=.05,root=.7,ridge=.0007,tuck=.004,start=.0,fly=0.,back=.0):
        """one lock: s0 middle, ds width (both across the sheet), h how thick, point: how wide the tip is, sway: how far it wanders sideways, fly: how far the tip lifts off, back: from where on it is seen from behind as well (0: never)"""
        g=np.random.default_rng(seed);u=1-(1-np.linspace(0,1,rows))**1.18;t=t0+(t1-t0)*u;e=(root+(1-root)*sm(0,.22,u))*np.where(u>.62,np.sqrt(np.clip(1-((u-.62)/.38)**2.2*(1-point**2),0,1)),1);c=np.sign(np.linspace(-1,1,cols))*abs(np.linspace(-1,1,cols))**.85;p=g.random()*6.28;m=s0+sway*np.sin(u*3.4+p)*u;S=m[:,None]+c[None]*ds*.5*e[:,None];P,N_=s.at(S,np.repeat(t[:,None],cols,1))
        up=(sm(-.02,.16,u)*(1-start)+start)*(1-.55*sm(.7,1,u));H=h*up[:,None]*np.clip(1-c[None]**2,0,1)**.62+ridge*np.cos(3*np.pi*c[None]+p+u[:,None]*2)*(1-c[None]**2)+layer*up[:,None]-tuck*(abs(c[None])>.99);H=H+(fly*sm(.45,1.05,u)**1.6)[:,None];X=P+N_*H[...,None];V,T=grid(X);n=normals(V,T)
        if (n*N_.reshape(-1,3)).sum()<0:T=T[:,::-1]
        U=np.stack([np.tile(.5+.5*c,rows),np.repeat(t0+(t1-t0)*u if t0>.05 else u,cols)],1)
        if back:
            r0=int(rows*back);B=np.stack([X[r0:,0],X[r0:,cols//2]-N_[r0:,cols//2]*(h*.75*up[r0:]+.0012)[:,None],X[r0:,-1]],1);W_,F_=grid(B);F_=F_ if (normals(W_,F_)*np.repeat(N_[r0:,cols//2],3,0)).sum()<0 else F_[:,::-1];U=np.concatenate([U,np.stack([np.tile([.2,.5,.8],rows-r0),np.repeat(u[r0:],3)],1)]);T=np.concatenate([T,F_+len(V)]);V=np.concatenate([V,W_])
        return V,T,U
    def curl(s,s0,ds,t0=0.,t1=1.,h=.012,rows=17,n=9,sway=0.,seed=0,point=.04,root=.3,deep=.004,ridge=.06,low=.75,taper=.40,full=1.):
        """one closed, thick lock along the sheet that ends in one soft tip"""
        g=np.random.default_rng(seed);u=np.linspace(0,1,rows);u=.5*u+.5*(1-(1-u)**1.5);t=t0+(t1-t0)*u;e=(root+(1-root)*sm(0,.34,u))*np.where(u>taper,np.clip(1-((u-taper)/(1-taper))**(1.7*full)*(1-point),0,1)**(1/full**1.5),1);th=np.linspace(0,2*np.pi,n,endpoint=False);c,q=np.cos(th),np.sin(th);p=g.random()*6.28;m=s0+sway*np.sin(u*3.+p)*u;P,N_=s.at(m[:,None]+c[None]*ds*.5*e[:,None],np.repeat(t[:,None],n,1));H=h*(.35+.65*sm(0,.4,u))*np.where(u>.55,np.clip(1-((u-.55)/.45)**2*(1-point),0,1)**.8,1);R=P+N_*((np.where(q>0,q,q*low)*(1+ridge*np.cos(3*np.pi*c+p)*(q>0)))[None]*H[:,None]-deep*(1-sm(0,.45,u))[:,None])[...,None]
        V,T=grid(R,True);C=R.mean(1);k=len(V);V=np.concatenate([V,C[-1:]+(C[-1:]-C[-2:-1])*.35]);i=(rows-1)*n+np.arange(n);e_=np.stack([np.roll(i,-1),i,np.full(n,k)],1);n_=normals(V,T);T=T if ((V[:k]-np.repeat(C,n,0))*n_[:k]).sum()>0 else T[:,::-1];f=np.cross(V[e_[:,1]]-V[e_[:,0]],V[e_[:,2]]-V[e_[:,0]]);T=np.concatenate([T,e_ if (f*(V[i]-C[-1])).sum()>0 else e_[:,::-1]])
        return V,T,np.concatenate([np.stack([np.tile(.5+.5*c,rows),np.repeat(t,n)],1),[[.5,1.]]])
    def under(s,a=0.,b=1.,t0=0.,t1=.9,deep=.004,cols=20,rows=14,both=True,rag=0.,seed=0):
        """the hair below the locks, seen from both sides"""
        S,T=np.meshgrid(np.linspace(a,b,cols),np.linspace(0,1,rows));e=t1-rag*np.random.default_rng(seed).random(cols);T=t0+(e-t0)[None]*T;P,N_=s.at(S,T);V,F_=grid(P-N_*deep);F_=F_ if (normals(V,F_)*N_.reshape(-1,3)).sum()>0 else F_[:,::-1];U=np.stack([S.ravel(),T.ravel()],1);k=len(V)
        return (np.concatenate([V,V-N_.reshape(-1,3)*.0015]),np.concatenate([F_,F_[:,::-1]+k]),np.concatenate([U,U])) if both else (V,F_,U)
# ---------- a round head of curls: soft clumps, each wound like a snail
class Curls:
    """c0, ra: middle and radii of the round head of hair; hairline(z): lowest height of the hair by depth; head: V,T of the skin"""
    def __init__(s,c0,ra,hairline,head,rng,n=140,size=(.024,.038),h=.0068,inner=.115,small=.0165,step=.0285):
        s.c0,s.ra=np.array(c0,float),np.array(ra,float);s.f=f=Field(s.c0-s.ra-.035,s.c0+s.ra+.030,h);s.H=f.of(*head,times=1,far=.06);X=f.pts();i=np.arange(n)+.5;y=1-2*i/n;ph=i*2.39996;r=np.sqrt(1-y*y);d=np.stack([r*np.cos(ph),y,r*np.sin(ph)],1)+rng.normal(0,.030,(n,3));d/=np.linalg.norm(d,axis=1,keepdims=True);R=rng.uniform(*size,n);P=s.c0+d*s.ra-d*R[:,None]*rng.uniform(.45,.80,n)[:,None]
        R=R*(1-.25*sm(.05,.0,P[:,1]-hairline(P[:,2])));k=(P[:,1]>hairline(P[:,2])+R*.72)&(f.at(s.H,P)>-R*.9);P,R=P[k],R[k];L=[]
        for a in np.linspace(0,np.pi,150):                                                       # a row of small ones on the skin along the hairline
            t=np.linspace(.05,.17,90);q=np.stack([t*np.sin(a),0*t,t*np.cos(a)],1);q[:,1]=hairline(q[:,2]);o=(f.at(s.H,q)<0)&(q[:,0]<inner)
            if o.any():L.append(q[np.nonzero(o)[0].max()])
        L=np.array(L);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))];m=int(l[-1]/step);u=(np.arange(m)+.5)/m*l[-1];L=np.stack([np.interp(u,l,L[:,j]) for j in range(3)],1);L=np.concatenate([L,L*[-1,1,1]]);e=small*rng.uniform(.85,1.2,len(L));L[:,1]+=rng.normal(0,.0025,len(L));P=np.concatenate([P,L]);R=np.r_[R,e]
        s.P,s.R=P,R;s.D=(P-s.c0)/s.ra;s.D/=np.linalg.norm(s.D,axis=1,keepdims=True);s.A=R*1.0/.150;s.S=np.where(rng.random(len(P))<.5,1,-1);s.K=rng.random(len(P))
        q=X-s.c0;l=np.linalg.norm(q/s.ra,axis=-1);F=(l-.76)*np.linalg.norm(q,axis=-1)/np.maximum(l,1e-6);F=smax(F,hairline(X[...,2])+.012-X[...,1],.012);g=.0027;w=np.exp(-F/g)*.35+np.exp(-smax(s.H-.0075,hairline(X[...,2])+.004-X[...,1],.004)/g)*(X[...,1]>1.40)
        for c,r,o in zip(P,R,s.D):                                                                # a little flatter than balls, and leaning
            v=X-c;z=v@o;w=w+np.exp(-(np.sqrt((v*v).sum(-1)+.55*z*z)-r)/g)
        s.F=np.clip(-g*np.log(np.maximum(w,1e-30)),-.03,.03);s.top=.92*np.pi
    def mesh(s,ratio):
        V,Q=nets(s.f,s.F);T=tri(Q);V=relax(V,T,4,.5,(s.f,s.F,0.));k=(s.f.at(s.H,V)[T]>-.005).any(1);T=T[k];u,i=np.unique(T,return_inverse=True);V,T=V[u],i.reshape(-1,3);p=simplify(Part('curl',V,T,np.zeros((len(V),2)),N=normals(V,T),W=np.zeros((len(V),1))),ratio);V,T=p.V,p.T;_,a,b_=np.unique(np.round(V*1e5).astype(int),axis=0,return_index=True,return_inverse=True);V=V[a];T=b_.ravel()[T];return V,T,s.f.grad(s.F,V)
    def look(s,D_):
        d=np.arccos(np.clip(D_@s.D.T,-1,1))/s.A[None];k=d.argmin(1);return d,k,d[np.arange(len(D_)),k]
    def paint(s,A,R,box,cols,rng,salt=None,rough=.32):
        """strands wound round every clump, dark between them; salt(D): how much grey"""
        x,y,w,h=box;v,u=np.mgrid[0:h,0:w]+.5;fi=(u/w*1.02-.51)*2*np.pi;th=v/h*s.top;st,ct,sf,cf=np.sin(th),np.cos(th),np.sin(fi),np.cos(fi);D_=np.stack([st*sf,ct,st*cf],-1).reshape(-1,3);tone=np.zeros(len(D_));dx,dy=np.zeros(len(D_)),np.zeros(len(D_));own=np.zeros(len(D_));et=np.stack([ct*sf,-st,ct*cf],-1).reshape(-1,3);ep=np.stack([cf,0*cf,-sf],-1).reshape(-1,3);S_=np.maximum(st.ravel(),.05)
        for o in range(0,len(D_),50000):
            c=slice(o,o+50000);d,k,e=s.look(D_[c]);g=np.partition(d,1,axis=1)[:,1]-e;r=D_[c]-s.D[k];r-=D_[c]*(r*D_[c]).sum(1)[:,None];r/=np.linalg.norm(r,axis=1,keepdims=True)+1e-9;t=np.cross(D_[c],r)*s.S[k][:,None];a=.62;q=t*np.cos(a)+r*np.sin(a);dx[c]=(q*ep[c]).sum(1)/S_[c]*w/(1.02*2*np.pi);dy[c]=(q*et[c]).sum(1)*h/s.top;an=np.arctan2((r*ep[c]).sum(1),(r*et[c]).sum(1));coil=.5+.5*np.cos(2*np.pi*e*2.3-s.S[k]*an*1.+s.K[k]*6.28);tone[c]=(.24+.46*coil**1.4-.08*e+.10*(s.K[k]-.5))*(.40+.60*sm(-.01,.24,g));own[c]=s.K[k]
        l=np.hypot(dx,dy)+1e-9;dx,dy=(dx/l).reshape(h,w),(dy/l).reshape(h,w);n=lic(dx,dy,rng,36,((0.,1.),(.9,1.3),(1.7,.7)));tone=tone.reshape(h,w)+.13*n;P_=tones(tone,cols)
        if salt is not None:g=(salt(D_).reshape(h,w)*sm(-.2,1.1,n+.8*own.reshape(h,w)))[...,None];P_=P_*(1-g)+np.array([.62,.60,.59])*np.clip(.25+1.1*tone,0,1)[...,None]*g
        a,b_=way(dx,dy);A[y:y+h,x:x+w]=P_;R[y:y+h,x:x+w]=np.stack([a,np.full((h,w),rough),b_],-1)
    def uv(s,V,T,N_,box,N=2048):
        """places in the picture; cut open behind"""
        x,y,w,h=box;d=(V-s.c0)/s.ra;d/=np.linalg.norm(d,axis=1,keepdims=True);f=np.arctan2(d[:,0],d[:,2])/(2*np.pi);t=np.arccos(np.clip(d[:,1],-1,1))/s.top;ft=f[T];wrap=(ft.max(1)-ft.min(1))>.5;g=ft+np.where(wrap[:,None]&(ft<0),1,0);key=np.stack([T.ravel(),np.round(g.ravel()*1e5).astype(int)],1);q,i,j=np.unique(key,axis=0,return_index=True,return_inverse=True);v=T.ravel()[i];u=g.ravel()[i];U=np.stack([(x+w*np.clip((u+.51)/1.02,0,1))/N,(y+h*np.clip(t[v],0,1))/N],1);return V[v],j.reshape(-1,3),U,N_[v]
class Head:
    """the skin of a head to lay hair on"""
    def __init__(s,V,T,h=.008):s.f=Field(V.min(0)-.045,V.max(0)+.045,h);s.F=s.f.of(V,T,times=1,far=.05)
    def on(s,pts,lift):
        """polyline [[x,y,z]..] brought to the heights lift above the skin"""
        P=np.array(pts,float);L=np.broadcast_to(lift,len(P));return onto(s.f,s.F,P,L)
def near_moves(V,X,D,moods,k=14):
    """hair goes with the skin X next to it"""
    d,i=cKDTree(X).query(V,k);w=1/(d+.004)**2;w/=w.sum(1,keepdims=True);return {m:(D[m][i]*w[...,None]).sum(1) for m in moods}
