# the night changes: own music for the start and the end of a round. Bowed iron, a broken zither, a drum under the ground, and a choir with its mouths shut
import numpy as np, soundfile as sf, sys, subprocess, glob; sys.path.insert(0,'/home/claude/snd/dead2'); from necro import lp,hp,bp,SR,smooth
from scipy.signal import fftconvolve
mt=lambda m:440*2**((m-69)/12)
def adsr(n,a,r,p=1.): t=np.arange(n)/SR; d=n/SR; return np.minimum(1,t/a)**p*np.minimum(1,np.maximum(0,(d-t)/r))**1.2
def bow(m,d,rn,a=1.2,r=1.6,br=900,g=1.,dr=0.):   # five bows on one string, none of them in tune
    n=int(d*SR); y=np.zeros((2,n)); t=np.arange(n)/SR
    for k in range(5):
        f=mt(m+dr*t/d)*2**(rn.normal(0,9)/1200)*np.exp(smooth(n,rn,SR//5,.0035)); ph=np.cumsum(f)/SR+rn.random(); s=2*(ph%1)-1; s=s+.35*rn.normal(size=n)*(.3+.7*(ph%1)); s=lp(s*(1+.25*smooth(n,rn,SR//9,1)),br*rn.uniform(.8,1.3),3); s=s+.5*bp(s,f.mean()*3.1,f.mean()*3.9+60); p=rn.uniform(.2,.8); y[0]+=s*np.sqrt(1-p); y[1]+=s*np.sqrt(p)
    return y*adsr(n,a,r,1.5)*g/3
def pluck(m,d,rn,g=1.,damp=.9962,dirt=.0):   # a zither with rust on its strings, two strings to a note
    n=int(d*SR); y=np.zeros((2,n))
    for c in range(2):
        for q in(0,7+3*rn.random()):
            f=mt(m)*2**((q+rn.normal(0,3))/1200); L=int(SR/f); b=rn.uniform(-1,1,L); b=lp(np.tile(b,2),3200)[L:]; o=np.zeros(n); o[:L]=b
            for i in range(0,n-L,L): j=min(L,n-i-L); w=o[i:i+L]; w2=(w*.5+np.roll(w,1)*.5)*damp**(1+L/300); o[i+L:i+L+j]=w2[:j]
            y[c]+=o
    w=np.sin(2*np.pi*(.7*np.arange(n)/SR+rn.random()))*.0016*SR*.12; ix=np.clip(np.arange(n)+w,0,n-1); y=np.stack([np.interp(ix,np.arange(n),z) for z in y]); return y*g*adsr(n,.002,.5)
def boom(d,rn,f=46,g=1.): n=int(d*SR); t=np.arange(n)/SR; s=np.sin(2*np.pi*np.cumsum(f*(1+1.6*np.exp(-t*26)))/SR)*np.exp(-t*2.6)+.5*lp(rn.normal(size=n),240,3)*np.exp(-t*9)*3; return np.stack([s,s])*g
def scrape(d,rn,g=1.,f0=1700,f1=620):   # metal dragged over stone, far away
    n=int(d*SR); u=np.arange(n)/n; x=rn.normal(size=n); y=np.zeros(n)
    for h in(1,1.47,2.09,2.93): f=(f0+(f1-f0)*u)*h*np.exp(smooth(n,rn,SR//14,.03)); ph=2*np.pi*np.cumsum(f)/SR; y+=np.sin(ph+1.5*lp(x,60))*(.5+.5*np.abs(smooth(n,rn,SR//30,1)))/h
    p=.3+.4*u; return np.stack([y*(1-p),y*p])*g*np.sin(np.pi*u)**1.5
def bell(m,d,rn,g=1.): n=int(d*SR); t=np.arange(n)/SR; y=sum(a*np.sin(2*np.pi*mt(m)*r*t+rn.random()*6)*np.exp(-t*k) for r,a,k in((.5,.5,.7),(1,1,.9),(1.19,.55,1.3),(1.5,.3,1.9),(2.0,.45,2.2),(2.66,.3,3.4),(3.76,.16,5))); return np.stack([y,np.roll(y,90)])*g
_h={}
def room(y,rn,wet=.45,sec=3.2):
    n=int(sec*SR); t=np.arange(n)/SR; out=[]; 
    for c in(0,1):
        h=rn.normal(size=n)*np.exp(-t*2.1)*(1-np.exp(-t*60)); h=lp(h,2300,1)*.6+lp(h*np.exp(-t*3),5200,1)*.4; h/=np.sqrt((h**2).sum()); out.append(fftconvolve(np.r_[y[c],np.zeros(n//2)],h)[:len(y[c])+n//2])
    d=np.pad(y,((0,0),(0,n//2))); return d+wet*np.stack(out)
def mix(L,d):
    y=np.zeros((2,int(d*SR)))
    for at,x in L: a=int(at*SR); e=min(y.shape[1],a+x.shape[1]); y[:,a:e]+=x[:,:e-a]
    return y
def choir(rn,root,d,g):   # the shut mouths: made from the new voices
    F=sorted(glob.glob('/home/claude/snd/dead2/out/hum_x_*.wav')); y=np.zeros((2,int(d*SR)))
    for k in range(5):
        if not F: break
        x=sf.read(F[int(rn.integers(len(F)))])[0]; n=int(d*SR); r=2**(rn.choice([-5,0,2,0,7])/12)*rn.uniform(.97,1.03); q=np.interp(np.arange(int(len(x)/r))*r,np.arange(len(x)),x); q=np.tile(q,1+n//len(q))[:n]*adsr(n,1.6,2.2); p=rn.uniform(.1,.9); y[0]+=q*np.sqrt(1-p); y[1]+=q*np.sqrt(p)
    return lp(y,1100)*g
def start(seed,mot,root=38):
    rn=np.random.default_rng(seed); L=[(0,boom(3,rn,44,.95)),(0,bow(root-12,8.2,rn,.5,3.2,420,.8)),(.2,bow(root,7.6,rn,2.0,2.4,900,.5)),(1.0,bow(root+1,5.8,rn,2.4,1.8,800,.42,-.0)),(2.2,bow(root+7,5.0,rn,1.6,1.6,1000,.36)),(3.6,bow(root+13,3.6,rn,1.4,1.0,1500,.30,.9)),(1.2,scrape(3.8,rn,.030)),(.4,choir(rn,root,7.4,.55))]; t=.55
    for i,(m,l) in enumerate(mot): L+=[(t,pluck(root+m,2.8,rn,.62 if i%3 else .8)),(t+.015,pluck(root+m-12,2.6,rn,.34))]; t+=l
    L+=[(t+.1,boom(3.2,rn,40,1.2)),(t+.1,pluck(root-12,3.4,rn,.8)),(t+.12,bell(root+24,3.5,rn,.11))]; return finish(room(mix(L,t+3.6),rn),t+4.2)
def end(seed,mot,root=38):
    rn=np.random.default_rng(seed); sw=bow(root+1,2.0,rn,.1,1.9,1300,.7)[:,::-1]; L=[(0,sw),(0,bow(root+7,1.9,rn,.1,1.8,1500,.5)[:,::-1]),(1.9,boom(3.5,rn,38,1.1)),(1.9,bow(root-12,6.2,rn,.3,4.2,380,.8)),(2.0,bow(root,5.5,rn,.8,3.6,620,.4,-1.0)),(2.1,choir(rn,root-2,5.6,.5)),(1.95,bell(root+19,4.5,rn,.13))]; t=2.5
    for m,l in mot: L+=[(t,pluck(root+m,3.0,rn,.6))]; t+=l
    return finish(room(mix(L,8.6),rn,.55),8.8)
def finish(y,d): y=y[:,:int(d*SR)]; y=np.stack([hp(c,32) for c in y]); y=y/np.sqrt(np.mean(y**2))*.13; y=np.tanh(y*1.5)/1.5; n=int(1.4*SR); y[:,-n:]*=np.linspace(1,0,n)**1.5; return y/np.abs(y).max()*.92
if __name__=='__main__':
    A=[([(12,.62),(13,.62),(12,.62),(11,.95),(7,.95),(8,1.3),(7,1.0)],11),([(19,.5),(18,.5),(19,.9),(15,.7),(13,.7),(12,1.2),(8,.6),(7,1.1)],23),([(12,1.1),(12,.35),(13,1.1),(20,.7),(19,.7),(13,1.0),(12,1.2)],37)]
    for i,(m,s) in enumerate(A): sf.write(f'mus/start{i}.wav',start(s,m,38+(0,-2,1)[i]).T.astype(np.float32),SR)
    B=[([(19,.55),(13,.55),(12,.9),(8,.9),(7,1.0)],51),([(15,.6),(12,.6),(13,1.0),(7,1.2)],67)]
    for i,(m,s) in enumerate(B): sf.write(f'mus/end{i}.wav',end(s,m,38+(0,-2)[i]).T.astype(np.float32),SR)
