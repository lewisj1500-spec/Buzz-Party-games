# people_cloth.py out.jpg : the folds of a worn suit, one picture for everybody (assets/models/people-cloth.jpg).
# 1024 points = 1.6 m of cloth. Red, green: which way the surface leans; blue: how deep it lies (half = flat). Where each piece lies: cloth() in base_tailor.py
import sys,numpy as np
from PIL import Image
N=1024;M=1.6;g=np.random.default_rng(11);yy,xx=(np.mgrid[0:N,0:N]+.5)*M/N;H=np.zeros((N,N));sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def fold(pts,w,d,ridge=.75,box=(0,0,M,M),fade=(.25,.35)):
    """a crease along pts (metres): a valley with a soft roll on one side of it, fading out at the ends"""
    global H;P=np.array(pts,float);t=np.linspace(0,1,len(P));u=np.linspace(0,1,120);n=len(P)-1;from math import comb
    C=sum(comb(n,i)*(1-u)[:,None]**(n-i)*u[:,None]**i*P[i] for i in range(n+1));r=w*5;x0,y0=np.maximum(C.min(0)-r,box[:2]);x1,y1=np.minimum(C.max(0)+r,box[2:]);a,b,c,e=[int(v*N/M) for v in(x0,x1,y0,y1)]
    if b<=a or e<=c:return
    X=np.stack([xx[c:e,a:b],yy[c:e,a:b]],-1).reshape(-1,2);d2=((X[:,None]-C[None])**2).sum(-1);i=d2.argmin(1);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);v=X-C[i];s=T[i][:,0]*v[:,1]-T[i][:,1]*v[:,0];k=sm(0,fade[0],u[i])*(1-sm(1-fade[1],1,u[i]));past=np.sqrt(np.maximum(d2.min(1)-s*s,0));k*=np.exp(-(past/w)**2);ww=w*(.6+.5*np.sin(np.pi*u[i]))
    h=d*k*(-np.exp(-(s/ww)**2)+ridge*np.exp(-((s-1.9*ww)/(1.5*ww))**2)+.35*np.exp(-((s+2.2*ww)/(1.9*ww))**2));H[c:e,a:b]+=h.reshape(e-c,b-a)
def blur(a,r):
    k=np.exp(-(np.arange(-3*r,3*r+1)/r)**2/2);k/=k.sum();a=np.pad(a,3*r,'edge');a=np.apply_along_axis(np.convolve,0,a,k,'valid');return np.apply_along_axis(np.convolve,1,a,k,'valid')
def noise(cell,amp):
    global H;q=g.normal(size=(N//cell+3,N//cell+3));H+=np.asarray(Image.fromarray(q.astype('f4')).resize((N,N),Image.BICUBIC))*amp
j=lambda a:g.normal(0,a)
def seam(pts,w=.0014,d=.0011,lip=.0007):
    """two pieces sewn together: a fine groove, the cloth a little fuller beside it"""
    global H;P=np.array(pts,float)
    for a,b in zip(P[:-1],P[1:]):
        L=np.linalg.norm(b-a);t=(b-a)/L;x0,y0=np.minimum(a,b)-.03;x1,y1=np.maximum(a,b)+.03;q=np.s_[max(0,int(y0*N/M)):max(0,int(y1*N/M)),max(0,int(x0*N/M)):max(0,int(x1*N/M))];u=(xx[q]-a[0])*t[0]+(yy[q]-a[1])*t[1];v=(xx[q]-a[0])*-t[1]+(yy[q]-a[1])*t[0];k=(u>=0)&(u<L);H[q]+=k*(-d*np.exp(-(v/w)**2)+lip*np.exp(-(v/(w*5))**2))
def patch(x0,x1,y0,y1,h=.0022,r=.004,slant=0):
    """a pocket's flap: lies on top, its lower corners round"""
    global H;y=yy+slant*(xx-x0);dx=np.maximum(abs(xx-(x0+x1)/2)-(x1-x0)/2+.010,0);dy=np.maximum(abs(y-(y0+y1)/2)-(y1-y0)/2+.010,0);e=np.hypot(dx,dy)-.010;H+=h*(1-sm(-r,.0012,e))-.0016*np.exp(-((y-y1)/.0018)**2)*(xx>x0)*(xx<x1)-.0010*np.exp(-((e+.0065)/.0011)**2)*(e<0)
# ---------- the body of the jacket: from the front edge once round to the other front edge, hem at 0, neck at .66
B=(.0,.0,1.18,.68);SIDE=.34
for q in(1,-1):
    X=(lambda x:x) if q>0 else (lambda x:1.20-x)
    for a,b,w,d in((.37,.42,.019,.0112),(.33,.30,.016,.0092),(.31,.205,.017,.0084),(.21,.49,.021,.0074)):fold([(X(.07),.285),(X(.5*a),.285+(b-.285)*.35+j(.01)),(X(a),b+j(.01))],w,d,box=B)                    # pulled towards the button
    for y,l,w,d in((.385,.080,.012,.0090),(.340,.105,.013,.0108),(.292,.090,.012,.0092),(.250,.065,.011,.0062)):fold([(X(SIDE-l),y+.018+j(.006)),(X(SIDE),y-.012),(X(SIDE+l*1.1),y+.014+j(.006))],w,d,box=B)      # the waist gives way
    fold([(X(.315),.525),(X(.25),.47),(X(.165),.385)],.018,.0118,box=B);fold([(X(.325),.50),(X(.29),.43),(X(.245),.35)],.015,.0092,box=B);fold([(X(.275),.60),(X(.225),.545),(X(.195),.45)],.019,.0090,box=B)      # from under the arm to the chest
    fold([(X(.365),.515),(X(.43),.47),(X(.50),.385)],.018,.0106,box=B);fold([(X(.36),.49),(X(.40),.43),(X(.44),.35)],.015,.0084,box=B);fold([(X(.42),.58),(X(.455),.50),(X(.46),.42)],.020,.0070,box=B)          # and to the back
    for x,w,d in((.16,.022,.0072),(.27,.023,.0080),(.41,.022,.0080),(.52,.021,.0070)):fold([(X(x),.20+j(.02)),(X(x+j(.012)),.10),(X(x+j(.02)),-.03)],w,d,box=B,fade=(.4,.01))                                   # the skirt hangs
    seam([(X(.205),.46),(X(.195),.36),(X(.198),.185)]);seam([(X(.345),.60),(X(.345),.0)]);seam([(X(.02),.012),(X(.34),.012)],.0012,.0007,.0003);seam([(X(.34),.012),(X(.60),.012)],.0012,.0007,.0003);patch(*sorted((X(.135),X(.262))),.142,.182,slant=.10*q)       # dart, side, hem, pocket
fold([(.50,.335),(.60,.312),(.70,.338)],.017,.0086,box=B);fold([(.53,.295),(.60,.278),(.68,.298)],.015,.0072,box=B);fold([(.54,.52),(.60,.50),(.66,.52)],.020,.0060,box=B);seam([(.60,.66),(.60,.0)]);fold([(.60,.17),(.603,.08),(.60,-.03)],.008,.0060,box=B,fade=(.3,.01))
# ---------- a loose shirt over a belly, laid out the same way
O=(.375,.74);C2=(.375,.72,1.575,1.42)
for q in(1,-1):
    X=(lambda x:O[0]+x) if q>0 else (lambda x:O[0]+1.20-x);Y=lambda y:O[1]+y
    for a,b,c_,w,d in((.10,.60,.20,.024,.0080),(.17,.55,.12,.024,.0092),(.26,.57,.10,.026,.0100),(.35,.50,.08,.024,.0100),(.45,.56,.10,.026,.0090),(.54,.54,.10,.026,.0080)):fold([(X(a),Y(b+j(.01))),(X(a+.012+j(.012)),Y((b+c_)/2)),(X(a-.01+j(.02)),Y(c_-.12))],w,d,box=C2,fade=(.45,.01))      # it falls from the chest
    fold([(X(.32),Y(.535)),(X(.25),Y(.49)),(X(.17),Y(.44))],.017,.0100,box=C2);fold([(X(.37),Y(.52)),(X(.43),Y(.48)),(X(.50),Y(.43))],.017,.0100,box=C2);fold([(X(.33),Y(.50)),(X(.28),Y(.43)),(X(.25),Y(.34))],.016,.0084,box=C2)
    for y in(.545,.325,.13):fold([(X(.045),Y(y)),(X(.09),Y(y-.014)),(X(.14),Y(y-.010))],.010,.0052,box=C2,fade=(.05,.6))                                                                                            # small pulls at the buttons
    seam([(X(.345),Y(.58)),(X(.345),Y(0))]);seam([(X(.0),Y(.016)),(X(.60),Y(.016))],.0014,.0009,.0004);seam([(X(.40),Y(.565)),(X(.60),Y(.565))])
_fold=fold
def fold(pts,w,d,**k):_fold(pts,w*1.35,d*1.45,**k)
# ---------- a sleeve: front of the arm on the left, back on the right; shoulder at 0, elbow at .30, wrist at .60
A=(1.205,.0,1.435,.66);L=1.22;R=1.42
def crumple(c,reach,spread,n,w,d,box,lean=0.,near=.012,seed=0):
    """cloth pressed together at the place c: folds of every size run out of it, some split in two, no two are alike. reach, spread: how far they go and between which angles"""
    q=np.random.default_rng(seed);a=np.linspace(spread[0],spread[1],n)+q.normal(0,.10,n);big=q.permutation(np.linspace(.45,1.25,n))
    for i in range(n):
        l=reach*big[i]*(.75+.5*q.random());s=near*(.2+1.6*q.random());u=np.array([np.cos(a[i]),np.sin(a[i])]);v=np.array([-u[1],u[0]]);b=q.normal(0,.10)*l+lean*l*np.sin(a[i]);P0=np.array(c)+u*s+[0,q.normal(0,.006)];P1=P0+u*l*.5+v*b;P2=P0+u*l+v*b*q.uniform(-.4,.9);k=big[i]**.5
        fold([P0,P1,P2],w*k*q.uniform(.85,1.2),d*k,ridge=q.uniform(.5,.95),box=box,fade=(q.uniform(.02,.25),q.uniform(.4,.7)))
        if big[i]>.85:m=.25*P0+.5*P1+.25*P2;s_=1 if i<n/2 else -1;fold([m,m+u*l*.22+v*s_*l*.10,m+u*l*.42+v*s_*l*.30],w*k*.8,d*k*.7,box=box,fade=(.1,.6))
crumple((L-.03,.300),.150,(-1.10,1.05),9,.0062,.0043,A,near=.020,seed=17)                                    # inside the elbow
fold([(R+.015,.292),(R-.03,.262),(R-.085,.196)],.0125,.0060,box=A,fade=(.02,.5));fold([(R+.015,.318),(R-.045,.348),(R-.075,.420)],.0115,.0056,box=A,fade=(.02,.55));fold([(R+.01,.270),(R-.02,.235),(R-.028,.190)],.0095,.0036,box=A,fade=(.02,.5))   # and round its point
crumple((R-.045,.030),.135,(1.45,2.65),4,.0125,.0056,A,seed=9);fold([(L+.02,.060),(L+.055,.120),(L+.050,.200)],.0125,.0046,box=A)                                                            # it hangs from the shoulder
fold([(L+.005,.400),(L+.060,.432),(L+.150,.520)],.0125,.0050,box=A,fade=(.3,.5));fold([(L+.105,.415),(L+.150,.452),(R+.0,.468)],.0105,.0040,box=A);fold([(L+.045,.475),(L+.085,.500),(L+.100,.548)],.0098,.0034,box=A)   # one long turn down the forearm
for y,a,b,w,d in((.530,-.01,.10,.0090,.0044),(.553,.07,.215,.0082,.0056),(.572,-.02,.085,.0066,.0036)):fold([(L+a,y+j(.003)),(L+(a+b)/2,y+.010+j(.003)),(L+b,y-.004)],w,d,box=A)                                         # pushed up a little over the cuff
# ---------- a trouser leg: front on the left, back on the right; floor at .72, hip at 1.56
T=(.0,.705,.36,1.58)
for y,x,sl,w,d in((1.13,.20,.02,.010,.0052),(1.10,.24,.0,.010,.0060),(1.165,.17,.03,.010,.0040)):fold([(.34,y),(.34-x*.5,y+sl*.4),(.34-x,y+sl)],w,d,box=T)                                                             # behind the knee
for y,a,b,w,d in((.785,.02,.20,.011,.0070),(.815,.10,.30,.011,.0074),(.850,.03,.19,.012,.0056),(.885,.14,.31,.012,.0040)):fold([(a,y+j(.005)),((a+b)/2,y-.014),(b,y+.008+j(.005))],w,d,box=T)                           # the hem breaks on the shoe
for a,b in(((.05,1.50),(.22,1.38)),((.04,1.46),(.18,1.32)),((.30,1.50),(.18,1.40))):fold([a,((a[0]+b[0])/2,(a[1]+b[1])/2-.02),b],.012,.0048,box=T)
seam([(L-.012,.0),(L-.012,.60)]);seam([(L,.588),(R,.588)],.0012,.0006,.0003);seam([(.045,.72),(.045,1.45)],.0030,-.0016,0);seam([(.19,.72),(.19,1.56)])          # the arm's seam, a pressed crease down the leg
noise(64,.0016);noise(28,.0006);H=blur(H,1)
W=np.ones((N,N));e=sm(0,12,np.minimum(N-1-np.arange(N),np.arange(N)));W*=np.where(np.arange(N)>N/2,e,1)[None];H*=W                                                                                                           # the right edge is flat: pieces without folds lie beyond it
G=np.gradient(H,M/N);nx,ny=-G[1],-G[0];k=np.sqrt(1+nx**2+ny**2);soft=blur(H,14);C=.5+(H-soft)*48
nx[:,-3:]=ny[:,-3:]=0;C[:,-3:]=.5;out=np.stack([.5+.5*nx/k,.5+.5*ny/k,np.clip(C,.12,.88)],-1);Image.fromarray(np.round(np.clip(out,0,1)*255).astype('u1')).save(sys.argv[1],quality=88,subsampling=0,optimize=True)
