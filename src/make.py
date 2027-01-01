import sys,time; sys.path.insert(0,'/home/claude/eng/ww'); from sdf import save; import m1
try: import m2
except ImportError: m2=None
try: import m3
except ImportError: m3=None
F={k:getattr(m,k) for m in(m1,m2,m3) if m for k in('thunder','ray','dub','scepter','bow','lotan','hand','blade') if hasattr(m,k)}
for a in sys.argv[1:]:
    k,_,u=a.partition(':'); t=time.time(); s=F[k](int(u or 0)); q=s.mesh(26000 if u=='1' else 14000); save(k+('U' if u=='1' else ''),q); print('  ',round(time.time()-t),'s')
