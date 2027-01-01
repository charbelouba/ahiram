from sdf import *
S_=np.sin; C_=np.cos; A_=np.arctan2
def knurl(n,a): return lambda *q:0
def grip(s,a,b,ra,rb,mat,cap='bronze',rings=3,wrap=None):
    a=V(*a); b=V(*b); u=(b-a)
    s.rod(a,b,ra,rb,mat,disp=(lambda t,x,y,z:-.0011*np.clip(S_(t*wrap+x*120),-.2,1)) if wrap else None,flat=(1.35,1,1))
    s.sph(b+u*.03,(rb*.86,rb*.55,rb*1.05),cap,k=.002)
    for i in range(rings): p=a+u*(.12+.76*i/max(1,rings-1)) if rings>1 else a+u*.1; s.tor(p,(ra+(rb-ra)*.5)*.98,.0026,cap,ax=1,rot=(float(A_(u[2],-u[1]))*-1,0,0))
def guard(s,z0,z1,y,h,mat,r=.0026): s.path([(0,y,z0),(0,y-h*.8,z0+.004),(0,y-h,(z0+z1)/2),(0,y-h*.8,z1-.004),(0,y,z1)],r,mat,n=18); zt=(z0+z1)/2+.004; s.path([(0,y+.002,zt-.004),(0,y-h*.35,zt),(0,y-h*.72,zt-.007)],.0024,mat,n=8)
def thunder(up):
    s=S((-.17,-.14,-.60),(.17,.25,.10),.0014); y=.03; B='oldbronze' if not up else 'bronze'; G='gold' if up else 'bronze'
    # the rod and the cage of ribs around the coil
    s.rod((0,y,.05),(0,y,-.40),.0135,.0135,'black'); 
    for i in range(7 if up else 6): s.tor((0,y,-.275+i*.038),.0235-(.0012*abs(i-3) if up else 0),.0046,'bolt' if i%1==0 else G)
    if up:
        for i in range(8):   # ribs: bone, open below where the light comes out
            z=-.292+i*.038; w=.043-.0022*abs(i-3.5)
            s.mir(lambda q:s.path([(0,y+.040,z+.006),(q*w*.75,y+.032,z),(q*w,y+.004,z-.006),(q*w*.72,y-.026,z-.012),(q*w*.34,y-.034,z-.016)],lambda t:.0052-.0026*t,'bone',n=16,k=.002))
            s.sph((0,y+.043,z+.006),(.0085,.0105,.0105),'bone',k=.004); s.rod((0,y+.05,z+.006),(0,y+.062-.0005*i,z+.016),.0042,.0016,'bone',k=.003)
        s.rod((0,y+.041,-.30),(0,y+.041,.0),.0055,.0055,'bone',k=.004)
    else:
        s.mir(lambda q:s.rod((q*.030,y+.012,-.30),(q*.030,y+.012,-.02),.0042,.0042,G)); s.rod((0,y-.03,-.30),(0,y-.03,-.02),.0042,.0042,G)
        for z in(-.30,-.16,-.02): s.tor((0,y,z),.031,.0045,G)
    # the head of the bull: the muzzle is his open mouth
    sc=1.0 if up else .86; hz=-.385; HM='bone' if up else B
    s.sph((0,y+.012*sc,hz),(.052*sc,.052*sc,.062*sc),HM); s.rod((0,y+.010,hz-.02),(0,y+.004*sc,hz-.118*sc),.046*sc,.029*sc,HM,k=.02); s.sph((0,y+.034*sc,hz-.005),(.047*sc,.026*sc,.05*sc),HM,k=.012)
    def head(q):
        s.sph((q*.040*sc,y+.030*sc,hz-.016),(.017*sc,.015*sc,.021*sc),HM,k=.009); s.sph((q*.047*sc,y+.026*sc,hz-.026),(.0105*sc,.0095*sc,.0125*sc),'black',cut=True); s.sph((q*.0425*sc,y+.0255*sc,hz-.0245),.0068*sc,'bolt' if up else 'ember')
        s.sph((q*.0165*sc,y+.020*sc,hz-.104*sc),(.0105*sc,.009*sc,.016*sc),HM,k=.007); s.sph((q*.0185*sc,y+.022*sc,hz-.117*sc),(.0062*sc,.0055*sc,.009*sc),'black',cut=True)
        s.path([(q*.014,y+.056*sc,hz-.03),(q*.034*sc,y+.050*sc,hz-.036),(q*.052*sc,y+.040*sc,hz-.022)],.0062*sc,HM,k=.006,n=10)   # brow
        s.path([(q*.050*sc,y+.030*sc,hz+.020),(q*.072*sc,y+.030*sc,hz+.030),(q*.088*sc,y+.018*sc,hz+.034)],lambda t:.0115*(1-t*.75)*sc,HM,k=.006,n=10)   # ear
        H=[(q*.038*sc,y+.050*sc,hz+.008),(q*.080*sc,y+.066*sc,hz+.012),(q*.122*sc,y+.082*sc,hz-.022),(q*.128*sc,y+.118*sc,hz-.082),(q*.098*sc,y+.150*sc,hz-.134)] if up else [(q*.032*sc,y+.050*sc,hz+.006),(q*.070*sc,y+.062*sc,hz+.008),(q*.098*sc,y+.086*sc,hz-.018),(q*.098*sc,y+.124*sc,hz-.052)]
        s.path(H,lambda t:.0165*sc*(1-t)**.72+.0012,'horn' if not up else 'horntip',k=.005,n=40,disp=lambda t:.0011*S_(t*95)*(1-t)*(t<.72))
        s.path(H[:2],lambda t:.0195*sc,G,n=8,k=.003); 
        if up:
            for a in np.linspace(.25,.92,4): i=a*4; j=int(min(3,i)); p=V(*H[j])*(1-(i-j))+V(*H[j+1])*(i-j); s.tor(p,.0135*(1-a)**.6+.0025,.0018,'bolt',ax=0,rot=(0,q*(.5+a),q*.3))
            s.path([(q*.085,y+.072,hz-.01),(q*.060,y+.086,hz-.03),(q*.066,y+.100,hz-.05),(q*.030,y+.094,hz-.058),(0,y+.108,hz-.07)],.0017,'bolt',n=4)
    s.mir(head)
    # mouth, teeth, the light in his throat, lower jaw
    s.rod((0,y-.012*sc,hz-.03),(0,y-.014*sc,hz-.16*sc),.021*sc,.031*sc,'flesh' if up else 'black',cut=True); s.sph((0,y-.006*sc,hz-.058*sc),.0165*sc,'bolt'); 
    J=[(0,y-.034*sc,hz+.012),(0,y-.052*sc,hz-.05*sc),(0,y-.046*sc,hz-.112*sc)]; s.mir(lambda q:s.path([(q*.036*sc,y-.012*sc,hz+.012),(q*.030*sc,y-.046*sc,hz-.035*sc),(q*.016*sc,y-.048*sc,hz-.108*sc)],lambda t:.0125*sc*(1-.35*t),HM,k=.008,n=14)); s.sph((0,y-.049*sc,hz-.110*sc),(.018*sc,.009*sc,.014*sc),HM,k=.008)
    for i in range(6):
        a=-1.15+i*.46; s.rod((S_(a)*.0235*sc,y+.002*sc-.006*abs(a)*sc,hz-.108*sc+C_(a)*-.006),(S_(a)*.022*sc,y-.016*sc-.006*abs(a)*sc,hz-.112*sc),.0045*sc,.0014*sc,'ivory'); s.rod((S_(a)*.0165*sc,y-.042*sc,hz-.100*sc-C_(a)*.013*sc),(S_(a)*.0165*sc,y-.027*sc,hz-.104*sc-C_(a)*.013*sc),.0038*sc,.0012*sc,'ivory')
    if up: s.tor((0,y-.006,hz-.128),.0125,.0022,'gold',rot=(1.25,0,0))    # the ring in his nose
    s.tor((0,y+.006,hz+.045),.050*sc,.0065,G); s.tor((0,y+.006,hz+.060),.043*sc,.0045,G)
    # the body behind: a carved block, a sky-blue heart, sight
    s.box((0,y-.006,.002),(.052,.062,.132),B,r=.010); s.mir(lambda q:s.box((q*.0255,y-.006,-.002),(.005,.044,.096),G,r=.002)); s.mir(lambda q:s.sph((q*.028,y-.004,-.012),(.006,.0135,.0135),'bolt')); s.mir(lambda q:s.tor((q*.0275,y-.004,-.012),.0155,.0030,G,ax=0))
    for i in range(5): s.mir(lambda q:s.rod((q*.0275,y+.014-.0095*i,.018),(q*.0275,y+.014-.0095*i,.040),.0018,.0018,G))
    s.sph((0,y,.070),.0165,'bolt'); s.tor((0,y,.066),.0185,.0045,G)
    s.box((0,y+.040,-.055),(.018,.022,.05),B,r=.004,k=.004); s.mir(lambda q:s.rod((q*.006,y+.05,-.045),(q*.0075,y+.0655,-.045),.0024,.0018,G))
    grip(s,(0,-.012,.03),(0,-.115,.06),.0178,.0198,'leather' if not up else 'bone',G,4,70); grip(s,(0,-.004,-.2),(0,-.092,-.19),.0152,.0168,'leather' if not up else 'bone',G,3,60); guard(s,-.035,.016,-.004,.030,G)
    if up:   # a tail of vertebrae under the back
        for i in range(5): s.sph((0,y+.014-i*.004,.083+i*.0005),.001,'bone')
    return s
def ray(up):
    s=S((-.085,-.15,-.34),(.085,.16,.115),.00085); y=.022; P='purple'; G='gold' if up else 'bronze'
    # a murex shell: whorls that grow, ribs that end in spines
    whorl=lambda a,z:.0016*S_(a*2+z*330)+.0024*np.maximum(0,S_(z*170+a))**3
    prof=[(-.212,.009),(-.19,.0125),(-.15,.0185),(-.11,.026),(-.07,.0345),(-.04,.0395),(-.01,.0375),(.02,.028),(.045,.016),(.062,.006)]
    s.lathe(prof,P,cy=y,disp=whorl if up else (lambda a,z:.0012*S_(a*2+z*260)))
    n=34 if up else 16
    for i in range(n):   # the spines run round the shell on a spiral
        t=i/(n-1); z=.030-t*.215; r=float(np.interp(z,*np.array(prof).T)); a=i*2.399 if up else i*2.094; a=a if not(abs(np.angle(np.exp(1j*(a-np.pi/2))))<.5) else a+.9
        if -.95<np.sin(a)*1. and not(S_(a)<-.35 and z>-.06): L=(.036 if up else .013)*(1-.55*t)*(.75+.25*S_(i*1.7)); d=V(C_(a),S_(a),-.55); p=V(C_(a)*r*.93,y+S_(a)*r*.93,z); s.path([p,p+d*L*.55+V(0,0,-.001),p+d*L+V(0,0,-L*.35)],lambda t,L=L:(.0062 if up else .0045)*(1-t)**.8+.0007,'pearl' if i%3 else P,k=.004,n=7)
    # the spiral of the shell at the back
    R=[]; 
    for i in range(46): a=i*.34; r=.0285*np.exp(-i*.052); R.append((0,y+.020+r*S_(a)+.008,.048+r*C_(a)*.9))
    s.path(R,lambda t:.0088*(1-t)+.0018,'pearl' if up else G,k=.002,n=180,disp=lambda t:.0006*S_(t*240))
    # golden mounts, the glowing mouth
    for z,r in((-.083,.036),(-.118,.0275),(-.153,.0205),(-.188,.0155)): s.tor((0,y,z),r-.001,.0036,G)
    s.lathe([(-.245,.0215),(-.235,.0205),(-.222,.0135),(-.205,.0125)],G,cy=y,disp=lambda a,z:.0016*S_(a*8)); s.sph((0,y,-.243),.0148,'dye'); 
    m=5 if up else 3
    for i in range(m): a=i/m*6.283+np.pi/2; c,d=C_(a),S_(a); s.path([(c*.017,y+d*.017,-.226),(c*.026,y+d*.026,-.246),(c*.020,y+d*.020,-.272),(c*.006,y+d*.006,-.288)],lambda t:.0036*(1-t)+.0009,G,n=12)
    if up: s.sph((0,y,-.283),.0042,'dye'); 
    # cradle of the vial (the vial itself is a part of its own in your hands)
    for z in(-.112,-.002): s.path([(0,y+.016,z),(0,y+.032,z)],.0052,G); s.tor((0,y+.042,z),.0125,.0032,G); s.sph((0,y+.042,z+(.010 if z>-.05 else -.010)),(.0095,.0095,.007),G)
    if up: s.mir(lambda q:s.path([(q*.013,y+.040,.0),(q*.0165,y+.046,-.055),(q*.013,y+.040,-.112)],.0019,G,n=12))
    s.group(2); s.rod((0,y+.042,-.104),(0,y+.042,-.010),.0098,.0098,'dye'); s.group(0)   # the vial: only for the eyes of others
    # frame, trigger, ivory grip with an engraved shell
    s.box((0,-.002,.028),(.0235,.026,.056),G,r=.005,k=.004); s.mir(lambda q:s.tor((q*.0125,-.002,.030),.0075,.0017,'pearl',ax=0)); s.mir(lambda q:s.sph((q*.0125,-.002,.030),.0035,'dye')); 
    grip(s,(0,-.012,.022),(0,-.115,.05),.0178,.0205,'ivory',G,2,None); guard(s,-.032,.012,-.010,.030,G)
    for i in range(20): a=i*.55; r=.0115*np.exp(-i*.085); s.mir(lambda q:s.sph((q*.0150,-.062+r*S_(a),.0365+r*C_(a)),.00165*(1-i*.03),None,cut=True))
    if up: s.path([(0,-.118,.052),(0,-.131,.060),(0,-.128,.074),(0,-.116,.076)],lambda t:.006*(1-t)+.001,'pearl',k=.003,n=14); s.mir(lambda q:s.path([(q*.016,y-.020,.01),(q*.022,y-.030,-.03),(q*.018,y-.034,-.075),(q*.008,y-.026,-.115)],lambda t:.0034*(1-t*.6),G,n=16,k=.002))
    return s
