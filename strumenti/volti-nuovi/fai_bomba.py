# La testa di Bomba: fai.py com'è, con un'altra pettinatura. Capelli folti e mossi, tirati di lato e indietro con le dita: la fronte resta scoperta e l'attaccatura si vede.
#   python fai_bomba.py bomba.json
import re
s=open('fai.py',encoding='utf8').read()
def cambia(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
i=s.index('def corti(R,NR):'); j=s.index('def fai(n,strati')
s=s[:i]+'''def corti(R,NR):
    y=R[:,1]-C0[1]; z=R[:,2]-C0[2]; alto=np.clip((y-.018)/.045,0,1); dietro=np.clip((-.02-z)/.05,0,1); fr=np.clip((z-.030)/.035,0,1)
    x=R[:,0]-pelo['riga']*np.clip((z+.05)/.06,0,1); lato=np.clip(x/.014,-1,1) # dalla riga in là, verso le due parti
    d=np.c_[lato*alto*(.62-.12*fr+.10*(1-dietro))*(1-.62*fr),-.95*(1-alto)*(1-fr)-.20*dietro+.70*fr,-alto*(.62+.38*fr)*(1-.4*dietro)-.50*(1-alto)*(1-dietro)-.12*dietro]
    d=d+r.normal(0,pelo.get('disordine',.22),d.shape); return uni(d-NR*(d*NR).sum(1,keepdims=True))
'''+s[j:]
# i ciuffi davanti salgono prima di piegarsi indietro; niente frangia, salvo qualche ciocca scappata
cambia("d=stile(R,NR); su=pelo.get('su',.35); d=uni(d+NR*su)","d=stile(R,NR); fr0=np.clip((R[:,2]-C0[2]-.035)/.035,0,1)*np.clip((R[:,1]-C0[1]-.02)/.03,0,1); su=pelo.get('su',.35)*(1+pelo.get('ciuffo',.6)*fr0)[:,None]; d=uni(d+NR*su)")
cambia("brutte|=(hh<-.006).any(1);","brutte|=(hh<-.006).any(1); brutte|=(hh>pelo.get('gonfio',.040)).any(1); brutte|=((R[:,2]>C0[2]+.040)&(R[:,1]>C0[1]+.015)&(P[:,:,1].min(1)<R[:,1]-.010)&(r.random(n)>pelo.get('scappate',.05)));")
# sul bordo i capelli sono più fini
cambia("*np.clip(.35+.65*de,0,1); prof" if s.count("*np.clip(.35+.65*de,0,1); prof")==1 else "np.clip(.35+.65*de,0,1)","*np.clip(.16+.84*de**1.4,0,1); prof" if s.count("*np.clip(.35+.65*de,0,1); prof")==1 else "np.clip(.16+.84*de**1.4,0,1)")
# l'attaccatura: una punta bassa in mezzo, due rientri sopra le tempie, il bordo mai dritto né uguale dalle due parti
cambia("[(505,196),(550,190),(597,196),(645,205),(678,226),(696,262)","[(505,192),(528,197),(550,201),(572,196),(596,186),(622,180),(648,186),(672,210),(690,240),(698,266)")
# la nuca: scende in mezzo e il bordo è mosso, non una riga dritta dietro l'orecchio
cambia("[(850,488),(1100,506),(1100,1100),(0,1100),(0,506),(250,488)]","[(812,470),(850,494),(900,512),(960,530),(1030,540),(1100,543),(1100,1100),(0,1100),(0,543),(70,540),(140,530),(200,512),(250,494),(288,470)]")
cambia("pa=Path(poly)","po_=np.array(poly,float); po_=np.concatenate([np.linspace(a,b,9)[:-1] for a,b in zip(po_,np.roll(po_,-1,0))]); fr_=((po_[:,1]<262)*1.+((po_[:,1]>465)&(po_[:,1]<560))*2.2)[:,None]; po_=po_+fr_*np.random.default_rng(77).normal(0,3.4,po_.shape); pa=Path(po_)")
exec(compile(s,'fai.py','exec'))
