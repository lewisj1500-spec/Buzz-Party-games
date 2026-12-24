# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_bob.py pydir rain.npz bob out.glb : contestant 9, a tall, slim woman in her forties: sharp dark bob with a fringe and one silver strand, long sleeveless coat over a thin roll-neck, narrow trousers, one large ear ring
from base_women import *
NAVY=(.088,.085,.110)
common(1040,956,dict(gold=((.95,.68,.26),.22,.88),enamel=((.93,.90,.83),.16,0),shoe=((.055,.050,.062),.20,0),sole=((.05,.035,.04),.6,0),brow=((.050,.034,.030),.8,0),lash=((.02,.015,.02),.5,0),teeth=((.96,.94,.90),.2,0),gum=((.42,.13,.13),.9,.4),tongue=((.45,.10,.10),.85,.5),deep=((.12,.02,.02),1,1),skin=(C['skin'],.55,0),lining=((.10,.095,.12),.42,0)),1130,1132)
for n_,r_ in dict(front=(1244,4,398,872),back=(1646,4,398,872),trim=(4,884,2040,64),hair=(4,956,620,620),jeans=(1290,956,754,620),sleeveL=(4,1584,560,460),sleeveR=(568,1584,560,460),knit=(1134,1584,470,456),neck=(1610,1584,430,110),silver=(1610,1700,200,344)).items():at.field(n_,*r_)
hands(630,956,404)
def brow(V):q=V.copy();m,ax=browline(V);q[:,1]=m+(V[:,1]-m)*(.50-.18*sm(.06,.095,ax))*(.40+.60*sm(.016,.034,ax))-.0030+.0022*np.exp(-((ax-.060)/.022)**2)-.0040*sm(.072,.10,ax)+.0056*sm(.052,.018,ax);return q
headparts(brow,lambda V:V+np.where(V[:,1:2]>1.478,1,0)*np.stack([np.sign(V[:,0])*.0030*sm(.05,.09,abs(V[:,0])),.0026*sm(.03,.08,abs(V[:,0])),0*V[:,0]],1))
for p in b.parts:                                                                                        # what of the neck is under the knitting stays out of its way
    if p.name=='head':q=p.V-[0,0,.008];k=sm(1.322,1.300,p.V[:,1])*(np.hypot(q[:,0],q[:,2])<.10);p.V=p.V-q*[1,0,1]*(.26*k)[:,None]
BV=heeled(BV);base_fit.BV=BV;hV=seam(warp(X0['head']+HD['head']['base']));nb=rimmed(BV,normals(BV,BT));tile=D['body_uv0'][D['body_loop']][:,:,0].min(1)>=1;cv_=BV[BT].mean(1);ar=arm[BT].mean(1);AV=np.concatenate([BV,hV]);AT=np.concatenate([BT,ht+len(BV)])
jv=G(D['jeans_v']);jt=D['jeans_tri'];jv=fg.warp(jv,np.zeros(len(jv)),near(jv,bodyV,leg,8))
# ---------- the roll-neck: fine knitting, one skin from neck to cuff; under the coat there is none
hole=lambda V:np.minimum(abs(V[...,0])-.096,.088*(1-((V[...,1]-1.202)/.092)**2-((V[...,2]+.004)/.070)**2))
vw=lambda y:ip(y,[.45,.60,.80,.95,1.05,1.15,1.22,1.28,1.32],[.060,.050,.041,.035,.035,.040,.045,.046,.044])                                    # half the open front of the coat
g=Field([-.41,.80,-.16],[.41,1.36,.20],.0062);D0=g.of(AV,AT);X=g.pts();m=mir(X);tt=along(m);y=X[...,1];oa,gp=apart(X,y,.066,.005);ea=ip(tt,[0,.3,.8,1.2,1.7,1.95],[.006,.007,.008,.010,.010,.007]);S=smax(nd.gaussian_filter(D0-(.0042*(1-oa)+ea*oa),1.),gp,.004);V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));m=mir(V0);t0,a0=along(m),g.at(oa,V0);nr=np.minimum(V0[:,1]-(1.306-.45*np.clip(V0[:,2]-.004,0,.07)),.084-np.hypot(V0[:,0],V0[:,2]-.008))
V0,T0,(t0,a0)=clip(V0,T0,np.maximum.reduce([np.where(a0>.5,-1,nr),np.where(a0>.5,t0-1.935,.905-V0[:,1])]),(t0,a0));V0,T0,t0,a0=whole(V0,T0,t0,a0);pin=np.clip(np.maximum.reduce([1.*(a0<=.5),(1-sm(.0,.14,t0))*(a0>.5),sm(1.80,1.86,t0)*(a0>.5)]),0,1);print('knit',len(V0),len(T0));V1=hung('knit',V0,T0,(AV,AT),pin,30,.085*(1-pin),stiff=9,bend=.9,quality=5);V1=relax(V1,T0,2,.4)
crook=lambda m:sm(.34,.12,abs(along(m)-1))*sm(-.15,.45,np.sin(around(m)[0]))*onarm(m);k=crook(mir(V0))[:,None];V1=V1*(1-.7*k)+relax(V0,T0,10,.5)*.7*k;V1=V1-normals(V1,T0)*.005*k;q=(abs(a0-.5)<.4)&(V0[:,1]<Aj[1]-.035)&(V0[:,0]>0)&(V0[:,1]>1.02);base_fit.pit=V0[q].mean(0) if q.any() else None;print('armpit',base_fit.pit)
Ns=normals(V1,T0);cav=cavity(V1,T0);Ws=worn(V1,T0,a0);KN=(V1,Ns,Ws);ph,_=around(mir(V0));sp_,cp_=np.sin(ph),np.cos(ph);vis=np.maximum.reduce([hole(V0)+.034,np.where(V0[:,2]>.0,vw(V0[:,1])+.034-abs(V0[:,0]),-1),np.where(V0[:,1]>1.262,.09-np.hypot(V0[:,0],V0[:,2]),-1)]);vis=np.where(a0>.5,np.maximum(vis,sm(.10,.20,t0)-.5),vis);V2,T2,(N2,W2,c2,t2,a2,p2,R2)=clip(V1,T0,-vis,(Ns,Ws,cav,t0,a0,np.stack([sp_,cp_],1),V0));o=[]
for sg,v,t,(n,w,c_,tc,ac,p_,r0) in pieces(V2,T2,[a2-.5],(N2,W2,c2,t2,a2,p2,R2)):
    if sg[0]<0:q=sm(.095,.070,abs(r0[:,0]))[:,None];o.append((v,t,n,at.uv('knit',np.stack([v[:,0]/.36+.5,(1.32-r0[:,1])/.42],1)),w*(1-q)+chestly(w)*q,c_));continue
    for s2,v,t,(n,w,c_,tc,p_) in pieces(v,t,[p_[:,0]*.05],(n,w,c_,tc,p_)):
        for q,sd in((v[t[:,0],0]>0,'L'),(v[t[:,0],0]<=0,'R')):
            if q.any():a,i=np.unique(t[q],return_inverse=True);pp=abs(np.arctan2(p_[a][:,0],p_[a][:,1]))*(-1 if s2[0]<0 else 1);o.append((v[a],i.reshape(-1,3),n[a],at.uv('sleeve'+sd,np.stack([pp/(2*np.pi)+.5,(tc[a]+.25)/2.20],1)),w[a],c_[a]))
V3,T3,U3,N3,W3,c3=sew(o);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0];V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:(along(mir(v))>1.85)&(abs(v[:,0])>.2)|(v[:,1]<.93)&(abs(v[:,0])<.1),.003,.014);cloth('pullover',V4,T4,N4,U4,W4,.115,fine=lambda V:crook(mir(V))>.45);CV=calm(V3,T3,U3,CV,Aj+[-.012,.0,0],.075,.110)
for n_ in('sleeveL','sleeveR','knit'):
    dyed(n_,NAVY,.84,CV,0,0);x_,y_,w_,h_=at.F[n_];rb=np.cos(np.arange(w_)*2*np.pi/6.)[None].repeat(h_,0);A[y_:y_+h_,x_:x_+w_]*=(1+.10*rb)[...,None];at.relief(at.F[n_],rb*.9,.8)
an=np.linspace(-np.pi,np.pi,48,endpoint=False);NC=np.array([0,1.30,.008])
def neckring(SK_,y):
    """how far the neck reaches from its middle, at the height y (lower in front)"""
    o=[]
    for a in an:
        d=np.array([np.sin(a),0,np.cos(a)]);q=SK_[abs(SK_[:,1]-(y-.014*np.cos(a)))<.010];r=(q-NC)@d;c_=np.hypot(q[:,0]-NC[0],q[:,2]-NC[2]);k=(r/np.maximum(c_,1e-6)>.96)&(c_<.080);o.append(r[k].max() if k.any() else np.nan)
    o=np.array(o);k=np.isnan(o);o[k]=np.interp(an[k],an[~k],o[~k]);return nd.gaussian_filter1d(o,2.5,mode='wrap')
r0,r1=neckring(np.concatenate([hV,BV]),1.292),neckring(hV,1.326);r1=np.minimum(r1,r0);print('neck',np.round(r0[::6],3),np.round(r1[::6],3));O_=np.stack([np.sin(an),0*an,np.cos(an)],1);R_=[]
for h,l in((-.024,.0022),(-.020,.0062),(-.008,.0082),(.010,.0080),(.026,.0072),(.0355,.0052),(.0370,.0022),(.034,-.0008),(.022,-.003)):R_.append(NC*[1,0,1]+O_*((r0+(r1-r0)*sm(-.022,.012,h))+l)[:,None]+np.stack([0*an,1.300+h-.014*np.cos(an)*(1+0*h),0*an],1))
kvb,kvt=grid(np.stack(R_),True);kvt=kvt if (normals(kvb,kvt)*(kvb-NC*[1,0,1])*[1,0,1])[48:96].sum()>0 else kvt[:,::-1];ku=np.stack([np.tile(np.linspace(0,1,48,endpoint=False),9),np.repeat(np.linspace(0,1,9),48)],1);ku[:,0]=np.where(ku[:,0]>.5,1-ku[:,0],ku[:,0])*2;wN=lambda V:(lambda k:weights(len(V),neck=.70*k,chest=1-.70*k))(sm(1.270,1.325,V[:,1]));b.parts.append(simplify(Part('neck',kvb,kvt,at.uv('neck',ku),W=wN(kvb)),.70))
x_,y_,w_,h_=at.F['neck'];rb=np.cos(np.arange(w_)*2*np.pi*46/(w_-12))[None].repeat(h_,0);A[y_:y_+h_,x_:x_+w_]=np.array(NAVY)*(1.02+.13*rb)[...,None];R[y_:y_+h_,x_:x_+w_]=[1,.62,0];at.relief(at.F['neck'],rb*1.2,.8)
# ---------- narrow trousers, ankles, pointed court shoes; what the coat covers is left out, so that it cannot come through
jn=normals(jv,jt);up=sm(.80,.90,jv[:,1]);jv=jv+jn*(.0016-.0036*up)[:,None];u=D['jeans_uv0'][D['jeans_loop']];v_,t_,uu=cut(jt,np.arange(len(jt)*3).reshape(-1,3),u.reshape(-1,2),np.ones(len(jt),bool));n=normals(jv,jt);W=worn(jv,jt,np.zeros(len(jv)));cj=cavity(jv,jt);q=jv[jt].mean(1);seen=(q[:,1]<.60)|((abs(q[:,0])<.105)&(q[:,2]>.0));q=.012*sm(.052,.085,abs(jv[:,0]))*sm(.50,.56,jv[:,1]);jw=jv-n*q[:,None];x_,y_,w_,h_=at.F['jeans'];uu=np.stack([(x_+4+uu[:,0]*(w_-8))/N,(y_+4+(1-uu[:,1])*(h_-8))/N],1);CV=raster(uu[t_]*N,cj[v_][t_][...,None],N,fill=0.)[...,0];t_=t_[seen];q,i=np.unique(t_,return_inverse=True);v_,uu,t_=v_[q],uu[q],i.reshape(-1,3);cloth('trousers',jw[v_],t_,n[v_],uu,W[v_],.17);dyed('jeans',NAVY,.72,CV,.04)
def skinpart(name,k,uv,W,ratio):q_,i=np.unique(BT[k],return_inverse=True);v=BV[q_];b.parts.append(simplify(Part(name,v,i.reshape(-1,3),np.repeat([uv],len(q_),0),W=W(v),N=nb[q_]),ratio))
skinpart('ankle',(cv_[:,1]<.20)&(cv_[:,1]>-.1)&(ar<.3)&((cv_[:,2]<.070)|(cv_[:,1]>.055)),cc('skin'),b.wleg,.30)
gf=Field([.00,-.045,-.095],[.20,.13,.23],.0042);k=(cv_[:,1]<.15)&(cv_[:,0]>0)&(ar<.3);q_,i=np.unique(BT[k],return_inverse=True);DF=nd.gaussian_filter(gf.of(BV[q_],i.reshape(-1,3),1,.05),1.4);sv,sq=nets(gf,DF,.0045);st=tri(sq);sv=relax(sv,st,6,F=(gf,DF,.0045));top=ip(sv[:,2],[-.06,-.03,.0,.040,.074,.086,.1],[.086,.074,.050,.032,.012,.030,.2]);sv,st,_=clip(sv,st,sv[:,1]-top);sv,st=whole(sv,st)
n=normals(sv,st);k=sm(.12,.180,sv[:,2]);xm=sv[sv[:,2]>.10][:,0].mean();sv=sv+np.stack([-(sv[:,0]-xm)*.42*k,0*k,.020*k],1);n=normals(sv,st);q=hem(sv,st,n,np.repeat([cc('shoe')],len(sv),0),weights(len(sv),footL=1.),lambda v:np.ones(len(v),bool),.003,.012);lo=sv[:,1].min();hc=np.array([sv[(sv[:,2]<-.01)&(sv[:,1]<.03)][:,0].mean(),0,-.028]);yt=np.array([.016,.006,-.010,lo+.001,lo+.0005]);hr=np.array([.0225,.0200,.0165,.0150,.001]);HV_,HT_=tube([[hc[0],a_,hc[2]+.002*i_] for i_,a_ in enumerate(yt)],np.stack([hr,hr*1.0],1),14,up=(0,0,1))
for s in(1,-1):
    S2='L' if s>0 else 'R';V,T=(q[0],q[1]) if s>0 else mirror(q[0],q[1]);b.parts.append(simplify(Part('shoes',V,T,q[3],W=weights(len(V),**{'foot'+S2:1.}),N=q[2]*[s,1,1]),.07));V,T=(HV_,HT_) if s>0 else mirror(HV_,HT_);b.parts.append(Part('shoes',V,T,np.repeat([cc('shoe')],len(V),0),W=weights(len(V),**{'foot'+S2:1.})))
# ---------- the coat: a long, straight waistcoat of heavy cloth, open in front, to the knee
RED=np.array([.74,.030,.035]);RB=np.array([.60,.022,.028]);HEM=.476;YT=1.318
puff=.0060*(1-arm)*sm(.72,.78,BV[:,1])*(1-sm(1.26,1.30,BV[:,1]));CB=BV+nb*puff[:,None];CVb=np.concatenate([CB,hV,jv]);CTb=np.concatenate([BT[ar<.55],ht+len(BV),jt+len(AV)]);g=Field([-.25,.45,-.22],[.25,1.36,.25],.0074);D0=g.of(CVb,CTb);X=g.pts();y=X[...,1];D1=nd.gaussian_filter(D0,1.4)                                  # (a trunk without arms)
trunk=np.concatenate([CB[(arm<.4)&(CB[:,1]>.45)],jv[jv[:,1]>.45]]);ys=np.linspace(.47,1.04,30);sec=np.array([[abs(q[:,0]).max(),q[:,2].max(),q[:,2].min()] for q in [trunk[abs(trunk[:,1]-v)<.018] for v in ys]])
for k_,f_ in((0,np.maximum),(1,np.maximum),(2,np.minimum)):sec[:,k_][ys<.90]=f_.accumulate(sec[:,k_][ys<.90][::-1])[::-1]
yk=np.clip(y,.47,1.04);wd,zf,zb=[ip(yk,ys,nd.gaussian_filter1d(sec[:,k],1.5)) for k in range(3)];fl=np.clip((.92-y)/.44,0,1.2);zc,hz=(zf+zb)/2,(zf-zb)/2;aa=wd+.016+.032*fl;bb_=hz+.015+.036*fl;th=np.arctan2(X[...,0]/aa,(X[...,2]-zc)/bb_);fold=.022*sm(.86,.50,y)*np.sin(7*th+.6)*sm(.5,1.2,abs(th));rr=(abs(X[...,0]/aa)**2.4+abs((X[...,2]-zc)/bb_)**2.4)**(1/2.4)/(1+fold);FS=(rr-1)*np.minimum(aa,bb_);FS=np.where(y>.98,.2,FS+.25*np.clip(y-.93,0,1))
et=ip(y,[.85,.95,1.02,1.08,1.15,1.22,1.28,1.33],[.016,.016,.015,.015,.016,.0145,.0125,.011]);S1=nd.gaussian_filter(D1-et,1.);S=np.where(y<.98,smin(S1,FS,.02),S1);S=nd.gaussian_filter(S,.8);V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,10,F=(g,S,0.))
nr=np.minimum(V0[:,1]-(1.298-.55*np.clip(V0[:,2]-.004,0,.07)),.078-np.hypot(V0[:,0],V0[:,2]-.008));op=np.where(V0[:,2]>.0,vw(V0[:,1])-abs(V0[:,0]),-1.);V0,T0,_=clip(V0,T0,np.maximum.reduce([hole(V0),nr,op,HEM-V0[:,1]]));V0,T0=whole(V0,T0);V0=evened(V0,T0,12);yv_=V0[:,1];bd=border(T0);nk=np.zeros(len(V0));nk[bd]=V0[bd][:,1]>HEM+.02;nk=np.clip(soften(V0,T0,nk,6)*3,0,1)
pin=np.clip(np.maximum(sm(1.215,1.265,yv_),nk*ip(yv_,[.50,.80,1.0,1.10,1.2],[.10,.25,.60,.85,1.])),0,1);pin=np.maximum(pin,.16*sm(1.04,.92,yv_)+.03);print('coat',len(V0),len(T0));V1=hung('coat',V0,T0,(np.concatenate([AV,jv]),np.concatenate([AT,jt+len(AV)])),pin,32,(1-pin)*ip(yv_,[.5,.9,1.05,1.2],[.006,.012,.034,.030]),stiff=18,bend=5,quality=5);k=.8*sm(HEM+.09,HEM+.01,yv_);V1[:,1]+=(V0[:,1]-V1[:,1])*k;V1=relax(evened(V1,T0,10),T0,3,.4);Nj=normals(V1,T0);cav=cavity(V1,T0);a0=np.zeros(len(V1));Wj=worn(V1,T0,a0,skirt=True)
k=.85*sm(1.215,1.150,V1[:,1])
for S2 in 'LR':
    for n_ in('arm','delt','clav'):q=Wj[:,IX[n_+S2]]*k;Wj[:,IX[n_+S2]]-=q;Wj[:,IX['chest']]+=q                                             # the cloth stays at the ribs when an arm goes up
k=sm(1.175,1.235,V1[:,1])[:,None];Wj=Wj*(1-k)+chestly(near(V1,KN[0],KN[2],8),.62)*k                                             # and on the shoulder it goes with the knitting under it
k=((V0[:,2]>.0)*sm(.105,.080,abs(V0[:,0])-vw(V0[:,1])+.045)*sm(.96,1.0,yv_))[:,None];Wj=Wj*(1-k)+chestly(Wj)*k
TH=lambda V:np.arctan2(V[:,0]/1.32,V[:,2]-.005);vv_=lambda V:(YT-V[:,1]+.75*sm(1.16,1.27,V[:,1])*np.maximum(abs(V[:,0])-.05,0))/(YT-HEM);o=[]
for s2,v,t,(n,w,c_,h,r0) in pieces(V1,T0,[V0[:,2]-.005],(Nj,Wj,cav,TH(V0),V0)):f_=s2[0]>0;h=np.where((not f_)&(h<0),h+2*np.pi,h);u=(h/np.pi+.5) if f_ else (h-np.pi)/np.pi+.5;o.append((v,t,n,at.uv('front' if f_ else 'back',np.stack([u,vv_(r0)],1)),w,c_))
V3,T3,U3,N3,W3,c3=sew(o);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0];V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:np.ones(len(v),bool),.0055,.022);cloth('blazer',V4,T4,N4,U4,W4,.085)
k=(V1[T0][...,1].max(1)<.93)&(V1[T0][...,2].max(1)<.035);u,i=np.unique(T0[k],return_inverse=True);b.parts.append(simplify(Part('lining',V1[u]-Nj[u]*.0062,i.reshape(-1,3)[:,::-1],np.repeat([cc('lining')],len(u),0),W=Wj[u]),.03))      # the inside of its back, seen between the legs
for n_ in('front','back'):tw=dyed(n_,RED,.74,CV,.05);at.relief(at.F[n_],tw*.4,.25)
z0=Cling(V0,V0,Nj,V0[:,2]>0);zb_=Cling(V0,V0,Nj,V0[:,2]<0)
def place(pts,back=False,n=24):
    """a line drawn on her in x,y -> places in the picture field"""
    q=np.array(pts,float);t=np.linspace(0,1,len(q));xy=np.stack(curve(np.c_[t,q],np.linspace(0,1,n)),1);V=(zb_ if back else z0).at(xy)[0];h=TH(V);h=np.where(back&(h<0),h+2*np.pi,h);u=(h-np.pi)/np.pi+.5 if back else h/np.pi+.5;return np.stack([u,vv_(V)],1)
sewn('front',[place([[s*.106,1.150],[s*.100,1.08],[s*.096,.98],[s*.106,.80],[s*.118,.62],[s*.124,HEM+.004]]) for s in(1,-1)],stitch=0,dark=.22,w=1.2);sewn('back',[place([[.001,1.27],[.001,1.1],[.001,.90],[.001,HEM+.004]],True)]+[place([[s*.092,1.150],[s*.080,1.02],[s*.092,.86],[s*.104,HEM+.004]],True) for s in(1,-1)],stitch=0,dark=.22,w=1.2)
for n_ in('front','back'):sewn(n_,[np.array([[.02,1],[.98,1]])-[0,.026]],dark=.0,relief=.0,stitch=-.8)
x_,y_,w_,h_=at.F['trim'];dyed('trim',RB,.60,CV*0,.05);at.relief(at.F['trim'],noise(rng,h_,w_,90,8)*2,.4)
# a long narrow collar, from the hem up round the neck and down again; slanting pockets
on=Lying(V1,Nj);fr=Cling(V0,V1,Nj,V0[:,2]>.0);wear=lambda V:near(V,V1,Wj,6);f3=lambda x,y:fr.at([[x,y]],0)[0][0];yv=np.r_[np.linspace(HEM+.002,1.0,13),1.045,1.09,1.13,1.17,1.205,1.235,1.258];SH=[[.0,-.006],[-.030,.001],[-.010,.0062],[.12,.0092],[.40,.0084],[.75,.0062],[.96,.0050],[1.0,.0038],[1.003,.0]]
left=[f3(vw(v),v) for v in yv];right=[f3(-vw(v),v) for v in yv];g_,Lp=loop(V1,T0,lambda v:(v[:,1]>1.24)&(np.hypot(v[:,0],v[:,2]-.008)<.12),np.array([0,1.28,.008]),90,3);k=(Lp[:,2]<.018)&(Lp[:,1]>1.255);bk=Lp[k];qa=np.arctan2(bk[:,0],bk[:,2]);bk=bk[np.argsort(np.where(qa>0,qa,qa+2*np.pi))]
PC=smooth(left+list(bk[2:-2:5])+right[::-1],150);PC=nd.gaussian_filter1d(PC,1.2,axis=0,mode='nearest');PC[[0,-1]]=left[0],right[0];wc=np.where(PC[:,2]<.012,.034,ip(PC[:,1],[HEM,.95,1.03,1.10,1.17,1.23,1.27],[.021,.022,.026,.043,.050,.042,.035]));wc=nd.gaussian_filter1d(wc,2.,mode='nearest')
q,n=on.at(PC,.002);d=np.gradient(q,axis=0);sd=1 if (np.cross(d,n)[20]*[1,0,0]).sum()>0 else -1;edge('lapel',on,lambda V:chestly(near(V,V1,Wj,8)),PC,wc,SH,'trim',.01,.80,sd,.50,16)
for s in(1,-1):
    t=np.linspace(0,1,10);P_,_=fr.at(np.c_[s*(.088+.034*t),.892-.088*t],.001);sd=1 if (np.cross(np.gradient(P_,axis=0)[5],fr.at([[s*.11,.85]])[1][0])*[s,0,0]).sum()<0 else -1;edge('welt',on,wear,P_,.017,[[-.06,-.003],[-.05,.0030],[.10,.0052],[.6,.0056],[.94,.0044],[1.,-.001]],'trim',.82 if s>0 else .90,.89 if s>0 else .97,sd,1.,12)
# ---------- hair: a sleek, heavy bob, every lock from the crown to one sharp line; tucked behind the left ear, where the ear ring hangs
strand_field(at,'hair',((.030,.022,.024),(.062,.045,.046),(.165,.128,.125)),rng,.40,.35,.7,.45);bx=at.F['hair'];R[bx[1]:bx[1]+bx[3],bx[0]:bx[0]+bx[2],2]=.020;strand_field(at,'silver',((.40,.39,.42),(.62,.61,.64),(.86,.85,.86)),rng,.38,.35,.6,.45);x_,y_,w_,h_=at.F['silver'];e_=np.clip(np.minimum(np.arange(w_),w_-1-np.arange(w_))/(w_*.17)+.5*noise(rng,h_,w_,7,160),0,1)[...,None];A[y_:y_+h_,x_:x_+w_]=A[y_:y_+h_,x_:x_+w_]*e_+np.array([.075,.056,.058])*(1-e_);hr_=np.random.default_rng(4);hn=0
nq=hV.copy();k=(hV[:,1]>1.40)&(hV[:,1]<1.56)&(hV[:,2]<.075);nq[k,0]=np.where(nq[k,0]>0,np.minimum(nq[k,0],.0965),nq[k,0]);hf=Field([-.19,1.27,-.19],[.19,1.78,.24],.0065);HF,HE=hf.of(nq,ht,1),hf.of(hV,ht,1)                # (without the left ear, with it)
def hair(U,k,wide=.16):x=(k*.381966)%1*(1-wide);return at.uv('hair',np.stack([x+wide*U[:,0],.015+.97*U[:,1]],1),2)
def lay(P_,w,th_,rows=16,n=8,k=.42,wide=.16,W=hw,name='lock',silver=False,**a):
    global hn;V,T,U=tress(P_,w,th_,rows,n,seed=hn,**{**dict(out=(0,1.52,.01)),**a});b.parts.append(simplify(Part(name,V,T,at.uv('silver',U,2) if silver else hair(U,hn,wide),W=W(V)),k));hn+=1
ray=np.linspace(.21,.0,140);HC=np.array([0,1.535,.020])
def reach(c,d,lift):
    """how far out the head and lift reach from c in the directions d"""
    P_=c[:,None]+d[:,None]*ray[None,:,None];F=hf.at(HE,P_.reshape(-1,3)).reshape(len(c),-1);F=np.where((abs(P_[...,0])>.18)|(P_[...,2]<-.18)|(P_[...,2]>.23),.09,F);h=F<np.asarray(lift).reshape(-1,1);return np.where(h.any(1),ray[h.argmax(1)],0.)
def fall(phi,cut_,lift=.017,start=80.,flare=.010,inn=.010,n=26):
    """a path from the crown down over the head in the direction phi, straight on where the head goes back in, turned in a little at the cut"""
    a=np.array([np.sin(phi),0,np.cos(phi)]);el=np.radians(np.linspace(start,2,12));d=np.cos(el)[:,None]*a+np.sin(el)[:,None]*[0,1.,0]+[0,0,-.06];d/=np.linalg.norm(d,axis=1,keepdims=True);r=reach(np.repeat(HC[None],12,0),d,np.linspace(lift*.75,lift,12));P1=HC+d*r[:,None];y=np.linspace(P1[-1,1]-.012,cut_,n-12);c=np.stack([0*y,y,0*y+HC[2]],1);r2=reach(c,np.repeat(a[None],len(y),0),np.full(len(y),lift));r2=np.maximum.accumulate(np.r_[np.linalg.norm((P1[-1]-HC)[[0,2]]),r2])[1:];u=(y[0]-y)/(y[0]-cut_);r2=r2+flare*u**1.3-inn*sm(.80,1.0,u)**1.5
    P_=np.concatenate([P1,c+a*r2[:,None]]);e=P_[-1].copy()
    for _ in range(4):P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
    P_[-1]=e;return P_
lob=X0['head'];xs_,ys_,zs_=abs(lob[:,0]),lob[:,1],lob[:,2];line=1.580-.030*sm(.055,.095,xs_)-.055*sm(.085,.055,zs_)*sm(.07,.09,xs_)-.075*sm(.03,-.02,zs_)-.055*sm(-.02,-.06,zs_);k=sm(-.002,.012,ys_-line)*(1-sm(.104,.112,xs_)*sm(1.53,1.50,ys_));kk=(k[ht]>.35).all(1);q_,i=np.unique(ht[kk],return_inverse=True);n1=welded(hV,ht);b.parts.append(simplify(Part('cap',hV[q_]+n1[q_]*(.0075*k[q_]-.0010)[:,None],i.reshape(-1,3),at.uv('hair',np.c_[np.clip(lob[q_,0]*4+.5,0,1),np.clip(.62-lob[q_,2]*2.5,0,1)]),W=hw(q_)),.2))
roots=lambda x,y,z:y-(1.580-.030*sm(.055,.095,x)-.055*sm(.085,.055,z)*sm(.07,.09,x)-.075*sm(.03,-.02,z)-.055*sm(-.02,-.06,z));kt_=sm(-.006,.012,roots(f.x,f.y,f.z)+.0020*np.sin(f.sx*900+f.y*300))*(f.y<3)*(~((f.x>.103)&(f.y<1.53)));A[:HH,:HW]=A[:HH,:HW]*(1-.88*kt_[...,None])+np.array([.050,.036,.036])*.88*kt_[...,None];R[:HH,:HW,1]=R[:HH,:HW,1]*(1-kt_)+.85*kt_
deg=np.radians;cutl=lambda p:ip(abs(np.degrees(p)),[50,90,140,180],[1.342,1.349,1.362,1.366])
for i,p in enumerate(np.linspace(-56,-180,17)):                                                         # her right side and the back, first the layer below, then the one that shows
    lay(fall(deg(p-3),cutl(deg(p))+.010,.010,62,.004,.012),(.0060,.0150,.0170,.0170,.0165),(.004,.007,.0075,.007,.005),18,7,.30,taper=(.5,.85),ridges=2,groove=.05)
for i,p in enumerate(np.linspace(-54,-176,19)):
    s_=i==0;lay(fall(deg(p),cutl(deg(p)),.0175+.0011*(i%2)+(.0016 if s_ else 0),(84,70,78,64)[i%4]),(.0050,.0120,.0150,.0155,.0150) if not s_ else (.0045,.0090,.0112,.0115,.0110),(.004,.0085,.0095,.0090,.0065),24,8,.31,taper=(.4,.90),ridges=2,groove=.05,silver=s_)
for i,p in enumerate(np.linspace(172,124,8)):
    lay(fall(deg(p-3),cutl(deg(p))+.010,.010,62,.004,.012),(.0060,.0150,.0170,.0170,.0165),(.004,.007,.0075,.007,.005),18,7,.30,taper=(.5,.85),ridges=2,groove=.05)
    lay(fall(deg(p),cutl(deg(p)),.0175+.0011*(i%2),(84,70,78,64)[i%4]),(.0050,.0120,.0150,.0155,.0150),(.004,.0085,.0095,.0090,.0065),24,8,.31,taper=(.4,.90),ridges=2,groove=.05)
for i,(p,el) in enumerate(((49,60),(57,48),(66,62),(76,50),(87,66),(96,54),(104,68))):                       # her left side: over the temple and back behind the ear, then straight down
    d=np.array([np.cos(deg(el))*np.sin(deg(p)),np.sin(deg(el)),np.cos(deg(el))*np.cos(deg(p))]);a=HC+d*reach(HC[None],d[None],[.012])[0];f_=i/6;t=np.linspace(0,1,12)[:,None];m1=np.array([.100,1.552+.012*f_,.046-.062*f_]);m2=np.array([.099,1.488+.006*f_,-.020-.030*f_]);P1=(1-t)**2*a+2*t*(1-t)*(2*m1-.5*(a+m2))+t*t*m2;P1=onto(hf,HF,P1,0.)+hf.grad(HF,onto(hf,HF,P1,.004))*(ip(t[:,0],[0,.3,.8,1],[.012,.0150,.0135,.0105])+.0012*(i%2))[:,None]
    y=np.linspace(P1[-1,1]-.014,1.349,9);u=(P1[-1,1]-y)/(P1[-1,1]-1.349);P_=np.concatenate([P1,np.stack([P1[-1,0]+(.006*np.sin(np.pi*u)-.006*u**2),y,P1[-1,2]-.010*u],1)])
    for _ in range(4):P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
    lay(P_,(.0060,.0125,.0145,.0140,.0130),(.0045,.0080,.0085,.0085,.0060),24,8,.38,taper=(.4,.88),ridges=2,groove=.05)
CL=[(-.086,-.040,.0004,-.0006),(-.040,.012,-.0008,.0008),(.012,.050,.0006,-.0006),(.050,.082,-.0004,.0010)]                    # the fringe: straight, thick, one line just above the brows; from, to, how much longer, where its ends lean
for c0,c1,dl,ln in CL:
    n_=max(3,int(round((c1-c0)/.0098)));mid_=(c0+c1)/2
    for i in range(n_):
        f_=(i+.5)/n_;e_=2*f_-1;x_=c0+(c1-c0)*f_;u=x_/.080;tx=mid_+(x_-mid_)*.95+ln;cut_=1.5205+.0010*u*u-dl+.0005*hr_.normal();s_=False
        P_=np.array([[x_*.30,1.650-.004*u*u,-.010],[x_*.60,1.640-.010*u*u,.055-.010*u*u],[x_*.86,1.607-.012*u*u,.110-.022*u*u],[x_*.98,1.572,.136-.032*u*u],[(x_*.55+tx*.45)*1.02,1.542,.146-.039*u*u],[tx*1.03,cut_,.149-.044*u*u]],float);l_=np.array([.013,.016,.017,.0165,.0150,.0135])+.0012*(1-e_*e_)+.0010*(i%2)+(.002 if s_ else 0);P_=onto(hf,HF,P_,.0)+hf.grad(HF,onto(hf,HF,P_,.004))*l_[:,None];P_[-1,1]=cut_
        lay(P_,np.array((.0070,.0095,.0102,.0100,.0096,.0090))*(1 if not s_ else .8),(.005,.0085,.0090,.0080,.0065,.0040),16,8,.5,.14,taper=(.6,.95),ridges=2,groove=.05,silver=s_)
# ---------- the ear ring: a half disc, a bar, a big open square on its corner
e_=np.array([.1168,1.404,.026]);b.add('ear',ball(e_,[.0062,.0085,.0085],8),cc('gold'),hw);V,T=tube([e_+[.001,-.004,0],e_+[.002,-.020,0]],[(.0022,.0022)]*2,6);b.add('ear',(V,T),cc('gold'),hw);c0=e_+[.004,-.047,0];q=np.array([[0,1,0],[0,0,1],[0,-1,0],[0,0,-1],[0,1,0]])*.0285;o=[]
for R_,x_ in((1.,-.0030),(1.,.0030),(.62,.0030),(.62,-.0030),(1.,-.0030)):o.append(c0+q*R_+[x_,0,0])
V,T=grid(np.stack(o,1));T=T if (normals(V,T)*(V-c0))[:,0].sum()>0 else T[:,::-1];V,T=V[T].reshape(-1,3),np.arange(len(T)*3).reshape(-1,3);b.add('earring',(V,T),cc('gold'),hw);b.add('ear',ball(c0,[.0040,.0095,.0095],10),cc('enamel'),hw)
finish(C['S'],C['hs'])
