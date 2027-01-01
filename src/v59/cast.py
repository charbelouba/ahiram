# samples with an accent, and the actor speaking respelled words with them
import sys,numpy as np,json; sys.path[:0]=['/home/claude/tts2/acc','/home/claude/tts2','/home/claude/ac/v2/v16']
import acc,gen,ears; from t3 import pk; from act import bend,trim
SR=24000; J=lambda *x:np.concatenate([np.r_[a,np.zeros(int(.22*SR),np.float32)] for a in x]).astype(np.float32)
def ref(w):
    if w=='watch0': a=J(acc.say('de','Ha ha! You hear that? Somebody is walking in the walls again!',0)[0],acc.say('de','No, no, no! Do not open the door! I told you, never open that door!',6)[0],acc.say('de','I have counted them all night. One of them was counting me.',3)[0])
    if w=='watch1': a=J(acc.say('de','Ha ha! You hear that? Somebody is walking in the walls again!',0)[0],acc.say('de','I have counted them all night. One of them was counting me. Very good, very good!',0)[0],acc.say('de','What was that? Who is there?',6)[0])
    if w=='L': a=J(*[acc.say('it',t,ls=.92)[0] for t in ('Oh my God, did you see that? This is the best night of my life!','Come on, come on! Who wants some? Look at me, I am beautiful!','No, no, no! Not the hair! Anything but the hair!')])
    if w=='S': a=J(*[acc.say('ru',t,ls=1.05)[0] for t in ('Oh, please, darling. Is that all you can do?','I have seen worse at the bottom of the sea. Put it down, it is mine now.','Well, well. Look at you. You are late, and you are ugly.')])
    if w=='B': a=J(*[acc.say('ar',t,ls=1.0)[0] for t in ('Hello, my friend! Welcome, welcome! Please, sit down, you must be hungry.','Oh no, I am so sorry! Excuse me, excuse me!','Thank you, thank you! God bless your hands.')])
    if w=='W': a=J(*[acc.say('sc',t,98,ls=1.25,ns=.5,nw=.6)[0] for t in ('Get away from there, you wee devil! I have kept this light for forty years.','In my day we did it with one hand, in the dark, in the rain.','What? Speak up! I can not hear you!')])
    a=a/np.abs(a).max()*.8; return a
T={'watch':('What was that? Who opened the door?','Vot vas zat? Who opened ze door?'),'watchb':('They are not angry with you. They are only tired.','Zey are not angry vis you. Zey are only tired.'),'L':('Did you see that? Tell me somebody saw that!','Did you see dat? Tell-a me somebody saw dat!'),'S':('This is not for me. This is for all of us.','Zis is not for me. Zis is for all of us.'),'B':('Please stop coming! I do not want to do this.','Blease stob coming! I do not want to do zis.'),'W':('I kept that light burning for forty years.','Ah kept that licht burnin for forty years.')}
if __name__=='__main__':
    for w in sys.argv[1:]:
        a=ref(w); gen.save(f'ref_{w}.wav',a,SR); k=w[:5] if w.startswith('watch') else w
        for kk in ([k,k+'b'] if k=='watch' else [k]):
            for sp in (0,1):
                R=[]
                for s in (1,2,3): x=trim(pk(T[kk][sp],a,seed=s*11,temp=.8)); gen.save(f'o_{w}_{kk}{sp}_{s}.wav',x,SR); y=gen.rs(x,SR,16000); h=ears.asr(np.r_[np.zeros(3000),y,np.zeros(5000)].astype(np.float32)); p=ears.f0(y); v=p[p>0]; R.append((round(len(x)/SR,1),round(float(np.median(v))),round(float(np.std(12*np.log2(v/np.median(v)))),1),round(float(ears.tag(y)['Speech synthesizer']),2),h))
                print(w,'respelled' if sp else 'plain',*R,sep='\n   ',flush=True)
