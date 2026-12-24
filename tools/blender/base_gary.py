# People of the studio, made on film rigs by Blender Studio (CC-BY, see CREDITS.md). How to build: tools/blender/CREDITS.md
# base_gary.py pydir vincent.npz gary out.glb : no contestant but crew, the stagehand: a big, gentle man of thirty, black T-shirt, cap turned back to front, work trousers, a tool belt with a roll of tape, boots, a pass round his neck
import sys;sys.path.insert(0,sys.argv[-4])
from base_men import *
from PIL import ImageDraw,ImageFont
BLK=np.array([.082,.082,.094]);PANT=np.array([.105,.105,.118]);TAN=np.array([.40,.235,.120])
at.cells(1040,1016,dict(steel=((.62,.63,.66),.30,.9),dark=((.050,.050,.058),.42,0),core=((.34,.25,.17),.8,0),red=((.62,.09,.07),.35,0),led=((.25,.95,.35),.3,0),wood=((.58,.40,.22),.5,0),brow=((.23,.15,.10),.8,0)))
# ---------- the body: broad all the way down, soft in the middle
JK=tab([[.60,.152,.108,-.100],[.70,.171,.134,-.112],[.77,.180,.158,-.118],[.84,.187,.180,-.118],[.91,.192,.190,-.115],[.98,.193,.186,-.112],[1.05,.193,.174,-.112],[1.12,.193,.160,-.114],[1.18,.188,.140,-.114],[1.225,.168,.114,-.108],[1.255,.138,.092,-.096],[1.282,.098,.074,-.082],[1.302,.080,.066,-.074]])
UV_,UT=bodily(JK,.024);trunk_=trunk(JK);HEM=.818;TE=.66;WB=.872
nq=HX[(H0[:,1]>1.300)&(H0[:,1]<1.330)&(~tm)];rn=np.hypot(nq[:,0],nq[:,2]).max();print('neck',rn);NR=max(.088,rn+.010)
# ---------- the T-shirt: one skin, tucked in anyhow, short wide sleeves
g=Field([-.44,.78,-.19],[.44,1.38,.29],.0072);X=g.pts();m=mir(X);tt=along(m);y=X[...,1];D0=g.of(UV_,UT)
def sleeved(m,y):return sm(.0,.12,along(m))*sm(-.010,.018,m[...,0]-(.160+.60*np.clip(Aj[1]-.045-y,0,.5)))
oa=sleeved(m,y);d_ax=np.linalg.norm(m-(Aj+np.clip((m-Aj)@b.u,0,b.La*.95)[...,None]*b.u),axis=-1)
et=ip(y,[.80,.86,.95,1.10,1.20,1.27,1.32],[.006,.008,.013,.013,.011,.009,.007]);sl=np.maximum(d_ax-ip(tt,[0,.25,.5,.70,1],[.066,.0745,.0800,.0830,.0830]),-.2);S=nd.gaussian_filter(smin(np.minimum(trunk_(y,X),D0+.2*(tt>.12))-et,np.where(tt>-.30,sl,.2),.020),.9)
V0,Q_=nets(g,S);T0=tri(Q_);V0=relax(V0,T0,8,F=(g,S,0.));m=mir(V0);t0,a0=along(m),g.at(oa,V0);nr=np.minimum(V0[:,1]-(1.300-.42*np.clip(V0[:,2],0,.08)),NR+.004-np.hypot(V0[:,0],V0[:,2]));V0,T0,(t0,a0)=clip(V0,T0,np.maximum.reduce([np.where(a0>.5,-1,nr),np.where(a0>.5,-1,HEM-V0[:,1]),np.where(a0>.5,t0-TE,-1)]),(t0,a0));V0,T0,t0,a0=whole(V0,T0,t0,a0)
yv=V0[:,1];pin=np.clip(np.maximum.reduce([sm(1.225,1.262,yv)*(a0<.5),sm(TE-.03,TE,t0)*(a0>.5)*.75,sm(.885,.862,yv)*(a0<.5)]),0,1);grow=(1-pin)*np.where(a0>.5,.075,ip(yv,[.86,.92,1.02,1.12,1.2],[.150,.130,.085,.060,.050]));print('shirt',len(V0),len(T0));V1=hung('shirt',V0,T0,(UV_,UT),pin,32,grow,stiff=11,bend=1.2,quality=5);V1=relax(V1,T0,2,.4)
q=(abs(a0-.5)<.4)&(V0[:,1]<Aj[1]-.030)&(V0[:,0]>0)&(V0[:,1]>1.02);base_fit.pit=V0[q].mean(0) if q.any() else None;print('armpit',base_fit.pit)
Nj=normals(V1,T0);cav=cavity(V1,T0);Wj=worn(V1,T0,a0);ph,_=around(mir(V0));sp_,cp_=np.sin(ph),np.cos(ph);ZC=.045;TH=lambda V:np.arctan2(V[:,0]/1.0,V[:,2]-ZC);YT=1.312;vv_=lambda V:(YT-V[:,1]+.6*sm(1.17,1.27,V[:,1])*np.maximum(abs(V[:,0])-.05,0))/(YT-HEM);o=[]
for sg,v,t,(n,w,c_,tc,h,p_,r0) in pieces(V1,T0,[a0-.5],(Nj,Wj,cav,t0,TH(V0),np.stack([sp_,cp_],1),V0)):
    if sg[0]<0:
        for s2,v,t,(n,w,c_,h,r0) in pieces(v,t,[r0[:,2]-ZC],(n,w,c_,h,r0)):f_=s2[0]>0;h=np.where((not f_)&(h<0),h+2*np.pi,h);o.append((v,t,n,at.uv('front' if f_ else 'back',np.stack([(h/np.pi if f_ else (h-np.pi)/np.pi)+.5,vv_(r0)],1)),w,c_))
    else:
        for s2,v,t,(n,w,c_,tc,p_) in pieces(v,t,[p_[:,0]*.05],(n,w,c_,tc,p_)):
            for q,sd in((v[t[:,0],0]>0,'L'),(v[t[:,0],0]<=0,'R')):
                if q.any():a,i=np.unique(t[q],return_inverse=True);pp=abs(np.arctan2(p_[a][:,0],p_[a][:,1]))*(-1 if s2[0]<0 else 1);o.append((v[a],i.reshape(-1,3),n[a],at.uv('sleeve'+sd,np.stack([pp/(2*np.pi)+.5,(tc[a]+.35)/(TE+.35)],1)),w[a],c_[a]))
V3,T3,U3,N3,W3,c3=sew(o);CV=C1(U3,T3,c3);PX_=raster(U3[T3]*N,V3[T3],N,fill=9.);V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:(along(mir(v))>TE-.10)&(abs(v[:,0])>.17),.0035,.016);cloth('bowling',V4,T4,N4,U4,W4,.105)
for n_ in('front','back','sleeveL','sleeveR'):tw=dyed(n_,BLK,.80,CV,.03);at.relief(at.F[n_],tw*.4,.25)
for n_ in('sleeveL','sleeveR'):sewn(n_,[[[.0,.930],[1,.930]]],dark=.10,relief=.8,stitch=-.6,step=5)
def font(z):
    try:return ImageFont.load_default(z)
    except TypeError:return ImageFont.load_default()
def stencil(field,txt,cx,cy,w,side,col=(.78,.77,.73),wear_=.16):
    """letters printed on the cloth where it lies on him: cx, cy the middle, w how wide (metres), side 1 in front, -1 behind"""
    im=Image.new('L',(1200,420),0);d=ImageDraw.Draw(im);z=300;f_=font(z);l=d.textlength(txt,font=f_)
    if l>1100:f_=font(int(z*1100/l))
    for a in range(-7,8,2):
        for e in range(-7,8,2):d.text((600+a,210+e),txt,font=f_,fill=255,anchor='mm')
    bx=np.asarray(im).astype(np.float32)/255;x_,y_,w_,h_=at.F[field];P_=PX_[y_:y_+h_,x_:x_+w_];q=np.nonzero(bx.max(0)>.5)[0];s_=(q[-1]-q[0])/w;U_=600+(P_[...,0]-cx)*side*s_;V_=210-(P_[...,1]-cy)*s_;k=nd.map_coordinates(bx,[V_,U_],order=1,mode='constant')*(abs(P_[...,0])<1);k=nd.gaussian_filter(k,.6)*(1-wear_*np.clip(noise(rng,h_,w_,5,5)+.4,0,1.5));A[y_:y_+h_,x_:x_+w_]=A[y_:y_+h_,x_:x_+w_]*(1-k[...,None])+np.array(col)*(.55+.45*A[y_:y_+h_,x_:x_+w_].mean(-1,keepdims=True)/BLK.mean())*k[...,None]
stencil('back','CREW',0,1.135,.225,-1);stencil('front','CREW',.108,1.165,.056,1)
tr_=a0<.5;onT=Lying(V1,Nj,tr_);fr=Cling(V0,V1,Nj,(V0[:,2]>.0)&tr_);bk_=Cling(V0,V1,Nj,(V0[:,2]<.0)&tr_);wearT=lambda V:near(V,V1[tr_],Wj[tr_],6);f3=lambda x,y:fr.at([[x,y]],0)[0][0];b3=lambda x,y:bk_.at([[x,y]],0)[0][0]
# the ribbed neck of it, round his own
an=np.linspace(-np.pi,np.pi,48,endpoint=False);NC=np.array([0,1.30,float(np.median(nq[:,2]))*0+.000]);SK_=np.concatenate([HX[~tm],UV_[UV_[:,1]>1.27]])
def neckring(SK_,y,lo_=.030):
    o=[]
    for a in an:d=np.array([np.sin(a),0,np.cos(a)]);q=SK_[abs(SK_[:,1]-(y-lo_*max(np.cos(a),0)))<.010];r=(q-NC)@d;c_=np.hypot(q[:,0]-NC[0],q[:,2]-NC[2]);k=(r/np.maximum(c_,1e-6)>.96)&(c_<.12);o.append(r[k].max() if k.any() else np.nan)
    o=np.array(o);k=np.isnan(o);o[k]=np.interp(an[k],an[~k],o[~k]);return nd.gaussian_filter1d(o,2.5,mode='wrap')
NX_=HX-(HNN*[1,0,1])*(.012*sm(1.318,1.296,H0[:,1]))[:,None];NX_=(NX_-np.outer(.018*sm(1.29,1.37,NX_[:,1]),[0,1,0]))[~tm]      # (the neck as it will be: shorter, and slimmer under the shirt)
r0=neckring(SK_,1.303);r1=np.minimum(neckring(HX[~tm],1.318),r0);print('ring',np.round(r0[::8],3),np.round(r1[::8],3));O_=np.stack([np.sin(an),0*an,np.cos(an)],1);R_=[]
g_,Lp=loop(V1,T0,lambda v:(v[:,1]>1.22)&(np.hypot(v[:,0],v[:,2])<NR+.040),np.array([0,1.28,.0]),48,3);Lr=np.hypot(Lp[:,0],Lp[:,2]);ny=[neckring(NX_,y,0.)-.0015 for y in(1.305,1.320,1.335)]
for q,up,l in((0,-.0165,.0030),(0,-.0140,.0075),(.02,-.0040,.0088),(.30,.0050,.0085),(.66,.0085,.0075),(.86,.0070,.0050),(.97,.0010,.0020),(1.03,-.0080,-.0010),(1.,-.0130,-.0320)):
    y_=Lp[:,1]+up;rn_=np.where(y_<1.320,ny[0]+(ny[1]-ny[0])*np.clip((y_-1.305)/.015,0,1),ny[1]+(ny[2]-ny[1])*np.clip((y_-1.320)/.015,0,1));rn_=np.minimum(rn_,Lr);R_.append(NC*[1,0,1]+O_*(Lr*(1-q)+rn_*q+l)[:,None]+np.stack([0*an,y_,0*an],1))
kvb,kvt=grid(np.stack(R_),True);kvt=kvt if (normals(kvb,kvt)*(kvb-NC*[1,0,1])*[1,0,1])[48:96].sum()>0 else kvt[:,::-1];ku=np.stack([np.tile(np.linspace(0,1,48,endpoint=False),9),np.repeat(np.linspace(0,1,9),48)],1);ku[:,0]=np.where(ku[:,0]>.5,1-ku[:,0],ku[:,0])*2;b.parts.append(Part('collar',kvb,kvt,at.uv('collar',ku),W=(lambda k:weights(len(kvb),neck=.35*k,chest=1-.35*k))(sm(1.28,1.32,kvb[:,1]))))
x_,y_,w_,h_=at.F['collar'];rb=np.cos(np.arange(w_)*2*np.pi*50/(w_-12))[None].repeat(h_,0);A[y_:y_+h_,x_:x_+w_]=BLK*.92*(1.02+.12*rb)[...,None];R[y_:y_+h_,x_:x_+w_]=[1,.75,0];at.relief(at.F['collar'],rb*1.2,.8)
# ---------- work trousers, turned up over the boots; as with contestant 8 they hang from a high waist
LX=lambda y:ip(y,[.0,.3,.6,.75],[.092,.092,.092,.092]);LZ=lambda y:ip(y,[.0,b.P['footL'][1],b.P['shinL'][1],b.P['legL'][1]],[-.022,-.026,.008,.012]);SZ[:]=[1.24,1.06,1.16]
g=Field([-.25,.015,-.18],[.25,.92,.25],.0074);D0=g.of(UV_,UT,1);X=g.pts();m=mir(X);y=X[...,1];cy=np.hypot(m[...,0]-LX(y),(m[...,2]-LZ(y))*.96)-ip(y,[0,.06,.25,.45,.62,.70],[.079,.079,.085,.094,.102,.103]);cy=np.where(y<.83,cy+.5*np.clip(y-.70,0,1),.2);DU=trunk_(y,X)-ip(y,[.70,.80,.84,.90],[.005,.012,.0165,.0170])+.55*np.clip(.745-y,0,1);S=smin(DU,cy,.050);S=np.maximum(S,np.where(y<.650,.006-m[...,0],-1));S=nd.gaussian_filter(S,.8);V0t,Q_=nets(g,S);T0t=tri(Q_);V0t=relax(V0t,T0t,8,F=(g,S,0.));V0t,T0t,_=clip(V0t,T0t,np.maximum(V0t[:,1]-WB,.050+.26*np.clip(V0t[:,2]+.030,0,.08)-V0t[:,1]));V0t,T0t=whole(V0t,T0t);pin=sm(.800,.835,V0t[:,1]);print('trousers',len(V0t),len(T0t));LV=fg.warp(B0,arm,leg)*[1.12,1,1];lk_=(leg>.5)&(B0[:,1]<.66);qT=BT[lk_[BT].all(1)&(bm!=6)&(bm!=7)]
V1t=hung('trousers',V0t,T0t,(np.concatenate([UV_,LV]),np.concatenate([UT[UV_[UT][...,1].mean(1)>.745],qT+len(UV_)])),pin,34,ip(V0t[:,1],[.10,.22,.60,.72],[.006,.044,.050,.050])*(1-pin),stiff=13,bend=4,quality=5);k=.85*sm(.135,.055,V0t[:,1])[:,None];V1t=V1t*(1-k)+V0t*k;V1t=relax(V1t,T0t,2,.4);Nt=normals(V1t,T0t);cav=cavity(V1t,T0t);Wt=worn(V1t,T0t,np.zeros(len(V1t)));o=[];ps=np.stack([V0t[:,2]-LZ(V0t[:,1]),abs(V0t[:,0])-LX(V0t[:,1])],1)
for s1,v,t,(n,w,c_,p_,r0) in pieces(V1t,T0t,[V0t[:,0]],(Nt,Wt,cav,ps,V0t)):
    for s2,v2,t2_,(n,w2,c2_,p2_,r2) in pieces(v,t,[p_[:,0]],(n,w,c_,p_,r0)):pp=abs(np.arctan2(p2_[:,0],p2_[:,1]))*(-1 if s2[0]<0 else 1);o.append((v2,t2_,n,at.uv('legR' if s1[0]<0 else 'legL',np.stack([pp/(2*np.pi)+.5,(.890-r2[:,1])/(.890-.034)],1)),w2,c2_))
V3,T3,U3,N3,W3,c3=sew(o);CV=raster(U3[T3]*N,c3[T3][...,None],N,fill=0.)[...,0];V4,T4,N4,U4,W4=hem(V3,T3,N3,U3,W3,lambda v:v[:,1]<.2,.004,.014);cloth('trousers',V4,T4,N4,U4,W4,.055)
for n_ in('legL','legR'):
    tw=dyed(n_,PANT,.82,CV,.08);at.relief(at.F[n_],tw*.8,.35);sewn(n_,[[[.985,.05],[.985,.99]]],stitch=-4,dark=.30);sewn(n_,[[[.50,.10],[.50,.99]]],stitch=4,dark=.26);sewn(n_,[[[.66,.075],[.60,.13],[.52,.185]]],stitch=-4,dark=.42,w=2.)
    sewn(n_,[[[.38,.36],[.62,.36],[.62,.53],[.38,.53],[.38,.36]]],stitch=-3,dark=.42,w=2.);sewn(n_,[[[.37,.405],[.63,.405]]],stitch=-3,dark=.46,w=2.4);sewn(n_,[[[.70,.52],[.98,.52]],[[.70,.70],[.98,.70]],[[.02,.52],[.10,.52]],[[.02,.70],[.10,.70]]],stitch=-3,dark=.30)      # pockets on the thigh, double knees
dyed('turnup',PANT*1.05,.82,CV*0,.09);sewn('turnup',[[[0,.14],[1,.14]],[[0,.86],[1,.86]]],dark=.16,relief=1.2,stitch=-.5,step=6)
onL=Lying(V1t,Nt);wearL=lambda V:near(V,V1t,Wt,6);RS_=[[.02,-.010],[-.05,-.002],[-.055,.0025],[.02,.0050],[.5,.0054],[.96,.0050],[1.,.0036],[1.004,-.001]]
def rim(pick,c,w,field,u0,u1,up,n=56,sec=RS_):
    g_,Lw=loop(V1t,T0t,pick,np.array(c),n,3);Lw=np.concatenate([Lw,Lw[:3]]);q,nn_=onL.at(Lw);d=np.gradient(q,axis=0);sd=1 if (np.cross(d,nn_)[:,1]).mean()*up>0 else -1;edge(field,onL,wearL,Lw,w,sec,field,u0,u1,sd,.8);return Lw
for s in(1,-1):rim(lambda v:(v[:,1]<.12)&(v[:,0]*s>0),[s*LX(.06),.06,LZ(.06)],.036,'turnup',.01 if s>0 else .51,.49 if s>0 else .99,1,30)
film('shoes',[6],'shoe',wfoot,.36);film('shoes',[7],'sole',wfoot,.26);film('socks',[5],'sock',wfoot,.5)
# ---------- the tool belt: tan leather over the edge of the trousers, a pouch with tools on his right, a roll of silver tape on his left, a radio behind
x_,y_,w_,h_=at.F['waist'];v,u=np.mgrid[0:h_,0:w_].astype(np.float32);kl=1+.12*noise(rng,h_,w_,60,40)+.07*noise(rng,h_,w_,6,6)-.45*sm(7,1,np.minimum(v,h_-v))+.32*((abs(np.minimum(v,h_-v)-12)<1.5)*(u%11<7));A[y_:y_+h_,x_:x_+w_]=np.clip(TAN*kl[...,None],0,1);R[y_:y_+h_,x_:x_+w_]=[1,.45,0];at.relief(at.F['waist'],3*sm(2,8,np.minimum(v,h_-v))-2*sm(3,0,abs(np.minimum(v,h_-v)-12)),.6)
x_,y_,w_,h_=at.F['pouch'];v,u=np.mgrid[0:h_,0:w_].astype(np.float32);q=np.minimum(np.minimum(v,h_-v),np.minimum(u,w_-u));kl=1+.14*noise(rng,h_,w_,40,40)+.07*noise(rng,h_,w_,6,6)-.45*sm(7,1,q)+.32*((abs(q-12)<1.5)*((u+v)%11<7));A[y_:y_+h_,x_:x_+w_]=np.clip(TAN*.92*kl[...,None],0,1);R[y_:y_+h_,x_:x_+w_]=[1,.5,0];at.relief(at.F['pouch'],3*sm(2,8,q)-2*sm(3,0,abs(q-12)),.6)
x_,y_,w_,h_=at.F['tape'];v=np.arange(h_)[:,None];A[y_:y_+h_,x_:x_+w_]=.56*np.ones((h_,w_,1))*np.array([.98,1.,1.04])*(1+.10*noise(rng,h_,w_,30,4)+.05*np.sin(v*1.1))[...,None];R[y_:y_+h_,x_:x_+w_]=[1,.42,.25]
WY=.850;ring=[];cenb=np.array([0,WY,.040])
for a in np.linspace(-np.pi,np.pi,72,endpoint=False):d=np.array([np.sin(a),0,np.cos(a)]);k=(abs(V1t[:,1]-WY)<.022);r=V1t[k]-cenb;c0=r@d;s_=c0/np.linalg.norm(r[:,[0,2]],axis=1);ring.append(cenb+d*np.max(c0*(s_>.985)))
ring=np.array(ring)
for _ in range(3):ring=.5*ring+.25*(np.roll(ring,1,0)+np.roll(ring,-1,0))
an_=np.linspace(-np.pi,np.pi,72,endpoint=False);ring[:,1]=WY-.010*np.cos(an_)-.012*abs(np.sin(an_))                                                    # it hangs a little
Ob=(ring-cenb)*[1,0,1];Ob/=np.linalg.norm(Ob,axis=1,keepdims=True);wB_=lambda V:near(V,V1t,Wt,8);bv,bt,bu=band(ring,Ob,np.tile([0,1.,0],(72,1)),[[-.004,-.0265],[.0050,-.0275],[.0082,-.0250],[.0090,0],[.0082,.0250],[.0050,.0275],[-.004,.0265]],True);b.parts.append(simplify(Part('waist',bv,bt,at.uv('waist',np.stack([.01+.98*bu[:,0],bu[:,1]],1)),W=wB_(bv)),.8))
def hip(a):i=np.argmin(abs(an_-a));c=ring[i];n=Ob[i];t=np.cross([0,1.,0],n);return c,n,t/np.linalg.norm(t)
def box(c,ex,ey,ez,w,h,d,uv,bul=.0,taper=0.,edge_=None,name='pouch',r=.18):
    """a soft box: rings of a rounded rectangle from the back to the bulging front"""
    q=np.linspace(0,2*np.pi,20,endpoint=False);cx=np.sign(np.cos(q))*abs(np.cos(q))**(2*r+.12);cy_=np.sign(np.sin(q))*abs(np.sin(q))**(2*r+.12);R_=[]
    for g_,z in((.02,-.5),(1.,-.5),(1.,.15),(.96,.42),(.84,.5),(.45,.5+bul),(.02,.5+bul*1.2)):R_.append(c+ex*(cx*(1-taper*cy_*-.5)*w/2*g_)[:,None]+ey*(cy_*h/2*g_)[:,None]+ez*z*d)
    V,T=grid(np.stack(R_),True);T=T if (normals(V,T)*(V-c)).sum()>0 else T[:,::-1];U=at.uv(uv,np.stack([((V-c)@ex)/w+.5,.5-((V-c)@ey)/h],1)) if uv in('pouch','card') else np.repeat([cc(uv)],len(V),0);return V,T,U
wp=lambda c:(lambda V:np.repeat(wB_(np.asarray(c)[None]),len(V),0));UP=np.array([0,1.,0])
c,n,t=hip(-1.62);PC_=c+n*.0290-UP*.062;w1=wp(c)
V,T,U=box(PC_,t,UP,n,.098,.128,.044,'pouch',.10,.10);b.parts.append(Part('pouch',V,T,U,W=w1(V)));V,T,U=box(PC_+n*.0275-UP*.022,t,UP,n,.072,.074,.018,'pouch',.10);b.parts.append(Part('pouch',V,T,U,W=w1(V)))      # a big pocket, a small one on it
for dx,hd_,uv,l_ in((-.030,'wood','steel',.052),(.000,'red','red',.046),(.026,'dark','steel',.034)):                                                     # hammer, screwdriver, pliers look out of it
    q=PC_+t*dx+UP*.050;V,T=tube([q,q+UP*l_*.6,q+UP*l_],[(.0068,.0068),(.0074,.0074),(.0060,.0060)],8,(True,True),up=tuple(n));b.add('pouch',(V,T),cc(hd_),w1)
    if hd_=='wood':V,T=tube([q+UP*l_-t*.020,q+UP*(l_+.002)-t*.004,q+UP*(l_+.002)+t*.012,q+UP*(l_-.004)+t*.026],[(.0085,.0085),(.0090,.0090),(.0070,.0080),(.0020,.0060)],8,(True,True),up=tuple(n));b.add('pouch',(V,T),cc('steel'),w1)
c,n,t=hip(1.50);w2=wp(c);TC_=c+n*.0325-UP*.078;q=np.linspace(0,2*np.pi,26,endpoint=False);e=np.cos(q)[:,None]*t+np.sin(q)[:,None]*UP;R_=np.stack([TC_+e*r+n*z for r,z in((.0365,-.0225),(.0560,-.0235),(.0575,-.0215),(.0575,.0215),(.0560,.0235),(.0365,.0225),(.0355,.0),(.0365,-.0225))]);V,T=grid(R_,True);T=T if (normals(V,T)*(V-TC_-((V-TC_)@n)[:,None]*0)).sum()>0 else T[:,::-1];ri=np.repeat(np.arange(8),26);U=at.uv('tape',np.stack([np.tile(np.linspace(0,1,26,endpoint=False),8),ri/7.],1));U=np.where(((ri>=6)|(ri==0))[:,None],[cc('core')],U);b.parts.append(Part('tape',V,T,U,W=w2(V)))
P_=np.stack([c+n*.010+UP*.020,c+n*.013-UP*.012,c+n*.011-UP*.040,TC_+UP*.034-n*.026,TC_+UP*.0335+n*.0,TC_+UP*.034+n*.026,c+n*.036-UP*.018+UP*.010,c+n*.014+UP*.018]);P_=smooth(P_,20);d=np.gradient(P_,axis=0);nn=np.cross(t,d);nn/=np.linalg.norm(nn,axis=1,keepdims=True);V,T,U=strip(P_,nn,.016,.0030);b.parts.append(Part('strap',V,T,np.repeat([cc('dark')],len(V),0),W=w2(V)))      # the loop it hangs from
c,n,t=hip(2.62);w3=wp(c);RC_=c+n*.0260+UP*.010;V,T,U=box(RC_,t,UP,n,.056,.104,.032,'dark',.06);b.parts.append(Part('radio',V,T,U,W=w3(V)));V,T=tube([RC_+UP*.050-t*.016,RC_+UP*.120-t*.016],[(.0055,.0055),(.0040,.0040)],8,(True,True),up=tuple(n));b.add('radio',(V,T),cc('dark'),w3);V,T=tube([RC_+UP*.050+t*.012,RC_+UP*.062+t*.012],[(.0060,.0060)]*2,8,(True,True),up=tuple(n));b.add('radio',(V,T),cc('steel'),w3);b.add('radio',ball(RC_+UP*.036+n*.018+t*.014,[.0032]*3,6),cc('led'),w3)
c=ring[36]+Ob[36]*.011;V,T,U=box(c,np.array([1.,0,0]),UP,np.array([0,0,1.]),.050,.044,.0060,'steel',.0,r=.10);b.parts.append(Part('brass',V,T,U,W=wp(c)(V)));V,T,U=box(c+[0,0,.0022],np.array([1.,0,0]),UP,np.array([0,0,1.]),.030,.026,.0050,'dark',.0,r=.10);b.parts.append(Part('brass',V,T,U,W=wp(c)(V)))
# ---------- the pass on its strap
def crewcard(d,w,h):
    d.rectangle([0,0,w,h*.30],fill=(38,38,44));d.text((w*.5,h*.155),'CREW',font=font(int(w*.30)),fill=(240,234,220),anchor='mm');d.rectangle([w*.10,h*.36,w*.52,h*.78],fill=(150,160,172));d.ellipse([w*.19,h*.43,w*.43,h*.60],fill=(196,150,126));d.pieslice([w*.10,h*.58,w*.52,h*1.02],180,360,fill=(52,52,60));d.rectangle([w*.17,h*.41,w*.45,h*.48],fill=(38,38,44));d.rectangle([w*.10,h*.78,w*.52,h],fill=(236,230,216))
    for i,l in enumerate((.32,.22,.30,.24)):d.rectangle([w*.58,h*(.40+.085*i),w*(.58+l),h*(.43+.085*i)],fill=(120,118,114))
    for i in range(26):
        if (i*5)%7!=2:d.rectangle([w*(.10+.030*i),h*.85,w*(.10+.030*i+.012+.008*(i%3)),h*.95],fill=(40,40,46))
x_,y_,w_,h_=at.F['card'];im=Image.new('RGB',(w_*3,h_*3),(236,230,216));crewcard(ImageDraw.Draw(im),w_*3,h_*3);A[y_:y_+h_,x_:x_+w_]=np.asarray(im.resize((w_,h_),Image.LANCZOS)).astype(np.float32)/255;R[y_:y_+h_,x_:x_+w_]=[1,.5,0]
x_,y_,w_,h_=at.F['strap'];u_=np.arange(w_)[None];v=np.arange(h_)[:,None];A[y_:y_+h_,x_:x_+w_]=(.40,.41,.43);A[y_:y_+h_,x_:x_+w_]*=(1+.10*np.sin((u_+v)*1.6)-.45*(np.minimum(v,h_-1-v)<5))[...,None];R[y_:y_+h_,x_:x_+w_]=[1,.70,0];im=Image.new('L',(w_,h_),0);dd=ImageDraw.Draw(im)
for i in range(6):dd.text((100+i*200,h_/2),'CREW',font=font(34),fill=255,anchor='mm')
A[y_:y_+h_,x_:x_+w_]+=(np.asarray(im).astype(np.float32)/255)[...,None]*(np.array([.90,.88,.82])-A[y_:y_+h_,x_:x_+w_]);YC=1.058
half=[f3(.004,YC+.010),f3(.030,1.105),f3(.058,1.165),f3(.078,1.215),f3(.088,1.245)]+[[.100,1.288,-.004],[.084,1.304,-.050],[.044,1.306,-.080],[0,1.305,-.090]];P_=smooth(half+[[-q[0],q[1],q[2]] for q in half[::-1][1:]],64)
for _ in range(3):P_,n=onT.at(P_,.0055,12);P_[1:-1]=.5*P_[1:-1]+.25*(P_[:-2]+P_[2:])
P_,n=onT.at(P_,.0036,12);n=nd.gaussian_filter1d(n,1.5,axis=0,mode='nearest');V,T,U=strip(P_,n,.0140,.0020);b.parts.append(simplify(Part('strap',V,T,at.uv('strap',np.stack([U[:,0],U[:,1]],1)),W=wearT(V)),.75))
c0,n0_=fr.at([[0,YC-.052]],.0100);c0,n0_=c0[0],n0_[0];ey_=UP-n0_*n0_[1];ey_/=np.linalg.norm(ey_);ex_=np.cross(ey_,n0_);wc=lambda V:np.repeat(wearT(c0[None]),len(V),0);V,T,U=box(c0,ex_,ey_,n0_,.064,.088,.0030,'card',0,r=.02);b.parts.append(Part('pass',V,T,U,W=wc(V)));V,T=ball(c0+ey_*.051+n0_*.001,[.0062,.0088,.0032],8);b.add('pass',(V,T),cc('steel'),wc)
# ---------- brown hair, cut short: what the cap leaves of it
skT=ht[(hm==0)&(lab!=0)];ax,hy_,hz_=abs(H0[:,0]),H0[:,1],H0[:,2];n1=normals(HX,ht);strand_field(at,'hair',((.13,.080,.054),(.25,.165,.110),(.42,.29,.20)),rng,.50,.55,.7,.55);hn=0;br=np.random.default_rng(12)
def hair(U,k,wide=.18):x=(k*.381966)%1*(1-wide);return at.uv('hair',np.stack([x+wide*U[:,0],.015+.97*U[:,1]],1),2)
hf=Field([-.17,1.32,-.15],[.17,1.82,.24],.0065);q=HX.copy();k=(q[:,1]>1.462)&(q[:,1]<1.562)&(q[:,2]<.050);q[k,0]=np.clip(q[k,0],-.0800,.0800);HF=hf.of(q,skT,1)     # (the head without its ears)
line=1.632-.066*sm(.056,.086,ax)+.011*sm(.060,.076,ax)*sm(.040,.066,hz_)-.020*sm(.10,.05,hz_)-.125*sm(-.005,-.040,hz_);k=sm(-.004,.010,hy_-line)*(1-sm(.080,.088,ax)*sm(1.575,1.555,hy_))*(~tm);kk=(k[ht]>.02).any(1)&(hm==0)&(lab!=0);q_,i=np.unique(ht[kk],return_inverse=True);b.parts.append(simplify(Part('cap',HX[q_]+n1[q_]*(.0060*k[q_]-.0010)[:,None],i.reshape(-1,3),at.uv('hair',np.c_[np.clip(H0[q_,0]*4+.5,0,1),np.clip(.62-H0[q_,2]*2.5,0,1)]),W=hw(q_)),.4))
def lock_(pts,lift,w,th_,n=9,tip=.10):
    global hn;P_=smooth(pts,n);S_=onto(hf,HF,P_,.004);P_=S_+hf.grad(HF,S_)*(ip(np.linspace(0,1,n),np.linspace(0,1,len(lift)),lift)-.004)[:,None];V,T,U=tress(P_,w,th_,n,7,seed=hn,out=(0,1.55,.0),taper=(.6,tip),ridges=2,groove=.08);b.parts.append(simplify(Part('lock',V,T,hair(U,hn,.16),W=hw(V)),.5));hn+=1
CY=lambda X_:1.606+.56*(X_[...,2]-.115)                                                                    # the lower edge of the cap, a slope from the brow to the nape
LW,LH=np.array((.0075,.0115,.0110,.0055)),np.array((.0040,.0065,.0062,.0028))
for s in(1,-1):
    for z0,y1,z1 in((.068,1.538,.062),(.056,1.528,.052),(.042,1.531,.032),(.026,1.532,.012),(.008,1.526,-.012),(-.010,1.506,-.028)):y0=CY(np.array([0,0,z0]))+.006;lock_([[s*.088,y0,z0],[s*.090,(y0+y1)/2,(z0+z1)/2],[s*.088,y1,z1]],(.0015,.0070,.0050),LW,LH*.85)      # over and before the ears
for i,a in enumerate(np.linspace(-1.35,1.35,13)):
    for y0,y1,l_ in((1.506,1.456,.0075),(1.484,1.430,.0070)):y0=min(y0,CY(np.array([0,0,-.072*np.cos(a)-.004]))+.006);lock_([[.082*np.sin(a),y0,-.072*np.cos(a)-.004],[.082*np.sin(a),(y0+y1)/2,-.072*np.cos(a)-.004],[.074*np.sin(a+.06),y1+br.normal()*.004,-.062*np.cos(a+.06)-.004]],(.0015,l_+.001*(i%2),l_*.75),LW*1.1,LH)
for x_,dx,l_ in((-.020,-.006,.026),(-.007,.004,.031),(.007,-.003,.028),(.020,.007,.024)):lock_([[x_*.8,1.663,.116],[x_,1.646,.136],[x_+dx,1.648-l_,.148]],(.0060,.0120,.0165),LW*1.05,LH*1.1)      # a tuft in the little window
# ---------- the cap, back to front: the peak behind, over the brow the strap and the little window with hair in it
g=Field([-.17,1.42,-.17],[.17,1.84,.21],.0066);X=g.pts();DC=hf.at(HF,X.reshape(-1,3)).reshape(X.shape[:-1]);DC=np.where((abs(X[...,0])>.165)|(X[...,2]<-.145)|(X[...,2]>.20),.09,DC);y=X[...,1];top_y=HX[~tm][:,1].max();lift=.0135+.0100*sm(1.60,1.70,y)+.004*sm(.02,-.08,X[...,2]);S=nd.gaussian_filter(DC-lift,1.6);cs,cq=nets(g,S);ct=tri(cq);cs=relax(cs,ct,14,F=(g,S,0.))
win=np.where(cs[:,2]>.04,.030*np.sqrt(np.clip(1-(cs[:,0]/.036)**2,0,1))-(cs[:,1]-CY(cs)-.010),-1.);win=np.where(abs(cs[:,0])<.036,np.minimum(win,.02),-1.);cs,ct,_=clip(cs,ct,np.maximum(CY(cs)-cs[:,1],win));cs,ct=whole(cs,ct);C0=np.array([0,1.60,.015]);r_=cs-C0;el=np.arctan2(r_[:,1]+.02,np.hypot(r_[:,0],r_[:,2]));az=np.arctan2(r_[:,0],r_[:,2]);q=np.clip((np.pi/2-el)/(np.pi/2+.35),0,1)
pan=.0014*abs(np.cos(3*az))**14*sm(.10,.25,q);nc_=normals(cs,ct);cs=cs-nc_*pan[:,None];nc_=normals(cs,ct);U=at.uv('crown',np.stack([.5+.49*q*np.sin(az),.5+.49*q*np.cos(az)],1));cv_=cavity(cs,ct);CV=raster(U[ct]*N,cv_[ct][...,None],N,fill=0.)[...,0];hc=hem(cs,ct,nc_,U,hw(cs),lambda v:np.ones(len(v),bool),.0030,.012);cloth('crown',hc[0],hc[1],hc[2],hc[3],hc[4],.13);CAPC=np.array([.100,.100,.115]);tw=dyed('crown',CAPC,.84,CV,.08);at.relief(at.F['crown'],tw*.6,.35)
sewn('crown',[[[.5+.03*np.sin(a),.5+.03*np.cos(a)],[.5+.25*np.sin(a),.5+.25*np.cos(a)],[.5+.485*np.sin(a),.5+.485*np.cos(a)]] for a in(np.arange(6)+.5)*np.pi/3],stitch=4,step=5,dark=.36,relief=2.4)
i=np.argmax(cs[:,1]);V,T=ball(cs[i]*[0,1,1]+[0,.0010,0],[.0090,.0048,.0090],10);b.add('crown',(V,T),at.uv('peak',np.full((len(V),2),.5)),hw)
dyed('peak',CAPC*.95,.80,CV*0,.05);sewn('peak',[[[.0,v_],[1,v_]] for v_ in(.24,.36,.48,.60)],dark=.0,relief=0.,stitch=-.5,step=6)
onC=Lying(cs,nc_);q=np.linspace(-1,1,17);ye=np.sort(cs[(abs(abs(cs[:,0])-.041)<.005)&(cs[:,2]>.04)][:,1])[:6].mean()+.0085;zz=np.linspace(.20,.05,200);P_=[]
for x_ in .047*q:y_=ye+.0035*(1-(x_/.047)**2);F_=hf.at(HF,np.stack([0*zz+x_,0*zz+y_,zz],1));j=np.argmax(F_<.0165);P_.append([x_,y_,zz[j]])
P_=nd.gaussian_filter1d(np.array(P_),1.5,axis=0,mode='nearest');n=hf.grad(HF,P_);V,T,U=strip(P_,n,.0150,.0030);b.parts.append(Part('peak',V,T,at.uv('peak',np.stack([U[:,0],.70+.25*U[:,1]],1)),W=hw(V)));k=len(P_)//2;V,T,U=box(P_[k]+n[k]*.0022,np.array([1.,0,0]),np.cross(n[k],[1.,0,0]),n[k],.012,.018,.0035,'steel',0,name='x');b.parts.append(Part('brass',V,T,U,W=hw(V)))      # the strap with its slide
a=np.linspace(-1.12,1.12,25);bp=np.stack([.088*np.sin(a),0*a,.012-.108*np.cos(a)],1);bp[:,1]=CY(bp)+.004;bp=onto(hf,HF,bp,.0165);bp[:,1]=CY(bp)+.0035;w_=np.clip(1-abs(a/1.12)**3,0,1)**.75;out_=np.stack([.42*np.sin(a),0*a-.40,-np.cos(a)],1);out_/=np.linalg.norm(out_,axis=1,keepdims=True);rows=[]
for r_,dy in((-.10,0.),(.25,.0010),(.55,.0010),(.82,-.0010),(1.,-.0045),(1.015,-.0070),(1.,-.0092),(.80,-.0062),(.50,-.0042),(.20,-.0040),(-.10,-.0045)):rows.append(bp+out_*(.072*r_*w_)[:,None]+np.stack([0*a,dy*(.4+.6*w_)-.016*(r_*w_)*(a/1.12)**2*np.clip(r_,0,1),0*a],1))
V,T=grid(np.array(rows));T=T if normals(V,T)[30:70,1].mean()>0 else T[:,::-1];b.parts.append(simplify(Part('peak',V,T,at.uv('peak',np.stack([np.tile((a/1.12+1)/2,len(rows)),np.repeat(np.linspace(0,1,len(rows)),25)*.66],1)),W=hw(V)),.8))
# the skin of his nape goes on down into the collar, or one would look through behind it
hp_=[q for q in b.parts if q.name=='head'][0];_,Lq=loop(hp_.V,hp_.T,lambda v:(v[:,1]>1.22)&(v[:,1]<1.40)&(np.hypot(v[:,0],v[:,2])<.13),np.array([0,1.30,.0]),48,1);od_=Lq*[1,0,1]/np.linalg.norm(Lq[:,[0,2]],axis=1)[:,None];print('nape',np.round(Lq[::8],3).tolist())
kv_,kt_=grid(np.stack([Lq+[0,.0015,0]-od_*.0004,Lq*[1,0,1]+od_*.002+np.outer(np.minimum(Lq[:,1]-.004,1.310),[0,1,0]),Lq*[1,0,1]+od_*.006+np.outer(np.minimum(Lq[:,1]-.008,1.285),[0,1,0])]),True);kt_=kt_ if (normals(kv_,kt_)*kv_*[1,0,1]).sum()>0 else kt_[:,::-1];q_,i=np.unique(kt_[(kv_[kt_][...,2]<.012).all(1)],return_inverse=True);kv_=kv_[q_];kt_=i.reshape(-1,3);b.parts.append(Part('ankle',kv_,kt_,np.repeat([cc('skin')],len(kv_),0),W=(lambda k:weights(len(kv_),neck=k,chest=1-k))(sm(1.27,1.36,kv_[:,1]))))
HDN=('ankle','head','eyeL','eyeR','lash','brow','lock','cap','crown','peak');NK=.018                                 # a short, strong neck
for q in b.parts:
    if q.name in HDN or (q.name=='brass' and q.V[:,1].min()>1.4):q.V=q.V-np.outer(NK*sm(1.29,1.37,q.V[:,1]),[0,1,0])
for k in('head','eyeL','eyeR'):b.P[k]=b.P[k]-[0,NK,0]
b.P['neck']=b.P['neck']-[0,.006,0];finish(S_,.985)
