# what is left of a voice when its owner has been dead for a while: the breath is taken out, the throat is bigger and torn, the folds flap at their own pace
import numpy as np, pyworld as pw, glob, sys, os, json, librosa, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
SR=24000
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def load(f):
    x,r=sf.read(f); x=x if x.ndim==1 else x.mean(1); x=resample_poly(x,SR,r) if r!=SR else x; e=librosa.feature.rms(y=x,frame_length=1024,hop_length=256)[0]; g=np.where(e>e.max()*.07)[0]; x=x[max(0,g[0]*256-400):min(len(x),g[-1]*256+1400)]; return x/np.abs(x).max()*.9
_c={}
def parts(f):
    if f not in _c: x=load(f).astype(np.float64); f0,t=pw.harvest(x,SR,f0_floor=55,f0_ceil=700); f0=pw.stonemask(x,f0,t,SR); sp=pw.cheaptrick(x,f0,t,SR); ap=pw.d4c(x,f0,t,SR); e=np.sqrt(sp.mean(1)); _c[f]=(f0,sp,ap,e/e.max())
    return _c[f]
def smooth(n,rn,w,s): k=np.arange(0,n+w,w); return np.interp(np.arange(n),k,rn.normal(0,s,len(k)))
def voice(f,rn,dur,f0,at=None,shift=.85,jit=.05,ap=.12,tilt=0.,flat=0.):   # f0(u) in Hz; at(u): place in the recording; shift<1: a longer throat
    F,sp,A,e=parts(f); n=int(dur*200); u=np.arange(n)/n; pos=(at(u) if at else .02+.96*u)*(len(F)-2); i=pos.astype(int); k=(pos-i)[:,None]; S=np.exp(np.log(sp[i]+1e-12)*(1-k)+np.log(sp[i+1]+1e-12)*k); P=A[i]; nb=S.shape[1]; q=np.arange(nb); s=shift if np.ndim(shift) else np.full(n,shift); S=np.stack([np.interp(q/s[j],q,S[j],right=S[j,-1]*.01) for j in range(n)])
    if flat: m=np.exp(np.log(S).mean(1,keepdims=True)); S=S**(1-flat)*m**flat
    S=S*10**(tilt*np.log2(np.maximum(q,1)/20+1)/10); fv=np.where(F>0,F,np.nan); md=np.nanmedian(fv) if np.isfinite(fv).any() else 150; fl=np.interp(np.arange(len(F)),np.where(F>0)[0],F[F>0]) if (F>0).any() else np.full(len(F),md); infl=np.clip(fl[np.clip(i,0,len(F)-1)]/md,.5,2.0)**.75; jit=jit*rn.uniform(.8,2.2); g=f0(u)*infl*np.exp(smooth(n,rn,7,jit)+smooth(n,rn,40,jit*1.3)); y=pw.synthesize(g.astype(np.float64),S.copy(order='C'),np.clip(P*ap,1e-4,1).copy(order='C'),SR); return y/(np.abs(y).max()+1e-9)
def flap(n,rn,f,d,sh=.9):   # an uneven rattle: every beat another length and another strength
    g=np.ones(n); t=0
    while t<n: T=int(SR/f*rn.uniform(.55,1.6)); a=rn.uniform(1-sh,1); k=np.arange(min(T,n-t))/T; g[t:t+T]=a*(.25+.75*np.exp(-k*3.2)); t+=T
    g=lp(g,420,1); return 1-d+d*g/g.mean()
def torn(x,d): x=x/(np.sqrt(np.mean(x**2))+1e-9)*.16; return np.tanh(x*d+.18*np.tanh(x*d*2.2)**2)-.05
def wet(n,rn,k,amp):   # bubbles in what is left of the lungs
    y=np.zeros(n)
    for _ in range(int(k)):
        L=int(SR*rn.uniform(.012,.05)); a=int(rn.integers(0,max(1,n-L))); q=np.arange(L)/L; f=rn.uniform(140,420)*(1+rn.uniform(.4,1.6)*q*q); y[a:a+L]+=np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*q)**2*rn.uniform(.2,1)
    return y*amp
def env(n,a,b,p=1.): u=np.arange(n)/n; return np.minimum(1,u/a)**.8*np.minimum(1,(1-u)/b)**p
def body(x,rn,wetn=.16): n=int(.16*SR); h=rn.normal(size=n)*np.exp(-np.arange(n)/(n/5)); h=lp(h,2600); h/=np.sqrt((h**2).sum()); y=np.r_[x,np.zeros(n//2)]; return y+wetn*fftconvolve(y,h)[:len(y)]
def done(y,rn,top=4200,lo=65,lev=.17): y=hp(lp(y,top,3),lo); y=body(y,rn); r=np.sqrt(np.mean(y[np.abs(y)>np.abs(y).max()*.05]**2)); y=y/r*lev; y=np.where(np.abs(y)<.75,y,np.sign(y)*(.75+.22*np.tanh((np.abs(y)-.75)/.22))); k=int(.02*SR); y[:60]*=np.linspace(0,1,60); y[-k:]*=np.linspace(1,0,k); return y
def cut(*L): n=min(map(len,L)); return [q[:n] for q in L]
def make(kind,f,seed,w=0):
    rn=np.random.default_rng(seed); U=rn.uniform; W=1.25 if w else 1
    if kind=='ti':   # tired: dragged along, the mouth falls open and shuts again
        L0=len(parts(f)[0])/200; d=np.clip(L0*U(1.0,1.5),1.1,3.2); b=U(72,135)*W; v1,v2=U(.1,.45),U(.1,.4); c=lambda u:b*(1+v1*np.sin(np.pi*u**.7)-v2*u); s=U(.72,.95)*(1.05 if w else 1); zz=U(.25,.8); a=voice(f,rn,d,c,None,s,.05,.10); z=voice(f,rn,d,lambda u:c(u)*U(.49,.51),None,s*.86,.07,.10); a,z=cut(a,z); y=a*.85+z*zz; y=y*flap(len(y),rn,U(24,48),U(.3,.75)); y=torn(y,U(2.5,7)); y=y*env(len(y),.12,.35)+wet(len(y),rn,d*5,.10)*env(len(y),.2,.3); return done(y,rn,U(2800,3800))
    if kind=='hum':   # hummmm: the mouth stays shut
        d=U(2.8,5.0); b=U(68,120)*W; h=U(.25,.6); at=lambda u:h+.06*np.sin(u*9); wr,wa=U(.5,1.1),U(.03,.1); wob=lambda u:b*(1+wa*np.sin(u*d*2*np.pi*wr)+.5*wa*np.sin(u*d*2*np.pi*wr*2.7)+.10*u); a=voice(f,rn,d,wob,at,.62,.025,.04); z=voice(f,rn,d,lambda u:wob(u)*1.5*(1+.006*np.sin(u*40)),at,.7,.03,.04); q=voice(f,rn,d,lambda u:wob(u)*.5,at,.6,.05,.04); a,z,q=cut(a,z,q); y=a+z*U(0,.35)+q*U(.2,.7); y=y*flap(len(y),rn,U(16,26),U(.35,.6)); y=torn(y,U(1.5,3.5)); y=lp(y,U(700,1300),3)+U(.15,.4)*bp(y,900,2000); y=y*env(len(y),.25,.3)+wet(len(y),rn,d*2,.06); return done(y,rn,2400)
    if kind=='la':   # a laugh that has come loose
        d=max(1.0,len(parts(f)[0])/200*U(.95,1.3)); hi=rn.random()<.5; b=(U(170,280) if hi else U(95,165))*W; zz=U(.2,.7); c=lambda u:b*(1.25-.45*u+.10*np.sin(u*d*9)); s=U(.80,1.0); a=voice(f,rn,d,c,None,s,.06,.16); z=voice(f,rn,d,lambda u:c(u)*.5,None,s*.85,.08,.12); q=voice(f,rn,d,lambda u:c(u)*1.06,lambda u:np.clip(.02+.96*u-.012,0,1),s*1.12,.09,.12); a,z,q=cut(a,z,q); y=a*.9+z*zz+q*U(.1,.35); y=y*flap(len(y),rn,U(28,60),U(.25,.65)); y=torn(y,U(2.5,7))*env(len(y),.02,.12)+wet(len(y),rn,d*4,.08); e=np.interp(np.arange(len(y)),np.linspace(0,len(y),200),np.interp(np.linspace(0,1,200),np.linspace(0,1,len(parts(f)[3])),parts(f)[3])); y=y*(.25+.9*e**.7); return done(y,rn,U(3600,4800))
    if kind=='at':   # reaches for you
        d=U(.7,1.2); b=U(75,115)*W; c=lambda u:b*(1+.55*np.sin(np.pi*np.minimum(1,u*1.25)**.8)-.2*u); s=U(.78,.92); a=voice(f,rn,d,c,None,s,.07,.12); z=voice(f,rn,d,lambda u:c(u)*.5,None,s*.84,.08,.1); a,z=cut(a,z); y=(a*.8+z*.8)*flap(len(a),rn,U(34,58),U(.55,.8)); y=torn(y,U(6,10))*env(len(y),.05,.28); return done(y,rn,U(4000,5200),75)
    if kind=='hu': d=U(.35,.6); b=U(80,130)*W; c=lambda u:b*(1.35-.6*u); s=U(.8,.95); a=voice(f,rn,d,c,None,s,.07,.12); z=voice(f,rn,d,lambda u:c(u)*.5,None,s*.85,.08,.1); a,z=cut(a,z); y=(a+z*.7)*flap(len(a),rn,U(36,60),.6); return done(torn(y,U(5,8))*env(len(y),.03,.4)+wet(len(y),rn,3,.15),rn,4200,75)
    if kind=='di':   # falls: the air leaves, and something in it is still angry
        d=np.clip(len(parts(f)[0])/200*U(.9,1.3),.9,2.3); b=U(85,160)*W; zz=U(.25,.8); c=lambda u:b*(1.3-.85*u**.8); s=U(.74,.9); a=voice(f,rn,d,c,None,s,.07,.14); z=voice(f,rn,d,lambda u:np.maximum(24,c(u)*.5),None,s*.84,.09,.12); a,z=cut(a,z); y=(a*.9+z*zz)*flap(len(a),rn,U(24,48),U(.35,.8)); n=len(y); y=torn(y,U(3,8))*env(n,.03,.55,1.3); g=wet(n,rn,d*16,.34)*np.linspace(0,1,n)**1.2*env(n,.1,.2); return done(y+g,rn,U(3200,4200))
    if kind=='cr':   # crawls: short pushes
        d=np.clip(len(parts(f)[0])/200*U(.9,1.3),.8,2.0); b=U(75,135)*W; m=rn.integers(2,4); c=lambda u:b*(1+.25*np.sin(np.pi*((u*m)%1))); s=U(.76,.9); a=voice(f,rn,d,c,None,s,.07,.12); z=voice(f,rn,d,lambda u:c(u)*.5,None,s*.85,.08,.1); a,z=cut(a,z); u=np.arange(len(a))/len(a); y=(a*.9+z*U(.3,.8))*flap(len(a),rn,U(26,50),U(.35,.75))*np.sin(np.pi*((u*m)%1))**.5; return done(torn(y,U(4,7))*env(len(y),.05,.2)+wet(len(y),rn,d*7,.14),rn,3600)
    if kind=='sc':   # the scream of the ones who run
        d=U(1.3,2.3); b=U(280,520)*(1.15 if w else 1); pk=U(1.3,2.0); zz=U(0,.6); c=lambda u:b*(.7+(pk-.7)*np.minimum(1,u/.18)**.6*(1-.35*np.maximum(0,(u-.55)/.45)**1.5)); s=U(.9,1.2); a=voice(f,rn,d,c,lambda u:.25+.5*u,s,.04,.35,tilt=U(0,3),flat=U(0,.3)); z=voice(f,rn,d,lambda u:c(u)*.25,lambda u:.2+.55*u,s*.8,.08,.1); q=voice(f,rn,d,lambda u:c(u)*1.414,lambda u:.3+.4*u,s,.07,.2); a,z,q=cut(a,z,q); n=len(a); y=(a+z*zz+q*U(0,.3))*flap(n,rn,U(55,95),U(.2,.7),.8); y=torn(y,U(2.5,9))*env(n,.04,.35); return done(y,rn,6000,110,.19)
if __name__=='__main__':
    sys.path.insert(0,'/home/claude/snd/yam'); import tag as T
    G=lambda p:sorted(glob.glob(f'/home/claude/snd/now/{p}_*.wav')); gse=[f'/home/claude/snd/cand/gse-zombie-{i}.wav' for i in range(1,6)]
    PLAN=json.loads(os.environ.get('PLAN','null')) or [['ti','m',G('mo_m')+gse[2:3],16,4],['ti','w',G('mo_w'),12,4],['hum','x',G('mo_m')+G('cr_m'),11,4],['la','m',G('la_m'),14,5],['la','w',G('la_w'),11,5],['at','m',G('at_m')+gse[3:],11,5],['at','w',G('at_w'),8,6],['hu','m',G('hu_m'),8,4],['hu','w',G('hu_w'),6,4],['di','m',G('di_m')+G('at_m')[:4],11,4],['di','w',G('di_w'),8,4],['cr','m',G('cr_m')+G('mo_m')[:3],8,4],['cr','w',G('cr_w')+G('mo_w')[:2],6,4],['sc','m',G('at_m')+G('la_m')[:4],6,8],['sc','w',G('at_w')+G('la_w')[:4],6,8]]
    BAD=['Speech','Sigh','Breathing','Gasp','Conversation','Burping, eructation','Snoring','Wheeze','Cough','Throat clearing','Singing','Music','Vehicle','Oink','Pig','Duck','Goat','Sheep','Cattle, bovinae','Moo','Fart','Synthesizer','Keyboard (musical)','Effects unit','Distortion','Didgeridoo','Sound effect','Motorcycle','Motor vehicle (road)','Engine','Silence','Music of Asia','Trumpet','Brass instrument','Musical instrument']; GOOD={'la':['Laughter','Chuckle, chortle','Belly laugh','Snicker','Roar','Growling','Groan'],'sc':['Screaming','Roar','Roaring cats (lions, tigers)','Yell','Wail, moan','Growling']}
    THR={'hum':-.05,'sc':.05,'la':.12}; TOPUP=1
    ix=lambda L:[T.N.index(q) for q in L if q in T.N]; B=ix(BAD); rep={}
    for kind,s,src,cnt,tr in PLAN:
        g=ix(GOOD.get(kind,['Roar','Growling','Groan','Grunt','Roaring cats (lions, tigers)'])); C=[]; 
        for k in range(cnt*tr):
            f=src[k%len(src)]; seed=7919*len(rep)+k*31+5; y=make(kind,f,seed,s=='w'); x=resample_poly(y,2,3).astype(np.float32); v=T.score(x); fl=float(librosa.feature.spectral_flatness(y=x).mean()); ce=float(librosa.feature.spectral_centroid(y=x,sr=16000).mean()); C.append((float(v[g].sum()-v[B].sum()*1.1)-max(0,fl-.012)*12,y,f.split('/')[-1],fl,ce,[T.N[i][:14]+' %.2f'%v[i] for i in np.argsort(-v)[:4]]))
        C.sort(key=lambda c:-c[0]); out=[]; used={}
        for c in C:
            if used.get(c[2],0)>=3 or (c[0]<THR.get(kind,.15) and len(out)>=4): continue
            used[c[2]]=used.get(c[2],0)+1; out.append(c)
            if len(out)==cnt: break
        for i,c in enumerate(out): sf.write(f'out/{kind}_{s}_{i:02d}.wav',c[1].astype(np.float32),SR)
        rep[kind+s]=1; print(kind,s,len(out),'score %.2f..%.2f'%(out[0][0],out[-1][0]),'flat %.3f'%np.mean([c[3] for c in out]),'cent %d'%np.mean([c[4] for c in out]),'sec %.1f'%np.mean([len(c[1])/SR for c in out]),'|',out[0][5],out[-1][5],flush=True)
