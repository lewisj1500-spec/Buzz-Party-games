# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_wear.py: clothes grown from the wearer's own body. The body becomes a distance field, the garment is a field around it (ease, blouse, skirt),
# one skin from neck to cuff; it is then hung on the body as real cloth, thinned, and the folds it lost go into a normal picture.
# Needs scipy as well as bpy.
from base_kit import *
from base_paint import strands
from scipy.spatial import cKDTree
from scipy import ndimage as nd
import scipy.sparse as sp
def split(T):
    """each triangle in four; returns the pairs of old points that make the new ones"""
    e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);q,i=np.unique(e,axis=0,return_inverse=True);i=i.ravel()+T.max()+1;h=len(T);a,b,c=i[:h],i[h:2*h],i[2*h:]
    return q,np.concatenate([np.stack([T[:,0],a,c],1),np.stack([a,T[:,1],b],1),np.stack([c,b,T[:,2]],1),np.stack([a,b,c],1)])
def finer(V,T,A=(),times=1):
    """smooth subdivision (points move along the normals so that round stays round)"""
    u,i=np.unique(T,return_inverse=True);V=V[u];A=[a[u] for a in A];T=i.reshape(-1,3)
    for _ in range(times):
        n=normals(V,T);q,T=split(T);d=V[q[:,1]]-V[q[:,0]];l=((n[q[:,0]]-n[q[:,1]])*d).sum(1)[:,None]*-.125;V=np.concatenate([V,V[q].mean(1)+l*n[q].mean(1)]);A=[np.concatenate([a,a[q].mean(1)]) for a in A]
    return V,T,A
class Field:
    """numbers on a regular grid in space"""
    def __init__(s,lo,hi,h):s.h=h;s.lo=np.array(lo,float);s.n=np.ceil((np.array(hi)-s.lo)/h).astype(int)+1;s.ax=[s.lo[k]+h*np.arange(s.n[k]) for k in range(3)]
    def pts(s):return np.stack(np.meshgrid(*s.ax,indexing='ij'),-1)
    def at(s,F,V):return nd.map_coordinates(F,((V-s.lo)/s.h).T,order=1,mode='nearest')
    def grad(s,F,V):
        e=np.eye(3)*s.h*.7;g=np.stack([s.at(F,V+d)-s.at(F,V-d) for d in e],1);return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
    def of(s,V,T,times=1,far=.09):
        """distance to a body, inside negative"""
        V,T,_=finer(V,T,(),times);n=normals(V,T);t=cKDTree(V);X=s.pts();P=X.reshape(-1,3);d,i=t.query(P,distance_upper_bound=far,workers=2);ok=np.isfinite(d);r=np.full(len(P),far)
        q=((P[ok]-V[i[ok]])*n[i[ok]]).sum(1);r[ok]=np.sign(q)*np.where(d[ok]<.008,abs(q),d[ok]);F=r.reshape(X.shape[:3])
        # what is far away and enclosed is inside
        out=nd.label(F>far*.98)[0];edge=np.unique(np.concatenate([out[0].ravel(),out[-1].ravel(),out[:,0].ravel(),out[:,-1].ravel(),out[:,:,0].ravel(),out[:,:,-1].ravel()]));F[(out>0)&~np.isin(out,edge)]=-far;return F
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def nets(G_,F,level=0.):
    """the surface F=level as quads of even size"""
    F=F-level;n=np.array(F.shape);c=np.zeros((*(n-1),3));m=np.zeros(n-1,int);S=F<0;E=[]
    for a in range(3):
        s0=[slice(None)]*3;s1=[slice(None)]*3;s0[a]=slice(0,-1);s1[a]=slice(1,None);k=S[tuple(s0)]!=S[tuple(s1)];I=np.argwhere(k);f0=F[tuple(s0)][k];f1=F[tuple(s1)][k];p=I.astype(float);p[:,a]+=f0/(f0-f1);b,d=[x for x in range(3) if x!=a];cs=[]
        for db,dd in((-1,-1),(0,-1),(0,0),(-1,0)):J=I.copy();J[:,b]+=db;J[:,d]+=dd;cs.append(J)
        ok=np.all([(J[:,b]>=0)&(J[:,b]<n[b]-1)&(J[:,d]>=0)&(J[:,d]<n[d]-1) for J in cs],0)
        for J in cs:np.add.at(c,tuple(J[ok].T),p[ok]);np.add.at(m,tuple(J[ok].T),1)
        E.append((np.stack(cs,1)[ok],f0[ok]<0,a))
    ix=np.full(n-1,-1);w=np.argwhere(m>0);ix[tuple(w.T)]=np.arange(len(w));V=c[tuple(w.T)]/m[tuple(w.T)][:,None]*G_.h+G_.lo;Q=[]
    for J,pos,a in E:q=ix[J[...,0],J[...,1],J[...,2]];fl=pos if a!=1 else ~pos;Q.append(np.where(fl[:,None],q,q[:,::-1]))
    return V,np.concatenate(Q)
def tri(Q):return np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]])
def links(n,T):
    """neighbours, each counted once: a row-normalised matrix"""
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);e=np.unique(np.sort(e,1),axis=0);M=sp.coo_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr();return sp.diags(1/np.maximum(np.asarray(M.sum(1)).ravel(),1))@M
def border(T):
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);k,c=np.unique(np.sort(e,1),axis=0,return_counts=True);return np.unique(k[c==1])
def relax(V,T,k=10,a=.5,F=None,keep=None):
    """even out the net without losing the shape; F=(grid,field,level) pulls it back to that surface"""
    M=links(len(V),T);fix=border(T) if keep is None else keep
    for _ in range(k):
        n=normals(V,T);d=M@V-V;d-=(d*n).sum(1)[:,None]*n*(1 if F is None else .7);d[fix]=0;V=V+a*d
        if F:G_,f,l=F;V=V-G_.grad(f,V)*np.clip(G_.at(f,V)-l,-.01,.01)[:,None]
    return V
def clip(V,T,f,A=()):
    """keep f<0, cut exactly along f=0"""
    f=np.where(abs(f)<1e-7,-1e-7,f);s=f<0;c=s[T].sum(1);keep=[T[c==3]];new=[];A=list(A);base=len(V);cr=T[(c==1)|(c==2)]
    e=np.concatenate([cr[:,[0,1]],cr[:,[1,2]],cr[:,[2,0]]]);e=np.unique(np.sort(e[s[e[:,0]]!=s[e[:,1]]],1),axis=0);k=(f[e[:,0]]/(f[e[:,0]]-f[e[:,1]]))[:,None];mix=lambda a:np.concatenate([a,a[e[:,0]]*(1-(k if a.ndim>1 else k[:,0]))+a[e[:,1]]*(k if a.ndim>1 else k[:,0])]);key={(int(a),int(b)):base+i for i,(a,b) in enumerate(e)};g=lambda a,b:key[(min(a,b),max(a,b))]
    for t in cr.tolist():
        q=[s[x] for x in t]
        if sum(q)==1:i=q.index(True);a,b,d=t[i],t[(i+1)%3],t[(i+2)%3];new.append((a,g(a,b),g(a,d)))
        else:i=q.index(False);a,b,d=t[i],t[(i+1)%3],t[(i+2)%3];new+=[(b,d,g(a,b)),(d,g(a,d),g(a,b))]
    T=np.concatenate(keep+[np.array(new,int).reshape(-1,3)]);V=mix(V);A=[mix(a) for a in A];u,i=np.unique(T,return_inverse=True);T=i.reshape(-1,3);V=V[u]
    # tiny edges at the cut are welded
    return V,T,[a[u] for a in A]
def drape(V,T,body,pin,frames=36,grow=0.,mass=.25,stiff=6,bend=.4,shear=4,gap=.003,air=1,gravity=1.,quality=7,seed=0,goal=None,start=None):
    """hang a garment on a body: pin 0-1 per point; grow: how much longer the cloth is than the pattern (number or per point)"""
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.gravity=(0,0,-9.81*gravity);s.frame_start=1;s.frame_end=frames+1;b=lambda X:np.stack([X[:,0],-X[:,2],X[:,1]],1)
    def ob(n,V,T):me=bpy.data.meshes.new(n);me.from_pydata(b(V).tolist(),[],T.tolist());o=bpy.data.objects.new(n,me);s.collection.objects.link(o);return o
    B=ob('body',*body);B.modifiers.new('c','COLLISION');B.collision.thickness_outer=gap;B.collision.thickness_inner=.02;B.collision.cloth_friction=6;B.collision.use_culling=False
    o=ob('cloth',V,T);g=o.vertex_groups.new(name='pin');w=np.round(np.broadcast_to(pin,len(V)),2)
    for x in np.unique(w):
        if x>0:g.add(np.where(w==x)[0].tolist(),float(x),'REPLACE')
    m=o.modifiers.new('c','CLOTH');c=m.settings;c.quality=quality;c.mass=mass;c.tension_stiffness=c.compression_stiffness=stiff;c.shear_stiffness=shear;c.bending_stiffness=bend;c.tension_damping=c.compression_damping=5;c.air_damping=air;c.vertex_group_mass='pin';c.pin_stiffness=1
    if np.ndim(grow)==0:c.shrink_min=-grow
    else:
        q=o.vertex_groups.new(name='grow');r=np.round(np.asarray(grow)/max(np.max(grow),1e-6),2);c.vertex_group_shrink='grow';c.shrink_min=0.;c.shrink_max=-float(np.max(grow))
        for x in np.unique(r):
            if x>0:q.add(np.where(r==x)[0].tolist(),float(x),'REPLACE')
    k=m.collision_settings;k.distance_min=gap;k.collision_quality=3;k.use_self_collision=False;m.point_cache.frame_start=1;m.point_cache.frame_end=frames+1
    for f in range(1,frames+2):s.frame_set(f)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=e.to_mesh();v=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',v);v=v.reshape(-1,3).astype(float);e.to_mesh_clear();return np.stack([v[:,0],v[:,2],-v[:,1]],1)
class Figure:
    """the wearer: the film figure's own body in another build. mesh V,T; arm, leg: how much of a limb each point is (from the film rig)"""
    def __init__(s,V,T,arm,leg,P,build):
        """build: torso(y) -> (width, front, back factors); arm(t 0-1-2: shoulder, elbow, wrist, then the hand) and leg(y) -> thickness; shift, legx: how far arms and legs move out; up: shoulders up"""
        s.T=T;s.arm=arm;s.leg=leg;s.P0={k:np.array(v,float) for k,v in P.items()};s.b=build;A,E,H=(s.P0[k] for k in('armL','foreL','handL'));s.u=(E-A)/np.linalg.norm(E-A);s.v=(H-E)/np.linalg.norm(H-E);s.La=np.linalg.norm(E-A);s.Lf=np.linalg.norm(H-E);s.A,s.E,s.H=A,E,H
        s.V=s.warp(V,arm,leg);s.P={}
        for k,p in s.P0.items():
            a=1. if k[:-1] in('arm','delt','fore','hand','twist','thumb','fingA','fingB') else 0.;l=1. if k[:-1] in('leg','shin','foot') else 0.;s.P[k]=p.copy() if k in('palm','eyeL') else s.axis(p[None],a,l)[0]
    def shiftarm(s,m):return m+np.array([s.b.get('shift',0),s.b.get('up',0),0])
    def axis(s,X,a,l):
        x=np.sign(X[:,:1]);m=X*np.c_[np.where(x==0,1,x),x*0+1,x*0+1]
        if a:m=s.shiftarm(m)
        elif l:m=m+[s.b.get('legx',0),0,0]
        return m*np.c_[np.where(x==0,1,x),x*0+1,x*0+1]
    def warp(s,X,a,l):
        sg=np.where(X[:,0]<0,-1.,1.);m=X*np.c_[sg,sg*0+1,sg*0+1];y=X[:,1];w,f,b=s.b['torso'](y);zc=s.b.get('zc',0.);z=m[:,2]-zc;t=np.stack([m[:,0]*w,y,zc+np.where(z>0,z*f,z*b)],1)
        if 'round' in s.b:t+=s.b['round'](t)
        k=(m-s.E)@(s.u+s.v)/np.linalg.norm(s.u+s.v);e=sm(-.05,.05,k);p1=(m-s.A)@s.u;p2=(m-s.E)@s.v;tt=np.where(k<0,p1/s.La,1+p2/s.Lf);c1=s.A+np.outer(p1,s.u);c2=s.E+np.outer(p2,s.v);c=c1*(1-e[:,None])+c2*e[:,None];r=s.b['arm'](tt)[:,None];q=s.shiftarm(c+(m-c)*r)
        P=s.P0;ky=P['shinL'][1];lx=np.interp(y,[P['footL'][1],ky,P['legL'][1]],[P['footL'][0],P['shinL'][0],P['legL'][0]]);lz=np.interp(y,[P['footL'][1],ky,P['legL'][1]],[P['footL'][2],P['shinL'][2],P['legL'][2]]);rl=s.b['leg'](y);g=np.stack([lx+(m[:,0]-lx)*rl+s.b.get('legx',0),y,lz+(m[:,2]-lz)*rl],1)
        o=t*(1-a-l)[:,None]+q*a[:,None]+g*l[:,None];return o*np.c_[sg,sg*0+1,sg*0+1]
def limb(D,pre):
    """film rig weights summed over bones whose name contains one of these"""
    g=list(D['body_groups']);return np.clip(sum(D['body_w'][:,i] for i,n in enumerate(g) if n.startswith('DEF') and any(p in n for p in pre)),0,1)
# ---------- pictures
def raster(uv,at,n,m=None,fill=0.,pad=6):
    """numbers of the corners (tri x 3 x k) painted into a picture n wide, m high; uv in picture points. pad: the borders grow so that no gap shows at seams"""
    m=m or n;k=at.shape[2];O=np.full((m,n,k),np.nan,np.float32);lo=np.floor(uv.min(1)-.5).astype(int);hi=np.ceil(uv.max(1)+.5).astype(int);sz=(hi-lo).max(1);a,b,c=uv[:,0],uv[:,1],uv[:,2];d=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(b[:,1]-a[:,1]);ok=abs(d)>1e-9;s=4
    while ok.any() and s<=4096:
        J=np.where(ok&(sz<=s)&(sz>(s//2 if s>4 else -1)))[0];g=np.stack(np.meshgrid(np.arange(s+1),np.arange(s+1)),-1).reshape(-1,2)
        for q in np.array_split(J,max(1,len(J)*len(g)//3000000+1)):
            if not len(q):continue
            p=lo[q][:,None]+g[None];x=p[...,0]+.5;y=p[...,1]+.5;A_,B_,C_=a[q][:,None],b[q][:,None],c[q][:,None];w1=((x-A_[...,0])*(C_[...,1]-A_[...,1])-(C_[...,0]-A_[...,0])*(y-A_[...,1]))/d[q][:,None];w2=((B_[...,0]-A_[...,0])*(y-A_[...,1])-(x-A_[...,0])*(B_[...,1]-A_[...,1]))/d[q][:,None];h=(w1>=-.001)&(w2>=-.001)&(w1+w2<=1.001)&(p[...,0]>=0)&(p[...,0]<n)&(p[...,1]>=0)&(p[...,1]<m);i,j=np.nonzero(h);t=q[i];u1,u2=w1[h][:,None],w2[h][:,None];O[p[i,j,1],p[i,j,0]]=at[t,0]*(1-u1-u2)+at[t,1]*u1+at[t,2]*u2
        s*=2
    for _ in range(pad):
        h=np.isnan(O[...,0])
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):r=np.roll(O,(dy,dx),(0,1));f=h&~np.isnan(r[...,0]);O[f]=r[f];h=h&~f
    return O if fill is None else np.where(np.isnan(O),fill,O)
class Atlas:
    """the picture of a person: colour N x N, roughness, relief (normal picture, half the size). Every cloth has fields of its own, so that it can be dyed"""
    def __init__(s,N=2048):s.N=N;s.A=np.full((N,N,3),.12,np.float32);s.R=np.full((N,N,3),[1,.6,0],np.float32);s.M=np.zeros((N//2,N//2,3),np.float32);s.M[...,2]=1;s.C={};s.F={}
    def cells(s,x,y,sw,cols=8,q=30):
        for i,(n,(c,r,m)) in enumerate(sw.items()):a,b=x+(i%cols)*q,y+(i//cols)*q;s.A[b:b+q,a:a+q]=c;s.R[b:b+q,a:a+q]=[1,r,m];s.C[n]=((a+q/2)/s.N,(b+q/2)/s.N);s.F[n]=(a,b,q,q)
    def field(s,n,x,y,w,h):s.F[n]=(x,y,w,h);return s.F[n]
    def uv(s,n,U,edge=6):
        """0-1 in a field -> picture"""
        x,y,w,h=s.F[n];return np.stack([(x+edge+(w-2*edge)*np.clip(U[:,0],0,1))/s.N,(y+edge+(h-2*edge)*np.clip(U[:,1],0,1))/s.N],1)
    def box(s,n):x,y,w,h=s.F[n];return slice(y,y+h),slice(x,x+w)
    def relief(s,box,H,k):
        """heights (in points of the picture) -> the same bumps in the normal picture"""
        x,y,w,h=[v//2 for v in box];H=np.asarray(H,np.float32)[:h*2,:w*2];gx=(np.roll(H,-1,1)-np.roll(H,1,1))/2*k;gy=(np.roll(H,-1,0)-np.roll(H,1,0))/2*k;gx,gy=[g.reshape(h,2,w,2).mean((1,3)) for g in(gx,gy)];n=np.stack([-gx,gy,np.ones_like(gx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);b=s.M[y:y+h,x:x+w];b[...,:2]+=n[...,:2]/n[...,2:]*b[...,2:];b/=np.linalg.norm(b,axis=-1,keepdims=True)
    def pictures(s):q=lambda X:Image.fromarray((np.clip(X,0,1)*255+.5).astype('u1'));return q(s.A),q(s.R),q(s.M*.5+.5)
def bake(at,low,V,T,U,Nh=None,k=1.):
    """what the thin mesh lost: normals of the full mesh (V,T,U) seen in the frame that three.js makes on the thin one"""
    n=at.N//2;Nh=normals(V,T) if Nh is None else Nh;h=raster(U[T]*n,Nh[T],n,fill=None,pad=3);p,t,u=low.V,low.T,low.U;e1,e2=p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]];q1,q2=(u[t[:,1]]-u[t[:,0]])*[1,-1],(u[t[:,2]]-u[t[:,0]])*[1,-1];det=q1[:,0]*q2[:,1]-q2[:,0]*q1[:,1];fn=np.cross(e1,e2);ar=(fn**2).sum(1,keepdims=True)+1e-18
    g1,g2=np.cross(e2,fn)/ar,np.cross(fn,e1)/ar;gu=g1*q1[:,:1]+g2*q2[:,:1];gv=g1*q1[:,1:]+g2*q2[:,1:];m=np.maximum(np.linalg.norm(gu,axis=1),np.linalg.norm(gv,axis=1))[:,None]+1e-12;gu/=m;gv/=m;J=np.concatenate([low.N[t],np.repeat(gu[:,None],3,1),np.repeat(gv[:,None],3,1)],2);L=raster(u[t]*n,J,n,fill=None,pad=3);w=~np.isnan(L[...,0])&~np.isnan(h[...,0]);N_=L[w][:,:3];N_/=np.linalg.norm(N_,axis=1,keepdims=True)+1e-9;a,b=L[w][:,3:6],L[w][:,6:9]
    a=a-(a*N_).sum(1)[:,None]*N_;b=b-(b*N_).sum(1)[:,None]*N_;H=h[w];c=(H*N_).sum(1);H2=H-c[:,None]*N_;aa,bb,ab=(a*a).sum(1),(b*b).sum(1),(a*b).sum(1);ha,hb=(H2*a).sum(1),(H2*b).sum(1);dd=np.maximum(aa*bb-ab*ab,.02);x=(ha*bb-hb*ab)/dd;y=(hb*aa-ha*ab)/dd;r=np.stack([np.clip(x*k,-1.6,1.6),np.clip(y*k,-1.6,1.6),np.maximum(c,.25)],1);at.M[w]=r/np.linalg.norm(r,axis=1,keepdims=True)
def cavity(V,T,steps=((2,1.),(8,.7),(30,.4))):
    """how deep in a fold every point lies: -1 on a crest, 1 in a groove"""
    M=links(len(V),T);n=normals(V,T);X=V.copy();o=np.zeros(len(V));k0=0
    for k,a in steps:
        for _ in range(k-k0):X=X+.6*(M@X-X)
        k0=k;d=((X-V)*n).sum(1);o+=a*np.clip(d/(np.percentile(abs(d),92)+1e-9),-1.4,1.4)
    o=.5*o+.5*(M@o);return np.clip(o/sum(a for _,a in steps),-1.2,1.2)
def noise(rng,h,w,sx,sy):return np.asarray(Image.fromarray((rng.random((max(2,h//sy+1),max(2,w//sx+1)))*255).astype('u1')).resize((w,h),Image.BICUBIC)).astype(np.float32)/255-.5
def charts(tri,uv):
    """pieces of a picture layout: label per triangle; uv tri x 3 x 2"""
    k=np.round(uv.reshape(-1,2)*8192).astype(np.int64);_,i=np.unique(k,axis=0,return_inverse=True);i=i.reshape(-1,3);n=i.max()+1;e=np.concatenate([i[:,[0,1]],i[:,[1,2]]]);from scipy.sparse.csgraph import connected_components as cc;return cc(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),False)[1][i[:,0]]
def near(V,Vs,As,k=6):
    """numbers carried over from the nearest points of another mesh"""
    d,i=cKDTree(Vs).query(V,k);w=1/(d*d+1e-7);w/=w.sum(1,keepdims=True);return (As[i]*(w if As.ndim==1 else w[...,None])).sum(1)
def soften(V,T,a,k=12):
    M=links(len(V),T)
    for _ in range(k):a=.5*a+.5*(M@a)
    return a
def weld(V,T,*A):
    """one point where place and picture agree"""
    k=np.round(np.concatenate([V*2e5]+[(a if a.ndim>1 else a[:,None])*2e5 for a in A[:1]],1)).astype(np.int64);_,i,j=np.unique(k,axis=0,return_index=True,return_inverse=True);j=j.ravel();T=j[T];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,2]!=T[:,0])];return (V[i],T,*[a[i] for a in A])
def pieces(V,T,cuts,A=()):
    """cut along several lines f=0; returns [(sign pattern, V, T, A)]"""
    out=[((),V,T,list(A)+list(cuts))];n=len(A)
    for c in range(len(cuts)):
        nx=[]
        for sg,v,t,a in out:
            f=a[n+c]
            for s,g in((-1,f),(1,-f)):
                if (g[t]<0).any():v2,t2,a2=clip(v,t,g,a);nx.append((sg+(s,),v2,t2,a2)) if len(t2) else None
        out=nx
    return [(g,v,t,a[:n]) for g,v,t,a in out]
def hem(V,T,N,U,W,pick,thick=.004,deep=.014,off=None):
    """cloth turned in along the open edges where pick(V) holds"""
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);_,i=np.unique(np.round(V,6),axis=0,return_inverse=True);i=i.ravel();s=np.sort(i[e],1);k,j,c=np.unique(s,axis=0,return_inverse=True,return_counts=True);e=e[(c[j.ravel()]==1)];e=e[pick(V[e[:,0]])&pick(V[e[:,1]])]
    if not len(e):return V,T,N,U,W
    u,x=np.unique(e,return_inverse=True);x=x.reshape(-1,2);d=np.zeros((len(V),3));op=np.zeros((i.max()+1,3));c=np.zeros(i.max()+1);cen=V[T].mean(1)
    for q in range(3):np.add.at(op,i[T[:,q]],cen-V[T[:,q]]);np.add.at(c,i[T[:,q]],1)
    d=(op/c[:,None])[i][u];n=N[u];d-=(d*n).sum(1)[:,None]*n;d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;p=V[u];m=len(V);r=len(u);R=[p-n*thick*.15-d*thick*.35,p-n*thick*.85-d*thick*.35,p-n*thick+d*.001,p-n*thick*1.05+d*deep];NN=[(n-d*1.2),(-n*.4-d),(-n),(-n)];X=[V];Y=[N];Z=[];prev=u[x]
    for a,(q,z) in enumerate(zip(R,NN)):cur=m+a*r+x;Z.append(np.concatenate([np.stack([prev[:,1],prev[:,0],cur[:,0]],1),np.stack([prev[:,1],cur[:,0],cur[:,1]],1)]));prev=cur;X.append(q);Y.append(z/np.linalg.norm(z,axis=1,keepdims=True))
    return np.concatenate(X),np.concatenate([T]+Z),np.concatenate(Y),np.concatenate([U]+[U[u]]*4),np.concatenate([W]+[W[u]]*4)
def loop(V,T,pick,c,n=48,smooth=4,plane=(0,2)):
    """the open edge of a garment near pick(V) as an even curve round the point c, from the back over the wearer's right to the back"""
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);k,q=np.unique(np.sort(e,1),axis=0,return_counts=True);i=np.unique(k[q==1]);i=i[pick(V[i])];d=V[i]-c;a=np.arctan2(d[:,plane[0]],d[:,plane[1]]);o=np.argsort(a);a,i=a[o],i[o];g=np.linspace(-np.pi,np.pi,n,endpoint=False);P=np.stack([np.interp(g,np.r_[a-2*np.pi,a,a+2*np.pi],np.tile(V[i][:,x],3)) for x in range(3)],1)
    for _ in range(smooth):P=.5*P+.25*(np.roll(P,1,0)+np.roll(P,-1,0))
    return g,P
def band(P,O,H,sec,closed=False,taper=0):
    """a strip with a section: P points, O outward and H upward directions, sec [[out, up]..]; taper: how many points at each end get lower"""
    k=np.ones(len(P))
    if taper:x=np.minimum(np.arange(len(P)),np.arange(len(P))[::-1]);k=sm(-.6,taper,x)
    g=np.stack([P+O*a*(.4+.6*k)[:,None]+H*c*k[:,None] for a,c in sec],1);V,T=grid(g,False) if not closed else grid(np.concatenate([g,g[:1]]));N_=normals(V,T);c=np.repeat(g.mean(1),len(sec),0) if not closed else np.repeat(np.concatenate([g,g[:1]]).mean(1),len(sec),0);T=T if ((V-c)*N_).sum()>0 else T[:,::-1];r=len(V)//len(sec);U=np.stack([np.repeat(np.linspace(0,1,r),len(sec)),np.tile(np.linspace(0,1,len(sec)),r)],1);return V,T,U
class Cling:
    """finds the worn cloth again by its place before it was hung: at([x,y], side z) -> place and direction"""
    def __init__(s,V0,V1,N_,pick=None):k=np.ones(len(V0),bool) if pick is None else pick;s.t=cKDTree(V0[k][:,:2]);s.V=V1[k];s.N=N_[k]
    def at(s,P,off=0.,k=5):d,i=s.t.query(np.asarray(P,float)[:,:2],k);w=1/(d+1e-4);w/=w.sum(1,keepdims=True);n=(s.N[i]*w[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True);return (s.V[i]*w[...,None]).sum(1)+n*off,n
def strip(P,N_,w,h=.002,flat=True):
    """a flat tape along P on a surface with normals N_: w wide, h thick"""
    d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;x=np.cross(d,N_);x/=np.linalg.norm(x,axis=1,keepdims=True);w=np.broadcast_to(w,len(P))[:,None];g=np.stack([P-x*w*.5-N_*h*.6,P-x*w*.46+N_*h*.8,P+N_*h,P+x*w*.46+N_*h*.8,P+x*w*.5-N_*h*.6],1);V,T=grid(g);T=T if (normals(V,T)*np.repeat(N_,5,0)).sum()>0 else T[:,::-1];L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];return V,T,np.stack([np.tile(np.linspace(0,1,5),len(P)),np.repeat(L/L[-1],5)],1)
# ---------- hair
def tress(path,width,thick,rows=18,n=10,out=(0,1.5,0),taper=(.35,.0),groove=.12,ridges=3,seed=0,flat=None,cap=True,side=None):
    """one lock of combed hair: thicker in the middle of its width, ridged; taper: how wide at root and tip (0 = pointed, 1 = cut blunt); side: fixed direction it lies on"""
    p=np.array(path,float);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];t/=t[-1];u=np.linspace(0,1,rows);P=np.stack(curve(np.c_[t,p],u),1);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;w=np.interp(u,np.linspace(0,1,len(width)),width) if np.ndim(width) else np.full(rows,width);h=np.interp(u,np.linspace(0,1,len(thick)),thick) if np.ndim(thick) else np.full(rows,thick)
    k=np.sqrt(np.clip(1-((.45-u)/.45).clip(0)**2*(1-taper[0]**2),0,1))*np.sqrt(np.clip(1-((u-.45)/.55).clip(0)**2.6*(1-max(taper[1],.03)**2),0,1));th=np.linspace(0,2*np.pi,n,endpoint=False);c,s=np.cos(th),np.sin(th);o=np.array(out,float);R=[];r=None
    for i,(q,a) in enumerate(zip(P,d)):
        r1=(q-o if side is None else np.array(side,float));r1=r1-a*(r1@a);r1/=np.linalg.norm(r1)+1e-9;r=r1 if r is None else r*.4+r1*.6;r=r-a*(r@a);r/=np.linalg.norm(r)+1e-9;x=np.cross(a,r);g=1+groove*np.cos(ridges*np.pi*c+seed*1.7+u[i]*1.2)*(s>-.1);R.append(q+x*(c*w[i]*k[i])[:,None]+r*(s*h[i]*(k[i]**.6)*np.where(s>0,1,.6)*g)[:,None])
    V,T=grid(np.array(R),True);m=len(V);V=np.concatenate([V,P[[0,-1]]]);i=np.arange(n);j=np.roll(i,-1);e=(rows-1)*n;T=np.concatenate([T,np.stack([np.full(n,m),j,i],1),np.stack([np.full(n,m+1),i+e,j+e],1)])
    if ((V[:m]-np.repeat(P,n,0))*normals(V,T)[:m]).sum()<0:T=T[:,::-1]
    U=np.stack([np.tile(.5+.5*c*np.where(s>=0,1,.98),rows),np.repeat(u,n)],1);return V,T,np.concatenate([U,[[.5,0],[.5,1]]])
def onto(f,F,P,lift,to=1.):
    """bring points to the surface F=lift of a field"""
    P=np.array(P,float)
    for _ in range(6):P=P-f.grad(F,P)*((f.at(F,P)-lift)*to)[:,None]
    return P
def comb(f,F,start,aim,lift,n=14,step=.016,bend=(0,0,0),span=.30):
    """a path over the head from start towards aim, lying lift above the scalp"""
    aim=np.array(aim,float);p=onto(f,F,[start],lift if np.ndim(lift)==0 else lift[0])[0];o=[p];bend=np.array(bend,float)
    for i in range(1,400):
        L=lift if np.ndim(lift)==0 else np.interp(i*step,np.linspace(0,span,len(lift)),lift);d=aim-p;l=np.linalg.norm(d)
        if l<step*1.2:break
        g=f.grad(F,p[None])[0];d=d/l+bend*max(0,1-i*step/.15);d=d-g*(d@g);nd_=np.linalg.norm(d)
        if nd_<1e-3:break
        p=onto(f,F,[p+d/nd_*step],L)[0];o.append(p)
    return np.array(o+[aim]) if len(o)>1 else None
def strand_field(at,name,cols,rng,rough=.42,wave=.9,contrast=.8,k=1.3):
    """combed hair, root at the top, with the relief of its strands"""
    x,y,w,h=at.F[name];sd=int(rng.integers(1000));c=strands(h,w,cols,sd,wave,contrast);fine=noise(rng,h,w,2,90)+.7*noise(rng,h,w,5,160);at.A[y:y+h,x:x+w]=np.clip(c*(1+.30*fine[...,None]),0,1);at.R[y:y+h,x:x+w]=np.stack([np.ones((h,w)),np.clip(rough+.10*fine,.2,1),np.zeros((h,w))],-1);l=c.mean(-1);l=(l-l.min())/(np.ptp(l)+1e-6);at.relief((x,y,w,h),l*2.6+fine*2.2,k)
def braid(C,A_,B_,r,turns,rows,n=9,side=(1,0,0),phase=0.):
    """three strands over a path C: returns three meshes with (u,v)"""
    t=np.linspace(0,1,len(C));u=np.linspace(0,1,rows);P=np.stack(curve(np.c_[t,np.array(C,float)],u),1);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);x=np.array(side,float)-d*(d@np.array(side,float))[:,None];x/=np.linalg.norm(x,axis=1,keepdims=True);z=np.cross(d,x);out=[];sc=np.interp(u,[0,.06,.75,1],[.72,1,.88,.62])[:,None]
    for i in range(3):
        q=2*np.pi*(turns*u+i/3)+phase;p=P+x*(A_*np.sin(q))[:,None]*sc+z*(B_*np.sin(2*q))[:,None]*sc;e=np.gradient(p,axis=0);e/=np.linalg.norm(e,axis=1,keepdims=True);f=z-e*(z*e).sum(1)[:,None];f/=np.linalg.norm(f,axis=1,keepdims=True);g=np.cross(e,f);th=np.linspace(0,2*np.pi,n,endpoint=False);R=p[:,None]+(g[:,None]*np.cos(th)[None,:,None]*r[0]+f[:,None]*np.sin(th)[None,:,None]*r[1])*sc[:,None];V,T=grid(R,True)
        if ((V-np.repeat(p,n,0))*normals(V,T)).sum()<0:T=T[:,::-1]
        out.append((V,T,np.stack([np.tile(.5+.5*np.cos(th),rows),(np.repeat(u,n)*turns*.5+i*.21)%1.*.0+np.repeat(u,n)],1)))
    return out
