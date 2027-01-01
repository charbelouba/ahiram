# English words in the sounds of another language: a strong, real accent. Only used as a sample for the actor.
import json,numpy as np,onnxruntime as ort,sys,re,os
sys.path[:0]=['/home/claude/tts2']; import gen
try: from piper_tts.phonemize_espeak import EspeakPhonemizer; PH=EspeakPhonemizer(); phon=lambda t,v:[p for s in PH.phonemize(v,t) for p in list(s)+[' ']]
except Exception as e: print('piper',e); raise
M={'de':('vits-piper-de_DE-thorsten_emotional-medium','de_DE-thorsten_emotional-medium'),'it':('vits-piper-it_IT-riccardo-x_low','it_IT-riccardo-x_low'),'ru':('vits-piper-ru_RU-irina-medium','ru_RU-irina-medium'),'ar':('vits-piper-ar_JO-kareem-medium','ar_JO-kareem-medium'),'sc':('vits-piper-en_GB-vctk-medium','en_GB-vctk-medium')}
# longest first
MAP={'de':[('əʊ','oː'),('oʊ','oː'),('eɪ','eː'),('ɛə','ɛɐ'),('θ','s'),('ð','z'),('w','v'),('ɹ','ʁ'),('æ','ɛ'),('ʌ','a'),('ɒ','ɔ'),('ɑː','aː'),('ɜː','œɐ'),('ɐ','a'),('ɫ','l'),('ɚ','ɐ'),('dʒ','tʃ'),('ɾ','t'),('ʒ','ʃ'),('ᵻ','ɪ')],
'it':[('əʊ','o'),('oʊ','o'),('eɪ','ˈe'),('θ','t'),('ð','d'),('ɹ','r'),('æ','a'),('ʌ','a'),('ɒ','ɔ'),('ɑː','a'),('ɜː','ɛr'),('ɐ','a'),('ə','a'),('ɪ','i'),('iː','i'),('ʊ','u'),('uː','u'),('ɔː','o'),('h',''),('ɾ','t'),('ᵻ','i'),('ɚ','er'),('ŋ','nɡ')],
'ru':[('əʊ','o'),('oʊ','o'),('eɪ','ˈɛj'),('aɪ','aj'),('aʊ','aw'),('θ','s'),('ð','z'),('w','v'),('ɹ','r'),('æ','ɛ'),('ʌ','a'),('ɒ','o'),('ɑː','a'),('ɜː','ɛr'),('ɐ','ɐ'),('ɪ','i'),('iː','i'),('ʊ','u'),('uː','u'),('ɔː','o'),('h','x'),('ŋ','n'),('ɾ','d'),('ᵻ','ɨ'),('ɚ','ɛr'),('l','ɫ')],
'ar':[('əʊ','oː'),('oʊ','oː'),('eɪ','eː'),('θ','s'),('ð','z'),('p','b'),('v','f'),('ɹ','r'),('æ','a'),('ʌ','a'),('ɒ','o'),('ɑː','aː'),('ɜː','er'),('ɐ','a'),('ə','a'),('ɪ','i'),('ʊ','u'),('ɔː','oː'),('ŋ','nɡ'),('ɾ','t'),('ᵻ','i'),('ɚ','er'),('ɛ','e')],
'sc':[('əʊ','oː'),('oʊ','oː'),('eɪ','eː'),('ʊ','ʉ'),('uː','ʉ'),('ɒ','ɔ'),('ɑː','a'),('æ','a'),('ɜː','ɛr'),('ɹ','r')]}
S={}
def say(lang,text,sid=None,ls=1.0,ns=.7,nw=.9,own=False):
    d,n=M[lang]; D='/home/claude/tts2/acc/'+d+'/'
    if lang not in S: S[lang]=(ort.InferenceSession(D+n+'.onnx',providers=['CPUExecutionProvider']),json.load(open(D+n+'.onnx.json')))
    s,j=S[lang]; p=''.join(phon(text,'en-gb-x-rp' if lang!='sc' else 'en-gb-scotland'))
    if lang!='sc':
        for i,(a,b) in enumerate(MAP[lang]): p=p.replace(a,chr(0xE000+i))
        for i,(a,b) in enumerate(MAP[lang]): p=p.replace(chr(0xE000+i),b)
    if lang in('de','ru'): p=re.sub(r'([bdɡvz])(?=[ ,.!?]|$)',lambda m:{'b':'p','d':'t','ɡ':'k','v':'f','z':'s'}[m[1]],p)   # hard ends
    m=j['phoneme_id_map']; I=list(m['^'])+list(m['_'])
    for c in p:
        if c in m: I+=m[c]+m['_']
    I+=m['$']; x=np.array([I],np.int64); f={'input':x,'input_lengths':np.array([len(I)],np.int64),'scales':np.array([ns,ls,nw],np.float32)}
    if j['num_speakers']>1: f['sid']=np.array([sid or 0],np.int64)
    a=s.run(None,f)[0].squeeze().astype(np.float32); sr=j['audio']['sample_rate']; a/=np.abs(a).max()+1e-9; return gen.rs(a*.8,sr,24000),p
if __name__=='__main__':
    for l,t,sid in (('de','What is this? Who is there? I am the watchman! I have been sitting here with the radio for three thousand years.',0),('it','Oh my God, did you see that? This is the best night of my life!',None),('ru','Oh, please, darling. What do you think you are doing with that? Put it down.',None),('ar','Hello, my friend! Welcome! Please, sit down, you must be very hungry.',None),('sc','Get away from there, you wee devil! I have kept this light for forty years.',5)):
        a,p=say(l,t,sid); gen.save(f't_{l}.wav',a,24000); print(l,len(a)/24000,p)
