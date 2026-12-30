# Forme in piu' per donne adulte, anziani e anziane. python forme_adulti.py <public/gente/teste>   dalla stessa cartella di lavoro di forme.py (LEGGIMI.md)
# Scrive il pacchetto «adulti» (src/visi-di.js): gente-adulti.* (spostamenti punto per punto) e campo-adulti.* (per angolo e altezza). La testa media e' quella di forme.py: gente.* non si tocca, le voci si aggiungono in coda.
import os,sys
QUI=os.path.dirname(os.path.abspath(__file__)); S=open(os.path.join(QUI,'forme.py'),encoding='utf8').read(); taglio='# ---- il cranio e il collo'; i=S.index(taglio); exec(S[:i])
# ---- volti: seme, origini, quanto si scosta dalla media, quanto e' donna, ritocchi in millimetri. Occhi non spalancati, ognuna la sua bocca
MIE=dict(
 alma=dict(seme=717,etnia={2:1},forza=1.15,donna=.95,mm=dict(mandibola=-7,naso_fuori=1.5,naso_largo=-1.5,bocca=2,labbro_giu=.6,labbro_su=.2,zigomi=1.5,occhi_alti=-.1)),
 berta=dict(seme=727,etnia={2:1},forza=1.1,donna=.8,mm=dict(mandibola=-2,naso_largo=.5,zigomi=3,bocca=1,labbro_su=-.2,labbro_giu=.3,occhi_alti=-.2,mento_giu=-1)),
 dora=dict(seme=735,etnia={2:.7,0:.3},forza=1.1,donna=1.05,mm=dict(mandibola=-10,naso_largo=-2,naso_su=1.5,bocca=-2.5,labbro_su=.9,labbro_giu=1.1,occhi_larghi=.6,occhi_alti=.2,mento_giu=-1)),
 fatima=dict(seme=742,etnia={0:1},forza=1.05,donna=1.05,mm=dict(mandibola=-9,naso_fuori=2,naso_largo=-.5,bocca=1.5,labbro_su=1.,labbro_giu=1.4,occhi_larghi=1.4,occhi_alti=.1,mento_giu=1)),
 hana=dict(seme=752,etnia={1:1},forza=1.1,donna=1.,mm=dict(mandibola=-6,zigomi=2,naso_largo=-.5,bocca=-.5,labbro_su=.5,labbro_giu=.8,occhi_alti=-.2,mento_giu=-1)),
 zola=dict(seme=763,etnia={3:1},forza=1.1,donna=1.,mm=dict(mandibola=-7,naso_largo=-1,bocca=1,labbro_su=1.2,labbro_giu=1.5,zigomi=2,occhi_alti=0)),
 rosa=dict(seme=771,etnia={2:1},forza=1.1,donna=.9,mm=dict(mandibola=-5,naso_fuori=1.5,naso_su=-1,labbro_su=-.7,labbro_giu=-.6,occhi_alti=-.6,zigomi=1)),
 agnes=dict(seme=783,etnia={2:.8,0:.2},forza=1.15,donna=.85,mm=dict(mandibola=-2,naso_largo=1,labbro_su=-.8,labbro_giu=-.4,occhi_alti=-.7,mento_fuori=1)),
 alois=dict(seme=812,sesso=1,etnia={2:1},forza=1.2,donna=-.2,mm=dict(mandibola=-6,naso_fuori=4,naso_largo=2,naso_su=-1.5,labbro_su=-1,labbro_giu=-.7,occhi_alti=-.8,mento_fuori=1)),
 bruno=dict(seme=824,sesso=1,etnia={2:.7,0:.3},forza=1.15,donna=0,mm=dict(mandibola=-9,naso_fuori=2,naso_largo=2.5,labbro_su=-.6,labbro_giu=-.3,occhi_alti=-.6,zigomi=2,mento_giu=1)))
Q=dict(MIE); 
if os.environ.get('SEMI'): # per scegliere: "nome:seme,seme;nome:…" aggiunge varianti
    for v in os.environ['SEMI'].split(';'): n,l=v.split(':'); [Q.__setitem__(f'{n}{s}',{**MIE[n],'seme':int(s)}) for s in l.split(',')]
FORME=Q; D={n:pari(piega(pesi(f)-w0)) for n,f in Q.items()}
# ---- gli anni, a pezzi: ognuno li ha a modo suo. Spinte in fuori (mm) lungo la pelle e in giu'
giu=lambda E,*g:E.__setitem__((slice(None),1),E[:,1]-1e-3*sum(k*gb(*q) for k,q in g)); lungo=lambda h:N*(h*1e-3)[:,None]
def tratto_(P,w,lati=1.): # piega vera: il fondo stretto e la spalla in fuori piu' larga
    return -1.*seg(P,w)+.55*seg([(x+w*1.5,y-w*.4) for x,y in P],w*1.25)+.18*seg([(x-w*1.5,y+w*.3) for x,y in P],w*1.2)
E=lungo(1.6*gb(92,279,34,9)+.9*gb(112,290,18,12)-.7*gb(70,262,40,8)); giu(E,(3.0,(100,281,32,13)),(1.4,(76,284,40,9)),(1.0,(86,262,60,16))); D['palpebre']=pari(E) # la pelle sopra l'occhio cade sull'angolo di fuori
E=lungo(1.7*gb(74,340,27,9)-1.25*seg([(38,346),(56,357),(78,361),(100,354)],5.5)+.4*gb(80,372,34,8)); D['borse']=pari(E)
E=lungo(1.9*tratto_([(37,386),(50,404),(62,426),(71,448),(75,466)],6.5)+1.0*gb(98,410,26,30)); giu(E,(1.6,(92,420,34,36))); D['solchi']=pari(E)
E=lungo(1.5*tratto_([(66,466),(72,486),(77,506)],6.)+3.0*gb(100,500,22,20)-1.6*gb(88,534,16,12)+1.6*gb(112,470,26,24)); giu(E,(3.4,(104,488,30,34)),(1.2,(60,470,18,20))); D['guance_giu']=pari(E)
E=lungo(-3.4*gb(126,418,30,34)-1.9*gb(152,262,26,34)-1.2*gb(74,372,34,16)+.8*gb(116,350,30,14)); D['scavato']=pari(E)
co=lambda x,w:np.exp(-((X-x-(Y-560)*.12)/w)**2)*np.clip((Y-545)/22,0,1)*np.clip((690-Y)/50,0,1)*est; E=lungo(3.2*co(27,9)-1.6*co(52,15)+3.2*gb(0,556,34,18)-1.*sum(np.exp(-((Y-y-8*np.sin(X*.02))/4.)**2) for y in (592,616,642))*est*np.clip((150-X)/40,0,1)); D['collo_eta']=pari(E) # le due corde e il sottomento
E=lungo(-1.1*(gb(0,428,46,9)+gb(0,474,44,8))-.5*sum(gb(x,429,2.6,9) for x in (8,20,32,44))); E[:,2]-=.0010*gb(0,450,52,30); D['bocca_eta']=pari(E) # il labbro rientra e sopra si increspa
# un sorriso negli occhi: la guancia sale e la palpebra di sotto fa la sua ondina. Serve a riposo, a chi e' simpatico
E=lungo(1.0*gb(80,337,30,7)+1.1*gb(94,372,30,24)); E[:,1]+=1e-3*(1.0*gb(84,331,34,8)+1.3*gb(92,380,34,30)); D['allegro']=pari(E)
# la bocca che si chiude: il bordo di sotto del labbro di sopra scende, quello di sopra dell'altro sale. Mezzo millimetro per parte; quanta ne serve a ciascuno lo sa visi-donne.js
ap=MO['apri'][:,1]; so=np.clip(ap/np.quantile(ap[est&(X<30)&(abs(Y-456)<6)],.2),0,1); E=np.zeros_like(V0); E[:,1]=.5e-3*(2*(so>.4)-1)*np.exp(-(X/52)**4)*np.where(so>.4,np.exp(-(np.clip(Y-452,0,99)/11)**2),np.exp(-(np.clip(448-Y,0,99)/11)**2))*(abs(Y-450)<34)*est; D['chiusa']=pari(E)
T_=S[i:]
for a,b in (("/gente.bin","/gente-adulti.bin"),("/gente.json","/gente-adulti.json"),("/campo.bin","/campo-adulti.bin"),("/campo.json","/campo-adulti.json")): assert a in T_,a; T_=T_.replace(a,b)
fine=T_.index("F.J['centro']"); T_=T_[:fine]+"""
# solo quello che si aggiunge
J=dict(nomi=J['nomi'],spost=J['spost'],occhio=dict(spost=J['occhio']['spost']),apre=dict(spost=J['apre']['spost'])); fino=max(q['o']+q['n']*2 for q in J['spost'])+4; da=min(q['o'] for q in J['spost']); buf=b''.join(F.b)[da:fino]
for q in J['spost']: q['o']-=da
te=JC['campo']['teste']; b_=b''.join(FC.b); P_=[]; o_=0; TE={}
for t in te:
    TE[t]=[]
    for q in te[t][1:]: x=b_[q['o']:q['o']+q['n']]; TE[t].append(dict(o=o_,n=q['n'],s=q['s'])); P_.append(x); o_+=len(x)
"""+"open(DOVE_+'/gente-adulti.bin','wb').write(buf); json.dump(J,open(DOVE_+'/gente-adulti.json','w'),separators=(',',':')); open(DOVE_+'/campo-adulti.bin','wb').write(b''.join(P_)); json.dump(dict(nomi=J['nomi'],campo=dict(teste=TE)),open(DOVE_+'/campo-adulti.json','w'),separators=(',',':')); print('KB',len(buf)//1024,'campo',o_//1024)\n"
DOVE_=sys.argv[2] if len(sys.argv)>2 else DOVE; exec(T_)
