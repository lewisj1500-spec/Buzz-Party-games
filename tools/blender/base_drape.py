# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_drape.py : cloth that falls over a body. Points held together by the lengths of their edges, pulled down, kept out of the body, led by a few held places
import numpy as np
from scipy.spatial import cKDTree
def split(V,T,rounds=1):
    """every triangle in four → points, triangles, the two old points each new one lies between"""
    pair=np.stack([np.arange(len(V))]*2,1)
    for _ in range(rounds):
        e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);u,i=np.unique(e,axis=0,return_inverse=True);i=i.ravel().reshape(3,-1)+len(V);V=np.concatenate([V,V[u].mean(1)]);pair=u if _==0 else pair
        T=np.concatenate([np.stack([T[:,0],i[0],i[2]],1),np.stack([T[:,1],i[1],i[0]],1),np.stack([T[:,2],i[2],i[1]],1),i.T])
    return V,T,pair
class Body:
    """what the cloth lies on: a cloud of places with the way out"""
    def __init__(s,P,N):s.P,s.N=P,N;s.t=cKDTree(P)
    def out(s,x,h,k=5):
        """→ how far x still has to go out to lie h above the body, and which way"""
        d,i=s.t.query(x,k);w=1/(d+1e-3)**2;w/=w.sum(1,keepdims=True);n=(s.N[i]*w[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;q=((x[:,None]-s.P[i])*s.N[i]).sum(2);h_=(q*w).sum(1);near=d[:,0]<.06
        return np.where(near,np.maximum(h-h_,0),0),n,d[:,0]
def drape(X,T,rest,body,hold,frames=80,steps=8,rounds=3,h=.0062,g=-9.8,dt=1/60,squash=.18,bend=.05,rub=.35,settle=30,heavy=1.,grip=None,say=None):
    """X: where the points start, rest: the cut of the cloth (for the lengths). hold(f) f 0..1 → (which points, where)"""
    e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);f=np.tile(np.arange(len(T)),3);opp=np.concatenate([T[:,2],T[:,0],T[:,1]]);o=np.lexsort((e[:,1],e[:,0]));e,opp=e[o],opp[o];same=(e[1:]==e[:-1]).all(1);b=np.stack([opp[:-1][same],opp[1:][same]],1);E=np.unique(e,axis=0)
    L=np.linalg.norm(rest[E[:,0]]-rest[E[:,1]],axis=1);B=np.linalg.norm(rest[b[:,0]]-rest[b[:,1]],axis=1);n=len(X);cn=np.bincount(E.ravel(),minlength=n)[:,None];cb=np.maximum(np.bincount(b.ravel(),minlength=n),1)[:,None];x=X.copy();v=np.zeros_like(x);sub=dt/steps
    def pull(p,E,L,s_long,s_short,c,over):
        d=p[E[:,1]]-p[E[:,0]];l=np.linalg.norm(d,axis=1)+1e-9;q=(l-L)/l;q*=np.where(q>0,s_long,s_short);m=d*(q*.5)[:,None];o=np.zeros_like(p)
        for k in range(3):o[:,k]=np.bincount(E[:,0],m[:,k],n)-np.bincount(E[:,1],m[:,k],n)
        return p+o/c*over
    for fr in range(frames+settle):
        for s_ in range(steps):
            f=min(1,(fr+(s_+1)/steps)/frames);f=f*f*(3-2*f);v[:,1]+=g*sub*heavy;v*=.985;p=x+v*sub;ix,to=hold(f)
            for r in range(rounds):
                p=pull(p,E,L,1.,squash,cn,2.4);p=pull(p,b,B,.0,bend,cb,1.);p[ix]=to
            q,nn,_=body.out(p,h);p+=nn*q[:,None];p[ix]=to;v=(p-x)/sub;c=q>0;vn=(v*nn).sum(1)[:,None]*nn;v[c]=(vn+(v-vn)*(1-(np.full((n,1),rub) if grip is None else grip[:,None] if fr<frames else np.full((n,1),.96))))[c];l=np.linalg.norm(v,axis=1,keepdims=True);v*=np.minimum(1,2.5/np.maximum(l,1e-9));x=p
        if say and fr%20==0:d=np.linalg.norm(x[E[:,1]]-x[E[:,0]],axis=1)/L;print('frame',fr,'stretch %.2f %.2f'%(np.percentile(d,99),d.max()),'speed %.3f'%np.linalg.norm(v,axis=1).mean(),flush=True)
    return x
def frames_of(X,T):
    """how every point's neighbourhood lies: three directions a point"""
    n=len(X);N=np.zeros((n,3));c=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]])
    for k in range(3):np.add.at(N,T[:,k],c)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def carried(P,A,B,T,k=14,r=.03):
    """places P that lie on or near the cloth in shape A, taken along to shape B: the nearest patch turned and moved as a whole. → places, turns"""
    na,nb=frames_of(A,T),frames_of(B,T);d,i=cKDTree(A).query(P,k);w=np.exp(-((d-d[:,:1])/r)**2)+1e-6;w/=w.sum(1,keepdims=True);a=A[i];b=B[i];ca=(a*w[...,None]).sum(1);cb=(b*w[...,None]).sum(1);da,db=a-ca[:,None],b-cb[:,None]
    H=np.einsum('nk,nki,nkj->nij',w,da,db)+np.einsum('nk,nki,nkj->nij',w,na[i],nb[i])*(r*.5)**2;U,S_,Vt=np.linalg.svd(H);D=np.ones((len(P),3));D[:,2]=np.sign(np.linalg.det(np.einsum('nji,nkj->nik',Vt,U)));R=np.einsum('nji,nj,nkj->nik',Vt,D,U);return cb+np.einsum('nij,nj->ni',R,P-ca),R
