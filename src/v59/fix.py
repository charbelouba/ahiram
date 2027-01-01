import rec,gen,os,numpy as np
for w,ev,i in (('L','round',0),('L','dogs',1),('B','to_L',1),('L','kill',0)):
    t=rec.T[w][ev][i]; best=None
    for s in range(1,10):
        x,sy,wr,mv=rec.take(w,t,s); d=len(x)/rec.SR/len(t.split()); c=wr*4.5+sy*1.5+max(0,d-.62)*6
        if best is None or c<best[0]: best=(c,x,wr,sy,d)
    y=rec.finish(rec.tape(best[1].astype(float),rec.TAPE[w])); gen.save(f'f/{w}_{ev}_{i}.wav',y.astype(np.float32),rec.SR); print(w,ev,i,best[2:],flush=True)
