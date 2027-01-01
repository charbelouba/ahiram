# the story, third telling: the watchman is a German, half mad, close and clear on the radio. Nothing bends his voice afterwards. python3 recstory.py [keys]
import sys,os,json,zlib,re,warnings; warnings.filterwarnings('ignore'); R='/home/claude/tts2/'; sys.path[:0]=[R,R+'v32','/home/claude/ac/v2/v32']; os.chdir(R)
import numpy as np, tell38 as D, tell as T, ears, gen; from scipy.signal import fftconvolve
sys.path[:0]=[R+'v59',R+'acc']; import importlib.util as U; _s=U.spec_from_file_location('s59','/home/claude/ac/v2/v59/story.py'); S=U.module_from_spec(_s); _s.loader.exec_module(S)
import acc; from cast import J; SR=24000; W=R+'v59/s/'; os.makedirs(W,exist_ok=True); os.makedirs(R+'v59/ks',exist_ok=True); OLD=dict(D.ALL)
who=lambda k: 'watch' if OLD[k][0] in('watch','tell') else OLD[k][0]
REF={}
def ref(m):
    if m not in REF:
        L={'n':[('I have counted them all night. One of them was counting me.',3),('Ha ha! You hear that? Somebody is walking in the walls again!',0),('Nobody believes an old man. Nobody. And now they are all dead.',3)],'p':[('No, no, no! Do not open the door! I told you, never open that door!',1),('What is that? What is that? Get away from there!',6),('Put it back! Are you mad? Put it back!',1)],'l':[('I have sat here every night, and every night it came a little closer.',3),('Nobody believes an old man. Nobody. And now they are all dead.',4),('So quiet. So very, very quiet.',3)]}[m]
        a=J(*[acc.say('de',t,i,ls=1.0 if m!='l' else 1.1,ns=.75)[0] for t,i in L]); REF[m]=(a/np.abs(a).max()*.8).astype(np.float32); gen.save(R+f'v59/ref_g{m}.wav',REF[m],SR)
    return REF[m]
SND=[('Jbeil','Jubail'),('Steh auf','Shtay owf'),('Gott sei Dank','Gott zye dunk'),('Sehr gut','Zair goot'),('Wunderbar','Voonderbar'),('wunderbar','voonderbar'),('Ach,','Ahh,'),('ach,','ahh,'),('Nein','Nine'),('nein','nine'),('Weg!','Veck!')]
def zed(t): return re.sub(r'\b([Tt])h(e|is|at|ey|em|ere|en|ese|ose|ink|ing|ree|ank|eir|an|ousand)\b',lambda m:(('S' if m[1]=='T' else 's') if m[2] in('ink','ing','ree','ank','ousand') else ('Z' if m[1]=='T' else 'z'))+m[2],t)
def wsay(mood,text,N=6):
    t=text.strip(); t=t if t[-1] in '.!?,' else t+'.'; h=t
    for a,b in SND: h=h.replace(a,b)
    best=None; wd=max(1,len(t.split()))
    for i in range(N):
        k=R+'v59/ks/%08x_%d'%(zlib.crc32((mood+'|'+t).encode()),i)
        if os.path.exists(k+'.json'): x=np.load(k+'.npy').astype(float); s,wr,sd=json.load(open(k+'.json'))
        else: x=T.pk(zed(h) if i%2==0 else h,ref(mood),seed=i*17+3,temp=[.78,.84,.72,.9,.68,.95][i%6]); x=T.trim(x) if len(x)>2400 else np.zeros(4800,np.float32); s,wr,sd,_=T.judge(x,t,2); np.save(k+'.npy',np.asarray(x,np.float16)); json.dump([s,wr,sd],open(k+'.json','w'))
        _p=ears.f0(gen.rs(np.asarray(x,np.float32),SR,16000)); _v=_p[_p>0]; _f=float(np.median(_v)) if len(_v) else 0; d=len(x)/SR; c=(0 if 85<_f<(185 if mood!='p' else 225) else .9)+wr*4.2+s*3-min(sd,20)*.07+max(0,d/wd-.8)*4+max(0,.15-d/wd)*20
        if best is None or c<best[0]: best=(c,np.asarray(x,float),s,wr,sd,i)
        if best[3]<.17 and best[2]<(.45 if i==0 else .7) or i>=2 and best[3]<.3: break
    return best
def watch(key):
    r=np.random.default_rng(zlib.crc32(key.encode())); y=np.zeros(int(.05*SR)); turn=[]; info=[]; slow=1.15 if key[:2]=='st' else 1.0
    for q in T.tokens(S.S3[key]):
        if q[0]=='gap': y=np.r_[y,np.zeros(int((r.uniform(.60,.95) if q[1] else r.uniform(.16,.32))*slow*SR))]
        elif q[0]=='fx': x={'g':lambda:T.clip('gasp',r,.7,.9),'b':lambda:T.clip('breath',r,.5,.9),'c':lambda:T.clip('laugh',r,.62,.92)}[q[1]](); y=np.r_[y,x,np.zeros(int(.06*SR))]
        elif q[0]=='say':
            b=wsay('n' if q[1] in 'Hw' else q[1],q[2]); info.append('%s wer %.2f synth %.2f #%d'%(q[2][:22],b[3],b[2],b[5])); x=b[1]
            if q[1]=='H': z,pre=T.turned(x,r); a=max(0,len(y)-int(.35*SR)); y=T.at(y,z,a); turn.append([round((a+pre)/SR,2),round((a+len(z))/SR-.4,2)])
            else: x=T.fade(x/T.rms(x)*.085*{'p':1.12,'l':.9}.get(q[1],1),90,700); y=np.r_[y,x]
    if OLD[key][0]=='tell': y=T.hi(T.lo(y,9500,2),80,2); y=T.room(y,r,.14,1.4)
    else:   # the radio: a click, a breath of air, a little edge; every word stays clear
        y=T.hi(T.lo(y,7200,2),150,2); y=np.tanh(y*1.7/.3)*.3/1.7+.10*T.bp(y,1800,4200); y=T.room(y,r,.045,.35); d=T.bp(r.normal(size=len(y)),900,5200); d=d/T.rms(d)*.0016; y=np.r_[T.static(r,.05,.4),y+d,T.static(r,.07,.3)]; turn=[[a+.05,b+.05] for a,b in turn]
    e=np.sqrt(np.convolve(y**2,np.ones(1800)/1800,'same')+1e-9); y=y*np.minimum(1.25,(.115/np.maximum(e,2e-3))**.28); y=y/T.rms(y)*.15; y=np.where(np.abs(y)<.8,y,np.sign(y)*(.8+.19*np.tanh((np.abs(y)-.8)/.19))); return y,turn,info
def other(key): T.ALL[key]=(OLD[key][0],('[p]' if key=='l_radio' else '')+S.S3[key]); return D.tell(key)
if __name__=='__main__':
    for k in (sys.argv[1:] or S.S3):
        if os.path.exists(W+k+'.json') and not os.environ.get('AGAIN'): continue
        y,turn,info=(watch if who(k)=='watch' else other)(k); gen.save(W+k+'.wav',y.astype(np.float32),SR); z=gen.rs(y.astype(np.float32),SR,16000); h=ears.asr(np.r_[np.zeros(3000),z[:16000*28],np.zeros(5000)].astype(np.float32)); wr=ears.wer(S.plain(S.S3[k]),h); json.dump({'sec':round(len(y)/SR,2),'turn':turn,'wer':round(float(wr),2)},open(W+k+'.json','w')); print('%-9s %-6s %.1fs wer %.2f %s | %s'%(k,who(k),len(y)/SR,wr,'; '.join(info),h[:160]),flush=True)
    print('STORY DONE',flush=True)
