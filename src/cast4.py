import sys,numpy as np; sys.path[:0]=['/home/claude/tts2','/home/claude/ac/v2/v16','/home/claude/tts2/v31']
import gen,ears,json; from t3 import pk; from act import bend,trim; from chars import T
SR=24000
REF={'L':"Ha ha ha! Did you see that? No way! Okay, okay, okay, watch me now! Oh, I love this! Come on, come on! Who wants some? Woo! Let's go!",
'S':"Oh, please. Is that all? You should have called me first, darling. Hmm. Interesting. No. No, I do not think so. Well, well. Look at you. That is mine now.",
'W':"Bah! In my day, we did it with one hand, in the dark, in the rain! Hah! You young people! Get away from there! Agh, my knee. My knee! What? Speak up! I can not hear you!",
'B':"Oh! Oh, hello! Ho ho ho! Excuse me. Sorry, sorry! Is there any soup? No? Oh, that is a pity. I am so hungry. Oh, thank you! Thank you! That is so kind of you!"}
# who: [voice, speed, pitch, liveliness]
C={'L':[(14,1.08,1.0,1.3),(18,1.08,.96,1.25),(15,1.08,1.0,1.35)],'S':[(6,1.0,1.06,1.5),(21,1.02,1.0,1.3),(5,1.0,1.0,1.3),(22,1.0,.97,1.3)],'W':[(26,.94,.92,1.5),(27,.95,.94,1.5),(19,.94,1.0,1.4),(24,.94,.88,1.5)],'B':[(17,.96,.84,1.5),(11,.96,.80,1.5),(16,.95,.82,1.5)]}
if __name__=='__main__':
    for w in sys.argv[1]:
        for n,(sid,sp,p,r) in enumerate(C[w]):
            a=np.array(gen.kokoro().generate(REF[w],sid=sid,speed=sp).samples,np.float32); a=np.asarray(bend(a,p,1,r,0,1),np.float32); a=a/np.abs(a).max()*.8; gen.save(f'c4/ref_{w}{n}.wav',a,SR); R=[]
            for i,t in enumerate([T[w]['kill'][0],T[w]['hurt'][0],T[w]['idle'][0]]):
                x=trim(pk(t,a,seed=i*7+3,temp=.8)); gen.save(f'c4/{w}{n}_{i}.wav',x,SR); y=gen.rs(x,SR,16000); q=ears.tag(y); f=ears.f0(y); v=f[f>0]; st=12*np.log2(v/np.median(v)); R.append((q['Speech synthesizer'],ears.wer(t,ears.asr(np.r_[np.zeros(3000),y,np.zeros(6000)].astype(np.float32))),np.median(v),np.percentile(st,90)-np.percentile(st,10),len(x)/SR))
            print(w,n,sid,'synth %.2f wer %.2f f0 %.0f move %.1f sec %.1f'%tuple(np.mean(R,0)),flush=True)
