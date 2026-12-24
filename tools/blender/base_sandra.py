# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_sandra.py pydir rain.npz sandra out.glb : no contestant but crew, the floor manager: a wiry woman of fifty, short greying hair, reading glasses pushed up into it, headset with a microphone, clipboard, black roll-neck and trousers, trainers, a pass round her neck
from base_women import *
from PIL import ImageDraw,ImageFont
NAMES.append('board');PAR['board']='handL';IX['board']=len(NAMES)-1                                      # one joint more: the clipboard. Its scale at 0 = she has not got it with her
BLK=(.082,.081,.092);DEN=(.070,.071,.082)
common(1040,956,dict(gold=((.95,.68,.26),.24,.85),steel=((.62,.63,.66),.30,.9),frame=((.30,.045,.060),.22,0),dark=((.050,.050,.058),.42,0),pad=((.030,.030,.034),.85,0),foam=((.035,.035,.038),.95,0),wood=((.36,.22,.125),.55,0),sole=((.80,.79,.76),.7,0),brow=((.235,.185,.155),.8,0),lash=((.150,.105,.085),.6,0),teeth=((.95,.92,.86),.2,0),gum=((.42,.13,.13),.9,.4),tongue=((.45,.10,.10),.85,.5),deep=((.12,.02,.02),1,1),skin=(C['skin'],.55,0),tongueS=((.13,.13,.145),.8,0),led=((.25,.95,.35),.3,0)),1130,1132)
for n_,r_ in dict(front=(1244,4,800,434),back=(1244,442,800,434),strap=(4,884,1400,64),hair=(4,956,620,620),jeans=(1290,956,470,600),shoes=(1766,956,278,278),sleeveL=(4,1584,560,460),sleeveR=(568,1584,560,460),neck=(1134,1584,470,110),sheet=(1134,1700,300,344),card=(1440,1700,220,300)).items():at.field(n_,*r_)
hands(630,956,404)
def brow(V):q=V.copy();m,ax=browline(V);q[:,1]=m+(V[:,1]-m)*(.50-.16*sm(.06,.095,ax))*(.42+.58*sm(.016,.034,ax))-.0010+.0024*np.exp(-((ax-.056)/.022)**2)-.0042*sm(.068,.10,ax)+.0030*sm(.050,.020,ax);return q
headparts(brow,lambda V:V+np.where(V[:,1:2]>1.478,1,0)*np.stack([-np.sign(V[:,0])*.0050*sm(.080,.098,abs(V[:,0])),-.0012*sm(.060,.095,abs(V[:,0])),0*V[:,0]],1))
for p in b.parts:                                                                                        # what of the neck is under the knitting stays out of its way
    if p.name=='head':q=p.V-[0,0,.008];k=sm(1.322,1.300,p.V[:,1])*(np.hypot(q[:,0],q[:,2])<.10);p.V=p.V-q*[1,0,1]*(.26*k)[:,None]
hV=seam(warp(X0['head']+HD['head']['base']));cv_=BV[BT].mean(1);ar=arm[BT].mean(1);AV=np.concatenate([BV,hV]);AT=np.concatenate([BT,ht+len(BV)])
def straight(V):
    """trousers that fall straight from the thigh: never narrower than this round the middle of each leg"""
    V=V.copy()
    for s_ in(1,-1):
        k=(V[:,0]*s_>0)&(V[:,1]<.72);q=V[k];ys=np.linspace(q[:,1].min()+.01,.70,22);C_=[]
        for y_ in ys:a=q[abs(q[:,1]-y_)<.024][:,[0,2]];C_.append((a.max(0)+a.min(0))/2)
        C_=nd.gaussian_filter1d(np.array(C_),1.2,axis=0,mode='nearest');y_=q[:,1];c=np.stack([ip(y_,ys,C_[:,i]) for i in(0,1)],1);d=q[:,[0,2]]-c;l=np.linalg.norm(d,axis=1)+1e-9;R_=ip(y_,[.07,.14,.30,.48,.62,.70],[.0480,.0495,.0535,.0570,.0610,.0620]);m_=.5*(l+R_+np.sqrt((l-R_)**2+.008**2));q[:,[0,2]]=c+d*(1+(m_/l-1)*sm(.70,.58,y_))[:,None];V[k]=q
    return V
jv=G(D['jeans_v']);jt=D['jeans_tri'];jv=fg.warp(jv,np.zeros(len(jv)),near(jv,bodyV,leg,8));k=(sm(.10,.16,jv[:,1])*sm(.80,.72,jv[:,1]))[:,None];jv=jv+k*(relax(jv,jt,14,.5)-jv);jv=straight(jv);k=(sm(.10,.16,jv[:,1])*sm(.80,.72,jv[:,1]))[:,None];jv=jv+k*(relax(jv,jt,6,.5)-jv);jn=normals(jv,jt);jv=jv-jn*(.0030*sm(.87,.93,jv[:,1]))[:,None]+jn*[1,0,1]*(.0045*sm(.80,.70,jv[:,1]))[:,None]
# ---------- the roll-neck: one skin from neck to cuff, worn over the trousers, pushed up a little at the wrists
HEM=.846;TH=lambda V:np.arctan2(V[:,0]/1.32,V[:,2]-.005)
g=Field([-.41,.79,-.18],[.41,1.36,.21],.0066);X=g.pts();D0=g.of(AV,AT);D0=np.minimum(D0,np.maximum(g.of(jv,jt),D0-ip(X[...,1],[.80,.88,.93,1.],[.050,.030,.014,.004])));m=mir(X);tt=along(m);y=X[...,1];oa,gp=apart(X,y,.066,.005);et=ip(y,[.82,.90,.98,1.08,1.18,1.26,1.32],[.0125,.0135,.0130,.0110,.0085,.0060,.0045]);ea=ip(tt,[0,.3,.8,1.2,1.7,1.95],[.009,.011,.012,.014,.013,.008]);kh=sm(1.02,.94,y);D0=nd.gaussian_filter(D0,1.)*(1-kh)+nd.gaussian_filter(D0,3.2)*kh;S=smax(nd.gaussian_filter(D0-(et*(1-oa)+ea*oa),.8),gp,.004)
V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));m=mir(V0);t0,a0=along(m),g.at(oa,V0);nr=np.minimum(V0[:,1]-(1.306-.45*np.clip(V0[:,2]-.004,0,.07)),.084-np.hypot(V0[:,0],V0[:,2]-.008));TE=1.80
V0,T0,(t0,a0)=clip(V0,T0,np.maximum.reduce([np.where(a0>.5,-1,nr),np.where(a0>.5,t0-TE,HEM-V0[:,1])]),(t0,a0));V0,T0,t0,a0=whole(V0,T0,t0,a0);yv=V0[:,1];tr_=a0<=.5
pin=np.clip(np.maximum.reduce([sm(1.225,1.262,yv)*tr_,sm(HEM+.030,HEM+.010,yv)*tr_,(1-sm(.0,.10,t0))*(~tr_)*.7,sm(TE-.12,TE-.06,t0)*(~tr_)]),0,1);grow=(1-pin)*np.where(tr_,ip(yv,[.87,.94,1.02,1.12,1.22],[.008,.016,.034,.036,.015]),.105);print('knit',len(V0),len(T0));V1=hung('knit',V0,T0,(np.concatenate([AV,jv]),np.concatenate([AT,jt+len(AV)])),pin,32,grow,stiff=10,bend=1.1,quality=5);V1=relax(V1,T0,2,.4);k=(.88*sm(1.00,.93,yv)*tr_)[:,None];V1=V1+k*(relax(V0,T0,12,.5)+normals(V0,T0)*.0025-V1);V1=relax(V1,T0,2,.4)      # (it hangs smoothly over the waistband)
crook=lambda m:sm(.34,.12,abs(along(m)-1))*sm(-.15,.45,np.sin(around(m)[0]))*onarm(m);k=crook(mir(V0))[:,None];V1=V1*(1-.7*k)+relax(V0,T0,10,.5)*.7*k;V1=V1-normals(V1,T0)*.005*k;q=(abs(a0-.5)<.4)&(V0[:,1]<Aj[1]-.035)&(V0[:,0]>0)&(V0[:,1]>1.02);base_fit.pit=V0[q].mean(0) if q.any() else None;print('armpit',base_fit.pit)
Ns=normals(V1,T0);cav=cavity(V1,T0);Ws=worn(V1,T0,a0);lg=[IX[n] for n in('legL','legR','shinL','shinR')];lk=Ws[:,lg].sum(1);Ws[:,lg]*=.35;Ws[:,IX['hips']]+=.65*lk;ph,_=around(mir(V0));sp_,cp_=np.sin(ph),np.cos(ph);YT=1.320;vv_=lambda V:(YT-V[:,1]+.6*sm(1.17,1.27,V[:,1])*np.maximum(abs(V[:,0])-.05,0))/(YT-HEM);o=[]
for sg,v,t,(n,w,c_,tc,p_,r0) in pieces(V1,T0,[a0-.5],(Ns,Ws,cav,t0,np.stack([sp_,cp_],1),V0)):
    if sg[0]<0:
        for s2,v2,t2_,(n2,w2,c2_,r2) in pieces(v,t,[r0[:,2]-.005],(n,w,c_,r0)):f_=s2[0]>0;h=TH(r2);h=np.where((not f_)&(h<0),h+2*np.pi,h);o.append((v2,t2_,n2,at.uv('front' if f_ else 'back',np.stack([(h/np.pi if f_ else (h-np.pi)/np.pi)+.5,vv_(r2)],1)),w2,c2_))
        continue
    for s2,v,t,(n,w,c_,tc,p_) in pieces(v,t,[p_[:,0]*.05],(n,w,c_,tc,p_)):
        for q,sd in((v[t[:,0],0]>0,'L'),(v[t[:,0],0]<=0,'R')):
            if q.any():a,i=np.unique(t[q],return_inverse=True);pp=abs(np.arctan2(p_[a][:,0],p_[a][:,1]))*(-1 if s2[0]<0 else 1);o.append((v[a],i.reshape(-1,3),n[a],at.uv('sleeve'+sd,np.stack([pp/(2*np.pi)+.5,(tc[a]+.20)/(TE+.20)],1)),w[a],c_[a]))
V3,T3,U3,N3,W3,c3=sew(o);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0];V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:((along(mir(v))>TE-.1)&(abs(v[:,0])>.2))|(v[:,1]<HEM+.03),.003,.014);cloth('pullover',V4,T4,N4,U4,W4,.105,fine=lambda V:crook(mir(V))>.45);CV=calm(V3,T3,U3,CV,Aj+[-.012,.0,0],.075,.110)
for n_ in('sleeveL','sleeveR','front','back'):
    dyed(n_,BLK,.84,CV,0,0);x_,y_,w_,h_=at.F[n_];rb=np.cos(np.arange(w_)*2*np.pi/6.)[None].repeat(h_,0);A[y_:y_+h_,x_:x_+w_]*=(1+.09*rb)[...,None];at.relief(at.F[n_],rb*.8,.8)
for n_ in('front','back'):sewn(n_,[[[.0,.955],[1,.955]]],stitch=0,dark=.25,relief=2.)
for n_ in('sleeveL','sleeveR'):sewn(n_,[[[.0,.965],[1,.965]]],stitch=0,dark=.25,relief=2.)
an=np.linspace(-np.pi,np.pi,48,endpoint=False);NC=np.array([0,1.30,.008])
def neckring(SK_,y):
    """how far the neck reaches from its middle, at the height y (lower in front)"""
    o=[]
    for a in an:
        d=np.array([np.sin(a),0,np.cos(a)]);q=SK_[abs(SK_[:,1]-(y-.014*np.cos(a)))<.010];r=(q-NC)@d;c_=np.hypot(q[:,0]-NC[0],q[:,2]-NC[2]);k=(r/np.maximum(c_,1e-6)>.96)&(c_<.080);o.append(r[k].max() if k.any() else np.nan)
    o=np.array(o);k=np.isnan(o);o[k]=np.interp(an[k],an[~k],o[~k]);return nd.gaussian_filter1d(o,2.5,mode='wrap')
r0,r1=neckring(np.concatenate([hV,BV]),1.292),neckring(hV,1.326);r1=np.minimum(r1,r0);O_=np.stack([np.sin(an),0*an,np.cos(an)],1);R_=[]
for h,l in((-.024,.0022),(-.020,.0062),(-.008,.0082),(.010,.0080),(.024,.0072),(.0315,.0052),(.0330,.0022),(.030,-.0008),(.020,-.003)):R_.append(NC*[1,0,1]+O_*((r0+(r1-r0)*sm(-.022,.012,h))+l)[:,None]+np.stack([0*an,1.300+h-.014*np.cos(an)*(1+0*h),0*an],1))
kvb,kvt=grid(np.stack(R_),True);kvt=kvt if (normals(kvb,kvt)*(kvb-NC*[1,0,1])*[1,0,1])[48:96].sum()>0 else kvt[:,::-1];ku=np.stack([np.tile(np.linspace(0,1,48,endpoint=False),9),np.repeat(np.linspace(0,1,9),48)],1);ku[:,0]=np.where(ku[:,0]>.5,1-ku[:,0],ku[:,0])*2;wN=lambda V:(lambda k:weights(len(V),neck=.70*k,chest=1-.70*k))(sm(1.270,1.325,V[:,1]));b.parts.append(simplify(Part('neck',kvb,kvt,at.uv('neck',ku),W=wN(kvb)),.70))
x_,y_,w_,h_=at.F['neck'];rb=np.cos(np.arange(w_)*2*np.pi*46/(w_-12))[None].repeat(h_,0);A[y_:y_+h_,x_:x_+w_]=np.array(BLK)*(1.02+.13*rb)[...,None];R[y_:y_+h_,x_:x_+w_]=[1,.62,0];at.relief(at.F['neck'],rb*1.2,.8)
# ---------- slim trousers and trainers of the film figure
u=D['jeans_uv0'][D['jeans_loop']];v_,t_,uu=cut(jt,np.arange(len(jt)*3).reshape(-1,3),u.reshape(-1,2),jv[jt].mean(1)[:,1]<HEM+.055);n=normals(jv,jt);W=worn(jv,jt,np.zeros(len(jv)));cj=cavity(jv,jt);x_,y_,w_,h_=at.F['jeans'];uu=np.stack([(x_+4+uu[:,0]*(w_-8))/N,(y_+4+(1-uu[:,1])*(h_-8))/N],1);CV=raster(uu[t_]*N,cj[v_][t_][...,None],N,fill=0.)[...,0];cloth('trousers',jv[v_],t_,n[v_],uu,W[v_],.20);dyed('jeans',DEN,.78,CV,.05)
sv=G(D['shoes_v']);st=D['shoes_tri'];sv=fg.warp(sv,np.zeros(len(sv)),np.ones(len(sv)));u=D['shoes_uv0'][D['shoes_loop']];v_,t_,uu=cut(st,np.arange(len(st)*3).reshape(-1,3),u.reshape(-1,2),np.ones(len(st),bool));n=normals(sv,st);x_,y_,w_,h_=at.F['shoes'];uu=np.stack([(x_+4+(uu[:,0]%1.0001)*(w_-8))/N,(y_+4+(1-uu[:,1]%1.0001)*(h_-8))/N],1);W=weights(len(sv));L=sv[:,0]>0;W[:,IX['footL']]=L;W[:,IX['footR']]=~L;sh_=sm(.10,.16,sv[:,1])*.7
for S_,q in(('L',L),('R',~L)):W[:,IX['foot'+S_]]-=sh_*q;W[:,IX['shin'+S_]]+=sh_*q
mt=D['shoes_mat'];pl=raster(uu[t_][mt==0]*N,sv[v_][t_][mt==0],N,fill=0.)[y_:y_+h_,x_:x_+w_];Y,Z=pl[...,1],pl[...,2];c_=np.empty((h_,w_,3),np.float32);c_[:]=(.115,.115,.130);c_[(Z>.128+.10*(Y-.03))]=(.150,.150,.165);c_[(Z<-.008-.25*(Y-.07))&(Y>.034)]=(.42,.43,.45);c_[(Y<.030)]=(.84,.83,.80);c_[(Y>.0235)&(Y<.0275)]=(.40,.41,.43);c_*=(1+.05*noise(rng,h_,w_,40,40)+.02*(rng.random((h_,w_))-.5))[...,None];A[y_:y_+h_,x_:x_+w_]=c_;R[y_:y_+h_,x_:x_+w_]=[1,.55,0]
uu=np.where((np.isin(np.arange(len(v_)),t_[mt==2]))[:,None],[cc('tongueS')],np.where(np.isin(np.arange(len(v_)),t_[(mt==1)|(mt==3)])[:,None],[cc('sole')],uu));b.parts.append(simplify(Part('shoes',sv[v_],t_,uu,W=W[v_],N=n[v_]),.13))
nb=rimmed(BV,normals(BV,BT));k=(cv_[:,1]>.05)&(cv_[:,1]<.17)&(ar<.3);q_,i=np.unique(BT[k],return_inverse=True);b.parts.append(simplify(Part('ankle',BV[q_],i.reshape(-1,3),np.repeat([cc('skin')],len(q_),0),W=b.wleg(BV[q_]),N=nb[q_]),.25))
tile=D['body_uv0'][D['body_loop']][:,:,0].min(1)>=1;k=(ar>.5)&(along(mir(cv_))>TE-.14)&~tile;q_,i=np.unique(BT[k],return_inverse=True);v=BV[q_];b.parts.append(simplify(Part('forearm',v,i.reshape(-1,3),np.repeat([cc('skin')],len(q_),0),W=np.where(v[:,:1]>0,b.warm(v,'L'),b.warm(v,'R')),N=nb[q_]),.45,np.isin(q_,np.unique(BT[tile]))))
# ---------- the pass on its strap, the battery pack of the headset on her belt
on=Lying(V1,Ns,tr_);fr=Cling(V0,V1,Ns,(V0[:,2]>.0)&tr_);bk_=Cling(V0,V1,Ns,(V0[:,2]<.0)&tr_);wearT=lambda V:near(V,V1[tr_],Ws[tr_],6);f3=lambda x,y:fr.at([[x,y]],0)[0][0]
def font(z):
    try:return ImageFont.load_default(z)
    except TypeError:return ImageFont.load_default()
def printed(n,draw,paper=(236,230,216),k=2):
    """a printed thing: draw(d, width, height) on paper"""
    x_,y_,w_,h_=at.F[n];im=Image.new('RGB',(w_*k,h_*k),paper);draw(ImageDraw.Draw(im),w_*k,h_*k);A[y_:y_+h_,x_:x_+w_]=(np.asarray(im.resize((w_,h_),Image.LANCZOS)).astype(np.float32)/255)**1.0;R[y_:y_+h_,x_:x_+w_]=[1,.55,0]
def crewcard(d,w,h):
    d.rectangle([0,0,w,h*.30],fill=(38,38,44));d.text((w*.5,h*.155),'CREW',font=font(int(w*.30)),fill=(240,234,220),anchor='mm');d.rectangle([w*.10,h*.36,w*.52,h*.78],fill=(150,160,172));d.ellipse([w*.21,h*.42,w*.41,h*.58],fill=(92,76,68));d.pieslice([w*.14,h*.58,w*.48,h*1.0],180,360,fill=(58,60,68));d.rectangle([w*.10,h*.78,w*.52,h*1.0],fill=(236,230,216))
    for i,l in enumerate((.32,.26,.30,.18)):d.rectangle([w*.58,h*(.40+.085*i),w*(.58+l),h*(.43+.085*i)],fill=(120,118,114))
    for i in range(26):
        if (i*7)%5!=2:d.rectangle([w*(.10+.030*i),h*.85,w*(.10+.030*i+.012+.008*(i%3)),h*.95],fill=(40,40,46))
printed('card',crewcard)
x_,y_,w_,h_=at.F['strap'];A[y_:y_+h_,x_:x_+w_]=(.40,.41,.43);u_=np.arange(w_)[None];v=np.arange(h_)[:,None];A[y_:y_+h_,x_:x_+w_]*=(1+.10*np.sin((u_+v)*1.6)-.45*(np.minimum(v,h_-1-v)<5))[...,None];R[y_:y_+h_,x_:x_+w_]=[1,.70,0];im=Image.new('L',(w_,h_),0);dd=ImageDraw.Draw(im)
for i in range(7):dd.text((100+i*200,h_/2),'CREW',font=font(34),fill=255,anchor='mm')
A[y_:y_+h_,x_:x_+w_]+=(np.asarray(im).astype(np.float32)/255)[...,None]*(np.array([.90,.88,.82])-A[y_:y_+h_,x_:x_+w_]);YC=1.052
half=[f3(.004,YC+.010),f3(.026,1.10),f3(.050,1.16),f3(.067,1.215),f3(.074,1.250)]+[[.078,1.293,-.006],[.062,1.304,-.036],[.030,1.310,-.054],[0,1.311,-.058]];P_=smooth(half+[[-q[0],q[1],q[2]] for q in half[::-1][1:]],64)
for _ in range(2):P_,n=on.at(P_,.0050,10);P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
P_,n=on.at(P_,.0034,10);n=nd.gaussian_filter1d(n,1.5,axis=0,mode='nearest');V,T,U=strip(P_,n,.0135,.0020);b.parts.append(simplify(Part('lanyard',V,T,at.uv('strap',np.stack([U[:,0],U[:,1]],1)),W=chestly(near(V,V1,Ws,8))),.75))
c0,n0_=fr.at([[0,YC-.052]],.0090);c0,n0_=c0[0],n0_[0];ey_=np.array([0,1.,0])-n0_*n0_[1];ey_/=np.linalg.norm(ey_);ex_=np.cross(ey_,n0_);wc=lambda V:np.repeat(wearT(c0[None]),len(V),0)
def slab(c,ex,ey,ez,w,h,d,uv=None,edge_='dark',back=None):
    """a flat thing with a printed front: front, back, sides"""
    q=np.array([[-1,-1],[1,-1],[1,1],[-1,1]])*.5;F=c+ex*(q[:,:1]*w)+ey*(q[:,1:]*h)+ez*d/2;B_=F-ez*d;V=np.concatenate([F,B_]+[np.array([F[i],B_[i],B_[(i+1)%4],F[(i+1)%4]]) for i in range(4)]);T=[]
    for i in range(6):a=4*i;T+=[[a,a+1,a+2],[a,a+2,a+3]]
    T=np.array(T);f=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);o_=V[T].mean(1)-c;k=(f*o_).sum(1)<0;T[k]=T[k][:,::-1];U=np.repeat([cc(edge_)],len(V),0)
    if uv:U[:4]=at.uv(uv,np.stack([q[:,0]+.5,.5-q[:,1]],1))
    if back:U[4:8]=cc(back)
    return V,T,U
V,T,U=slab(c0,ex_,ey_,n0_,.062,.086,.0028,'card');b.parts.append(Part('pass',V,T,U,W=wc(V)));V,T=ball(c0+ey_*.050+n0_*.001,[.0060,.0085,.0030],8);b.add('pass',(V,T),cc('steel'),wc)
c1,n1_=bk_.at([[-.080,.900]],.0145);c1,n1_=c1[0],n1_[0];e2=np.array([0,1.,0])-n1_*n1_[1];e2/=np.linalg.norm(e2);e1=np.cross(e2,n1_);w1=lambda V:np.repeat(wearT(c1[None]),len(V),0);V,T,U=slab(c1,e1,e2,n1_,.058,.088,.024);b.parts.append(Part('pack',V,T,U,W=w1(V)));b.add('pack',ball(c1+e2*.030+e1*.016+n1_*.012,[.004,.004,.003],6),cc('led'),w1);V,T=tube([c1+e2*.044-e1*.018,c1+e2*.070-e1*.018],[(.0030,.0030)]*2,6,(False,True),up=tuple(n1_));b.add('pack',(V,T),cc('pad'),w1)
# ---------- hair: cut short by somebody who has no time, brown going grey, over the ears and away from the face, a longer front brushed to one side
strand_field(at,'hair',((.215,.175,.150),(.345,.305,.280),(.560,.530,.505)),rng,.46,.45,.55,.50);hr_=np.random.default_rng(21);hn=0;nq=hV.copy();k=(hV[:,1]>1.40)&(hV[:,1]<1.56)&(hV[:,2]<.075);nq[k,0]=np.clip(nq[k,0],-.0955,.0955);hf=Field([-.19,1.27,-.19],[.19,1.78,.24],.0065);HF,HE=hf.of(nq,ht,1),hf.of(hV,ht,1)
def hair(U,k,wide=.16):x=(k*.381966)%1*(1-wide);return at.uv('hair',np.stack([x+wide*U[:,0],.015+.97*U[:,1]],1),2)
def lay(P_,w,th_,rows=11,n=7,k=.50,wide=.15,W=hw,name='lock',**a):
    global hn;V,T,U=tress(P_,w,th_,rows,n,seed=hn,**{**dict(out=(0,1.52,.01)),**a});b.parts.append(simplify(Part(name,V,T,hair(U,hn,wide),W=W(V)),k));hn+=1
lob=X0['head'];xs_,ys_,zs_=abs(lob[:,0]),lob[:,1],lob[:,2];rt=lambda x,y,z:y-(1.578-.024*sm(.055,.095,x)-.058*sm(.085,.055,z)*sm(.07,.09,x)-.070*sm(.03,-.02,z)-.060*sm(-.02,-.06,z));k=sm(-.002,.012,rt(xs_,ys_,zs_))*(1-sm(.104,.112,xs_)*sm(1.53,1.50,ys_));kk=(k[ht]>.35).all(1);q_,i=np.unique(ht[kk],return_inverse=True);n1=welded(hV,ht);b.parts.append(simplify(Part('cap',hV[q_]+n1[q_]*(.0080*k[q_]-.0010)[:,None],i.reshape(-1,3),at.uv('hair',np.c_[np.clip(lob[q_,0]*4+.5,0,1),np.clip(.62-lob[q_,2]*2.5,0,1)]),W=hw(q_)),.2))
kt_=sm(-.008,.012,rt(f.x,f.y,f.z)+.0024*np.sin(f.sx*900+f.y*300))*(f.y<3)*(~((f.x>.103)&(f.y<1.53)));A[:HH,:HW]=A[:HH,:HW]*(1-.86*kt_[...,None])+np.array([.20,.165,.145])*.86*kt_[...,None];R[:HH,:HW,1]=R[:HH,:HW,1]*(1-kt_)+.85*kt_
def swept(pts,lift,w,th_,n=11,tip=.12,**a):
    """a short lock through pts over the head; lift: how far off the skin along it"""
    P_=smooth(pts,n);S_=onto(hf,HF,P_,.004);L=ip(np.linspace(0,1,n),np.linspace(0,1,len(lift)),lift);P_=S_+hf.grad(HF,S_)*(L-.004)[:,None]
    for _ in range(2):P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
    lay(P_,w,th_,n,taper=(.45,tip),ridges=2,groove=.07,**a)
W_=np.array((.0065,.0112,.0122,.0108,.0060));H_=np.array((.0040,.0072,.0078,.0064,.0034));J=lambda s_:hr_.normal()*s_
def head_at(phi,el,r=.125):p,e=np.radians(phi),np.radians(el);return np.array([0,1.530,-.004])+r*np.array([np.cos(e)*np.sin(p),np.sin(e),np.cos(e)*np.cos(p)])
for row,(e0,e1,n_,p0,lf) in enumerate(((-6,-52,9,112,.0095),(16,-34,11,104,.0145),(38,-12,11,98,.0185),(60,10,10,92,.0215))):              # the back, in four steps from the nape to the crown
    for i in range(n_):
        ph_=p0+(360-2*p0)*(i+.5*(row%2)+.25)/(n_-.0)+J(2.);sw=(180-ph_)*.10;swept([head_at(ph_,e0+J(2)),head_at(ph_+sw*.4,e0*.6+e1*.4),head_at(ph_+sw,e1+J(3))],(.0010+.4*lf,lf+.0015*(i%2),lf*.98,lf*.62+.0035*hr_.random()),W_*(1.12+.1*J(1)),H_)
for s in(1,-1):                                                                                          # the sides: from the temple back over the top of the ear
    for i,(y0,z0,y1,z1) in enumerate(((1.520,.054,1.498,-.012),(1.536,.060,1.512,-.022),(1.554,.066,1.526,-.030),(1.572,.070,1.542,-.040),(1.590,.070,1.560,-.050),(1.606,.062,1.580,-.062))):
        x0=.092-.010*(i/5)**2;swept([[s*x0,y0,z0],[s*(x0+.008),(y0+y1)/2+.008,(z0+z1)/2],[s*(x0+.004),y1,z1]],(.0004,.0115+.0015*i,.0145+.0010*(i%2)+.0012*i,.0095+.003*hr_.random()),W_*1.06,H_)
    for i,(z0,l_) in enumerate(((.060,1.478),(.049,1.488))):swept([[s*.0905,1.530,z0],[s*.0955,1.505,z0-.004],[s*.0955,l_,z0-.010]],(.0004,.0055,.0060,.0040),W_*.62,H_*.7,9,.08)     # a few in front of the ear
PX=.034                                                                                                   # the parting, on her left
for i,z0 in enumerate(np.linspace(.098,-.050,9)):                                                         # from the parting to her right: long in front, over the brow and away
    f_=i/8;y0=1.655+.003*np.sin(f_*3);x1=-(.090-.012*f_);y1=1.556+.030*f_+J(.002);z1=.082-.120*f_+J(.004);swept([[PX-.004,y0,z0],[-.018,y0-.004*(1-f_)+.004,z0+.010*(1-f_)],[-.062,(y0+y1)/2+.020,z0*.45+z1*.55+.014*(1-f_)],[x1,y1,z1]],(.0040,.0275-.004*f_,.0290-.004*f_,.0205,.0115+.005*hr_.random()),W_*1.24,H_*1.20,13)
for i,z0 in enumerate(np.linspace(.090,-.045,7)):                                                         # and to her left, shorter
    f_=i/6;y1=1.566+.022*f_+J(.002);swept([[PX+.003,1.654,z0],[.062,1.634-.006*(1-f_),z0*.8+.004],[.0905-.004*f_,y1,z0*.80-.012+J(.003)]],(.0035,.0225,.0200,.0110+.004*hr_.random()),W_*1.14,H_)
for i,(x0,x1,y1,z1,l_) in enumerate(((.030,-.012,1.572,.126,.026),(.022,-.036,1.562,.120,.030),(.008,-.056,1.553,.110,.030),(-.008,-.072,1.544,.098,.028),(-.026,-.085,1.534,.082,.025))):swept([[x0,1.640,.088],[x0*.6+x1*.4,1.624,.114],[x0*.2+x1*.8,(1.624+y1)/2,z1+.010],[x1,y1,z1]],(.0060,l_,l_+.001,l_*.70,.0095),W_*1.22,H_*1.30,13)      # the front falls forward a little before it goes
# ---------- the glasses, pushed up into the hair
GL=onto(hf,HF,[[0,1.608,.108]],.0365)[0];gn=hf.grad(HF,GL[None])[0];gn=gn*[0,1,1];gn/=np.linalg.norm(gn);gu=np.cross(gn,[1.,0,0]);gu*=np.sign(gu[1]);gp_=lambda x,y:GL+np.array([1.,0,0])*x+gu*y-gn*(1.9*x*x)
for s in(1,-1):
    a=np.linspace(0,2*np.pi,29);x=.0420+.0345*np.sign(np.cos(a))*abs(np.cos(a))**.8;y=.0240*np.sign(np.sin(a))*abs(np.sin(a))**.8;V,T=tube(np.array([gp_(s*q,r) for q,r in zip(x,y)]),[(.0030+.0009*max(np.sin(q),0),.0028) for q in a],7,up=tuple(gn));b.parts.append(simplify(Part('frame',V,T,np.repeat([cc('frame')],len(V),0),W=hw(V)),.55))
    e_=np.array([s*.1010,1.545,-.010]);q=gp_(s*.0770,.010);side=onto(hf,HF,[[s*.099,1.572,.030]],.0250)[0];V,T=tube(smooth([q,q*.75+side*.25+[s*.006,0,0],side,onto(hf,HF,[e_],.0165)[0]],8),np.full((8,2),[.0026,.0042]),6,(True,True),up=(1,0,0));b.add('frame',(V,T),cc('frame'),hw)
V,T=tube([gp_(-.0100,.004),gp_(-.004,.0085),gp_(.004,.0085),gp_(.0100,.004)],[(.0028,.0028)]*4,7,up=tuple(gn));b.add('frame',(V,T),cc('frame'),hw)
# ---------- the headset: a band over the crown, one ear piece on her right, the microphone in front of her mouth
a=np.radians(np.linspace(-92,84,30));P_=np.stack([.135*np.sin(a),1.480+.180*np.cos(a),-.014-.010*np.cos(a)],1);P_=onto(hf,HF,P_,.0285);P_=nd.gaussian_filter1d(P_,1.2,axis=0,mode='nearest');n=P_-np.array([0,1.50,-.018]);n/=np.linalg.norm(n,axis=1,keepdims=True);V,T,U=strip(P_,n,.0165,.0052);b.parts.append(simplify(Part('headset',V,T,np.repeat([cc('dark')],len(V),0),W=hw(V)),.8))
def puck(c,ax,r,h,uv,n=16,bul=.25):
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);e1=np.cross(ax,[0,1.,0]);e1/=np.linalg.norm(e1);e2=np.cross(ax,e1);q=np.linspace(0,2*np.pi,n,endpoint=False);R_=np.stack([c+ax*h*z+(np.cos(q)[:,None]*e1+np.sin(q)[:,None]*e2)*r*x for x,z in((.02,-.5),(.92,-.5),(1.,-.30),(1.,.25),(.90,.5),(.45,.5+bul),(.02,.5+bul*1.1))]);V,T=grid(R_,True);T=T if (normals(V,T)*(V-c)).sum()>0 else T[:,::-1];b.add('headset',(V,T),cc(uv),hw)
E0=np.array([-.1215,1.462,.006]);puck(E0+[.004,0,0],(-1,0,.12),.0335,.017,'pad');puck(E0-[.0105,0,-.001],(-1,0,.12),.0275,.012,'dark');V,T=tube([P_[0],P_[0]*.3+E0*.7+[-.006,.010,0],E0+[-.013,.004,0]],[(.0036,.0060)]*3,7,(True,True),up=(0,0,1));b.add('headset',(V,T),cc('steel'),hw);puck(P_[-1]+[-.001,-.006,0],(1,.15,0),.0175,.010,'pad',12)
MP=smooth([E0+[-.014,-.004,.006],E0+[-.013,-.030,.036],[-.108,1.402,.092],[-.082,1.386,.134],[-.052,1.382,.160],[-.036,1.383,.170]],16);V,T=tube(MP,np.full((16,2),.0026),6,(True,True));b.add('headset',(V,T),cc('dark'),hw);b.add('headset',ball(MP[-1],[.0112,.0092,.0092],10),cc('foam'),hw)
# ---------- the clipboard: its back on the palm and along the forearm, the paper towards her
def sheetdraw(d,w,h):
    d.text((w*.08,h*.055),'RUNNING ORDER',font=font(int(w*.085)),fill=(40,40,48),anchor='lm');d.line([w*.08,h*.10,w*.92,h*.10],fill=(40,40,48),width=5)
    for i in range(13):
        y=h*(.150+.062*i);l=.34+.22*((i*37)%7)/7;d.rectangle([w*.08,y-6,w*.17,y+6],fill=(130,130,136));d.rectangle([w*.21,y-6,w*(.21+l),y+6],fill=(92,92,100))
        if i in(1,2,4,5,8):d.line([w*.19,y+3,w*(.24+l),y-4],fill=(176,38,40),width=7)
    d.ellipse([w*.17,h*.505,w*.74,h*.575],outline=(176,38,40),width=8);d.text((w*.80,h*.54),'?!',font=font(int(w*.15)),fill=(176,38,40),anchor='mm');d.ellipse([w*.58,h*.78,w*.90,h*.985],outline=(196,164,122),width=10)
printed('sheet',sheetdraw,(240,237,228));vv=b.v/np.linalg.norm(b.v);pl_=b.palm/np.linalg.norm(b.palm);pl_=pl_-vv*(pl_@vv);pl_/=np.linalg.norm(pl_);wd=np.cross(vv,pl_);tl=.075;ey2=-(vv*np.cos(tl)-pl_*0*np.sin(tl))+pl_*np.sin(tl);ey2/=np.linalg.norm(ey2);ez2=pl_-ey2*(pl_@ey2);ez2/=np.linalg.norm(ez2);ex2=np.cross(ey2,ez2);BC=Hj-vv*.040+pl_*.0330;wB=lambda V:weights(len(V),board=1.)
V,T,U=slab(BC,ex2,ey2,ez2,.226,.312,.0042,None,'wood');b.parts.append(Part('board',V,T,U,W=wB(V)))
for i,(dx,dy,ro) in enumerate(((.002,-.004,-.030),(0,-.006,.012))):c_,s_=np.cos(ro),np.sin(ro);V,T,U=slab(BC+ex2*dx+ey2*dy+ez2*(.0032+.0014*i),ex2*c_+ey2*s_,ey2*c_-ex2*s_,ez2,.204,.278,.0008,'sheet','sole');b.parts.append(Part('board',V,T,U,W=wB(V)))
V,T,U=slab(BC+ey2*.146+ez2*.0060,ex2,ey2,ez2,.110,.026,.0085,None,'steel');b.parts.append(Part('board',V,T,U,W=wB(V)));V,T=tube([BC+ey2*.158+ez2*.0085-ex2*.026,BC+ey2*.170+ez2*.011-ex2*.012,BC+ey2*.170+ez2*.011+ex2*.012,BC+ey2*.158+ez2*.0085+ex2*.026],[(.0030,.0030)]*4,6,(True,True),up=tuple(ez2));b.add('board',(V,T),cc('steel'),wB)
V,T=tube([BC+ey2*.132+ex2*.066+ez2*.0085,BC+ey2*.010+ex2*.078+ez2*.0075],[(.0042,.0042)]*2,7,(True,True),up=tuple(ez2));b.add('board',(V,T),cc('dark'),wB)
b.P['board']=b.P['handL'].copy();b.F['board']=b.F['handL'];b.extra['board']=dict(joint='board',at=[round(float(x),4) for x in (BC-b.P['handL'])*C['S']])
base_fit.MINE.update(lanyard='plain',board='plain',frame='plain',headset='plain',pack='plain');base_fit.MINE['pass']='plain'
finish(C['S'],C['hs'])
