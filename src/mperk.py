import sys,time; sys.path.insert(0,'/home/claude/eng/ww'); from sdf import *; import m6
for n in sys.argv[1:] or ['roh','hadid','yalla','taktak','jallab']: t=time.time(); save('k_'+n,getattr(m6,n)().mesh(30000)); print(round(time.time()-t),'s',flush=True)
