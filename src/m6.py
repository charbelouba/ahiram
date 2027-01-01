# the five drink machines: the same cold glass door, but every one of them has become something of its own. Front +z, floor y=0
from sdf import *
from m5 import T
S_=np.sin; C_=np.cos
def shell(en,trim='st'):
    s=T((-.78,-.01,-.56),(.78,2.98,.66),.0066)
    s.box((0,1.06,-.015),(1.06,2.08,.93),en,r=.045); s.box((0,2.165,0),(1.12,.43,.95),en,r=.05,k=.01)
    s.box((0,1.115,.10),(.845,1.545,1.0),'hole',r=.02,cut=True); s.box((0,2.15,.53),(1.015,.325,.17),'hole',r=.006,cut=True)
    for x in(-.452,.452): s.box((x,1.115,.452),(.062,1.68,.060),trim,r=.014)
    for y in(.312,1.918): s.box((0,y,.452),(.96,.062,.060),trim,r=.014)
    for x in(-.445,.445):
        for y in(.32,1.91): s.sph((x,y,.485),(.022,.022,.014),'brass')
    for x,y,w,h in((0,2.335,1.10,.034),(0,1.970,1.10,.034)): s.box((x,y,.470),(w,h,.040),trim,r=.010)
    for x in(-.53,.53): s.box((x,2.15,.470),(.036,.38,.040),trim,r=.010)
    for i in range(7): s.box((0,.075+i*.030,.452),(.66,.013,.05),None,r=.004,cut=True,rot=(.5,0,0))
    s.path([(.400,.90,.478),(.400,.915,.520),(.400,1.12,.532),(.400,1.325,.520),(.400,1.34,.478)],.0135,trim,n=40)
    return s
def bolts(s,P,m='parker',r=.016): [s.sph(p,(r,r,r*.7),m) for p in P]
def paw(s,x,z,m='ancient'):
    s.sph((x,.055,z),(.060,.060,.055),m,k=.01)
    for i in(-1,0,1): s.path([(x+i*.028,.06,z+.02),(x+i*.040,.050,z+.075),(x+i*.044,.012,z+.095)],lambda t:.022-.008*t,m,k=.008,n=14); s.path([(x+i*.044,.020,z+.090),(x+i*.046,.004,z+.118)],lambda t:.010*(1-t)+.002,'horntip',n=6)
def bonehand(s,w,a,side,L=.16,m='bone',grip=.10):   # wrist w, fingers go along a (unit, in the x/y plane), bend to +z and back
    w=V(*w); a=V(a[0],a[1],0); n=V(-a[1],a[0],0)*side; s.sph(w,(.030,.030,.022),m,k=.01)
    for i in range(4):
        b=w+n*(i-1.5)*.030+a*.010; L1=L*(.9,1,.96,.78)[i]; c=b+a*L1*.45+V(0,0,.008); d=b+a*L1*.74+V(0,0,.020); e=b+a*L1+V(0,0,-.018); s.path([tuple(w+n*(i-1.5)*.012),tuple(c)],lambda t:.0105-.002*t,m,n=8,k=.006); s.sph(c,.0125,m,k=.004); s.path([tuple(c),tuple(d)],.0092,m,n=6); s.sph(d,.0110,m,k=.004); s.path([tuple(d),tuple(e)],lambda t:.0085*(1-t*.6),m,n=8); s.path([tuple(e),tuple(e+a*.012+V(0,0,-.016))],lambda t:.0062*(1-t)+.001,'horntip',n=5)
    t=w-n*.040+a*.01; s.path([tuple(w),tuple(t+a*.03+V(0,0,.010)),tuple(t+a*.075-n*.02+V(0,0,-.004))],lambda u:.0115-.004*u,m,n=12,k=.006)
def face(s,c,k,m='ivory',gl='pale',ry=0.):   # a mask with an open mouth
    c=V(*c); s.sph(c,(.105*k,.150*k,.075*k),m,k=.03); s.sph(c+V(0,-.060*k,.030*k),(.066*k,.082*k,.055*k),m,k=.03); s.path([tuple(c+V(0,.035*k,.070*k)),tuple(c+V(0,-.010*k,.100*k)),tuple(c+V(0,-.028*k,.086*k))],lambda t:.014*k+.006*k*t,m,k=.012,n=12)
    for q in(-1,1): s.sph(c+V(q*.040*k,.030*k,.070*k),(.030*k,.022*k,.030*k),'hole',cut=True,k=.006,rot=(0,0,q*.25)); s.sph(c+V(q*.040*k,.028*k,.052*k),.012*k,gl); s.path([tuple(c+V(q*.014*k,.060*k,.082*k)),tuple(c+V(q*.045*k,.072*k,.070*k)),tuple(c+V(q*.080*k,.050*k,.042*k))],.011*k,m,k=.012,n=12)
    s.sph(c+V(0,-.095*k,.070*k),(.030*k,.050*k,.045*k),'hole',cut=True,k=.008)
def wing(s,q,x,y,z,L,m,tip,rows=3,lean=.5,n=9):
    for r in range(rows):
        for i in range(n):
            u=i/(n-1); a=.15+u*1.35-r*.10; l=L*(1-.25*r)*(.62+.38*u); b=V(q*(x+.10*S_(a)*.6),y+.06*u-.02*r,z+.030*r); d=V(q*C_(a)*.9,S_(a),0.); e=b+d*l; mid=b+d*l*.55+V(0,.025,.016); s.path([tuple(b),tuple(mid),tuple(e)],lambda t:(.021-.003*r)*np.sqrt(np.clip(1-t,0,1))+.004,m if r<2 else tip,n=20,k=.003)
def roh():
    s=shell('en0','ancient'); [paw(s,x,.40) for x in(-.44,.44)]
    for q in(-1,1): wing(s,q,.42,2.20,-.30,.46,'ivory','bone')
    face(s,(-.10,2.56,.02),.92,'bone','sea'); face(s,(.085,2.60,.14),1.08,'ivory','cyan'); s.sph((0,2.44,.10),(.30,.10,.20),'en0',k=.04)
    for q in(-1,1): s.path([(q*.56,.30,.44),(q*.59,.62,.47),(q*.57,.92,.475)],lambda t:.030-.008*t,'bone',n=30,k=.01); s.sph((q*.57,.95,.475),(.030,.024,.022),'bone',k=.01); bonehand(s,(q*.555,1.02,.478),(-q*.42,.907),q,.20)
    for i in range(7): a=i*.9; s.path([(C_(a)*.02-.0,2.40,.42),(C_(a)*.10,2.44+.05*S_(a*2),.475),(C_(a)*.22,2.40-.02*i%3*.01,.50)],lambda t:.010*(1-t)+.003,'sea',n=14)
    s.sph((0,2.405,.480),(.052,.060,.034),'cyan'); s.tor((0,2.405,.480),.070,.013,'ancient',ax=2)
    return s
def hadid():
    s=shell('en1','parker'); [paw(s,x,.40,'parker') for x in(-.44,.44)]
    for q in(-1,1):
        for i in range(5): y=.30+i*.40; s.box((q*.545,y,.02),(.040,.34,.80),'parker',r=.012); s.box((q*.515,y,.455),(.055,.34,.062),'parker',r=.012); bolts(s,[(q*.515,y+d,.492) for d in(-.13,.13)],'st'); bolts(s,[(q*.568,y+d,z) for d in(-.13,.13) for z in(-.30,0,.30)],'st',.014)
    # the coffee pot of giants
    s.lathe([(2.36,.20),(2.40,.235),(2.47,.245),(2.55,.205),(2.62,.135),(2.67,.112),(2.72,.140),(2.745,.150)],'brass',ax=1,cy=.02,disp=lambda a,z:.0035*S_(a*16)*(z<2.60)); s.lathe([(2.745,.150),(2.77,.128),(2.81,.060),(2.835,.022),(2.86,.030),(2.885,.016)],'brass',ax=1,cy=.02); s.tor((0,2.745,.02),.150,.011,'ancient',ax=1); s.tor((0,2.39,.02),.232,.013,'ancient',ax=1)
    s.path([(.17,2.52,.02),(.30,2.56,.02),(.36,2.66,.02),(.45,2.76,.02),(.54,2.76,.02)],lambda t:.050-.030*t,'brass',n=50,k=.015); s.path([(-.11,2.71,.02),(-.24,2.74,.02),(-.335,2.66,.02),(-.33,2.54,.02),(-.215,2.47,.02)],lambda t:.017+.008*S_(t*3.1),'wood',n=50,k=.006)
    for i in range(12): a=i*.5236; s.sph((C_(a)*.243,2.475,.02+S_(a)*.243),(.018,.018,.018),'red' if i%2 else 'turq')
    for i in range(3): s.path([(.545,2.765,.02),(.555+.01*i,2.70-.03*i,.03+.012*i),(.55,2.60-.05*i,.04+.01*i)],lambda t:.0085*(1-t)+.0035,'horntip',n=12)
    for q in(-1,1): s.path([(q*.60,.16,.38),(q*.63,.60,.36),(q*.62,1.40,.36),(q*.60,2.02,.34),(q*.46,2.30,.18),(q*.20,2.44,.10)],.024,'brass',n=90); [s.tor((q*(.627 if y<1.9 else .607),y,.36),.030,.010,'parker',ax=1) for y in(.50,1.0,1.55,1.95)]; s.cyl((q*.645,1.27,.36),(q*.645,1.27,.43),.062,'parker',ch=.01); s.cyl((q*.645,1.27,.428),(q*.645,1.27,.436),.050,'ivory',ch=.002); s.rod((q*.645,1.27,.440),(q*.645+.024,1.295,.440),.004,.002,'red')
    for i in range(11): x=-.50+i*.10; y=2.405-.045*(1-(x/.5)**2); s.tor((x,y,.487+.006*(i%2)),.030,.0095,'parker',ax=2 if i%2 else 1)
    return s
def yalla():
    s=shell('en2','st'); [paw(s,x,.40,'st') for x in(-.44,.44)]
    for q in(-1,1):
        for i in range(4): y=.42+i*.44; s.slab([(-.44+.00*i,y),(.47,y+.02),(.50,y+.055),(.30,y+.085),(-.10,y+.30),(-.34,y+.32),(-.44,y+.20)],.034,'st' if i%2 else 'brass',x0=q*.560,r=.014)
        wing(s,q,.46,2.16,-.05,.30,'brass','st',rows=2,n=7)
    # an hourglass whose sand runs up, held by running legs of bronze
    s.lathe([(2.40,.155),(2.42,.160),(2.435,.150)],'ancient',ax=1); s.lathe([(2.84,.150),(2.855,.160),(2.875,.155)],'ancient',ax=1); s.lathe([(2.435,.120),(2.50,.118),(2.57,.075),(2.625,.018),(2.64,.014),(2.655,.018),(2.71,.075),(2.78,.118),(2.84,.120)],'sick',ax=1)
    for i in range(5): a=i*1.2566+.3; c,d=C_(a)*.138,S_(a)*.138; s.path([(c,2.43,d),(c*1.10,2.53,d*1.10),(c*.80,2.64,d*.80),(c*1.10,2.75,d*1.10),(c,2.85,d)],.0135,'ancient',n=40); s.sph((c*.80,2.64,d*.80),.020,'gold')
    # springs on the front corners
    for q in(-1,1): s.path([(q*.535+.030*C_(t),.34+t*.0135,.505+.030*S_(t)) for t in np.linspace(0,6.2832*18,300)],.0085,'st',n=900); s.cyl((q*.535,.30,.505),(q*.535,.345,.505),.045,'brass',ch=.006); s.cyl((q*.535,1.85,.505),(q*.535,1.90,.505),.045,'brass',ch=.006)
    for g,(x,y,r,n) in enumerate(((-.17,2.44,.095,14),(.17,2.45,.075,11))):
        s.put((x-r*1.2,y-r*1.2,.40),(x+r*1.2,y+r*1.2,.46),lambda X,Y,Z,x=x,y=y,r=r,n=n:np.maximum(np.maximum(L2(X-x,Y-y)-r-r*.11*np.clip(S_(np.arctan2(Y-y,X-x)*n)*3,-1,1),abs(Z-.43)-.014),-(L2(X-x,Y-y)-r*.35)),'brass' if g else 'ancient'); s.tor((x,y,.43),r*.42,.011,'st',ax=2)
    return s
def gunbig(s,c,ang,q,k=1.35):
    c=V(*c); d=V(C_(ang)*q,S_(ang),0.); n=V(-S_(ang)*q,C_(ang),0.); P=lambda u,v,w=0.:tuple(c+d*u*k+n*v*k+V(0,0,w*k))
    s.cyl(P(.02,0),P(.36,0),.030*k,'gun',ch=.004); s.cyl(P(.36,0),P(.40,0),.036*k,'st',ch=.006); s.cyl(P(.30,0),P(.43,0),.018*k,'hole',ch=.001,cut=True); s.cyl(P(.02,-.045),P(.27,-.045),.014*k,'gun',ch=.003); s.cyl(P(-.095,-.008),P(.015,-.008),.056*k,'st',ch=.007)
    for i in range(6): a=i*1.047; s.cyl(P(-.075,-.008+.058*S_(a),.058*C_(a)),P(.018,-.008+.058*S_(a),.058*C_(a)),.014*k,None,ch=.002,cut=True)
    s.path([P(-.10,.045),P(.02,.050),P(.03,.0)],.013*k,'gun',n=16); s.path([P(-.10,.045),P(-.135,.0),P(-.13,-.05)],lambda t:.030*k,'gun',n=16,k=.01); s.path([P(-.135,-.035),P(-.165,-.10),P(-.215,-.185),P(-.225,-.215)],lambda t:(.027+.010*t)*k,'wal',n=30,k=.006); s.path([P(-.02,-.065),P(-.025,-.11),P(-.075,-.118),P(-.105,-.075)],.007*k,'brass',n=24); s.path([P(-.05,-.065),P(-.066,-.10)],.007*k,'st',n=6); s.path([P(-.135,.04),P(-.165,.075),P(-.195,.078)],lambda t:.013*k-.004*t,'st',n=10); s.sph(P(.385,.040),.009*k,'brass'); s.sph(P(-.185,-.13,.030),(.013,.013,.010),'gold')
def taktak():
    s=shell('en3','brass'); [paw(s,x,.40) for x in(-.44,.44)]
    gunbig(s,(-.10,2.56,.10),.55,1); gunbig(s,(.10,2.56,.20),.55,-1); s.sph((0,2.40,.10),(.34,.07,.24),'en3',k=.04)
    def bullet(x,y,z,r,h): s.cyl((x,y,z),(x,y+h*.60,z),r,'brass',ch=.004); s.tor((x,y+h*.05,z),r,.006,None,ax=1,cut=True); s.lathe([(0,r*.93),(h*.16,r*.84),(h*.28,r*.58),(h*.37,r*.24),(h*.40,.004)],'bronze' if 0 else 'ancient',cx=x,cy=z,ax=1,at=y+h*.60)
    for q in(-1,1):
        for i in range(4): bullet(q*.545,.10+i*.495,.478,.050,.475)
        for i in range(3): bullet(q*.560,.10+i*.66,-.26,.050,.62)
        for i in range(14): y=.24+i*.125; s.cyl((q*.535,y,-.16+.04*S_(i*.6)),(q*.535,y,.20+.04*S_(i*.6)),.030,'brass',ch=.006); s.rod((q*.535,y,.20+.04*S_(i*.6)),(q*.535,y,.27+.04*S_(i*.6)),.025,.006,'ancient'); s.cyl((q*.545,y,.02+.04*S_(i*.6)),(q*.545,y,.07+.04*S_(i*.6)),.036,'leather',ch=.004)
    for i in range(13): x=-.48+i*.08; y=2.395-.035*(1-(x/.48)**2); s.cyl((x,y-.045,.488),(x,y+.030,.488),.019,'brass',ch=.003); s.rod((x,y+.030,.488),(x,y+.070,.488),.016,.004,'ancient'); s.box((x,y-.005,.485),(.082,.026,.030),'leather',r=.006)
    return s
def jallab():
    s=shell('en4','ancient'); [paw(s,x,.40) for x in(-.44,.44)]; rng=np.random.default_rng(3)
    def leaf(p,a,k):
        p=V(*p)
        for j in(-2,-1,0,1,2): b=a+j*.55; L=k*(1-.16*abs(j)); s.path([tuple(p),tuple(p+V(C_(b)*L*.6,S_(b)*L*.6,.016)),tuple(p+V(C_(b)*L,S_(b)*L,-.004))],lambda t:.020*np.sqrt(np.clip(S_(t*2.6+.35),0,1))*k/.1+.002,'vine',n=10,k=.006)
    def bunch(p,k,n):
        p=V(*p)
        for i in range(n): u=i/n; r=k*(1-u)**.7*.9; a=i*2.4; s.sph(p+V(C_(a)*r,-u*k*2.6,abs(S_(a))*r*.9+.010),.0185,'grape')
    for q in(-1,1):
        P=[(q*(.545+.030*S_(t*5+q)),.03+t*2.35,.470-.05*t+.030*C_(t*6)) for t in np.linspace(0,1,22)]; s.path(P,lambda t:.027-.010*t+.004*S_(t*70),'wood',n=140); P2=[(q*(.550+.035*S_(t*6+2)),.03+t*2.2,.455+.032*C_(t*7+2)) for t in np.linspace(0,1,22)]; s.path(P2,lambda t:.016-.006*t,'vine',n=120)
        for y,a in((.42,.5),(.86,2.4),(1.30,.8),(1.66,2.2),(2.06,1.0)): leaf((q*.56,y,.51),a if q<0 else 3.14-a,.105)
        bunch((q*.585,1.16,.49),.085,34); bunch((q*.575,.74,.49),.066,26); bunch((q*.50,2.40,.46),.085,34)
    # the skull of the horse that never stopped
    c=V(0,2.58,.16); s.path([tuple(c+V(0,.10,-.20)),tuple(c+V(0,.11,-.04)),tuple(c+V(0,.03,.14)),tuple(c+V(0,-.07,.31)),tuple(c+V(0,-.12,.385))],lambda t:.105-.055*t+.012*np.exp(-((t-.95)/.09)**2),'bone',n=60,k=.02)
    for q in(-1,1):
        s.sph(c+V(q*.080,.10,.00),(.040,.046,.060),'hole',cut=True,k=.012); s.sph(c+V(q*.066,.10,.00),.019,'dye'); s.tor(c+V(q*.088,.10,.00),.050,.012,'bone',ax=0,k=.008); s.path([tuple(c+V(q*.085,.045,.05)),tuple(c+V(q*.062,-.03,.20))],.013,'bone',k=.014,n=10); s.sph(c+V(q*.024,-.055,.375),(.014,.024,.040),'hole',cut=True,k=.005)
        s.path([tuple(c+V(q*.070,.0,-.10)),tuple(c+V(q*.060,-.10,.06)),tuple(c+V(q*.036,-.165,.30))],lambda t:.034-.016*t,'bone',n=24,k=.012)
        for i in range(6): s.box(c+V(q*(.050-.0035*i),-.075-.013*i,.13+.030*i),(.017,.040,.022),'ivory',r=.005); 
        for i in range(3): s.box(c+V(q*(.006+.011*i),-.155+.004*i,.405-.006*i),(.0105,.036,.014),'ivory',r=.003)
        s.path([tuple(c+V(q*.055,.17,-.10)),tuple(c+V(q*.085,.27,-.13)),tuple(c+V(q*.080,.33,-.10))],lambda t:.026*(1-t)+.004,'bone',n=14,k=.012)
    for i in range(16): u=i/15; b=c+V(.02*S_(i*2.1),.20-.02*u*6*.5,-.16+.20*u); s.path([tuple(b),tuple(b+V(.07*S_(i*1.7),.14,-.05)),tuple(b+V(.16*S_(i*1.7),.10+.06*C_(i),-.14))],lambda t:.016*(1-t)+.004,'vine',n=16)
    for x,a in((-.30,1.9),(.30,1.2),(-.16,2.6),(.17,.5)): leaf((x,2.40,.40),a,.13)
    s.sph((0,2.40,.05),(.36,.06,.28),'wood',k=.03)
    return s
