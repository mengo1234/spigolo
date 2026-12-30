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
    d=np.c_[lato*alto*(.62-.12*fr+.10*(1-dietro)),-.95*(1-alto)-.20*dietro+.10*fr*alto,-alto*(.62+.38*fr)*(1-.4*dietro)-.50*(1-alto)*(1-dietro)-.12*dietro]
    d=d+r.normal(0,pelo.get('disordine',.22),d.shape); return uni(d-NR*(d*NR).sum(1,keepdims=True))
'''+s[j:]
# i ciuffi davanti salgono prima di piegarsi indietro; niente frangia, salvo qualche ciocca scappata
cambia("d=stile(R,NR); su=pelo.get('su',.35); d=uni(d+NR*su)","d=stile(R,NR); fr0=np.clip((R[:,2]-C0[2]-.035)/.035,0,1)*np.clip((R[:,1]-C0[1]-.02)/.03,0,1); su=pelo.get('su',.35)*(1+pelo.get('ciuffo',.6)*fr0)[:,None]; d=uni(d+NR*su)")
cambia("brutte|=(hh<-.006).any(1);","brutte|=(hh<-.006).any(1); brutte|=(hh>pelo.get('gonfio',.040)).any(1); brutte|=((R[:,2]>C0[2]+.040)&(R[:,1]>C0[1]+.015)&(P[:,:,1].min(1)<R[:,1]-.010)&(r.random(n)>pelo.get('scappate',.05)));")
exec(compile(s,'fai.py','exec'))
