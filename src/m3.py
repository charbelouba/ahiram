from sdf import *
from m1 import grip,guard,S_,C_,A_
from m2 import serpent,snakehead,scales
def lotan(up):
    s=S((-.125,-.20,-.95),(.125,.145,.27),.0017 if up else .0018); G='gold' if up else 'bronze'; SC='scale'
    # seven necks: barrels that are snakes. In the forged one each ends in a head of its own
    for i in range(7):
        a=i*.8976+.45; r=0 if i==6 else .031; a=i*1.0472+np.pi/2; c,d=C_(a)*r,S_(a)*r; 
        if up:
            sp=.058 if i<6 else 0; e=V(C_(a)*sp,S_(a)*sp*.92,-.775 if i<6 else -.800); tw=.35
            P=[(C_(a-tw)*r,S_(a-tw)*r,-.27),(C_(a)*r*1.02,S_(a)*r*1.02,-.42),(C_(a+tw)*r*1.0,S_(a+tw)*r*1.0,-.56),(C_(a+tw*.4)*r*1.15,S_(a+tw*.4)*r*1.15,-.67),tuple(e)]
            s.path(P,lambda t:.0128+.0022*np.maximum(0,t-.8)/.2,SC if i%2 else 'scale2',n=70,disp=lambda t:.0010*S_(t*330)); s.path([(p[0]*1.18,p[1]*1.18,p[2]) for p in P[:4]] if r else P[:2],.0062,'belly',n=40,k=.003)
            n=V(C_(a)*.20*(r>0),S_(a)*.20*(r>0),-1); snakehead(s,tuple(e),n,.0295 if i<6 else .034,SC if i%2 else 'scale2','sea' if i!=6 else 'ember',jaw=.75 if i%2==0 else .45,fins=True,k=.004,inner='flesh'); s.sph(tuple(e+V(0,-.004,-.022)),.0075,'sea' if i!=6 else 'ember')
        else:
            s.rod((c,d,-.27),(c,d,-.825),.0112,.0112,'iron'); s.rod((c,d,-.80),(c,d,-.84),.0072,.0072,'black',cut=True); s.tor((c,d,-.822),.0112,.0026,G)
    for z in((-.40,-.55) if up else (-.40,-.56,-.72)):
        s.tor((0,0,z),.046,.0075,G if up else SC,disp=(lambda a,b:.0016*S_(a*24)) if up else scales_ring); 
        if up: s.mir(lambda q:s.sph((q*.050,0,z),(.008,.011,.011),'sea'))
    if not up:   # one head of the sea snake holds all seven in its mouth
        s.lathe([(-.845,.060),(-.80,.058),(-.74,.049),(-.70,.045)],SC,disp=lambda a,z:.0020*S_(a*9)*S_(z*150),hollow=.009); s.mir(lambda q:(s.sph((q*.046,.034,-.765),(.014,.013,.018),SC,k=.008),s.sph((q*.053,.036,-.772),.0098,'sea'),s.path([(q*.030,.050,-.75),(q*.046,.078,-.70),(q*.050,.096,-.64)],lambda t:.0092*(1-t)+.0012,'horntip',k=.004,n=14)))
        for i in range(12): a=i/12*6.283; s.rod((C_(a)*.055,S_(a)*.055,-.838),(C_(a)*.049,S_(a)*.049,-.868),.0052,.0010,'ivory')
    # the turning block and the body: scaled, with a fin along the back that leaves the sight free
    s.lathe([(-.295,.040),(-.285,.052),(-.235,.056),(-.222,.050)],G if up else 'iron',disp=lambda a,z:.0018*np.sign(S_(a*9))); 
    s.box((0,0,-.085),(.074,.088,.285),SC if up else 'iron',r=.018 if up else .009,disp=(lambda x,y,z:-.0014*np.abs(S_(z*150+np.floor(y*85)*1.57))*(abs(x)>.030)) if up else None)
    s.mir(lambda q:s.path([(q*.036,.036,-.225),(q*.0405,.018,-.12),(q*.0405,.026,-.02),(q*.036,.038,.055)],.0044,G,n=30)); s.mir(lambda q:s.path([(q*.036,-.034,-.225),(q*.0405,-.024,-.14),(q*.036,-.036,-.02)],.0036,G,n=24))
    for i in range(4 if up else 3): s.mir(lambda q:s.tor((q*.0385,.004,-.185+.062*i),.0110,.0028,G,ax=0)); s.mir(lambda q:s.sph((q*.0385,.004,-.185+.062*i),(.0050,.0085,.0085),'sea'))
    s.box((0,.052,-.085),(.044,.022,.25),'scale2' if up else SC,r=.006,k=.006)
    if up:
        def fin(q):
            for i in range(6): s.path([(q*.030,.046,-.205+.047*i),(q*.060,.066,-.192+.047*i),(q*(.078-.003*i),.094-.004*i,-.160+.047*i)],lambda t:.0062*(1-t)+.0009,'scale2' if i%2 else 'horntip',n=12,k=.003)
        s.mir(fin)
    # the drum: a snake that sleeps rolled up
    s.tor((0,-.088,-.06),.046,.024,'black',ax=0) ; s.rod((-.032,-.088,-.06),(.032,-.088,-.06),.052,.052,'black'); s.mir(lambda q:s.sph((q*.032,-.088,-.06),(.008,.016,.016),'sea' if up else G))
    def coil(q):
        P=[]; 
        for i in range(40 if up else 30): a=i*.36; r=.018+.0017*i*(1 if up else 1.25); P.append((q*(.034+.0),-.088+r*S_(a),-.06+r*C_(a)))
        s.path(P,lambda t:.0045+.0052*t,SC if up else G,n=220,disp=lambda t:.0007*S_(t*420))
    s.mir(coil); s.box((0,-.040,-.06),(.034,.040,.055),'iron',r=.005)
    s.path([(0,.060,-.205),(0,.088,-.170),(0,.0935,-.07),(0,.088,.02),(0,.060,.055)],.0072,'horntip' if up else 'black',n=30); s.rod((0,.0935,-.135),(0,.0935,-.02),.0112,.0112,'leather',disp=lambda t,x,y,z:-.0009*S_(t*80))
    grip(s,(0,-.030,.064),(0,-.122,.094),.0180,.0195,'leather',G,2,62); guard(s,-.004,.052,-.036,.032,G); grip(s,(0,-.048,-.3),(0,-.126,-.29),.0172,.0190,'leather',G,2,54); s.rod((0,-.030,-.3),(0,-.052,-.3),.014,.016,'iron')
    s.rod((0,0,.05),(0,0,.222),.020,.018,'iron'); s.path([(0,.045,.232),(0,.01,.240),(0,-.034,.238),(0,-.070,.226)],lambda t:.0165-.004*abs(t-.5),'leather',n=26,disp=lambda t:.0006*S_(t*70))
    if up: s.path([(0,.012,.10),(.024,.006,.13),(0,-.004,.16),(-.024,.006,.185),(0,.014,.205)],lambda t:.0085,SC,n=50,disp=lambda t:.0006*S_(t*260))
    return s
scales_ring=lambda a,b:.0016*S_(a*16)
def hand(up):
    s=S((-.075,-.16,-.38),(.075,.11,.125),.0008 if not up else .00085); y=.03; G='gold' if up else 'bronze'; P='purple'
    if up:   # the lion of the king: the barrel comes out of his mouth; eight sides, engraved
        s.rod((0,y,-.085),(0,y,-.300),.0158,.0150,G,disp=lambda t,x,y_,z:-.0012*np.maximum(0,S_(t*52+A_(y_,x)*2)-.45)); z=-.285
        s.sph((0,y+.001,z),(.0300,.0285,.0300),G,k=.004); s.rod((0,y-.002,z-.012),(0,y-.005,z-.040),.0190,.0155,G,k=.008)
        def f(q):
            s.sph((q*.0125,y+.0125,z-.0235),(.0072,.0062,.0070),G,k=.004); s.sph((q*.0135,y+.0120,z-.0285),.0043,'ember'); s.sph((q*.0095,y-.003,z-.043),(.0082,.0072,.0075),G,k=.004); s.path([(q*.005,y+.019,z-.026),(q*.015,y+.021,z-.0235),(q*.022,y+.016,z-.014)],.0034,G,k=.003,n=8); s.sph((q*.0235,y+.0215,z+.000),(.0078,.0088,.0050),G,k=.003)
            for i in range(9):   # the mane
                a=-1.25+i*.34; c,d=C_(a)*q,S_(a); s.path([(c*.023,y+d*.022,z+.006),(c*.033,y+d*.030,z+.014+.002*(i%2)),(c*.036,y+d*.033,z+.034),(c*.026,y+d*.025,z+.054)],lambda t:.0062*(1-t)+.0011,G if i%2 else 'bronze',n=14,k=.001)
            for i in range(3): s.rod((q*(.0035+.0045*i),y-.0095,z-.0445+.004*i),(q*(.0035+.0045*i),y-.0175+.002*i,z-.0455+.004*i),.0021,.0006,'ivory')
        s.mir(f); s.rod((0,y-.006,z-.02),(0,y-.008,z-.06),.0098,.0112,'black',cut=True); s.sph((0,y+.0035,z-.0495),(.0062,.0045,.0040),'black'); s.rod((0,y-.006,z-.02),(0,y-.007,z-.034),.0082,.0082,'dye')
    else:
        s.rod((0,y,-.085),(0,y,-.320),.0158,.0142,G,disp=lambda t,x,y_,z:-.0009*(abs(S_(A_(y_,x)*4))<.16)); s.rod((0,y,-.30),(0,y,-.335),.0092,.0092,'black',cut=True); s.tor((0,y,-.316),.0155,.0040,G); s.sph((0,y+.018,-.31),(.0026,.0052,.0060),G)
    for z in((-.245,-.175,-.105) if up else (-.25,-.18,-.11)): s.tor((0,y,z),.0168,.0036,P); s.tor((0,y,z+.006),.0162,.0018,G)
    s.rod((0,y-.022,-.09),(0,y-.021,-.235),.0082,.0070,P,flat=(1.15,1,1),k=.002); s.sph((0,y-.021,-.240),(.0070,.0075,.0100),G)
    # frame, hammer, cylinder with six cups of purple
    s.box((0,.016,-.055),(.027,.074,.090),G,r=.0075); s.box((0,y-.006,-.055),(.060,.058,.0525),None,r=.001,cut=True); s.rod((0,y-.006,-.0815),(0,y-.006,-.0285),.0305,.0305,P,disp=lambda t,x,y_,z:.0032*np.clip(1.4*C_(A_(y_,x)*6),-1,.15)); s.tor((0,y-.006,-.0805),.0285,.0032,G); s.tor((0,y-.006,-.0300),.0285,.0032,G)
    for i in range(6): a=i*1.0472; s.rod((C_(a)*.019,y-.006+S_(a)*.019,-.0845),(C_(a)*.019,y-.006+S_(a)*.019,-.0265),.0058,.0058,'dye')
    s.box((0,.053,-.055),(.014,.006,.075),G,r=.002); s.mir(lambda q:s.rod((q*.0045,.055,-.014),(q*.0050,.0635,-.014),.0019,.0015,G))
    s.box((0,.020,.004),(.0235,.040,.044),G,r=.008,k=.004); s.path([(0,.030,.016),(0,.050,.024),(0,.058,.036),(0,.055,.046)],lambda t:.0052-.0018*t,'horntip' if up else 'black',n=14,k=.002); s.mir(lambda q:s.tor((q*.0120,.016,.004),.0092,.0019,P,ax=0)); s.mir(lambda q:s.sph((q*.0120,.016,.004),(.0028,.0058,.0058),'dye'))
    grip(s,(0,-.012,.022),(0,-.115,.064),.0190,.0222,'ivory',G,2,None); guard(s,-.032,.012,-.006,.031,G)
    for i in range(5): s.mir(lambda q:s.path([(q*.0165,-.038-.014*i,.022+.0058*i),(q*.0172,-.044-.014*i,.034+.0058*i),(q*.0165,-.038-.014*i,.046+.0058*i)],.0013,None,n=8,cut=True) if 0 else s.rod((q*.0168,-.040-.014*i,.024+.0058*i),(q*.0168,-.046-.014*i,.046+.0058*i),.0013,.0013,None,cut=True))
    if up:
        s.sph((0,-.124,.068),(.0165,.0125,.0175),G,k=.003); s.sph((0,-.1355,.0695),.0092,'dye'); s.tor((0,-.130,.0690),.0125,.0026,P,ax=1)
        s.mir(lambda q:s.path([(q*.0150,.048,-.10),(q*.0185,.040,-.13),(q*.0165,.046,-.175),(q*.0125,.049,-.225)],lambda t:.0030*(1-.5*t),P,n=20)); s.path([(0,y-.034,-.235),(0,y-.040,-.20),(0,y-.034,-.160),(0,y-.040,-.12),(0,y-.034,-.095)],.0026,G,n=24)
    return s
def blade(up):
    s=S((-.065,-.14,-.50),(.065,.36,.095),.0012); G='gold' if up else 'bronze'
    def arc(c,R0,R1,a0,a1,off,n=30):   # a crescent: outer and inner circle
        O=[(c[0]+R0*S_(a),c[1]-R0*C_(a)) for a in np.linspace(a0,a1,n)]; I=[(c[0]+off[0]+R1*S_(a),c[1]+off[1]-R1*C_(a)) for a in np.linspace(a1,a0,n)]; return O+I
    # the crescent runs the way the old one did: from the hand up and forward
    P=np.array([(.03,-.01),(.1,-.05),(.18,-.12),(.25,-.21),(.29,-.31),(.28,-.4)]); from scipy.interpolate import CubicSpline; t=np.linspace(0,1,6); q=CubicSpline(t,P)(np.linspace(0,1,40)); T=np.gradient(q,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.c_[T[:,1],-T[:,0]]; u=np.linspace(0,1,40)[:,None]
    w=(.022+.030*np.sin(np.pi*np.clip(u*1.02,0,1))**.8)*(1-u**5)+.0005; out=q+N*w*(-.55)*(1.25 if up else 1); inn=q+N*w*(.62 if not up else .55)
    Mm='moon'; side=-1
    s.plate(np.r_[out,inn[::-1]],0,.0115,Mm,edge=.017); s.path([(0,a[0],a[1]) for a in (q*.5+inn*.5)[1:37:3]],lambda t:.0042*(1-t*.7),G if up else 'steel',n=60)
    if up:
        # second moon: thinner, in front of the first, held by the phases of the moon
        o2=q+N*w*(-1.85)-N*.006; i2=q+N*w*(-1.22)-N*.004; k0,k1=7,37; s.plate(np.r_[o2[k0:k1],i2[k0:k1][::-1]],0,.0075,'pale',edge=.009)
        for i,j in enumerate((9,14,19,24,29,33)): 
            a=(out[j]+i2[j])/2; r=.0095-.0006*i; s.sph((0,a[0],a[1]),(.0062,r,r),'pale' if i not in(0,5) else 'moon'); s.tor((0,a[0],a[1]),r+.0016,.0020,G,ax=0); 
            if i in(1,2,3,4): f=(i-2.5)*.0052; s.sph((.0062,a[0],a[1]+f),(.0035,r*.92,r*.86),'black'); s.sph((-.0062,a[0],a[1]+f),(.0035,r*.92,r*.86),'black')
        for j in range(4,36,2): a=q[j]*.72+out[j]*.28; b=q[j]*.45+out[j]*.55; s.mir(lambda m:s.rod((m*.0058,a[0],a[1]),(m*.0050,b[0],b[1]),.0011,.0011,'pale'))    # letters of light
        e=q[-1]; s.sph((0,e[0]+.000,e[1]-.004),.0105,'pale'); s.tor((0,e[0],e[1]-.004),.0135,.0024,G,ax=0); s.tor((0,e[0],e[1]-.004),.0160,.0018,G,ax=2)
    else: e=q[-1]; s.sph((0,e[0],e[1]-.002),.0088,'pale'); s.tor((0,e[0],e[1]-.002),.0108,.0022,G,ax=0)
    # the sign of Tanit as a guard: disc, bar with raised ends, triangle
    s.mir(lambda m:s.path([(0,.030,-.008),(m*.026,.030,-.008),(m*.040,.038,-.008),(m*.044,.054,-.008)],lambda t:.0066-.0032*t,G,n=18,k=.002)); s.sph((0,.056,-.020),(.0112,.0135,.0135),'pale' if up else 'pearl'); s.tor((0,.056,-.020),.0150,.0036,G,ax=0); s.lathe([(.002,.0175),(.012,.0150),(.030,.0100),(.036,.0108)],G,cy=-.006,ax=1,disp=lambda a,z:.0008*S_(a*8))
    grip(s,(0,.010,-.004),(0,-.082,.019),.0145,.0152,'purple' if up else 'leather',G,3,66 if not up else 84); s.sph((0,-.095,.023),(.0165,.0145,.0165),G,k=.003)
    if up:
        s.sph((0,-.112,.027),.0098,'pale'); s.mir(lambda m:s.path([(m*.010,-.098,.024),(m*.0165,-.112,.027),(m*.006,-.126,.031)],lambda t:.0030*(1-t*.6),G,n=14)); s.path([(0,-.098,.036),(0,-.112,.041),(0,-.126,.034)],lambda t:.0028*(1-t*.6),G,n=12)
        s.mir(lambda m:s.path([(m*.044,.054,-.008),(m*.049,.066,-.012),(m*.043,.074,-.022)],lambda t:.0032*(1-t)+.0008,'pale',n=10))
    return s
