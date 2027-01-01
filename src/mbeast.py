import sys,time; from m7 import *
Y=lambda *a:np.array(a,float)
def claw(G,v,p,n,d,l,r,i,mat='bone2',curl=None): G.tag(v,i); d=un(d); c=Y(0,-.3,0) if curl is None else Y(*curl); v.path([p-un(n)*.012,p+d*l*.5-c*l*.25,p+d*l+c*l*.35],lambda t:r*(1-.92*t**1.1),mat,k=.003,n=12); v.sph(p,(r*1.45,)*3,'gore' if mat!='hornd' else 'hornd',k=.005)
def dog(big=0):
    G=Grow('dog'); b=G.b; v=G.vol((-.52,.42,-.24),(.22,1.02,.24)); w=G.vol((.10,.44,-.24),(.66,1.24,.24)); j=G.vol((.40,.60,-.20),(.98,1.30,.20))
    # matted hair: the back, the neck, the elbows
    for q,(vv,c,r,n,l,d,bo) in enumerate([(v,(-.20,.72,0),(.34,.1,.1),80,.075,(-1,-.05,0),['chest','pelvis','mid']),(v,(-.38,.66,0),(.16,.1,.1),34,.07,(-.9,-.4,0),None),(w,(.42,.80,0),(.24,.1,.1),92,.10,(-.75,-.55,0),['neck','chest']),(w,(.24,.72,0),(.2,.1,.1),50,.085,(-.9,-.35,0),['chest']),(j,(.60,.98,0),(.13,.1,.1),26,.05,(-1,.2,0),['head'])]): G.fur(vv,c,r,n,l*(1.8 if big else 1.5),d,bo,q+1,'fur' if q%2 else 'fur2',.0100,.0125)
    for s_ in(-1,1):   # shoulder blades and hips have come through
        p,n,i=b.at(Y(.25,.80,s_*.07),(-.2,1,s_*.5),['chest']); G.tag(w,i); G.slab(w,p,un(Y(-.55,.85,s_*.35)),Y(1,.4,0),.085,.115,.022,'bone2',3+s_); w.sph(p,(.03,.018,.018),'gore',k=.008)
        p,n,i=b.at(Y(-.34,.66,s_*.10),(-.3,1,s_*.6),['haL' if s_>0 else 'haR','pelvis']); G.tag(v,i); G.slab(v,p,un(Y(-.8,.6,s_*.4)),Y(.4,1,0),.06,.075,.02,'bone2',7+s_)
        for q in range(4): p,n,i=b.at(Y(.58+q*.034,.79-.004*q,s_*.045),(0,-.2,s_),['jaw']); claw(G,j,p,n,Y(.35,.15,s_),.062-.008*q,.0085,i,curl=(.2,-1.2,0))   # the jaw has grown hooks
    for q in range(7): p,n,i=b.at(Y(-.40+q*.085,.72,0),(0,1,0),['chest','pelvis','mid']); G.tag(v,i); G.spike(v,p,Y(-.45,1,0),.055+.04*np.sin(q*.55),.0125,bend=(-.35,0,0))
    # what was wound around him
    for q,(c,L) in enumerate([((-.14,.56,.07),.20),((-.06,.55,-.08),.17),((.05,.56,.08),.13)]): p,n,i=b.at(Y(*c),(0,-.4,np.sign(c[2])),['chest','pelvis','mid']); G.weed(v,i,min(L,p[1]-.46),.010,80+q,'linen',.012,.05)
    for q in range(5): p,n,i=b.at(Y(.20+.03*q,.62+.02*(q%2),.10*(-1)**q),(.2,0,(-1)**q),['chest']); G.tag(w,i); w.rod(p-n*.01,p+n*.030,.0045,.0045,'bronz'); w.sph(p+n*.030,(.0105,)*3,'bronz')
    if big:
        for s_ in(-1,1):   # horns like a ram that has died twice
            p,n,i=b.at(Y(.56,1.02,s_*.045),(-.3,.8,s_*.6),['head']); G.tag(j,i); g0=p-n*.01; P=[g0+Y(-np.sin(a)*.085*(1+.25*a),.11*np.sin(a*.9)+.02*a,s_*(.030+.052*a))*1. for a in np.linspace(0,3.3,11)]; j.path(P,lambda t:.021*(1-.86*t)*(1+.11*np.sin(t*70)),'hornd',n=46); j.sph(g0,(.026,)*3,'gore',k=.01)
            p,n,i=b.at(Y(.66,.80,s_*.05),(0,0,s_),['jaw']); claw(G,j,p-n*.006,n,Y(.5,.0,s_*.8),.11,.0125,i,curl=(-.2,-1.5,0))
            G.crust(w,(.24,.74,s_*.11),(.13,.13,.10),.030,('limed','lime'),.045,5+s_)
            for q in range(3): p,n,i=b.at(Y(.18+.07*q,.78,s_*.09),(-.3,1,s_),['chest']); G.tag(w,i); G.slab(w,p,un(Y(-.5,.9,s_*.7)),Y(1,0,.2),.065,.12-.02*q,.036,'limed',20+q)
            # the fire under the skin
            for q,(a,vv) in enumerate([([(.16,.70,.13),(.08,.66,.12),(.02,.58,.11),(-.05,.55,.09)],v),([(.10,.67,.12),(.05,.73,.10),(-.04,.74,.08),(-.13,.70,.07)],v),([(.33,.66,.10),(.30,.58,.11),(.24,.53,.11)],w),([(.40,.80,.07),(.35,.73,.09),(.28,.68,.12)],w)]): G.tag(vv,None); G.root(vv,[Y(x,y,s_*z) for x,y,z in a],.0050,90+q,3,'ember',tip=.3,hug=.28)
    return G
def sea():
    S_=7.; G=Grow('sea',S_); b=G.b; h=.0031; neck=[f'b{i}' for i in range(12)]; up=Y(0,1,0)
    hd=G.vol((-.22,-.06,-.24),(.22,.42,.16),h)
    G.barn(hd,(0,.17,-.05),.16,60,.0135,1,['head']); G.mussels(hd,(.09,.15,-.10),.07,16,.032,2,['head']); G.crust(hd,(0,.15,-.10),(.15,.08,.10),.018,('limed','lime'),.034,3,['head'])
    for q,(x,z,d,L) in enumerate([(.05,-.10,(.5,.9,-.4),.24),(-.06,-.09,(-.55,.9,-.3),.26),(0,-.13,(0,.9,-.75),.22),(.10,-.05,(.95,.7,-.1),.17),(-.11,-.05,(-.95,.7,-.1),.18)]): p,n,i=b.at(Y(x,.17,z),(0,1,0),['head']); G.tag(hd,i); G.coral(hd,p,un(Y(*d)),L,10+q,4,.014,['coral','corald'][q%2],fan=Y(.8,.1,0))
    for s_ in(-1,1):
        for q in range(5): p,n,i=b.at(Y(s_*.12,.02,.02+.045*q),(s_,.1,0),['mL' if s_>0 else 'mR']); claw(G,hd,p,n,Y(s_*.8,-.1,.7),.085-.008*q,.0115,i,curl=(0,-1,-.5))
    def neckv(z0,z1,seed,n): 
        v=G.vol((-.27,-.26,z0),(.27,.40,z1),h); zc=(z0+z1)/2; r=(z1-z0)/2; 
        for k in range(3): G.barn(v,(0,.05,z0+(k+.5)*(z1-z0)/3),.19,n,.0155,seed+k,neck)
        G.mussels(v,(.08,.06,zc+.06),.12,26,.036,seed+5,neck); G.mussels(v,(-.10,.02,zc-.08),.11,20,.034,seed+6,neck); return v
    v=neckv(-.62,-.22,20,34)
    for q,(x,z,d,L) in enumerate([(.02,-.34,(.25,1,-.3),.25),(-.07,-.44,(-.6,.9,-.2),.20),(.08,-.50,(.7,.9,-.3),.19)]): p,n,i=b.at(Y(x,.1,z),(d[0],1,0),neck); G.tag(v,i); G.coral(v,p,un(Y(*d)),L,30+q,4,.013,['corald','coral'][q%2])
    for q in range(9): a=-1.2+q*.3; p,n,i=b.at(Y(.1*np.sin(a*1.1),.06,-.28-.035*q),(np.sin(a),.5,0),neck); G.weed(v,i,.20,.011,40+q,'weed' if q%2 else 'weed2',.02,.05)
    # the anchor he tore off
    p,n,i=b.at(Y(.13,.02,-.42),(1,.3,0),neck); G.tag(v,i); o=p+n*.012; A=un(Y(.1,1,-.35)); T=un(np.cross(n,A)); v.path([o-A*.15,o,o+A*.16],.0125,'irn',n=10); v.path([o+A*.02+T*a*.11+A*(-.15+.085*a*a)+n*.01 for a in np.linspace(-1,1,9)],lambda t:.0135-.005*abs(t-.5),'rust',n=24); v.path([o+A*.125-T*.075,o+A*.125+T*.075],.0105,'plank',n=8); G.link(v,o+A*.185,A,T,.014,.0045,'irn')
    for q in range(4): G.link(v,o+A*(.185+.030*(q+1))-Y(.006,.008,.0)*q*q,A-Y(.3,.5,0)*q*.3,T if q%2 else n,.0135,.0045,'irn')
    for s_ in(-1,1): p2=o+T*s_*.11+A*(-.065); v.rod(p2,p2+A*.045+T*s_*.012,.014,.004,'rust')
    w=neckv(-1.06,-.60,50,30)
    for q in range(5):   # the ribs of a ship
        z=-.66-.075*q; 
        for s_ in(-1,1): p,n,i=b.at(Y(s_*.09,.09,z),(s_*.6,1,0),neck); G.tag(w,i); w.path([p-n*.02,p+Y(s_*.07,.07,-.02),p+Y(s_*.085,.17,-.035),p+Y(s_*.045,.235-.02*(q%3),-.05)],lambda t:.0125*(1-.45*t),'plank',n=14)
    for q in range(3): w.path([Y(.155-.31*(q==1),.17+.03*q,-.64-.03*q),Y(.165-.33*(q==1),.19+.02*q,-.80),Y(.15-.30*(q==1),.15+.03*q,-.97)],.0095,'plank',n=12)
    p,n,i=b.at(Y(-.03,.1,-.90),(0,1,0),neck); G.tag(w,i); a=un(Y(-.5,.8,.3)); w.path([p-a*.02,p+a*.04,p+a*.10,p+a*.15,p+a*.19],lambda t:.045*np.sin(np.pi*min(1,.18+t*.80))**.8*(1 if t<.8 else .55)+.006,'clay',n=18)
    for q,(x,z,d,L) in enumerate([(.07,-.72,(.6,.9,0),.17),(-.10,-.98,(-.8,.8,-.2),.19)]): p,n,i=b.at(Y(x,.1,z),(d[0],1,0),neck); G.tag(w,i); G.coral(w,p,un(Y(*d)),L,60+q,4,.012,['coral','corald'][q%2])
    for q in range(7): a=-1.1+q*.36; p,n,i=b.at(Y(.1*np.sin(a),.06,-.68-.05*q),(np.sin(a),.5,0),neck); G.weed(w,i,.20,.011,70+q,'weed2' if q%2 else 'weed',.02,.05)
    for z in(-.35,-.78): p,n,i=b.at(Y(-.13,.03,z),(-1,.2,0),neck); vv=v if z>-.6 else w; G.tag(vv,i); G.starfish(vv,p,n,Y(0,1,.2),.06)
    return G
def pris():
    G=Grow('pris'); b=G.b; v=G.vol((-.34,.90,-.34),(.34,1.66,.34)); ch=['chest','spine','armL','armR']
    # the door of his cell is still on his back
    X=-.175; c=Y(X,1.28,0); p,n,i=b.at(Y(-.1,1.27,0),(-1,0,0),['chest']); G.tag(v,i)
    for z in(-.20,-.12,-.04,.04,.12,.20): G.bar(v,Y(X+.02*abs(z)*5-.005,1.06+.03*np.sin(z*40),z),Y(X-.01,1.53+.03*np.cos(z*33),z),.0105,'rust' if z>0 else 'irn')
    for y in(1.12,1.30,1.47): v.path([Y(X+.032,y,-.245),Y(X-.008,y,-.1),Y(X-.008,y,.1),Y(X+.032,y,.245)],.0125,'irn',n=14)
    for y,z in((1.47,-.12),(1.47,.12),(1.30,-.2),(1.30,.2),(1.12,-.12),(1.12,.12)): G.bar(v,Y(X-.012,y,z),Y(-.03,y-.01,z*.95),.0085,'rust'); v.sph(Y(X-.014,y,z),(.016,.019,.019),'rust')
    # what came out in front
    for q,(y,z,l) in enumerate([(1.36,-.075,.16),(1.28,.10,.13),(1.18,-.04,.15),(1.41,.13,.11)]): p,n,i=b.at(Y(.12,y,z),(1,0,0),['chest','spine']); G.tag(v,i); G.hole(v,p,n,.020,q); G.bar(v,p-n*.03,p+Y(l,.02-.01*q,z*.25),.0088,'rust'); v.rod(p+Y(l,.02-.01*q,z*.25),p+Y(l+.035,.02-.01*q,z*.27),.0088,.001,'irn')
    # plates screwed into the flesh
    G.tag(v,None); G.crust(v,(0,1.40,-.235),(.13,.10,.12),.015,('rust','irn'),.075,4,['armR','chest']); G.crust(v,(0,1.41,.22),(.11,.085,.11),.012,('irn','rust'),.08,6,['armL','chest'])
    for s_ in(-1,1):
        for q in range(4): p,n,i=b.at(Y(-.06+.045*q,1.43,s_*.215),(0,.8,s_*.7),ch); G.tag(v,i); v.cyl(p+n*.004,p+n*.030,.0125,'irn'); 
        p,n,i=b.at(Y(.03,1.42,s_*.15),(.2,1,0),['chest']); G.tag(v,i); v.path([p-n*.02,p+n*.055,p+n*.10+Y(.03,0,0),p+n*.085+Y(.075,0,0),p+n*.035+Y(.085,0,0)],lambda t:.0095*(1-.55*t),'irn',n=18)   # meat hooks
    for s_,A,F in((-1,'armR','foreR'),(1,'armL','foreL')):
        a=G.vol((-.16,.92,min(s_*.40,s_*.88)),(.16,1.34,max(s_*.40,s_*.88)));
        if s_<0: G.crust(a,(0,1.14,-.62),(.12,.16,.15),.016,('rust','irn'),.07,9,[F])
        for q in range(4): p,n,i=b.at(Y(-.05,1.21-.042*q,s_*(.52+.05*q)),(-1,.5,0),[F]); G.tag(a,i); G.bar(a,p-n*.02,p+Y(-.085+.012*q,.05,s_*.045),.0078,'rust'); a.rod(p+Y(-.085+.012*q,.05,s_*.045),p+Y(-.105+.012*q,.062,s_*.056),.0078,.001,'irn')
    return G
if __name__=='__main__':
    for w in sys.argv[1].split(','):
        t=time.time(); G={'dog':dog,'big':lambda:dog(1),'sea':sea,'pris':pris}[w](); G.done({'dog':'ddog','big':'dbig','sea':'dsea','pris':'dpris'}[w],{'dog':(6500,3000,1200,520),'big':(13000,6000,2400,900),'sea':(60000,22000,9000,3500),'pris':(12000,5000,2000,800)}[w]); print('sec',round(time.time()-t),flush=True)
