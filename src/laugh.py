import sys,glob,os,numpy as np,soundfile as sf
sys.path.insert(0,'/home/claude/snd/yam'); sys.path.insert(0,'.')
import tag; from music import *; from scipy.signal import resample_poly
N=tag.N; ix={n:i for i,n in enumerate(N)}; judge=lambda x:tag.score(resample_poly(x,2,3).astype(np.float32)); top=lambda s:' '.join(f'{N[i][:14]} {s[i]:.2f}' for i in np.argsort(-s)[:5])
LL=lambda s:max(s[ix[k]] for k in("Laughter","Chuckle, chortle","Belly laugh","Snicker"))
ha=lambda s:(LL(s)+.01)**.5*(.05+max(s[ix["Roar"]],s[ix["Growling"]],s[ix["Groan"]]))**.5
pit=lambda x,r:np.interp(np.arange(int(len(x)/r))*r,np.arange(len(x)),x); n=lambda x:x/(np.sqrt((x**2).mean())+1e-9)*.16
rn=np.random.default_rng(8); R=[sf.read(f)[0] for f in sorted(glob.glob('out/at_m_*.wav'))+sorted(glob.glob('out/mo_m_*.wav'))+sorted(glob.glob('out/ti_m_*.wav'))]
def rd(f):
    x,r=sf.read(f); x=x if x.ndim==1 else x.mean(1); return resample_poly(x,SR,r) if r!=SR else x
def env(x,c=22): return np.maximum(0,lp(np.abs(x),c))
def dead(x,r,seed,am,mixr):
    rn=np.random.default_rng(seed); y=n(pit(x,r)); L=len(y); e=env(y); t=np.arange(L)/SR; f=31*np.exp(smooth(L,rn,SR//8,.12)); g=.5+.5*np.sin(2*np.pi*np.cumsum(f)/SR); z=y*(1-am+am*2*g**2)
    u=np.zeros(L); o=0
    while o<L: q=pit(R[int(rn.integers(len(R)))],rn.uniform(.6,.8)); q=q/(env(q,12)+.02*np.abs(q).max()); m=min(L-o,len(q)); w=np.minimum(1,np.arange(m)/500)*np.minimum(1,np.arange(m)[::-1]/500+.0); u[o:o+m]+=q[:m]*w; o+=max(1000,int(len(q)*.85))
    u=u*e; z=n(z)+mixr*n(u)+.35*n(lp(pit(np.repeat(y,1),1)*np.sign(np.sin(np.pi*np.cumsum(f*2.2)/SR)),500)); z=np.tanh(z*3.2)/2; return n(lp(hp(z,55),5200))
if __name__=='__main__':
    T=[]
    for fn in sorted(glob.glob('/home/claude/snd/now/la_*.wav')):
        x=rd(fn)
        if len(x)<1.1*SR: continue
        for r in(.7,.8):
            for am,mr in((.12,.12),(.2,.25),(.25,.4)):
                z=dead(x,r,3,am,mr); s=judge(z); T.append((ha(s),fn,r,am,mr,len(z)/SR,f"L{LL(s):.2f} "+top(s)))
    T.sort(key=lambda t:-t[0]); seen=set()
    for t in T[:60]:
        if t[1] in seen: continue
        seen.add(t[1]); print(round(t[0],2),os.path.basename(t[1]),*t[2:5],round(t[5],1),t[6])
