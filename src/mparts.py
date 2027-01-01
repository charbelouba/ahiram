import sys,time; sys.path.insert(0,'/home/claude/eng/ww'); from sdf import *; import m4
T={3:22000,4:16000,6:16000}
for i in (map(int,sys.argv[1:]) if len(sys.argv)>1 else range(12)):
    q=getattr(m4,f'p{i}')(0).mesh(T.get(i,11000))
    if i==3: c,s_=np.cos(-.3),np.sin(-.3); R=np.array([[1,0,0],[0,c,-s_],[0,s_,c]],np.float32); q['p']=q['p']@R.T; q['n']=q['n']@R.T; q['p'][:,1]-=q['p'][:,1].min()
