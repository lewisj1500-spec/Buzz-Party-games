#!/usr/bin/env python3
"""Reads what tools/motion.mjs wrote and lists what jolts: python3 tools/motion.py file.jsonl [--cam] [--cast] [--from s] [--to s]
Camera: every shot and every move, also when the camera is set anew for every picture without world.pan. HARD: from standing still it goes off at full speed, or stops dead, or its speed jumps on the way (a slow move that begins or ends with the cut is neither). FAST: more than 1.6 picture heights a second (without blur that is a slide show). OFF: cut away from while it is still quick. SHORT: a shot under 1.2 s. JUMP: a cut to nearly the same picture of the same people. BROKEN: a move that was cut off by another and jolts.
Cast: a hand, head, hip or foot whose speed changes by more than a body can within one picture, while it is on screen and no cut hides it; and whoever is somewhere else from one picture to the next."""
import json,sys,math
from collections import Counter,defaultdict
a=sys.argv; f=a[1]; fr=float(a[a.index('--from')+1]) if '--from' in a else -1e18; to=float(a[a.index('--to')+1]) if '--to' in a else 1e18; both='--cam' not in a and '--cast' not in a
R=[json.loads(l) for l in open(f) if l.strip()]; t0=R[0]['t']
for r in R: r['t']-=t0
R=[r for r in R if fr<=r['t']<=to]
def dirv(c):
    d=[c[3]-c[0],c[4]-c[1],c[5]-c[2]]; n=math.sqrt(sum(x*x for x in d)) or 1; return [x/n for x in d]
def ang(u,v): return math.degrees(math.acos(max(-1,min(1,sum(x*y for x,y in zip(u,v))))))
cut=[True]*len(R); vel=[0]*len(R); D=[dirv(r['c']) for r in R]
for i in range(1,len(R)):
    p,q=R[i-1],R[i]; dt=max(1e-3,q['t']-p['t']); dp=math.dist(p['c'][:3],q['c'][:3]); an=ang(D[i-1],D[i]); look=math.dist(q['c'][:3],q['c'][3:6])
    vel[i]=((an+math.degrees(dp/max(2,look)))/q['c'][6] + abs(math.log(q['c'][6]/p['c'][6])))/max(dt,1/70)
for i in range(1,len(R)): # a cut: one picture leaps and its neighbours don't. Whoever moves the camera, and also between two pictures of one whip
    p,q=R[i-1],R[i]; near=max(vel[i-1] if i>1 else 0,vel[i+1] if i+1<len(R) else 0); cut[i]=q['w']!=p['w'] or q['f']!=p['f'] or vel[i]>0.6+3*near or (vel[i]>8 and q['p']!=p['p'] and vel[i]>2*near)
def seen(r): return set(n for n,o in r['a'].items() if o[2])
if both or '--cam' in a:
    C=[i for i in range(len(R)) if cut[i]]; print(f"{R[-1]['t']-R[0]['t']:.0f} s, {len(C)} shots"); C.append(len(R)); short=Counter(); n=Counter()
    for x,y in zip(C,C[1:]):
        r=R[x]; secs=(R[y-1]['t']-r['t']); tags=[]
        if r['f'] or (not x and secs<0.3): continue
        if x and not R[x-1]['f'] and R[x-1]['w']==r['w']:
            p=R[x-1]['c']; q=r['c']
            if math.dist(p[:3],q[:3])<0.6 and ang(D[x-1],D[x])<0.35*q[6] and 0.75<p[6]/q[6]<1.33 and (seen(R[x-1])&seen(r) or not seen(r)): tags.append('JUMP')
        if secs<1.18 and y<len(R): tags.append('SHORT')
        moves=[]; i=x+1
        while i<y:
            if vel[i]>0.012:
                j=i
                while j<y and vel[j]>0.012: j+=1
                stood=i>x+1; stands=j<y; pans=[R[k]['p'] for k in range(i,j)]; top=max(vel[i:j]); up=max([vel[k]-vel[k-1] for k in range(i+1,j)]+[vel[i] if stood else 0]); dn=max([vel[k-1]-vel[k] for k in range(i+1,j)]+[vel[j-1] if stands else 0]); s=R[j-1]['t']-R[i-1]['t']; m=[]
                first=vel[i] if stood else 0; last=vel[j-1] if stands else 0
                if first>0.12 or up>0.25: m.append('HARD start %.2f'%max(first,up))
                if last>0.12 or dn>0.25: m.append('HARD stop %.2f'%max(last,dn))
                if top>1.6: m.append('FAST %.1f'%top)
                if not stands and vel[j-1]>0.6 and y<len(R) and not R[y]['f']: m.append('OFF %.1f'%vel[j-1])
                if len(set(q for q in pans if q))>1 and max(up,dn)>0.12: m.append('BROKEN')
                moves.append((R[i]['t'],s,ang(D[i-1],D[j-1]),R[j-1]['c'][6]-R[i-1]['c'][6],m)); i=j
            i+=1
        for g in tags: n[g]+=1
        for mv in moves:
            for g in mv[4]: n[' '.join(g.split()[:1 if g[0]!='H' else 2])]+=1
        if tags or any(mv[4] for mv in moves): print(f"{r['t']:7.1f} {r['r']:9} shot {secs:4.1f}s {' '.join(tags)} "+' | '.join(f"+{mv[0]-r['t']:.1f}s move {mv[1]:.2f}s {mv[2]:.0f}deg fov{mv[3]:+.0f} {', '.join(mv[4])}" for mv in moves if mv[4]))
    print(dict(n))
if both or '--cast' in a:
    N=['head','hips','handL','handR','footL','footR','elbowL','elbowR','kneeL','kneeR','nose','fingersL','fingersR']; LIM=dict(head=3.0,hips=2.6,handL=7,handR=7,footL=5,footR=5,elbowL=5,elbowR=5,kneeL=4.5,kneeR=4.5,nose=3.6,fingersL=9,fingersR=9); hits=[]
    for i in range(2,len(R)):
        if cut[i] or cut[i-1] or R[i]['f']: continue
        d1=R[i]['t']-R[i-1]['t']; d2=R[i-1]['t']-R[i-2]['t']
        if d1<=0 or d2<=0: continue
        for who,o in R[i]['a'].items():
            p=R[i-1]['a'].get(who); q=R[i-2]['a'].get(who)
            if not o[2]: continue
            if not p:
                hits.append((R[i]['t'],R[i]['r'],who,'APPEARS',9.9,o[0],o[1],'','')); continue
            if not q or not p[2] or not q[2]: continue # came into the picture just now: nobody saw where from
            worst=None
            for k,nm in enumerate(N[:(len(o)-7)//3]):
                A,B,Cc=o[7+3*k:10+3*k],p[7+3*k:10+3*k],q[7+3*k:10+3*k]; v1=[(x-y)/d1 for x,y in zip(A,B)]; v2=[(x-y)/d2 for x,y in zip(B,Cc)]; dv=math.dist(v1,v2)/LIM[nm]
                if dv>1 and (not worst or dv>worst[1]): worst=(nm,dv,math.dist(A,B))
            if worst: hits.append((R[i]['t'],R[i]['r'],who,worst[0]+' %.0fcm'%(worst[2]*100),worst[1],o[0],o[1],p[0],p[1]))
        for who in R[i-1]['a']:
            if who not in R[i]['a'] and R[i-1]['a'][who][2]: hits.append((R[i]['t'],R[i]['r'],who,'VANISHES',9.9,R[i-1]['a'][who][0],R[i-1]['a'][who][1],'',''))
    # one event = the same person within 0.25 s
    ev=[]; last={}
    for h in hits:
        e=last.get(h[2])
        if e and h[0]-e['end']<0.25: e['end']=h[0]; e['n']+=1; e['worst']=max(e['worst'],h,key=lambda x:x[4])
        else: e=dict(end=h[0],n=1,worst=h,first=h); last[h[2]]=e; ev.append(e)
    kinds=defaultdict(list)
    for e in ev: h=e['worst']; kinds[(('vic' if h[2]=='vic' else 'crew' if h[2] in('sandra','gary') else 'guest' if h[2][0]=='g' else 'player'),h[1] if h[2]!='vic' else '',e['first'][7]+'/'+e['first'][8]+'>'+e['first'][5]+'/'+e['first'][6])].append((h[4],round(h[0],1),h[3],e['n']))
    print(len(ev),'jolts'); 
    for k,v in sorted(kinds.items(),key=lambda x:(-max(y[0] for y in x[1]) if x[0][0]!='player' else 0,-len(x[1])))[:90]: v.sort(reverse=True); print(' '.join(k),len(v),'x  worst',' '.join(f"{y[1]}s {y[2]} x{y[0]:.1f}({y[3]})" for y in v[:3]))
