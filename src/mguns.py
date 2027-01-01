import sys,time; sys.path.insert(0,'/home/claude/eng/ww'); from sdf import *; import m5
N=dict(pistol=(9000,2200,5000),revolver=(11000,5500,0),rifle=(13500,0,2200),dbl=(10000,8500,0),pump=(13000,0,3800),smg=(13500,2200,1100),smg2=(13000,1900,900),ar=(15000,4200,1000),lmg=(19000,3800,900),sniper=(18500,1400,3000),autoshot=(15000,5500,1000),launcher=(10500,9000,0))
sk=np.array([m5.SK.get(k,0) for k in MN],np.float32)
for n in sys.argv[1:] or m5.GUNS:
    t=time.time(); f,h,(lo,hi)=m5.GUNS[n]; A=[m5.T(lo,hi,h) for _ in range(3)]; f(*A); out=None
    for i,(a,tr) in enumerate(zip(A,N[n])):
        if not tr: continue
        idx=np.argwhere(a.D<.004)
        if not len(idx): continue
        x0=np.maximum(idx.min(0)-3,0); x1=idx.max(0)+4; q=tuple(slice(p,r) for p,r in zip(x0,x1)); a.D=a.D[q]; a.M=a.M[q]; a.T=a.T[q]; a.lo=a.lo+x0*h; a.n=np.array(a.D.shape); a.T[:]=i
        q=a.mesh(tr); z=sk[q['m']]; w=np.clip(q['sh']/1.35,0,1); q['k']=np.where(z>.9,(129+w*126)/255,np.where(z>.1,(1+w*126)/255,0)).astype(np.float32)
        if out is None: out=q
        else: k=len(out['p']); out={e:np.concatenate([out[e],q[e]+k if e=='f' else q[e]]) for e in out}
    save('g_'+n,out); print(round(time.time()-t),'s',flush=True)
