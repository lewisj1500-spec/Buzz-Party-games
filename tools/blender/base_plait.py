# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_plait.py pydir rain.npz plait out.glb : contestant 7, a woman in her thirties: sharp fringe, long dark plait over one shoulder, blouson jacket, slim trousers
from base_women import *
PN=['plait','plait2','plait3','plait4']                                    # four joints more than the others: the plait hangs and swings by itself (src/scene/cast/plait-front.js)
for i,n in enumerate(PN):NAMES.append(n);PAR[n]=PN[i-1] if i else 'chest';IX[n]=len(NAMES)-1
common(1040,956,dict(rib=((.55,.55,.55),.8,0),tee=((.93,.91,.87),.75,0),gold=((.95,.68,.24),.26,.85),shoe=((.10,.09,.10),.45,0),sole=((.90,.88,.83),.7,0),brow=((.045,.028,.024),.8,0),lash=((.02,.015,.02),.5,0),teeth=((.96,.94,.90),.2,0),gum=((.36,.11,.11),.9,.4),tongue=((.40,.085,.085),.85,.5),deep=((.10,.015,.018),1,1),scalp=((.10,.06,.05),.9,0),skin=(C['skin'],.55,0),tongueS=((.80,.77,.71),.7,0),belt=((.09,.06,.05),.4,0)),1130,1110+22)
for n_,r_ in dict(front=(1244,4,800,434),back=(1244,442,800,434),rib=(4,884,2040,64),hair=(4,956,620,620),jeans=(1290,956,470,600),shoes=(1766,956,278,278),sleeveL=(4,1584,560,460),sleeveR=(568,1584,560,460)).items():at.field(n_,*r_)
hands(630,956,404)
def brow(V):q=V.copy();m,ax=browline(V);q[:,1]=m+(V[:,1]-m)*(.56-.20*sm(.06,.095,ax))*(.35+.65*sm(.016,.034,ax))-.0020+.0035*np.exp(-((ax-.066)/.018)**2)-.0030*sm(.075,.10,ax)+.0046*sm(.052,.020,ax);return q
headparts(brow,lambda V:V+np.where(V[:,1:2]>1.478,1,0)*np.stack([np.sign(V[:,0])*.0030*sm(.05,.09,abs(V[:,0])),.0042*sm(.03,.08,abs(V[:,0])),0*V[:,0]],1))
# ---------- the blouson: one skin from collar to cuff, blousing over ribbed bands
RED=np.array([.74,.030,.035]);RB=np.array([.50,.018,.024]);hV=seam(warp(X0['head']+HD['head']['base']));AV=np.concatenate([BV,hV]);AT=np.concatenate([BT,ht+len(BV)])
g=Field([-.35,.865,-.19],[.35,1.36,.20],.0065);D0=g.of(AV,AT);X=g.pts();m=mir(X);tt=along(m);y=X[...,1];oa,gp=apart(X,y);D1=nd.gaussian_filter(D0,1.5)
et=ip(y,[.88,.93,.95,.99,1.05,1.14,1.22,1.28,1.31],[.011,.012,.026,.040,.034,.020,.013,.010,.007]);ea=ip(tt,[0,.3,.8,1.2,1.6,1.80,1.84,1.95],[.014,.019,.022,.024,.030,.026,.010,.009]);S=smax(nd.gaussian_filter(D1-(et*(1-oa)+ea*oa),1.),gp,.004)
V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));m=mir(V0);t0,a0=along(m),g.at(oa,V0);nr=V0[:,1]-(1.299-.66*np.clip(V0[:,2]-.004,0,.07));nk=np.minimum(nr,.080-np.hypot(V0[:,0],V0[:,2]-.008));V0,T0,(t0,a0,nr0)=clip(V0,T0,np.maximum(np.maximum(nk,np.where(a0>.5,-1,.898-V0[:,1])),np.where(a0>.5,t0-1.935,-1)),(t0,a0,nr))
if WHO:                                                                                       # only what hangs together with the trunk
    from scipy.sparse.csgraph import connected_components as cc_;lb=cc_(links(len(V0),T0),False)[1];k=lb==np.bincount(lb).argmax();T0=T0[k[T0[:,0]]];u,i=np.unique(T0,return_inverse=True);V0,T0,t0,a0,nr0=V0[u],i.reshape(-1,3),t0[u],a0[u],nr0[u]
pin=np.clip(np.maximum.reduce([sm(1.250,1.275,V0[:,1]),sm(-.022,-.004,nr0)*sm(.115,.095,np.hypot(V0[:,0],V0[:,2]-.008)),(1-sm(.944,.956,V0[:,1]))*(a0<.5),sm(1.815,1.835,t0)*(a0>.5),.35*np.exp(-(V0[:,0]/.018)**2)*(V0[:,2]>0)]),0,1);print('jacket',len(V0),len(T0))
V1=hung('jacket',V0,T0,(AV,AT),pin,34,.12*(1-pin),stiff=14,bend=2.2,quality=5);V1=relax(V1,T0,2,.4)
crook=lambda m:sm(.34,.12,abs(along(m)-1))*sm(-.15,.45,np.sin(around(m)[0]))*onarm(m);k=crook(mir(V0))[:,None];V1=V1*(1-.7*k)+relax(V0,T0,10,.5)*.7*k;V1=V1-normals(V1,T0)*.007*k                      # the inside of the elbow is flat and close: there two layers meet when she bends the arm
q=(abs(a0-.5)<.4)&(V0[:,1]<Aj[1]-.035)&(V0[:,0]>0)&(V0[:,1]>1.02);base_fit.pit=V0[q].mean(0);print('armpit',base_fit.pit)
Nj=normals(V1,T0);cav=cavity(V1,T0);Wj=worn(V1,T0,a0);m0=mir(V0);ph,_=around(m0);sp_,cp_=np.sin(ph),np.cos(ph);w_=1.32;th=np.arctan2(V0[:,0]/w_,V0[:,2]-.005)
vee=abs(V0[:,0])-.052*np.clip((V0[:,1]-1.135)/.13,0,1.2)**.8;vee=np.where((V0[:,2]>0)&(V0[:,1]>1.13),-vee,-1.);vee=np.minimum(vee,(V0[:,1]-1.135))   # the open V above the zip
V2,T2,(N2,W2,c2,t2,a2,th2,ph2,R2)=clip(V1,T0,vee,(Nj,Wj,cav,t0,a0,th,np.stack([sp_,cp_],1),V0))
o=[]
for sg,v,t,(n,w,c,tc,ac,h,p_,r0) in pieces(V2,T2,[a2-.5],(N2,W2,c2,t2,a2,th2,ph2,R2)):
    if sg[0]<0:
        for s2,v,t,(n,w,c,tc,h,r0) in pieces(v,t,[.945-r0[:,1],r0[:,2]-.005],(n,w,c,tc,h,r0)):
            h=np.where((s2[1]<0)&(h<0),h+2*np.pi,h);u=(h/np.pi+.5) if s2[1]>0 else (h-np.pi)/np.pi+.5
            if s2[0]<0:U=at.uv('front' if s2[1]>0 else 'back',np.stack([u,(1.31-r0[:,1]+.75*sm(1.16,1.27,r0[:,1])*np.maximum(abs(r0[:,0])-.05,0))/(1.31-.94)],1))
            else:h=np.where(h<-np.pi/2,h+2*np.pi,h);U=at.uv('rib',np.stack([.42+.56*(h/(2*np.pi)+.25),(.947-r0[:,1])/.049],1))
            o.append((v,t,n,U,w,c))
    else:
        for s2,v,t,(n,w,c,tc,p_) in pieces(v,t,[tc-1.832,p_[:,0]*.05],(n,w,c,tc,p_)):
            sd='L' if v[:,0].mean()>0 else 'R'
            for q,sd in((v[t[:,0],0]>0,'L'),(v[t[:,0],0]<=0,'R')):
                if not q.any():continue
                a,i=np.unique(t[q],return_inverse=True);pp=abs(np.arctan2(p_[a][:,0],p_[a][:,1]))*(-1 if s2[1]<0 else 1);u=pp/(2*np.pi)+.5
                U=at.uv('sleeve'+sd,np.stack([u,(tc[a]+.10)/1.94],1)) if s2[0]<0 else at.uv('rib',np.stack([(.02 if sd=='L' else .22)+.17*u,(tc[a]-1.83)/.107],1));o.append((v[a],i.reshape(-1,3),n[a],U,w[a],c[a]))
V3=np.concatenate([q[0] for q in o]);ofs=np.cumsum([0]+[len(q[0]) for q in o]);T3=np.concatenate([q[1]+k for q,k in zip(o,ofs)]);N3,U3,W3,c3=[np.concatenate([q[i] for q in o]) for i in(2,3,4,5)];V3,T3,U3,N3,W3,c3=weld(V3,T3,U3,N3,W3,c3)
CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0]
V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:~((abs(v[:,0])>.088)&(v[:,1]>1.0)&(along(mir(v))<1.4)),.005,.016)          # not along the armhole: it is no edge
cloth('jacket',V4,T4,N4,U4,W4,.10,fine=lambda V:crook(mir(V))>.45)
for n_ in('front','back','sleeveL','sleeveR'):x_,y_,w_,h_=at.F[n_];tw=dyed(n_,RED,.76,CV);at.relief(at.F[n_],tw*.5,.30)
x_,y_,w_,h_=at.F['rib'];dyed('rib',RB,.85,CV,0);rb=np.sin(np.arange(w_)*2*np.pi/12)[None].repeat(h_,0);A[y_:y_+h_,x_:x_+w_]*=(.90+.22*rb)[...,None];at.relief(at.F['rib'],rb*2.2,1.)
if not QUICK or 1:
    # ---------- slim trousers: the film figure's own, worn in the new build
    jv=G(D['jeans_v']);jt=D['jeans_tri'];jv=fg.warp(jv,np.zeros(len(jv)),near(jv,bodyV,leg,8));up=sm(.86,.93,jv[:,1]);u=D['jeans_uv0'][D['jeans_loop']];v_,t_,uu=cut(jt,np.arange(len(jt)*3).reshape(-1,3),u.reshape(-1,2),np.ones(len(jt),bool));n=normals(jv,jt);W=worn(jv,jt,np.zeros(len(jv)));cj=cavity(jv,jt);x_,y_,w_,h_=at.F['jeans'];uu=np.stack([(x_+4+uu[:,0]*(w_-8))/N,(y_+4+(1-uu[:,1])*(h_-8))/N],1);CV=raster(uu[t_]*N,cj[v_][t_][...,None],N,fill=0.)[...,0];cloth('trousers',jv[v_],t_,n[v_],uu,W[v_],.20);dyed('jeans',(.105,.105,.13),.78,CV,.04)
    sv=G(D['shoes_v']);st=D['shoes_tri'];k=near(sv,bodyV,leg,4);sv=fg.warp(sv,np.zeros(len(sv)),np.ones(len(sv)));u=D['shoes_uv0'][D['shoes_loop']];v_,t_,uu=cut(st,np.arange(len(st)*3).reshape(-1,3),u.reshape(-1,2),np.ones(len(st),bool));n=normals(sv,st);x_,y_,w_,h_=at.F['shoes'];uu=np.stack([(x_+4+(uu[:,0]%1.0001)*(w_-8))/N,(y_+4+(1-uu[:,1]%1.0001)*(h_-8))/N],1);W=weights(len(sv));L=sv[:,0]>0;W[:,IX['footL']]=L;W[:,IX['footR']]=~L;sh_=sm(.10,.16,sv[:,1])*.7
    for S_,q in(('L',L),('R',~L)):W[:,IX['foot'+S_]]-=sh_*q;W[:,IX['shin'+S_]]+=sh_*q
    mt=D['shoes_mat'];pl=raster(uu[t_][mt==0]*N,sv[v_][t_][mt==0],N,fill=0.)[y_:y_+h_,x_:x_+w_];Y,Z=pl[...,1],pl[...,2];c_=np.empty((h_,w_,3),np.float32);c_[:]=(.87,.85,.80);c_[(Z>.128+.10*(Y-.03))]=(.92,.90,.86);c_[(Z<-.008-.25*(Y-.07))&(Y>.034)]=(.70,.46,.22);c_[(Y<.030)]=(.93,.91,.87);c_[(Y>.0235)&(Y<.0275)]=(.70,.46,.22);c_*=(1+.05*noise(rng,h_,w_,40,40)+.02*(rng.random((h_,w_))-.5))[...,None];A[y_:y_+h_,x_:x_+w_]=c_;R[y_:y_+h_,x_:x_+w_]=[1,.50,0]
    uu=np.where((np.isin(np.arange(len(v_)),t_[mt==2]))[:,None],[cc('tongueS')],np.where(np.isin(np.arange(len(v_)),t_[(mt==1)|(mt==3)])[:,None],[cc('sole')],uu));b.parts.append(simplify(Part('shoes',sv[v_],t_,uu,W=W[v_],N=n[v_]),.12))
# collar, zip, pockets
nc=np.array([0,1.28,.008]);g_,Lp=loop(V1,T0,lambda v:(v[:,1]>1.2)&(np.hypot(v[:,0],v[:,2]-.008)<.105),nc,72,8);k=(Lp[:,2]<0)|(abs(Lp[:,0])>.052*np.clip((Lp[:,1]-1.135)/.13,0,1.2)**.8+.001);order=np.argsort(np.where(g_>0,g_,g_+2*np.pi));order=order[k[order]];Pc=Lp[order];a_=g_[order];Oc=np.stack([np.sin(a_),0*a_,np.cos(a_)],1);Uc=np.array([0,1.,0])-Oc*(.34*abs(np.sin(a_))+.10*np.clip(-np.cos(a_),0,1)-.10*np.clip(np.cos(a_),0,1))[:,None];Uc/=np.linalg.norm(Uc,axis=1,keepdims=True)
cv,ct,cu=band(Pc,Oc,Uc,[[-.002,-.012],[.005,-.007],[.0078,.004],[.0082,.018],[.0070,.030],[.003,.0355],[-.002,.0335],[-.004,.018],[-.004,-.010]],taper=5);b.parts.append(simplify(Part('collar',cv,ct,at.uv('rib',np.stack([.02+.40*cu[:,0],cu[:,1]],1)),W=b.wtorso(cv)),.8))
zx,zy,zw,zh=at.field('zip',1768,1240,32,312);v=np.arange(zh)[:,None];u=np.arange(zw)[None];tooth=(np.sin(v*2*np.pi/8+np.where(u<zw/2,0,np.pi))>-.1)*(abs(u-zw/2)<zw*.36);A[zy:zy+zh,zx:zx+zw]=np.where(tooth[...,None],[.93,.70,.32],[.10,.08,.07]);R[zy:zy+zh,zx:zx+zw]=np.where(tooth[...,None],[1,.30,.85],[1,.8,0]);at.relief(at.F['zip'],tooth*2.,1.)
fr=Cling(V0,V1,Nj,(V0[:,2]>.0)&(a0<.5));ys=np.linspace(1.137,.901,22);zp,zn=fr.at(np.c_[0*ys,ys],.0012);zp[:,0]*=.3
for _ in range(3):zp[1:-1]=.5*zp[1:-1]+.25*(zp[:-2]+zp[2:])
def tape(P,n,w,name='zip',L=.256):V,T,U=strip(P,n,w,.0022);b.add('zip',(V,T),at.uv(name,np.c_[U[:,0],U[:,1]*np.linalg.norm(np.diff(P,axis=0),axis=1).sum()/L],0),b.wtorso)
tape(zp,zn,.0105)
for s in(1,-1):
    y_=np.linspace(1.140,1.246,12);x_=.052*np.clip((y_-1.135)/.13,0,1.2)**.8;P_,n=fr.at(np.c_[s*(x_+.0035),y_],.0014);tape(P_,n,.0075)
    q=np.linspace(0,1,9);P_,n=fr.at(np.c_[s*(.088-.026*q),1.050-.080*q],.0016);V,T,U=strip(P_,n,.015,.0040);b.add('welt',(V,T),at.uv('rib',np.stack([.1+.06*U[:,1],.2+.6*U[:,0]],1)),b.wtorso);tape(P_[1:-1]+n[1:-1]*.0032,n[1:-1],.0052)
P_,n=fr.at([[0,1.132]],.004);V,T=ball(P_[0]+[0,-.012,.001],[.0035,.013,.0022],8);b.add('pull',(V,T),cc('gold'),b.wtorso);V,T=ball(P_[0],[.0055,.006,.004],8);b.add('pull',(V,T),cc('gold'),b.wtorso)
# the shirt inside the V
D2=nd.gaussian_filter(D0,1.2);tv,tq=nets(g,D2,.0055);tt_=tri(tq);tv=relax(tv,tt_,5,F=(g,D2,.0055));tv,tt_,_=clip(tv,tt_,np.maximum.reduce([abs(tv[:,0])-.016-.052*np.clip((tv[:,1]-1.135)/.13,0,1.2)**.8,1.115-tv[:,1],-tv[:,2]+.0,tv[:,1]-(1.262-.030*np.exp(-(tv[:,0]/.05)**2))]));n=normals(tv,tt_);tv=tv-n*(.0046*sm(-.002,.008,abs(tv[:,0])-.052*np.clip((tv[:,1]-1.135)/.13,0,1.2)**.8))[:,None];n=normals(tv,tt_);U=np.repeat([cc('tee')],len(tv),0);W=worn(tv,tt_,np.zeros(len(tv)));q=hem(tv,tt_,n,U,W,lambda v:v[:,1]>1.20,.003,.008);b.parts.append(simplify(Part('tee',q[0],q[1],q[3],W=q[4],N=q[2]),.06))
T_=BT;c=bodyV[T_].mean(1);k=(c[:,1]>1.17)&(abs(c[:,0])<.10-.045*sm(1.250,1.225,c[:,1]))&((c[:,2]>.035)|((np.hypot(c[:,0],c[:,2]-.008)<.080)&(c[:,1]>1.272)));q_,i=np.unique(T_[k],return_inverse=True);nb=rimmed(BV,normals(BV,BT));b.parts.append(simplify(Part('chest',BV[q_]-nb[q_]*(.014*sm(.045,.066,abs(BV[q_][:,0]))*sm(1.282,1.255,BV[q_][:,1]))[:,None],i.reshape(-1,3),np.repeat([cc('skin')],len(q_),0),W=whead(BV[q_])*sm(1.24,1.28,BV[q_][:,1:2])+b.wtorso(BV[q_])*(1-sm(1.24,1.28,BV[q_][:,1:2])),N=nb[q_]),.45,onrim(BV[q_])))
k=(c[:,1]>.05)&(c[:,1]<.17);q_,i=np.unique(T_[k],return_inverse=True);W=weights(len(q_));L=BV[q_][:,0]>0;W[:,IX['shinL']]=L;W[:,IX['shinR']]=~L;b.parts.append(simplify(Part('ankle',BV[q_],i.reshape(-1,3),np.repeat([cc('skin')],len(q_),0),W=W,N=nb[q_]),.4))
# ---------- hair: combed back over the ears into one plait low on the left, a fringe cut straight across
strand_field(at,'hair',((.042,.025,.020),(.090,.054,.040),(.22,.135,.095)),rng,.47,.6,.7,.55);hf=Field([-.17,1.27,-.19],[.17,1.74,.24],.0065);HF=hf.of(hV,ht,1);hn=0
def hair(U,k,wide=.16):x=(k*.381966)%1*(1-wide);return at.uv('hair',np.stack([x+wide*U[:,0],.015+.97*U[:,1]],1),2)
def lay(P_,w,th,rows=16,n=8,k=.42,wide=.16,W=hw,name='lock',**a):
    global hn;V,T,U=tress(P_,w,th,rows,n,seed=hn,out=(0,1.50,0),**a);b.parts.append(simplify(Part(name,V,T,hair(U,hn,wide),W=W(V)),k));hn+=1
root=np.array([.052,1.372,-.052]);nape=np.array([-.020,1.392,-.075]);lob=X0['head'];ys_=lob[:,1];zs_=lob[:,2];xs_=abs(lob[:,0]);line=1.578-.030*sm(.055,.095,xs_)*1-.055*sm(.085,.055,zs_)*sm(.07,.09,xs_)-.075*sm(.03,-.02,zs_)-.055*sm(-.02,-.06,zs_)
k=sm(-.004,.006,ys_-line)*(1-sm(.104,.112,xs_)*sm(1.53,1.50,ys_));kk=(k[ht]>.02).any(1);q_,i=np.unique(ht[kk],return_inverse=True);n1=welded(hV,ht);b.parts.append(simplify(Part('cap',hV[q_]+n1[q_]*(.0075*k[q_]-.0010)[:,None],i.reshape(-1,3),at.uv('hair',np.c_[np.clip(lob[q_,0]*4+.5,0,1),np.clip(.62-lob[q_,2]*2.5,0,1)]),W=hw(q_)),.2))
def path(a,*via,lift=(.006,.013,.011)):
    P_=[];p=np.array(a,float)
    for q in via:
        r=comb(hf,HF,p,q,lift,step=.02);r=r if r is not None else np.array([p,q]);P_.append(r if not P_ else r[1:]);p=r[-1] if q is via[-1] else onto(hf,HF,[r[-1]],lift[1])[0]
    P_=np.concatenate(P_)
    for _ in range(3):P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
    return P_
wr=np.random.default_rng(3);CW=(.0145,.0150,.0150,.0140,.0120,.0095,.0070);CH=(.0060,.0085,.0090,.0085,.0075,.0065,.0060)
for s,pts in((-1,((-.090,1.468,-.030),(-.084,1.446,-.042),(-.072,1.424,-.056),(-.052,1.408,-.070))),(1,((.092,1.470,-.030),(.088,1.446,-.038),(.076,1.420,-.050)))):      # the low hair behind the ears
    for i,p in enumerate(pts):lay(path(p,*([[-.030,1.420-.008*i,-.088]] if s<0 and i<3 else []),root,lift=(.003,.007,.009)),CW,CH,14,k=.33)
for s,n_ in((-1,13),(1,10)):                                                                              # from the hairline behind the fringe back over the head
    for i in range(n_):
        r=i/(n_-1)*(1 if s<0 else .90);th=np.radians(98-98*r);e=.0016*(i%2)+.004*r;P_=path([s*.098*np.sin(th),1.532+.108*np.cos(th),.018+.052*np.sin(th)**2],[s*.108*np.cos(r*1.45),1.512+.118*np.sin(r*1.45),-.030],[s*(.050-.062*r) if s<0 else .088-.075*r,(1.418 if s<0 else 1.440)+.10*r,-.10 if s<0 else -.065-.035*r],root,lift=(.005+e,.010+e,.010+e*.6));lay(P_,CW,CH,20,k=.29)
# the fringe: thick, cut above the brows, fallen into four uneven clumps; two long ends in front of the ears
CL=[(-.082,-.050,.0020,-.0035),(-.050,-.006,-.0030,.0030),(-.006,.034,.0025,-.0028),(.034,.058,-.0045,.0022),(.058,.083,.0010,.0035)]   # from, to, how much longer, where its ends lean
for c0,c1,dl,ln in CL:
    n_=max(3,int(round((c1-c0)/.0105)));mid=(c0+c1)/2
    for i in range(n_):
        f_=(i+.5)/n_;e_=2*f_-1;x_=c0+(c1-c0)*f_;u=x_/.080;pull=1-.17*(1-abs(e_)**3)*0;tx=mid+(x_-mid)*.80+ln;cut_=1.5165+.0045*u*u-dl+.0032*abs(e_)**1.5+.0012*wr.normal();wv=(1.10-.22*abs(e_))*(1+.10*wr.normal())
        P_=np.array([[x_*.46,1.634-.006*u*u,.004+.012*u*u],[x_*.64,1.630-.008*u*u,.062-.012*u*u],[x_*.88,1.604-.010*u*u,.112-.020*u*u],[x_*.99,1.570,.136-.030*u*u],[(x_*.55+tx*.45)*1.02,1.540,.146-.036*u*u],[tx*1.03,cut_,.149-.040*u*u]],float);l_=np.array([.007,.013,.015,.0145,.0130,.0118])+.0026*(1-e_*e_)*np.array([.2,.6,1,1,.9,.6])+.0010*(i%2);P_=onto(hf,HF,P_,.0)+hf.grad(HF,onto(hf,HF,P_,.004))*l_[:,None];P_[-1,1]=cut_
        lay(P_,np.array((.0088,.0100,.0102,.0098,.0090,.0072))*np.clip(wv,.8,1.25),(.006,.0085,.0090,.0080,.0065,.0036),16,8,.5,.14,taper=(.6,.75),ridges=2,groove=.08)
for s in(1,-1):
    for i,(dz,l_) in enumerate(((0,1.392),(-.016,1.410))):lay([[s*.070,1.602,.074+dz],[s*.093,1.560,.082+dz],[s*.1035,1.510,.077+dz],[s*.1045,1.460,.074+dz],[s*(.100-.004*i),1.425,.076+dz],[s*(.092-.004*i),l_,.082+dz]],(.0105,.0125,.0120,.0105,.0085,.005),(.006,.007,.007,.0065,.005,.003),16,8,.45,.12,taper=(.5,.25))
# the plait: over the shoulder and down the front
fz=lambda x,y:fr.at([[x,y]],0)[0][0][2];PL=np.array([root+[-.004,.006,.002],[.078,1.352,-.050],[.103,1.338,-.024],[.116,1.327,.014],[.114,1.310,.050],[.104,1.268,fz(.104,1.262)+.022],[.094,1.215,fz(.094,1.215)+.021],[.087,1.150,fz(.087,1.150)+.020],[.084,1.085,fz(.084,1.085)+.019],[.083,1.028,fz(.083,1.028)+.018],[.083,.985,fz(.083,.985)+.018]])
PQ=smooth(PL[4:],33);PP=PQ[::8]                                           # from the front of the shoulder to its end, in four pieces
for i,n in enumerate(PN):b.P[n]=PP[i].copy();b.F[n]=rotTo(PP[i+1]-PP[i])
b.extra['plait']=[[round(float(x),4) for x in (p-b.P['chest'])*C['S']] for p in PP]
def hangs(V,W):
    """hand the weight of what lies in front over to the four joints, each going over softly into the next"""
    _,i=cKDTree(PQ).query(V);s_=i/8.+np.where(i==0,((V-PQ[0])@(PQ[1]-PQ[0]))/np.linalg.norm(PQ[1]-PQ[0])/.080,0);k=sm(-.30,.22,s_)*(V[:,2]>.02);W=W*(1-k)[:,None];q=np.clip(s_,0,3.99);a=np.floor(q).astype(int);u=q-a;up=.5*sm(.62,1.,u)*(a<3);dn=.5*sm(.38,0.,u)*(a>0);R_=np.arange(len(V))
    for w_,to in((1-up-dn,a),(up,np.minimum(a+1,3)),(dn,np.maximum(a-1,0))):W[R_,np.array([IX[n] for n in PN])[to]]+=k*w_
    return W
def wplait(V,t):k=1-sm(.03,.20,t);n=sm(.0,.10,t)*(1-sm(.12,.32,t));c=np.clip(1-k-n,0,1);W=b.wtorso(V)*c[:,None];W[:,IX['head']]+=k*(1-.0*n);W[:,IX['neck']]+=n*(1-0*k);return hangs(V,W/W.sum(1,keepdims=True))
wend=lambda V:hangs(V,b.wtorso(V))
sd=np.array([.35,0,1.])
for i,(V,T,U) in enumerate(braid(PL,.0170,.0115,(.0140,.0112),2.75,46,9,(1,.1,.35))):t=np.repeat(np.linspace(0,1,46),9);b.parts.append(simplify(Part('plait',V,T,hair(np.c_[U[:,0],(U[:,1]*1.0)],i*2+1,.15),W=wplait(V,t)),.72))
e_=PL[-1];V,T=tube([e_+[0,.010,0],e_+[0,.007,.001],e_+[0,-.006,.001],e_+[0,-.009,0]],[(.0125,.0115),(.0150,.0135),(.0150,.0135),(.0125,.0115)],14);b.add('tie',(V,T),cc('gold'),wend)
for i in range(6):
    a=i/6*2*np.pi;o_=np.array([np.cos(a)*.0065,0,np.sin(a)*.0055]);V,T,U=tress([e_+o_*.8,e_+o_*1.25+[0,-.020,0],e_+o_*1.1+[0,-.044,.001],e_+o_*.35+[.001,-.066,.002]],(.0055,.0078,.0066,.0028),(.0045,.006,.005,.0024),10,7,out=tuple(e_));b.parts.append(simplify(Part('lock',V,T,hair(U,i+3,.12),W=wend(V)),.6))
for s in(1,-1):
    th_=np.linspace(0,2*np.pi,15);c_=np.array([s*.1165,1.402,.026]);b.add('hoop',tube(np.stack([np.full(15,c_[0])+s*.002,c_[1]+.0125*np.cos(th_),c_[2]+.0115*np.sin(th_)],1),np.full(15,.0026),6,up=(1,0,0)),cc('gold'),hw)
finish(C['S'],C['hs'])
