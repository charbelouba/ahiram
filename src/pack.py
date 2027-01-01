import sys,glob,os,json,struct,subprocess,numpy as np,soundfile as sf
sys.path.insert(0,'/home/claude/snd/yam'); sys.path.insert(0,'.')
import tag; from music import *; from scipy.signal import resample_poly
N=tag.N; ix={n:i for i,n in enumerate(N)}
def judge(x): s=tag.score(resample_poly(x,2,3).astype(np.float32)); return s
def rd(f): return sf.read(f)[0]
def pit(x,r): return np.interp(np.arange(int(len(x)/r))*r,np.arange(len(x)),x)
bad=lambda s:max(s[ix[k]] for k in('Crying, sobbing','Baby cry, infant cry'))
hum=lambda s:max(s[ix[k]] for k in('Speech','Breathing','Baby cry, infant cry','Crying, sobbing','Cough','Gasp','Sigh','Burping, eructation'))
K={}
top=lambda s:' '.join(f'{N[i][:14]} {s[i]:.2f}' for i in np.argsort(-s)[:4])
for f in sorted(glob.glob('out/*.wav')):
    b=os.path.basename(f)[:-4]; k,w,n=b.split('_')
    if k=='sc': continue
    x=rd(f); s=judge(x); h=hum(s)
    if h>(.45 if k=='la' else .33): print('out:',b,top(s)); continue
    K.setdefault({'ti':'mo'}.get(k,k)+'_'+w,[]).append(x)
# the scream: a torn throat on top, a roar out of the chest under it
rn=np.random.default_rng(5); R=[rd(f) for f in sorted(glob.glob('out/at_m_*.wav'))]; T=[]
for f in sorted(glob.glob('out/sc_*.wav')):
    w=os.path.basename(f)[3]
    for r in(.8,.92):
        for a in range(4):
            x=pit(rd(f),r); y=np.zeros(len(x)); u=pit(R[int(rn.integers(len(R)))],rn.uniform(.62,.78)); o=0
            while o<len(x): e=min(len(x)-o,len(u)); y[o:o+e]+=(u[:e]*np.minimum(1,np.arange(e)/400)*np.minimum(1,np.arange(e)[::-1]/1500)); o+=int(len(u)*.8)
            rms=lambda z:np.sqrt((z**2).mean())+1e-9; env=smooth(len(x),rn,40,.5); z=x/rms(x)*(1+.5*np.clip(env,-1,1))+y/rms(y)*1.0; z=np.tanh(z*.35); s=judge(z); g=s[ix['Screaming']]+.6*s[ix['Roar']]+.5*s[ix['Growling']]-2*bad(s)-s[ix['Speech']]; T.append((g,w,z/np.abs(z).max()*.9,top(s),os.path.basename(f)))
T.sort(key=lambda t:-t[0]); cnt={}
for t in T:
    if cnt.get(t[4],0)>=3 or t[0]<.14 or any(q in t[3] for q in('Music','Police','Emergency','Siren')): continue
    cnt[t[4]]=cnt.get(t[4],0)+1; K.setdefault('sc_'+t[1],[]).append(t[2]); print('scream',round(t[0],2),t[4],t[3])
# the big laugh at the start of the first night: one of them has seen you, then the whole town
L=[rd(f) for f in sorted(glob.glob('out/la_m_*.wav'))]; W=[rd(f) for f in sorted(glob.glob('out/la_w_*.wav'))]; J=sorted(range(len(L)),key=lambda i:-(judge(L[i])[ix['Laughter']]+judge(L[i])[ix['Chuckle, chortle']])); print('laugh from',J[:4])
best=None
from laugh import dead,env,rd as rl,n
Q='/home/claude/snd/now/'; st=lambda x,p,g:np.stack([x*np.sqrt(1-p),x*np.sqrt(p)])*g
def pulses(x): e=env(x,9); e=e/e.max(); return int(((e[1:-1]>e[:-2])&(e[1:-1]>=e[2:])&(e[1:-1]>.25)).sum())
C=sorted([(f,dead(rl(Q+f+'.wav'),.7,3,.22,.3)) for f in('la_m_04','la_m_05','la_m_06','la_m_12','la_m_07','la_m_09')],key=lambda q:abs(pulses(q[1])/(len(q[1])/SR)-5)); print([(f,pulses(x),round(len(x)/SR,1)) for f,x in C])
A,B0=C[0][1],C[1][1]; t1=len(A)/SR+.2; M=[(0,st(A,.5,1.1)),(t1,st(B0,.5,1.25))]; t0=t1+len(B0)/SR*.35
for i,f in enumerate(('la_w_01','la_m_06','la_w_06','la_m_12','la_w_09','la_m_08','la_w_11')): M.append((t0+.3*i+rn.uniform(0,.3),st(dead(rl(Q+f+'.wav'),rn.uniform(.74,.9),20+i,.2,.3),[.1,.9,.25,.75,.05,.95,.5][i],.55)))
d=max(t+x.shape[1]/SR for t,x in M)+1.4; y=room(mix(M,d),rn,.2)[:,:int(d*SR)]; y=np.tanh(y*1.5); print([top(judge(y.mean(0)[int(q*SR):int((q+2)*SR)])) for q in range(0,int(d)-1,2)]); best=(0,y/np.abs(y).max()*.95,'',0,0)
for w,F in(('m',(3,4,5,6,9,12)),('w',(0,1,4,5,6,9))):
    for i in F: K['la_'+w].append(dead(rl(Q+f'la_{w}_{i:02d}.wav'),.86,40+i,.2,.28))
print('big laugh',best[0],best[2],best[3:],best[1].shape[1]/SR); sf.write('mus/laugh.wav',best[1].T,SR)
def mp3(x,ch,br): 
    p=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-c:a','libmp3lame','-b:a',br,'-f','mp3','-'],input=x.astype('<f4').tobytes(),capture_output=True); assert p.returncode==0,p.stderr; return p.stdout
H={}; B=b''
def put(k,x,ch,br):
    global B; m=mp3(x,ch,br); H[k]=[round(len(x)/SR,2),len(B),len(m)]; B+=m
for f in('laugh','start0','start1','start2','end0','end1'): x=sf.read(f'mus/{f}.wav')[0]; put('mus_'+f,x*.8,2,'72k')
m=max(len(v) for v in K.values())
for i in range(m):
    for k in sorted(K):
        if i<len(K[k]): x=K[k][i]; put(f'{k}_{i:02d}',x/np.sqrt((x**2).mean())*.1/max(1,np.abs(x/np.sqrt((x**2).mean())*.1).max()/.97),1,'56k')
j=json.dumps(H,separators=(',',':')).encode(); open('dead2.bin','wb').write(struct.pack('<I',len(j))+j+B); print({k:len(v) for k,v in K.items()},len(B))
