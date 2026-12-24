# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_tailor.py: skeleton, soft weights by place, and clothes cut on rings, for any figure
from base_kit import *
import bpy,subprocess,os,tempfile,shutil
# thinning is done by meshoptimizer: BASE_NODE = folder with node_modules/meshoptimizer (npm i meshoptimizer)
SIMP='''import fs from 'node:fs'; import { createRequire } from 'node:module'; const { MeshoptSimplifier: M } = createRequire(process.env.BASE_NODE + '/')('meshoptimizer'); await M.ready;
const [d, n, k, r] = process.argv.slice(1), f = (x, T) => { const b = fs.readFileSync(d + x); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const i = f('i', Uint32Array), v = f('v', Float32Array), a = f('a', Float32Array), l = f('l', Uint8Array), K = +k; const w = K === 5 ? [1, 1, 1, .5, .5] : new Array(K).fill(1);
const [o] = M.simplifyWithAttributes(i, v, 3, a, K, w, l, Math.floor(i.length * r / 3) * 3, 1, []); fs.writeFileSync(d + 'o', Buffer.from(o.buffer, o.byteOffset, o.byteLength));
'''
def simplify(p,ratio,lock=None):
    """fewer triangles on the same points: picture, weights and expressions stay"""
    if ratio>=.99:return p
    d=tempfile.mkdtemp()+'/';a=np.concatenate([p.N*.5,p.U],1).astype('f4');p.V.astype('f4').tofile(d+'v');a.tofile(d+'a');p.T.astype('u4').tofile(d+'i');(np.zeros(len(p.V),'u1') if lock is None else lock.astype('u1')).tofile(d+'l')
    subprocess.run(['node','--input-type=module','-e',SIMP,d,str(len(p.T)*3),'5',str(ratio)],check=True);p.T=np.fromfile(d+'o','u4').reshape(-1,3).astype(int);shutil.rmtree(d)
    u,i=np.unique(p.T,return_inverse=True);p.T=i.reshape(-1,3)
    for k in('V','N','U','W'):setattr(p,k,getattr(p,k)[u])
    if p.D:p.D={m:x[u] for m,x in p.D.items()};p.DN={m:x[u] for m,x in p.DN.items()}
    return p
def thin(parts,**how):
    """fewer triangles in finished clothes; the open edges, where two pieces meet, keep every point"""
    for p in parts:
        k=how.get(p.name)
        if not k or p.D:continue
        d=tempfile.mkdtemp()+'/';_,i=np.unique(np.round(p.V,5),axis=0,return_inverse=True);i=i.ravel()[p.T];e=np.sort(np.concatenate([i[:,[0,1]],i[:,[1,2]],i[:,[2,0]]]),1);q,c=np.unique(e,axis=0,return_counts=True);rim=np.isin(np.unique(np.round(p.V,5),axis=0,return_inverse=True)[1].ravel(),q[c==1]);U1=getattr(p,'U1',p.U)
        p.V.astype('f4').tofile(d+'v');np.concatenate([p.N*.6,U1],1).astype('f4').tofile(d+'a');p.T.astype('u4').tofile(d+'i');rim.astype('u1').tofile(d+'l');subprocess.run(['node','--input-type=module','-e',SIMP,d,str(len(p.T)*3),'5',str(k)],check=True);p.T=np.fromfile(d+'o','u4').reshape(-1,3).astype(int);shutil.rmtree(d);u,i=np.unique(p.T,return_inverse=True);p.T=i.reshape(-1,3)
        for a in('V','N','U','W','U1','col'):
            v=getattr(p,a,None)
            if v is not None and len(v)>=u.max()+1:setattr(p,a,v[u])
def cut(T,loop,uv,keep):
    T=T[keep];l=loop[keep];key=np.stack([T.ravel(),np.round(uv[l.ravel(),0]*8192),np.round(uv[l.ravel(),1]*8192)],1).astype(np.int64);u,i,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);return T.ravel()[i],inv.reshape(-1,3),uv[l.ravel()[i]]
def facing(V,T,c):
    """turn the triangles outwards, seen from an axis or point c"""
    d=V-np.asarray(c,float);d=d*[1,0,1] if np.ndim(c)==1 and len(c)==3 and c[1]==0 else d;return T if (d*normals(V,T)).sum()>0 else T[:,::-1]
class Body:
    def __init__(s,P):
        P={k:np.array(v,float) for k,v in P.items()};P['idxAL'],P['idxBL']=P['fingAL'].copy(),P['fingBL'].copy();s.P=P;s.parts=[]
        for k in[k for k in P if k.endswith('L')]:P[k[:-1]+'R']=P[k]*[-1,1,1]
        F=s.F={n:np.eye(3) for n in NAMES};F['clavL']=F['deltL']=rz(-.26);F['armL']=rotTo(P['foreL']-P['armL']);F['foreL']=F['twistL']=rotTo(P['handL']-P['foreL']);hd=P['fingAL']-P['handL'];F['handL']=F['idxAL']=F['idxBL']=F['fingAL']=F['fingBL']=F['thumbL']=rotTo(hd);F['legL']=rotTo(P['shinL']-P['legL']);F['shinL']=rotTo(P['footL']-P['shinL']);M=np.diag([-1.,1,1])
        for k in[k for k in F if k.endswith('L')]:F[k[:-1]+'R']=M@F[k]@M
        pn=P.pop('palm') if 'palm' in P else np.array([-1.,0,0]);P.pop('palR',0);pn=pn-hd*(pn@hd)/(hd@hd);pn/=np.linalg.norm(pn);s.palm=F['handL'].T@pn;db=F['armL'].T@F['clavL'];s.extra={'deltL':quat(db).tolist(),'deltR':quat(M@db@M).tolist()}
        A,E,H=P['armL'],P['foreL'],P['handL'];s.u=(E-A)/np.linalg.norm(E-A);s.v=(H-E)/np.linalg.norm(H-E);s.Lf=np.linalg.norm(H-E);s.La=np.linalg.norm(E-A)
    def wtorso(s,V):
        P=s.P;y=V[:,1];hy,sy,cy,ny=(P[k][1] for k in('hips','spine','chest','neck'));h=1-sm(hy+.06,sy+.04,y);c=sm(cy-.09,cy+.06,y);n=sm(ny-.025,ny+.045,y);W=weights(len(V));W[:,IX['hips']]=h;W[:,IX['chest']]=c*(1-n);W[:,IX['neck']]=n;W[:,IX['spine']]=np.clip(1-h-c,0,1);ax,ay=P['armL'][:2];ly=P['legL'][1]
        for S,d in(('L',1),('R',-1)):
            k=sm(ax-.042,ax+.058,V[:,0]*d)*sm(ay-.118,ay-.038,y)*.75;W*=(1-k)[:,None];W[:,IX['delt'+S]]+=k;k=sm(ly+.06,ly-.06,y)*sm(-.02,.10,V[:,0]*d)*.4;W[:,IX['leg'+S]]+=k;W[:,IX['hips']]-=k
        return np.clip(W,0,1)
    def warm(s,V,S='L'):
        P=s.P;m=V*[1 if S=='L' else -1,1,1];A,E=P['armL'],P['foreL'];u,v=s.u,s.v;t=(m-A)@u;k=(m-E)@(u+v)/np.linalg.norm(u+v);e=sm(-.045,.045,k);r=sm(-.03,.115,t);q=(m-E)@v;L=s.Lf;h=sm(L-.014,L+.018,q)*(e>.99);tw=sm(L*.3,L*.8,q)*e
        W=weights(len(V));W[:,IX['delt'+S]]=1-r;W[:,IX['arm'+S]]=r*(1-e);W[:,IX['fore'+S]]=e*(1-tw)*(1-h);W[:,IX['twist'+S]]=e*tw*(1-h);W[:,IX['hand'+S]]=e*h;return W
    def wleg(s,V):
        P=s.P;y=V[:,1];ly,ky,fy=P['legL'][1],P['shinL'][1],P['footL'][1];W=weights(len(V));up=sm(ly-.08,ly+.06,y);sh=sm(ky+.06,ky-.06,y);ft=sm(fy+.02,fy-.03,y);k0=sm(-.03,.03,V[:,0]);W[:,IX['hips']]=up
        for S,k in(('L',k0),('R',1-k0)):W[:,IX['leg'+S]]=(1-up)*(1-sh)*k;W[:,IX['shin'+S]]=(1-up)*sh*(1-ft)*k;W[:,IX['foot'+S]]=(1-up)*sh*ft*k
        return W
    def add(s,name,VT,U,W,**k):
        V,T=VT;U=np.repeat(np.array([U]),len(V),0) if np.ndim(U)==1 else U;p=Part(name,V,T,U,W=W(V) if callable(W) else W,**k);s.parts.append(p);return p
def fingers(X,S,fa,fb,fi):
    """the index finger gets joints of its own, so that somebody can point"""
    r=np.clip(fi/np.maximum(fa+fb,1e-6),0,1);r=sm(.25,.75,r);X[:,IX['fingA'+S]]+=fa*(1-r);X[:,IX['fingB'+S]]+=fb*(1-r);X[:,IX['idxA'+S]]+=fa*r;X[:,IX['idxB'+S]]+=fb*r
def weave(A,R,box,col,rng,rough=.93):
    """a piece of cloth in the picture: twill, uneven dye, soft creases"""
    x,y,w,h=box;v,u=np.mgrid[0:h,0:w].astype(np.float32);f=lambda sx,sy:np.asarray(Image.fromarray((rng.random((max(2,h//sy),max(2,w//sx)))*255).astype('u1')).resize((w,h),Image.BICUBIC)).astype(np.float32)/255-.5
    k=1+.07*f(max(8,w//5),max(8,h//4))+.05*f(max(4,w//12),max(4,h//12));lum=float(np.mean(col));c=np.array(col)[None,None]*k[...,None]+(k[...,None]-1)*.10*min(1,.25/max(lum,.05));A[y:y+h,x:x+w]=np.clip(c,0,1);R[y:y+h,x:x+w]=np.stack([np.ones((h,w)),np.clip(rough+.12*f(30,30),.8,1),np.zeros((h,w))],-1)
def fabric(parts,P,box,N,swatch,names=('jacket','sleeve','trousers','collar')):
    """lay the cloth pieces out on that picture: round the body or limb it is |angle|, downwards it is height"""
    x,y,w,h=box;a=np.array
    for q in parts:
        if q.name not in names or not (abs(q.U-a(swatch)).max(1)<1e-4).all():continue
        V=q.V
        if q.name=='sleeve':
            s=1 if V[:,0].mean()>0 else -1;m=V*[s,1,1];A_,E_,H_=P['armL'],P['foreL'],P['handL'];d=H_-A_;L=np.linalg.norm(d);d=d/L;t=(m-A_)@d;r=m-A_-t[:,None]*d;e=np.cross(d,[0,0,1.]);e/=np.linalg.norm(e);u=abs(np.arctan2(r@np.cross(d,e),r@e))/np.pi;v=(t+.08)/(L+.12)
        elif q.name=='trousers':u=abs(np.arctan2(abs(V[:,0])-P['legL'][0],V[:,2]))/np.pi;v=V[:,1]/1.0
        else:u=abs(np.arctan2(V[:,0],V[:,2]))/np.pi;v=(V[:,1]-.62)/.86
        q.U=np.stack([(x+4+(w-8)*np.clip(u,0,1))/N,(y+4+(h-8)*np.clip(v,0,1))/N],1)
class Tailor:
    """rows of JK: height, half width, front, back; GAP: height, half opening"""
    def __init__(s,b,JK,GAP,p=.78):s.b=b;s.JK=JK;s.GAP=GAP;s.p=p
    def ring(s,y,th,off=0):
        w,f,b=[float(q[0]) for q in curve(s.JK,np.array([y]))];a,c=np.sin(th),np.cos(th);return np.stack([(w+off)*np.sign(a)*abs(a)**s.p,np.full_like(a,y),np.where(c>0,f+off,-(b-off))*np.sign(c)*abs(c)**s.p],-1)
    def start(s,y,more=0):
        w=float(curve(s.JK,np.array([y]))[0][0]);g=float(curve(s.GAP,np.array([y]))[0][0])+more;return np.sign(g)*np.arcsin(min(1,abs(g)/w)**(1/s.p))
    def front(s,y):return float(curve(s.JK,np.array([y]))[1][0])
    def torso(s,uv,lining=None,rows=23,cols=39,hang=.004,rib=None,name='jacket'):
        y0,y1=min(r[0] for r in s.JK),max(r[0] for r in s.JK);ys=np.concatenate([[y0,y0+.008],np.linspace(y0+.025,y1,rows-2)]);out=[]
        for y in ys:
            a=s.start(y);th=a+np.linspace(0,1,cols)*(2*np.pi-2*a);r=s.ring(y,th);r[:,2]+=hang*np.sin(th*5+y*9)*sm(y0+.27,y0+.02,y)*(1-sm(-.5,.2,np.cos(th)))
            if rib is not None:r+=rib(y,th)[:,None]*np.stack([np.sin(th),0*th,np.cos(th)],1)
            i=s.ring(y,np.array([a+.05,a]),-.006);out.append(np.concatenate([i,r,i[::-1]*[-1,1,1]]))
        g=np.array(out);h=g[1:2].copy();h[...,0]*=.95;h[...,2]*=.95;h[...,1]+=.012;V,T=grid(np.concatenate([h,g]));T=facing(V,T,[0,0,.01]);s.b.add(name,(V,T),uv,s.b.wtorso)
        if lining is not None:
            c=V[T].mean(1);k=(c[:,1]<y0+.05)|((c[:,2]>.04)&(abs(c[:,0])<.10)&(c[:,1]<y0+.30));q,i=np.unique(T[k],return_inverse=True);s.b.add('lining',(V[q]*[.965,1,.965],i.reshape(-1,3)[:,::-1]),lining,s.b.wtorso)
    def lapels(s,uv,tab,n=20,off=.0065):
        """tab: height, width of the lapel"""
        ys=np.linspace(min(t[0] for t in tab),min(max(t[0] for t in tab),max(r[0] for r in s.JK)-.008),n);wd=curve(tab,ys)[0];out=[]
        for y,w in zip(ys,wd):
            a0=s.start(y,-.004);k_=float(1-sm(ys[-1]-.066,ys[-1]-.034,y));tt=np.linspace(a0,s.start(y,w),7);r=s.ring(y,tt,.0040+(off-.0040)*k_);r[:,2]+=.004*np.sin(np.linspace(0,np.pi,7))*k_;out.append(np.concatenate([s.ring(y,tt[:1],-.003),r,s.ring(y,tt[-1:]+.01,-.001)]))
        V,T=grid(np.array(out));T=T if normals(V,T)[:,2].mean()>0 else T[:,::-1]
        for q in((V,T),mirror(V,T)):s.b.add('lapel',q,uv,s.b.wtorso)
    def collar(s,uv,high=.024,drop=.020):
        y1=max(r[0] for r in s.JK);out=[];shut=abs(s.start(y1))<.03;j=np.arange(41);en=0 if shut else 1-sm(0,3.2,np.minimum(j,40-j))
        for k,(dy,of) in enumerate(((-.025,.0068),(-.023,.0125),(-.006,.0112),(high-.010,.008),(high,.003),(high-.006,-.005),(-.004,-.006),(-.032,-.0075))):
            y=y1+dy;a=0 if shut else s.start(min(y,y1),-.0065);of=of+((.0066,.0088,.0086,.0052,.0010,-.0016,-.0016,-.0016)[k]-of)*en*np.ones(41);th=np.linspace(a,2*np.pi-a,41);f=np.clip(np.cos(th),0,1);Y=y-f*drop-(.012*(k>2))*f;r=np.concatenate([s.ring(min(y_,y1),th[i:i+1],of[i]) for i,y_ in enumerate(Y)]);r[:,1]=Y;out.append(r)
        V,T=grid(np.array(out));m=slice(41,120);T=T if ((V[m]-[0,y1,0])*normals(V,T)[m]).sum()>0 else T[:,::-1];g=np.array(out);r=len(g)
        for i in (() if shut else (0,-1)):                                                              # both ends are closed, so nobody looks between collar and lapel
            e=g[:,i];t_=np.array([[r-1,k,k+1] for k in range(r-2)]);n=np.cross(e[t_[:,1]]-e[t_[:,0]],e[t_[:,2]]-e[t_[:,0]]).sum(0);t_=t_ if n@(e[2]-g[2,i+(1 if i==0 else -1)])>0 else t_[:,::-1];T=np.concatenate([T,t_+len(V)]);V=np.concatenate([V,e])
        s.b.add('collar',(V,T),uv,s.b.wtorso)
    def pocket(s,square,welt,y,a,slant=.10):
        """breast pocket on the wearer's left with a silk square folded to three points; y, a: height and angle on the jacket's ring"""
        p0,p1=s.ring(y,np.array([a,a+.01]));k=.01/np.linalg.norm(p1-p0);at=lambda x,h,z:np.concatenate([s.ring(y+h_+slant*x_,np.array([a+x_*k]),.0035+z_) for x_,h_,z_ in zip(x,h,z)]);q=np.linspace(-1,1,7);o=s.ring(y,np.array([a]),-.05)[0]
        for i,(dx,hh,w,lean) in enumerate(((-.0125,.018,.0145,-.22),(.0125,.020,.0145,.26),(.0005,.027,.0170,.03))):
            g=np.array([at(dx+lean*hh*v+q*(w*(1-v**1.25)+.0011),-.001+(hh+.001)*v-.0015*(q*q)*(1-v),.0012+.0009*i+.0036*(1-abs(q)**1.5)*(1-.5*v)+.0022*v*v) for v in np.linspace(0,1,7)]);V,T=grid(g);s.b.add('square',(V,T if ((V-o)*normals(V,T)).sum()>0 else T[:,::-1]),square,s.b.wtorso)
        x=np.linspace(-.0305,.0305,8);e=np.minimum(1,(1-abs(x)/.0306)*14)
        g=np.array([at(x*(.97+.03*e),np.full(8,h),z*e+.0002) for h,z in((.0052,.0006),(.0050,.0070),(.0030,.0082),(-.0035,.0080),(-.0056,.0066),(-.0060,.0004))]);V,T=grid(g);s.b.add('pocket',(V,T if ((V-o)*normals(V,T)).sum()>0 else T[:,::-1]),welt,s.b.wtorso)
    def sleeves(s,uv,r=(.062,.052,.046,.041),pad=.0,end=None,cuff=None,n=20,flare=0,rib=False,drop=0):
        """r: shoulder, upper arm, elbow, wrist; end: how far down the forearm (1 = wrist)"""
        b=s.b;A,E=b.P['armL'],b.P['foreL'];u,v,L,La=b.u,b.v,b.Lf,b.La;a,c,d,e=r;pt=[];rd=[]
        for f_ in np.radians((12,32,55,80)):pt.append(A-u*(a*.62*np.cos(f_)-.004)+np.array([-.016*np.cos(f_),pad*np.sin(f_)-drop*np.cos(f_),0]));rd.append((a*.96*np.sin(f_)+.002,a*1.05*np.sin(f_)+.002))
        for t in np.linspace(.17,.9,5):pt.append(A+u*La*t);k=sm(.1,.95,t);rd.append((a*(1-k)+c*k if t>.4 else (a*(1-t/.4)+c*t/.4),)*2)
        rd[4:]=[((a+(d-a)*k)*.96,(a+(d-a)*k)*1.04) for k in np.linspace(.12,.95,5)]
        end=1-.028/L if end is None else end
        for t in np.linspace(.03,end,6):pt.append(E+v*L*t);k=t;rd.append(((d+(e-d)*k+flare*k*k)*.97,(d+(e-d)*k+flare*k*k)*1.03))
        if rib:rd[-2]=(rd[-2][0]*1.06,rd[-2][1]*1.06);rd[-1]=(rd[-1][0]*.9,rd[-1][1]*.9)
        p0=pt[-1];f0=rd[-1];pt+=[p0+v*.001,p0-v*.004,p0-v*.035];rd+=[(f0[0]*.94,f0[1]*.94),(f0[0]*.84,f0[1]*.84),(f0[0]*.8,f0[1]*.8)];sl=tube(pt,rd,n,(True,False))
        for S in 'LR':
            f=(lambda q:q) if S=='L' else (lambda q:mirror(*q));w=lambda V,S=S:b.warm(V,S);b.add('sleeve',f(sl),uv,w)
            g=ball(A+[-a*.42,-a*.80,0],[a*.62,a*.80,a*.92],12);b.add('gusset',f(g),uv,lambda V,S=S:weights(len(V),**{'delt'+S:.5,'chest':.3,'arm'+S:.2}))
            if cuff is not None:
                q=e*.86;cf=tube([E+v*(L-.05),E+v*(L-.010),E+v*(L-.006),E+v*(L-.008),E+v*(L-.04)],[(q*.97,q*1.04),(q*.98,q*1.05),(q*.94,q),(q*.83,q*.88),(q*.8,q*.85)],18);b.add('cuff',f(cf),cuff,w)
def lock(path,width,thick,n=12,rows=16,ridges=3,groove=.10,seed=0,out=(0,1.5,.02)):
    """one thick lock of hair: smooth path, flat section, pointed end, combed grooves"""
    p=np.array(path,float);t=np.linspace(0,1,len(p));u=1-(1-np.linspace(0,1,rows))**1.35;P=np.stack([curve(np.c_[t,p],u)[k] for k in range(3)],1);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);th=np.linspace(0,2*np.pi,n,endpoint=False);R=[]
    pr=np.maximum(np.sin(np.pi*np.clip(u*.86+.10,0,1)),0)**.55*np.sqrt(1-np.clip((u-.76)/.24,0,1)**2)*(1-.6*np.clip(1-u/.13,0,1)**1.6);pr[-1]=.02;o=np.array(out,float)
    r=P[0]-o
    for i_,(q,a,k) in enumerate(zip(P,d,pr)):
        w=np.clip(i_/(rows*.6),0,1)<1;r=(r+(q-o)*6*w) if w else r;r=r-a*(r@a);r/=np.linalg.norm(r)+1e-9;x=np.cross(a,r);c,s=np.cos(th),np.sin(th);g=1+groove*np.cos(ridges*2*np.pi*(c*.5+.5)+seed)*(s>-.2);R.append(q+x*(c*width*k)[:,None]+r*(s*thick*k*g)[:,None])
    V,T=grid(np.array(R),True);m=len(V);V=np.concatenate([V,P[[0,-1]]]);i=np.arange(n);j=np.roll(i,-1);e=(rows-1)*n;T=np.concatenate([T,np.stack([np.full(n,m),j,i],1),np.stack([np.full(n,m+1),i+e,j+e],1)]);N=normals(V,T);c=np.repeat(P,n,0)
    if ((V[:m]-c)*N[:m]).sum()<0:T=T[:,::-1]
    U=np.stack([np.tile(np.linspace(0,1,n),rows),np.repeat(u,n)],1);return V,T,np.concatenate([U,[[.5,0],[.5,1]]])
# ---------- shoulders: jacket and sleeve share one skin where they meet, and nothing sticks up above the line from neck to arm
def finer(q,near,cols=0):
    """split the triangles whose points lie near, halving every edge between two of them; points in between take the mean of everything"""
    n=len(q.V);e=np.sort(np.concatenate([q.T[:,[0,1]],q.T[:,[1,2]],q.T[:,[2,0]]]),1);u,i=np.unique(e,axis=0,return_inverse=True);i=i.ravel();k=near[u].all(1);at=np.full(len(u),-1);at[k]=n+np.arange(k.sum());u=u[k];h=len(q.T);M=at[np.stack([i[:h],i[h:2*h],i[2*h:]],1)];out=[]
    for t,m in zip(q.T,M):
        a,b,c=t;x,y,z=m;w=(m>=0).sum()
        if w==0:out.append((a,b,c))
        elif w==3:out+=[(a,x,z),(x,b,y),(z,y,c),(x,y,z)]
        elif w==1:out+=[(a,x,c),(x,b,c)] if x>=0 else [(b,y,a),(y,c,a)] if y>=0 else [(c,z,b),(z,a,b)]
        else:out+=[(a,b,y),(a,y,z),(z,y,c)] if x<0 else [(b,c,z),(b,z,x),(x,z,a)] if y<0 else [(c,a,x),(c,x,y),(y,x,b)]
    if cols:q.col=np.arange(n)%cols
    for a in('V','N','U','W','col'):
        v=getattr(q,a,None)
        if v is not None:setattr(q,a,np.concatenate([v,v[u].mean(1)]))
    q.T=np.array(out,int);return q
def shoulders(parts,P,JK,p,pts,rad,wtorso,warm,top=.040,neck=None,k=.034,skip=(),cols=0,until=(.09,.15),hide=.125,whole=None):
    """JK, p: the rings of the jacket; pts, rad: the left sleeve; top: how far the shoulder stands above the arm's joint; neck: [half width, height] where the shoulder line begins; hide: shirts are left out further to the side than this; cols: points in one row of the jacket; whole: the Tailor who cut it: jacket and sleeves are made anew as one skin"""
    JK=np.array(JK,float);y0,y1=JK[:,0].min(),JK[:,0].max();A=P['armL'];E=P['foreL'];u=(E-A)/np.linalg.norm(E-A);C=np.array(pts,float);R=np.array(rad,float).mean(1);nx,ny=neck
    def torso(V):
        y=np.clip(V[:,1],y0,y1);w,f,b=curve(JK,y);b=abs(b);x=abs(V[:,0])/w;z=np.where(V[:,2]>0,V[:,2]/f,-V[:,2]/b);r=(x**(2/p)+z**(2/p)+1e-12)**(p/2);return (r-1)*np.minimum(w,(f+b)/2)
    def dt(V):
        h=.002;d=torso(V);g=np.stack([(torso(V+e)-torso(V-e))/(2*h) for e in np.eye(3)*h],1);return d/np.maximum(np.linalg.norm(g,axis=1),.6)
    def ds(V):
        m=np.abs(V*[1,0,0])+V*[0,1,1];d=np.full(len(V),9.)
        for a,b,ra,rb in zip(C[:-1],C[1:],R[:-1],R[1:]):s=np.clip(((m-a)@(b-a))/max((b-a)@(b-a),1e-9),0,1);d=np.minimum(d,np.linalg.norm(m-a-s[:,None]*(b-a),axis=1)-(ra+(rb-ra)*s))
        return d
    ax,ay=A[0],A[1]+top;sl=(ay-ny)/(ax-nx)
    def lid(V):x=abs(V[:,0]);q=np.clip(x-nx,0,None);y=ny+q*sl-.9*q*np.clip(ax-x,0,None);return np.where(x<nx,-.05,(V[:,1]-y)/np.hypot(1,sl))
    def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
    def one(V,ds=ds):return -smin(-smin(dt(V),ds(V),k),-lid(V),.022)
    def grad(f,V):h=.0015;g=np.stack([f(V+e)-f(V-e) for e in np.eye(3)*h],1);return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
    parts[:]=[q for q in parts if q.name!='gusset']                                               # was there to hide the seam under the arm
    for q in parts:                                                                              # skin and shirts stay under the jacket
        if q.name in('head','skull','chest','neck','skin','body','face','knit','shirt','blouse','tee'):
            w=sm(nx-.012,nx+.012,abs(q.V[:,0]))*(q.V[:,1]<ny+.03)*(q.V[:,1]>A[1]-.2)*sm(.75,.45,q.W[:,IX['head']])
            far=.009 if q.head or q.name=='chest' else .015+.016*sm(.04,.0,ds(q.V))
            if not q.head and q.name in('knit','shirt','blouse','tee'):                        # and what a jacket hides anyway is left out
                x_=abs(q.V[:,0]);h_=((x_>hide)|((q.V[:,2]<-.01)&(q.V[:,1]<y1-.05)))&(q.V[:,1]<y1-.03)&(q.V[:,1]>y0+.06);q.T=q.T[~h_[q.T].all(1)]
            for _ in range(4):q.V=q.V-grad(one,q.V)*(np.maximum(one(q.V)+far,0)*w)[:,None]
    for q in parts:
        if q.name in skip or q.head or q.name in('hands','trousers','shoes','shoe','sole','soles','cuff','band','bow','chain','necklace') or q.W[:,IX['head']].max()>.5:continue
        arm=q.name=='sleeve'
        if arm or q.name=='jacket':
            for z in((.07,) if arm else (.10,.05)):e,g=ds(q.V),dt(q.V);finer(q,(q.V[:,1]>A[1]-.15)&(e<z)&(g<z)&(e>-.03)&(g>-.03),0 if arm else cols);cols=cols if arm else 0
        V=q.V;near=(V[:,1]>A[1]-.16)&(V[:,1]<y1+.03)
        if not near.any():continue
        t=(np.abs(V*[1,0,0])+V*[0,1,1]-A)@u;w=1-sm(*until,t) if arm else sm(A[1]-.16,A[1]-.09,V[:,1])*(1-sm(.09,.14,t))*sm(nx,nx+.045,abs(V[:,0]));own=(ds if arm else dt);o=own(V).copy()
        other=(dt if arm else ds)(V);X=V.copy();w=w*(1-sm(y1-.006,y1+.008,V[:,1])) if q.name=='collar' else w
        if arm or q.name=='jacket':w=w*sm(-.05,-.03,other)*(1-sm(.0,-.012,other)*sm(-.03,.01,t));o=o*0
        for _ in range(6):e=one(X)-o;X=X-(grad(one,X)*(e if arm or q.name in('jacket','panel','collar','lapel') else np.maximum(e,0))[:,None])*w[:,None]
        deep=np.clip(-other-.010,0,.022)*(q.name in('sleeve','jacket','lining'))*(1-sm(-.01,.03,t));X-=grad(one,X)*(deep*.8*w)[:,None]
        q.V=np.where(near[:,None]|arm,X,V)
        if arm or q.name=='jacket':q.T=q.T[(np.where(near&(t<(-.02 if arm else .0)),other,9)[q.T]>-.026).any(1)]                   # nobody will ever see these
        n=normals(q.V,q.T);n=n if (n*q.N).sum()>=0 else -n;g=grad(one,q.V);s=(w*sm(.040,.010,np.abs(other)))[:,None] if q.name in('sleeve','jacket') else 0
        n=n*(1-s)+g*s;q.N=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
        if q.name=='collar':_,i=np.unique(np.round(q.V,5),axis=0,return_inverse=True);i=i.ravel();a=np.zeros((i.max()+1,3));np.add.at(a,i,q.N);a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-9;a=a[i];q.N=np.where((a*q.N).sum(1)[:,None]>.8,a,q.N)          # a closed ring has no seam in front
        if q.name in('knit','shirt','blouse','tee'):                                             # a shirt stays on the chest when the arm goes up
            W_=wtorso(q.V)
            for S_ in 'LR':W_[:,IX['chest']]+=W_[:,IX['delt'+S_]];W_[:,IX['delt'+S_]]=0
            q.W=W_
        elif not q.head:                                                                         # what touches, moves together
            b=(sm(-.055,.045,t)*(1 if arm else sm(.055,.0,ds(q.V))*(1-sm(.03,.12,t))))[:,None];q.W=wtorso(q.V)*(1-b)+np.where(q.V[:,:1]>0,warm(q.V,'L'),warm(q.V,'R'))*b
    if whole is not None:U0={q.name:q.U[0].copy() for q in parts if q.name in('jacket','sleeve')};parts[:]=[q for q in parts if q.name not in U0]+one_skin(P,one,dt,min(.75,np.arctan2(u[0],-u[1])*-1+np.pi/2+np.arctan(sl)-.12),ly_=(y0,y1),U0=U0,t=whole,C=C,R=R,u=u,wtorso=wtorso,warm=warm,cols=cols or 40)
def one_skin(P,one,dt,lift,ly_,U0,t,C,R,u,wtorso,warm,cols,h=.0105,much=1500,hang=.0045):
    """jacket and sleeves from one closed surface: no seam can open when an arm goes up. Cut at the front edges, hem, neck and cuffs, turned in along the edges; only the picture changes at the armhole. It is cut with the arm lifted (lift: how far), where sleeve and body part right under the arm, and let down again the way the skeleton does it"""
    from base_wear import Field,nets,tri,clip,relax,hem
    y0,y1=ly_;A=P['armL'];mir=lambda V:np.stack([abs(V[:,0]),V[:,1],V[:,2]],1);e=int(np.argmax((C-C[0])@(C[-5]-C[0])));Cr=C[e];dr=Cr-C[max(e-2,0)];dr=dr/np.linalg.norm(dr);wd=max(float(r[1]) for r in t.JK);I3=np.eye(3)
    def up(W,lift=lift):d=W[:,IX['deltL']][:,None,None];a=W[:,[IX[k] for k in('armL','foreL','twistL','handL')]].sum(1)[:,None,None];return I3*(1-a-d)+rz(lift*.55)*d+rz(lift)*a          # people.js: the shoulder follows the arm by .55
    C=A+np.einsum('nij,nj->ni',up(warm(C,'L')),C-A);u=rz(lift)@u;R=np.asarray(R);Ce=C[e];de=rz(lift)@dr;lo=np.array([-.02,min(y0,Ce[1])-.09,-.30]);hi=np.array([max(wd,Ce[0])+.09,y1+.03,.32])
    def ds(V):
        m=mir(V);d=np.full(len(V),9.)
        for a,b,ra,rb in zip(C[:-1],C[1:],R[:-1],R[1:]):s=np.clip(((m-a)@(b-a))/max((b-a)@(b-a),1e-9),0,1);d=np.minimum(d,np.linalg.norm(m-a-s[:,None]*(b-a),axis=1)-(ra+(rb-ra)*s))
        return np.maximum(d,(m-Ce)@de)
    top=lambda V:y1-.006-.024*np.clip(V[:,2]/np.maximum(np.hypot(V[:,0],V[:,2]),1e-6),0,1)                                    # ends under the collar, which hangs lower in front
    g=Field(lo,hi,h);X=g.pts().reshape(-1,3);F=np.maximum(one(X,ds),np.minimum((X-Ce)@de,dt(X))).reshape(g.n);V,Q=nets(g,F);T=tri(Q)
    side=lambda V:dt(V)-ds(V)                      # above 0: nearer to the sleeve
    V,T,_=clip(V,T,-V[:,0]);d=side(V);V,T,_=clip(V,T,np.minimum(np.maximum(y0-V[:,1],V[:,1]-top(V)),.03-d));m=V-Ce;V,T,_=clip(V,T,np.minimum(m@de+.0035,side(V)))
    y_=np.clip(V[:,1],y0,y1);gap=np.maximum(curve(t.GAP,y_)[0],0);w_,f_=curve(t.JK,y_)[:2];an=np.arctan2((abs(V[:,0])/w_)**(1/t.p),(np.maximum(V[:,2],0)/f_)**(1/t.p));V,T,_=clip(V,T,np.minimum(np.where(V[:,2]>0,(np.arcsin(np.minimum(gap/w_,1)**(1/t.p))-an)*w_*.7,-.01),.02-side(V)))
    for n_ in range(5):                                                                          # crumbs along the cuts go
        e_=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);e_,c=np.unique(e_,axis=0,return_counts=True);rim=np.zeros(len(V),bool);rim[e_[c==1].ravel()]=True;l=np.linalg.norm(V[e_[:,0]]-V[e_[:,1]],axis=1);o=np.argsort(l);to=np.arange(len(V));used=np.zeros(len(V),bool);l_=lambda a,b:np.linalg.norm(V[a]-V[b]);corner=np.zeros(len(V),bool);corner[rim]=((V[rim][:,1]<y0+1e-4)|(V[rim][:,1]>top(V[rim])-1e-3)).astype(int)+(abs(V[rim][:,0])<1e-6)>1
        for a_,b_ in e_[o[l[o]<h*1.3]]:
            if used[a_] or used[b_]:continue
            if not(rim[a_] and rim[b_]) and l_(a_,b_)>h*.42:continue
            s,r=(a_,b_) if corner[a_] or (rim[a_] and not corner[b_]) else (b_,a_);to[r]=s;used[a_]=used[b_]=True
        T=to[T];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,2]!=T[:,0])];q,i=np.unique(T,return_inverse=True);V,T=V[q],i.reshape(-1,3)
    n=normals(V,T);th=np.arctan2(V[:,0],V[:,2]);d=side(V);w=hang*sm(y0+.27,y0+.02,V[:,1])*sm(.02,-.02,d)*sm(.2,.9,th);V=V+n*(w*np.sin(th*5+V[:,1]*9))[:,None]
    e_=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);e_,c=np.unique(e_,axis=0,return_counts=True);rim=np.zeros(len(V),bool);rim[e_[c==1].ravel()]=True
    if (normals(V,T)*(V-[0,1,0])*[1,0,1]).sum()<0:T=T[:,::-1]
    N_=normals(V,T);N_[abs(V[:,0])<1e-6,0]=0;N_/=np.linalg.norm(N_,axis=1,keepdims=True);p=simplify(Part('jacket',V,T,np.zeros((len(V),2)),W=np.zeros((len(V),1)),N=N_),min(1,much/len(T)),rim);V,T,N_=p.V,p.T,p.N;out=[]
    under=sm(.030,.0,V[:,0])*sm(.004,-.004,curve(t.GAP,np.clip(V[:,1],y0,y1))[0])*(V[:,2]>0);ov=V+np.stack([-.009*under,0*under,.0035*under],1)                 # the left front lies over the right one
    sh=lambda V:(lambda t_:(sm(-.055,.045,t_)*sm(.045,.0,ds(V)))[:,None])((mir(V)-A)@u)
    f=side(V)
    for lab,nm,s,g_ in((0,'jacket',1,f),(1,'jacket',-1,f),(2,'sleeve',1,-f),(3,'sleeve',-1,-f)):
        v,tt,(n2,)=clip(ov if s>0 else V,T,g_,[N_]);k_=sh(v);q=v.copy()
        for _ in range(24):W=wtorso(q)*(1-k_)+warm(q,'L')*k_;M=up(W);q=.4*q+.6*(A+np.linalg.solve(M,(v-A)[:,:,None])[:,:,0])
        n2=np.einsum('nji,nj->ni',M,n2);n2/=np.linalg.norm(n2,axis=1,keepdims=True);v=q;up_=(A+np.einsum('nij,nj->ni',up(W,1.9),q-A))*[s,1,1]
        if s<0:
            v=v*[-1,1,1];n2=n2*[-1,1,1];tt=tt[:,::-1];W=W.copy()
            for a_,i in IX.items():
                if a_.endswith('L'):j=IX[a_[:-1]+'R'];W[:,[i,j]]=W[:,[j,i]]
        out.append((v,tt,n2,np.concatenate([np.full((len(v),2),float(lab)),up_],1),W/W.sum(1,keepdims=True)))
    o=np.cumsum([0]+[len(q[0]) for q in out]);v,tt,n2,U,W=[np.concatenate([q[k]+(o[i] if k==1 else 0) for i,q in enumerate(out)]) for k in range(5)];
    y_=np.clip(v[:,1],y0,y1);G_=curve(t.GAP,y_)[0];w_,f_=curve(t.JK,y_)[:2];an=np.arctan2((abs(v[:,0])/w_)**(1/t.p),(np.maximum(v[:,2],0)/f_)**(1/t.p))-np.arcsin(np.clip(G_/w_,0,1)**(1/t.p));yb=t.GAP[int(np.argmin([r[1] for r in t.GAP]))][0]
    nk=sm(.23,.13,top(v)-v[:,1])*(sum(W[:,IX[a_+S_]] for a_ in('delt','arm') for S_ in 'LR')<.12);s_=((v[:,2]>-.06*nk)&(an*w_<.058+.12*nk)&(v[:,1]>yb+.015))|(v[:,1]>top(v)-.045);s2=((mir(v)-Cr)@dr>-.075)&(np.linalg.norm(Cr-A)<.85*np.linalg.norm(P['foreL']-A));i_=tt[np.where(U[tt[:,0],0]<1.5,s_[tt].all(1),s2[tt].all(1))];q_,i_=np.unique(i_,return_inverse=True);face=(v[q_]-n2[q_]*.0068,i_.reshape(-1,3)[:,::-1],-n2[q_],U[q_],W[q_])          # the facing: whoever looks into the open jacket or up a short sleeve sees cloth
    v,tt,n2,U,W=hem(v,tt,n2,U,W,lambda q:q[:,1]<top(q)-.003,.0045,.013);v,tt,n2,U,W=[np.concatenate([a_,b_+(len(v) if k==1 else 0)]) for k,(a_,b_) in enumerate(zip((v,tt,n2,U,W),face))];n2=n2/np.linalg.norm(n2,axis=1,keepdims=True);lab=U[tt[:,0],0].round().astype(int);out=[]
    for ks,nm in(((0,1),'jacket'),((2,),'sleeve'),((3,),'sleeve')):
        q_,i=np.unique(tt[np.isin(lab,ks)],return_inverse=True);q=Part(nm,v[q_],i.reshape(-1,3),np.repeat(U0[nm][None],len(q_),0),W=W[q_],N=n2[q_])
        if nm=='jacket':q.col=np.where(U[q_,0]<.5,0,cols);q.up=U[q_,2:]                                # where it lay with the arm lifted: the picture is laid on then, so that it does not smear when an arm goes up
        out.append(q)
    print('one skin',[len(q.T) for q in out]);return out
def path_of(parts,n):
    """the left sleeve as it was sewn: middle and radius of every ring of n points"""
    q=[p for p in parts if p.name=='sleeve' and p.V[:,0].mean()>0][0];r=len(q.V)//n;V=q.V[:r*n].reshape(r,n,3);c=V.mean(1);return c,np.stack([np.linalg.norm(V-c[:,None],axis=2).mean(1)]*2,1)
# ---------- what everything is made of, and where its folds and weave lie (people_cloth.py, src/scene/cast/skin.js)
KIND=dict(plain=0,skin=1,hair=2,eye=3,wool=4,satin=5,cotton=6,knit=7)
MADE=dict(hands='skin',teeth_upper='skin',teeth_lower='skin',gums_upper='skin',gums_lower='skin',tongue='skin',head='skin',face='skin',skull='skin',lips='skin',chest='skin',lock='hair',cap='hair',core='hair',core2='hair',curl='hair',hairs='hair',back='hair',tash='hair',beard='hair',hair='hair',eyeL='eye',eyeR='eye',
 brow='hair',strand='hair',under='hair',lid='plain',jacket='wool',sleeve='wool',gusset='wool',collar='satin',lapel='satin',trousers='wool',lining='satin',shirt='cotton',blouse='satin',tee='cotton',band='cotton',panel='cotton',cuff='cotton',knit='knit',square='satin',pocket='satin',bow='satin',cravat='satin',stripe='satin',socks='cotton')
SOFT=dict(strand=.22,under=.3,curl=.30,lock=.48,hairs=.45,hair=.18,cap=.25)                                                      # how much
def ease(parts):
    """after light(): hair and teeth let light through, so the gaps between them are never black"""
    for q in parts:
        if q.name.startswith('teeth'):q.ao=np.clip(.55+.45*q.ao,0,1)
        elif q.name in('lock','cap','hairs','hair','strand','under'):q.ao=np.clip(.38+.62*q.ao,0,1)
def cloth(parts,P,cols,y0,y1,**made):
    """cols: points in one row of the jacket's grid; y0, y1: its hem and its top. The folds' picture shows 1.6 m of cloth"""
    M=1.6;A,E,H=P['armL'],P['foreL'],P['handL'];u=(E-A)/np.linalg.norm(E-A);v=(H-E)/np.linalg.norm(H-E);La=np.linalg.norm(E-A);Lf=np.linalg.norm(H-E);made=dict(MADE,**made)
    for q in parts:
        q.kind=KIND[made.get(q.name,'plain')];V=q.V;n=len(V);q.U1=np.full((n,2),1.2)
        if q.kind==2 and q.name in SOFT:                                                             # a head of hair takes the light as one shape, not lock by lock
            c=P['head']+[0,.10,-.01];d=V-np.stack([0*V[:,0],np.minimum(V[:,1],c[1]),0*V[:,0]+c[2]],1);d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9;a=SOFT[q.name];q.N=q.N*(1-a)+d*a;q.N/=np.linalg.norm(q.N,axis=1,keepdims=True)+1e-9
        if q.kind<4:continue
        q.U1=np.stack([1.03+(V[:,0]+V[:,2]*.6+.5)/M,(V[:,1]%1.6)/M],1)                               # flat cloth: weave only
        if q.name=='jacket':
            c=getattr(q,'col',np.arange(n)%cols);L_=getattr(q,'up',V);th=np.arctan2(L_[:,0],L_[:,2]);th=np.where((c<cols//2)&(th<-.9),th+2*np.pi,th);th=np.where((c>=cols//2)&(th<.9),th+2*np.pi,th);yy=L_[:,1]-.3*np.maximum(abs(L_[:,0])-.06,0)*sm(A[1]-.24,A[1]+.06,L_[:,1]);ox,oy=(.375,.74) if q.kind==6 else (0,0);q.U1=np.stack([(ox+.04+(th+.25)/(2*np.pi+.5)*1.12)/M,(oy+.004+np.clip((yy-y0)/(y1-y0),0,1)*.655)/M],1)
        elif q.name=='sleeve':
            S=np.sign(V[:,0].mean());m=V*[S,1,1];k=(m-E)@(u+v)>0;d=np.where(k[:,None],v,u);r=m-np.where(k[:,None],E,A);t=(r*d).sum(1);r=r-t[:,None]*d;f=np.array([0,0,1.])-d*d[:,2:3];f/=np.linalg.norm(f,axis=1,keepdims=True);s=np.cross(d,f);ph=abs(np.arctan2((r*s).sum(1),(r*f).sum(1)))/np.pi;y=np.where(k,.30+.30*t/Lf,.30*(t+.07)/(La+.07));q.U1=np.stack([(1.22+.20*ph)/M,np.clip(y,.003,.64)/M],1)
        elif q.name=='trousers':
            ly=P['legL'][1];ph=abs(np.arctan2(abs(V[:,0])-P['legL'][0],V[:,2]))/np.pi;q.U1=np.stack([(.04+.28*ph)/M,(.72+.84*np.clip(V[:,1]/ly,0,1))/M],1)
