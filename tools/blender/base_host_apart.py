# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_host_apart.py pydir vincent.npz vincent_skin.png out.glb : the presenter (base_host.py, untouched) and, in the same file, what the evening does to him in the rude version:
# small steps, each a few moved points, a few hidden triangles and a few new pieces. src/scene/cast/apart.js puts them together. Whoever does not ask for them gets the presenter as he always was.
import sys,os,runpy,pickle;PY=sys.argv[-4];sys.path.insert(0,PY);sys.path+=[p for p in os.environ.get('BASE_PY','').split(':') if p]
import base_wear;from base_wear import *;from base_tailor import KIND,simplify;from base_hair import in_box;from base_drape import split,Body,drape,carried
OUT=sys.argv[-1];KEEP=os.environ.get('BASE_CACHE','')
def presenter():
    """builds him as always and keeps the pieces; the jacket also as the single skin it was before its edges were turned in"""
    f=KEEP and os.path.join(KEEP,'host.pkl')
    if f and os.path.exists(f):return pickle.load(open(f,'rb'))
    cap={};h0=base_wear.hem
    def hem(v,t,n,U,W,*a,**k):cap.update(v=v.copy(),t=t.copy(),n=n.copy(),U=U.copy(),W=W.copy());return h0(v,t,n,U,W,*a,**k)
    base_wear.hem=hem;g=runpy.run_path(os.path.join(PY,'base_host.py'));base_wear.hem=h0
    K={k:g[k] for k in('P','F','JK','GAP','CELL','S','lo','B','T','m','palm','extra','er')};K['parts']=[{a:getattr(p,a) for a in('name','V','T','U','N','W','ao','kind','U1','head') if hasattr(p,a)} for p in g['parts']];K['cap']=cap
    if f:pickle.dump(K,open(f,'wb'))
    return K
K=presenter();P,JK,GAP,CELL,S,lo=[K[k] for k in('P','JK','GAP','CELL','S','lo')];ip=np.interp;A_,E_,H_=P['armL'],P['foreL'],P['handL'];La=np.linalg.norm(E_-A_);Lf=np.linalg.norm(H_-E_);u_=(E_-A_)/La;v_=(H_-E_)/Lf;rng=np.random.default_rng(8)
class Piece:pass
def old(d):
    p=Piece();[setattr(p,k,v) for k,v in d.items()];return p
BASE=[old(d) for d in K['parts']];o=[0,0];t0=[0,0]
for p in BASE:h=int(p.head);p.at=o[h];p.tri=t0[h];o[h]+=len(p.V);t0[h]+=len(p.T)
get=lambda n,i=0:[p for p in BASE if p.name==n][i];every=lambda *n:[p for p in BASE if p.name in n]
mir=lambda V:V*np.c_[np.where(V[:,:1]<0,-1.,1.),np.ones((len(V),2))]
# ---------- weights as in base_host.py
def wtorso(V):
    y=V[:,1];h=1-sm(.82,.94,y);c=sm(.97,1.12,y);n=sm(1.30,1.37,y);W=weights(len(V));W[:,IX['hips']]=h;W[:,IX['chest']]=c*(1-n);W[:,IX['neck']]=n;W[:,IX['spine']]=1-h-c
    for S_,d in(('L',1),('R',-1)):
        k=sm(.07,.17,V[:,0]*d)*sm(1.12,1.20,y)*.75;W*=(1-k)[:,None];W[:,IX['delt'+S_]]+=k
        k=sm(.80,.68,y)*sm(-.02,.10,V[:,0]*d)*.35;W[:,IX['leg'+S_]]+=k;W[:,IX['hips']]-=k
    return np.clip(W,0,1)
def warm(V,S_):
    m=V*[1 if S_=='L' else -1,1,1];t=(m-A_)@u_;k=(m-E_)@(u_+v_)/np.linalg.norm(u_+v_);e=sm(-.045,.045,k);r=sm(-.01,.075,t);q=(m-E_)@v_;h=sm(Lf-.014,Lf+.018,q)*(e>.99);tw=sm(Lf*.3,Lf*.8,q)*e
    W=weights(len(V));W[:,IX['delt'+S_]]=(1-r);W[:,IX['arm'+S_]]=r*(1-e);W[:,IX['fore'+S_]]=e*(1-tw)*(1-h);W[:,IX['twist'+S_]]=e*tw*(1-h);W[:,IX['hand'+S_]]=e*h;return W
head_=lambda V:weights(len(V),head=1.);chest_=lambda V:weights(len(V),chest=1.)
NEW=[]
def add(name,V,T,W,cell=None,U=None,kind='plain',tint=None,N=None,U1=None,lit=None):
    """a new piece. name: which step shows it"""
    p=Piece();p.name=name;p.V=np.asarray(V,float);p.T=np.asarray(T,int);p.N=normals(p.V,p.T) if N is None else N;p.W=W(p.V) if callable(W) else W;p.U=np.repeat(np.array([CELL[cell]]),len(p.V),0) if U is None else U;p.kind=KIND[kind];p.tint=tint;p.head=False;p.lit=lit
    p.U1=np.stack([1.03+(p.V[:,0]+p.V[:,2]*.6+.5)/1.6,(p.V[:,1]%1.6)/1.6],1) if U1 is None and p.kind>3 else np.full((len(p.V),2),1.2) if U1 is None else U1;NEW.append(p);return p
def thick(V,T,h,N=None):
    """a sheet with a back"""
    n=normals(V,T) if N is None else N;return np.concatenate([V+n*h*.5,V-n*h*.5]),np.concatenate([T,T[:,::-1]+len(V)]),np.concatenate([n,-n])
# ---------- round the trunk: angle, and how far out, on the rings the jacket was cut on
PW=.78
def polar(V,side):
    w,f,b=curve(JK,np.clip(V[:,1]+lo,JK[0][0],JK[-1][0]));x=V[:,0]*side;c=np.where(V[:,2]>0,V[:,2]/f,V[:,2]/-b);s=np.sign(x)*(abs(x)/w)**(1/PW);c=np.sign(c)*abs(c)**(1/PW);return np.arctan2(s,c),np.hypot(s,c)**PW
def ring(y,th,r,side):
    w,f,b=curve(JK,np.clip(y+lo,JK[0][0],JK[-1][0]));s,c=np.sin(th),np.cos(th);z=np.sign(c)*abs(c)**PW;return np.stack([side*r*w*np.sign(s)*abs(s)**PW,y,r*np.where(c>0,z*f,z*-b)],1)
start=lambda y,g:np.sign(g)*np.arcsin(np.clip(abs(g)/curve(JK,np.clip(y+lo,JK[0][0],JK[-1][0]))[0],0,1)**(1/PW))
OPEN={1:[[.675,.112],[.76,.100],[.86,.084],[.945,.070],[1.0,.065],[1.08,.062],[1.16,.060],[1.24,.057],[1.312,.052]],-1:[[.675,.098],[.76,.090],[.86,.078],[.945,.067],[1.0,.063],[1.08,.061],[1.16,.059],[1.24,.057],[1.312,.052]]}
def opened(V,side,k=1.):
    """the front of the jacket hangs open: every ring turned back from its front edge, less and less towards the back"""
    y=V[:,1];yc=np.clip(y+lo,.675,1.312);th,r=polar(V,side);a=start(y,curve(GAP,yc)[0]);b=start(y,curve(OPEN[side],yc)[0]);e=np.pi*.72;q=np.clip((e-th)/(e-a),0,1);d=(b-a)*q**1.6*(th>-.9);low=sm(1.08,.80,y);r=r+(.055*low*np.sin(np.pi*np.clip(q,0,1))**2+.050*low*q**5)
    X=ring(y,th+d*k,r,side);far=(y+lo>1.312);X[far]=V[far];return V+(X-V)*sm(1.325,1.29,y)[:,None]
def comps(p):
    from scipy.sparse.csgraph import connected_components as cc;_,i=np.unique(np.round(p.V,6),axis=0,return_inverse=True);i=i.ravel();l=cc(links(i.max()+1,i[p.T]),False)[1];return l[i]
MOVE={};HIDE={};SHOW={}
def moves(step,p,V,N=None,W=None):
    """old points in a new place"""
    MOVE.setdefault(step,[]).append((p,V,normals_like(p,V) if N is None else N,W))
def normals_like(p,V):
    """the old normals, turned as the surface turned (seams stay seams)"""
    _,i=np.unique(np.round(p.V,6),axis=0,return_inverse=True);i=i.ravel();a=normals(p.V,p.T);b=normals(V,p.T);q=np.cross(a,b);c=(a*b).sum(1);K_=np.zeros((len(V),3,3));K_[:,0,1],K_[:,0,2],K_[:,1,0],K_[:,1,2],K_[:,2,0],K_[:,2,1]=-q[:,2],q[:,1],q[:,2],-q[:,0],-q[:,1],q[:,0]
    R=np.eye(3)+K_+np.einsum('nij,njk->nik',K_,K_)/np.maximum(1+c,.05)[:,None,None];n=np.einsum('nij,nj->ni',R,p.N);return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def hide(step,p,keep=None):
    k=np.ones(len(p.T),bool) if keep is None else ~keep;HIDE.setdefault(step,[]).append((p,np.nonzero(k)[0]))
# ---------- the bow tie: a touch crooked; loosened; undone (its two ends hang down)
bows=every('bow');mid=np.array([0,1.268,.083-lo*0]);turn=lambda V,a,d,tip=0:(V-mid)@rz(a).T+mid+d
def tipped(V,a,d,f):R=rz(a)@np.array([[1,0,0],[0,np.cos(f),-np.sin(f)],[0,np.sin(f),np.cos(f)]]);return (V-mid)@R.T+mid+d,R
for p in bows:
    V,R=tipped(p.V,-.20,np.array([.002,-.003,.001]),0);moves('bow1',p,V,p.N@R.T)
    V,R=tipped(p.V,-.36,np.array([.007,-.034,.014]),-.10);moves('bow2',p,V,p.N@R.T);hide('bow3',p)
shirt=get('shirt');sv=np.concatenate([K['B'][np.unique(K['T'][K['m']==0])]]);sv=sv[sv[:,2]>0];stree=cKDTree(sv[:,:2])
def front(x,y):d,i=stree.query(np.stack([np.atleast_1d(x),np.atleast_1d(y)],1),4);w=1/(d+1e-3);return (sv[i,2]*w).sum(1)/w.sum(1)
def jacketed(V,side=1):
    """how far the open jacket lies in front at these places (for what lies on it)"""
    d,i=JT.query(V[:,:2],3);return JV[i,2].max(1)
# ---------- the whole shirt he wears under the jacket: the film figure's own, tucked in, a little loose above the waist, one long sleeve
B,T,m=K['B'],K['T'],K['m'];along=lambda V:np.where((mir(V)-E_)@(u_+v_)<0,(mir(V)-A_)@u_/La,1+(mir(V)-E_)@v_/Lf)
body=T[m==0];c_=B[body].mean(1);ta=along(c_);isarm=(abs(c_[:,0])>.10)&(ta>.05);body=body[~(isarm&(ta>.60))];q,i=np.unique(body,return_inverse=True);V=B[q].copy();i=i.reshape(-1,3);V,i,_=finer(V,i,(),1)
k=(1-sm(.10,.125,abs(V[:,0]))*sm(1.05,1.16,V[:,1]));n=normals(V,i);y=V[:,1];th=np.arctan2(V[:,0],V[:,2]);bl=np.exp(-((y-.936)/.024)**2);V=V+n*(k*bl*(.0085+.0045*np.sin(th*9+1.)+.003*np.sin(th*17)))[:,None]*[1,.15,1]
V[:,1]-=.006*bl*k;V=V+n*(k*sm(.93,.99,y)*sm(1.22,1.12,y)*(.0016*np.sin(th*7+y*22)+.0012*np.sin(th*11-y*31)))[:,None]
arm_=sm(-.02,.06,(mir(V)-A_)@u_)*sm(.085,.115,abs(V[:,0]))*sm(.075,.055,np.linalg.norm(mir(V)-A_-np.outer(np.clip((mir(V)-A_)@u_,0,9),u_),axis=1));W=wtorso(V)*(1-arm_)[:,None]+np.where(V[:,:1]>0,warm(V,'L'),warm(V,'R'))*arm_[:,None];cen=V[i].mean(1);tc=along(cen);sleeve=(cen[:,0]<-.09)&(tc>-.05);lsl=(cen[:,0]>.09)&(tc>.12)
SH0=i.copy()
def some(name,V,T,W,k,**a):q,j=np.unique(T[k],return_inverse=True);return add(name,V[q],j.reshape(-1,3),W[q],N=normals(V,T)[q],**a)
def collar(V):
    '''top button open: the wings of the collar fall apart'''
    f=sm(1.225,1.27,V[:,1])*sm(1.345,1.31,V[:,1])*sm(.015,.05,V[:,2]);s=np.sign(V[:,0]);return V+np.stack([s*f*(.009+.004*(s<0)),-.005*f,-.003*f],1)
V=collar(V);dip=lambda V:np.where(V[:,2]>.02,(.0395*np.clip((V[:,1]-1.158)/.092,0,1)**.85)*(V[:,1]>1.158)*(V[:,1]<1.275)-abs(V[:,0]),-.01)       # and the front opens down to the next button
VN=normals(V,i);V,i,(W,VN)=clip(V,i,dip(V),[W,VN]);a_,b_=[clip(V,i,s*(V[:,2]-.002),[W,VN]) for s in(1,-1)];V,i,W,VN=np.concatenate([a_[0],b_[0]]),np.concatenate([a_[1],b_[1]+len(a_[0])]),*[np.concatenate([a_[2][k],b_[2][k]]) for k in(0,1)]      # cut down the side, where the slipped jacket will later cover it: a straight edge
cen=V[i].mean(1);tc=along(cen);c=mir(cen);c=np.linalg.norm(c-A_-np.outer(np.clip((c-A_)@u_,0,La),u_),axis=1)<.056;sleeve=c&(cen[:,0]<-.09)&(tc>-.05);lsl=c&(cen[:,0]>.09)&(tc>.12);back=(cen[:,2]<-.005)&(abs(cen[:,0])<.12)
seen=(cen[:,1]>.965)&(abs(cen[:,0])<.098)&(cen[:,2]>.0)|(cen[:,1]>1.27);SH=(V,i,W)
def some(name,k,**a):q,j=np.unique(i[k],return_inverse=True);return add(name,V[q],j.reshape(-1,3),W[q],N=VN[q],cell='shirt',kind='cotton',**a)
some('button',seen&~(sleeve|lsl));near=(sleeve|lsl)&(tc<.42)&(cen[:,2]>-.045);some('open',~seen&~(sleeve|lsl|back)|near);some('off',(sleeve&~near)|(back&~seen&~lsl));hide('button',shirt)
# his chest in the opening: a smooth piece of skin that runs up onto the neck and takes over its shade and its place in the picture
FC=get('face');fk=(FC.V[:,1]<1.33)&(FC.V[:,2]>.0);nt=cKDTree(FC.V[fk]);nx=cKDTree(FC.V[fk][:,:2]);g=[]
for y in np.linspace(1.140,1.290,13):
    row=[]
    for x in np.linspace(-1,1,13)*np.interp(y,[1.14,1.20,1.29],[.020,.044,.056]):
        c=.0980-.62*(y-1.14)*.55-3.2*x*x*np.interp(y,[1.14,1.29],[.8,1.9]);row.append([x,y,c])
    g.append(row)
V,T1=grid(np.array(g));T1=T1 if normals(V,T1)[:,2].sum()>0 else T1[:,::-1];FS=sv_=np.concatenate([FC.V[FC.T][k_] for k_ in [(FC.V[FC.T][...,1].max(1)<1.36)&(FC.V[FC.T][...,2].mean(1)>0)]]);SV=V0_=np.concatenate([p.V[p.T] for p in NEW if p.name=='button'])
def drop(TR,V):
    '''how far forward the surface TR is at the places V (-9: not there)'''
    A,B_,C=TR[:,0],TR[:,1],TR[:,2];d=(B_[:,1]-C[:,1])*(A[:,0]-C[:,0])+(C[:,0]-B_[:,0])*(A[:,1]-C[:,1]);d=np.where(abs(d)<1e-12,1e-12,d);o=np.full(len(V),-9.)
    for i,(x,y) in enumerate(V[:,:2]):
        a=((B_[:,1]-C[:,1])*(x-C[:,0])+(C[:,0]-B_[:,0])*(y-C[:,1]))/d;b=((C[:,1]-A[:,1])*(x-C[:,0])+(A[:,0]-C[:,0])*(y-C[:,1]))/d;q=(a>-.02)&(b>-.02)&(a+b<1.02)
        if q.any():o[i]=(a*A[:,2]+b*B_[:,2]+(1-a-b)*C[:,2])[q].max()
    return o
onneck=drop(FS,V);cl=drop(SV,V);z=V[:,2].copy();k=onneck>-1;top_=sm(1.245,1.285,V[:,1]);z[k]=np.maximum(np.where(onneck[k]>z[k]-.02,onneck[k]+.0012*(1-top_[k])-.0010*top_[k],z[k]),0);kk=(cl>-1)&~k;z[kk]=np.minimum(z[kk],cl[kk]-.0035)
Z=z.reshape(13,13)
for _ in range(3):Z[1:-1]=np.where(k.reshape(13,13)[1:-1]&(V[:,1].reshape(13,13)[1:-1]>1.262),Z[1:-1],.25*Z[:-2]+.5*Z[1:-1]+.25*Z[2:]);Z[:,1:-1]=.25*Z[:,:-2]+.5*Z[:,1:-1]+.25*Z[:,2:]
V[:,2]=Z.ravel();_,j=nt.query(V*[1,1,1]);j=np.nonzero(fk)[0][j];up=np.clip((V[:,1]-1.235)/.03,0,1)[:,None];n=normals(V,T1)*(1-up)+FC.N[j]*up;n/=np.linalg.norm(n,axis=1,keepdims=True)
_,jl=nx.query(np.c_[V[:,0]*.8,np.maximum(V[:,1],1.262)]);jl=np.nonzero(fk)[0][jl];p=add('button',V,T1,wtorso,U=FC.U[jl],kind='skin',N=n);p.lit=FC.ao[jl]
t_=np.linspace(.40,1.06,12);c=np.where(t_[:,None]<1,A_+np.outer(np.minimum(t_,1)*La,u_),E_+np.outer(np.maximum(t_-1,0)*Lf,v_));r=ip(t_,[.40,.52,.66,.8,1.06],[.0300,.0405,.0440,.0420,.0340]);rr=r+.0016*np.sin(t_*31)
V,T1=tube(c*[-1,1,1],np.stack([rr,rr*1.05],1),16);add('off',V,T1,warm(V,'R'),'shirt',kind='cotton')
for p in every('stud'):moves('button',p,p.V+[0,0,float((front(0,p.V[:,1].mean())-p.V[:,2].min())[0])-.002],p.N)
# a sash of satin round the waist
yy=np.array([.846,.852,.862,.866,.876,.880,.891,.897,.901]);out=np.array([.000,.0065,.0080,.0052,.0084,.0056,.0082,.0060,.000]);th=np.linspace(-np.pi,np.pi,41)[:-1];waist=np.concatenate([B[np.unique(T[m==1])],SH[0]]);waist=waist[(waist[:,1]>.83)&(waist[:,1]<.90)];wa=np.arctan2(waist[:,0],waist[:,2]);wr=np.hypot(waist[:,0],waist[:,2])
rad=np.array([np.sort(wr[abs((wa-a+np.pi)%(2*np.pi)-np.pi)<.16])[-3:].mean() for a in th]);rad=.25*np.roll(rad,1)+.5*rad+.25*np.roll(rad,-1)+.0025
g=np.array([[np.array([np.sin(a)*(rad[j]+o_),y_+.004*np.sin(a*1.+.6),np.cos(a)*(rad[j]+o_)]) for j,a in enumerate(th)] for y_,o_ in zip(yy,out)]);V,T1=grid(g,True);T1=T1 if ((V-[0,.87,0])*normals(V,T1)*[1,0,1]).sum()>0 else T1[:,::-1];add('open',V,T1,wtorso,'plum',kind='satin')
# ---------- the jacket hangs open
CV=K['cap']['v']-[0,lo,0];CN=K['cap']['n']/np.linalg.norm(K['cap']['n'],axis=1,keepdims=True);CL=K['cap']['U'][:,0].round().astype(int);two=cKDTree(np.concatenate([CV,CV-CN*.0068,CV-CN*.0045]))
def own(V):d,i=two.query(V);return np.tile(CL,3)[i]                                                                  # which piece of the pattern a point belongs to: 0 left front, 1 right front, 2 left sleeve, 3 right sleeve
def torn(p):l=lambda V:np.stack([np.linalg.norm(V[p.T[:,a]]-V[p.T[:,b]],axis=1) for a,b in((0,1),(1,2),(2,0))],1);c=p.open[p.T].mean(1);return (c[:,2]>0)&(c[:,1]<1.0)&((abs(c[:,0])<.056)|((l(p.open)>l(p.V)*1.7+.006).any(1)&(abs(p.V[p.T]).min(1)[:,0]<.02)))
def across(p):hide('open',p,~torn(p))                                 # what held the two fronts together
for p in every('jacket','lining','lapel','button','square','pocket'):
    if p.name=='button' and abs(p.V[:,0]).mean()>.03:continue
    X=p.V.copy()
    if p.name=='jacket':
        l=own(p.V)
        for s,q in((1,l%2==0),(-1,l%2==1)):X[q]=opened(p.V[q],s)
        p.open=X;moves('open',p,X);across(p);continue
    l=comps(p)
    for c in range(l.max()+1):
        k=l==c;mx=p.V[k][:,0].mean();sides=[(k,1 if mx>0 else -1)]
        if p.name=='lining' or abs(mx)<.02:sides=[(k&(p.V[:,0]>=0),1),(k&(p.V[:,0]<0),-1)]
        if p.name=='button':sides=[(k,-1)]
        for q,s in sides:
            if q.any():X[q]=opened(p.V[q],s)
    if p.name=='button':c=p.V.mean(0);X=p.V-c+opened(c[None],-1)[0]+[-.004,0,.002]
    p.open=X;moves('open',p,X)
    if p.name=='lining':across(p)
for p in every('jacket'):
    c=p.open[p.T].mean(1);k=(c[:,1]>.93)&~torn(p);q,j=np.unique(p.T[k],return_inverse=True);n=normals_like(p,p.open)[q];add('open',p.open[q]-n*.0016,j.reshape(-1,3)[:,::-1],p.W[q],'lining',kind='satin',N=-n)
for p in every('sleeve'):
    c=p.V[p.T].mean(1);k=(abs(c[:,0])<.26);q,j=np.unique(p.T[k],return_inverse=True);add('open',p.V[q]-p.N[q]*.0016,j.reshape(-1,3)[:,::-1],p.W[q],'lining',kind='satin',N=-p.N[q])
JV=np.concatenate([p.open for p in every('jacket','lapel')]);JV=JV[JV[:,2]>0];JT=cKDTree(JV[:,:2])

# ---------- small things
sv=np.concatenate([p.V for p in NEW if p.name in('button','open')]);sv=sv[sv[:,2]>.02];stree=cKDTree(sv[:,:2])
def over(x,y,lift=.0,jacket=False):
    '''a point on the front of the shirt (or on the open jacket, whichever is further out)'''
    x,y=np.atleast_1d(x),np.atleast_1d(y);z=front(x,y)
    if jacket:d,k=JT.query(np.stack([x,y],1),4);z=np.where(d[:,0]<.012,np.maximum(z,JV[k,2].max(1)),z)
    return np.stack([x,y,z+lift],1)
def ribbon(name,P_,w,W,twist=None,h=.0016,n=22):
    '''a silk ribbon along a path, as wide as w says'''
    P_=np.array(P_,float);t_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P_,axis=0),axis=1))];t_/=t_[-1];u=np.linspace(0,1,n);Q=np.stack(curve(np.c_[t_,P_],u),1);w=ip(u,np.linspace(0,1,len(w)),w);d=np.gradient(Q,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);nz=np.repeat([[0,0,1.]],n,0) if twist is None else np.stack(curve(np.c_[t_,np.array(twist,float)],u),1);x=np.cross(d,nz);x/=np.linalg.norm(x,axis=1,keepdims=True);f=np.cross(x,d)
    s=np.linspace(-1,1,5);g=np.array([[Q[k]+x[k]*w[k]*.5*c_+f[k]*(.0022*(1-c_*c_)*(1 if k%1==0 else 0)-.0009*abs(c_)) for c_ in s] for k in range(n)]);V,T1=grid(g);nn=normals(V,T1)
    if (nn*np.repeat(f,5,0)).sum()<0:T1=T1[:,::-1]
    V,T1,nn=thick(V,T1,h);return add(name,V,T1,W,'gold',kind='satin')
silk=lambda V:weights(len(V),chest=.8,neck=.2)
for s in(1,-1):ribbon('bow2',np.concatenate([[[s*.047,1.283,.040]],over([s*.036,s*.022,s*.008],[1.262,1.248,1.236],.004)]),[.013,.012,.010],silk,n=8)
for s,l in((1,.150),(-1,.200)):                                                                              # undone: its two ends hang from under the collar
    y=np.linspace(1.266,1.262-l,16);x=s*np.interp(1.262-y,[0,.03,.09,.2],[.040,.040,.037,.034+.004*(s<0)]);Q=over(x,y,0,True);z=Q[:,2]
    for _ in range(3):z=np.maximum(z,.25*np.r_[z[0],z[:-1]]+.5*z+.25*np.r_[z[1:],z[-1]])
    for _ in range(4):z[1:-1]=.25*z[:-2]+.5*z[1:-1]+.25*z[2:]
    Q[:,2]=z+.004+.003*np.sin(np.linspace(0,5,16)+s);tw=np.stack([s*(.35*np.sin(np.linspace(0,4.4,16))),0*y,1+0*y],1)
    ribbon('bow3',np.concatenate([[[s*.047,1.292,.030],[s*.0445,1.280,.052]],Q]),[.012,.012,.013,.015,.021,.028,.027,.021,.018,.021,.027,.032,.034,.0345],lambda V:weights(len(V),chest=1.),twist=np.concatenate([[[s*.7,0,.7],[s*.4,0,.9]],tw]),n=28)
# ---------- his left cuff has lost its link: it stands open and hangs down over the hand
cuffs=[p for p in every('cuff','link') if p.V[:,0].mean()>0];[hide('cuff',p) for p in cuffs];ax=v_;o1=np.array([.028,.02,-.004]);o1=o1-ax*(o1@ax);o1/=np.linalg.norm(o1);o2=np.cross(ax,o1);g=[]
for k,u in enumerate(np.linspace(0,1,9)):
    gap=.05+.50*u**1.4;f=np.linspace(gap,2*np.pi-gap*.9,25);e=np.exp(-((f-gap)/.5)**2)+.7*np.exp(-((2*np.pi-gap*.9-f)/.5)**2);rr=.0345+.0035*u+e*u*u*.009+.0012*np.sin(f*3+u*4)*u;c=E_+v_*(Lf-.050+.060*u);g.append(c+rr[:,None]*(np.cos(f)[:,None]*o1+np.sin(f)[:,None]*o2*1.05)+np.outer(e*u*.004,v_))
V,T1=grid(np.array(g));T1=T1 if ((V-np.repeat(np.array(g).mean(1),25,0))*normals(V,T1)).sum()>0 else T1[:,::-1];V,T1,n=thick(V,T1,.0022);held=lambda V:warm(V-np.outer(np.clip((mir(V)-E_)@v_-(Lf-.016),0,1),v_),'L');add('cuff',V,T1,held,'shirt',kind='cotton')
# ---------- somebody's red wine
def lifted(V,h=.0014):o=drop(np.concatenate([p.V[p.T] for p in NEW if p.name in('button','open') and p.kind!=KIND['skin']]),V);return np.where(o>-1,o,V[:,2])+h
def blot(x,y,r,seed,n=26):
    g_=np.random.default_rng(seed);a=np.linspace(0,2*np.pi,n,endpoint=False);q=1+.16*np.sin(a*2+g_.random()*6)+.10*np.sin(a*3+g_.random()*6)+.07*np.sin(a*5+g_.random()*6);R=[(0,(.86,.46,.50)),(.55,(.85,.42,.47)),(.86,(.74,.27,.33)),(1.,(.60,.14,.21))];P_=[np.array([[x,y]])]+[np.stack([x+np.cos(a)*r*q*k,y+np.sin(a)*r*q*k*1.12],1) for k,_ in R[1:]];Q=np.concatenate(P_);V=over(Q[:,0],Q[:,1]);V[:,2]=lifted(V);T1=[(0,1+i,1+(i+1)%n) for i in range(n)]
    for k in range(2):
        for i in range(n):a_,b_=1+k*n+i,1+k*n+(i+1)%n;T1+=[(a_,a_+n,b_+n),(a_,b_+n,b_)]
    T1=np.array(T1);T1=T1 if normals(V,T1)[:,2].sum()>0 else T1[:,::-1];add('stain',V,T1,wtorso,'shirt',kind='cotton',tint=np.concatenate([np.array([R[0][1]])]+[np.repeat([c],n,0) for _,c in R[1:]]))
for q in((-.024,1.062,.0150,1),(-.034,1.030,.0052,2),(-.016,1.026,.0034,3),(-.041,1.083,.0030,4)):blot(*q)
# ---------- the tail of the shirt has come out, on his right
tr=B[np.unique(T[m==1])];tr=tr[tr[:,2]>0];tt=cKDTree(tr[:,:2]);g=[]
for u in np.linspace(0,1,11):
    row=[]
    for s in np.linspace(-1,1,13):
        x=-.053+s*(.041+.006*u);bot=.712+.030*abs(s)**2.6+.012*(s>0)*s;y=.872+(bot-.872)*u;d,k=tt.query([[x,y]],4);z=tr[k[0],2].max()+.0045+.0065*u+.0055*np.sin(s*5.2+.7+u*1.1)*u-.010*np.clip(1-u*5,0,1);row.append([x,y,z])
    g.append(row)
V,T1=grid(np.array(g));T1=T1 if normals(V,T1)[:,2].sum()>0 else T1[:,::-1];V=relax(V,T1,4,.4);V,T1,n=thick(V,T1,.0022)
def wleg(V):
    y=V[:,1];W=weights(len(V));up=sm(.66,.80,y);s=sm(-.03,.03,V[:,0]);W[:,IX['hips']]=up;W[:,IX['legL']]=(1-up)*s;W[:,IX['legR']]=(1-up)*(1-s);return W
add('tail',V,T1,wleg,'shirt',kind='cotton')
# ---------- his hair: one lock loose; later the whole quiff has given up
HA=get('hair');FT=FC.V[FC.T];FT=FT[FT[...,2].mean(1)>.02]
def lock(name,path,w,h,seed,taper=(.55,.05),rows=15,n=8,box=(408,1896,42,146),off=.0045):
    P_=np.array(path,float);f=drop(FT,P_);k=(f>-1)&(P_[:,1]<1.672);P_[k,2]=np.maximum(P_[k,2],f[k]+off);V,T1,U=tress(P_,w,h,rows=rows,n=n,out=(0,1.55,0),taper=taper,seed=seed);return add(name,V,T1,head_,U=in_box(box,U,seed,.7),kind='hair')
HT=HA.V[HA.T];HT=HT[HT[...,2].max(1)>.05]
def loose(q,b,HT=HT):
    '''from out of the hair (b: how far it stands off) down onto the forehead'''
    q=np.array(q,float);zh=drop(HT,q);zf=drop(FT,np.c_[q[:,0],np.minimum(q[:,1],1.670)]);z=np.where(b[:,1]>0,np.maximum(zf+b[:,1],zh+.0065),zh+b[:,0]);return np.c_[q,z]
lock('strand',loose([(.024,1.712),(.030,1.700),(.037,1.684),(.041,1.662),(.040,1.638),(.034,1.614),(.025,1.597)],np.array([[-.010,0],[.001,0],[.007,0],[0,.026],[0,.014],[0,.007],[0,.004]])),[.0070,.0092,.0095,.0080,.0056,.0026],[.0045,.0052,.0048,.0036,.0022],3)
lock('strand',loose([(.038,1.708),(.045,1.695),(.052,1.678),(.055,1.655),(.051,1.630)],np.array([[-.010,0],[.001,0],[.006,0],[0,.018],[0,.007]])),[.0050,.0060,.0052,.0034,.0016],[.0032,.0036,.0030,.0018],7)
fw=lambda V:sm(.045,.115,V[:,2])*np.maximum(sm(1.640,1.675,V[:,1]),sm(.125,.150,V[:,2])*sm(1.56,1.60,V[:,1]))
def fallen(V):
    w=fw(V);a=w*(.56+.10*np.clip(-V[:,0]/.06,-1,1));c=np.array([0,1.668,.100]);d=V-c;X=V.copy();y,z=d[:,1],d[:,2];X[:,1]=c[1]+y*np.cos(a)-z*np.sin(a);X[:,2]=c[2]+y*np.sin(a)*.72+z*np.cos(a);X[:,1]-=w*.010+w*sm(.15,.21,V[:,2])*.012;X[:,0]+=w*(.010+.05*(V[:,1]-1.66));return X
def outof(X,V,r=.036):
    '''a whole lock gives way together where part of it would go into the forehead'''
    f=drop(FT,np.c_[X[:,0],np.minimum(X[:,1],1.671)]);lack=np.where((X[:,1]<1.690)&(f>-1)&(fw(V)>.02),np.clip(f+.0025-X[:,2]-np.clip(X[:,1]-1.671,0,1)*.8,0,.05),0);b=np.nonzero(lack>0)[0]
    if len(b)==0:return X
    d,i=cKDTree(X[b]).query(X,min(400,len(b)),distance_upper_bound=r);l=np.r_[lack[b],0][np.minimum(i,len(b))]*np.clip(1-(np.where(np.isfinite(d),d,r)/r)**2,0,1);X=X.copy();X[:,2]+=l.max(1)*np.clip(fw(V)*4,0,1);return X
X=fallen(HA.V)
for _ in range(3):X=outof(X,HA.V)
moves('flop',HA,X)
XT=X[HA.T];XT=XT[XT[...,2].max(1)>.05]
lock('flop',loose([(.026,1.706),(.034,1.694),(.041,1.676),(.044,1.654),(.041,1.632),(.034,1.612)],np.array([[-.010,0],[.001,0],[.005,0],[0,.018],[0,.010],[0,.005]]),XT),[.0062,.0084,.0086,.0072,.0048,.0024],[.0042,.0048,.0042,.0032,.0020],3)
# ---------- pink: how much of it every point of the face takes
tip=FC.V[FC.V[:,2].argmax()];PINK=np.exp(-((FC.V-tip-[0,.004,-.006])**2).sum(1)/.018**2)
for s in(1,-1):PINK=np.maximum(PINK,.62*np.exp(-(((FC.V-[s*.062,1.487,.098])/[.021,.017,.030])**2).sum(1)))
# ---------- the finale: his tie round his head, the knot over his left ear
th=np.linspace(-np.pi,np.pi,49)[:-1];yb=1.634-.030*(1-np.cos(th))*.5+.010*np.sin(th);Cb=np.array([0,0,.02])
def radii(V,y,h,q):
    a_=np.arctan2(V[:,0]-Cb[0],V[:,2]-Cb[2]);r_=np.hypot(V[:,0]-Cb[0],V[:,2]-Cb[2]);o=[]
    for a,y_ in zip(th,y):k=(abs((a_-a+np.pi)%(2*np.pi)-np.pi)<.12)&(abs(V[:,1]-y_)<h);o.append(np.percentile(r_[k],q) if k.sum()>3 else 0)
    return np.array(o)
fc=FC.V[FC.V[:,1]>1.55];fc=fc[(fc[:,2]>.0)]
def round_(y):
    s_=radii(fc,y,.012,95);h_=radii(X,y,.012,92);r=np.where(s_>0,np.clip(h_,s_+.0075,s_+.016),h_)
    for _ in range(9):r=np.maximum(r,.5*np.roll(r,1)+.5*np.roll(r,-1))
    for _ in range(5):r=.25*np.roll(r,1)+.5*r+.25*np.roll(r,-1)
    return r
R1,R0=round_(yb+.009),round_(yb-.009);g=[]
for u,o_ in((-1,.0004),(-.86,.0040),(-.30,.0052),(.05,.0036),(.40,.0050),(.86,.0040),(1,.0004)):
    r=(R1*(u+1)+R0*(1-u))/2+.0010+o_;g.append(np.stack([np.sin(th)*r,yb+u*.0115+.0015*np.sin(th*5+u),.02+np.cos(th)*r],1))
def pressed(V):
    '''the hair under the band lies flat'''
    a=np.arctan2(V[:,0],V[:,2]-.02);r=np.hypot(V[:,0],V[:,2]-.02);y=np.interp(a,th,yb,period=2*np.pi);R=np.interp(a,th,(R1+R0)/2,period=2*np.pi);d=V[:,1]-y;q=np.clip(r-R+.001,0,1)*np.where(d>0,np.exp(-(np.clip(d-.009,0,1)/.017)**2),np.exp(-(np.clip(-d-.009,0,1)/.024)**2));o=V.copy();k=(r-q)/r;o[:,0]*=k;o[:,2]=.02+(V[:,2]-.02)*k;return o
moves('tie',HA,pressed(X))
for p in [p for p in NEW if p.name=='flop']:add('tie',pressed(p.V),p.T,p.W,U=p.U,kind='hair')
V,T1=grid(np.array(g),True);T1=T1 if ((V-[0,1.62,.02])*normals(V,T1)*[1,0,1]).sum()>0 else T1[:,::-1];add('tie',V,T1,head_,'gold',kind='satin');ka=1.38;kr=np.interp(ka,th,R1);kc=np.array([np.sin(ka)*(kr+.008),np.interp(ka,th,yb),.02+np.cos(ka)*(kr+.008)])
a_=np.linspace(0,np.pi,7);b_=np.linspace(0,2*np.pi,11)[:-1];V=np.array([[ [np.cos(p_)*.0,0,0] if 0 else [.0105*np.sin(p_)*np.cos(q_),.0150*np.cos(p_),.0125*np.sin(p_)*np.sin(q_)] for q_ in b_] for p_ in a_]);V,T1=grid(V,True);V=V@np.array([[1,0,0],[0,.97,-.25],[0,.25,.97]]).T+kc;T1=T1 if ((V-kc)*normals(V,T1)).sum()>0 else T1[:,::-1];add('tie',V,T1,head_,'gold',kind='satin')
o_=np.array([np.sin(ka),0,np.cos(ka)])
for q in([[0,0,0],[.012,-.010,-.012],[.017,-.040,-.022],[.016,-.080,-.026],[.020,-.122,-.034]],[[0,0,0],[.014,.004,-.018],[.024,-.016,-.036],[.026,-.050,-.046],[.024,-.086,-.058]]):
    q=np.array(q);ribbon('tie',kc+q,[.010,.014,.020,.026,.024,.022,.027,.031],head_,twist=np.repeat([[1.,.25,.25]],5,0),n=16)
# ---------- the jacket slips off his right shoulder: the single skin it was sewn from, open in front, drawn down over the arm and left to fall
def slipped():
    f=KEEP and os.path.join(KEEP,'off.pkl')
    if f and os.path.exists(f) and not os.environ.get('AGAIN'):return pickle.load(open(f,'rb'))
    _,a,i=np.unique(np.round(CV,5),axis=0,return_index=True,return_inverse=True);i=i.ravel();Q=CV[a];L=CL[a];T0=i[K['cap']['t']];T0=T0[(T0[:,0]!=T0[:,1])&(T0[:,1]!=T0[:,2])&(T0[:,2]!=T0[:,0])]
    if (Q[T0].mean(1)*np.cross(Q[T0[:,1]]-Q[T0[:,0]],Q[T0[:,2]]-Q[T0[:,0]])*[1,0,1]).sum()<0:T0=T0[:,::-1]
    O=Q.copy();CW=K['cap']['W'][a]
    for s,k in((1,(L%2==0)&(L<2)),(-1,(L%2==1)&(L<2))):O[k]=opened(Q[k],s)
    mid_=(abs(Q[:,0])<1e-4);O[mid_]=Q[mid_];X,T1,pr=split(O,T0,1);R,_,_=split(Q,T0,1);Lx=np.r_[L,np.maximum(L[pr[:,0]],L[pr[:,1]])]
    # the body: the figure, its arms, trousers and hands, the sash
    bv,bt,_=split(B,T,1);C_=[(bv,bt)]+[(p.V,p.T) for p in NEW if p.kind!=KIND['skin'] and (p.name=='off' or p.name=='open' and np.allclose(p.U[0],CELL['plum']))];P_,N_=[],[]
    for a_,b_ in C_:n_=normals(a_,b_);cn=np.cross(a_[b_[:,1]]-a_[b_[:,0]],a_[b_[:,2]]-a_[b_[:,0]]);l_=np.linalg.norm(cn,axis=1,keepdims=True);k=l_[:,0]>1e-10;q=np.unique(b_);P_+=[a_[q],a_[b_].mean(1)[k]];N_+=[n_[q],(cn/np.maximum(l_,1e-12))[k]]
    bod=Body(np.concatenate(P_),np.concatenate(N_))
    # the way down over the shoulder, on the outside of the jacket: how far along it a point lies
    k=(Lx==3)&(abs(R[:,2]+.012)<.02);w=R[k];nt_=bod.out(w,0)[1];w=w[(nt_[:,1]>.25)|(nt_[:,0]<-.6)];s0=np.array([[-.072,1.306],[-.112,1.292],[-.143,1.258],[-.168,1.208],[-.190,1.158],[-.213,1.103],[-.247,1.028],[-.283,.954],[-.303,.903]]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(s0,axis=0),axis=1))];way=lambda s:np.stack([np.interp(s,d,s0[:,0]),np.interp(s,d,s0[:,1])],1);fine=np.linspace(0,d[-1],400);wt=cKDTree(way(fine));_,j=wt.query(R[:,:2]);s=fine[j]
    led=np.nonzero((Lx==3)&(R[:,1]>1.15)&(abs(R[:,2]+.012)<.030)&(s<.062)&(np.linalg.norm(R[:,:2]-way(s),axis=1)<.012))[0];cuffs_=np.nonzero((Lx==3)&(along(R)>1.84))[0];still=np.nonzero(((Lx==2)|((R[:,0]>.085)&(R[:,1]>1.10)))|((R[:,0]>.045)&(R[:,1]>1.27)))[0];print('held',len(led),len(cuffs_),len(still),'points',len(X))
    vr=v_*[-1,1,1];cu=X[cuffs_];cc_=cu.mean(0);cu_=cc_+(cu-cc_)*1.10;ix=np.concatenate([led,cuffs_,still]);far=.150;base=R[led]-np.c_[way(s[led]),np.zeros(len(led))]
    def hold(f):
        up=.012*np.sin(np.pi*min(1,f));a_=way(s[led]+far*f);p=np.c_[a_,np.zeros(len(led))]+base*[1,1,.92];p[:,0]-=up+.004*f;p[:,1]+=up*.6;return (ix,np.concatenate([p,cu+(cu_-cu)*f+vr*.046*f,X[still]])) if f<1 else (ix[len(led):],np.concatenate([cu_+vr*.046,X[still]]))
    q=(Lx==3)*sm(.85,1.15,along(R));Z=drape(X,T1,R,bod,hold,squash=.40,bend=.10,heavy=1-.66*q,grip=.35+.39*q,say=True);k=(Lx==3)*sm(.55,.8,along(Z))*sm(2.07,2.0,along(Z));L_=links(len(Z),T1).tocsr().astype(float);d=np.asarray(L_.sum(1))
    for _ in range(3):Z=Z+((L_@Z)/d-Z)*(.45*k)[:,None]
    q,nn,_=bod.out(Z,.0062);Z=Z+nn*(q*k)[:,None];o=(X,R,Z,T1,Lx,T0,np.concatenate([CW,CW[pr].mean(1)]))
    if f:pickle.dump(o,open(f,'wb'))
    return o
X0,XR,XZ,XT1,XL,XT0,XC=slipped()
# which bone leads it: the sleeve goes with the arm, the back and the fronts with the trunk, and the yoke between them a little with each
def led_by():
    W0=np.where(((XL==2)|(XZ[:,0]>.03))[:,None],XC,wtorso(XZ));Wa=warm(XZ,'R');s_=along(XZ);arm=(XL==3)&(s_>.55);trunk=(XZ[:,1]<.93)&(XL<2)|(XZ[:,0]>.0)|(XL==2);W=np.where(arm[:,None],Wa,W0);L_=links(len(XZ),XT1).tocsr().astype(float);d=np.asarray(L_.sum(1)).ravel();fix=arm|trunk
    for _ in range(500):W=np.where(fix[:,None],W,(L_@W)/np.maximum(d,1)[:,None])
    return W/W.sum(1,keepdims=True)
XW=led_by();XN=normals(XZ,XT1);rim=np.sort(np.concatenate([XT1[:,[0,1]],XT1[:,[1,2]],XT1[:,[2,0]]]),1);rim,c=np.unique(rim,axis=0,return_counts=True);rim=np.unique(rim[c==1])
k=~(XL[XT1]==2).all(1);q,j=np.unique(XT1[k],return_inverse=True);o_=add('off',XZ[q],j.reshape(-1,3),XW[q],'suit',kind='wool',N=XN[q]);o_.D=None;o_.rim=np.isin(q,rim);o_.S=np.stack([(XL[q]==3)*1.,along(XZ[q])],1);o_.U=o_.S;simplify(o_,.36,o_.rim);z_=cKDTree(XZ).query(o_.V)[1];o_.U=np.repeat(np.array([CELL['suit']]),len(o_.V),0);o_.U1=np.stack([1.03+(X0[z_][:,0]+X0[z_][:,2]*.6+.5)/1.6,(X0[z_][:,1]%1.6)/1.6],1)
s_=along(XZ[z_]);in_=(XL[z_]==3)&(s_>1.50)&(s_<1.92);k=~in_[o_.T].all(1);q,j=np.unique(o_.T[k],return_inverse=True);add('off',o_.V[q]-o_.N[q]*((.0026+.0030*sm(1.25,1.4,s_[q])*(s_[q]<1.7)*(XL[z_[q]]==3))*~np.isin(z_[q],rim))[:,None],j.reshape(-1,3)[:,::-1],o_.W[q],'lining',kind='satin',N=-o_.N[q])
def onto(P,q):
    '''the nearest place on the piece q → that place, the way out there, the bones that lead it: what lies on the cloth moves exactly as the cloth does'''
    t3=q.V[q.T];_,i=cKDTree(t3.mean(1)).query(P,40);a=t3[i];d0,d1,d2=a[...,1,:]-a[...,0,:],a[...,2,:]-a[...,0,:],P[:,None]-a[...,0,:];dot=lambda x,y:(x*y).sum(-1)
    A,B_,C=dot(d0,d0),dot(d0,d1),dot(d1,d1);den=np.maximum(A*C-B_*B_,1e-18);v=(C*dot(d2,d0)-B_*dot(d2,d1))/den;w=(A*dot(d2,d1)-B_*dot(d2,d0))/den;b=np.clip(np.stack([1-v-w,v,w],-1),0,None);b/=b.sum(-1,keepdims=True)
    c=(a*b[...,None]).sum(2);j=np.linalg.norm(c-P[:,None],axis=2).argmin(1);k=np.arange(len(P));b,c,T_=b[k,j],c[k,j],q.T[i[k,j]];n=(q.N[T_]*b[...,None]).sum(1);return c,n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12),(q.W[T_]*b[...,None]).sum(1)
for p in every('jacket','lining','lapel','collar','sleeve','button','pocket','square'):
    if p.name=='sleeve' and p.V[:,0].mean()>0 or p.name=='button' and p.V[:,0].mean()>.1:continue
    if p.name in('lapel','collar','button','pocket','square'):
        V,R_=carried(getattr(p,'open',p.V),X0,XZ,XT1);n=normals_like(p,p.open) if hasattr(p,'open') else p.N;w_=cKDTree(XZ).query(V,6)[1]
        if p.name in('lapel','collar'):
            i0=cKDTree(X0).query(getattr(p,'open',p.V),6)[1];h0=((getattr(p,'open',p.V)[:,None]-X0[i0])*normals(X0,XT1)[i0]).sum(2).mean(1);h1=((V[:,None]-XZ[w_])*XN[w_]).sum(2).min(1);V=V+XN[w_].mean(1)*np.where(h0>-.001,np.clip(np.maximum(h0,.0035)-h1,0,.02),0)[:,None];c_,n_,_=onto(V,o_);h1=((V-c_)*n_).sum(1);V=V+n_*np.where(h0>-.001,np.clip(.0042-h1,0,.02),0)[:,None]
        moves('off',p,V,np.einsum('nij,nj->ni',R_,n),onto(V,o_)[2])
    else:hide('off',p)
    if p.name=='lapel':c=V[p.T].mean(1);n=np.cross(V[p.T[:,1]]-V[p.T[:,0]],V[p.T[:,2]]-V[p.T[:,0]]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;hide('off',p,(n*XN[cKDTree(XZ).query(c)[1]]).sum(1)>-.35)                      # its back lies on the cloth: nobody sees it, unless the front swings
[hide('off',p) for p in every('cuff','link') if p.V[:,0].mean()<0]                                                    # the sleeve has swallowed it
# of the shirt only what can ever be seen: nothing far under the cloth
far_=cKDTree(XZ[rim]);ct=cKDTree(XZ)
for p in list(NEW):
    if p.name=='off' and np.allclose(p.U[0],CELL['shirt']) or p.name=='open' and np.allclose(p.U[0],CELL['shirt']):
        c=p.V[p.T].mean(1);n=np.cross(p.V[p.T[:,1]]-p.V[p.T[:,0]],p.V[p.T[:,2]]-p.V[p.T[:,0]]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;d,i=ct.query(c,8);w=XZ[i]-c[:,None];on=((w*n[:,None]).sum(2)>-.002).mean(1)>.7;gone=on&(d[:,0]<.060)&(far_.query(c)[0]>.024)&((c[:,2]<.015)|(n[:,2]<-.05)|((c[:,2]<.028)&(c[:,0]<-.05)&(n[:,0]<-.3)))&(c[:,0]>-.135)&~((c[:,1]<1.115)&(c[:,2]>.002));gone|=on&(d[:,0]<.035)&(far_.query(c)[0]>.034)&(c[:,0]<-.135)&((n[:,2]<.25)|(n[:,0]<-.5));gone|=(((w*n[:,None]).sum(2)>-.004).mean(1)>.6)&(d[:,0]<.10)&(far_.query(c)[0]>.020)&(n[:,2]<.1)&(c[:,2]<.0)&(c[:,0]<-.05)&(c[:,0]>-.17)&(c[:,1]<1.17);gone|=(c[:,1]<1.115)&(c[:,1]>.94)&(c[:,2]<.002)&(c[:,2]>-.03)&(c[:,0]<-.06)&(c[:,0]>-.112);gone&=~((c[:,1]>1.18)&(c[:,2]<.02)&(far_.query(c)[0]<.064))
        dv,iv=ct.query(p.V,8);on_=((XZ[iv]-p.V[:,None])*p.N[:,None]).sum(2);p.V=p.V-p.N*(.007*np.clip(((on_>-.004).mean(1)-.5)*3,0,1)*sm(.02,.05,far_.query(p.V)[0])*sm(.06,.045,dv[:,0])*sm(.05,.02,p.V[:,2]))[:,None]-p.N*(.014*sm(.16,.30,along(p.V))*(p.V[:,0]<-.12)*sm(.012,.03,far_.query(p.V)[0]))[:,None]      # and what stays gives way a little
        if p.name=='open' and gone.any():
            a_=Piece();a_.__dict__.update(p.__dict__);a_.until='off';NEW.append(a_)
            for q_,k_ in((a_,gone),(p,~gone)):q,j=np.unique(q_.T[k_],return_inverse=True);q_.T=j.reshape(-1,3);[setattr(q_,k,getattr(q_,k)[q]) for k in('V','N','W','U','U1')]
        elif gone.any():p.T=p.T[~gone];q,j=np.unique(p.T,return_inverse=True);p.T=j.reshape(-1,3);[setattr(p,k,getattr(p,k)[q]) for k in('V','N','W','U','U1')]
for p in NEW:
    if p.name=='open' and np.allclose(p.U[0],CELL['lining']):p.until='off'                                       # the new skin brings its own lining
# ---------- the twelve steps of the evening (0: as he always was): what shows from which step to which
STEPS=dict(bow1=(1,2),strand=(2,9),bow2=(3,6),button=(3,12),pink=(4,12),open=(5,12),cuff=(6,12),bow3=(7,12),stain=(8,12),tail=(9,12),flop=(10,11),off=(11,12),tie=(12,12))
def worn(n):return [k for k,(a,b) in STEPS.items() if a<=n<=b]
def shown(n):s=worn(n);return [p for p in NEW if p.name in s and getattr(p,'until','') not in s]
# ---------- how much light reaches the new pieces, as light() in base_kit.py does it for the old ones
def scene(n):
    s=worn(n);o=[]
    for p in BASE:
        V=p.V;k=np.ones(len(p.T),bool)
        for st in s:
            for q,V_,*_ in MOVE.get(st,[]):V=V_ if q is p else V
            for q,i in HIDE.get(st,[]):
                if q is p:k[i]=False
        o.append((V,p.T[k]))
    return o+[(p.V,p.T) for p in shown(n)]
def lit(P_,n,rays=32,far=.22,floor=.42):
    from mathutils.bvhtree import BVHTree;from mathutils import Vector
    V,T_=join(*[(v,t_) for v,t_ in scene(n) if len(t_)]);b=BVHTree.FromPolygons([Vector(v) for v in V],T_.tolist());k=(np.arange(rays)+.5)/rays;ph=np.arange(rays)*2.39996;D=np.stack([np.sqrt(k)*np.cos(ph),np.sqrt(k)*np.sin(ph),np.sqrt(1-k)],1)
    for p in P_:
        a=np.empty(len(p.V))
        for i,(v,n_) in enumerate(zip(p.V,p.N)):
            t_=np.cross(n_,[0,1,0] if abs(n_[1])<.9 else [1,0,0]);t_/=np.linalg.norm(t_)+1e-9;w=D@np.stack([t_,np.cross(n_,t_),n_]);s=Vector(v+n_*.003);h=0.
            for d in w:
                q=b.ray_cast(s,Vector(d),far)[3]
                if q is not None:h+=1-(q/far)*.6
            a[i]=1-h/rays
        _,i=np.unique(np.round(p.V,5),axis=0,return_inverse=True);i=i.ravel();L_=links(i.max()+1,i[p.T]).tocsr().astype(float);d=np.maximum(np.asarray(L_.sum(1)).ravel(),1);m_=np.bincount(i,a)/np.bincount(i)
        for _ in range(4):m_=.5*m_+.5*(L_@m_)/d
        p.lit=floor+(1-floor)*np.clip(m_[i],0,1)**.8
def shade():
    f=KEEP and os.path.join(KEEP,'lit.pkl');key=[(p.name,len(p.V),round(float(p.V.sum()),4)) for p in NEW]
    if f and os.path.exists(f):
        k,o=pickle.load(open(f,'rb'))
        if k==key:
            for p,l in zip(NEW,o):p.lit=l
            return
    when={k:a for k,(a,b) in STEPS.items()};when['button']=5
    for n in sorted(set(when.values())):lit([p for p in NEW if (11 if np.allclose(p.U[0],CELL['shirt']) and p.name in('button','open') and not getattr(p,'until',None) else when[p.name])==n and p.lit is None and p.name!='stain'],n)
    sh_=[p for p in NEW if p.name in('button','open') and np.allclose(p.U[0],CELL['shirt'])];tr_=cKDTree(np.concatenate([p.V for p in sh_]));al=np.concatenate([p.lit for p in sh_])
    for p in NEW:
        if p.name=='stain':p.lit=al[tr_.query(p.V,4)[1]].mean(1)
    if f:pickle.dump((key,[p.lit for p in NEW]),open(f,'wb'))
if not os.environ.get('APART_DRY') or os.environ.get('SHADE'):shade()
# ---------- into the file: one block of bytes behind everything that was there, and a list of what is where. src/scene/cast/apart.js reads it
def store():
    import json,struct,shutil
    if KEEP and os.path.exists(os.path.join(KEEP,'host.glb')) and os.path.abspath(OUT)!=os.path.abspath(os.path.join(KEEP,'host.glb')):shutil.copyfile(os.path.join(KEEP,'host.glb'),OUT)
    b=open(OUT,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bin_=bytearray(b[28+n:]);D=bytearray()
    def put(a,ty):
        while len(D)%4:D.append(0)
        o=len(D);D.extend(np.ascontiguousarray(a).astype(ty).tobytes());return o
    ps=sorted(NEW,key=lambda p:list(STEPS).index(p.name));cat=lambda f:np.concatenate([f(p) for p in ps])
    def bones_(W):i=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,i,1);w=w/w.sum(1,keepdims=True);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1);return np.where(w8>0,i,0),w8
    J_,W_=bones_(cat(lambda p:p.W));q8=lambda N_:np.round(np.clip(N_/np.maximum(np.linalg.norm(N_,axis=1,keepdims=True),1e-9),-1,1)*127);V=cat(lambda p:p.V)*S;c=[]
    for p in ps:
        l=np.clip(p.lit,0,1);x=np.stack([255*l**.85,255*l**1.1,255*l**1.1,np.full(len(l),p.kind*32.)],1)
        if p.tint is not None:x[:,:3]*=np.broadcast_to(np.array(p.tint,float),(len(l),3))
        if p.kind==2:x[:,2]=strand(p);x[:,3]=72
        c.append(np.round(x))
    T_=[];lst=[];v0=t0_=0
    for p in ps:T_.append(p.T+v0);lst.append([p.name,v0,len(p.V),t0_,len(p.T)]+([p.until] if getattr(p,'until',None) else []));v0+=len(p.V);t0_+=len(p.T)
    A=dict(count=len(V),position=put(np.round(V/2*32767),'<i2'),normal=put(q8(cat(lambda p:p.N)),'i1'),uv=put(np.round(np.clip(cat(lambda p:p.U),0,1)*65535),'<u2'),uv1=put(np.round(np.clip(cat(lambda p:p.U1),0,2)*32767.5),'<u2'),color=put(np.concatenate(c),'u1'),skinIndex=put(J_,'u1'),skinWeight=put(W_,'u1'),index=put(np.concatenate(T_),'<u2'))
    mv={};before={}
    for st in STEPS:
        for p,V_,N_,W2 in MOVE.get(st,[]):
            k=(abs(V_-p.V).max(1)>4e-5)|(abs(N_-p.N).max(1)>.03)|before.get(id(p),False)|(W2 is not None);before[id(p)]=k;k=np.nonzero(k)[0];e=[len(k),put(k+p.at,'<u2'),put(np.round(np.clip((V_-p.V)[k]*S,-1,1)*32767),'<i2'),put(q8(N_[k]),'i1')]
            if W2 is not None:a_,w_=bones_(W2[k]);e+=[put(a_,'u1'),put(w_,'u1')]
            mv.setdefault(st,[]).append(e)
    hd={}
    for st in STEPS:
        i=[i+p.tri for p,i in HIDE.get(st,[])]
        if i:i=np.unique(np.concatenate(i));hd[st]=[len(i),put(i,'<u2')]
    k=np.nonzero(PINK>.02)[0];pk=[len(k),put(k+FC.at,'<u2'),put(np.round(PINK[k]*255),'u1')]
    while len(bin_)%4:bin_.append(0)
    j['bufferViews'].append({'buffer':0,'byteOffset':len(bin_),'byteLength':len(D)});ap=dict(data=len(j['bufferViews'])-1,tris=sum(len(p.T) for p in BASE if not p.head),steps={k:list(v) for k,v in STEPS.items()},new=A,pieces=lst,moves=mv,hides=hd,pink=pk);[q for q in j['nodes'] if q.get('name')=='person'][0]['extras']['apart']=ap
    bin_+=D
    while len(bin_)%4:bin_.append(0)
    j['buffers']=[{'byteLength':len(bin_)}];h=json.dumps(j,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(OUT,'wb').write(struct.pack('<III',0x46546C67,2,28+len(h)+len(bin_))+struct.pack('<II',len(h),0x4E4F534A)+h+struct.pack('<II',len(bin_),0x004E4942)+bytes(bin_));print(OUT,'apart KB',len(D)//1024,'json',len(json.dumps(ap)),'new points',len(V),'new triangles',t0_,'file KB',os.path.getsize(OUT)//1024)
    by={}
    for p in ps:by[p.name]=by.get(p.name,0)+len(p.T)
    print('triangles',by,'in all by step',[sum(len(t_) for _,t_ in scene(n)) for n in range(13)])
if not os.environ.get('APART_DRY'):store()
