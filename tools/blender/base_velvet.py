# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_velvet.py pydir vincent.npz velvet out.glb : contestant 10, a stocky man in his fifties who holds himself very straight: bald, a magnificent moustache, a velvet smoking jacket with a quilted shawl collar, a silk scarf
import sys;sys.path.insert(0,sys.argv[-4])
from base_men import *
# ---------- the body: short, round and proud
JK=tab([[.60,.160,.124,-.108],[.70,.168,.148,-.114],[.77,.177,.176,-.117],[.84,.191,.203,-.122],[.91,.197,.218,-.118],[.98,.193,.212,-.108],[1.05,.180,.194,-.098],[1.12,.164,.166,-.098],[1.18,.150,.138,-.098],[1.225,.130,.100,-.096],[1.255,.112,.082,-.086],[1.282,.080,.066,-.076],[1.302,.064,.057,-.068]])
UV_,UT=bodily(JK);trunk_=trunk(JK);HEM=.690;TE=1.930;YB=.968
vw=lambda y:ip(y,[.930,.950,.985,1.04,1.11,1.18,1.25,1.302],[-.006,.002,.012,.034,.054,.062,.060,.054])
# ---------- the jacket: one skin from collar to cuff, hung over the belly, held by one knot of cord
hx,hy2=Hj[0],Hj[1];g=Field([-(hx+.075),min(.655,hy2-.085),-.20],[hx+.075,1.37,.30],.0074);X=g.pts();m=mir(X);tt=along(m);y=X[...,1];D0=g.of(UV_,UT)
def sleeved(m,y):return sm(.0,.12,along(m))*sm(-.010,.018,m[...,0]-(.130+.65*np.clip(Aj[1]-.040-y,0,.5)))
oa=sleeved(m,y);r_=ip(tt,[0,.25,.5,.9,1.1,1.5,1.9,2.],[.0555,.0610,.0620,.0590,.0585,.0545,.0510,.0510]);dl=lambda P_,d,L:np.linalg.norm(m-(P_+np.clip((m-P_)@d,0,L)[...,None]*d),axis=-1);sl=np.maximum(smin(dl(Aj,b.u,b.La),dl(Ej,b.v,b.Lf*.99),.004)-r_,-.2)
et=ip(y,[.66,.74,.84,.95,1.10,1.20,1.27,1.32],[.032,.026,.018,.015,.015,.018,.012,.008]);S=nd.gaussian_filter(smin(trunk_(y,X)-et,np.where(tt>-.30,sl,.2),.016),.9)
V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));m=mir(V0);t0,a0=along(m),g.at(oa,V0);nr=np.minimum(V0[:,1]-(1.300-.55*np.clip(V0[:,2],0,.07)),.090-np.hypot(V0[:,0],V0[:,2]));op=np.where((V0[:,2]>0)&(V0[:,1]>.90),vw(V0[:,1])-abs(V0[:,0]),-1.);V0,T0,(t0,a0)=clip(V0,T0,np.maximum.reduce([np.where(a0>.5,-1,nr),np.where(a0>.5,-1,op),np.where(a0>.5,-1,HEM-V0[:,1]),np.where(a0>.5,t0-TE,-1)]),(t0,a0));V0,T0,t0,a0=whole(V0,T0,t0,a0)
e=border(T0);nk=np.zeros(len(V0));nk[e]=(a0[e]<.5)&(V0[e][:,1]>.80)&(V0[e][:,2]>0);nk=np.clip(soften(V0,T0,nk,6)*3,0,1);yv_=V0[:,1];pin=np.clip(np.maximum.reduce([sm(1.255,1.280,yv_)*(a0<.5),nk*ip(yv_,[.80,.93,1.0,1.05,1.3],[.12,.70,.90,.75,1.]),np.exp(-((yv_-YB)**2+V0[:,0]**2)/.016**2)*(V0[:,2]>0)*(a0<.5),.50*sm(1.195,1.225,yv_)*(a0<.5),sm(1.875,1.905,t0)*(a0>.5)]),0,1)
grow=(1-pin)*np.where(a0>.5,.110,ip(yv_,[.70,.85,.95,1.05,1.2],[.060,.050,.050,.065,.055]));print('jacket',len(V0),len(T0));V1=hung('jacket',V0,T0,(UV_,UT),pin,32,grow,stiff=16,bend=3.0,quality=5);V1=relax(V1,T0,2,.4)
crook=lambda m:sm(.34,.12,abs(along(m)-1))*sm(-.15,.45,np.sin(around(m)[0]))*onarm(m);k=crook(mir(V0))[:,None];V1=V1*(1-.7*k)+relax(V0,T0,10,.5)*.7*k;V1=V1-normals(V1,T0)*.006*k
q=(abs(a0-.5)<.4)&(V0[:,1]<Aj[1]-.030)&(V0[:,0]>0)&(V0[:,1]>1.02);base_fit.pit=V0[q].mean(0) if q.any() else None;print('armpit',base_fit.pit)
def flat_(W):                                                                                           # the lapels and the cloth under them belong to the chest: never more shoulder than this in one place (gusset.js tells sleeves by it)
    k=[IX[n+S2] for S2 in 'LR' for n in('delt','arm','clav')];a=W[:,k].sum(1);f=np.minimum(1,.42/np.maximum(a,1e-6));W=W.copy();W[:,k]*=f[:,None];W[:,IX['chest']]+=a*(1-f);return W
def coat(V,V0_,W):
    k=((V0_[:,2]>.0)*(a0<.6)*sm(.118,.082,abs(V0_[:,0])-vw(V0_[:,1]))*sm(.96,1.0,V0_[:,1]))[:,None];W=W*(1-k)+flat_(W)*k;k=(sm(1.60,1.72,t0)*(a0>.5))[:,None];E_=np.zeros_like(W);E_[:,IX['twistL']]=V0_[:,0]>0;E_[:,IX['twistR']]=V0_[:,0]<=0;return W*(1-k)+E_*k      # and the cuff turns as one piece
Nj=normals(V1,T0);cav=cavity(V1,T0);Wj=coat(V1,V0,worn(V1,T0,a0));ph,_=around(mir(V0));sp_,cp_=np.sin(ph),np.cos(ph);TH=lambda V:np.arctan2(V[:,0]/1.0,V[:,2]-.045);YT=1.315;vv_=lambda V:(YT-V[:,1]+.75*sm(1.16,1.27,V[:,1])*np.maximum(abs(V[:,0])-.05,0))/(YT-HEM);o=[]
for sg,v,t,(n,w,c_,tc,ac,h,p_,r0) in pieces(V1,T0,[a0-.5],(Nj,Wj,cav,t0,a0,TH(V0),np.stack([sp_,cp_],1),V0)):
    if sg[0]<0:
        for s2,v,t,(n,w,c_,h,r0) in pieces(v,t,[r0[:,2]-.045],(n,w,c_,h,r0)):f_=s2[0]>0;h=np.where((not f_)&(h<0),h+2*np.pi,h);u=(h/np.pi+.5) if f_ else (h-np.pi)/np.pi+.5;o.append((v,t,n,at.uv('front' if f_ else 'back',np.stack([u,vv_(r0)],1)),w,c_))
    else:
        for s2,v,t,(n,w,c_,tc,p_) in pieces(v,t,[p_[:,0]*.05],(n,w,c_,tc,p_)):
            for q,sd in((v[t[:,0],0]>0,'L'),(v[t[:,0],0]<=0,'R')):
                if q.any():a,i=np.unique(t[q],return_inverse=True);pp=abs(np.arctan2(p_[a][:,0],p_[a][:,1]))*(-1 if s2[0]<0 else 1);o.append((v[a],i.reshape(-1,3),n[a],at.uv('sleeve'+sd,np.stack([pp/(2*np.pi)+.5,(tc[a]+.10)/2.05],1)),w[a],c_[a]))
V3,T3,U3,N3,W3,c3=sew(o);CV=C1(U3,T3,c3);V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:~((abs(v[:,0])>.092)&(v[:,1]>1.0)&(along(mir(v))<1.4)),.0050,.020);cloth('jacket',V4,T4,N4,U4,W4,.088,fine=lambda V:crook(mir(V))>.45)
RB=RED*[.46,.44,.44]
for n_ in('front','back','sleeveL','sleeveR'):                                                                # velvet: no weave, the pile lies this way and that, bright where it turns away
    dyed(n_,RED*[.80,.86,.86],.70,CV*1.35,.0,.10);x_,y_,w_,h_=at.F[n_];nap=noise(rng,h_,w_,46,120)+.7*noise(rng,h_,w_,18,40)+.35*noise(rng,h_,w_,5,5);A[y_:y_+h_,x_:x_+w_]*=(1+.20*nap)[...,None];at.relief(at.F[n_],nap*.9,.35)
z0=Cling(V0,V0,Nj,(V0[:,2]>0)&(a0<.5));zb_=Cling(V0,V0,Nj,(V0[:,2]<0)&(a0<.5))
def place(pts,back=False,n=24):
    """a line drawn on her in x,y -> places in the picture field"""
    q=np.array(pts,float);t=np.linspace(0,1,len(q));xy=np.stack(curve(np.c_[t,q],np.linspace(0,1,n)),1);V=(zb_ if back else z0).at(xy)[0];h=TH(V);h=np.where(back&(h<0),h+2*np.pi,h);u=(h-np.pi)/np.pi+.5 if back else h/np.pi+.5;return np.stack([u,vv_(V)],1)
sewn('front',[place([[s*.150,1.165],[s*.146,1.09],[s*.138,.99],[s*.146,.88],[s*.156,HEM+.004]]) for s in(1,-1)],stitch=0,dark=.22,w=1.3);sewn('front',[place([[.004,YB-.03],[.012,.88],[.026,.78],[.050,HEM+.004]])],stitch=0,dark=.62,w=2.6)
sewn('back',[place([[s*.110,1.170],[s*.094,1.10],[s*.082,1.01],[s*.092,.90],[s*.110,HEM+.004]],True) for s in(1,-1)]+[place([[.001,1.27],[.001,1.1],[.001,.95],[.001,HEM+.004]],True)],stitch=0,dark=.22,w=1.3)
sewn('front',[np.array([[.02,1],[.98,1]])-[0,.022]],dark=.0,relief=.0,stitch=-.8);sewn('back',[np.array([[.02,1],[.98,1]])-[0,.022]],dark=0.,relief=0.,stitch=-.8)
for n_ in('sleeveL','sleeveR'):sewn(n_,[[[.965,.10],[.965,.98]]],stitch=0,dark=.25)
# ---------- quilted satin: the shawl collar in one piece from the knot round the neck, turned cuffs, the edges of the pockets
for n_ in('lapel','cuff'):
    x_,y_,w_,h_=at.F[n_];dyed(n_,RB,.40,CV*0,.02);wr_=noise(rng,h_,w_,150,9);A[y_:y_+h_,x_:x_+w_]*=(1+.05*wr_)[...,None];p_=42./w_;n=int(.70/p_) if n_=='lapel' else int(1/p_);sewn(n_,[[[k*p_,.06],[k*p_+q*.88*h_/w_,.94]] for q in(1,-1) for k in range(1,n)],w=1.3,stitch=0,dark=.34,relief=2.2)
on=Lying(V1,Nj);tr_=a0<.5;onT=Lying(V1,Nj,tr_);fr=Cling(V0,V1,Nj,(V0[:,2]>.0)&tr_);wearT=lambda V:near(V,V1[tr_],Wj[tr_],6);f3=lambda x,y:fr.at([[x,y]],0)[0][0];yv=np.array([.958,.985,1.02,1.06,1.10,1.14,1.18,1.22,1.262]);SH=[[.0,-.006],[-.030,.001],[-.010,.0070],[.10,.0105],[.32,.0100],[.68,.0074],[.95,.0056],[1.0,.0044],[1.003,.0000]]
left=[f3(max(vw(v),.002),v) for v in yv];right=[f3(-max(vw(v),.002),v) for v in yv];g_,Lp=loop(V1,T0,lambda v:(v[:,1]>1.24)&(np.hypot(v[:,0],v[:,2]-.004)<.125),np.array([0,1.28,.004]),90,3);k=(Lp[:,2]<.018)&(Lp[:,1]>1.262);bk=Lp[k];qa=np.arctan2(bk[:,0],bk[:,2]);bk=bk[np.argsort(np.where(qa>0,qa,qa+2*np.pi))]
PC=smooth([f3(.0015,.946)]+left+list(bk[2:-2:5])+right[::-1]+[f3(-.0015,.946)],96);PC=nd.gaussian_filter1d(PC,1.2,axis=0,mode='nearest');L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(PC,axis=0),axis=1))];L/=L[-1];hf_=np.minimum(L,1-L)*2;wc=nd.gaussian_filter1d(ip(hf_,[0,.06,.18,.34,.50,.62,.75,1.],[.006,.022,.046,.066,.072,.064,.052,.048]),1.6,mode='nearest')
q,n=on.at(PC,.002);d=np.gradient(q,axis=0);sd=1 if (np.cross(d,n)[14]*[1,0,0]).sum()>0 else -1;edge('lapel',on,lambda V:flat_(near(V,V1,Wj,8)),PC,wc,SH,'lapel',.01,.70,sd,.70,16)
for s in(1,-1):
    t=np.linspace(0,1,12);P_,_=fr.at(np.c_[s*(.098+.066*t),.815+.012*t],.001);sd=1 if (np.cross(np.gradient(P_,axis=0)[5],fr.at([[s*.13,.815]])[1][0])[1])<0 else -1;p=edge('lapel',onT,wearT,P_,ip(t,[0,.05,.95,1],[.018,.021,.021,.018]),[[-.06,-.002],[-.05,.0035],[.04,.0050],[.5,.0055],[.94,.0052],[1.,.0042],[1.004,-.001]],'lapel',.74 if s>0 else .87,.86 if s>0 else .99,sd,1.,24)
    m_=mir(V1[(a0>.5)&(V1[:,0]*s>0)&(t0>1.60)])-Ej;h=m_@b.v;q=m_-h[:,None]*b.v;end=np.percentile(h,99.5);lo_=h>end-.072;q,h=q[lo_],h[lo_];c_=.5*(np.percentile(q,3,0)+np.percentile(q,97,0));q=q-c_;e1=np.cross(b.v,[0,0,1.]);e1/=np.linalg.norm(e1);e2=np.cross(b.v,e1);an_=np.linspace(0,2*np.pi,27);aq=np.arctan2(q@e2,q@e1);rq=np.linalg.norm(q,axis=1);SC=np.array([[.02,-.010],[-.05,-.002],[-.06,.0040],[.02,.0070],[.5,.0082],[.95,.0072],[1.,.0056],[1.004,.0002]]);RG_=[]   # the cuff: a ring of satin round the end of the sleeve
    for a_,h_ in SC:z_=end+.007-.056*a_;f_=np.exp(-(np.angle(np.exp(1j*(an_[:,None]-aq[None])))/.17)**2-((h-min(z_,end-.004))/.008)**2)+1e-12;r_=(f_*rq).sum(1)/f_.sum(1);r_=nd.gaussian_filter1d(r_[:-1],1.,mode='wrap');r_=np.r_[r_,r_[0]]+.0012+h_;RG_.append((Ej+c_+b.v*z_+(np.cos(an_)*r_)[:,None]*e1+(np.sin(an_)*r_)[:,None]*e2)*[s,1,1])
    V,T_=grid(np.stack(RG_,1));mid=(Ej+c_+b.v*(end-.028))*[s,1,1];ax_=b.v*[s,1,1];rd=V-mid;rd=rd-(rd@ax_)[:,None]*ax_;T_=T_ if (normals(V,T_)*rd).sum()>0 else T_[:,::-1];U=np.stack([np.repeat((.01 if s>0 else .51)+.48*an_/(2*np.pi),len(SC)),np.tile(np.linspace(0,1,len(SC)),len(an_))],1);b.parts.append(simplify(Part('cuff',V,T_,at.uv('cuff',U),W=weights(len(V),**{'twist'+('L' if s>0 else 'R'):1.})),.62))
def cord(P,r=.0042,n=46):
    P_=smooth(P,n)
    for _ in range(2):P_,_n=onT.at(P_,.0046,10);P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
    V,T_=tube(P_,np.full(n,r),6);u_=np.repeat(np.linspace(0,1,n),6);b.add('frog',(V,T_),at.uv('lapel',np.stack([.72+0*u_,.3+.4*((u_*22)%1)],1)),flat_(wearT(V)) if len(V) else None)
for yk in(YB,YB-.085):                                                                                      # frogs: a cord laid in three loops on each side, a knot in the middle
    for s in(1,-1):cord([f3(s*x_,yk+y_) for x_,y_ in((.006,.002),(.030,.004),(.056,.018),(.070,.010),(.060,-.002),(.034,.001),(.058,-.006),(.070,-.018),(.054,-.021),(.028,-.004),(.006,-.002))])
    c_=f3(0,yk);q,n=onT.at(c_[None],.010);V,T_=ball(q[0],[.0105,.0088,.0088],10);b.add('button',(V,T_),cc('gold'),wearT(c_[None]).repeat(len(V),0))
# ---------- the dress shirt in the opening, its collar open and turned down
Dt=nd.gaussian_filter(D0,1.2);tv,tq=nets(g,Dt,.0040);tt_=tri(tq);tv=relax(tv,tt_,5,F=(g,Dt,.0040));tv,tt_,_=clip(tv,tt_,np.maximum.reduce([abs(tv[:,0])-np.maximum(vw(tv[:,1]),0)-.046,.925-tv[:,1],-.02-tv[:,2],tv[:,1]-(1.306-.30*np.clip(tv[:,2],0,.07))]));n=normals(tv,tt_);U=at.uv('teef',np.stack([tv[:,0]/.23+.5,(1.32-tv[:,1])/.40],1));Wt_=worn(tv,tt_,np.zeros(len(tv)));b.parts.append(simplify(Part('tee',tv,tt_,U,W=Wt_,N=n),.12));IV=(.93,.90,.83);dyed('teef',IV,.70,CV*0,.0)
sewn('teef',[[[.5+s*x_,.0],[.5+s*x_,1]] for s in(1,-1) for x_ in(.045,.115,.165,.215,.265,.315,.365)],stitch=0,dark=.22,relief=3.0,w=1.6)
for yk in(1.045,1.100):q=tv[np.argsort((tv[:,0])**2+(tv[:,1]-yk)**2+(tv[:,2]<0))[:4]].mean(0);V,T_=ball(q+[0,0,.0015],[.0056,.0056,.0030],8);b.add('button',(V,T_),cc('gold'),near(q[None],tv,Wt_,6).repeat(len(V),0))
hv=np.concatenate([HX[(~tm)&(HX[:,1]>1.285)&(HX[:,1]<1.325)],UV_[(UV_[:,1]>1.288)&(UV_[:,1]<1.300)&(np.hypot(UV_[:,0],UV_[:,2])<.10)]]);an=np.linspace(-np.pi,np.pi,73);ha=np.arctan2(hv[:,0],hv[:,2]);hr=np.hypot(hv[:,0],hv[:,2]);rk=np.array([np.percentile(hr[abs(np.angle(np.exp(1j*(ha-a))))<.16],85) if (abs(np.angle(np.exp(1j*(ha-a))))<.16).any() else np.nan for a in an[:-1]]);k=np.isnan(rk);rk[k]=np.interp(an[:-1][k],an[:-1][~k],rk[~k]);rk=nd.gaussian_filter1d(rk,2.5,mode='wrap');rk=np.r_[rk,rk[0]];rad=lambda a:np.interp((a+np.pi)%(2*np.pi)-np.pi,an,rk);print('neck',np.round(rk[::9],3))
wN=lambda V:(lambda k:weights(len(V),neck=.60*k,chest=1-.60*k))(sm(1.27,1.31,V[:,1]));dr_=lambda a,r,y_:np.stack([np.sin(a)*r,y_,np.cos(a)*r],1)
a=np.linspace(.50,2*np.pi-.50,64);fk=np.minimum(a,2*np.pi-a);RN_=rad(a);pt=np.exp(-((fk-.56)/.22)**2);top=1.326-.016*sm(1.3,.5,fk);o=[dr_(a,RN_+r0+r1*pt,top+y0+y1*pt) for r0,r1,y0,y1 in((.0075,0,-.050,0),(.0080,0,-.020,0),(.0085,0,-.003,0),(.0110,.000,.0005,0),(.0140,.002,-.0035,0),(.0190,.008,-.020,-.010),(.0225,.017,-.036,-.030),(.0215,.0165,-.0375,-.031),(.0170,.010,-.024,-.018))]
V,T=grid(np.stack(o,1));ce=np.repeat(np.stack(o,1).mean(1),9,0);T=T if ((V-ce)*normals(V,T)).sum()>0 else T[:,::-1];U=np.stack([np.repeat(np.linspace(0,1,64),9),np.tile(np.linspace(0,1,9),64)],1);b.parts.append(simplify(Part('shirtcollar',V,T,at.uv('shirtcollar',U),W=wN(V)),.62));dyed('shirtcollar',IV,.68,CV*0,.0);sewn('shirtcollar',[[[0,.70],[1,.70]]],dark=0.,relief=0.,stitch=-.5,step=6)
# ---------- the silk scarf: once round the neck inside the collar, then full and loose into the shirt
a=np.linspace(0,2*np.pi,73);rp=lambda a,q:.0011*np.sin(a*5+q)+.0009*np.sin(a*11+2*q);RN_=rad(a);lo_=.010*sm(1.0,.2,np.minimum(a,2*np.pi-a));o=[dr_(a,RN_+r0+rp(a,k),1.312+y0-lo_) for k,(r0,y0) in enumerate(((.0010,-.030),(.0045,-.022),(.0068,-.012),(.0060,-.004),(.0074,.004),(.0062,.012),(.0030,.0165),(-.0015,.0150)))];V,T=grid(np.stack(o,1));ce=np.repeat(np.stack(o,1).mean(1),8,0);T=T if ((V-ce)*normals(V,T)).sum()>0 else T[:,::-1];U=np.stack([np.repeat(np.linspace(0,1,73),8),np.tile(np.linspace(0,1,8),73)],1);b.parts.append(simplify(Part('scarf',V,T,at.uv('scarf',U),W=wN(V)),.55))
zt=cKDTree(tv[tv[:,2]>0][:,:2]);tz=lambda P:tv[tv[:,2]>0][zt.query(P,4)[1]][:,:,2].mean(1);R0=float(rad(np.array([0.]))[0]);nu,nv=29,22;uu_,vv2=np.meshgrid(np.linspace(-1,1,nu),np.linspace(0,1,nv));wv=.0165+(ip(1.303-.215*vv2,[1.04,1.11,1.18,1.25],[.050,.068,.076,.074])-.0165)*sm(.0,.42,vv2);xq=uu_*wv;yq=1.303-(.215-.060*uu_**2)*vv2-.004*abs(uu_)*sm(.0,.3,vv2);zb=np.maximum(tz(np.stack([xq.ravel(),np.clip(yq,.94,1.285).ravel()],1)).reshape(xq.shape),0);zb=nd.gaussian_filter(zb,1.5,mode='nearest');zt_=R0+.0085;zb=zb*sm(.0,.32,vv2)+np.maximum(zt_-.010*uu_**2,zb)*(1-sm(.0,.32,vv2))
fd=np.cos(uu_*8.5+.7*np.sin(vv2*3))*(.0034*(1-vv2)**.6+.0012)+.0016*np.sin(uu_*17+vv2*5)*(1-vv2);zq=zb+(1-abs(uu_)**2.6)*(.0035+.0190*np.sin(np.pi*np.clip(vv2*.90+.10,0,1))**.8)+fd*(1-uu_**4)-.0045*(abs(uu_)>.985);P3=np.stack([xq,yq,zq],-1);V,T=grid(P3);T=T if normals(V,T)[:,2].sum()>0 else T[:,::-1];U=np.stack([(uu_.ravel()+1)/2,vv2.ravel()],1);b.parts.append(simplify(Part('scarf',V,T,at.uv('puff',U),W=near(np.c_[V[:,:2],tz(V[:,:2])],tv,Wt_,8)*(1-.45*sm(1.27,1.305,V[:,1]))[:,None]+wN(V)*(.45*sm(1.27,1.305,V[:,1]))[:,None]),.70))
SC_=(.070,.066,.084)
for n_,sx_ in(('scarf',26),('puff',30)):                                                                     # dark silk with a small ivory figure
    x_,y_,w_,h_=at.F[n_];dyed(n_,SC_,.36,CV*0,.03);v,u=np.mgrid[0:h_,0:w_].astype(float);r=np.floor(v/sx_);uu2=(u+(r%2)*sx_*.5)%sx_-sx_*.5;vv3=v%sx_-sx_*.5;d=np.hypot(uu2,vv3);an2=np.arctan2(vv3,uu2);k=np.clip(sx_*(.20+.07*np.cos(4*an2))-d+.5,0,1)*(1-np.clip(sx_*.075-d+.5,0,1));A[y_:y_+h_,x_:x_+w_]=A[y_:y_+h_,x_:x_+w_]*(1-k[...,None])+np.array([.80,.72,.55])*k[...,None]
# ---------- evening trousers and slippers
LX=lambda y:ip(y,[.0,.3,.6,.75],[.078,.080,.082,.084]);LZ=lambda y:ip(y,[.0,b.P['footL'][1],b.P['shinL'][1],b.P['legL'][1]],[-.022,-.026,.008,.012]);SZ[:]=[1.14,1,1.08]
g=Field([-.22,.015,-.16],[.22,.88,.23],.0072);D0=g.of(UV_,UT,1);X=g.pts();m=mir(X);y=X[...,1];cy=np.hypot(m[...,0]-LX(y),(m[...,2]-LZ(y))*.96)-ip(y,[0,.06,.25,.45,.62,.70],[.064,.064,.069,.076,.082,.082]);cy=np.where(y<.83,cy+.5*np.clip(y-.70,0,1),.2);DU=trunk_(y,X)-.003+1.6*np.clip(.735-y,0,1);S=smin(DU+.004*(y>.62),cy,.036);S=np.maximum(S,np.where(y<.655,.006-m[...,0],-1));S=nd.gaussian_filter(S,.8);V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));V0,T0,_=clip(V0,T0,np.maximum(V0[:,1]-.835,.036+.30*np.clip(V0[:,2]+.030,0,.08)-V0[:,1]));V0,T0=whole(V0,T0);pin=np.maximum(sm(.770,.790,V0[:,1]),0);print('trousers',len(V0),len(T0));LV=fg.warp(B0,arm,leg)*[1.10,1,1];lk_=(leg>.5)&(B0[:,1]<.66);qT=BT[lk_[BT].all(1)&(bm!=6)&(bm!=7)];V1=hung('trousers',V0,T0,(np.concatenate([UV_,LV]),np.concatenate([UT[UV_[UT][...,1].mean(1)>.745],qT+len(UV_)])),pin,36,ip(V0[:,1],[.10,.22,.60,.72],[.006,.034,.040,.045])*(1-pin),stiff=12,bend=3,quality=5);k=.85*sm(.135,.055,V0[:,1])[:,None];V1=V1*(1-k)+V0*k;V1=relax(V1,T0,2,.4);Nt=normals(V1,T0);V1=V1-Nt*(.0065*sm(HEM-.02,HEM+.03,V1[:,1]))[:,None];cav=cavity(V1,T0);Wt=worn(V1,T0,np.zeros(len(V1)));o=[];ps=np.stack([V0[:,2]-LZ(V0[:,1]),abs(V0[:,0])-LX(V0[:,1])],1)
for s1,v,t,(n,w,c_,p_,r0) in pieces(V1,T0,[V0[:,0]],(Nt,Wt,cav,ps,V0)):
    for s2,v2,t2_,(n,w2,c2_,p2_,r2) in pieces(v,t,[p_[:,0]],(n,w,c_,p_,r0)):pp=abs(np.arctan2(p2_[:,0],p2_[:,1]))*(-1 if s2[0]<0 else 1);o.append((v2,t2_,n,at.uv('legR' if s1[0]<0 else 'legL',np.stack([pp/(2*np.pi)+.5,(.840-r2[:,1])/(.840-.034)],1)),w2,c2_))
V3,T3,U3,N3,W3,c3=sew(o);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0];V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:v[:,1]<.2,.004,.014);cloth('trousers',V4,T4,N4,U4,W4,.105)
for n_ in('legL','legR'):tw=dyed(n_,(.085,.078,.092),.78,CV,.05);at.relief(at.F[n_],tw*.4,.25);sewn(n_,[[[.75,.12],[.75,.98]]],stitch=0,dark=.10,relief=-1.6,w=2.5);x_,y_,w_,h_=at.F[n_];c_=int(w_*.985);A[y_:y_+h_,x_+c_-7:x_+c_]=(.030,.028,.034);R[y_:y_+h_,x_+c_-7:x_+c_,1]=.35
film('shoes',[6],'shoe',wfoot,.55);film('shoes',[7],'sole',wfoot,.45);film('socks',[5],'sock',wfoot,.6)
# ---------- shorter: his legs, a little of the neck
HDN=('head','eyeL','eyeR','lash','brow','tash');NK,LG=.050,.84;SHF=.80*(1-LG)
for q in b.parts:
    if q.name in HDN:q.V=q.V-np.outer(NK*sm(1.29,1.37,q.V[:,1]),[0,1,0])
for k in('head','eyeL','eyeR'):b.P[k]=b.P[k]-[0,NK,0]
b.P['neck']=b.P['neck']-[0,.006,0];sq=lambda y:np.where(y<.80,y*LG,y-SHF)
for q in b.parts:q.V=np.c_[q.V[:,0],sq(q.V[:,1]) if q.name in('trousers','shoes','socks') else q.V[:,1]-SHF,q.V[:,2]]
for k in b.P:b.P[k]=np.array([b.P[k][0],sq(b.P[k][1]) if k[:-1] in('leg','shin','foot') else b.P[k][1]-SHF,b.P[k][2]])
if base_fit.pit is not None:base_fit.pit=base_fit.pit-[0,SHF,0]
finish(S_,1.03)
