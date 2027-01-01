import json,struct,subprocess,glob,os,sys
def mp3(f): return subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','56k','-map_metadata','-1','-f','mp3','-'],capture_output=True).stdout
def sec(f): return round(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout),2)
def write(p,L,B): j=json.dumps(L,separators=(',',':')).encode(); open(p,'wb').write(struct.pack('<I',len(j))+j+B); print(p,len(L),round(len(B)/1e6,2),'MB')
if sys.argv[1]=='talk':
    from chars import T; L,B={},b''
    for w in T:
        for ev in T[w]:
            for i in range(len(T[w][ev])): f=f'f/{w}_{ev}_{i}.wav'; m=mp3(f); L[f'{w}_{ev}_{i}']=[sec(f),len(B),len(m)]; B+=m
    write('/home/claude/ahiram/snd/talk2.bin',L,B)
else:
    import importlib.util as U; s=U.spec_from_file_location('s','/home/claude/ac/v2/v59/story.py'); S=U.module_from_spec(s); s.loader.exec_module(S); L,B={},b''
    def fnv(t):
        h=0x811c9dc5; b=t.encode('utf-16-le')
        for i in range(0,len(b),2): h^=b[i]|b[i+1]<<8; h=(h*0x01000193)&0xffffffff
        return '%08x'%h
    for k in S.S3:
        f=f's/{k}.wav'
        if not os.path.exists(f): print('missing',k); continue
        m=mp3(f); q=json.load(open(f's/{k}.json')); L[fnv(S.plain(S.S3[k]))]=[q['sec'],len(B),len(m)]+([q['turn']] if q['turn'] else []); B+=m
    write('/home/claude/ahiram/snd/story.bin',L,B)
