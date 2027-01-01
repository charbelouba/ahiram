import sys,os,zlib,json,numpy as np; sys.path[:0]=['/home/claude/tts2','/home/claude/ac/v2/v16','/home/claude/tts2/v31']
import gen,ears; from t3 import pk; from act import bend,trim; from chars import T; from scipy.signal import fftconvolve
SR=24000; os.makedirs('k4',exist_ok=True); os.makedirs('f4',exist_ok=True); R={'L':'L2','S':'S2','W':'W0','B':'B2'}; ref={k:ears.load(f'c4/ref_{v}.wav',SR) for k,v in R.items()}
def rms(x): n=480; e=np.array([np.mean(x[i:i+n]**2) for i in range(0,max(1,len(x)-n),n)]); return np.sqrt(np.sort(e)[-max(1,len(e)//2):].mean()+1e-12)
def take(w,t,s):
    f='k4/%s_%08x_%d'%(w,zlib.crc32(t.encode()),s)
    if os.path.exists(f+'.json'): return np.load(f+'.npy'),*json.load(open(f+'.json'))
    x=pk(t,ref[w],seed=s*17+3,temp=.74+.05*(s%4)); x=trim(x) if len(x)>2400 else np.zeros(4800,np.float32); y=gen.rs(x,SR,16000); q=ears.tag(np.r_[y,np.zeros(3200)].astype(np.float32)); p=ears.f0(y); v=p[p>0]; st=12*np.log2(v/np.median(v)) if len(v)>9 else np.zeros(1); m=[float(q['Speech synthesizer']),float(ears.wer(t,ears.asr(np.r_[np.zeros(3000),y,np.zeros(6000)].astype(np.float32)))),float(np.percentile(st,90)-np.percentile(st,10))]; np.save(f+'.npy',x.astype(np.float32)); json.dump(m,open(f+'.json','w')); return x,*m
def line(w,t,N=2):
    best=None; n=len(t.split())
    for s in range(1,6):
        if best and (s>N and best[2]<.34 or best[2]<.13 and best[3]<.62): break
        x,sy,wr,mv=take(w,t,s); d=len(x)/SR; c=min(wr,1)*5+sy*2.4-min(mv,18)*.06+max(0,d/n-.75)*4+max(0,.15-d/n)*20
        if best is None or c<best[0]: best=(c,x,wr,sy)
    return best[1].astype(float),best[2],best[3]
def body(w,x):
    if w=='W': x=bend(x,.95,.985,1.0,.10,.97,shake=.42)
    if w=='B': x=bend(x,.86,.90,1.05,.03,.97)
    return x
def finish(x):
    x=x/rms(x)*.085; r=np.random.default_rng(5); n=int(.11*SR); h=r.normal(size=n)*np.exp(-np.arange(n)/(n/6)); h/=np.sqrt((h**2).sum()); y=np.r_[np.zeros(300),x,np.zeros(1800)]; y=y+.055*fftconvolve(y,h)[:len(y)]; e=np.sqrt(np.convolve(y**2,np.ones(1200)/1200,'same')+1e-9); y=y*np.minimum(1,(.13/np.maximum(e,1e-4))**.45); y=y/rms(y)*.16; y=np.where(np.abs(y)<.8,y,np.sign(y)*(.8+.19*np.tanh((np.abs(y)-.8)/.19))); y[-900:]*=np.linspace(1,0,900); return y
if __name__=='__main__':
    for w in sys.argv[1]:
        for ev,L in T[w].items():
            for i,t in enumerate(L): x,wr,sy=line(w,t); y=finish(body(w,x)); gen.save(f'f4/{w}_{ev}_{i}.wav',y.astype(np.float32),SR); print(w,ev,i,'wer %.2f synth %.2f sec %.1f'%(wr,sy,len(y)/SR),t[:50],flush=True)
