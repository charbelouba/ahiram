# what 7000 years in the ground, in the sea and under the stones of Jbeil did to them: growths that are modelled onto the real bodies
import sys,json,os
from sdf import *
from scipy.spatial import cKDTree
MAT.update({'lime':('#67625a',0,.90,0,0),'limed':('#3e3a33',0,.94,0,0),'fossil':('#2a1a0e',0,.55,0,0),'quartz':('#b8b6a2',0,.16,0,0),'barn':('#a39c86',0,.78,0,0),'barnd':('#857c66',0,.82,0,0),'mussel':('#171c2c',0,.22,0,0),'weed':('#1d2a10',0,.24,0,0),'weed2':('#33300f',0,.26,0,0),'coral':('#46251f',0,.62,0,0),'corald':('#73564a',0,.66,0,0),'star':('#5e3018',0,.7,0,0),'root':('#3a281a',0,.78,0,0),'rootd':('#1e140d',0,.8,0,0),'sprout':('#4c5a1e',0,.5,0,0),'bone2':('#97855f',0,.52,0,0),'gore':('#3a0807',0,.22,0,0),'gored':('#1a0403',0,.3,0,0),'net':('#5c5138',0,.9,0,0),'fur':('#15110f',0,.72,0,0),'fur2':('#2b211a',0,.8,0,0),'linen':('#4a4230',0,.92,0,0),'irn':('#2b2724',0,.44,0,0),'plank':('#3a2c1e',0,.82,0,0),'clay':('#4e3426',0,.7,0,0),'hornd':('#2a211b',0,.36,0,0),'bronz':('#5a4320',0,.34,0,0)})
import sdf; sdf.MN=MN=list(MAT); D='/home/claude/eng/dead/'
rn=np.random.default_rng(1); un=lambda v:np.asarray(v,float)/(np.linalg.norm(v)+1e-9)
BN=['hips','spine','chest','head','jaw','armL','foreL','handL','legL','shinL','footL','armR','foreR','handR','legR','shinR','footR']; BI={b:i for i,b in enumerate(BN)}
class Body:
    def __init__(s,k,sc=1.):
        s.sc=sc; s.BI=BI if k!='dog' and k!='sea' else {b:i for i,b in enumerate(json.load(open(D+f'k{k}.json')))}
        r=lambda q,t,n:np.fromfile(D+f'k{k}_{q}.raw',t).reshape(-1,n).copy(); s.k=k; P,N,A,I,W,F=r('P','<f4',3),r('N','<f4',3),r('A','<f4',4),r('I','u1',4),r('W','<f4',4),r('X','<u4',3); P=P/sc; kind=np.round(A[:,0]).astype(int); ok=(kind<2)&(A[:,1]<.9)
        if k in('dog','sea'): ok=r('V','<f4',4)[:,3]<.5; kind*=0
        f=F[ok[F].all(1)]; a,b,c=P[f[:,0]],P[f[:,1]],P[f[:,2]]; ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2; n=70000; g=np.random.default_rng(3); i=g.choice(len(f),n,p=ar/ar.sum()); u=g.random((n,2)); u=np.where(u.sum(1,keepdims=True)>1,1-u,u); w=np.c_[1-u.sum(1),u]
        s.P=np.einsum('ij,ijk->ik',w,P[f[i]]); s.N=np.einsum('ij,ijk->ik',w,N[f[i]]); s.N/=np.linalg.norm(s.N,axis=1,keepdims=True)+1e-9; c=f[i][np.arange(n),w.argmax(1)]; s.I=I[c]; s.W=W[c]; s.top=s.I[np.arange(n),s.W.argmax(1)]; s.K=kind[c]; s.T=cKDTree(s.P)
    def at(s,p,d=None,bone=None,r=.09):   # the outermost spot of the body near p, looking along d
        m=np.array(s.T.query_ball_point(p,r),int); 
        if bone is not None: m=m[np.isin(s.top[m],[s.BI[b] for b in np.atleast_1d(bone)])]
        if not len(m): m=np.array(s.T.query(p,k=40)[1])
        if d is None: i=m[np.argmin(np.linalg.norm(s.P[m]-p,axis=1))]; d=s.N[i]
        d=un(d); q=s.P[m]-p; side=np.linalg.norm(q-np.outer(q@d,d),axis=1); near=m[side<max(.012,np.sort(side)[min(5,len(side)-1)])]; i=near[np.argmax(s.P[near]@d)]; return s.P[i].copy(),s.N[i].copy(),int(i)
    def rand(s,c,r,n,sep,d=None,bone=None,seed=0):   # n spots around c, not too close together, on the outside
        g=np.random.default_rng(seed); m=np.array(s.T.query_ball_point(c,r),int); 
        if bone is not None: m=m[np.isin(s.top[m],[s.BI[b] for b in np.atleast_1d(bone)])]
        if d is not None: m=m[s.N[m]@un(d)>.1]
        w=np.exp(-(np.linalg.norm(s.P[m]-c,axis=1)/r)**2*2.2); L=[]
        for i in g.choice(m,min(len(m),900),replace=False,p=w/w.sum()):
            if all(np.linalg.norm(s.P[i]-s.P[j])>sep for j in L): 
                q=s.P[i]+s.N[i]*.03; dd,j=s.T.query(q)
                if (q-s.P[j])@s.N[j]>.012: L.append(i)
            if len(L)>=n: break
        return [(s.P[i],s.N[i],int(i)) for i in L]
    def sd(s,X):   # distance to the skin, outside more than nothing
        d,i=s.T.query(X,k=4); w=1/(d+.002); w/=w.sum(1,keepdims=True); q=((X[:,None]-s.P[i])*s.N[i]).sum(2); return (q*w).sum(1),i[:,0]
class Grow:
    def __init__(s,k,sc=1.): s.b=Body(k,sc); s.V=[]
    def vol(s,lo,hi,h=.0026): q=S(lo,hi,h); q.an=[None]; s.V.append(q); return q
    def tag(s,v,i): v.an.append(i); v.g=min(255,len(v.an)-1)   # everything from now on hangs on this spot (None: every corner follows the skin under it)
    # ----- stone: plates with cracks between them, thicker in the middle
    def crust(s,v,c,r,th,mat=('lime','limed'),cell=.045,seed=1,bone=None,rough=.004):
        g=np.random.default_rng(seed); q=v.box_(np.array(c)-r,np.array(c)+r,.01); X,Y,Z=np.meshgrid(*[np.arange(a.start,a.stop)*v.h+v.lo[i] for i,a in enumerate(q)],indexing='ij'); P=np.stack([X,Y,Z],-1).reshape(-1,3); rr=np.linalg.norm((P-c)/r,axis=1); ok=rr<1.15; d=np.full(len(P),.05); d2,i=s.b.sd(P[ok]); 
        m=int(4.2*(np.max(r)/cell)**2)+8; C=np.array(c)+g.normal(size=(m,3))*np.array(r)*.6; e,j=cKDTree(C).query(P[ok],k=2); gap=(e[:,1]-e[:,0]); hgt=.45+.95*g.random(m); tl=g.normal(size=(m,3))*.9; pc=P[ok]-C[j[:,0]]; R=rr[ok]+.16*np.sin(P[ok][:,0]*61+seed)*np.sin(P[ok][:,1]*53)*np.sin(P[ok][:,2]*57+1)
        n1=np.sin(P[ok]@un([1,.4,.2])*170+2*np.sin(P[ok][:,1]*90))*np.sin(P[ok]@un([-.3,.8,.5])*150); n2=np.sin(P[ok][:,0]*420+np.sin(P[ok][:,2]*300)*2)*np.sin(P[ok][:,1]*390); T=(th*hgt[j[:,0]]+np.clip((pc*tl[j[:,0]]).sum(1),-th*.7,th*.7))*np.clip(1.5-R*1.3,0,1)**.5-(gap<.0055)*th*.7+rough*(n1*.22+n2*.10); dd=d2-np.where(R<1,T,-.02); dd=np.maximum(dd,-d2-.02)
        if bone is not None: dd=np.where(np.isin(s.b.top[i],[s.b.BI[b] for b in np.atleast_1d(bone)]),dd,.05)
        d[ok]=dd*.8; d=d.reshape(X.shape).astype(np.float32); m0,m1=MN.index(mat[0]),MN.index(mat[1]); pick=np.zeros(len(P),np.uint8); pick[ok]=np.where((gap<.006)|(g.random(m)[j[:,0]]<.22),m1,m0); pick=pick.reshape(X.shape); D0=v.D[q]; w=d<D0; v.M[q]=np.where(w,pick,v.M[q]); v.T[q]=np.where(w,v.g,v.T[q]); v.D[q]=np.minimum(D0,d); return s
    def slab(s,v,p,n,up,w,l,t,mat='lime',seed=0):   # a broken flat stone that sticks out
        n=un(n); up=un(up-n*(np.dot(up,n))); z=np.cross(n,up); R=np.stack([up,n,z],1); g=np.random.default_rng(seed); c=p+n*l*.38; rr=np.array([w/2,l*.62,t/2]); M=max(rr)*1.3; A=[(un(g.normal(size=3)*[1,1,.45]),g.uniform(.55,.92)) for _ in range(12)]
        def f(X,Y,Z):
            x,y,zz=[(X-c[0])*R[0,i]+(Y-c[1])*R[1,i]+(Z-c[2])*R[2,i] for i in range(3)]; u=np.clip((y+rr[1])/(2*rr[1]),0,1); tw=1-.55*u**1.6; d=np.maximum(np.maximum(abs(x)-rr[0]*tw,abs(y)-rr[1]),abs(zz)-rr[2]*(1-.4*u))
            for a,k in A: d=np.maximum(d,(x*a[0]/rr[0]+y*a[1]/rr[1]+zz*a[2]/rr[2]-k)*min(rr)*1.2)
            return d+.0016*np.sin(y*70+x*110+np.sin(x*60)*2)*np.sin(zz*130+y*40)
        v.put(c-M,c+M,f,mat); return s
    def fish(s,v,p,n,up,L):   # a fossil fish, as they are found in the stones above the town
        n=un(n); up=un(up-n*np.dot(up,n)); z=np.cross(n,up); q=lambda a,b,h=.0:p+up*a*L+z*b*L+n*h
        v.path([q(-.42,0,.001),q(-.1,.02,.003),q(.2,.02,.003),q(.42,0,.002)],lambda t:.0022,'fossil',n=16)
        for i in range(9): a=-.34+i*.068; w=.13*np.sin((i+2)/12*np.pi); [v.rod(q(a,.01,.003),q(a-.05,k*w,.002),.0016,.0011,'fossil') for k in(-1,1)]
        v.sph(q(.43,0,.0),(.16*L,.09*L,.09*L),'fossil'); v.sph(q(.46,.02,.004),.018*L,'quartz')
        for k in(-1,1): v.rod(q(-.42,0,.002),q(-.58,k*.13,.001),.0026,.0012,'fossil')
        return s
    def crystals(s,v,p,n,r,cnt,seed=0,mat='quartz'):
        g=np.random.default_rng(seed); n=un(n)
        for i in range(cnt):
            d=un(n+g.normal(size=3)*.55); a=p+un(np.cross(n,g.normal(size=3)))*r*g.random()**.5-n*.006; l=g.uniform(.5,1.25)*r; w=l*.16; e=un(np.cross(d,g.normal(size=3))); f2=np.cross(d,e)
            def f(X,Y,Z,a=a,d=d,e=e,f2=f2,l=l,w=w):
                x,y,z=X-a[0],Y-a[1],Z-a[2]; t=x*d[0]+y*d[1]+z*d[2]; u=x*e[0]+y*e[1]+z*e[2]; q=x*f2[0]+y*f2[1]+z*f2[2]; h=np.maximum(abs(u),np.maximum(abs(u*.5+q*.866),abs(u*.5-q*.866))); return np.maximum(np.maximum(h-w,(h-w+(t-l*.72)*.62)*.85),-t)
            v.put(a-l*1.3,a+l*1.3,f,mat)
        return s
    # ----- the sea
    def barn(s,v,c,r,n,size=.014,seed=0,bone=None,d=None):
        g=np.random.default_rng(seed)
        for p,nn,i in s.b.rand(np.array(c,float),r,n,size*1.15,d,bone,seed):
            z=size*g.uniform(.55,1.35)*(1-.35*min(1,np.linalg.norm(p-c)/r)); h=z*g.uniform(.9,1.5); nn=un(nn+g.normal(size=3)*.12); s.tag(v,i); a=p-nn*.003; b=p+nn*h; e=un(np.cross(nn,[.3,.9,.2])); q=np.cross(nn,e); ph=g.random()*6
            def f(X,Y,Z,a=a,nn=nn,e=e,q=q,z=z,h=h,ph=ph):
                x,y,w=X-a[0],Y-a[1],Z-a[2]; t=(x*nn[0]+y*nn[1]+w*nn[2])/h; u=x*e[0]+y*e[1]+w*e[2]; k=x*q[0]+y*q[1]+w*q[2]; R=np.sqrt(u*u+k*k); an=np.arctan2(k,u); rad=z*(1.02-.52*np.clip(t,0,1)**.8)*(1+.085*np.cos(an*6+ph)+.03*np.cos(an*17)); o=np.maximum((R-rad)*.8,np.maximum(-t,t-1)*h); inn=(R-rad*(.30+.40*np.clip(t,0,1)))*.8; return np.maximum(o,-np.maximum(inn,(.38-t)*h))
            v.put(a-z*1.6-h,a+z*1.6+h,f,'barn' if g.random()<.7 else 'barnd'); v.sph(a+nn*h*.5,z*.28,'barnd')
        return s
    def mussels(s,v,c,r,n,size=.03,seed=0,bone=None,d=None):
        g=np.random.default_rng(seed)
        for p,nn,i in s.b.rand(np.array(c,float),r,n,size*.55,d,bone,seed):
            s.tag(v,i); e=un(np.cross(nn,g.normal(size=3))); ax=un(nn*g.uniform(.5,1.2)+e*.8); l=size*g.uniform(.7,1.2); w=un(np.cross(ax,nn)); R=np.stack([ax,w,np.cross(ax,w)],1); cc=p+ax*l*.42
            def f(X,Y,Z,cc=cc,R=R,l=l):
                x,y,z=[(X-cc[0])*R[0,i]+(Y-cc[1])*R[1,i]+(Z-cc[2])*R[2,i] for i in range(3)]; u=x/l; wd=l*(.27+.14*np.clip(u+.3,-.3,.7)); a=L2(x/(l*.5),y/wd,z/(l*.20)); d=(a-1)*l*.17; return np.maximum(d,-(abs(z)-.0012)*(np.ones_like(d))-.0025*(u<.1))+.0005*np.sin(a*26)
            v.put(cc-l*.7,cc+l*.7,f,'mussel')
        return s
    def weed(s,v,i,L,w=.009,seed=0,mat='weed',out=.02,sway=.03):
        g=np.random.default_rng(seed); p,n=s.b.P[i],s.b.N[i]; s.tag(v,i); P=[p-n*.004,p+n*out+[0,.006,0]]; q=P[-1].copy(); m=5
        for k in range(m): q=q+np.array([g.normal()*sway*.5+n[0]*.006,-L/m,g.normal()*sway*.5+n[2]*.006]); d,j=s.b.sd(q[None]); q=q+s.b.N[j[0]]*max(0,.010-d[0]); P.append(q.copy())
        ph=g.random()*6; v.path(P,lambda t:w*(.55+.6*np.sin(np.pi*min(1,t*1.05+.06))**.7)*(1+.28*np.sin(t*34+ph)),mat,n=26); return s
    def coral(s,v,p,n,L,seed=0,depth=4,r=.011,mat='coral',fan=None,spread=.62):
        g=np.random.default_rng(seed); tips=[]
        def go(a,d,l,r,k):
            b=a+d*l; m=(a+b)/2+g.normal(size=3)*l*.10; v.path([a,m,b],lambda t:r*(1-.22*t)*(1+.10*np.sin(t*23+a[0]*900)),mat,k=.004,n=7)
            if k==0: v.sph(b,r*1.02,'corald',k=.003); return
            for i in range(2 if k<depth or g.random()<.5 else 3):
                e=un(d+g.normal(size=3)*spread*(1 if fan is None else .5)+(0 if fan is None else fan*g.choice([-1,1])*g.uniform(.35,.85))+np.array([0,.18,0])); go(b,e,l*g.uniform(.66,.88),r*.76,k-1)
        go(p-n*.012,un(n),L*.34,r,depth); return s
    def starfish(s,v,p,n,up,R):
        n=un(n); up=un(up-n*np.dot(up,n)); z=np.cross(n,up)
        for i in range(5):
            a=i*1.2566+.2; d=up*np.cos(a)+z*np.sin(a); e=p+d*R; e=e+n*(.004-min(0,s.b.sd(e[None])[0][0])); v.path([p+n*.008,p+d*R*.55+n*.011,e],lambda t:R*(.235-.16*t),'star',k=.006,n=10)
            for j in range(5): q=p+d*R*(.12+.17*j)+n*(.008+R*(.20-.03*j)); v.sph(q,.0022,'barn')
        return s
    # ----- the roots
    def root(s,v,P,r,seed=0,hair=3,mat='root',tip=.12,hug=None):
        g=np.random.default_rng(seed); P=[np.array(q,float) for q in P]
        if hug is not None:
            Q=curve(P,max(10,len(P)*4)).astype(float); d,j=s.b.sd(Q); k=np.arange(len(Q))/(len(Q)-1); off=r*hug; P=[q+s.b.N[i]*(off-dd) if abs(off-dd)<.06 else q for q,i,dd in zip(Q,j,d)]; P=P[::2]+([P[-1]] if len(P)%2==0 else [])
        ph=g.random()*9; v.path(P,lambda t:r*(1-(1-tip)*t**1.25)*(1+.11*np.sin(t*41+ph)+.07*np.sin(t*97+ph*2)),mat,k=.004,n=max(18,len(P)*7)); C=curve(P,60)
        for h in range(hair):
            i=int(g.uniform(12,52)); d=un(C[i]-C[i-1]); e=un(np.cross(d,g.normal(size=3))*.9+d*.7); l=r*g.uniform(4,9); a=C[i]; rr=r*(1-i/60*(1-tip))*.5; v.path([a,a+e*l*.5+g.normal(size=3)*l*.08,a+e*l*.9+np.array([0,-.25*l,0])+g.normal(size=3)*l*.15],lambda t:rr*(1-.82*t),mat,k=.003,n=9)
        return s
    def hole(s,v,p,n,r,seed=0):   # where something came out: torn flesh
        g=np.random.default_rng(seed); n=un(n); e=un(np.cross(n,[.2,.9,.3])); f=np.cross(n,e); v.sph(p-n*r*.25,(r*.95,r*.95,r*.95),'gored',disp=lambda x,y,z:.0) if 0 else None
        for i in range(15): a=i/15*6.283+g.normal()*.1; d=e*np.cos(a)+f*np.sin(a); q=p+d*r*g.uniform(.78,1.0); q=q-n*s.b.sd(q[None])[0][0]; v.path([q-n*.006,q+n*r*g.uniform(.10,.28),q+d*r*.18+n*r*g.uniform(.0,.2)],lambda t:r*(.20-.13*t),'gore' if i%3 else 'gored',k=.005,n=7)
        return s
    # ----- their own bones
    def rib(s,v,P,r,seed=0,mat='bone2'): g=np.random.default_rng(seed); v.path(P,lambda t:r*(.85+.35*np.sin(np.pi*t)**2-.55*max(0,t-.72)/.28),mat,n=20); q=np.array(P[0]); v.sph(q,(r*1.9,)*3,'gore',k=.006); C=curve(P,20); [v.path([C[i],C[i]+np.array([0,-r*1.2,0]),C[i]+np.array([g.normal()*r,-r*g.uniform(2.5,6),g.normal()*r])],lambda t:r*(.5-.35*t),'gore',k=.003,n=6) for i in g.choice(range(3,16),3,replace=False)]; return s
    def spike(s,v,p,n,l,r,mat='bone2',bend=(0,.3,0)): n=un(n); b=np.array(bend)*l; v.path([p-n*.012,p+n*l*.5+b*.25,p+n*l+b],lambda t:r*(1-.9*t**1.15),mat,n=12); v.sph(p,(r*1.5,)*3,'gore',k=.006); return s
    def fur(s,v,c,r,n,l,d,bone=None,seed=0,mat='fur',w=.0052,sep=.012):   # matted tufts
        g=np.random.default_rng(seed); d=un(d)
        for p,nn,i in s.b.rand(np.array(c,float),np.max(r),n,sep,None,bone,seed): s.tag(v,i); e=un(nn*g.uniform(.35,.9)+d*1.1+g.normal(size=3)*.25); L=l*g.uniform(.55,1.3); v.path([p-nn*.004,p+e*L*.5+nn*.003,p+e*L*.8+d*L*.22],lambda t:w*(1-.93*t)*(1+.2*np.sin(t*9)),mat,n=6)
        return s
    def bar(s,v,a,b,r,mat='rust'): v.path([a,(a+b)/2,b],lambda t:r*(1+.10*np.sin(t*37)+.06*np.sin(t*83)),mat,n=14); return s
    def link(s,v,c,a,n,R,r,mat='rust'): a=un(a); n=un(n-a*np.dot(a,n)); v.path([c+a*np.cos(t)*R*1.45+n*np.sin(t)*R for t in np.linspace(0,6.283,13)],r,mat,n=26); return s
    def done(s,name,tris=(7200,3000,1100,420)):
        H={'n':[]}; B=[]; tot=[sum(1 for _ in s.V)]; area=[]
        for v in s.V: area.append(max(1,int((v.D<0).sum()**.75)))
        for l,T in enumerate(tris):
            M=[]
            for v,a in zip(s.V,area):
                m=v.mesh(max(60,int(T*a/sum(area)))) ; P=m['p']; d,i=s.b.sd(P); I=s.b.I[i].copy(); W=s.b.W[i].copy()
                for g in np.unique(m['t']):
                    j=v.an[g] if g<len(v.an) else None
                    if j is None: continue
                    w=m['t']==g; I[w]=s.b.I[j]; W[w]=s.b.W[j]
                # one bone for what sits on the head, otherwise it stays behind when the head goes
                h=np.isin(I[np.arange(len(I)),W.argmax(1)],[v for k,v in s.b.BI.items() if k in('head','jaw','mL','mR')]); I[h,0]=I[h,W[h].argmax(1)]; W[h]=[1,0,0,0]
                f=m['f']; f=f[~(d[f]<-.007).all(1)]; u,inv=np.unique(f,return_inverse=True); M.append((P[u],m['n'][u],m['c'][u],m['mr'][u],I[u],W[u],inv.reshape(-1,3),m['g'][u]))
            o=0; F=[]; 
            for q in M: F.append(q[6]+o); o+=len(q[0])
            p,n,c,r,I,W=[np.concatenate([q[i] for q in M]) for i in range(6)]; F=np.concatenate(F); two=np.argsort(-W,1)[:,:2]; ar=np.arange(len(p))[:,None]; I=I[ar,two]; W=W[ar,two]; W/=W.sum(1,keepdims=True)
            H['n'].append([len(p),int(F.size)]); p=p*s.b.sc; lo=p.min(0); sz=p.max(0)-lo; H.setdefault('b',[]).append([[round(float(x),5) for x in lo],[round(float(x),5) for x in sz]]); gl=np.concatenate([q[7] for q in M]); B+=[np.round((p-lo)/sz*65535).clip(0,65535).astype('<u2').tobytes(),I.astype('u1').tobytes(),np.round(n*127).astype('i1').tobytes(),np.round(W[:,0]*255).astype('u1').tobytes(),np.round(c*255).clip(0,255).astype('u1').tobytes(),np.where(gl>.05,0,np.round(r[:,1]*255).clip(1,255)).astype('u1').tobytes(),F.astype('<u2').tobytes()]
        h=json.dumps(H).encode(); h+=b' '*((4-(len(h)+4)%4)%4); O='/home/claude/ahiram/dead/'; os.makedirs(O,exist_ok=True); open(O+name+'.bin','wb').write(np.uint32(len(h)).tobytes()+h+b''.join(b+b'\0'*((4-len(b)%4)%4) for b in B)); print(name,H['n'],os.path.getsize(O+name+'.bin')//1024,'KB',flush=True)
