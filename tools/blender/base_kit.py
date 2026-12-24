# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_kit.py: shared tools that turn a film rig snapshot (npz) into a game person: tailoring on rings, soft weights, light in the folds, GLB
import numpy as np,json,struct,io
from PIL import Image,ImageDraw,ImageFilter
def sm(a,b,x):t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
def G(v):return np.stack([v[:,0],v[:,2],-v[:,1]],1).astype(float)   # Blender -> game axes
def normals(p,t):
    f=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);n=np.zeros_like(p)
    for i in range(3):np.add.at(n,t[:,i],f)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
class Part:
    def __init__(s,name,V,T,U=None,sw=None,W=None,D=None,head=False,N=None):
        s.name=name;s.V=np.asarray(V,float);s.T=np.asarray(T,int);s.N=normals(s.V,s.T) if N is None else N;s.U=U;s.sw=sw;s.W=W;s.D=D;s.head=head
def grid(P,closed=False,flip=False):
    """rows x cols x 3 -> V,T"""
    r,c=P.shape[:2];i=np.arange(r*c).reshape(r,c);j=np.concatenate([i,i[:,:1]],1) if closed else i
    a,b,d,e=j[:-1,:-1],j[:-1,1:],j[1:,1:],j[1:,:-1];q=np.stack([a,b,d,e],-1).reshape(-1,4);T=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])
    return P.reshape(-1,3),T[:,::-1] if flip else T
def strand(p):
    """hair: which way the strands run at each point, as a byte: the angle round the normal, seen from the frame that leans from straight up (skin.js turns it back). Even over the whole lock, so the shine does not break at the triangles"""
    V,N_,U,T=p.V,p.N/(np.linalg.norm(p.N,axis=1,keepdims=True)+1e-9),p.U,p.T;a,b=V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]];c,d=U[T[:,1]]-U[T[:,0]],U[T[:,2]]-U[T[:,0]];q=c[:,0]*d[:,1]-c[:,1]*d[:,0];t=(b*c[:,:1]-a*d[:,:1])/np.maximum(abs(q),1e-12)[:,None]
    ar=np.linalg.norm(np.cross(a,b),axis=1);t*=(ar/(np.linalg.norm(t,axis=1)+1e-12))[:,None];s=np.zeros_like(V)
    for k in range(3):np.add.at(s,T[:,k],t)
    x,y,z=N_.T;w=1/np.maximum(1+y,.02);A=(s*np.stack([1-x*x*w,-x,-x*z*w],1)).sum(1);B=(s*np.stack([-x*z*w,-z,1-z*z*w],1)).sum(1);return np.round((np.arctan2(B,A)/(2*np.pi)%1)*255).astype('u1')
def join(*a):
    V=[];T=[];o=0
    for v,t in a:V.append(v);T.append(t+o);o+=len(v)
    return np.concatenate(V),np.concatenate(T)
def curve(tab,y):
    """smooth (pchip-like) interpolation of a table [[y,a,b..]]"""
    t=np.array(tab,float);t=t[np.argsort(t[:,0])];x=t[:,0];out=[]
    for k in range(1,t.shape[1]):
        v=t[:,k];h=np.diff(x);d=np.diff(v)/h;m=np.zeros(len(x));m[0],m[-1]=d[0],d[-1]
        for i in range(1,len(x)-1):m[i]=0 if d[i-1]*d[i]<=0 else 2*d[i-1]*d[i]/(d[i-1]+d[i])
        i=np.clip(np.searchsorted(x,y)-1,0,len(x)-2);u=np.clip((y-x[i])/h[i],0,1)
        out.append((1+2*u)*(1-u)**2*v[i]+u*(1-u)**2*h[i]*m[i]+u*u*(3-2*u)*v[i+1]+u*u*(u-1)*h[i]*m[i+1])
    return out
def tube(path,rad,n=18,cap=(False,False),up=(0,0,1),rows=None):
    """path pts, radii (a,b) per point"""
    P=np.array(path,float);R=np.array(rad,float);R=np.stack([R,R],1) if R.ndim==1 else R;d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);out=[];th=np.linspace(0,2*np.pi,n,endpoint=False)
    for p,r,a in zip(P,R,d):
        x=np.cross(a,up);x/=np.linalg.norm(x);y=np.cross(x,a);out.append(p+np.cos(th)[:,None]*x*r[0]+np.sin(th)[:,None]*y*r[1])
    V,T=grid(np.array(out),True);m=len(P)
    for e,c in enumerate(cap):
        if c:
            k=len(V);V=np.concatenate([V,P[[0 if e==0 else -1]]]);i=(0 if e==0 else m-1)*n+np.arange(n);j=np.roll(i,-1);t=np.stack([np.full(n,k),j,i],1);T=np.concatenate([T,t if e==0 else t[:,::-1]])
    # outward
    N=normals(V,T);c=np.repeat(P,n,0);
    if ((V[:len(c)]-c)*N[:len(c)]).sum()<0:T=T[:,::-1]
    return V,T
def ball(c,r,n=12):
    r=np.broadcast_to(r,3);a=np.linspace(0,np.pi,n//2+1);b=np.linspace(0,2*np.pi,n,endpoint=False)
    P=np.stack([np.outer(np.sin(a),np.sin(b)),np.outer(np.cos(a),np.ones(n)),np.outer(np.sin(a),np.cos(b))],-1)*r+np.array(c);V,T=grid(P,True);N=normals(V,T)
    return V,(T if ((V-np.array(c))*N).sum()>0 else T[:,::-1])
def mirror(v,t):return v*[-1,1,1],t[:,::-1]
def rotTo(d):
    """rotation taking -Y to d, shortest way"""
    d=np.array(d,float);d/=np.linalg.norm(d);a=np.array([0,-1.,0]);v=np.cross(a,d);c=a@d;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def quat(M):
    w=np.sqrt(max(0,1+np.trace(M)))/2
    return np.array([(M[2,1]-M[1,2])/(4*w),(M[0,2]-M[2,0])/(4*w),(M[1,0]-M[0,1])/(4*w),w])
NAMES=['hips','spine','chest','neck','head','eyeL','eyeR'];PAR={'hips':None,'spine':'hips','chest':'spine','neck':'chest','head':'neck','eyeL':'head','eyeR':'head'}
for S in 'LR':
    for n,p in(('clav','chest'),('arm','clav'),('delt','clav'),('fore','arm'),('twist','fore'),('hand','fore'),('thumb','hand'),('fingA','hand'),('fingB','fingA'),('idxA','hand'),('idxB','idxA'),('leg','hips'),('shin','leg'),('foot','shin')):NAMES.append(n+S);PAR[n+S]=p+S if p not in('chest','hips') else p
REST={}   # who -> how much of the closed-mouth poses makes the resting face
MOODS=['smile','laugh','sad','shock','think','angry','blink','talk','oh','smug','browl','browr','worry','frown','grinl','grinr','down','purse','squint','wide']   # ten whole expressions, then single muscles for src/scene/cast/face.js
IX={n:i for i,n in enumerate(NAMES)}
def weights(n,**k):
    W=np.zeros((n,len(NAMES)))
    for a,b in k.items():W[:,IX[a]]=b
    return W
import os
def light(parts,rays=int(os.environ.get('BASE_RAYS','40')),far=.22,floor=.42):
    """how open every point is to the light, kept in vertex colours"""
    from mathutils.bvhtree import BVHTree;from mathutils import Vector
    V=np.concatenate([p.V for p in parts]);o=0;T=[]
    for p in parts:T.append(p.T+o);o+=len(p.V)
    T=np.concatenate(T);b=BVHTree.FromPolygons([Vector(v) for v in V],T.tolist());g=np.random.default_rng(3);k=(np.arange(rays)+.5)/rays;ph=np.arange(rays)*2.39996;D=np.stack([np.sqrt(k)*np.cos(ph),np.sqrt(k)*np.sin(ph),np.sqrt(1-k)],1)
    for p in parts:
        a=np.empty(len(p.V))
        for i,(v,n) in enumerate(zip(p.V,p.N)):
            t=np.cross(n,[0,1,0] if abs(n[1])<.9 else [1,0,0]);t/=np.linalg.norm(t);u=np.cross(n,t);w=D@np.stack([t,u,n]);s=Vector(v+n*.0025);h=0.
            for d in w:
                q=b.ray_cast(s,Vector(d),far)[3]
                if q is not None:h+=1-(q/far)*.6
            a[i]=1-h/rays
        # soften over the surface
        for _ in range(2):
            m=np.zeros(len(a));c=np.zeros(len(a))
            for x,y in((0,1),(1,2),(2,0)):np.add.at(m,p.T[:,x],a[p.T[:,y]]);np.add.at(c,p.T[:,x],1)
            a=.5*a+.5*m/np.maximum(c,1)
        p.ao=floor+(1-floor)*np.clip(a,0,1)**.8
class GLB:
    def __init__(s):s.b=bytearray();s.j={'asset':{'version':'2.0','generator':'base_kit.py'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'accessors':[],'bufferViews':[],'materials':[],'textures':[],'images':[],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}]}
    def view(s,d,t=None,st=None):
        while len(s.b)%4:s.b.append(0)
        v={'buffer':0,'byteOffset':len(s.b),'byteLength':len(d)}
        if t:v['target']=t
        if st:v['byteStride']=st
        s.b+=d;s.j['bufferViews'].append(v);return len(s.j['bufferViews'])-1
    def acc(s,a,typ,t=None,norm=False,mm=False,st=None):
        a=np.ascontiguousarray(a);x={'bufferView':s.view(a.tobytes(),t,st),'componentType':{'f4':5126,'u4':5125,'u2':5123,'u1':5121,'i1':5120,'i2':5122}[a.dtype.str[1:]],'count':len(a),'type':typ}
        if norm:x['normalized']=True
        if mm:x['min']=np.atleast_1d(a.min(0))[:3].tolist();x['max']=np.atleast_1d(a.max(0))[:3].tolist()
        s.j['accessors'].append(x);return len(s.j['accessors'])-1
    def image(s,b,mime):s.j['images'].append({'bufferView':s.view(b),'mimeType':mime});s.j['textures'].append({'sampler':0,'source':len(s.j['images'])-1});return len(s.j['textures'])-1
    def save(s,f):
        while len(s.b)%4:s.b.append(0)
        s.j['buffers']=[{'byteLength':len(s.b)}];h=json.dumps(s.j,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
        open(f,'wb').write(struct.pack('<III',0x46546C67,2,28+len(h)+len(s.b))+struct.pack('<II',len(h),0x4E4F534A)+h+struct.pack('<II',len(s.b),0x004E4942)+bytes(s.b))
def jpg(im,q):b=io.BytesIO();im.convert('RGB').save(b,'JPEG',quality=q,subsampling=0,optimize=True);return b.getvalue()
def write(out,parts,P,F,S,col,orm,palm,extra=None,q=88,relief=None):
    """P: joint places in the modelled pose, F: joint directions there, S: size, col/orm/relief: PIL pictures (relief: normal picture, optional)"""
    g=GLB();g.j['extensionsUsed']=g.j['extensionsRequired']=['KHR_mesh_quantization'];N=g.j['nodes']
    for n in NAMES:
        p=PAR[n];r=(P[n]*S if p is None else F[p].T@(P[n]-P[p])*S);N.append({'name':n,'translation':[round(float(x),5) for x in r]})
        if p:N[IX[p]].setdefault('children',[]).append(IX[n])
    IB=[]
    for n in NAMES:M=np.eye(4);M[:3,:3]=F[n];M[:3,3]=P[n]*S;IB.append(np.linalg.inv(M).T)
    g.j['skins']=[{'joints':list(range(len(NAMES))),'inverseBindMatrices':g.acc(np.array(IB,'f4').reshape(-1,16),'MAT4'),'skeleton':0}]
    a=g.image(jpg(col,q),'image/jpeg');b=g.image(jpg(orm.resize((1024,1024),Image.BOX),85),'image/jpeg')
    g.j['materials']=[{'name':'solid','pbrMetallicRoughness':{'baseColorTexture':{'index':a},'metallicRoughnessTexture':{'index':b},'metallicFactor':1,'roughnessFactor':1}}];tot=0;sk=[]
    if relief is not None:g.j['materials'][0]['normalTexture']={'index':g.image(jpg(relief,85),'image/jpeg')}
    for head in(False,True):
        ps=[p for p in parts if p.head==head]
        if not ps:continue
        cat=lambda f:np.concatenate([f(p) for p in ps]);V=cat(lambda p:p.V)*S;Nn=cat(lambda p:p.N);assert np.isfinite(V).all() and np.isfinite(Nn).all(),[p.name for p in ps if not np.isfinite(p.V).all()];W=cat(lambda p:p.W);U=cat(lambda p:p.U);A=cat(lambda p:p.ao);T=[];o=0
        for p in ps:T.append(p.T+o);o+=len(p.V)
        T=np.concatenate(T);tot+=len(T);j=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,j,1);w/=w.sum(1,keepdims=True);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1);j=np.where(w8>0,j,0)
        n8=np.zeros((len(V),4),'i1');n8[:,:3]=np.round(Nn*127);c8=np.full((len(V),4),255,'u1');lin=np.clip(A,0,1);c8[:,0]=np.round(255*lin**.85);c8[:,1]=np.round(255*lin**1.1);c8[:,2]=np.round(255*lin**1.1);c8[:,3]=cat(lambda p:np.full(len(p.V),getattr(p,'kind',0)*32,'u1'));o=0
        for p in ps:
            if getattr(p,'kind',0)==2:c8[o:o+len(p.V),2]=strand(p);c8[o:o+len(p.V),3]=72
            o+=len(p.V)
        at={'POSITION':g.acc(V.astype('f4'),'VEC3',34962,mm=True),'NORMAL':g.acc(n8,'VEC3',34962,True,st=4),'TEXCOORD_0':g.acc(np.round(np.clip(U,0,1)*65535).astype('u2'),'VEC2',34962,True),'COLOR_0':g.acc(c8,'VEC4',34962,True),'JOINTS_0':g.acc(j.astype('u1'),'VEC4',34962),'WEIGHTS_0':g.acc(w8.astype('u1'),'VEC4',34962,True)}
        if relief is None:at['TEXCOORD_1']=g.acc(np.round(np.clip(cat(lambda p:getattr(p,'U1',np.full((len(p.V),2),1.2))),0,2)*32767.5).astype('u2'),'VEC2',34962,True)   # where the common folds lie; whoever brings relief has folds of his own
        pr={'attributes':at,'indices':g.acc(T.astype('u2' if len(V)<65536 else 'u4').ravel(),'SCALAR',34963),'material':0};me={'name':'head' if head else 'body','primitives':[pr]}
        if head:
            sh={}                                                                                # expressions: only the points that move. name: [places u16, moves i16 x 3, turns i8 x 3, how many], unpacked in people.js
            for m in MOODS:
                d=cat(lambda p:p.D[m] if p.D else np.zeros_like(p.V))*S;dn=cat(lambda p:p.DN[m] if p.D else np.zeros_like(p.V));k=np.nonzero((abs(d).max(1)>4e-5)|(abs(dn).max(1)>.03))[0]
                sh[m]=[g.view(k.astype('u2').tobytes()),g.view(np.round(np.clip(d[k],-1,1)*32767).astype('i2').tobytes()),g.view(np.round(np.clip(dn[k],-1,1)*127).astype('i1').tobytes()),len(k)]
            me['extras']={'shapes':sh}
        g.j['meshes'].append(me);N.append({'name':'m_'+me['name'],'mesh':len(g.j['meshes'])-1,'skin':0});sk.append(len(N)-1)
    top=max((p.V[:,1].max() for p in parts))*S;e={'palm':[float(x) for x in palm],'height':float(top)};e.update(extra or {});N.append({'name':'person','children':[0]+sk,'extras':e});g.j['scenes'][0]['nodes']=[len(N)-1];g.save(out);import os;print(out,'triangles',tot,'KB',os.path.getsize(out)//1024,'height %.2f'%top)
