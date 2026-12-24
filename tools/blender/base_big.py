# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_big.py pydir vincent.npz big out.glb : contestant 8, a big broad man of forty: ginger beard, his hair tied up in a knot, a work shirt with rolled sleeves, braces, sturdy trousers, boots
import sys;sys.path.insert(0,sys.argv[-4])
from base_men import *
# ---------- the body: a chest like a barrel, more shoulder than belly
JK=tab([[.60,.150,.100,-.095],[.70,.168,.126,-.108],[.77,.176,.148,-.114],[.84,.178,.164,-.112],[.91,.183,.172,-.110],[.98,.191,.174,-.112],[1.05,.201,.172,-.116],[1.12,.206,.162,-.120],[1.18,.200,.142,-.120],[1.225,.176,.116,-.112],[1.255,.142,.094,-.098],[1.282,.098,.074,-.082],[1.302,.080,.066,-.074]])
UV_,UT=bodily(JK,.024);trunk_=trunk(JK);HEM=.826;TE=.93;WB=.880                                                 # the shirt is tucked in, WB: the top of the trousers
nq=HX[(H0[:,1]>1.300)&(H0[:,1]<1.330)&(~tm)];rn=np.hypot(nq[:,0],nq[:,2]).max();print('neck',rn);NR=max(.088,rn+.010)
vw=lambda y:ip(y,[1.180,1.192,1.205,1.225,1.250,1.302],[-.006,.0,.010,.022,.032,.036])
g=Field([-.44,.79,-.19],[.44,1.38,.29],.0072);X=g.pts();m=mir(X);tt=along(m);y=X[...,1];D0=g.of(UV_,UT)
def sleeved(m,y):return sm(.0,.12,along(m))*sm(-.010,.018,m[...,0]-(.166+.60*np.clip(Aj[1]-.045-y,0,.5)))
oa=sleeved(m,y);d_ax=np.linalg.norm(m-(Aj+np.clip((m-Aj)@b.u,0,b.La*.95)[...,None]*b.u),axis=-1)
et=ip(y,[.80,.86,.95,1.10,1.20,1.27,1.32],[.006,.008,.013,.014,.012,.010,.008]);sl=np.maximum(d_ax-ip(tt,[0,.25,.5,.82,1],[.066,.0725,.0750,.0765,.0765]),-.2);S=nd.gaussian_filter(smin(np.minimum(trunk_(y,X),D0+.2*(tt>.12))-et,np.where(tt>-.30,sl,.2),.020),.9)
V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));m=mir(V0);t0,a0=along(m),g.at(oa,V0);nr=np.minimum(V0[:,1]-(1.302-.50*np.clip(V0[:,2],0,.07)),NR-np.hypot(V0[:,0],V0[:,2]));op=np.where((V0[:,2]>0)&(V0[:,1]>1.15),vw(V0[:,1])-abs(V0[:,0]),-1.);V0,T0,(t0,a0)=clip(V0,T0,np.maximum.reduce([np.where(a0>.5,-1,nr),np.where(a0>.5,-1,op),np.where(a0>.5,-1,HEM-V0[:,1]),np.where(a0>.5,t0-TE,-1)]),(t0,a0));V0,T0,t0,a0=whole(V0,T0,t0,a0)
e=border(T0);nk=np.zeros(len(V0));nk[e]=(a0[e]<.5)&(V0[e][:,1]>1.10);nk=np.clip(soften(V0,T0,nk,6)*3,0,1);yv=V0[:,1];bx_=.35*np.exp(-((abs(V0[:,0])-.100)/.020)**2)*(a0<.5)                 # held in under the braces
pin=np.clip(np.maximum.reduce([sm(1.262,1.285,yv)*(a0<.5),nk*.9,.45*np.exp(-(V0[:,0]/.014)**2)*(V0[:,2]>0)*(a0<.5),.35*sm(1.20,1.24,yv)*(a0<.5),sm(TE-.05,TE-.02,t0)*(a0>.5),sm(.905,.885,yv)*(a0<.5),bx_]),0,1);grow=(1-pin)*np.where(a0>.5,.10,ip(yv,[.86,.93,1.05,1.2],[.10,.085,.070,.070]));print('shirt',len(V0),len(T0));V1=hung('shirt',V0,T0,(UV_,UT),pin,30,grow,stiff=13,bend=1.8,quality=5);V1=relax(V1,T0,2,.4);Vs=V1
for _ in range(3):Vs=relax(Vs,T0,10,.5)+0;M_=links(len(Vs),T0);k=np.ones(len(Vs),bool);k[border(T0)]=False;Vs[k]=Vs[k]+.6*((M_@Vs)[k]-Vs[k]);Vs[k]=Vs[k]+.6*((M_@Vs)[k]-Vs[k])
V1=V1+(Vs-V1)*((a0<.5)*np.maximum(sm(1.215,1.240,V0[:,1]),(V0[:,2]>0)*sm(1.16,1.19,V0[:,1])*sm(.100,.075,abs(V0[:,0]))))[:,None]                      # calm under the collar
q=(abs(a0-.5)<.4)&(V0[:,1]<Aj[1]-.030)&(V0[:,0]>0)&(V0[:,1]>1.02);base_fit.pit=V0[q].mean(0) if q.any() else None;print('armpit',base_fit.pit)
Nj=normals(V1,T0);cav=cavity(V1,T0);Wj=worn(V1,T0,a0);ph,_=around(mir(V0));sp_,cp_=np.sin(ph),np.cos(ph);ZC=.045;TH=lambda V:np.arctan2(V[:,0]/1.0,V[:,2]-ZC);YT=1.312;vv_=lambda V:(YT-V[:,1]+.6*sm(1.17,1.27,V[:,1])*np.maximum(abs(V[:,0])-.05,0))/(YT-HEM);o=[]
for sg,v,t,(n,w,c_,tc,h,p_,r0) in pieces(V1,T0,[a0-.5],(Nj,Wj,cav,t0,TH(V0),np.stack([sp_,cp_],1),V0)):
    if sg[0]<0:
        for s2,v,t,(n,w,c_,h,r0) in pieces(v,t,[r0[:,2]-ZC],(n,w,c_,h,r0)):f_=s2[0]>0;h=np.where((not f_)&(h<0),h+2*np.pi,h);o.append((v,t,n,at.uv('front' if f_ else 'back',np.stack([(h/np.pi if f_ else (h-np.pi)/np.pi)+.5,vv_(r0)],1)),w,c_))
    else:
        for s2,v,t,(n,w,c_,tc,p_) in pieces(v,t,[p_[:,0]*.05],(n,w,c_,tc,p_)):
            for q,sd in((v[t[:,0],0]>0,'L'),(v[t[:,0],0]<=0,'R')):
                if q.any():a,i=np.unique(t[q],return_inverse=True);pp=abs(np.arctan2(p_[a][:,0],p_[a][:,1]))*(-1 if s2[0]<0 else 1);o.append((v[a],i.reshape(-1,3),n[a],at.uv('sleeve'+sd,np.stack([pp/(2*np.pi)+.5,(tc[a]+.35)/(TE+.35)],1)),w[a],c_[a]))
V3,T3,U3,N3,W3,c3=sew(o);CV=C1(U3,T3,c3);V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:((abs(v[:,0])<.10)&(v[:,1]>1.16))|(along(mir(v))>TE-.10)&(abs(v[:,0])>.17),.004,.018);cloth('bowling',V4,T4,N4,U4,W4,.105)
for n_ in('front','back','sleeveL','sleeveR'):tw=dyed(n_,RED,.76,CV,.07);at.relief(at.F[n_],tw*.7,.35)
for n_,k_ in(('collar',.86),('band',.80)):dyed(n_,RED*k_,.74,CV*0,.07);x_,y_,w_,h_=at.F[n_];wr_=noise(rng,h_,w_,110,12);A[y_:y_+h_,x_:x_+w_]*=(1+.07*wr_)[...,None];at.relief(at.F[n_],wr_*1.8,.5)
sewn('collar',[[[.0,.86],[1,.86]]],dark=0.,relief=0.,stitch=-.5,step=6);sewn('band',[[[0,.16],[1,.16]],[[0,.52],[1,.52]],[[0,.88],[1,.88]]],dark=.16,relief=1.4,stitch=-.5,step=6)
zf_=Cling(V0,V0,Nj,(V0[:,2]>ZC)&(a0<.5));zk_=Cling(V0,V0,Nj,(V0[:,2]<ZC)&(a0<.5))
def place(pts,back=False,n=24):
    """a line drawn on him in x,y -> places in the picture field"""
    q=np.array(pts,float);t=np.linspace(0,1,len(q));xy=np.stack(curve(np.c_[t,q],np.linspace(0,1,n)),1);V=(zk_ if back else zf_).at(xy)[0];h=TH(V);h=np.where(back&(h<0),h+2*np.pi,h);return np.stack([(h-np.pi)/np.pi+.5 if back else h/np.pi+.5,vv_(V)],1)
for s in(1,-1):sewn('front',[place([[s*.017,1.178],[s*.017,1.05],[s*.017,.95],[s*.017,HEM+.004]])],stitch=-3,w=1.6,dark=.36)                 # the placket, a pocket on each side with its flap, the yoke
sewn('front',[place([[s*a_[0],a_[1]] for a_ in((.046,1.128),(.046,1.040),(.0835,1.026),(.121,1.040),(.121,1.128))],n=40) for s in(1,-1)],stitch=-3,dark=.40,w=1.8);sewn('front',[place([[s*a_[0],a_[1]] for a_ in((.044,1.130),(.044,1.106),(.0835,1.090),(.123,1.106),(.123,1.130),(.044,1.130))],n=60) for s in(1,-1)],stitch=-3,dark=.46,w=2.2)
sewn('back',[place([[-.170,1.176],[-.06,1.182],[.06,1.182],[.170,1.176]],True)],stitch=-4);sewn('back',[place([[s*.030,1.178],[s*.034,1.06],[s*.040,.95]],True) for s in(1,-1)],stitch=0,dark=.22)
# ---------- collar, rolled sleeves, buttons
tr_=a0<.5;onT=Lying(V1,Nj,tr_);fr=Cling(V0,V1,Nj,(V0[:,2]>.0)&tr_);wearT=lambda V:near(V,V1[tr_],Wj[tr_],6);wearA=lambda V:near(V,V1[~tr_],Wj[~tr_],6);f3=lambda x,y:fr.at([[x,y]],0)[0][0];ye=np.array([1.200,1.214,1.230,1.246,1.262]);left=[f3(max(vw(v),.003),v) for v in ye];right=[f3(-max(vw(v),.003),v) for v in ye]
g_,Lp=loop(V1,T0,lambda v:(v[:,1]>1.235)&(np.hypot(v[:,0],v[:,2])<NR+.035),np.array([0,1.28,.0]),90,3);k=(Lp[:,2]<.020)&(Lp[:,1]>1.255);bk=Lp[k];qa=np.arctan2(bk[:,0],bk[:,2]);bk=bk[np.argsort(np.where(qa>0,qa,qa+2*np.pi))];PC=smooth([f3(.002,1.192)]+left+list(bk[2:-2:5])+right[::-1]+[f3(-.002,1.192)],96);PC=nd.gaussian_filter1d(PC,1.2,axis=0,mode='nearest');L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(PC,axis=0),axis=1))];L/=L[-1];hf_=np.minimum(L,1-L)*2;i_=np.argmin(abs(PC[:len(PC)//3,1]-1.246));hn_=hf_[i_];print('notch',hn_)
wc=ip(hf_/hn_,[0,.12,.45,.80,.94,.995,1.10,1.35,1.8,2.6,9.],[.010,.022,.040,.053,.060,.056,.050,.047,.046,.044,.044]);onN=Lying(V1,Nj);q,n=onN.at(PC,.002);d=np.gradient(q,axis=0);sd=1 if (np.cross(d,n)[16]*[1,0,0]).sum()>0 else -1
edge('collar',onN,lambda V:near(V,V1,Wj,8),PC,wc,[[-.10,-.010],[-.17,.001],[-.15,.0066],[-.02,.0100],[.22,.0106],[.55,.0084],[.90,.0060],[1.0,.0050],[1.004,.0004]],'collar',.01,.99,sd,.52,10)
for s in(1,-1):
    k=(a0>.5)&(V1[:,0]*s>0);cw=V1[k&(t0>TE-.06)].mean(0);g_,Lw=loop(V1,T0,lambda v:(v[:,0]*s>.17)&(along(mir(v))>TE-.10)&(v[:,1]>.95),cw,34,2);Lw=np.concatenate([Lw,Lw[:3]]);onA=Lying(V1[k],Nj[k]);d=np.gradient(Lw,axis=0)[4];sd=1 if (np.cross(d,onA.at(Lw[4:5])[1][0])@(-b.u*[s,1,1]))>0 else -1;edge('band',onA,wearA,Lw,.043,[[.02,-.012],[-.04,-.003],[-.05,.0040],[.03,.0082],[.30,.0098],[.52,.0092],[.55,.0062],[.80,.0066],[.96,.0056],[1.,.0040],[1.004,.0000]],'band',.01 if s>0 else .51,.48 if s>0 else .98,sd,.60)
for y_ in(.925,.985,1.045,1.105,1.165):c_=f3(.0,y_);V,T_=disc(onT,c_,.0078,.0040,8);b.add('button',(V,T_),cc('button'),wearT(c_[None]).repeat(len(V),0))
# ---------- braces: up the front, over the shoulders, together between the shoulder blades and down in one
bk_=Cling(V0,V1,Nj,(V0[:,2]<.0)&tr_);b3=lambda x,y:bk_.at([[x,y]],0)[0][0];LE=np.array([.215,.115,.060]);x_,y_,w_,h_=at.F['brace'];dyed('brace',LE,.52,CV*0,.0);wr_=noise(rng,h_,w_,60,20)+.6*noise(rng,h_,w_,9,9);A[y_:y_+h_,x_:x_+w_]*=(1+.16*wr_)[...,None];at.relief(at.F['brace'],wr_*1.4,.5);sewn('brace',[[[0,.10],[1,.10]],[[0,.90],[1,.90]]],dark=.18,relief=1.2,stitch=-.6,step=7)
for s in(1,-1):
    P_=smooth([f3(s*.090,.892),f3(s*.093,.96),f3(s*.099,1.05),f3(s*.106,1.14),f3(s*.110,1.215),[s*.110,1.292,.012],[s*.106,1.290,-.045],b3(s*.098,1.215),b3(s*.074,1.13),b3(s*.036,1.045),b3(s*.017,.995),b3(s*.016,.94),b3(s*.016,.890)],54)
    for _ in range(3):P_,n=onT.at(P_,.0045,14);P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
    P_,n=onT.at(P_,.0042,14);n=nd.gaussian_filter1d(n,2,axis=0,mode='nearest');V,T,U=strip(P_,n,.034,.0036);b.parts.append(simplify(Part('brace',V,T,at.uv('brace',np.stack([U[:,1]*.48+(.0 if s>0 else .5),U[:,0]],1)),W=wearT(V)),.85))
    for P2,w2,h2,c2 in((P_[1:5],.0385,.0066,'brass'),(P_[-4:-1],.0360,.0062,'brass')):V,T,U=strip(P2,n[1:5] if len(P2)==4 else n[-4:-1],w2,h2);b.parts.append(Part('brass',V,T,np.repeat([cc(c2)],len(V),0),W=wearT(V)))
q=b3(0,1.030);V,T_=disc(onT,q,.0300,.0092,18);b.add('brace',(V,T_),at.uv('brace',np.stack([.2+(V[:,0]-q[0])*3,.5+(V[:,1]-q[1])*9],1)),wearT(q[None]).repeat(len(V),0))
# ---------- the undershirt in the open collar
Dt=nd.gaussian_filter(D0,1.2);tv,tq=nets(g,Dt,.0040);tt_=tri(tq);tv=relax(tv,tt_,5,F=(g,Dt,.0040));tv,tt_,_=clip(tv,tt_,np.maximum.reduce([abs(tv[:,0])-np.maximum(vw(tv[:,1]),0)-.046,1.150-tv[:,1],-.02-tv[:,2],tv[:,1]-(1.316-.16*np.clip(tv[:,2],0,.07))]));n=normals(tv,tt_);tv=tv-n*(.0035*sm(.006,.018,abs(tv[:,0])-np.maximum(vw(tv[:,1]),0)))[:,None];n=normals(tv,tt_);U=at.uv('teef',np.stack([tv[:,0]/.18+.5,(1.32-tv[:,1])/.22],1));b.parts.append(simplify(Part('tee',tv,tt_,U,W=worn(tv,tt_,np.zeros(len(tv))),N=n),.16));x_,y_,w_,h_=at.F['teef'];dyed('teef',(.86,.82,.72),.74,CV*0,.0);rb=np.sin(np.arange(w_)*2*np.pi/5)[None];Y=np.linspace(1.32,1.10,h_)[:,None];nb_=sm(1.2695,1.270,Y);A[y_:y_+h_,x_:x_+w_]*=(1-.05*nb_*(rb>0))[...,None];at.relief(at.F['teef'],nb_*(1.5+rb),.8)
# ---------- trousers of brown canvas, high in the waist, turned up over the boots
LX=lambda y:ip(y,[.0,.3,.6,.75],[.090,.090,.090,.090]);LZ=lambda y:ip(y,[.0,b.P['footL'][1],b.P['shinL'][1],b.P['legL'][1]],[-.022,-.026,.008,.012]);SZ[:]=[1.24,1.06,1.16]
g=Field([-.24,.015,-.17],[.24,.92,.24],.0074);D0=g.of(UV_,UT,1);X=g.pts();m=mir(X);y=X[...,1];cy=np.hypot(m[...,0]-LX(y),(m[...,2]-LZ(y))*.96)-ip(y,[0,.06,.25,.45,.62,.70],[.074,.074,.079,.089,.099,.100]);cy=np.where(y<.83,cy+.5*np.clip(y-.70,0,1),.2);DU=trunk_(y,X)-ip(y,[.70,.80,.84,.90],[.004,.011,.0160,.0165])+.55*np.clip(.745-y,0,1);S=smin(DU,cy,.050);S=np.maximum(S,np.where(y<.655,.006-m[...,0],-1));S=nd.gaussian_filter(S,.8);V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));V0,T0,_=clip(V0,T0,np.maximum(V0[:,1]-WB,.050+.26*np.clip(V0[:,2]+.030,0,.08)-V0[:,1]));V0,T0=whole(V0,T0);pin=sm(.800,.835,V0[:,1]);print('trousers',len(V0),len(T0));LV=fg.warp(B0,arm,leg)*[1.10,1,1];lk_=(leg>.5)&(B0[:,1]<.66);qT=BT[lk_[BT].all(1)&(bm!=6)&(bm!=7)];V1=hung('trousers',V0,T0,(np.concatenate([UV_,LV]),np.concatenate([UT[UV_[UT][...,1].mean(1)>.745],qT+len(UV_)])),pin,34,ip(V0[:,1],[.10,.22,.60,.72],[.006,.034,.040,.045])*(1-pin),stiff=13,bend=4,quality=5);k=.85*sm(.135,.055,V0[:,1])[:,None];V1=V1*(1-k)+V0*k;V1=relax(V1,T0,2,.4);Nt=normals(V1,T0);cav=cavity(V1,T0);Wt=worn(V1,T0,np.zeros(len(V1)));o=[];ps=np.stack([V0[:,2]-LZ(V0[:,1]),abs(V0[:,0])-LX(V0[:,1])],1)
for s1,v,t,(n,w,c_,p_,r0) in pieces(V1,T0,[V0[:,0]],(Nt,Wt,cav,ps,V0)):
    for s2,v2,t2_,(n,w2,c2_,p2_,r2) in pieces(v,t,[p_[:,0]],(n,w,c_,p_,r0)):pp=abs(np.arctan2(p2_[:,0],p2_[:,1]))*(-1 if s2[0]<0 else 1);o.append((v2,t2_,n,at.uv('legR' if s1[0]<0 else 'legL',np.stack([pp/(2*np.pi)+.5,(.890-r2[:,1])/(.890-.034)],1)),w2,c2_))
V3,T3,U3,N3,W3,c3=sew(o);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0];V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:v[:,1]<.2,.004,.014);cloth('trousers',V4,T4,N4,U4,W4,.055)
TC=np.array([.250,.165,.100])
for n_ in('legL','legR'):tw=dyed(n_,TC,.84,CV,.09);at.relief(at.F[n_],tw*.8,.35);sewn(n_,[[[.985,.05],[.985,.99]]],stitch=-4,dark=.30);sewn(n_,[[[.50,.10],[.50,.99]]],stitch=4,dark=.26);sewn(n_,[[[.66,.075],[.60,.13],[.52,.185]]],stitch=-4,dark=.42,w=2.)      # double seams, slanted pockets
for n_ in('waist','turnup'):dyed(n_,TC*1.06,.82,CV*0,.09);wr_=noise(rng,at.F[n_][3],at.F[n_][2],90,14);x_,y_,w_,h_=at.F[n_];A[y_:y_+h_,x_:x_+w_]*=(1+.08*wr_)[...,None];at.relief(at.F[n_],wr_*1.4,.5);sewn(n_,[[[0,.14],[1,.14]],[[0,.86],[1,.86]]],dark=.16,relief=1.2,stitch=-.5,step=6)
onL=Lying(V1,Nt);wearL=lambda V:near(V,V1,Wt,6);RS_=[[.02,-.010],[-.05,-.002],[-.055,.0025],[.02,.0050],[.5,.0054],[.96,.0050],[1.,.0036],[1.004,-.001]]
def rim(pick,c,w,field,u0,u1,up,n=56):
    g_,Lw=loop(V1,T0,pick,np.array(c),n,3);Lw=np.concatenate([Lw,Lw[:3]]);q,nn_=onL.at(Lw);d=np.gradient(q,axis=0);sd=1 if (np.cross(d,nn_)[:,1]).mean()*up>0 else -1;edge(field,onL,wearL,Lw,w,RS_,field,u0,u1,sd,.8)
rim(lambda v:v[:,1]>WB-.02,[0,WB,.03],.040,'waist',.01,.99,-1,72)
for s in(1,-1):rim(lambda v:(v[:,1]<.12)&(v[:,0]*s>0),[s*LX(.06),.06,LZ(.06)],.036,'turnup',.01 if s>0 else .51,.49 if s>0 else .99,1,30)
for s,back in((1,False),(-1,False),(1,True),(-1,True)):                                                        # the leather tabs of the braces, buttoned to the waistband
    k=(V0[:,2]<0) if back else (V0[:,2]>0);cl=Cling(V0,V1,Nt,k);x=.017 if back else .090;P_,n=cl.at([[s*x,v_] for v_ in(.8795,.872,.862,.852,.845)],.0088);P_[0]+=n[0]*.004;V,T,U=strip(P_,n,.024,.0040);b.parts.append(Part('brace',V,T,at.uv('brace',np.stack([.02+U[:,1]*.03,U[:,0]],1)),W=wearL(V)));V,T=ball(P_[3]+n[3]*.0045,[.0058,.0058,.0040],8);b.parts.append(Part('brass',V,T,np.repeat([cc('brass')],len(V),0),W=wearL(V)))
film('shoes',[6],'shoe',wfoot,.36);film('shoes',[7],'sole',wfoot,.26);film('socks',[5],'sock',wfoot,.5)

# ---------- the beard: a full one on the skin of the jaw, so that it moves with every word, locks laid over it; the moustache runs into it
GN=((.27,.085,.022),(.60,.235,.070),(.90,.47,.18));strand_field(at,'hair',GN,rng,.46,.55,.65,.55);skT=ht[(hm==0)&(lab!=0)];ax,hy_,hz_=abs(H0[:,0]),H0[:,1],H0[:,2];hn=0
def hair(U,k,wide=.18):x=(k*.381966)%1*(1-wide);return at.uv('hair',np.stack([x+wide*U[:,0],.015+.97*U[:,1]],1),2)
yl=ip(ax,[0,.024,.040,.052,.064,.078,.090],[1.4015,1.404,1.420,1.440,1.450,1.474,1.545]);kb=sm(-.007,.009,yl-hy_)*sm(1.352,1.370,hy_+.45*np.clip(hz_-.055,0,.07)-.45*np.clip(.050-hz_,0,.05))*sm(.002,.022,hz_)*(1-sm(.036,.024,hz_)*sm(1.448,1.462,hy_))*(~tm);n1=normals(HX,ht)
cf=np.exp(-((ax/.052)**2+((hy_-1.375)/.030)**2+((hz_-.13)/.05)**2));jf=sm(1.46,1.40,hy_)
q_,i=np.unique(ht[(kb[ht]>.02).any(1)&(hm==0)&(lab!=0)],return_inverse=True);i=i.reshape(-1,3);BS=HX[q_]+n1[q_]*((.0065+.0085*jf[q_]+.010*cf[q_])*kb[q_]**.7-.0012)[:,None]+np.stack([-.10*HX[q_,0]*cf[q_],-.036*cf[q_]-.010*jf[q_],.010*cf[q_]],1)*kb[q_][:,None]
BS=relax(BS,i,4,.5);bn=normals(BS,i);still=lambda d:d*sm(.0007,.0020,np.linalg.norm(d,axis=1))[:,None];p=Part('beard',BS,i,at.uv('hair',np.c_[np.clip(H0[q_,0]*3.4+.5,0,1),np.clip((1.50-H0[q_,1])*5.5,0,1)]),W=whead(H0[q_])*0+hw(q_),D={m:still(HD[m][q_]) for m in MOODS},head=True,N=bn);p.DN={m:0*BS for m in MOODS};b.parts.append(simplify(p,.28))
XB=HX[q_];DB={m:HD[m][q_] for m in MOODS};tB=cKDTree(XB);kS=cKDTree(BS)
still=lambda d:d*sm(.0007,.0020,np.linalg.norm(d,axis=1))[:,None]                                             # what hardly moves stays where it is: the file is smaller
calm=lambda d:d*sm(.0013,.0034,np.linalg.norm(d,axis=1))[:,None]
def moves(V,k=22):d,i=tB.query(V,k);w=1/(d+.010)**2;w/=w.sum(1,keepdims=True);return {m:calm((DB[m][i]*w[...,None]).sum(1)) for m in MOODS}
def onb(P,lift):d,i=kS.query(P,6);w=1/(d+.002)**2;w/=w.sum(1,keepdims=True);c=(BS[i]*w[...,None]).sum(1);n=(bn[i]*w[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;return P+n*(np.asarray(lift)-((P-c)*n).sum(1))[:,None]
def tuft(P_,w,th_,rows=10,n=6,k=.29):
    global hn;V,T,U=tress(P_,w,th_,rows,n,seed=hn,out=(0,1.44,.02),taper=(.55,.04),ridges=2,groove=.10);p=Part('beard',V,T,hair(U,hn,.20),W=hw(V),D=moves(V),head=True);p.DN={m:0*V for m in MOODS};b.parts.append(simplify(p,k));hn+=1
br=np.random.default_rng(8);AB=np.arctan2(BS[:,0],BS[:,2]-.02)
def seat(a,y):k=np.argsort((AB-a)**2*.010+(BS[:,1]-y)**2)[:5];return BS[k].mean(0)
for j,(y0,n_,L_,w_,A_) in enumerate(((1.345,11,.030,.0135,1.10),(1.366,13,.044,.0138,1.40),(1.388,14,.046,.0132,1.52),(1.412,14,.044,.0122,1.56),(1.436,12,.042,.0112,1.58),(1.460,10,.038,.0104,1.60))):
    for i_ in range(n_):
        a=-A_+2*A_*(i_+.5*(j%2)+.25)/(n_-.0);a+=br.normal()*.03
        if j>=3 and abs(a)<.52+.12*(j-3):continue
        s0=seat(a,y0+.030*sm(.7,1.5,abs(a))+br.normal()*.003);l_=L_*(.88+.26*br.random())*(1-.25*sm(.9,1.5,abs(a)));dr=np.array([-.34*s0[0]*(1.2-.4*j/5)+br.normal()*.003,-l_,.10*l_-.10*(j==0)*l_]);P_=np.stack([s0+[0,.010,0],s0+dr*.33,s0+dr*.68,s0+dr]);P_=onb(P_,np.array([.000,.0055,.0060,.0035])+(.0012*(j%2)));P_[2:,0]+=br.normal()*.0022
        tuft(P_,np.array((.8,1.,.86,.40))*w_,np.array((.0045,.0074,.0068,.0030)))
for s in(1,-1):                                                                                            # the upper edge on the cheeks
    for i_,x_ in enumerate((.036,.046,.056,.066,.074,.081)):
        y_=float(ip(x_,[0,.024,.040,.052,.064,.078,.090],[1.4015,1.404,1.420,1.440,1.450,1.474,1.545]));k=np.argsort((abs(XB[:,0])-x_)**2+(XB[:,1]-y_)**2+(XB[:,0]*s<0))[:4];s0=XB[k].mean(0);tuft(onb(np.stack([s0+[0,.006,0],s0+[s*.001,-.008,.000],s0+[s*.002,-.024,-.001],s0+[s*.001,-.040,-.002]]),[.0005,.0035,.0062,.0050]),(.0070,.0112,.0108,.0050),(.0030,.0056,.0060,.0028),9,6,.5)
for s in(1,-1):                                                                                            # the point of the chin, and what goes up to the ears
    for x_,l_ in((.008,.036),(.024,.031)):s0=seat(s*x_*8,1.350);tuft(np.stack([s0+[0,.012,.002],s0+[0,-.004,.010],s0+[-s*x_*.2,-l_*.55,.010],s0+[-s*x_*.5,-l_,.002]]),np.array((.010,.0135,.0115,.005)),(.005,.0085,.0078,.0034))
    for y_,z_ in((1.535,.030),(1.508,.036),(1.480,.044),(1.522,.044),(1.497,.054)):
        s0=seat(s*np.arctan2(.086,z_-.02),y_);tuft(onb(np.stack([s0+[0,.012,-.002],s0+[0,-.006,.002],s0+[-s*.002,-.026,.008]]),[.001,.0045,.0028]),(.0075,.0100,.0050),(.0035,.0052,.0026),9,6,.5)
for y_,x_s,l_ in((1.404,(-.027,-.0135,0,.0135,.027),.026),(1.391,(-.036,-.021,-.007,.007,.021,.036),.034),(1.374,(-.028,-.014,0,.014,.028),.036)):   # under the lip and down the chin
    for i_,x_ in enumerate(x_s):s0=BS[np.argsort((BS[:,0]-x_)**2+(BS[:,1]-y_)**2+(BS[:,2]<.09))[:4]].mean(0);d_=np.array([.10*x_+br.normal()*.0015,-l_*(.9+.2*br.random()),0]);tuft(onb(np.stack([s0+[0,.007,0],s0+d_*.33,s0+d_*.68,s0+d_]),np.array([.0002,.0036,.0046,.0030])+.0009*(i_%2)),np.array((.0070,.0098,.0086,.0036)),np.array((.0032,.0056,.0052,.0024)),9,6,.36)
for s in(1,-1):                                                                                            # the front edge below the ears, found from the side
    for y_,z_ in((1.507,.060),(1.496,.074),(1.480,.086),(1.478,.066),(1.462,.078)):k=np.argsort((XB[:,1]-y_)**2+(XB[:,2]-z_)**2+(XB[:,0]*s<.03))[:4];s0=XB[k].mean(0);tuft(onb(np.stack([s0+[0,.011,.002],s0+[0,-.006,.001],s0+[-s*.001,-.022,.002],s0+[-s*.003,-.036,.004]]),[.0008,.0045,.0058,.0036]),(.0066,.0108,.0098,.0046),(.0032,.0056,.0054,.0026),9,6,.42)
# ---------- red hair, combed back all round and tied in a knot high at the back
hf=Field([-.17,1.32,-.15],[.17,1.82,.24],.0065);q=HX.copy();k=(q[:,1]>1.462)&(q[:,1]<1.562)&(q[:,2]<.050);q[k,0]=np.clip(q[k,0],-.0800,.0800);HF=hf.of(q,skT,1)     # (the head without its ears)
def lay(P_,w,th_,rows=14,n=8,k=.29,wide=.18,**a):
    global hn;V,T,U=tress(P_,w,th_,rows,n,seed=hn,out=(0,1.55,.0),**a);b.parts.append(simplify(Part('lock',V,T,hair(U,hn,wide),W=hw(V)),k));hn+=1
def over(pts,lift,n=13):
    P_=smooth(pts,n);P_=onto(hf,HF,P_,.0);L=ip(np.linspace(0,1,n),np.linspace(0,1,len(lift)),lift);P_=P_+hf.grad(HF,onto(hf,HF,P_,.006))*L[:,None]
    for _ in range(3):P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
    return P_
line=1.650-.018*sm(.030,.055,ax)*sm(.075,.055,ax)*0+.010*np.exp(-((ax-.045)/.016)**2)-.066*sm(.056,.086,ax)+.011*sm(.060,.076,ax)*sm(.040,.066,hz_)-.020*sm(.10,.05,hz_)-.125*sm(-.005,-.040,hz_);k=sm(-.004,.010,hy_-line)*(1-sm(.080,.088,ax)*sm(1.575,1.555,hy_))*(~tm);kk=(k[ht]>.02).any(1)&(hm==0)&(lab!=0);q_,i=np.unique(ht[kk],return_inverse=True);b.parts.append(simplify(Part('cap',HX[q_]+n1[q_]*(.0065*k[q_]-.0010)[:,None],i.reshape(-1,3),at.uv('hair',np.c_[np.clip(H0[q_,0]*4+.5,0,1),np.clip(.62-H0[q_,2]*2.5,0,1)]),W=hw(q_)),.5))
top_y=HX[(~tm)][:,1].max();KN=onto(hf,HF,[[0,top_y+.02,-.030]],.0)[0];kn_=hf.grad(HF,onto(hf,HF,KN[None],.006))[0];print('knot',np.round(KN,3),np.round(kn_,2),round(top_y,3));ke=np.cross([1,0,0],kn_);ke/=np.linalg.norm(ke)
def to_knot(p0,mid,lift,w,th_,r=.013,rows=15):
    d=np.array(p0,float)-KN;d=d-kn_*(d@kn_);d/=np.linalg.norm(d)+1e-9;lay(over([p0]+mid+[KN+d*.032,KN+d*r],lift+(.0085,.0120)),w,th_,rows,taper=(.45,.55),ridges=3,groove=.10)
for i,x in enumerate(np.linspace(-.070,.070,11)):                                                           # from the forehead
    zf=ip(abs(x),[0,.04,.07],[.150,.140,.112]);y0=1.652+.009*np.exp(-((abs(x)-.045)/.016)**2)-.026*sm(.052,.072,abs(x))
    to_knot([x,y0,zf],[[x*1.08,y0+.030,zf-.040],[x*.80,1.72,zf*.35-.01]],(.0005,.0085+.0015*(i%2),.0105+.0015*(i%2)),(.0095,.0135,.0125,.0100,.0070),(.0040,.0075,.0078,.0070,.0050))
for s in(1,-1):
    for i,(y0,z0) in enumerate(((1.630,.094),(1.616,.082),(1.600,.068),(1.584,.054),(1.572,.040),(1.563,.026),(1.560,.012),(1.556,-.004),(1.538,-.020),(1.508,-.034))):   # from the temples, over the ears
        to_knot([s*.088,y0,z0],[[s*.090,y0+.035,z0-.030],[s*.062,1.680,-.040]],(.0005,.0080+.0015*(i%2),.0095+.0015*(i%2)),(.0095,.0145,.0135,.0105,.0070),(.0040,.0072,.0078,.0070,.0050))
for i,a in enumerate(np.linspace(-.95,.95,8)):                                                              # and up from the neck
    to_knot([.074*np.sin(a),(1.462,1.450,1.456,1.448,1.450,1.454,1.450,1.464)[i],-.056*np.cos(a)-.006],[[.084*np.sin(a),1.540,-.066*np.cos(a)-.012],[.060*np.sin(a),1.640,-.070*np.cos(a)-.02]],(.0005,.0085+.0015*(i%2),.0100+.0015*(i%2)),(.0095,.0145,.0140,.0105,.0070),(.0040,.0072,.0078,.0070,.0050))
KC=KN+kn_*.0350;V,T_=ball(KC,[.0265,.0265,.0265],12);b.add('lock',(V,T_),hair(np.stack([V[:,0]*8+.5,V[:,1]*8%1],1),3),hw)
for i in range(9):                                                                                         # the knot: locks wound round each other
    t=np.linspace(0,1,9);a0_=i*2*np.pi/9*2.0;q=a0_+t*np.pi*1.25;lat=(-.95+1.9*t)*(1 if i%2 else -1)*(.55+.45*(i%3)/2);r=.0290+.0026*(i%3);P_=KC+r*(np.cos(lat)*np.cos(q))[:,None]*[1,0,0]+r*(np.cos(lat)*np.sin(q))[:,None]*ke+r*np.sin(lat)[:,None]*kn_
    V,T,U=tress(P_,(.0070,.0130,.0140,.0130,.0070),(.0045,.0095,.0105,.0095,.0045),13,8,seed=i,out=tuple(KC),taper=(.4,.3),ridges=3,groove=.12);b.parts.append(simplify(Part('lock',V,T,hair(U,hn,.18),W=hw(V)),.5));hn+=1
a=np.linspace(0,2*np.pi,20);V,T_=tube(KN+kn_*.0125+.0150*(np.cos(a)[:,None]*[1,0,0]+np.sin(a)[:,None]*ke),np.full(20,.0040),7,up=tuple(kn_));b.add('band_',(V,T_),cc('shoe'),hw)
for s,(dx,dz) in((1,(.010,-.012)),(-1,(.014,.002))):q=KC+kn_*.022+[s*.006,0,0];lay(np.array([q,q+[s*dx*.5,.012,dz*.3],q+[s*dx,.020,dz],q+[s*dx*1.5,.020,dz*1.8]]),(.0048,.0044,.0030),(.004,.0038,.0025),9,6,.6,.08,taper=(.6,.1))        # two ends that got away
HDN=('head','eyeL','eyeR','lash','brow','tash','beard','lock','cap','band_');NK=.026                          # a neck like a bull's
for q in b.parts:
    if q.name in HDN:q.V=q.V-np.outer(NK*sm(1.29,1.37,q.V[:,1]),[0,1,0])
for k in('head','eyeL','eyeR'):b.P[k]=b.P[k]-[0,NK,0]
b.P['neck']=b.P['neck']-[0,.008,0];finish(S_,.965)
