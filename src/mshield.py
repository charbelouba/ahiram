import sys; sys.path.insert(0,'/home/claude/eng/ww'); from sdf import *; import m4
q=m4.sh(0).mesh(26000); M=np.array([[0,0,-1],[0,1,0],[1,0,0]],np.float32); q['p']=q['p']@M.T*np.array([.95,.89,.68],np.float32)+np.array([-.01,-.31,0],np.float32); n=q['n']@M.T/np.array([.95,.89,.68],np.float32); q['n']=n/np.linalg.norm(n,axis=1,keepdims=True)
# the straps his arms go through
s=S((-.02,-.07,-.22),(.24,.34,.22),.0026)
for z in(-.15,.15): s.path([(.0,.205,z),(.09,.235,z*.95),(.185,.16,z*.9),(.16,.02,z*.95),(.02,-.04,z)],.0155,'leather',n=60); s.tor((.10,.233,z*.95),.021,.005,'bronze',ax=0)
w=s.mesh(3000); k=len(q['p']); 
for a in('p','n','c','mr','g','t'): q[a]=np.concatenate([q[a],w[a]])
q['f']=np.concatenate([q['f'],w['f']+k]); save('sh',q)
