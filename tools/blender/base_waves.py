# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_waves.py pydir rain.npz waves out.glb : contestant 11, a curvy, warm woman in her thirties: long dark waves under a wide knotted headband, belted wide-legged jumpsuit, chunky bracelets, platform shoes
from base_women import *
common(1040,956,dict(gold=((.95,.68,.26),.24,.85),cork=((.62,.41,.24),.80,0),shoe=((.40,.19,.085),.34,0),sole=((.16,.09,.055),.6,0),brow=((.060,.036,.028),.8,0),lash=((.02,.015,.02),.5,0),teeth=((.96,.94,.90),.2,0),gum=((.40,.12,.12),.9,.4),tongue=((.45,.10,.10),.85,.5),deep=((.12,.02,.02),1,1),skin=(C['skin'],.55,0),arm=(tuple(np.array(C['skin'])*.985),.56,0),ivory=((.90,.82,.68),.26,0),shell=((.30,.12,.045),.16,0),nail=((.62,.10,.14),.18,0)),1130,1132)
for n_,r_ in dict(front=(1244,4,800,434),back=(1244,442,800,434),trim=(4,884,2040,64),hair=(4,956,620,620),legL=(1290,956,374,1088),legR=(1670,956,374,1088),leather=(640,1366,640,80),core=(640,1452,300,120),sleeveL=(4,1584,560,460),sleeveR=(568,1584,560,460)).items():at.field(n_,*r_)
hands(630,956,404)
def brow(V):q=V.copy();m,ax=browline(V);q[:,1]=m+(V[:,1]-m)*(.56-.18*sm(.06,.095,ax))*(.38+.62*sm(.016,.034,ax))+.0014+.0026*np.exp(-((ax-.060)/.022)**2)-.0040*sm(.072,.10,ax)+.0022*sm(.050,.020,ax);return q
headparts(brow,lambda V:V+np.where(V[:,1:2]>1.478,1,0)*np.stack([np.sign(V[:,0])*.0034*sm(.05,.09,abs(V[:,0])),.0046*sm(.03,.08,abs(V[:,0])),0*V[:,0]],1))
BV=heeled(BV,.024);base_fit.BV=BV;hV=seam(warp(X0['head']+HD['head']['base']));nb=rimmed(BV,normals(BV,BT));tile=D['body_uv0'][D['body_loop']][:,:,0].min(1)>=1;cv_=BV[BT].mean(1);ar=arm[BT].mean(1);AV=np.concatenate([BV,hV]);AT=np.concatenate([BT,ht+len(BV)])
# ---------- the jumpsuit: one skin from the collar to the hems, tied at the waist, legs wide from the hip
RED=np.array([.74,.030,.035]);RB=np.array([.60,.022,.028]);WY=1.022;HEM=.004;TE=.66
kn=[.0,b.P['footL'][1],b.P['shinL'][1],b.P['legL'][1]];LX=lambda y:ip(y,kn,[b.P['footL'][0]]+[b.P[k][0] for k in('footL','shinL','legL')])+ip(y,[.0,.47,.80],[.020,.010,.0]);LZ=lambda y:ip(y,kn,[.012,.010,b.P['shinL'][2]*.6+.006,b.P['legL'][2]*.6+.008])
g=Field([-.37,-.03,-.24],[.37,1.37,.26],.0084);D0=g.of(AV,AT);X=g.pts();m=mir(X);tt=along(m);y=X[...,1];oa,gp=apart(X,y,.056,.005);oa=np.where(tt>1.6,0,oa);D1=nd.gaussian_filter(D0,1.2)
et=ip(y,[.10,.50,.70,.86,.96,WY-.01,WY+.012,1.07,1.13,1.20,1.28,1.32],[.020,.020,.018,.014,.012,.006,.006,.017,.0165,.013,.010,.008]);ea=ip(tt,[0,.3,.6,.9],[.012,.018,.026,.030]);S_=smax(nd.gaussian_filter(D1-(et*(1-oa)+ea*oa),1.),gp,.004);S_=np.where(y<.13,.2,S_)
rx,rz=ip(y,[.0,.25,.47,.66,.80],[.104,.093,.086,.084,.086]),ip(y,[.0,.25,.47,.66,.80],[.122,.110,.102,.100,.104]);cy=(np.hypot((m[...,0]-LX(y))/rx,(m[...,2]-LZ(y))/rz)-1)*np.minimum(rx,rz);cy=np.where(y<.70,cy,.2);S=np.where(oa>.5,S_,smin(S_,cy,.02));S=np.maximum(S,np.where(y<.665,.0055-m[...,0],-1));S=smax(nd.gaussian_filter(S,.7),gp,.004)
V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));vw=lambda y:.066*np.clip((y-1.140)/.145,0,1.1)**.80;m=mir(V0);t0,a0=along(m),g.at(oa,V0);nr=V0[:,1]-(1.302-.62*np.clip(V0[:,2]-.004,0,.07));nr=np.minimum(nr,.088-np.hypot(V0[:,0],V0[:,2]-.008));vee=np.where((V0[:,2]>.0)&(V0[:,1]>1.140),vw(V0[:,1])-abs(V0[:,0]),-1.)
V0,T0,(t0,a0)=clip(V0,T0,np.maximum.reduce([nr,vee,np.where(a0>.5,-1,HEM-V0[:,1]),np.where(a0>.5,t0-TE,-1)]),(t0,a0));V0,T0,t0,a0=whole(V0,T0,t0,a0);yv_=V0[:,1]
e=border(T0);nk=np.zeros(len(V0));nk[e]=(V0[e][:,1]>1.10)&(a0[e]<.5);nk=np.clip(soften(V0,T0,nk,6)*3,0,1);pin=np.clip(np.maximum.reduce([sm(1.260,1.288,yv_),nk,np.exp(-((yv_-WY)/.016)**2)*(a0<.5),sm(TE-.05,TE-.02,t0)*(a0>.5),.35*np.exp(-(V0[:,0]/.016)**2)*(V0[:,2]>0)*(yv_>WY)]),0,1);grow=(1-pin)*np.where(a0>.5,.06,ip(yv_,[.05,.60,.80,.97,1.0,1.05,1.12,1.22],[.010,.014,.014,.030,.030,.085,.070,.050]));print('jumpsuit',len(V0),len(T0))
V1=hung('jumpsuit',V0,T0,(AV,AT),pin,32,grow,stiff=13,bend=1.8,quality=5);k=.80*sm(HEM+.10,HEM+.02,yv_)[:,None];V1=V1*(1-k)+V0*k;V1=relax(V1,T0,2,.4);q=(abs(a0-.5)<.4)&(V0[:,1]<Aj[1]-.035)&(V0[:,0]>0)&(V0[:,1]>1.02);pit=V0[q].mean(0);print('armpit',pit,q.sum());base_fit.pit=pit;k=sm(.110,.055,np.linalg.norm(mir(V0)-pit,axis=1))[:,None];V1=V1*(1-k)+relax(V0,T0,12,.5)*k;Nj=normals(V1,T0);cav=cavity(V1,T0);Wj=worn(V1,T0,a0,soft=18)
k=((V0[:,2]>.0)*(a0<.6)*sm(.112,.080,abs(V0[:,0])-vw(yv_))*sm(1.06,1.10,yv_))[:,None];Wj=Wj*(1-k)+chestly(Wj)*k;ph,_=around(mir(V0));sp_,cp_=np.sin(ph),np.cos(ph);zc0=.010;th=np.arctan2(V0[:,0]/1.25,V0[:,2]-zc0);ps=np.stack([V0[:,2]-LZ(yv_),abs(V0[:,0])-LX(yv_)],1);o=[]
for sg,v,t,(n,w,c_,tc,h,p_,l_,r0) in pieces(V1,T0,[a0-.5],(Nj,Wj,cav,t0,th,np.stack([sp_,cp_],1),ps,V0)):
    if sg[0]<0:
        for s2,v2,t2_,(n2,w2,c2_,h2,l2,r2) in pieces(v,t,[WY-r0[:,1]],(n,w,c_,h,l_,r0)):
            if s2[0]<0:
                for s3,v3,t3,(n3,w3,c3,h3,r3) in pieces(v2,t2_,[r2[:,2]-zc0],(n2,w2,c2_,h2,r2)):f_=s3[0]>0;h3=np.where((not f_)&(h3<0),h3+2*np.pi,h3);u=(h3/np.pi+.5) if f_ else (h3-np.pi)/np.pi+.5;o.append((v3,t3,n3,at.uv('front' if f_ else 'back',np.stack([u,(1.32-r3[:,1]+.75*sm(1.16,1.27,r3[:,1])*np.maximum(abs(r3[:,0])-.05,0))/(1.32-WY)],1)),w3,c3))
            else:
                for s3,v3,t3,(n3,w3,c3,l3,r3) in pieces(v2,t2_,[r2[:,0]],(n2,w2,c2_,l2,r2)):
                    for s4,v4,t4,(n4,w4,c4,l4,r4) in pieces(v3,t3,[l3[:,0]],(n3,w3,c3,l3,r3)):pp=abs(np.arctan2(l4[:,0],l4[:,1]))*(-1 if s4[0]<0 else 1);o.append((v4,t4,n4,at.uv('legR' if s3[0]<0 else 'legL',np.stack([pp/(2*np.pi)+.5,(WY-r4[:,1])/(WY-HEM)],1)),w4,c4))
    else:
        for s2,v,t,(n,w,c_,tc,p_) in pieces(v,t,[p_[:,0]*.05],(n,w,c_,tc,p_)):
            for q,sd in((v[t[:,0],0]>0,'L'),(v[t[:,0],0]<=0,'R')):
                if q.any():a,i=np.unique(t[q],return_inverse=True);pp=abs(np.arctan2(p_[a][:,0],p_[a][:,1]))*(-1 if s2[0]<0 else 1);o.append((v[a],i.reshape(-1,3),n[a],at.uv('sleeve'+sd,np.stack([pp/(2*np.pi)+.5,(tc[a]+.10)/(TE+.10)],1)),w[a],c_[a]))
V3,T3,U3,N3,W3,c3=sew(o);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0];V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:~((abs(v[:,0])>.092)&(v[:,1]>1.06)&(along(mir(v))<.45)),.0045,.018);cloth('dress',V4,T4,N4,U4,W4,.070);CV=calm(V3,T3,U3,CV,pit+[-.008,-.012,.014],.078,.118)
for n_ in('front','back','sleeveL','sleeveR','legL','legR'):tw=dyed(n_,RED,.66,CV,.05,.05);at.relief(at.F[n_],tw*.4,.25)
z0=Cling(V0,V0,Nj,(V0[:,2]>0)&(a0<.5)&(yv_>WY))
def place(pts,n=24):q=np.array(pts,float);t=np.linspace(0,1,len(q));xy=np.stack(curve(np.c_[t,q],np.linspace(0,1,n)),1);V=z0.at(xy)[0];return np.stack([np.arctan2(V[:,0]/1.25,V[:,2]-zc0)/np.pi+.5,(1.32-V[:,1]+.75*sm(1.16,1.27,V[:,1])*np.maximum(abs(V[:,0])-.05,0))/(1.32-WY)],1)
sewn('front',[place([[.0125,1.150],[.0125,1.09],[.0125,WY+.01]])],stitch=-5,dark=.30,w=1.6);sewn('front',[place([[s*.118,1.172],[s*.098,1.135],[s*.070,1.120]]) for s in(1,-1)],stitch=0,dark=.18,w=1.2)
for n_ in('legL','legR'):sewn(n_,[[[.75,.12],[.75,.985]],[[.25,.20],[.25,.985]]],stitch=0,dark=-.20,relief=-1.4,w=2.);sewn(n_,[[[.5,.03],[.5,.985]]],stitch=0,dark=.25);sewn(n_,[[[0,.972],[1,.972]]],stitch=-.8,dark=0,relief=0)
sl=lambda q:[[.62,.045],[.545,.20]] if q=='legL' else [[.62,.045],[.545,.20]]
for n_ in('legL','legR'):sewn(n_,[sl(n_)],stitch=-5,dark=.34,w=1.8)
x_,y_,w_,h_=at.F['trim'];dyed('trim',RB,.62,CV*0,.04);wr_=noise(rng,h_,w_,150,7)+.6*noise(rng,h_,w_,60,5);A[y_:y_+h_,x_:x_+w_]*=(1+.12*wr_)[...,None];at.relief(at.F['trim'],wr_*4,.6)
# ---------- camp collar, buttons, turned-up sleeves
on=Lying(V1,Nj);fr=Cling(V0,V1,Nj,(V0[:,2]>.0)&(a0<.5));wearT=lambda V:near(V,V1[a0<.5],Wj[a0<.5],6);wearA=lambda V:near(V,V1[a0>.5],Wj[a0>.5],6);f3=lambda x,y:fr.at([[x,y]],0)[0][0]
yv=np.array([1.150,1.165,1.185,1.21,1.235,1.258]);back_=[[-.070,1.296,.012],[-.054,1.312,-.030],[0,1.318,-.056],[.054,1.312,-.030],[.070,1.296,.012]];SH=[[.0,-.005],[-.025,.002],[.02,.0085],[.20,.0108],[.65,.0080],[.95,.0060],[1.0,.0046],[1.003,.0]]
PC=smooth([f3(-.0005,1.143)]+[f3(-vw(v),v) for v in yv]+back_+[f3(vw(v),v) for v in yv[::-1]]+[f3(.0005,1.143)],96);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(PC,axis=0),axis=1))];L/=L[-1];hf_=np.minimum(L,1-L)*2;wc=ip(hf_,[0,.05,.20,.34,.385,.40,.44,.54,.75,1.],[.010,.022,.040,.047,.043,.026,.050,.050,.042,.040]);q,n=on.at(PC,.002);d=np.gradient(q,axis=0);sd=1 if (np.cross(d,n)[14]*[-1,0,0]).sum()>0 else -1;edge('shawl',on,lambda V:chestly(near(V,V1,Wj,8)),PC,wc,SH,'trim',.52,.98,sd,.8,10)
for y_ in(1.120,1.086,1.052):V,T=disc(on,f3(.0,y_),.0085,.0045,10);b.add('button',(V,T),cc('gold'),np.repeat(wearT(f3(0,y_)[None]),len(V),0))
for s in(1,-1):
    k=(a0>.5)&(V1[:,0]>0)&(abs(t0-TE+.05)<.04);ra=np.linalg.norm(V1[k]-(Aj+t0[k][:,None]*b.La*b.u),axis=1).mean();V,T=turned(TE,[-.150,-.156,-.140,-.075,-.008,.006,-.002,-.07,-.11],ra+np.array([.000,.0055,.0080,.0090,.0090,.0065,.000,-.004,-ra*.45]),26);ang=np.tile(np.linspace(0,1,26),9);U=np.stack([ang,np.repeat(np.linspace(.70,.99,9),26)],1);V,T=(V,T) if s>0 else mirror(V,T);b.parts.append(simplify(Part('cuff',V,T,at.uv('sleeveL',U),W=wearA(V)),.7))
# ---------- the belt: wide, saddle leather, a round buckle
x_,y_,w_,h_=at.F['leather'];v,u=np.mgrid[0:h_,0:w_].astype(np.float32);kl=1+.10*noise(rng,h_,w_,50,40)+.06*noise(rng,h_,w_,6,6)-.45*sm(9,2,np.minimum(v,h_-v))+.35*((abs(np.minimum(v,h_-v)-15)<1.6)*(u%11<7));A[y_:y_+h_,x_:x_+w_]=np.clip(np.array([.50,.255,.115])*kl[...,None],0,1);R[y_:y_+h_,x_:x_+w_]=[1,.40,0];at.relief(at.F['leather'],3*sm(2,9,np.minimum(v,h_-v))-2*sm(3,0,abs(np.minimum(v,h_-v)-15)),.6)
ring=[]
for a in np.linspace(-np.pi,np.pi,56,endpoint=False):d=np.array([np.sin(a)*1.3,0,np.cos(a)]);d/=np.linalg.norm(d);k=(abs(V1[:,1]-WY)<.014)&(a0<.5);r=V1[k]-[0,WY,zc0];c0=r@d;s_=c0/np.linalg.norm(r[:,[0,2]],axis=1);ring.append(np.array([0,WY,zc0])+d*np.max(c0*(s_>.985)))
ring=np.array(ring)
for _ in range(3):ring=.5*ring+.25*(np.roll(ring,1,0)+np.roll(ring,-1,0))
Ob=normals(*grid(np.stack([ring-[0,.01,0],ring+[0,.01,0]],1).transpose(1,0,2)[::1].reshape(2,-1,3),True))[:len(ring)];Ob*=np.sign((Ob*(ring-[0,WY,zc0])).sum(1))[:,None];bv,bt,bu=band(ring,Ob,np.tile([0,1.,0],(len(ring),1)),[[-.004,-.0235],[.0035,-.0245],[.0062,-.0225],[.0070,0],[.0062,.0225],[.0035,.0245],[-.004,.0235]],True);b.parts.append(simplify(Part('strap',bv,bt,at.uv('leather',np.stack([.02+.96*bu[:,0],bu[:,1]],1)),W=wearT(bv)),.7))
c0=f3(0,WY);c0=np.array([0,WY,ring[:,2].max()+.0095]);qa=np.linspace(0,2*np.pi,21);V,T=tube(np.stack([.0300*np.cos(qa),WY+.0315*np.sin(qa),c0[2]-1.6*(.030*np.cos(qa))**2],1),np.full((21,2),[.0050,.0042]),6,up=(0,0,1));wb=lambda V:np.repeat(wearT(c0[None]),len(V),0);b.add('buckle',(V,T),cc('gold'),wb);V,T=tube([[-.029,WY,c0[2]+.001],[0,WY,c0[2]+.004],[.030,WY,c0[2]+.002]],[(.0030,.0030)]*3,6);b.add('buckle',(V,T),cc('gold'),wb)
# ---------- skin: chest, arms, feet
tc=along(mir(cv_));c=bodyV[BT].mean(1)
def skinpart(name,k,uv,W,ratio,lock=False):q_,i=np.unique(BT[k],return_inverse=True);v=BV[q_];b.parts.append(simplify(Part(name,v if not lock else v-nb[q_]*(.010*sm(vw(v[:,1])+.002,vw(v[:,1])+.022,abs(v[:,0]))*sm(1.285,1.26,v[:,1]))[:,None],i.reshape(-1,3),np.repeat([uv],len(q_),0),W=W(v),N=nb[q_]),ratio,onrim(v) if lock else np.isin(q_,np.unique(BT[tile])) if name=='forearm' else None))
skinpart('chest',((c[:,1]>1.10)&(cv_[:,2]>.035)&(abs(cv_[:,0])<vw(cv_[:,1])+.030))|((np.hypot(cv_[:,0],cv_[:,2]-.008)<.090)&(cv_[:,1]>1.272)),cc('skin'),lambda v:whead(v)*sm(1.24,1.28,v[:,1:2])+b.wtorso(v)*(1-sm(1.24,1.28,v[:,1:2])),.45,True)
def warm2(v):W=b.warm(v,'L');W2=b.warm(v,'R');return np.where(v[:,:1]>0,W,W2)
skinpart('forearm',(ar>.5)&(tc>.40)&~tile,cc('arm'),warm2,.36);skinpart('ankle',(cv_[:,1]<.24)&(cv_[:,1]>-.1)&(ar<.3),cc('skin'),b.wleg,.16)
# ---------- platform shoes: cork, a broad strap over the toes, one round the ankle
kf=(cv_[:,1]<.15)&(cv_[:,0]>0)&(ar<.3);ft=BV[np.unique(BT[kf])];lo=ft[:,1].min();ax_=np.linspace(-.070,.165,24);cx=lambda z:ip(z,[-.07,.02,.10,.165],[ft[ft[:,2]<-.02][:,0].mean()]+[ft[abs(ft[:,2]-v)<.02][:,0].mean() for v in(.02,.10)]+[ft[ft[:,2]>.13][:,0].mean()]);hw_=lambda z:.0405*np.sqrt(np.clip(1-((z-.055)/.122).clip(0)**2.6,0,1))*np.sqrt(np.clip(1-((-.030-z)/.042).clip(0)**2.4,0,1))
an_=np.linspace(0,2*np.pi,22,endpoint=False);zz=.0475+.1175*np.sin(an_);sx_=np.sign(np.cos(an_));zz=np.where(abs(np.cos(an_))<1e-6,zz,zz);wx=hw_(np.clip(zz,-.0715,.1755));out_=np.stack([cx(zz)+sx_*wx*np.minimum(1,abs(np.cos(an_))**.35+.0),0*zz,zz],1);cen=out_.mean(0)
for _ in range(2):out_=.5*out_+.25*(np.roll(out_,1,0)+np.roll(out_,-1,0))
ground=lo-.040;topy=lambda z:lo+.0045+.022*sm(.075,-.02,z)
def slab(rows,uv):
    R_=[];
    for k,(gr,yf) in enumerate(rows):p=cen*[1,0,1]+(out_-cen*[1,0,1])*gr;p[:,1]=yf(p[:,2]);R_.append(p)
    V,T=grid(np.stack(R_),True);T=T if (normals(V,T)*(V-cen))[len(an_):2*len(an_),[0,2]].sum()>0 else T[:,::-1];return V,T
for s in(1,-1):
    S2='L' if s>0 else 'R';wf=lambda V:weights(len(V),**{'foot'+S2:1.})
    for (V,T),uv in((slab([(1.03,lambda z:topy(z)-.004),(1.045,lambda z:0*z+ground+.012),(1.03,lambda z:0*z+ground+.0085)],0),'cork'),(slab([(1.03,lambda z:0*z+ground+.0085),(1.035,lambda z:0*z+ground+.001),(.98,lambda z:0*z+ground),(.02,lambda z:0*z+ground)],0),'sole'),(slab([(1.03,lambda z:topy(z)-.004),(1.02,topy),(.92,lambda z:topy(z)+.0010),(.02,lambda z:topy(z)+.0010)],0),'shoe')):
        V,T=(V,T) if s>0 else mirror(V,T);b.parts.append(Part('shoes',V,T,np.repeat([cc(uv)],len(V),0),W=wf(V)))
    fl_=Lying(BV[np.unique(BT[kf])],nb[np.unique(BT[kf])])
    for z0_,z1_,wd_,th0,th1 in((.098,.098,.040,-1.45,1.45),):
        qa=np.linspace(th0,th1,15);cc0=np.array([cx(.098),lo+.018,.098]);P_=np.stack([cc0[0]+np.sin(qa)*.050,cc0[1]+np.cos(qa)*.045,0*qa+z0_],1);P_,n=fl_.at(P_,.0035,10);P_[[0,1,-2,-1],1]=np.minimum(P_[[0,1,-2,-1],1],[lo+.004,lo+.012,lo+.012,lo+.004]);V,T,U=strip(P_,n,wd_,.0030);V,T=(V,T) if s>0 else mirror(V,T);b.parts.append(Part('shoes',V,T,np.repeat([cc('shoe')],len(V),0),W=wf(V)))
    p=b.P['footL'];qa=np.linspace(0,2*np.pi,21);P_=np.stack([p[0]+np.sin(qa)*.06,0*qa+.085,p[2]-.004+np.cos(qa)*.06],1);P_,n=Lying(BV[np.unique(BT[(cv_[:,1]<.22)&(cv_[:,0]>0)&(ar<.3)])],nb[np.unique(BT[(cv_[:,1]<.22)&(cv_[:,0]>0)&(ar<.3)])]).at(P_,.003,10);V,T,U=strip(P_,n,.013,.0026);V,T=(V,T) if s>0 else mirror(V,T);b.parts.append(Part('shoes',V,T,np.repeat([cc('shoe')],len(V),0),W=wf(V)))
# ---------- hair
strand_field(at,'hair',((.040,.022,.016),(.100,.056,.038),(.245,.145,.095)),rng,.42,1.1,.75,.55);strand_field(at,'core',((.028,.016,.012),(.055,.030,.022),(.10,.056,.038)),rng,.55,.8,.6,.4);bx=at.F['hair'];R[bx[1]:bx[1]+bx[3],bx[0]:bx[0]+bx[2],1:]=[.42,.030];hr_=np.random.default_rng(14);hn=0;hf=Field([-.20,1.27,-.20],[.20,1.78,.24],.0068);HF=hf.of(hV,ht,1);nq=hV.copy();k=(hV[:,1]>1.38)&(hV[:,1]<1.56)&(hV[:,2]<.075);nq[k,0]=np.clip(nq[k,0],-.0965,.0965);HB=hf.of(nq,ht,1)
def hair(U,k,wide=.16):x=(k*.381966)%1*(1-wide);return at.uv('hair',np.stack([x+wide*U[:,0],.015+.97*U[:,1]],1),2)
wl=lambda V:chestly(near(V,V1[a0<.5],Wj[a0<.5],8),.30)
def whair(V):
    """on the head it goes with the head, on the shoulders it lies on the cloth"""
    k=sm(1.285,1.425,V[:,1])[:,None];q=wl(V);n=.35*sm(1.24,1.33,V[:,1:2]);q=q*(1-n);q[:,IX['neck']]+=n[:,0];return weights(len(V),head=1.)*k+q*(1-k)
def lay(P_,w,th_,rows=16,n=8,k=.42,wide=.16,W=whair,name='lock',**a):
    global hn;V,T,U=tress(P_,w,th_,rows,n,seed=hn,**{**dict(out=(0,1.50,-.01)),**a});b.parts.append(simplify(Part(name,V,T,hair(U,hn,wide),W=W(V)),k));hn+=1
lob=X0['head'];xs_,ys_,zs_=abs(lob[:,0]),lob[:,1],lob[:,2];line=1.584-.034*sm(.050,.095,xs_)-.055*sm(.085,.055,zs_)*sm(.07,.09,xs_)-.075*sm(.03,-.02,zs_)-.055*sm(-.02,-.06,zs_);k=sm(-.002,.012,ys_-line)*(1-sm(.104,.112,xs_)*sm(1.53,1.50,ys_));kk=(k[ht]>.35).all(1);q_,i=np.unique(ht[kk],return_inverse=True);n1=welded(hV,ht);b.parts.append(simplify(Part('cap',hV[q_]+n1[q_]*(.0065*k[q_]-.0010)[:,None],i.reshape(-1,3),at.uv('core',np.c_[np.clip(lob[q_,0]*4+.5,0,1),np.clip(.62-lob[q_,2]*2.5,0,1)]),W=hw(q_)),.2))
kt_=sm(-.006,.012,f.y-(1.584-.034*sm(.050,.095,f.x)-.055*sm(.085,.055,f.z)*sm(.07,.09,f.x)-.075*sm(.03,-.02,f.z)-.055*sm(-.02,-.06,f.z))+.0020*np.sin(f.sx*900+f.y*300))*(f.y<3)*(~((f.x>.103)&(f.y<1.53)));A[:HH,:HW]=A[:HH,:HW]*(1-.86*kt_[...,None])+np.array([.060,.036,.027])*.86*kt_[...,None];R[:HH,:HW,1]=R[:HH,:HW,1]*(1-kt_)+.85*kt_      # roots
# where the band runs: over the head behind the front hair, down behind the ears
def bandline(th_,lift):
    th_=np.asarray(th_,float);a=abs(th_);P_=np.stack([.135*np.sin(th_),1.490+.165*np.cos(th_),ip(np.degrees(a),[0,35,65,90,115],[.058,.050,.022,-.012,-.030])],1);return onto(hf,HB,P_,lift)
# the bulk of it: over the crown, down the back, and one fall over each shoulder
h_=Field([-.23,1.03,-.24],[.23,1.76,.22],.0074);X=h_.pts();y=X[...,1];hd_=hf.at(HF,X.reshape(-1,3)).reshape(y.shape);hd_=np.where((y<1.30)|(X[...,2]<-.195)|(abs(X[...,0])>.195)|(X[...,2]>.19),.09,hd_);F1=hd_-ip(y,[1.34,1.42,1.50,1.60,1.66],[.036,.044,.046,.040,.034]);front_=X[...,2]-ip(y,[1.38,1.46,1.49,1.56,1.655],[-.046,-.044,-.036,-.004,.034]);F1=smax(F1,front_,.012)
zb=np.array([BV[(abs(BV[:,0])<.09)&(abs(BV[:,1]-v)<.015)&(arm<.4)][:,2].min() for v in np.linspace(1.04,1.32,15)]);zb=np.minimum.accumulate(zb[::-1])[::-1];zi=ip(y,np.linspace(1.04,1.32,15),zb)-.012;zi=np.where(y>1.29,ip(y,[1.29,1.36,1.46],[zb[-3]-.012,-.060,-.060]),zi);zo=ip(y,[1.08,1.16,1.24,1.32,1.40,1.50],[-.115,-.140,-.150,-.150,-.146,-.128]);zo=np.minimum(zo,zi-.028);wxb=ip(y,[1.085,1.12,1.18,1.26,1.34,1.42,1.50],[.060,.105,.140,.156,.162,.158,.140]);zm=(zi+zo)/2;hz_=(zi-zo)/2;F2=((abs(X[...,0])/wxb)**2.6+(abs(X[...,2]-zm-.030*(abs(X[...,0])/wxb)**2)/hz_)**2.4)**(1/2.5);F2=(F2-1)*np.minimum(hz_,.04);F2=np.maximum(F2,np.maximum(1.085-y,y-1.50));F_=nd.gaussian_filter(smin(F1,F2,.035),1.2)
AX=lambda s:np.array([[s*.106,1.505,-.034],[s*.128,1.445,-.022],[s*.135,1.385,.006],[s*.121,1.325,.042]]+[f3(s*x_,y_)+[0,0,z_] for x_,y_,z_ in((.104,1.262,.026),(.098,1.200,.024),(.093,1.145,.022),(.088,1.098,.016),(.082,1.062,.012))]);RA=[.018,.034,.041,.042,.039,.035,.030,.022,.008]
cv0,ct0=nets(h_,F_,-.017);ct0=tri(ct0);cv0=relax(cv0,ct0,6,F=(h_,F_,-.017));b.parts.append(simplify(Part('cap',cv0,ct0,at.uv('core',np.stack([np.arctan2(cv0[:,0],-cv0[:,2])/np.pi*.5+.5,(1.70-cv0[:,1])/.62],1)),W=whair(cv0)),.05));print('core',len(b.parts[-1].T))
rayb=np.linspace(.26,.0,170)
def outer(c,d,lift):
    """where the bulk ends, seen from c in the direction d"""
    P_=c[:,None]+d[:,None]*rayb[None,:,None];Fv=h_.at(F_,P_.reshape(-1,3)).reshape(len(c),-1);k=Fv<np.asarray(lift).reshape(-1,1);k[:,-1]=True;i=k.argmax(1);j=np.maximum(i-1,0);z=np.arange(len(c));L_=np.asarray(lift).ravel();t=np.clip((Fv[z,j]-L_)/np.where(i>0,Fv[z,j]-Fv[z,i],1),0,1);return c+d*(rayb[j]*(1-t)+rayb[i]*t)[:,None]
def back_(u,end,lift,ph,amp=.0125,wave=.165,start=.016):
    """a lock from behind the band over the crown and down the back in slow waves; u: -1 to 1 across"""
    a=bandline([np.radians(94*u)],.013)[0]-[0,0,start];HC=np.array([0,1.500,-.030]);d0=a-HC;d0/=np.linalg.norm(d0);sd=np.array([.150*np.sign(u)*abs(u)**1.12,0,-.062+.055*sm(.75,1.,abs(u))]);sd/=np.linalg.norm(sd);t=np.linspace(0,1,13)[:,None];d=d0*(1-t)+(sd+[0,.10,0])*t+[0,.35,-.25]*(t*(1-t));d/=np.linalg.norm(d,axis=1,keepdims=True);P1=outer(np.repeat(HC[None],13,0),d,np.full(13,lift));q=ip(t[:,0],[0,.10,.30],[0,.35,1])[:,None];P1=a*(1-q)+P1*q
    y=np.linspace(P1[-1,1]-.018,end,24);c=np.stack([0*y,y,ip(y,[1.08,1.30,1.46,1.56],[-.105,-.102,-.060,-.030])],1);l=P1[-1,1]-y;q=np.clip(l/.10,0,1);w=np.sin(2*np.pi*l/wave+ph);P2=outer(c,np.repeat(sd[None],24,0),np.full(24,lift));tn=np.cross([0,1.,0],sd);P2=P2+tn*(amp*q*w)[:,None]+sd*(.55*amp*q*np.cos(2*np.pi*l/wave+ph))[:,None];P2[:,[0,2]]=np.where((y<end+.05)[:,None],P2[:,[0,2]]*(1-.10*sm(end+.05,end,y)[:,None]),P2[:,[0,2]]);P_=np.concatenate([P1,P2])
    for _ in range(3):P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
    return P_
BW=(.0090,.0150,.0175,.0185,.0185,.0165,.0115);BH=(.006,.0095,.0110,.0115,.0110,.0090,.0060)
for row,(n_,lift,endy) in enumerate(((11,-.0045,1.110),(14,.0020,1.125))):                                   # two layers
    for i in range(n_):
        u=((i+.5)/n_*2-1)*.93;lay(back_(u,endy+.030*u*u+.013*(i%2)+.006*hr_.normal(),lift+.0028*(i%2),2.2*u+.5*hr_.normal()+1.6*row),BW,BH,30,8,.30,taper=(.5,.18),ridges=2,groove=.08)
for s in(1,-1):                                                                                          # the falls in front: broad locks side by side that wave together
    AP=smooth(AX(s),48);tn=np.gradient(AP,axis=0);tn/=np.linalg.norm(tn,axis=1,keepdims=True);u=np.linspace(0,1,48);rr_=ip(u,np.linspace(0,1,9),RA);f0=np.array([0,0,1.])-tn*tn[:,2:];f0/=np.linalg.norm(f0,axis=1,keepdims=True);o0=np.cross(f0,tn);o0*=np.sign((o0*[s,0,0]).sum(1))[:,None]
    ph=.6+.5*s;k=sm(.10,.32,u);AW=AP+o0*(.0190*np.sin(2*np.pi*2.35*u+ph)*k)[:,None]+f0*(.0095*np.cos(2*np.pi*2.35*u+ph)*k)[:,None];V,T=tube(AW[2:-3:4],[(r*.60,r*.60) for r in rr_[2:-3:4]],8);b.parts.append(Part('cap',V,T,at.uv('core',np.stack([V[:,0]*4+.5,(1.7-V[:,1])/.62],1)),W=whair(V)))
    for i,(psi,l_,k_) in enumerate(((-.85,.95,.88),(.05,1.,1.),(.90,.94,1.),(1.75,1.,1.),(2.60,.91,.94),(3.45,.86,.84),(1.32,.82,1.16),(.45,.76,1.14))):
        w_=psi+.16*np.sin(2*np.pi*2.35*u+ph+.9)*k+.22*u;P_=AW+(np.cos(w_)[:,None]*o0+np.sin(w_)[:,None]*f0)*(rr_*.66*k_)[:,None]+o0*(.0028*np.sin(2*np.pi*2.35*u+ph+.8*i)*k)[:,None];P_=P_[:max(10,int(48*l_))];q=np.cos(psi)*o0[24]+np.sin(psi)*f0[24];lay(P_,(.0085,.0150,.0190,.0200,.0190,.0160,.0095),(.0055,.0090,.0110,.0110,.0105,.0085,.0050),24,9,.46,taper=(.5,.12),ridges=2,groove=.055,side=tuple(q),wide=.24)
# the front hair, brushed back from the brow and off the temples into the band: one surface with soft partings
hl=lambda d_:np.stack([ip(d_,[0,18,36,54,70,84,96],[0,.034,.064,.0855,.0955,.0980,.0985]),ip(d_,[0,18,36,54,70,84,96],[1.584,1.583,1.573,1.549,1.523,1.504,1.490]),ip(d_,[0,18,36,54,70,84,96],[.1235,.116,.097,.073,.055,.042,.032])],1)
nc,nr_=89,10;dg=np.linspace(-96,96,nc);H_=hl(abs(dg))*np.stack([np.where(dg<0,-1.,1.),1+0*dg,1+0*dg],1);H_=nd.gaussian_filter1d(H_,1.2,axis=0,mode='nearest');E_=bandline(np.radians(dg*1.02+12*(1-(dg/96)**2)*np.sin(np.radians(dg))),.013)-[0,0,.010];edges_=np.cumsum(np.r_[-96,hr_.uniform(9.5,15.5,18)]);edges_=edges_/edges_[-1]*0+np.interp(edges_,[edges_[0],edges_[-1]],[-96,96]);R_=[]
for q in np.linspace(0,1,nr_):
    P_=H_*(1-q)+E_*q;P1=onto(hf,HF,P_,.004);cl=np.min(abs(dg[:,None]+2.2*np.sin(q*2.6+edges_*7)*q-edges_),1);gr=np.exp(-(cl/1.5)**2)*sm(0,.16,q);bu=ip(q,[0,.14,.40,.72,1],[-.0008,.0075,.0150,.0160,.0110])*(1-.42*sm(60,96,abs(dg)));R_.append(P1+hf.grad(HF,P1)*(bu-.0036*gr-.004)[:,None])
R_=np.array(R_)
for _ in range(2):R_[1:-1]=.6*R_[1:-1]+.2*(R_[:-2]+R_[2:])
V,T=grid(R_);n=hf.grad(HF,V);T=T if (normals(V,T)*n).sum()>0 else T[:,::-1];b.parts.append(simplify(Part('lock',V,T,at.uv('hair',np.stack([.02+.96*np.tile(np.linspace(0,1,nc),nr_),np.repeat(np.linspace(.02,.55,nr_),nc)],1)),W=hw(V)),.62))
for s in(1,-1):
    for j_,(dz,l_,am) in enumerate(((.0,1.300,.0090),(-.012,1.345,.0075))):
        y_=np.linspace(1.548-.004*j_,l_,30);u=np.linspace(0,1,30);x_=ip(y_,[1.30,1.36,1.42,1.47,1.55],[.094,.099,.1035,.1040,.0925]);z_=ip(y_,[1.30,1.36,1.42,1.47,1.55],[.082,.080,.074,.071,.066])+dz;q=np.sin(2*np.pi*u*1.9+.8*j_)*sm(.12,.4,u);P_=np.stack([s*(x_+am*.55*np.cos(2*np.pi*u*1.9+.8*j_)*sm(.12,.4,u)),y_,z_+am*q],1);lay(P_,(.0045,.0072,.0080,.0078,.0066,.0040),(.003,.0055,.0065,.0062,.0052,.0030),24,7,.50,taper=(.4,.12),ridges=2,groove=.10,wide=.12)
# the band: wide cloth in soft folds, knotted a little beside the middle
th_=np.radians(np.linspace(-113,113,47));P_=bandline(th_,.0240);P_=nd.gaussian_filter1d(P_,1.,axis=0,mode='nearest');n=hf.grad(HB,P_);w_=ip(abs(np.degrees(th_)),[0,40,80,113],[.052,.054,.044,.026]);d=np.gradient(P_,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);x=np.cross(d,n);x/=np.linalg.norm(x,axis=1,keepdims=True);sec_=np.linspace(-.5,.5,13);R_=[]
for q in sec_:edge_=1-(abs(q)*2)**5;R_.append(P_+x*(w_*q)[:,None]+n*(-.0075+.0125*edge_+.0016*np.cos(q*30+th_*1.3)*edge_)[:,None])
V,T=grid(np.stack(R_,1));T=T if (normals(V,T)*np.repeat(n,13,0)).sum()>0 else T[:,::-1];b.parts.append(simplify(Part('headband',V,T,at.uv('trim',np.stack([np.repeat(np.linspace(.01,.40,47),13),np.tile(np.linspace(0,1,13),47)],1)),W=hw(V)),.55))
tk=np.radians(-20);K=bandline([tk],.030)[0];kn_=hf.grad(HB,K[None])[0];up_=np.array([0,1.,0]);ex_=np.cross([0,0,1.],kn_);ex_/=np.linalg.norm(ex_);fw=np.cross(kn_,ex_);fw*=np.sign(fw[2]);O_=tuple(K-kn_*.02)       # kn_ out, ex_ along the band, fw to the front
V,T,U=tress([K+fw*.030-kn_*.012,K+fw*.022+kn_*.006,K+kn_*.013,K-fw*.022+kn_*.006,K-fw*.030-kn_*.012],(.0125,.0155,.0165,.0155,.0125),(.008,.0115,.0125,.0115,.008),13,12,out=O_,taper=(.7,.7),groove=.10,ridges=4);b.parts.append(simplify(Part('headband',V,T,at.uv('trim',np.stack([.42+.03*U[:,1],U[:,0]],1)),W=hw(V)),.8))
for a_,u0,l_ in((1,.46,.060),(-1,.49,.052)):                                                               # its two ends stand up
    d=ex_*a_*.80+kn_*.62+fw*.12*a_;d/=np.linalg.norm(d);V,T,U=tress([K+ex_*a_*.006+kn_*.004,K+ex_*a_*.010+kn_*.010+d*l_*.35,K+ex_*a_*.010+kn_*.010+d*l_*.75+kn_*.004,K+ex_*a_*.010+kn_*.008+d*l_*1.12+kn_*.002],(.0070,.0150,.0190,.0085),(.0065,.0070,.0055,.0030),12,10,side=tuple(fw+kn_*.4),taper=(.8,.10),groove=.10,ridges=3);b.parts.append(simplify(Part('headband',V,T,at.uv('trim',np.stack([u0+.03*U[:,1],U[:,0]],1)),W=hw(V)),.8))
# ---------- ear rings, bracelets
def bangle(tb,w,h,uv,s,n=14,k_=1.):
    c_=Ej+(tb-1)*b.Lf*b.v;q=(arm>.5)&(BV[:,0]>0)&(abs(along(mir(BV))-tb)<.03);r=mir(BV[q])-(Ej+(along(mir(BV[q]))-1)[:,None]*b.Lf*b.v);e1=np.cross(b.v,[0,0,1.]);e1/=np.linalg.norm(e1);e2=np.cross(b.v,e1);off=r.mean(0);r_=np.linalg.norm(r-off,axis=1).max()+.0015;a=np.linspace(0,2*np.pi,n,endpoint=False);c=np.cos(a)[:,None]*e1+np.sin(a)[:,None]*e2;R_=np.stack([c_+off+b.v*w*z+c*(r_+h*x) for z,x in((-.46,-.15),(-.5,.35),(-.36,.88),(0,1.),(.36,.88),(.5,.35),(.46,-.15))]);V,T=grid(R_,True);f=((V-np.repeat(R_.mean(1),n,0))*normals(V,T))[n*2:n*5].sum();T=T if f>0 else T[:,::-1];V,T=(V,T) if s>0 else mirror(V,T);W=np.repeat(warm2(((c_)*[s,1,1])[None]),len(V),0);b.parts.append(Part('bangle',V,T,np.repeat([cc(uv)],len(V),0),W=W))
bangle(1.88,.024,.0085,'ivory',1);bangle(1.755,.010,.0060,'gold',1);bangle(1.89,.015,.0075,'shell',-1);bangle(1.800,.012,.0065,'gold',-1);bangle(1.715,.015,.0080,'ivory',-1)
for s in(1,-1):e_=np.array([s*.1175,1.405,.027]);b.add('ear',ball(e_,[.0062,.0080,.0080],8),cc('gold'),hw);b.add('ear',ball(e_+[s*.0015,-.021,0],[.0075,.0125,.0125],10),cc('shell'),hw)
base_fit.MINE.update(headband='cotton',strap='plain')
finish(C['S'],C['hs'])
