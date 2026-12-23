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
def simplify(p,ratio):
    """fewer triangles on the same points: picture, weights and expressions stay"""
    if ratio>=.99:return p
    d=tempfile.mkdtemp()+'/';a=np.concatenate([p.N*.5,p.U],1).astype('f4');p.V.astype('f4').tofile(d+'v');a.tofile(d+'a');p.T.astype('u4').tofile(d+'i');np.zeros(len(p.V),'u1').tofile(d+'l')
    subprocess.run(['node','--input-type=module','-e',SIMP,d,str(len(p.T)*3),'5',str(ratio)],check=True);p.T=np.fromfile(d+'o','u4').reshape(-1,3).astype(int);shutil.rmtree(d)
    u,i=np.unique(p.T,return_inverse=True);p.T=i.reshape(-1,3)
    for k in('V','N','U','W'):setattr(p,k,getattr(p,k)[u])
    if p.D:p.D={m:x[u] for m,x in p.D.items()};p.DN={m:x[u] for m,x in p.DN.items()}
    return p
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
        P=s.P;m=V*[1 if S=='L' else -1,1,1];A,E=P['armL'],P['foreL'];u,v=s.u,s.v;t=(m-A)@u;k=(m-E)@(u+v)/np.linalg.norm(u+v);e=sm(-.045,.045,k);r=sm(-.01,.075,t);q=(m-E)@v;L=s.Lf;h=sm(L-.014,L+.018,q)*(e>.99);tw=sm(L*.3,L*.8,q)*e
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
    k=1+.10*np.sin((u+v)*2*np.pi/5)*.6+.13*(rng.random((h,w))-.5)+.05*f(48,60)+.06*f(90,14)+.04*f(9,9);lum=float(np.mean(col));c=np.array(col)[None,None]*k[...,None]+(k[...,None]-1)*.10*min(1,.25/max(lum,.05));A[y:y+h,x:x+w]=np.clip(c,0,1);R[y:y+h,x:x+w]=np.stack([np.ones((h,w)),np.clip(rough+.12*f(30,30),.8,1),np.zeros((h,w))],-1)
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
        ys=np.linspace(min(t[0] for t in tab),max(t[0] for t in tab),n);wd=curve(tab,ys)[0];out=[]
        for y,w in zip(ys,wd):
            a0=s.start(y,-.004);tt=np.linspace(a0,s.start(y,w),7);r=s.ring(y,tt,off);r[:,2]+=.004*np.sin(np.linspace(0,np.pi,7));out.append(np.concatenate([s.ring(y,tt[:1],-.003),r,s.ring(y,tt[-1:]+.01,-.001)]))
        V,T=grid(np.array(out));T=T if normals(V,T)[:,2].mean()>0 else T[:,::-1]
        for q in((V,T),mirror(V,T)):s.b.add('lapel',q,uv,s.b.wtorso)
    def collar(s,uv,high=.024,drop=.020):
        y1=max(r[0] for r in s.JK);out=[]
        for k,(dy,of) in enumerate(((-.024,.003),(-.022,.010),(-.006,.010),(high-.010,.008),(high,.003),(high-.006,-.005),(-.004,-.006))):
            y=y1+dy;yb=min(y,y1);a=s.start(yb,-.002);th=np.linspace(a,2*np.pi-a,41);r=s.ring(yb,th,of);f=np.clip(np.cos(th),0,1);r[:,1]=y-f*drop-(.012*(k>2))*f;out.append(r)
        V,T=grid(np.array(out));m=slice(41,120);T=T if ((V[m]-[0,y1,0])*normals(V,T)[m]).sum()>0 else T[:,::-1];s.b.add('collar',(V,T),uv,s.b.wtorso)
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
    p=np.array(path,float);t=np.linspace(0,1,len(p));u=np.linspace(0,1,rows);P=np.stack([curve(np.c_[t,p],u)[k] for k in range(3)],1);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);th=np.linspace(0,2*np.pi,n,endpoint=False);R=[]
    pr=np.maximum(np.sin(np.pi*np.clip(u*.86+.10,0,1)),0)**.55;pr[-1]=.02;o=np.array(out,float)
    r=P[0]-o
    for i_,(q,a,k) in enumerate(zip(P,d,pr)):
        w=np.clip(i_/(rows*.6),0,1)<1;r=(r+(q-o)*6*w) if w else r;r=r-a*(r@a);r/=np.linalg.norm(r)+1e-9;x=np.cross(a,r);c,s=np.cos(th),np.sin(th);g=1+groove*np.cos(ridges*2*np.pi*(c*.5+.5)+seed)*(s>-.2);R.append(q+x*(c*width*k)[:,None]+r*(s*thick*k*g)[:,None])
    V,T=grid(np.array(R),True);m=len(V);V=np.concatenate([V,P[[0,-1]]]);i=np.arange(n);j=np.roll(i,-1);e=(rows-1)*n;T=np.concatenate([T,np.stack([np.full(n,m),j,i],1),np.stack([np.full(n,m+1),i+e,j+e],1)]);N=normals(V,T);c=np.repeat(P,n,0)
    if ((V[:m]-c)*N[:m]).sum()<0:T=T[:,::-1]
    U=np.stack([np.tile(np.linspace(0,1,n),rows),np.repeat(u,n)],1);return V,T,np.concatenate([U,[[.5,0],[.5,1]]])
