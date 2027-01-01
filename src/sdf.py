# sculpting with distance fields: smooth joins, engraving, wear; then a light mesh with colour, metal, roughness, glow and shade in its corners
import numpy as np, json, os
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
import fast_simplification as fs
V=lambda *a:np.array(a,np.float32)
# material: colour (as seen), metal, roughness, wear, glow
MAT={'bronze':('#8a6428',1,.34,.8,0),'gold':('#a87c2a',1,.24,.5,0),'oldbronze':('#5c431c',1,.46,.9,0),'iron':('#3a3c40',1,.42,.8,0),'black':('#15161a',1,.38,.7,0),'steel':('#9aa0a8',1,.26,.5,0),'moon':('#8fa0b6',1,.18,.35,0),
 'bone':('#cdbd98',0,.68,0,0),'ivory':('#e0d2b2',0,.36,0,0),'horn':('#4a3a2a',0,.34,0,0),'horntip':('#16110e',0,.28,0,0),'wood':('#4a2c16',0,.5,0,0),'leather':('#3a2014',0,.74,0,0),'skin':('#a07c56',0,.62,0,0),'flesh':('#6a1a16',0,.34,0,0),
 'purple':('#45126a',0,.18,0,0),'pearl':('#c8a6d8',0,.16,0,0),'lapis':('#15366e',0,.24,0,0),'turq':('#1d8a8a',0,.28,0,0),'scale':('#173c40',0,.28,0,0),'scale2':('#2f6a5e',0,.26,0,0),'belly':('#8a8a62',0,.42,0,0),'red':('#6e1414',0,.24,0,0),'rope':('#8a744c',0,.85,0,0),
 'gun':('#23272e',1,.36,.16,0),'st':('#454950',1,.36,.2,0),'parker':('#34373b',1,.54,.14,0),'poly':('#141518',0,.6,0,0),'wal':('#302317',0,.5,0,0),'wal2':('#1d150e',0,.5,0,0),'brass':('#a07a28',1,.26,.5,0),'tan':('#5c5440',0,.62,0,0),'white':('#e6e6dc',0,.3,0,.35),'orange':('#d8582a',0,.3,0,.4),'lens':('#24425e',0,.06,0,.12),'hole':('#050506',0,.8,0,0),'ancient':('#6e4e1e',1,.5,.12,0),'rust':('#3c1c0e',0,.9,0,0),'wine':('#5a1080',0,.1,0,.22),'en0':('#123a52',0,.3,0,0),'en1':('#5c100c',0,.3,0,0),'en2':('#0f4a1c',0,.3,0,0),'en3':('#7a4208',0,.3,0,0),'en4':('#3c1660',0,.3,0,0),'vine':('#24381a',0,.6,0,0),'grape':('#3a0c44',0,.16,0,0),'paint':('#7a1410',0,.28,0,0),'rubber':('#0e0e10',0,.78,0,0),'glass':('#a8c8be',0,.07,0,0),'cork':('#8a6238',0,.9,0,0),'wax':('#7a1020',0,.3,0,0),'shell':('#c9b49a',0,.5,0,0),'shell2':('#8e6a72',0,.34,0,0),'dye':('#b03cff',0,.2,0,.85),'bolt':('#5cb0ff',0,.2,0,.95),'sick':('#5cf23c',0,.2,0,.85),'cyan':('#1fd0ff',0,.2,0,.9),'ember':('#ff5410',0,.2,0,.95),'sea':('#1fe6c4',0,.2,0,.9),'pale':('#8fb4e6',0,.2,0,.75),'hot':('#ff4ad0',0,.2,0,.85),'sun':('#ffd860',0,.2,0,.8)}
MN=list(MAT); hexc=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
L2=lambda *a:np.sqrt(sum(x*x for x in a))
class S:
    def __init__(s,lo,hi,h=.0013): s.lo=np.array(lo,np.float32); s.h=h; s.n=np.ceil((np.array(hi)-lo)/h).astype(int)+1; s.D=np.full(s.n,.05,np.float32); s.M=np.zeros(s.n,np.uint8); s.G={}; s.g=0; s.T=np.zeros(s.n,np.uint8)
    def box_(s,lo,hi,p): a=np.clip(np.floor((np.minimum(lo,hi)-p-s.lo)/s.h).astype(int),0,s.n-1); b=np.clip(np.ceil((np.maximum(lo,hi)+p-s.lo)/s.h).astype(int)+1,1,s.n); return tuple(slice(x,max(y,x+1)) for x,y in zip(a,b))
    def grid(s,q): return np.meshgrid(*[(np.arange(c.start,c.stop)*s.h+s.lo[i]).astype(np.float32) for i,c in enumerate(q)],indexing='ij',sparse=True)
    def put(s,lo,hi,f,mat,k=0.,cut=False,pad=.008):
        q=s.box_(np.array(lo),np.array(hi),pad+k); X,Y,Z=s.grid(q); d=np.broadcast_to(f(X,Y,Z),s.D[q].shape).astype(np.float32); D=s.D[q]; m=MN.index(mat) if mat else None
        if cut:
            r=np.maximum(D,-d) if not k else -smin(-D,d,k)
            if m is not None: s.M[q]=np.where(-d>D-.0012,m,s.M[q])
            s.D[q]=r
        else: w=d<D; s.M[q]=np.where(w,m,s.M[q]); s.T[q]=np.where(w,s.g,s.T[q]); s.D[q]=smin(D,d,k) if k else np.minimum(D,d)
        return s
    def sph(s,c,r,mat,k=0,cut=False,rot=None,disp=None):   # ball or egg
        c=V(*c); r=np.broadcast_to(np.array(r,np.float32),3); R=rotm(rot); m=float(r.max())
        def f(X,Y,Z):
            x,y,z=loc(X,Y,Z,c,R); a=L2(x/r[0],y/r[1],z/r[2]); b=L2(x/r[0]**2,y/r[1]**2,z/r[2]**2)+1e-9; d=a*(a-1)/b; return d+disp(x,y,z) if disp else d
        return s.put(c-m,c+m,f,mat,k,cut)
    def rod(s,a,b,ra,rb,mat,k=0,cut=False,disp=None,flat=None):
        a=V(*a); b=V(*b); u=b-a; L=float(u@u)+1e-12; m=max(ra,rb)
        def f(X,Y,Z):
            x,y,z=X-a[0],Y-a[1],Z-a[2]; t=np.clip((x*u[0]+y*u[1]+z*u[2])/L,0,1); p=(x-t*u[0],y-t*u[1],z-t*u[2]); 
            if flat is not None: p=tuple(c*w for c,w in zip(p,flat))
            d=L2(*p)-(ra+(rb-ra)*t); return d+disp(t,*p) if disp else d
        w=m if flat is None else m/min(flat); return s.put(np.minimum(a,b)-w,np.maximum(a,b)+w,f,mat,k,cut)
    def path(s,P,r,mat,k=0,n=None,disp=None,cut=False):   # a tube along points; r: number or function of 0..1
        P=curve(P,n or max(8,len(P)*6)); N=len(P)-1; rr=(lambda t:r) if not callable(r) else r
        lo=P.min(0); hi=P.max(0); m=max(rr(i/N) for i in range(N+1)); A=P[:-1]; U=P[1:]-A; LL=(U*U).sum(1)+1e-12
        q=s.box_(lo-m,hi+m,.010+k); X,Y,Z=s.grid(q); sh=s.D[q].shape; best=np.full(sh,9.,np.float32); bt=np.zeros(sh,np.float32)
        for i in range(N):
            mm=max(rr(i/N),rr((i+1)/N)); e=s.box_(np.minimum(P[i],P[i+1])-mm,np.maximum(P[i],P[i+1])+mm,.007+k); loq=tuple(slice(max(0,c.start-g.start),max(0,c.stop-g.start)) for c,g in zip(e,q)); x,y,z=s.grid(e); x=x-A[i,0]; y=y-A[i,1]; z=z-A[i,2]; t=np.clip((x*U[i,0]+y*U[i,1]+z*U[i,2])/LL[i],0,1); T=(i+t)/N
            R=rr(i/N)+(rr((i+1)/N)-rr(i/N))*t; d=L2(x-t*U[i,0],y-t*U[i,1],z-t*U[i,2])-R; B=best[loq]; w=d<B; best[loq]=np.where(w,d,B); bt[loq]=np.where(w,T,bt[loq])
        if disp: best=best+disp(bt)*(best<.01)
        D=s.D[q]; m=MN.index(mat) if mat else None
        if cut:
            if m is not None: s.M[q]=np.where(-best>D-.0012,m,s.M[q])
            s.D[q]=np.maximum(D,-best)
        else: w=best<D; s.M[q]=np.where(w,m,s.M[q]); s.T[q]=np.where(w,s.g,s.T[q]); s.D[q]=smin(D,best,k) if k else np.minimum(D,best)
        return s
    def box(s,c,h,mat,r=.002,k=0,rot=None,cut=False,disp=None):
        c=V(*c); h=V(*h)/2-r; R=rotm(rot); m=float(L2(*h))+r
        def f(X,Y,Z):
            x,y,z=loc(X,Y,Z,c,R); a,b,e=abs(x)-h[0],abs(y)-h[1],abs(z)-h[2]; d=L2(np.maximum(a,0),np.maximum(b,0),np.maximum(e,0))+np.minimum(np.maximum(a,np.maximum(b,e)),0)-r; return d+disp(x,y,z) if disp else d
        return s.put(c-m,c+m,f,mat,k,cut)
    def cyl(s,a,b,r,mat,ch=.002,k=0,cut=False,disp=None):   # flat ends, edges broken
        a=V(*a); b=V(*b); u=b-a; L=float(np.linalg.norm(u)); u=u/L
        def f(X,Y,Z):
            x,y,z=X-a[0],Y-a[1],Z-a[2]; t=x*u[0]+y*u[1]+z*u[2]; q=L2(x-t*u[0],y-t*u[1],z-t*u[2])-r+ch; w=abs(t-L/2)-L/2+ch; d=L2(np.maximum(q,0),np.maximum(w,0))+np.minimum(np.maximum(q,w),0)-ch; return d+disp(t/L) if disp else d
        return s.put(np.minimum(a,b)-r,np.maximum(a,b)+r,f,mat,k,cut)
    def tor(s,c,R0,r,mat,ax=2,k=0,rot=None,disp=None,cut=False,sq=1.):
        c=V(*c); R=rotm(rot); m=R0+r*2
        def f(X,Y,Z):
            p=loc(X,Y,Z,c,R); a=p[ax]; o=[p[i] for i in range(3) if i!=ax]; e=L2(*o)-R0; d=L2(e,a*sq)-r; return d+disp(np.arctan2(o[1],o[0]),a) if disp else d
        return s.put(c-m,c+m,f,mat,k,cut)
    def lathe(s,prof,mat,cy=0.,cx=0.,k=0,cut=False,disp=None,ax=2,at=0.,hollow=0):   # profile [(place along the axis, radius)...] turned round an axis
        P=np.array(prof,np.float32); m=float(P[:,1].max())+.004
        def f(X,Y,Z):
            A,o=((Z,(X-cx,Y-cy)) if ax==2 else (Y,(X-cx,Z-cy))); r=L2(*o); a=A-at; R=np.interp(np.broadcast_to(a,np.broadcast(r,a).shape),P[:,0],P[:,1]).astype(np.float32); g=np.gradient(P[:,1],P[:,0]) if len(P)>2 else np.zeros(len(P)); gl=np.interp(np.broadcast_to(a,R.shape),P[:,0],np.minimum(abs(g),3)).astype(np.float32)
            if disp: R=R+disp(np.arctan2(o[1],o[0]),a)
            d=(r-R)/np.sqrt(1+gl*gl); d=np.maximum(d,np.maximum(P[0,0]-a,a-P[-1,0])); return np.maximum(d,-(d+hollow)) if hollow else d
        lo=[cx-m,cy-m,P[0,0]+at] if ax==2 else [cx-m,P[0,0]+at,cy-m]; hi=[cx+m,cy+m,P[-1,0]+at] if ax==2 else [cx+m,P[-1,0]+at,cy+m]; return s.put(lo,hi,f,mat,k,cut)
    def plate(s,poly,x0,th,mat,edge=0.,k=0,cut=False,disp=None):   # a flat shape in the y/z plane; edge: how far the cutting edge thins out
        P=np.array(poly,np.float32); lo=[x0-th,P[:,0].min(),P[:,1].min()]; hi=[x0+th,P[:,0].max(),P[:,1].max()]
        def f(X,Y,Z):
            y,z=np.broadcast_arrays(Y[0],Z[0]); d=poly2(P,y,z); t=th/2*(np.clip(-d/edge,0,1)**.8 if edge else 1.); a=abs(X-x0)-t[None]; d=np.broadcast_to(d[None],np.broadcast(a,d[None]).shape); r=np.where((a<0)&(d<0),np.maximum(a,d),L2(np.maximum(a,0),np.maximum(d,0))); return r+disp(X,Y,Z) if disp else r
        return s.put(lo,hi,f,mat,k,cut)
    def mir(s,f):
        for q in(-1,1): f(q)
        return s
    def group(s,i): s.g=i; return s
    def mesh(s,tri=24000):
        D=np.pad(s.D,1,constant_values=.05); v,f,_,_=marching_cubes(D,0.,step_size=1,allow_degenerate=False); v=v-1; f=f[:,::-1]
        # crumbs away
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
        n,l=cc(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(v),)*2),directed=False); c=np.bincount(l); ok=c[l[f[:,0]]]>60; f=f[ok]
        vo,fo=v.astype(np.float32),f.astype(np.int32)
        for ag in (5,7,9,10,10,10,10):
            if len(fo)>tri*1.15: vo,fo=fs.simplify(np.ascontiguousarray(vo,np.float32),np.ascontiguousarray(fo,np.int32),target_count=max(40,min(tri,len(fo)-4)),agg=ag); g=lambda A,p,o=1:mc(A,p.T,order=o,mode='nearest')
        u,inv=np.unique(fo.ravel(),return_inverse=True); vo=vo[u]; fo=inv.reshape(-1,3)
        Ds=gf(s.D,.8); N=np.stack([g(np.gradient(Ds,axis=i),vo) for i in range(3)],1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
        fn=np.cross(vo[fo[:,1]]-vo[fo[:,0]],vo[fo[:,2]]-vo[fo[:,0]]); 
        if (np.einsum('ij,ij->i',fn,N[fo[:,0]])<0).mean()>.5: fo=fo[:,::-1]
        m=g(s.M,vo-N*.9,0).astype(int); t=g(s.T,vo-N*.9,0).astype(int); ao=np.ones(len(vo))
        for st in(3,7,14): ao*=np.clip(.35+.65*g(s.D,vo+N*st)/(st*s.h),.3,1)
        B=gf(s.D,3.); cur=np.clip((g(B,vo)-g(s.D,vo))/s.h*1.6,-1,1)   # edges light, hollows dark
        C=np.stack([hexc(MAT[k][0]) for k in MN])[m]; X=np.array([MAT[k][1:] for k in MN],np.float32)[m]; w=vo*s.h+s.lo; no=.5+.5*np.sin(w[:,0]*310+np.sin(w[:,2]*190)*2)*np.sin(w[:,1]*270+np.sin(w[:,0]*150)*2)*np.sin(w[:,2]*240)
        gl=X[:,3]>0; sh=np.where(gl,1,(.25+.75*ao)*(1+.45*np.clip(cur,0,1)-.35*np.clip(-cur,0,1))*(.86+.28*no)); dirt=np.where((X[:,0]<.5)&~gl,np.clip(1.15*(1-ao)+.5*np.clip(-cur,0,1)+.25*no-.1,0,1),0)[:,None]; C=C**2.2; C=C*(1-dirt)+C*np.array([.42,.27,.15],np.float32)*dirt; C=np.clip(C*sh[:,None],0,1)**(1/2.2)
        an=(m==MN.index('ancient')); gr=np.where(an,np.clip(1.7*(1-ao)+1.1*(no-.42)+.6*np.clip(-cur,0,1)-.25*np.clip(cur,0,1)*2,0,1),0); C=np.where(an[:,None],(C**2.2*(1-gr[:,None])+np.array([.075,.235,.175],np.float32)*(.55+.6*no[:,None])*gr[:,None])**(1/2.2),C); pa=np.isin(m,[MN.index(q) for q in('paint','en0','en1','en2','en3','en4')]); ru=np.where(pa,np.clip((np.clip(cur,0,1)*1.4+1.5*(no-.62)+.5*(1-ao)),0,1)>np.where(m==MN.index('paint'),.33,.93),False); C=np.where(ru[:,None],hexc('#5a2a12')*(.6+.7*no[:,None]),C); X[:,0]=np.where(an,1-(gr>.45),X[:,0]); X[:,1]=np.where(an,.42+.42*gr,np.where(ru,.86,X[:,1]))
        rough=np.clip(X[:,1]+.16*(1-ao)+.08*(no-.5)-.08*np.clip(cur,0,1)*X[:,0],.05,1); rough=np.where((X[:,0]<.5)&(m!=MN.index('wood'))&(rough>.445)&(rough<.555),.56,rough); rough=np.where(m==MN.index('wood'),.5,rough); wear=X[:,2]*np.clip(.35+cur,0,1)
        return dict(p=w.astype(np.float32),n=N.astype(np.float32),c=C.astype(np.float32),mr=np.stack([X[:,0],rough,wear],1).astype(np.float32),g=X[:,3].astype(np.float32),m=m,sh=sh.astype(np.float32),f=fo.astype(np.int32),t=t)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def rotm(r):
    if r is None: return None
    a,b,c=r; x=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]); y=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]); z=np.array([[np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]]); return (z@y@x).astype(np.float32)
def loc(X,Y,Z,c,R):
    x,y,z=X-c[0],Y-c[1],Z-c[2]; return (x,y,z) if R is None else tuple(R[0,i]*x+R[1,i]*y+R[2,i]*z for i in range(3))
def curve(P,n):
    P=np.array(P,np.float64); 
    if len(P)<3: t=np.linspace(0,1,n)[:,None]; return (P[0]*(1-t)+P[1]*t).astype(np.float32)
    from scipy.interpolate import CubicSpline; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1)**.5)]; return CubicSpline(d,P)(np.linspace(0,d[-1],n)).astype(np.float32)
def poly2(P,y,z):
    d=np.full(y.shape,9.,np.float32); ins=np.zeros(y.shape,bool); n=len(P)
    for i in range(n):
        a,b=P[i],P[(i+1)%n]; e=b-a; py,pz=y-a[0],z-a[1]; t=np.clip((py*e[0]+pz*e[1])/(e@e+1e-12),0,1); d=np.minimum(d,np.hypot(py-t*e[0],pz-t*e[1])); c=(a[0]>y)!=(b[0]>y); ins^=c&(z<(b[1]-a[1])*(y-a[0])/(b[0]-a[0]+1e-12)+a[1])
    return np.where(ins,-d,d).astype(np.float32)
def save(name,m,out='/home/claude/ahiram/ww/',hold=None):
    os.makedirs(out,exist_ok=True); p=m['p']; lo=p.min(0); sz=p.max(0)-lo; f=m['f']; t=m['t'][f].max(1); o=np.argsort(t,kind='stable'); f=f[o]; t=t[o]; G=[int((t==i).sum()*3) for i in range(3)]
    # the cards of the graphics chip like corners that are close in the list
    H=json.dumps(dict(nv=len(p),ni=int(f.size),lo=[float(x) for x in lo],sz=[float(x) for x in sz],g=G)).encode(); H+=b' '*((4-(len(H)+4)%4)%4); q=np.round((p-lo)/sz*65535).astype(np.uint16); q=np.c_[q,np.zeros(len(q),np.uint16)]; n=np.round(np.c_[m['n'],np.zeros(len(p))]*127).astype(np.int8); c=np.round(np.c_[m['c'],m['g']/2.55]*255).clip(0,255).astype(np.uint8); r=np.round(np.c_[m['mr'],m.get('k',np.zeros(len(p)))]*255).clip(0,255).astype(np.uint8)
    big=len(p)>65535; ix=f.astype(np.uint32 if big else np.uint16).tobytes(); open(out+name+'.bin','wb').write(np.uint32(len(H)).tobytes()+H+q.tobytes()+n.tobytes()+c.tobytes()+r.tobytes()+ix); print(name,len(p),'corners',len(f),'triangles',G,os.path.getsize(out+name+'.bin')//1024,'KB')
