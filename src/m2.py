from sdf import *
from m1 import grip,guard,S_,C_,A_
def serpent(s,P,r,mat='scale',mat2='belly',k=.002,n=90,tip=.25,f=150): s.path(P,lambda t:r*(tip+(1-tip)*np.minimum(1,(1-t)*3))*(.75+.25*np.minimum(1,t*8)),mat,k=k,n=n,disp=lambda t:.0007*S_(t*f)*(r>.004))
def snakehead(s,p,d,sc,mat,eye,jaw=.5,fins=True,k=.004,inner='flesh'):   # p: neck end, d: the way it looks
    d=V(*d); d/=np.linalg.norm(d); R=np.array([0,1,0],np.float32); x=np.cross(d,R); x/=np.linalg.norm(x); u=np.cross(x,d); p=V(*p); at=lambda a,b,c:tuple(p+(x*a+u*b+d*c)*sc)
    s.rod(at(0,0,-.2),at(0,.10,.55),.42*sc,.40*sc,mat,k=k); s.rod(at(0,.16,.5),at(0,.08,1.45),.36*sc,.22*sc,mat,k=.12*sc); jy=-.18-jaw*.55
    s.rod(at(0,-.2,.35),at(0,jy,1.25),.24*sc,.15*sc,mat,k=.10*sc); s.rod(at(0,-.06-jaw*.10,.45),at(0,-.10-jaw*.34,1.7),.05*sc+.10*sc*jaw,.13*sc+.10*sc*jaw,inner,cut=True)
    for q in(-1,1):
        s.sph(at(q*.27,.30,.78),.125*sc,mat,k=.05*sc); s.sph(at(q*.33,.30,.84),.105*sc,eye); s.path([at(q*.16,.44,1.1),at(q*.32,.46,.8),at(q*.38,.44,.45)],lambda t:.075*sc*(1-.5*t),mat,k=.05*sc,n=8)
        for i in range(4): s.rod(at(q*(.17-.012*i),-.05,1.50-.26*i),at(q*(.17-.012*i),-.34+.05*i,1.53-.26*i),.050*sc,.010*sc,'ivory'); s.rod(at(q*.11,jy+.08-.0*i,1.20-.20*i),at(q*.11,jy+.30,1.22-.20*i),.036*sc,.008*sc,'ivory')
        s.sph(at(q*.10,.20,1.62),.045*sc,None,cut=True)
        if fins:
            for i in range(3): s.path([at(q*.30,.10+.14*i,.2-.1*i),at(q*(.62+.05*i),.22+.30*i,-.15-.1*i),at(q*(.72),.34+.42*i,-.62)],lambda t:.075*sc*(1-t)+.012*sc,'horntip' if i%2 else mat,k=.04*sc,n=10)
def scales(p=1.):   # rows of scales round a tube: for lathe (angle, place)
    def f(a,z): w=z*260*p; r=np.floor(w); fr=w-r; u=(a/6.2832*14+r*.5); u=abs(u-np.round(u)); return .0016*(fr-.5)*(1-1.6*u)
    return f
def dub(up):
    s=S((-.145,-.15,-.50),(.145,.19,.20),.0013); y=.02; G='gold' if up else 'bronze'; X='lapis' if up else 'wood'
    mos=lambda a,z:.0009*np.sign(S_(a*12)*S_(z*190)); 
    s.lathe([(-.46,.098),(-.44,.094),(-.40,.078),(-.35,.060),(-.30,.050),(-.24,.043),(-.18,.040),(-.12,.046),(-.06,.053),(-.01,.050),(.02,.040)],G,cy=y,disp=(lambda a,z:.0022*S_(a*16)*np.clip((-z-.30)*9,0,1)+.0008*np.sign(S_(a*12)*S_(z*190))*(z>-.30)))
    s.lathe([(-.47,.088),(-.45,.084),(-.40,.066),(-.35,.047),(-.31,.034)],'skin',cy=y,cut=True)   # the horn is open
    s.tor((0,y,-.458),.097,.0072,'bone' if up else 'rope',disp=lambda a,b:.0016*S_(a*26)); s.sph((0,y,-.395),(.046,.046,.016),'black'); s.tor((0,y,-.402),.050,.0045,'hot' if up else 'cyan'); s.sph((0,y,-.412),(.017,.017,.010),'cyan'); 
    for i in range(12): a=i/12*6.283; s.rod((C_(a)*.050,y+S_(a)*.050,-.398),(C_(a)*.075,y+S_(a)*.075,-.428),.0022,.0016,G)
    for z,r,m in((-.305,.052,'bone'),(-.18,.0425,'turq' if up else 'bone'),(-.07,.0535,'bone'),(.018,.043,'turq' if up else 'bone')): s.tor((0,y,z),r,.0046,m,disp=lambda a,b:.0007*S_(a*30))
    for i in range(10):   # inlaid panels round the waist
        a=i/10*6.283+.314; 
        if abs(S_(a))<.97: s.box((C_(a)*.043,y+S_(a)*.043,-.245),(.008,.0125,.075),X if i%2 else 'ivory',r=.002,rot=(0,0,a)); s.box((C_(a)*.0525,y+S_(a)*.0525,-.035),(.007,.016,.050),'ivory' if i%2 else X,r=.002,rot=(0,0,a))
    for i,(c,h) in enumerate(zip(['hot','cyan','sun','sick','hot'],[.020,.034,.028,.042,.024])): s.box((.0585,y+.028+h*.25,-.125+i*.0185),(.0085,h,.0115),c,r=.0022); s.box((.0575,y+.018,-.125+i*.0185),(.010,.008,.015),'black',r=.002)
    if up:
        def side(q):   # two smaller horns grow out of it, with their own voices
            s.path([(q*.040,y+.030,-.10),(q*.072,y+.062,-.15),(q*.088,y+.076,-.225),(q*.092,y+.082,-.315)],lambda t:.012+.006*t+.018*np.maximum(0,t-.72)/.28,G,k=.004,n=40,disp=lambda t:.0009*S_(t*90)); s.sph((q*.092,y+.082,-.330),(.030,.030,.022),'black',cut=True); s.tor((q*.092,y+.082,-.322),.0345,.0042,'bone'); s.tor((q*.092,y+.082,-.310),.018,.0034,'cyan' if q<0 else 'hot'); s.sph((q*.092,y+.082,-.308),.009,'hot' if q<0 else 'cyan')
            for i in range(4): s.tor((q*(.062+.0095*i),y+.053+.0088*i,-.135-.030*i),.0155+.0005*i,.0020,'turq',rot=(-.35,q*.25,0))
        s.mir(side)
        for i in range(9): a=-2.6+i*.65; z=-.452; s.path([(C_(a)*.100,y+S_(a)*.100,z),(C_(a)*.116,y+S_(a)*.116,z-.004),(C_(a)*.124,y+S_(a)*.124,z-.020)],lambda t:.0062*(1-t)+.001,G,n=8) if S_(a)>-.95 else None
        # a grinning skull sits on the rim and sings along
        s.sph((0,y+.112,-.425),(.020,.022,.024),'bone'); s.rod((0,y+.104,-.435),(0,y+.098,-.446),.013,.011,'bone',k=.006); s.mir(lambda q:(s.sph((q*.0085,y+.114,-.4455),(.0062,.0068,.007),'black',cut=True),s.sph((q*.0085,y+.114,-.441),.0036,'hot'))); s.sph((0,y+.1055,-.450),(.0025,.004,.005),None,cut=True)
        for i in range(5): s.box((-.008+i*.004,y+.0955,-.4545),(.0033,.007,.003),'ivory',r=.001)
    # the handle on top, frame, grips, stock
    s.path([(0,y+.050,-.26),(0,y+.078,-.225),(0,y+.090,-.15),(0,y+.078,-.07),(0,y+.050,-.03)],.0068,'horntip' if up else 'black',n=30); s.rod((0,y+.0885,-.195),(0,y+.0885,-.10),.0105,.0105,'leather',disp=lambda t,x,yy,z:-.0009*S_(t*70))
    s.box((0,-.012,.035),(.032,.036,.085),'iron',r=.006,k=.004); grip(s,(0,-.018,.050),(0,-.118,.083),.0175,.0195,'leather',G,2,64); guard(s,-.016,.036,-.026,.032,G)
    grip(s,(0,-.028,-.2),(0,-.122,-.19),.0158,.0178,'leather',G,2,60); s.rod((0,.000,.04),(0,.000,.16),.0145,.0135,'iron'); s.path([(0,.030,.170),(0,.004,.178),(0,-.030,.176),(0,-.060,.168)],lambda t:.0150-.002*abs(t-.5),'leather',n=24,disp=lambda t:.0006*S_(t*60)); s.sph((0,.034,.170),.0115,G); s.sph((0,-.064,.167),.0115,G)
    return s
def scepter(up):
    s=S((-.135,-.05,-.70),(.135,.21,.37),.0015); G='gold' if up else 'oldbronze'; ly=lambda z:.0+.03*(.3-z)/.8
    at=lambda z:(0,ly(z),z)
    s.path([at(.30),at(.1),at(-.1),at(-.3),at(-.52)],.0122,'ebony' if 0 else 'horntip' if up else 'wood',n=40); 
    for z in(.285,.215,.11,.02,-.13,-.215,-.30,-.40,-.47): s.tor(at(z),.0133,.0030,G); s.tor(at(z+.008),.0130,.0018,G)
    for z0,z1 in((.10,.03),(-.30,-.215),(-.47,-.41)): s.rod(at(z0),at(z1),.0146,.0146,'purple' if up else 'lapis',disp=lambda t,x,y,z:-.0011*(S_(t*40+A_(y,x)*3)>.3))
    s.sph(at(.325),(.0175,.0175,.022),G); s.sph(at(.345),.0095,'cyan'); 
    for i in range(6): a=i/6*6.283; p=at(.322); s.path([(C_(a)*.014,p[1]+S_(a)*.014,.31),(C_(a)*.0185,p[1]+S_(a)*.0185,.330),(C_(a)*.009,p[1]+S_(a)*.009,.352)],lambda t:.0030*(1-t)+.0008,G,n=10)
    # the lotus that holds the light; the king's crown
    cy=.06; cz=-.60; 
    for ring,(n,r0,r1,z1,w) in enumerate([(8,.016,.050,-.612,.0115),(8,.015,.062,-.585,.0100)]+([(8,.014,.074,-.560,.0085)] if up else [])):
        for i in range(n):
            a=(i+.5*ring)/n*6.283; c,d=C_(a),S_(a); m=G if ring%2==0 else ('lapis' if not up else 'purple')
            s.path([(c*r0*.8,.036+d*r0*.8,-.505),(c*r1*.72,.046+d*r1*.72,-.540),(c*r1,cy+d*r1-.002,(z1-.54)/2),(c*r1*(.86 if ring==0 else 1.12),cy+d*r1*(.86 if ring==0 else 1.12),z1-.012)] if 0 else [(c*r0*.8,.036+d*r0*.8,-.505),(c*r1*.72,.046+d*r1*.72,-.535),(c*r1,cy-.004+d*r1,-.565),(c*r1*(.84 if ring==0 else 1.10),cy+d*r1*(.84 if ring==0 else 1.10),z1)],lambda t,w=w:w*(S_(np.clip(t,0,1)*2.6+.35)**.9)*.62+.0008,m,n=18,k=.0015)
    s.sph((0,cy,cz),.0335 if not up else .036,'cyan'); s.tor((0,cy,cz),.0400,.0026,G,rot=(.35,.2,0)); 
    if up:
        s.tor((0,cy,cz),.0560,.0024,'cyan',rot=(1.25,.45,0)); s.tor((0,cy,cz),.0610,.0034,G,rot=(1.25,.45,0),disp=lambda a,b:.0012*np.sign(S_(a*12))); s.tor((0,cy,cz),.0480,.0030,G,rot=(1.1,-.8,0),disp=lambda a,b:.0008*S_(a*20))
        # two snakes wind up the staff and look at the light
        for q in(0,np.pi):
            P=[]; 
            for i in range(44): z=.20-i*.0155; a=i*.62+q; r=.0185+.010*np.clip((i-32)/11,0,1); p=at(z); P.append((C_(a)*r,p[1]+S_(a)*r,z))
            serpent(s,P[::-1],.0066,'turq' if q else 'gold',k=.001,n=320,tip=.22,f=620); e=V(*P[-1]); b=e-V(0,at(P[-1][2])[1],P[-1][2]); b/=np.linalg.norm(b); n1=tuple(e+b*.016+V(0,0,-.016)); s.path([tuple(P[-1]),tuple(e+b*.012+V(0,0,-.006)),n1],.0064,'turq' if q else 'gold',n=10,k=.002); snakehead(s,n1,(-b[0]*.25,-b[1]*.25+.05,-1),.0155,'turq' if q else 'gold','ember',jaw=.55,fins=False,k=.002)
        # wings of the sun on both sides
        def wing(q):
            for i in range(7): L=.105-.011*i; a=.42-.155*i; s.path([(q*.016,.040,-.515+.002*i),(q*(.016+L*.5),.048+L*.5*S_(a)+.006,-.520+.006*i),(q*(.016+L),.044+L*S_(a),-.500+.012*i)],lambda t:.0062*(S_(np.clip(t,0,1)*2.5+.45)),G if i%2==0 else 'lapis',n=14,k=.001)
        s.mir(wing)
    else:
        s.mir(lambda q:s.path([(q*.016,.036,-.515),(q*.060,.060,-.528),(q*.090,.098,-.575)],lambda t:.0078*(1-t)+.0012,G,n=18,k=.003))
    return s
def bow(up):
    s=S((-.10,-.50,-.50),(.10,.50,.13),.0018); H='bone' if up else 'horn'; G='gold' if up else 'bronze'
    def limb(q):
        P=[(0,q*.03,-.012),(0,q*.11,-.030),(0,q*.20,-.034),(0,q*.29,.002),(0,q*.37,.044),(0,q*.43,.046),(0,q*.452,.030)]
        s.path(P,lambda t:.0145-.0085*t,H,n=60,k=.003,disp=(lambda t:.0016*np.maximum(0,S_(t*52))) if up else (lambda t:.0007*S_(t*80)))
        for t_,y_,z_ in((0,.075,-.024),(0,.125,-.032),(0,.215,-.030),(0,.300,.007)): s.tor((0,q*y_,z_),.0145-.011*(y_-.07),.0034,G,ax=1,rot=(q*(.35 if y_<.15 else -.25 if y_<.25 else -.42),0,0))
        s.sph((0,q*.262,-.014),(.0085,.0125,.0100),'sick'); s.tor((0,q*.262,-.014),.0118,.0026,G,ax=0)
        if up:
            # ribs of something that died of it stand off the limb; each one drips
            for i in range(6):
                u=.075+i*.046; b=P[1] if u<.15 else P[2]; z=float(np.interp(u,[.03,.11,.20,.29,.37],[-.012,-.030,-.034,.002,.044])); L=.056-.006*i
                for w in(-1,1): s.path([(w*.008,q*u,z),(w*(.014+L*.35),q*(u+.014),z-L*.45),(w*(.010+L*.28),q*(u+.040),z-L*1.0)],lambda t:.0042*(1-t)+.0008,'bone',n=12,k=.002)
            # a vulture's skull on each end, the string in its beak
            p=(0,q*.452,.030); s.sph((0,q*.462,.022),(.0145,.0165,.0185),'bone',k=.004); s.path([(0,q*.466,.008),(0,q*.470,-.016),(0,q*.458,-.036),(0,q*.442,-.040)],lambda t:.0100*(1-t)+.0012,'horntip',k=.004,n=16); s.mir(lambda w:(s.sph((w*.0125,q*.467,.018),(.0055,.0062,.0062),'black',cut=True),s.sph((w*.0095,q*.467,.018),.0034,'sick')))
            for i in range(4): s.path([(0,q*(.474-.006*i),.036+.004*i),(0,q*(.492-.012*i),.060+.006*i)],lambda t:.0035*(1-t)+.0006,'horntip',n=6)
        else: s.path([(0,q*.440,.040),(0,q*.460,.028),(0,q*.476,.004)],lambda t:.0066*(1-t)+.0014,G,k=.002,n=12)
    s.mir(limb)
    s.rod((0,-.1,-.0165),(0,.04,-.012),.0148,.0148,H,flat=(1.2,1,1),k=.002); s.rod((0,-.088,-.015),(0,-.016,-.0105),.0166,.0166,'leather',flat=(1.18,1,1),disp=lambda t,x,y,z:-.0009*np.clip(S_(t*58+x*150),-.2,1)); s.tor((0,-.012,-.0105),.0165,.0036,G,ax=1); s.tor((0,-.092,-.0155),.0165,.0036,G,ax=1); s.box((-.015,-.0055,-.011),(.016,.005,.018),G,r=.0015)
    if up:
        s.sph((0,.052,-.030),(.019,.024,.021),'bone',k=.004); s.mir(lambda w:(s.sph((w*.0085,.054,-.049),(.0062,.0072,.008),'black',cut=True),s.sph((w*.0085,.054,-.044),.0040,'sick'))); s.sph((0,.043,-.051),(.003,.0045,.005),None,cut=True)
        for i in range(6): s.box((-.0100+i*.004,.0335,-.0475),(.0033,.0070,.0030),'ivory',r=.001)
        s.mir(lambda w:s.path([(w*.012,.070,-.030),(w*.030,.088,-.034),(w*.036,.112,-.056)],lambda t:.0060*(1-t)+.001,'horntip',k=.002,n=14))
    s.group(1)
    for q in(-1,1): s.path([(0,q*.45,.03),(0,.002,.1)],.0015,'sick',n=6)
    for o in((0,0),(.0,.0)) if not up else ((0,0),(.011,.010),(-.011,.010)):
        a=(o[0],.002+o[1],.094); b=(-.0165+o[0]*1.8,.002+o[1]*.6,-.40); s.rod(a,b,.0034,.0034,'bone' if up else 'wood'); tip=(-.0185+o[0]*1.9,.002+o[1]*.6,-.462); s.rod(b,tip,.0095,.0012,'sick'); s.rod((b[0],b[1],b[2]+.006),(b[0],b[1],b[2]-.008),.0056,.0070,G)
        for g in(0,2.1,4.2): s.box((a[0]-.0014+C_(g)*.0085,a[1]+S_(g)*.0085,.062),(.016,.0024,.05),'red' if not up else 'horntip',r=.0008,rot=(0,0,g))
    s.group(0); return s
