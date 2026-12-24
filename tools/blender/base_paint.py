# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_paint.py: painting skin by place in space (a map from every picture point to the face), cloth and hair strands
from base_kit import *
def posmap(V,T,UV,n):
    """picture n x n with the place in space under every point; UV: tri x 3 x 2, v up"""
    import os,hashlib;keep=os.environ.get('BASE_CACHE');at=keep and keep+'/pos-'+hashlib.md5(np.asarray(V,'f4').tobytes()+np.asarray(T,'i4').tobytes()+np.asarray(UV,'f4').tobytes()).hexdigest()+'.npy'
    if keep and os.path.exists(at):return np.load(at)
    M=np.full((n,n,3),np.nan,np.float32);U=UV*[n,-n]+[0,n]
    for t,u in zip(T,U):
        x0,y0=np.maximum(np.floor(u.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(u.max(0)).astype(int)+1,n)
        if x1<=x0 or y1<=y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);a,b,c=u;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9:continue
        w1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;k=(w1>=-.02)&(w2>=-.02)&(w1+w2<=1.02)
        if k.any():p=V[t[0]]+w1[k][:,None]*(V[t[1]]-V[t[0]])+w2[k][:,None]*(V[t[2]]-V[t[0]]);M[Y[k].astype(int),X[k].astype(int)]=p
    M=grow(M,14)
    if keep:np.save(at,M)
    return M
def grow(M,k):
    """spread the borders outwards so that no gap shows at seams"""
    for _ in range(k):
        h=np.isnan(M[...,0])
        if not h.any():break
        for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
            r=np.roll(M,(dy,dx),(0,1));f=h&~np.isnan(r[...,0]);M[f]=r[f];h&=~f
    return M
class Face:
    """a skin picture A (float) with its place map Q; everything mirrored unless side is given"""
    def __init__(s,A,Q):s.A=A;s.Q=np.nan_to_num(Q,nan=9.);s.x=abs(s.Q[...,0]);s.sx=s.Q[...,0];s.y=s.Q[...,1];s.z=s.Q[...,2]
    def spot(s,c,r,one=False):x=s.sx if one else s.x;return np.exp(-(((x-c[0])/r[0])**2+((s.y-c[1])/r[1])**2+((s.z-c[2])/r[2])**2))
    def mix(s,k,col,a=1):k=np.clip(k*a,0,1)[...,None];s.A=s.A*(1-k)+np.array(col,np.float32)*k
    def mul(s,k,col):k=np.clip(k,0,1)[...,None];s.A=s.A*(1-k*(1-np.array(col,np.float32)))
    def line(s,pts,w,dark=(.72,.60,.58),zmin=.03,one=False,side=0):
        """a crease: polyline in x,y, soft and fading at the ends"""
        t=np.linspace(0,1,len(pts));u=np.linspace(0,1,28);P=np.stack(curve(np.c_[t,np.array(pts,float)],u),1);x=s.sx if one else s.x;b=np.full(s.x.shape,0,np.float32);bx=(x>P[:,0].min()-.02)&(x<P[:,0].max()+.02)&(s.y>P[:,1].min()-.02)&(s.y<P[:,1].max()+.02)&(s.z>zmin)
        X=np.stack([x[bx],s.y[bx]],1);d=((X[:,None]-P[None])**2).sum(-1);i=d.argmin(1);f=np.sin(np.pi*np.clip(u[i],.02,.98))**.5;m=np.sqrt(d.min(1));b[bx]=(np.exp(-(m/w)**2)+.45*np.exp(-(m/(w*3.2))**2))*f;s.mul(b,dark);return b
def strands(h,w,cols,seed=0,wave=1.2,contrast=1.):
    """combed hair, root at the top: cols dark, middle, light"""
    g=np.random.default_rng(seed);x=np.linspace(0,1,w)[None];y=np.linspace(0,1,h)[:,None];v=np.zeros((h,w))
    for k,a in((9,.24),(23,.36),(47,.42),(90,.34),(170,.20)):
        p=g.random(3)*6.28;v+=a*np.sin(2*np.pi*k*x+p[0]+wave*np.sin(2*np.pi*(y*.9+g.random())+p[1])+.5*np.sin(k+y*5))
    v=np.clip(.52+contrast*.42*v/.8+.10*np.sin(y*np.pi)-.34*(1-y)**2.4,0,1)[...,None];c=np.array(cols,float);return np.where(v<.5,c[0]*(1-2*v)+c[1]*2*v,c[1]*(2-2*v)+c[2]*(2*v-1))
def eye(R,iris,ir=.40,pu=.17):
    y,x=np.mgrid[-R:R,-R:R]+.5;r=np.hypot(x,y)/R;th=np.arctan2(y,x);e=np.ones((2*R,2*R,3))*[.955,.945,.93];e*=1-.10*np.clip(r-.55,0,1)[...,None]*[.3,1,1];q=np.clip(r/ir,0,1)
    I=np.array(iris)*((.62+.75*(1-abs(q-.62)))*(.66+.62*sm(-.36,.36,y/R)))[...,None]*(1+.10*np.sin(th*23)[...,None]*(q>.45)[...,None]);k=(1-sm(ir-.02,ir+.012,r))[...,None];e=e*(1-k)+I*k;k=np.exp(-((r-ir+.012)/.022)**2)[...,None]*.75;e=e*(1-k)+np.array(iris)*.16*k;k=(1-sm(pu-.011,pu+.011,r))[...,None];return np.clip(e*(1-k)+np.array([.012,.012,.02])*k,0,1)
def eyeball(c,er,ex,ey,R,n=18,rings=(7,5)):
    a=np.concatenate([np.linspace(0,.75,rings[0]),np.linspace(.95,2.0,rings[1])]);b=np.linspace(0,2*np.pi,n,endpoint=False);V=np.stack([np.outer(np.sin(a),np.cos(b)),np.outer(np.sin(a),np.sin(b)),np.outer(np.cos(a),np.ones(n))],-1);q=np.clip(a[:,None]/1.45,0,1)*R*.97;U=np.stack([ex+q*np.cos(b),ey-q*np.sin(b)],-1).reshape(-1,2)/2048
    V,T=grid(V*er+c,True);T=T if ((V-c)*normals(V,T)).sum()>0 else T[:,::-1];return V,T,U,(V-c)/np.linalg.norm(V-c,axis=1,keepdims=True)
def welded(V,T):
    """normals that ignore cuts in the mesh"""
    _,i=np.unique(np.round(V,5),axis=0,return_inverse=True);i=i.ravel();W=np.zeros((i.max()+1,3));W[i]=V;return normals(W,i[T])[i]
def shell(X,Y,T,mask,D=None,times=1,edge=.03):
    """the patch where mask(X)>edge, split finer so that its border runs smoothly. returns X,Y,normals,T,mask,D"""
    from mathutils.kdtree import KDTree                                                           # points of two meshes that lie on each other become one, or the patch cracks there
    q=np.unique(T);t=KDTree(len(q));[t.insert(X[i],int(i)) for i in q];t.balance();one=np.arange(len(X))
    for i in q:one[i]=min(j for _,j,_d in t.find_range(X[i],.0007))
    T=one[one[T]];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    n=welded(Y,T);k=mask(X);T=T[(k[T]>edge*.3).any(1)];u,i=np.unique(T,return_inverse=True);T=i.reshape(-1,3);X,Y,n=X[u],Y[u],n[u];D={m:d[u] for m,d in (D or {}).items()}
    for _ in range(times):
        e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);q,i=np.unique(e,axis=0,return_inverse=True);i=i.ravel();h=len(T);a,b,c=[i[j*h:(j+1)*h]+len(X) for j in range(3)];md=lambda V:np.concatenate([V,V[q].mean(1)]);bend=(Y[q[:,1]]-Y[q[:,0]]);l=((n[q[:,0]]-n[q[:,1]])*bend).sum(1)[:,None]*-.125;mid=Y[q].mean(1)+l*(n[q].mean(1))
        Y=np.concatenate([Y,mid]);X=md(X);n=md(n);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;D={m:md(d) for m,d in D.items()};T=np.concatenate([np.stack([T[:,0],a,c],1),np.stack([a,T[:,1],b],1),np.stack([c,b,T[:,2]],1),np.stack([a,b,c],1)])
    k=mask(X);T=T[(k[T]>edge).any(1)];u,i=np.unique(T,return_inverse=True);return X[u],Y[u],n[u],i.reshape(-1,3),k[u],{m:d[u] for m,d in D.items()}
