# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_silver.py pydir rain.npz silver out.glb : contestant 5, a sturdy woman in her fifties: silver hair swept up high, wrap dress with a shawl collar, big wooden beads, court shoes
from base_women import *
common(1040,956,dict(gold=((.95,.68,.26),.24,.85),shoe=((.10,.035,.055),.24,0),sole=((.05,.035,.04),.6,0),brow=((.36,.32,.31),.8,0),lash=((.05,.035,.035),.5,0),teeth=((.96,.94,.90),.2,0),gum=((.42,.13,.13),.9,.4),tongue=((.45,.10,.10),.85,.5),deep=((.12,.02,.02),1,1),skin=(C['skin'],.55,0),arm=(tuple(np.array(C['skin'])*[.915,.840,.795]),.64,0),tights=((.70,.47,.36),.50,0),wood=((.20,.075,.035),.22,0),ivory=((.86,.77,.62),.28,0),amber=((.62,.26,.07),.16,0),nail=((.62,.10,.14),.18,0)),1130,1132)
for n_,r_ in dict(front=(1244,4,800,434),back=(1244,442,800,434),trim=(4,884,2040,64),hair=(4,956,620,620),skirtF=(1290,956,754,540),skirtB=(1290,1500,754,544),sleeveL=(4,1584,560,460),sleeveR=(568,1584,560,460)).items():at.field(n_,*r_)
hands(630,956,404)
def brow(V):q=V.copy();m,ax=browline(V);q[:,1]=m+(V[:,1]-m)*(.62-.20*sm(.06,.095,ax))*(.45+.55*sm(.016,.034,ax))+.0010+.0020*np.exp(-((ax-.060)/.022)**2)-.0040*sm(.070,.10,ax)+.0018*sm(.048,.020,ax);return q
headparts(brow,lambda V:V+np.where(V[:,1:2]>1.478,1,0)*np.stack([np.sign(V[:,0])*.0016*sm(.05,.09,abs(V[:,0])),.0016*sm(.03,.08,abs(V[:,0])),0*V[:,0]],1))
# ---------- feet in court shoes: the heel stays, the toes go down
def heeled(V):q=V.copy();q[:,1]-=.027*sm(-.015,.078,V[:,2])*sm(.135,.055,V[:,1])*(V[:,1]<.3);return q
BV=heeled(BV);base_fit.BV=BV;AV=np.concatenate([BV,seam(warp(X0['head']+HD['head']['base']))]);AT=np.concatenate([BT,ht+len(BV)]);nb=rimmed(BV,normals(BV,BT));tile=D['body_uv0'][D['body_loop']][:,:,0].min(1)>=1;c=bodyV[BT].mean(1);cv_=BV[BT].mean(1)
# ---------- the dress: one skin; close at the bust, tied at the waist, falling wide from the hips
RED=np.array([.74,.030,.035]);RB=np.array([.50,.018,.024]);WY=1.030
g=Field([-.35,.36,-.27],[.35,1.37,.31],.0080);D0=g.of(AV,AT);X=g.pts();m=mir(X);tt=along(m);y=X[...,1];oa,gp=apart(X,y,.050,.005);oa=np.where(tt>1.75,0,oa);D1=nd.gaussian_filter(D0,1.3)
trunk=BV[(arm<.4)&(BV[:,1]>.60)];ys=np.linspace(.60,1.10,26);sec=np.array([[abs(q[:,0]).max(),q[:,2].max(),q[:,2].min()] for q in [trunk[abs(trunk[:,1]-v)<.022] for v in ys]]);hip=ys<1.0
for k_,f_ in((0,np.maximum),(1,np.maximum),(2,np.minimum)):sec[:,k_][ys<.96]=f_.accumulate(sec[:,k_][ys<.96][::-1])[::-1]
yk=np.clip(y,.60,1.10);wd,zf,zb=[ip(yk,ys,nd.gaussian_filter1d(sec[:,k],1.5)) for k in range(3)];fl=np.clip((.93-y)/.51,0,1.2);zc,hz=(zf+zb)/2,(zf-zb)/2;aa=wd+.012+.082*fl;bb_=hz+.012+.070*fl;th=np.arctan2(X[...,0]/aa,(X[...,2]-zc)/bb_);rr=np.hypot(X[...,0]/aa,(X[...,2]-zc)/bb_);fold=.052*sm(.92,.50,y)*(np.sin(11*th+1.1*np.sin(2*th+.7))+.35*np.sin(17*th+2));FS=(rr/(1+fold)-1)*np.minimum(aa,bb_);FS=np.where(y>.985,.2,FS+.25*np.clip(y-.94,0,1))
et=ip(y,[.90,.96,1.00,WY,1.06,1.12,1.20,1.28,1.32],[.016,.014,.010,.007,.012,.013,.011,.009,.007]);ea=ip(tt,[0,.3,.8,1.2,1.5],[.012,.015,.017,.019,.021]);S_=smax(nd.gaussian_filter(D1-(et*(1-oa)+ea*oa),1.),gp,.004);arms=np.where((oa>.5)|(y>1.0),1,0);S=np.where(y<.99,np.where(oa>.5,S_,smin(S_,FS,.02)),S_);S=smax(nd.gaussian_filter(S,.7),gp,.004)
V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));vw=lambda y:.060*np.clip((y-1.150)/.135,0,1.1)**.85
HEM=.425;TE=.90;m=mir(V0);t0,a0=along(m),g.at(oa,V0);nr=V0[:,1]-(1.302-.62*np.clip(V0[:,2]-.004,0,.07));nr=np.minimum(nr,.085-np.hypot(V0[:,0],V0[:,2]-.008));vee=np.where((V0[:,2]>.0)&(V0[:,1]>1.150),vw(V0[:,1])-abs(V0[:,0]),-1.);V0,T0,(t0,a0)=clip(V0,T0,np.maximum.reduce([nr,vee,np.where(a0>.5,-1,HEM-V0[:,1]),np.where(a0>.5,t0-TE,-1)]),(t0,a0))
from scipy.sparse.csgraph import connected_components as cc_;lb=cc_(links(len(V0),T0),False)[1];k=lb==np.bincount(lb).argmax();T0=T0[k[T0[:,0]]];u,i=np.unique(T0,return_inverse=True);V0,T0,t0,a0=V0[u],i.reshape(-1,3),t0[u],a0[u]
e=border(T0);nk=np.zeros(len(V0));nk[e]=(V0[e][:,1]>1.10)&(a0[e]<.5);nk=np.clip(soften(V0,T0,nk,6)*3,0,1);pin=np.clip(np.maximum.reduce([sm(1.265,1.290,V0[:,1]),nk,np.exp(-((V0[:,1]-WY)/.012)**2)*(a0<.5),sm(TE-.05,TE-.02,t0)*(a0>.5)]),0,1);grow=(1-pin)*np.where(V0[:,1]<WY,.02+.05*sm(.98,.90,V0[:,1])*0,.075);print('dress',len(V0),len(T0))
V1=hung('dress',V0,T0,(AV,AT),pin,32,grow,stiff=12,bend=1.2,quality=5);k=.85*sm(HEM+.09,HEM+.01,V0[:,1]);V1[:,1]+=(V0[:,1]-V1[:,1])*k;V1=relax(V1,T0,2,.4);q=(abs(a0-.5)<.4)&(V0[:,1]<Aj[1]-.035)&(V0[:,0]>0)&(V0[:,1]>1.02);pit=V0[q].mean(0);print('armpit',pit,q.sum());base_fit.pit=pit;k=sm(.110,.055,np.linalg.norm(mir(V0)-pit,axis=1))[:,None];V1=V1*(1-k)+relax(V0,T0,12,.5)*k;Nj=normals(V1,T0);cav=cavity(V1,T0);Wj=worn(V1,T0,a0,skirt=True,soft=18);m0=mir(V0);ph,_=around(m0);sp_,cp_=np.sin(ph),np.cos(ph)
zc0=.010;th=np.arctan2(V0[:,0]/1.25,V0[:,2]-zc0)
o=[]
for sg,v,t,(n,w,c_,tc,ac,h,p_,r0) in pieces(V1,T0,[a0-.5],(Nj,Wj,cav,t0,a0,th,np.stack([sp_,cp_],1),V0)):
    if sg[0]<0:
        for s2,v,t,(n,w,c_,h,r0) in pieces(v,t,[WY-r0[:,1],r0[:,2]-zc0],(n,w,c_,h,r0)):
            f_=s2[1]>0;h=np.where((not f_)&(h<0),h+2*np.pi,h);u=(h/np.pi+.5) if f_ else (h-np.pi)/np.pi+.5
            U=at.uv('front' if f_ else 'back',np.stack([u,(1.32-r0[:,1]+.75*sm(1.16,1.27,r0[:,1])*np.maximum(abs(r0[:,0])-.05,0))/(1.32-WY)],1)) if s2[0]<0 else at.uv('skirtF' if f_ else 'skirtB',np.stack([u,(WY-r0[:,1])/(WY-HEM)],1));o.append((v,t,n,U,w,c_))
    else:
        for s2,v,t,(n,w,c_,tc,p_) in pieces(v,t,[p_[:,0]*.05],(n,w,c_,tc,p_)):
            for q,sd in((v[t[:,0],0]>0,'L'),(v[t[:,0],0]<=0,'R')):
                if not q.any():continue
                a,i=np.unique(t[q],return_inverse=True);pp=abs(np.arctan2(p_[a][:,0],p_[a][:,1]))*(-1 if s2[0]<0 else 1);o.append((v[a],i.reshape(-1,3),n[a],at.uv('sleeve'+sd,np.stack([pp/(2*np.pi)+.5,(tc[a]+.10)/(TE+.10)],1)),w[a],c_[a]))
V3=np.concatenate([q[0] for q in o]);ofs=np.cumsum([0]+[len(q[0]) for q in o]);T3=np.concatenate([q[1]+k for q,k in zip(o,ofs)]);N3,U3,W3,c3=[np.concatenate([q[i] for q in o]) for i in(2,3,4,5)];V3,T3,U3,N3,W3,c3=weld(V3,T3,U3,N3,W3,c3);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0]
V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:~((abs(v[:,0])>.092)&(v[:,1]>1.06)&(along(mir(v))<.70)),.004,.016);cloth('dress',V4,T4,N4,U4,W4,.078);CV=calm(V3,T3,U3,CV,pit+[-.008,-.012,.014],.078,.118)
def petals(p=34):
    """small four-petalled flowers, tone in tone"""
    def f(u,v):
        a=np.floor(v/p);x=(u+a*p/2)%p-p/2;z=v%p-p/2;r=np.hypot(x,z);t=np.arctan2(z,x);return .20*sm(1.2,-1.2,r-p*.27*abs(np.cos(2*t))**.55)-.16*sm(1,-1,r-p*.055)-.05
    return f
for n_ in('front','back','sleeveL','sleeveR','skirtF','skirtB'):tw=dyed(n_,RED,.60,CV,.03,.06,petals());at.relief(at.F[n_],tw*.35,.25)
x_,y_,w_,h_=at.F['trim'];dyed('trim',RB,.55,CV,.04);wr_=noise(rng,h_,w_,150,7)+.6*noise(rng,h_,w_,60,5);A[y_:y_+h_,x_:x_+w_]*=(1+.10*wr_)[...,None];at.relief(at.F['trim'],wr_*4,.6)
# ---------- shawl collar, belt, cuffs, the edge of the overlap
on=Lying(V1,Nj);fr=Cling(V0,V1,Nj,(V0[:,2]>.0)&(a0<.5));wear=lambda V:near(V,V1,Wj,6);wearT=lambda V:near(V,V1[a0<.5],Wj[a0<.5],6);wearA=lambda V:near(V,V1[a0>.5],Wj[a0>.5],6)
f3=lambda x,y:fr.at([[x,y]],0)[0][0];yv=np.array([1.172,1.20,1.23,1.258]);SH=[[.0,-.004],[-.02,.004],[.04,.0095],[.30,.0115],[.70,.0085],[.96,.0055],[1.0,.0005]]
left=[f3(vw(v),v) for v in yv];right=[f3(-vw(v),v) for v in yv];back_=[[-.066,1.300,.012],[-.052,1.313,-.030],[0,1.318,-.056],[.052,1.313,-.030],[.066,1.300,.012]]
PC=smooth([f3(.098,1.030),f3(.072,1.062),f3(.040,1.102),f3(.012,1.140)]+right+back_+left[::-1]+[f3(.004,1.150)],64);wc=ip(np.linspace(0,1,64),[0,.10,.30,.42,.55,.68,.80,.95,1],[.012,.026,.044,.036,.030,.036,.044,.030,.012]);sd=1
q,n=on.at(PC,.002);d=np.gradient(q,axis=0);sd=1 if (np.cross(d,n)[10]*[-1,-1,0]).sum()>0 else -1;edge('shawl',on,wearT,PC,wc,SH,'trim',.02,.52,sd,.8)
ring=[]
for a in np.linspace(-np.pi,np.pi,56,endpoint=False):d=np.array([np.sin(a)*1.3,0,np.cos(a)]);d/=np.linalg.norm(d);k=(abs(V1[:,1]-WY)<.012)&(a0<.5);r=V1[k]-[0,WY,zc0];c0=r@d;s_=c0/np.linalg.norm(r[:,[0,2]],axis=1);ring.append(np.array([0,WY,zc0])+d*np.max(c0*(s_>.985)))
ring=np.array(ring)
for _ in range(3):ring=.5*ring+.25*(np.roll(ring,1,0)+np.roll(ring,-1,0))
Ob=normals(*grid(np.stack([ring-[0,.01,0],ring+[0,.01,0]],1).transpose(1,0,2)[::1].reshape(2,-1,3),True))[:len(ring)];Ob*=np.sign((Ob*(ring-[0,WY,zc0])).sum(1))[:,None]
bv,bt,bu=band(ring,Ob,np.tile([0,1.,0],(len(ring),1)),[[-.004,-.017],[.004,-.0185],[.0075,-.013],[.0085,0],[.0075,.013],[.004,.0185],[-.004,.017]],True);b.parts.append(simplify(Part('belt',bv,bt,at.uv('trim',np.stack([.02+.96*bu[:,0],bu[:,1]],1)),W=wearT(bv)),.7))
KN=f3(.100,WY)+fr.at([[.100,WY]])[1][0]*.012;kn=fr.at([[.100,WY]])[1][0]
def wrapuv(U,u0,s_=.10):return at.uv('trim',np.stack([u0+s_*U[:,1],U[:,0]],1))
V,T,U=tress([KN+[-.004,.021,0],KN+[0,.012,.003],KN+[.001,-.010,.003],KN+[.003,-.021,0]],(.013,.017,.017,.013),(.008,.013,.013,.008),10,12,out=tuple(KN-kn),taper=(.6,.6),groove=.10,ridges=5);b.parts.append(Part('knot',V,T,wrapuv(U,.60),W=np.repeat(wearT(KN[None]),len(V),0)))
for (dx,L,u0,ph_) in((.020,.215,.62,0.),(-.022,.170,.75,1.3)):
    t=np.linspace(0,1,16);P_=np.stack([KN[0]+dx*t**.8+.006*np.sin(t*5+ph_)*t,WY-.012-L*t,0*t+KN[2]],1);P_,n=on.at(P_,.007+.006*np.sin(t*7+ph_)**2,10);n=n+np.cross(n,[0,1.,0])*(.55*np.sin(t*6+ph_)*t)[:,None];n/=np.linalg.norm(n,axis=1,keepdims=True);V,T,U=strip(P_,n,ip(t,[0,.2,.9,1],[.018,.027,.033,.030]),.0035);b.parts.append(Part('tail',V,T,wrapuv(U,u0,.12),W=wearT(V)))
ye=np.linspace(WY-.022,HEM+.002,26);te=.62-.10*np.linspace(0,1,26);ax_=lambda q:ip(np.clip(q,.60,1.1),ys,sec[:,0])+.012+.082*np.clip((.93-q)/.51,0,1.2);P_=np.stack([np.sin(te)*ax_(ye),ye,0*ye+.3],1);P_=np.array([f3(p[0],p[1]) for p in P_])
for _ in range(2):P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
edge('edge',on,wearT,P_,.016,[[0,-.003],[-.03,.0035],[.10,.0055],[.6,.0045],[1.,.0015]],'trim',.55,.98,1 if (np.cross(np.gradient(P_,axis=0)[5],[0,0,1.])[0])<0 else -1,.6)
for s in(1,-1):
    k=(a0>.5)&(V1[:,0]>0)&(abs(t0-TE+.04)<.035);ra=np.linalg.norm(V1[k]-(Aj+t0[k][:,None]*b.La*b.u),axis=1).mean();V,T=turned(TE,[-.115,-.120,-.105,-.05,-.004,.004,-.004,-.07,-.10],ra+np.array([.001,.009,.0125,.0125,.0135,.0105,.003,-.003,-ra*.6]),26);ang=np.tile(np.linspace(0,1,26),9);U=np.stack([(.03+.40*ang),np.repeat(np.linspace(0,1,9),26)],1);V,T=(V,T) if s>0 else mirror(V,T);b.parts.append(Part('cuff',V,T,at.uv('trim',U),W=wearA(V)))
# ---------- skin: chest, forearms, legs in tights
c=bodyV[BT].mean(1);tc=along(mir(cv_));ar=arm[BT].mean(1)
def skinpart(name,k,uv,W,ratio,lock=False):q_,i=np.unique(BT[k],return_inverse=True);v=BV[q_]-nb[q_]*(.014*sm(.455,.53,BV[q_][:,1:2])*(name=='legs'));b.parts.append(simplify(Part(name,v if not lock else v-nb[q_]*(.010*sm(vw(v[:,1])+.002,vw(v[:,1])+.022,abs(v[:,0]))*sm(1.285,1.26,v[:,1]))[:,None],i.reshape(-1,3),np.repeat([uv],len(q_),0),W=W(v),N=nb[q_]),ratio,onrim(v) if lock else np.isin(q_,np.unique(BT[tile])) if name=='forearm' else None))
skinpart('chest',((c[:,1]>1.12)&(cv_[:,2]>.035)&(abs(cv_[:,0])<vw(cv_[:,1])+.030))|((np.hypot(cv_[:,0],cv_[:,2]-.008)<.088)&(cv_[:,1]>1.272)),cc('skin'),lambda v:whead(v)*sm(1.24,1.28,v[:,1:2])+b.wtorso(v)*(1-sm(1.24,1.28,v[:,1:2])),.45,True)
def warm2(v):W=b.warm(v,'L');W2=b.warm(v,'R');return np.where(v[:,:1]>0,W,W2)
skinpart('forearm',(ar>.5)&(tc>.66)&~tile,cc('arm'),warm2,.45);skinpart('legs',(cv_[:,1]<.60)&(cv_[:,1]>-.1)&(ar<.3),cc('tights'),b.wleg,.26)
# ---------- shoes
gf=Field([.02,-.045,-.085],[.20,.13,.22],.0042);k=(cv_[:,1]<.15)&(cv_[:,0]>0)&(ar<.3);q_,i=np.unique(BT[k],return_inverse=True);DF=nd.gaussian_filter(gf.of(BV[q_],i.reshape(-1,3),1,.05),1.4);sv,sq=nets(gf,DF,.0045);st=tri(sq);sv=relax(sv,st,6,F=(gf,DF,.0045));top=ip(sv[:,2],[-.06,-.03,.0,.040,.074,.086,.1],[.086,.074,.050,.032,.012,.030,.2]);sv,st,_=clip(sv,st,sv[:,1]-top);lb=cc_(links(len(sv),st),False)[1];k=lb==np.bincount(lb).argmax();st=st[k[st[:,0]]];u,i=np.unique(st,return_inverse=True);sv,st=sv[u],i.reshape(-1,3)
n=normals(sv,st);sv=sv+np.stack([0*n[:,0],0*n[:,0],.012*sm(.13,.175,sv[:,2])],1);n=normals(sv,st);q=hem(sv,st,n,np.repeat([cc('shoe')],len(sv),0),weights(len(sv),footL=1.),lambda v:np.ones(len(v),bool),.003,.012);lo=sv[:,1].min();hc=np.array([sv[(sv[:,2]<-.01)&(sv[:,1]<.03)][:,0].mean(),0,-.028]);yt=np.array([.016,.006,-.010,lo+.001,lo+.0005]);hr=np.array([.0235,.0225,.0205,.0205,.001]);HV,HT=tube([[hc[0],a_,hc[2]+.002*i_] for i_,a_ in enumerate(yt)],np.stack([hr,hr*1.0],1),16,up=(0,0,1))
for s in(1,-1):
    S2='L' if s>0 else 'R';V,T=(q[0],q[1]) if s>0 else mirror(q[0],q[1]);b.parts.append(simplify(Part('shoes',V,T,q[3],W=weights(len(V),**{'foot'+S2:1.}),N=q[2]*[s,1,1]),.09));V,T=(HV,HT) if s>0 else mirror(HV,HT);b.parts.append(Part('shoes',V,T,np.repeat([cc('shoe')],len(V),0),W=weights(len(V),**{'foot'+S2:1.})))
# ---------- hair: swept up from the whole hairline into a coil on the crown
strand_field(at,'hair',((.30,.29,.31),(.58,.57,.59),(.90,.89,.90)),rng,.42,.6,.75,.6);hV=AV[len(BV):];hf=Field([-.19,1.27,-.22],[.19,1.78,.22],.0065);q=hV.copy();k=(hV[:,1]>1.40)&(hV[:,1]<1.56)&(hV[:,2]<.075);q[k,0]=np.clip(q[k,0],-.0965,.0965);HF=hf.of(q,ht,1);hn=0     # (the head without its ears)
def hair(U,k,wide=.16):x=(k*.381966)%1*(1-wide);return at.uv('hair',np.stack([x+wide*U[:,0],.015+.97*U[:,1]],1),2)
def lay(P_,w,th_,rows=16,n=8,k=.42,wide=.18,W=hw,name='lock',**a):
    global hn;V,T,U=tress(P_,w,th_,rows,n,seed=hn,out=(0,1.50,-.01),**a);b.parts.append(simplify(Part(name,V,T,hair(U,hn,wide),W=W(V)),k));hn+=1
HL=np.array([[0,0,1.580,.120],[.12,.034,1.582,.114],[.24,.066,1.574,.094],[.36,.088,1.540,.066],[.46,.097,1.494,.042],[.54,.0965,1.508,.004],[.64,.094,1.462,-.030],[.76,.078,1.432,-.056],[.88,.045,1.406,-.074],[1,0,1.398,-.082]]);BUN=np.array([.0,1.656,-.040]);wr=np.random.default_rng(5)
lob=X0['head'];k=(lob[:,1]>1.40);qh=np.linspace(0,1,120);ph_=np.stack([ip(qh,HL[:,0],HL[:,j_]) for j_ in(1,2,3)],1);d_,i_=cKDTree(ph_).query(np.stack([abs(lob[:,0]),lob[:,1],lob[:,2]],1));up=(BUN-ph_[i_]);inside=((np.stack([abs(lob[:,0]),lob[:,1],lob[:,2]],1)-ph_[i_])*up).sum(1)/np.linalg.norm(up,axis=1);PT=np.stack([f.x,f.y,f.z],-1).reshape(-1,3);PT=np.where(np.isnan(PT),9.,PT);_,i_t=cKDTree(ph_).query(PT);ut=BUN-ph_[i_t];it=((PT-ph_[i_t])*ut).sum(1)/np.linalg.norm(ut,axis=1)
kt=(sm(-.012,.004,it)*(PT[:,1]>1.36)*(PT[:,1]<3)*((PT[:,0]<.0985)|(PT[:,1]>1.53))).reshape(f.x.shape)[...,None]*.72;A[:HH,:HW]=A[:HH,:HW]*(1-kt)+np.array([.50,.47,.47])*kt      # the roots
inside=np.where((abs(lob[:,0])>.104)&(lob[:,1]<1.525),-1,inside);kk=((inside>-.002)&k)[ht].all(1);q_,i=np.unique(ht[kk],return_inverse=True);n1=welded(hV,ht);b.parts.append(simplify(Part('cap',hV[q_]+n1[q_]*(-.001+.007*sm(.0,.05,inside[q_]))[:,None],i.reshape(-1,3),at.uv('hair',np.c_[np.clip(lob[q_,0]*4+.5,0,1),np.clip(inside[q_]*4,0,1)]),W=hw(q_)),.2))
for s in(1,-1):
    for i in range(17):
        q=ip((i+(.5 if s>0 else 0))/17,np.r_[0,np.cumsum(np.linalg.norm(np.diff(ph_,axis=0),axis=1))]/np.linalg.norm(np.diff(ph_,axis=0),axis=1).sum(),qh);p=np.array([s*ip(q,HL[:,0],HL[:,1]),ip(q,HL[:,0],HL[:,2]),ip(q,HL[:,0],HL[:,3])]);fr_=sm(.46,.05,q);u=np.linspace(0,1,15);an=np.arctan2(p[0],p[2]-BUN[2])+.55*u**1.5;top=np.stack([np.sin(an)*.040,0*u+1.70,BUN[2]+np.cos(an)*.040],1);k=u[:,None]**.85;p=onto(hf,HF,p[None],-.002)[0];P_=onto(hf,HF,p*(1-k)+top*k+[0,.03,0]*np.sin(np.pi*k)*(1-fr_*.5),.0);P_[0]=p;L=ip(u,[0,.10,.25,.45,.70,1],[-.0075,.012+.008*fr_,.026+.016*fr_,.036+.026*fr_,.040+.020*fr_,.040+.004*fr_])+.0026*(i%2)*np.sin(np.pi*u);P_=P_+hf.grad(HF,onto(hf,HF,P_,.006))*L[:,None]
        for _ in range(6):P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
        lay(P_,(.0125,.0170,.0190,.0180,.0130),(.0045,.0115,.0145,.0135,.0100),20,8,.32,taper=(.72,.5),ridges=2,groove=.09)
    for i,q in enumerate(np.linspace(.29,.62,11)):                                                                # finer ones close to the skin fill the temple down to the ear
        p=np.array([s*ip(q,HL[:,0],HL[:,1]),ip(q,HL[:,0],HL[:,2])-.0085*sm(.27,.36,q)*sm(.66,.58,q),ip(q,HL[:,0],HL[:,3])+.004*sm(.27,.36,q)*sm(.54,.44,q)]);u=np.linspace(0,1,9);k=u[:,None]*.42;top=np.array([s*.036,1.70,BUN[2]+.02]);P_=onto(hf,HF,p*(1-k)+top*k,.0);P_=P_+hf.grad(HF,onto(hf,HF,P_,.006))*ip(u,[0,.2,.5,1],[.0005,.0050,.0080,.0060])[:,None];lay(P_,(.0085,.0125,.0140,.0110),(.0026,.0050,.0060,.0040),12,7,.36,taper=(.45,.5),ridges=2,groove=.09)
V,T=ball(BUN+[0,.002,0],[.060,.050,.058],14);b.parts.append(Part('cap',V,T,at.uv('hair',np.stack([V[:,0]*3+.5,(V[:,1]-BUN[1])*4+.5],1)),W=hw(V)))
def coil(c,R0,R1,y0,y1,turns,w,h,a0_=0.,rows=46):t=np.linspace(0,1,40);a=a0_+t*turns*2*np.pi;r=R0+(R1-R0)*t;lay(np.stack([c[0]+np.sin(a)*r*1.05,c[1]+y0+(y1-y0)*t,c[2]+np.cos(a)*r*.95],1),w,h,rows,10,.5,.22,taper=(.5,.4),ridges=3,groove=.10)
coil(BUN,.050,.055,.012,.022,1.03,(.026,.027,.027,.022),(.022,.026,.026,.020),.4,30);coil(BUN,.046,.036,.042,.056,1.05,(.022,.026,.026,.020),(.020,.025,.025,.019),2.4,28);coil(BUN,.024,.006,.066,.084,.9,(.020,.024,.019),(.018,.022,.016),4.6,18)
lie=lambda P,l:onto(hf,HF,np.array(P,float),l)
for s in(1,-1):lay(lie([[s*.040,1.435,-.082],[s*.044,1.405,-.080],[s*.040,1.382,-.070],[s*.046,1.366,-.062]],.0035),(.0040,.0040,.003),(.004,.004,.003),10,6,.6,.08,taper=(.5,.2))
# ---------- beads, ear rings, bangle
ch=Cling(BV,BV,nb,(BV[:,2]>.0)&(arm<.5)&(BV[:,1]>1.05));al=np.linspace(-1.75,1.75,80);NP=np.stack([.066*np.sin(al),1.196+.050*(1-np.cos(al)),0*al],1);z=[]
for p in NP:v=ch.at(p[None],.006)[0][0][2];z.append(max(v,f3(p[0],p[1])[2]+.013) if abs(p[0])>vw(p[1])-.006 else v)
NP[:,2]=nd.gaussian_filter1d(np.array(z),2);NP[:,2]-=.02*sm(1.4,1.75,abs(al));L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(NP,axis=0),axis=1))];x=L[-1]/2;put=[];r0=.0165
put.append((x,r0));u=x+r0;r=r0
while u<L[-1]:r=max(.0088,r*.925);put+=[(u+r,r),(2*x-u-r,r)];u+=2*r*.98
for i,(u,r) in enumerate(put):
    p=np.array([ip(u,L,NP[:,j_]) for j_ in range(3)]);n=ch.at(p[None])[1][0];p=p+n*(r*.75);k=(i+1)//2;V,T=ball(p,[r*1.0,r*1.0,r*.92],8);b.parts.append(Part('bead',V,T,np.repeat([cc(('wood','amber','gold','ivory')[k%4] if k else 'amber')],len(V),0),W=np.repeat(near(p[None],BV,b.wtorso(BV),6),len(V),0)))
for s in(1,-1):
    e_=np.array([s*.1165,1.408,.026]);b.add('ear',ball(e_,[.0075,.0075,.0075],8),cc('gold'),hw);b.add('ear',ball(e_+[s*.001,-.019,0],[.0105,.0125,.0105],10),cc('wood'),hw)
    tb=1.90;c_=Ej+(tb-1)*b.Lf*b.v;k=(arm>.5)&(BV[:,0]>0)&(abs(along(mir(BV))-tb)<.05);ra=np.linalg.norm(BV[k]-(Ej+(along(BV[k])-1)[:,None]*b.Lf*b.v),axis=1).max()
    if s<0:
        for q,(dt,cl_) in enumerate(((0,'gold'),(-.055,'wood'))):
            th_=np.linspace(0,2*np.pi,21);e1=np.cross(b.v,[0,0,1.]);e1/=np.linalg.norm(e1);e2=np.cross(b.v,e1);p=c_+dt*b.Lf*b.v+(np.cos(th_)[:,None]*e1+np.sin(th_)[:,None]*e2)*(ra+.004);V,T=tube(p,np.full(21,.0042),7,up=tuple(b.v));V,T=mirror(V,T);b.parts.append(Part('bangle',V,T,np.repeat([cc(cl_)],len(V),0),W=np.repeat(warm2((c_*[-1,1,1])[None]),len(V),0)))
finish(C['S'],C['hs'])
