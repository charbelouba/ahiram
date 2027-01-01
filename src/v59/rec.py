# records the four with their accents. No machine bends the voice afterwards: only the best of several takes, and the speed of the tape
import sys,os,zlib,json,re,subprocess,numpy as np; sys.path[:0]=['/home/claude/tts2/v59','/home/claude/tts2/acc','/home/claude/tts2','/home/claude/ac/v2/v16']
import acc,gen,ears; from cast import J,SR,ref as r0; from t3 import pk; from act import trim; from chars import T; from scipy.signal import fftconvolve,butter,sosfilt
os.makedirs('k',exist_ok=True); os.makedirs('f',exist_ok=True); _r={}
def ref(w):
    if w not in _r:
        a=r0(w) if w!='W' else J(*[acc.say('sc',t,62,ls=1.15,ns=.75,nw=.8)[0] for t in ('Get away from there, you wee devil! I have kept this light for forty years!','Och, my knee! My knee! Who let the dogs out?','Aye, laddie. I have seen waves as high as churches.')]); _r[w]=(a/np.abs(a).max()*.8).astype(np.float32); gen.save(f'ref_{w}.wav',_r[w],SR)
    return _r[w]
TH=lambda t:re.sub(r'\b([Tt])h(e|is|at|ey|em|ere|en|ese|ose|ink|ing|ree|ank|eir|an)\b',lambda m:('Z' if m[1]=='T' else 'z')+m[2] if m[2] not in('ink','ing','ree','ank') else ('S' if m[1]=='T' else 's')+m[2],t)
TAPE={'L':1.0,'S':1.0,'W':.93,'B':.97}
def rms(x): n=480; e=np.array([np.mean(x[i:i+n]**2) for i in range(0,max(1,len(x)-n),n)]); return np.sqrt(np.sort(e)[-max(1,len(e)//2):].mean()+1e-12)
def take(w,t,s,say=None):
    f='k/%s_%08x_%d'%(w,zlib.crc32(t.encode()),s)
    if os.path.exists(f+'.json'): return np.load(f+'.npy'),*json.load(open(f+'.json'))
    x=pk(say or t,ref(w),seed=s*17+3,temp=.78+.05*(s%4)); x=trim(x) if len(x)>2400 else np.zeros(4800,np.float32); y=gen.rs(x,SR,16000); q=ears.tag(np.r_[y,np.zeros(3200)].astype(np.float32)); p=ears.f0(y); v=p[p>0]; st=12*np.log2(v/np.median(v)) if len(v)>9 else np.zeros(1); m=[float(q['Speech synthesizer']),float(ears.wer(t,ears.asr(np.r_[np.zeros(3000),y,np.zeros(6000)].astype(np.float32)))),float(np.percentile(st,90)-np.percentile(st,10))]; np.save(f+'.npy',x.astype(np.float32)); json.dump(m,open(f+'.json','w')); return x,*m
def line(w,t,N=2,M=5,say=None):
    best=None; n=len(t.split())
    for s in range(1,M+1):
        if best and (s>N and best[2]<.34 or best[2]<.15 and best[3]<.55): break
        x,sy,wr,mv=take(w,t,s,say if s%2 else None); d=len(x)/SR; c=min(wr,1)*4.5+sy*2.4-min(mv,18)*.07+max(0,d/n-.8)*4+max(0,.15-d/n)*20
        if best is None or c<best[0]: best=(c,x,wr,sy)
    return best[1].astype(float),best[2],best[3]
def tape(x,k): return x if k==1 else gen.rs(x.astype(np.float32),int(SR*k),SR).astype(float)
def finish(x):
    x=sosfilt(butter(2,75,'high',fs=SR,output='sos'),x); x=x/rms(x)*.085; r=np.random.default_rng(5); n=int(.11*SR); h=r.normal(size=n)*np.exp(-np.arange(n)/(n/6)); h/=np.sqrt((h**2).sum()); y=np.r_[np.zeros(300),x,np.zeros(1800)]; y=y+.05*fftconvolve(y,h)[:len(y)]; e=np.sqrt(np.convolve(y**2,np.ones(1200)/1200,'same')+1e-9); y=y*np.minimum(1,(.13/np.maximum(e,1e-4))**.45); y=y/rms(y)*.16; y=np.where(np.abs(y)<.8,y,np.sign(y)*(.8+.19*np.tanh((np.abs(y)-.8)/.19))); y[-900:]*=np.linspace(1,0,900); return y
if __name__=='__main__':
    for w in sys.argv[1]:
        for ev,L in T[w].items():
            for i,t in enumerate(L):
                f=f'f/{w}_{ev}_{i}.wav'
                if os.path.exists(f): continue
                x,wr,sy=line(w,t,say=TH(t) if w=='S' else None); y=finish(tape(x,TAPE[w])); gen.save(f,y.astype(np.float32),SR); print(w,ev,i,'wer %.2f synth %.2f sec %.1f'%(wr,sy,len(y)/SR),t[:50],flush=True)
    print('DONE',sys.argv[1],flush=True)
