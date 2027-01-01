# the twelve things you have to find. They lie on the ground (y = 0) the way they fell
from sdf import *
from m1 import S_,C_,A_
from m2 import serpent,snakehead
rng=np.random.default_rng(7)
turn=lambda x,z,a:(x*C_(a)+z*S_(a),-x*S_(a)+z*C_(a))
def p0(u):
    s=S((-.13,-.006,-.15),(.13,.09,.15),.0011); a0=.3; E=lambda a,k=1:(lambda p:(p[0],.021,p[1]))(turn(C_(a)*.066*k,S_(a)*.096*k,a0))
    for q in(0,1):   # two snakes, each with the other's tail in its mouth
        P=[E(q*np.pi+.16+i*(np.pi+.02)/40) for i in range(41)]; s.path(P,lambda t:.0118*(.30+.70*np.minimum(1,(1-t)*2.6))+.001-.0022*np.exp(-t*t/.0016),'ancient',n=160,disp=lambda t:.00035*S_(t*300)); P2=[(p[0]*.93,p[1]+.0095,p[2]*.95) for p in P[6:-3]]; s.path(P2,.0026,'lapis',n=90)
        h=V(*P[0]); d=h-V(*P[2]); snakehead(s,tuple(h+V(0,.004,0)),(d[0],.0,d[2]),.0235,'ancient','ember',jaw=.5,fins=False,k=.003)
    for i in range(6): a=i/6*6.283+.9; p=E(a); s.sph((p[0],p[1]+.0115,p[2]),(.0062,.0042,.0062),'red' if i%2 else 'turq'); s.tor((p[0],p[1]+.0095,p[2]),.0070,.0016,'gold',ax=1)
    return s
def p1(u):
    s=S((-.16,-.006,-.10),(.16,.075,.10),.0011); a=.5; T=lambda x,y,z:(lambda q:(q[0],y,q[1]))(turn(x,z,a))
    s.path([T(-.128,.019,0),T(-.06,.0185,0),T(0,.0185,0),T(.06,.0185,0),T(.128,.019,0)],lambda t:.0115+.0085*np.abs(2*t-1)**2.2,'ancient',n=40,disp=lambda t:.00035*S_(t*190)*(abs(2*t-1)>.35))
    for q in(-1,1):   # wings along the bar
        for i in range(7): L=.050+.007*i; s.path([T(q*.018,.029,-.010+.0035*i),T(q*(.018+L*.5),.0335,-.018+.006*i),T(q*(.018+L),.030,-.022+.0078*i)],lambda t:.0044*S_(np.clip(t,0,1)*2.5+.5),'ancient' if i%2 else 'gold',n=12)
        e=T(q*.132,.019,0); s.sph(e,(.0155,.0165,.0165),'ancient',k=.004); s.tor(e,.0165,.0030,'gold',ax=0,rot=(0,a,0)); s.sph(T(q*.149,.019,0),.0058,'turq')
    s.sph(T(0,.0315,.0),(.0175,.0125,.0215),'lapis',rot=(0,a,0)); s.sph(T(0,.0335,-.0205),(.0105,.0080,.0075),'lapis',rot=(0,a,0)); s.rod(T(0,.0445,-.016),T(0,.0445,.020),.0012,.0012,None,cut=True); s.path([T(-.0165,.041,-.011),T(0,.0455,-.013),T(.0165,.041,-.011)],.0012,None,cut=True,n=10); s.tor(T(0,.026,0),.0215,.0028,'gold',ax=1)
    for q in(-1,1):
        for j in(-1,0,1): s.path([T(q*.015,.028,j*.011),T(q*.024,.033,j*.015),T(q*.028,.022,j*.019)],.0019,'gold',n=8)
    return s
def p2(u):   # the bit: a jackal's jaw, the fangs are the teeth of the key
    s=S((-.12,-.006,-.12),(.13,.075,.12),.0011); a=-.7; T=lambda x,y,z:(lambda q:(q[0],y,q[1]))(turn(x,z,a))
    s.cyl(T(0,.020,-.068),T(0,.020,.080),.0195,'ancient',ch=.005); 
    for z in(-.052,.066): s.tor(T(0,.020,z),.0195,.0036,'gold',ax=2,rot=(0,a,0))
    for i,(z,L) in enumerate(((.058,.078),(.018,.052),(-.022,.084))):
        s.path([T(.012,.020,z),T(.012+L*.5,.021,z-.004),T(.012+L,.021,z+(.003 if i!=1 else -.004)),T(.012+L+.012,.021,z-.020)],lambda t:.0125*(1-t)**.55+.0016,'ivory' if i==1 else 'ancient',n=30,k=.005); s.tor(T(.030,.0205,z-.001),.0125,.0024,'gold',ax=0,rot=(0,a,0)); s.path([T(.034,.0325,z),T(.012+L*.75,.0285,z-.002)],.0014,'lapis',n=6)
    s.sph(T(-.004,.0365,-.002),(.0095,.0055,.0135),'red',rot=(0,a,0)); s.tor(T(-.004,.034,-.002),.0125,.0020,'gold',ax=1)
    for i in range(7): z=-.060+.0205*i; s.rod(T(-.017,.026,z),T(-.017,.014,z+.006),.0015,.0015,None,cut=True)
    for k in range(5): w=.06+.011*k; s.path([T(-.012+.006*k,.020,-.066),T(-.013+.0065*k,.021+.002*(k%2),-.074-.006*(k%3))],lambda t:.0052*(1-t)+.0006,'ancient',n=5)
    return s
def p9(u):   # the stem: a twisted column, broken at one end
    s=S((-.10,-.006,-.15),(.10,.065,.15),.0011); a=.5; T=lambda x,y,z:(lambda q:(q[0],y,q[1]))(turn(x,z,a))
    for k in range(3): P=[T(.0078*C_(i*.30+k*2.094),.0195+.0078*S_(i*.30+k*2.094),-.108+.0054*i) for i in range(41)]; s.path(P,.0092,'ancient' if k else 'gold',n=120,disp=lambda t:.0002*S_(t*420))
    for z,r in((.113,.0205),(.060,.0190),(-.045,.0190),(-.100,.0195)): s.tor(T(0,.0195,z),r-.004,.0052,'ancient',ax=2,rot=(0,a,0)); s.tor(T(0,.0195,z+.0062),r-.005,.0024,'gold',ax=2,rot=(0,a,0))
    for z in(.086,.006,-.072): s.box(T(0,.0315,z),(.0115,.0085,.0135),'lapis',r=.0025,rot=(0,a+.785,0)); s.tor(T(0,.0285,z),.0098,.0018,'gold',ax=1)
    s.sph(T(0,.0195,.126),(.0155,.0155,.0115),'ancient'); s.sph(T(0,.0195,.137),.0055,'turq')
    for k in range(6): g=k*1.05; s.path([T(.007*C_(g),.0195+.007*S_(g),-.106),T(.009*C_(g+.3),.0195+.009*S_(g+.3),-.121-.008*(k%3))],lambda t:.0062*(1-t)+.0006,'ancient',n=5)
    return s
def p3(u):   # the door of an old car. It has seen something
    s=S((-.55,-.02,-.30),(.55,1.06,.20),.0042); dent=lambda x,y,z:.010*np.exp(-((x-.16)**2+(y+.06)**2)/.012)+.007*np.exp(-((x+.25)**2+(y-.08)**2)/.006)+.0016*S_(x*23+y*9)*S_(y*31)
    s.box((0,.30,0),(.92,.56,.050),'paint',r=.018,disp=dent); s.box((0,.395,.024),(.90,.016,.018),'paint',r=.006); s.box((0,.205,.030),(.90,.046,.016),'rubber',r=.006); s.box((0,.205,.0385),(.88,.010,.006),'steel',r=.002); s.box((0,.022,0),(.93,.030,.056),'rubber',r=.008)
    s.path([(-.445,.56,.0),(-.415,.66,.0),(-.325,.90,.0),(-.275,.955,.0),(-.20,.965,.0),(.28,.965,.0),(.345,.955,.0),(.375,.90,.0),(.44,.60,.0),(.445,.56,.0)],.0205,'paint',n=120); s.path([(-.425,.585,.006),(-.305,.90,.006),(-.20,.942,.006),(.28,.942,.006),(.352,.90,.006),(.424,.585,.006)],.0075,'rubber',n=90)
    s.box((0,.580,.004),(.88,.020,.030),'rubber',r=.006); s.box((.02,.345,-.030),(.84,.44,.014),'rubber',r=.006); s.box((-.05,.36,-.040),(.40,.12,.020),'leather',r=.012)
    # glass: what is left of it in the frame
    for P in([(-.42,.58),(-.30,.58),(-.345,.66),(-.33,.72),(-.365,.75)],[(-.14,.58),(.02,.58),(-.02,.625),(-.07,.64),(-.10,.61)],[(.43,.58),(.24,.58),(.30,.63),(.345,.70),(.36,.80),(.375,.76)],[(.05,.945),(.22,.945),(.18,.90),(.12,.885)]): Q=[(y,x) for x,y in P]; lo=np.array(P).min(0); hi=np.array(P).max(0); PP=np.array(P,np.float32); s.put([lo[0],lo[1],-.004],[hi[0],hi[1],.004],lambda X,Y,Z,PP=PP:np.maximum(poly2(PP,*np.broadcast_arrays(X[:,:,0],Y[:,:,0]))[:,:,None],abs(Z)-.0042),'glass')
    s.box((.30,.475,.032),(.150,.040,.014),'black',r=.010); s.path([(.235,.478,.040),(.30,.482,.056),(.365,.478,.040)],.0095,'steel',n=20); s.sph((.20,.470,.030),(.014,.014,.010),'steel'); s.sph((.20,.470,.041),(.0045,.009,.006),None,cut=True)
    for x,y in((-.30,.33),(-.245,.285),(-.12,.44),(.06,.315),(.12,.275),(.335,.26),(-.38,.47)): s.tor((x,y,.026),.0125,.0052,'steel'); s.sph((x,y,.030),(.0115,.0115,.05),'rubber',cut=True)
    for i in range(4): s.path([(-.05+.035*i,.50-.02*i,.030),(.02+.04*i,.44-.02*i,.033),(.055+.04*i,.36-.03*i,.030)],.0032,'steel',n=14,cut=False) if 0 else s.path([(-.10+.030*i,.52-.012*i,.0285),(-.03+.034*i,.455-.014*i,.0300),(.02+.036*i,.37-.02*i,.0285)],.0036,'rust',n=14,cut=True)
    for y in(.16,.46): s.box((-.468,y,-.006),(.030,.060,.036),'iron',r=.006); s.rod((-.484,y-.036,-.006),(-.484,y+.036,-.006),.0085,.0085,'iron')
    s.path([(.10,.09,-.040),(.05,.03,-.075),(.11,.012,-.12),(.20,.010,-.13)],.0048,'rubber',n=30); s.path([(.12,.10,-.040),(.10,.02,-.085),(.17,.012,-.16)],.0040,'red',n=30)
    return s
def link(s,c,d,up,sz,r,mat):   # one link of a chain: c middle, d along, up the flat side
    c=V(*c); d=V(*d); d/=np.linalg.norm(d); w=np.cross(d,V(*up)); w/=np.linalg.norm(w); P=[tuple(c+d*(C_(a)*sz*1.28+(.26*sz if C_(a)>0 else -.26*sz)*min(1,abs(C_(a))*3))+w*S_(a)*sz*.74) for a in np.linspace(0,6.2832,17)]; s.path(P,r,mat,n=34)
def p4(u):
    s=S((-.20,-.006,-.20),(.34,.12,.22),.0017); N=34; prev=None
    for k in range(N):   # a heap, and one end that ran away
        if k<27: a=k*.52; r=.056+.030*(k%12)/12+.022*(k//13==0); y=.017+.021*(k//12)
        else: a=27*.52; r=0
        c=(C_(a)*r,y,S_(a)*r) if k<27 else (.10+(k-27)*.034,.014,.045+.012*S_(k*1.1)+(k-27)*.010)
        d=(-S_(a),.12*S_(k*1.7),C_(a)) if k<27 else (1,0,.3*C_(k*1.1)); up=(0,1,.25*S_(k)) if k%2 else (C_(a),.35,S_(a)) if k<27 else (.0,.5,1); link(s,c,d,up,.0188,.0056,'rust' if k%5==3 else 'iron')
    s.path([(.325,.013,.118),(.338,.013,.140),(.325,.013,.166),(.298,.013,.168),(.288,.013,.148),(.300,.013,.136)],lambda t:.0095-.0058*t,'steel',n=40) if 0 else s.path([(.318,.014,.112),(.328,.014,.140),(.312,.014,.166),(.286,.014,.166),(.276,.014,.146)],lambda t:.0092-.0062*t,'steel',n=40); s.tor((.316,.014,.108),.0125,.0044,'steel',ax=1)
    return s
def p5(u):
    s=S((-.28,-.006,-.15),(.33,.10,.15),.0017)
    for j,z0 in enumerate((-.066,.066)):
        f=lambda x,j=j,z0=z0:(z0+.018*S_(x*9+j*2),.010+.016*np.maximum(0,S_(x*13+j*2.4))**2)
        X=np.linspace(-.25,.24,46)
        for i in range(45):   # a band of leather that will not lie flat
            (za,ya),(zb,yb)=f(X[i]),f(X[i+1]); m=(X[i]+X[i+1])/2; s.box((m,(ya+yb)/2+.004,(za+zb)/2),(.0165,.0080,.050 if i>2 else .030+.006*i),'leather',r=.0028,rot=(0,-float(A_(zb-za,X[i+1]-X[i])),float(A_(yb-ya,X[i+1]-X[i]))),k=.002)
            if i%2==0 and i>1:
                for q in(-1,1): s.rod((X[i]-.003,ya+.0088,za+q*.0205),(X[i]+.006,ya+.0088,za+q*.0205),.0013,.0013,'rope')
            if 4<i<20 and i%4==0: s.sph((m,ya+.006,za),(.0036,.02,.0036),'rubber',cut=True); s.tor((m,ya+.0086,za),.0046,.0012,'bronze',ax=1)
        ze,ye=f(.24); s.path([(.240,ye+.010,ze-.033),(.300,ye+.011,ze-.033),(.306,ye+.011,ze-.027),(.306,ye+.011,ze+.027),(.300,ye+.011,ze+.033),(.240,ye+.010,ze+.033),(.236,ye+.010,ze+.027),(.236,ye+.010,ze-.027),(.240,ye+.010,ze-.033)],.0056,'ancient',n=90); s.rod((.240,ye+.012,ze),(.310,ye+.018,ze),.0040,.0028,'bronze'); s.box((.205,ye+.011,ze),(.012,.008,.058),'bronze',r=.0025); s.sph((.16,ye+.010,ze),(.0105,.0060,.0105),'bronze')
    return s
def p6(u):   # a real murex: the whole purple of the kings comes out of it
    s=S((-.19,-.006,-.20),(.19,.235,.30),.0021); ax=V(.0,.03,-1.); ax/=np.linalg.norm(ax); c0=V(0,.088,.055)
    P=[];R=[]
    for i in range(70): a=i*.235; q=np.exp(-i*.034); r=.047*q; P.append(tuple(c0+V(C_(a)*r,S_(a)*r,-.0)+ax*(.205*(1-q)))); R.append(.066*q+.002)
    RR=np.array(R); s.path(P,lambda t:np.interp(t,np.linspace(0,1,70),RR),'shell',n=230,k=.004,disp=lambda t:.0022*S_(t*260)*(1-t)+.0012*S_(t*90))
    for i in range(0,58,2):
        a=i*.235; q=np.exp(-i*.034); d=V(C_(a),S_(a),.15); b=V(*P[i])+d*R[i]*.86; L=.075*q*(.75+.35*S_(i*1.9)); 
        if b[1]+d[1]*L>.004: s.path([tuple(b),tuple(b+d*L*.55+V(0,0,.006*q)),tuple(b+d*L+V(0,0,.026*q))],lambda t,q=q:.0125*q*(1-t)**.8+.0009,'shell' if i%4 else 'shell2',n=10,k=.006*q)
    # the mouth and the long canal
    s.path([(.020,.070,.085),(.034,.058,.150),(.040,.046,.215),(.046,.034,.275)],lambda t:.0400*(1-t)**.75+.0095,'shell',n=40,k=.012,disp=lambda t:.0011*S_(t*85)); s.sph((.040,.098,.098),(.030,.034,.058),'dye' if 0 else 'purple',cut=True,rot=(.35,0,-.35)); s.path([(.036,.084,.13),(.042,.070,.19),(.047,.052,.255)],lambda t:.0125-.0070*t,'purple',cut=True,n=20); s.sph((.036,.078,.096),(.020,.014,.036),'dye')
    for i in range(6): q=i/5; b=V(.060-.010*q,.060-.016*q,.135+.120*q); s.path([tuple(b),tuple(b+V(.030*(1-.4*q),.006,.010))],lambda t:.0066*(1-t)+.0008,'shell2',n=6,k=.004)
    return s
def p7(u):
    s=S((-.25,-.006,-.20),(.25,.17,.20),.0017); a=.5; T=lambda x,y,z:(lambda q:(q[0],y,q[1]))(turn(x,z,a)); R=(0,a,0)
    s.cyl(T(-.205,.036,0),T(.205,.036,0),.0245,'bronze'); s.cyl(T(-.23,.036,0),T(.23,.036,0),.0180,'rubber',cut=True)
    for x in(-.196,.196,.070,-.070):
        s.cyl(T(x-.0075,.036,0),T(x+.0075,.036,0),.0385,'ancient'); 
        for i in range(6): g=i*1.047+.3; s.cyl(T(x-.0125,.036+S_(g)*.0310,C_(g)*.0310),T(x+.0125,.036+S_(g)*.0310,C_(g)*.0310),.0048,'iron',ch=.001)
    for i in range(7): s.tor(T(.128+.0055*i,.036,0),.0255,.0026,'bronze',ax=0,rot=R)
    s.rod(T(0,.036,0),T(0,.098,0),.0155,.0125,'bronze',k=.006); s.sph(T(0,.060,0),(.0215,.0120,.0215),'ancient',k=.003); s.rod(T(0,.09,0),T(0,.126,0),.0052,.0052,'iron'); s.tor(T(0,.122,0),.0420,.0058,'red',ax=1)
    for i in range(5): g=i*1.2566; s.path([T(0,.122,0),T(C_(g)*.022,.126,S_(g)*.022),T(C_(g)*.041,.122,S_(g)*.041)],.0040,'red',n=8)
    s.sph(T(0,.126,0),(.0105,.0075,.0105),'bronze'); s.rod(T(-.118,.055,0),T(-.118,.078,0),.0068,.0068,'bronze'); s.lathe([(.0,.0270),(.010,.0285),(.016,.0285),(.018,.024)],'bronze',cx=T(-.118,0,.0)[0],cy=T(-.118,0,0)[2],ax=1,at=.076) ; c=T(-.118,.0935,0); s.sph(c,(.0235,.0032,.0235),'ivory'); s.rod((c[0],.0975,c[2]),(c[0]+.014,.0975,c[2]-.010),.0011,.0008,'red'); 
    for i in range(9): g=i*.55-.7; s.rod((c[0]+C_(g)*.0175,.0965,c[2]+S_(g)*.0175),(c[0]+C_(g)*.0205,.0965,c[2]+S_(g)*.0205),.0009,.0009,'rubber')
    s.path([T(.035,.060,.010),T(.050,.085,.030),T(.090,.080,.045),T(.110,.040,.050),T(.140,.012,.060)],.0052,'bronze',n=40,disp=lambda t:.0004*S_(t*170))
    return s
def p8(u):   # the purple of kings in old glass, held by a hand of bronze
    s=S((-.09,-.006,-.09),(.09,.285,.09),.0013)
    s.lathe([(.006,.030),(.014,.047),(.040,.0570),(.080,.0575),(.115,.0480),(.135,.0330),(.150,.0215),(.158,.0190)],'wine',ax=1,disp=lambda a,z:.0016*S_(a*3+z*60)); s.lathe([(.148,.0235),(.160,.0215),(.190,.0205),(.198,.0265),(.205,.0275),(.209,.0235)],'glass',ax=1); s.lathe([(.198,.0190),(.212,.0200),(.226,.0215),(.230,.0190)],'cork',ax=1,disp=lambda a,z:.0007*S_(a*9+z*300)); s.sph((0,.226,0),(.0225,.0085,.0225),'wax'); 
    for i in range(5): g=i*1.2566+.4; L=.020+.018*(i%3); s.path([(C_(g)*.020,.224,S_(g)*.020),(C_(g)*.0262,.212,S_(g)*.0262),(C_(g)*.0285,.212-L,S_(g)*.0285)],lambda t:.0046-.0010*t,'wax',n=10,k=.002)
    for i in range(5):   # fingers
        g=i*1.15-.9; f=(.145,.158,.150,.132,.105)[i]; P=[(C_(g)*.020,.004,S_(g)*.020),(C_(g)*.050,.018,S_(g)*.050),(C_(g)*.064,.062,S_(g)*.064),(C_(g+.06)*.061,f*.72,S_(g+.06)*.061),(C_(g+.10)*.050,f*.88,S_(g+.10)*.050),(C_(g+.12)*.036,f*.97,S_(g+.12)*.036)]; s.path(P,lambda t:.0082-.0030*t+.0016*np.exp(-((t-.45)/.05)**2)+.0014*np.exp(-((t-.75)/.05)**2),'ancient',n=40); e=P[-1]; s.sph((e[0]*1.07,e[1]+.001,e[2]*1.07),(.0042,.0052,.0042),'horntip')
    s.lathe([(-.001,.036),(.006,.040),(.012,.034)],'ancient',ax=1,disp=lambda a,z:.0010*S_(a*14)); s.tor((0,.157,0),.0225,.0036,'gold',ax=1); s.tor((0,.151,0),.0245,.0022,'rope',ax=1); s.path([(.023,.151,.010),(.045,.140,.030),(.058,.118,.046)],.0015,'rope',n=14); s.box((.060,.100,.049),(.004,.036,.026),'bone',r=.0015,rot=(.2,.7,.1)); s.rod((.0618,.108,.050),(.0618,.094,.050),.0012,.0012,'red')
    return s
def p10(u):   # the handle: ivory cut like a spine, a skull at the end
    s=S((-.20,-.006,-.09),(.16,.115,.11),.0013); N=11; at=lambda u:(-.105+u*.200,.034+S_(u*2.2)*.012,S_(u*1.9-.3)*.045)
    s.path([at(i/10) for i in range(11)],.0145,'ivory',n=40)
    for k in range(N):
        u=k/(N-1); c=V(*at(u)); d=V(*at(min(1,u+.05)))-V(*at(max(0,u-.05))); d/=np.linalg.norm(d); w=np.cross(d,V(0,1,0)); w/=np.linalg.norm(w); v=np.cross(w,d); r=.0245-.005*S_(u*3.1)
        s.sph(c,(r*.50,r*.92,r),'ivory',k=.004,rot=(0,float(A_(-d[2],d[0])),0)); 
        for q in(-1,1): s.path([tuple(c+w*q*r*.8),tuple(c+w*q*(r+.011)+v*.002-d*.004),tuple(c+w*q*(r+.016)-v*.004-d*.011)],lambda t:.0050*(1-t)+.0010,'ivory',n=8,k=.003)
        s.path([tuple(c+v*r*.8),tuple(c+v*(r+.010)-d*.006),tuple(c+v*(r+.014)-d*.014)],lambda t:.0056*(1-t)+.0012,'ivory',n=8,k=.003)
        if k%3==1: s.tor(c,r*.86,.0024,'gold',ax=0,rot=(0,float(A_(-d[2],d[0])),0))
    h=V(*at(0))+V(-.030,.004,-.010); s.sph(h,(.0285,.0265,.0240),'ivory',k=.006); s.sph(h+V(-.018,-.012,-.005),(.0165,.0125,.0150),'ivory',k=.006)
    for q in(-1,1): s.sph(h+V(-.0235,.000,-.005+q*.0098),(.0095,.0072,.0070),'rubber',cut=True); s.sph(h+V(-.0200,.000,-.005+q*.0098),.0038,'dye')
    s.sph(h+V(-.0330,-.0095,-.0065),(.005,.0048,.0034),'rubber',cut=True)
    for i in range(6): s.box(h+V(-.0315,-.0205,-.0155+.0042*i),(.0045,.0080,.0034),'bone',r=.001)
    e=V(*at(1)); s.sph(e+V(.012,.0,.006),(.0130,.0300,.0300),'gold',rot=(0,-.5,0)); s.tor(e+V(.004,0,.002),.0275,.0040,'ancient',ax=0,rot=(0,-.5,0)); s.rod(e+V(.01,0,.005),e+V(.036,.000,.019),.0085,.0075,'steel'); 
    for i in range(6): g=i*1.047; s.sph(e+V(.0205,S_(g)*.0195,.0100+C_(g)*.0180),.0030,'dye' if i%2 else 'red')
    return s
def gear(s,c,R0,n,th,mat,tilt=None,hole=.35,sp=5):
    c=V(*c); Rm=rotm(tilt)
    def f(X,Y,Z): x,y,z=loc(X,Y,Z,c,Rm); r=L2(x,z); a=A_(z,x); R=R0+R0*.085*np.clip(S_(a*n)*3,-1,1); d=np.maximum(r-R,abs(y)-th/2); ring=np.abs(r-R0*.58)-R0*.20; cut=np.maximum(ring,-(np.abs(S_(a*sp/2))*r-R0*.085)); return np.maximum(d,-cut)
    s.put(c-R0*1.15,c+R0*1.15,f,mat); s.sph(c,(R0*.20,th*1.1,R0*.20),'ancient',rot=tilt); s.sph(c,(R0*.08,th*1.6,R0*.08),'red',rot=tilt)
def p11(u):
    s=S((-.13,-.006,-.16),(.20,.085,.13),.0013); P=[]; 
    for k in range(150): t=k*.30; r=.014+k*.00058; P.append((C_(t)*r,.022+.010*np.exp(-k*.02)+.003*S_(t*.5),S_(t)*r))
    s.path(P,.0030,'steel',n=620); s.path([(p[0],p[1]+.0034,p[2]) for p in P],.0022,'steel',n=620); s.path([(p[0],p[1]-.0034,p[2]) for p in P],.0022,'iron',n=620)
    s.lathe([(.004,.0155),(.012,.0135),(.040,.0125),(.046,.0155),(.050,.0120)],'bronze',ax=1,disp=lambda a,z:.0009*S_(a*12)); s.sph((0,.052,0),(.0055,.0045,.0055),'red'); e=P[-1]; s.tor((e[0],e[1],e[2]+.008),.0085,.0032,'steel',ax=0)
    gear(s,(.120,.013,-.082),.050,22,.0085,'bronze',(.10,0,-.08),sp=5); gear(s,(.150,.019,-.008),.029,15,.0075,'ancient',(-.12,.2,.10),sp=3); gear(s,(.072,.0250,-.112),.022,12,.0070,'steel',(.25,0,.22),sp=3); s.rod((.120,.006,-.082),(.120,.046,-.082),.0042,.0036,'steel'); s.sph((.120,.047,-.082),.0052,'bronze')
    for i in range(3): s.rod((.03+.05*i,.006,.088+.012*(i%2)),(.052+.05*i,.006,.098-.010*i),.0032,.0024,'bronze'); s.sph((.03+.05*i,.0065,.088+.012*(i%2)),(.0062,.0052,.0062),'bronze')
    return s
def sh(u):   # the door as it is worn on the back: two chains across it, two straps behind. Built lying like p3, turned afterwards
    s=p3(0)
    for q in(-1,1):
        for k in range(19): t=k/18; c=(q*(-.43+.86*t),.045+.50*t,.052+.012*(1-abs(2*t-1))); link(s,c,(q*.86,.50,0),(0,0,1) if k%2 else (-q*.5,.86,.15),.0215,.0072,'rust' if k%6==4 else 'iron')
    s.sph((0,.295,.066),(.030,.030,.016),'iron'); s.tor((0,.295,.070),.030,.0075,'steel')
    return s
