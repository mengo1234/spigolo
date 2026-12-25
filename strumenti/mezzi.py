# I mezzi dei carabinieri: motoslitta ed elicottero, scolpiti in Blender (vedi officina.py). Il muso guarda −z, la neve è a y = 0.
# Nessuno stemma e nessuna scritta vera: si riconoscono dal blu con la banda rossa.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from officina import *
OUT=sys.argv[1] if len(sys.argv)>1 else 'public/mezzi'; SOLO=sys.argv[2:]

def motoslitta():
    P=Pezzo()
    # cofano: massa scolpita a spigoli, con le prese d'aria tagliate, il parabrezza e i fari
    cof=fondi([corpo([(-1.2,0,0.42,0.05,0.04,0.3),(-1.12,0,0.45,0.17,0.09,0.4),(-0.95,0,0.51,0.27,0.16,0.45),(-0.7,0,0.57,0.33,0.215,0.5),(-0.45,0,0.61,0.31,0.24,0.5),(-0.2,0,0.6,0.23,0.21,0.5),(0.02,0,0.56,0.16,0.15,0.4)],46,56),corpo([(-1.0,0,0.4,0.2,0.06,0.4),(-0.75,0,0.4,0.34,0.09,0.5),(-0.3,0,0.4,0.33,0.1,0.5),(0.05,0,0.4,0.24,0.08,0.4)],30,44)],0.012,5,9000)
    for s_ in (-1,1):
        taglia(cof,scatola((s_*0.315,0.6,-0.6),(0.1,0.055,0.26),0.012,rx=0.25,ry=s_*0.12)); taglia(cof,scatola((s_*0.32,0.5,-0.55),(0.1,0.04,0.2),0.01,rx=0.25)); P.metti('nero',scatola((s_*0.262,0.6,-0.6),(0.05,0.06,0.27),0.01,rx=0.25,ry=s_*0.12)); P.metti('nero',scatola((s_*0.27,0.5,-0.55),(0.05,0.045,0.21),0.01,rx=0.25))
        for k in range(4): P.metti('scuro',scatola((s_*0.3,0.605+0.004*k,-0.68+k*0.055),(0.03,0.05,0.007),0.002,rx=0.6))
        P.metti('faro',sfera((s_*0.105,0.5,-1.095),0.062,(1.1,0.62,0.55),28)); P.metti('scuro',lungo([(s_*0.04,0.545,-1.13,0.008,0.008,0),(s_*0.115,0.548,-1.1,0.009,0.009,0),(s_*0.185,0.535,-1.03,0.008,0.008,0)],14,10))
        P.metti('rosso_v',taglia(gonfia(cof,0.004),sagoma([(-1.1,0.47,1),(-0.2,0.52,1),(0.05,0.5,1),(0.05,0.465,1),(-0.2,0.475,1),(-1.1,0.435,1)],[],0.9,0.0),'INTERSECT')) if s_==1 else None
    P.metti('blu',cof,0.9)
    # pancia, scocca, tunnel d'alluminio e pedane
    P.metti('nero',corpo([(-1.12,0,0.33,0.1,0.03,0.4),(-0.95,0,0.3,0.24,0.07,0.5),(-0.4,0,0.3,0.27,0.09,0.5),(0.05,0,0.33,0.24,0.09,0.5)],24,36))
    tun=scatola((0,0.43,0.72),(0.43,0.2,1.42),0.02); taglia(tun,scatola((0,0.38,0.75),(0.39,0.22,1.6),0.01)); P.metti('acciaio',tun,fitta=0.3)
    for s_ in (-1,1):
        P.metti('scuro',scatola((s_*0.33,0.3,0.42),(0.24,0.022,1.0),0.008)); P.metti('scuro',filo([(s_*0.45,0.3,-0.12),(s_*0.46,0.34,-0.05),(s_*0.46,0.31,0.45),(s_*0.42,0.31,0.95),(s_*0.24,0.36,1.2)],0.014,40,10))
        for k in range(9): P.metti('acciaio',scatola((s_*0.34,0.314,0.02+k*0.1),(0.17,0.01,0.02),0.002))
    # cingolo: nastro di gomma con i tasselli, ruote e scivolo
    giro=[]; r0=0.135; A,Z_,y0=(-0.28,1.32,0.155)
    n=120; L1=Z_-A; per=2*L1+2*math.pi*r0
    for k in range(n):
        d=per*k/n
        if d<L1: giro.append((A+d,y0-r0,math.pi/2*-1))
        elif d<L1+math.pi*r0: a=(d-L1)/r0-math.pi/2; giro.append((Z_+r0*math.cos(a),y0+r0*math.sin(a),a))
        elif d<2*L1+math.pi*r0: giro.append((Z_-(d-L1-math.pi*r0),y0+r0,math.pi/2))
        else: a=(d-2*L1-math.pi*r0)/r0+math.pi/2; giro.append((A+r0*math.cos(a),y0+r0*math.sin(a),a))
    for r_,nome in ((0,'gomma'),):
        R=[[(x,y+math.sin(a)*d,z+math.cos(a)*d) for x,d in ((-0.19,0.0),(-0.19,0.014),(0.19,0.014),(0.19,0.0))] for z,y,a in giro]; V=[p for q in R for p in q]; P.metti(nome,nuovo(V,[(i*4+j,i*4+(j+1)%4,((i+1)%n)*4+(j+1)%4,((i+1)%n)*4+j) for i in range(n) for j in range(4)]))
    for k in range(0,n,3):
        z,y,a=giro[k]; d=0.026; P.metti('gomma',scatola((0,y+math.sin(a)*d,z+math.cos(a)*d),(0.37,0.032,0.013),0.003,1,rx=-(a-math.pi/2)))
    for z in (-0.28,0.1,0.5,0.9,1.32):
        for x in (-0.12,0.12): P.metti('scuro',tornito([(x-0.015,0.05),(x-0.014,0.115 if z in(-0.28,1.32) else 0.07),(x+0.014,0.115 if z in(-0.28,1.32) else 0.07),(x+0.015,0.05)],32,(0.155 if z in(-0.28,1.32) else 0.1,z),'x'))
    for x in (-0.12,0.12): P.metti('scuro',scatola((x,0.055,0.55),(0.03,0.05,1.6),0.01)); P.metti('acciaio',filo([(x,0.09,0.2),(x,0.24,0.42),(x,0.34,0.5)],0.013,14,10)); P.metti('acciaio',filo([(x,0.09,0.75),(x,0.26,0.98),(x,0.34,1.05)],0.013,14,10))
    P.metti('rosso',lungo([(0,0.13,0.4,0.03,0.03,0),(0,0.32,0.72,0.03,0.03,0)],40,14))
    # sci davanti con puntoni e ammortizzatori a molla
    for s_ in (-1,1):
        x=s_*0.5; P.metti('nero',lungo([(x,0.2,-1.5,0.03,0.008,0.4),(x,0.11,-1.42,0.055,0.01,0.5),(x,0.035,-1.25,0.075,0.012,0.6),(x,0.016,-1.0,0.08,0.012,0.6),(x,0.016,-0.6,0.078,0.012,0.6),(x,0.03,-0.4,0.06,0.01,0.5)],44,18)); P.metti('rosso_v',filo([(x,0.2,-1.5),(x,0.23,-1.38),(x,0.16,-1.2),(x,0.06,-1.12)],0.012,24,10)); P.metti('acciaio',scatola((x,-0.002,-0.85),(0.012,0.014,0.7),0.003))
        P.metti('scuro',scatola((x,0.09,-0.88),(0.05,0.12,0.12),0.012)); P.metti('scuro',lungo([(x,0.13,-0.88,0.026,0.026,0),(s_*0.47,0.33,-0.82,0.022,0.022,0)],10,14))
        for z,yy in ((-0.95,0.3),(-0.72,0.32)): P.metti('acciaio',filo([(s_*0.47,0.2 if z<-0.9 else 0.21,-0.86),(s_*0.22,yy,z)],0.014,8,10)); P.metti('acciaio',filo([(s_*0.47,0.33,-0.83),(s_*0.2,yy+0.1,z)],0.012,8,10))
        P.metti('acciaio',filo([(s_*0.44,0.24,-0.86),(s_*0.24,0.52,-0.78)],0.013,8,12)); Q=[]
        for k in range(97): t=k/96; a=t*2*math.pi*8; c=np.array([s_*(0.42-0.15*t),0.27+0.2*t,-0.855+0.062*t]); Q.append((c[0]+0.03*math.cos(a)*0.85,c[1]+0.03*math.cos(a)*0.5,c[2]+0.03*math.sin(a)))
        P.metti('rosso',filo(Q,0.0052,140,6))
    # sella cucita, schienale, portapacchi con la cassetta, manubrio, cruscotto, parabrezza
    P.metti('nero',fondi([corpo([(-0.06,0,0.62,0.09,0.04,0.3),(0.05,0,0.65,0.13,0.075,0.4),(0.35,0,0.655,0.155,0.075,0.45),(0.62,0,0.69,0.17,0.09,0.45),(1.0,0,0.7,0.17,0.09,0.45),(1.14,0,0.69,0.14,0.07,0.4)],40,44),corpo([(-0.02,0,0.57,0.16,0.05,0.5),(1.12,0,0.57,0.17,0.05,0.5)],12,30)],0.012,5,5000)); P.metti('corda',filo([(-0.17,0.68,0.05),(-0.185,0.685,0.35),(-0.195,0.73,0.62),(-0.195,0.735,1.05)],0.004,30,6),specchio=True)
    P.metti('nero',fondi([corpo([(1.09,0,0.92,0.15,0.13,0.5),(1.16,0,0.93,0.15,0.14,0.5)],6,40)],0.012,5,1200)); P.metti('scuro',filo([(-0.1,0.6,1.15),(-0.1,0.95,1.19),(0.1,0.95,1.19),(0.1,0.6,1.15)],0.013,24,10))
    P.metti('blu',scatola((0,0.66,1.36),(0.42,0.24,0.3),0.03,4)); P.metti('rosso_v',scatola((0,0.66,1.36),(0.426,0.045,0.306),0.01)); P.metti('scuro',scatola((0,0.535,1.36),(0.46,0.02,0.36),0.006)); P.metti('luce_r',scatola((0,0.47,1.445),(0.26,0.035,0.02),0.006))
    P.metti('nero',lungo([(0,0.4,1.42,0.2,0.01,0.6),(0,0.26,1.52,0.2,0.01,0.6),(0,0.14,1.56,0.19,0.008,0.6)],12,14))
    P.metti('scuro',filo([(0,0.7,-0.22),(0,0.9,-0.06)],0.024,8,14)); P.metti('scuro',filo([(-0.37,0.93,0.06),(-0.3,0.945,-0.02),(-0.1,0.92,-0.06),(0.1,0.92,-0.06),(0.3,0.945,-0.02),(0.37,0.93,0.06)],0.0125,44,12))
    for s_ in (-1,1): P.metti('gomma',filo([(s_*0.27,0.947,-0.028),(s_*0.33,0.94,0.012),(s_*0.385,0.927,0.075)],0.019,14,14)); P.metti('acciaio',filo([(s_*0.25,0.95,-0.05),(s_*0.31,0.95,-0.06),(s_*0.38,0.94,-0.01)],0.006,14,8)); P.metti('nero',fondi([sfera((s_*0.345,0.945,-0.04),0.075,(1,0.8,0.55),20)],0.012,2,700))
    P.metti('scuro',scatola((0,0.845,-0.3),(0.24,0.03,0.13),0.012,rx=0.5)); P.metti('quadrante',scatola((0,0.86,-0.297),(0.19,0.008,0.085),0.002,rx=0.5))
    v=[]
    for i in range(13):
        t=i/12; w=0.27-0.09*t**2; yy=0.77+0.36*t; zz=-0.62+0.34*t+0.06*t*t; v.append([(w*math.sin((j/16-0.5)*2.5),yy,zz+0.16*(1-math.cos((j/16-0.5)*2.5))) for j in range(17)])
    P.metti('vetro',nuovo([p for r_ in v for p in r_],[(i*17+j,i*17+j+1,(i+1)*17+j+1,(i+1)*17+j) for i in range(12) for j in range(16)])); P.metti('nero',filo(v[-1],0.007,30,8)); P.metti('nero',filo([r_[0] for r_ in v],0.006,20,8),specchio=True)
    # lampeggiante su paletto
    P.metti('scuro',filo([(0.17,0.55,1.24),(0.17,1.25,1.26)],0.011,6,10)); P.metti('scuro',tornito([(1.25,0.03),(1.275,0.045),(1.28,0.045)],28,(0.17,1.26),'y')); P.metti('lampeggiante',tornito([(1.28,0.042),(1.33,0.042),(1.355,0.03),(1.362,0.0)],28,(0.17,1.26),'y'))
    P.scrivi(OUT,'motoslitta',dict(sella=[0,0.75,0.34],dietro=[0,0.79,0.86],mani=[0.33,0.95,0.02],piedi=[0.33,0.33,0.0],lampo=[0.17,1.32,1.26],lunga=3.1),0.35)

def elicottero():
    P=Pezzo()
    # fusoliera a goccia, coda, carenatura del rotore, pinne
    fus=fondi([corpo([(-2.35,0,1.32,0.1,0.09,0),(-2.2,0,1.33,0.36,0.32,0.1),(-1.8,0,1.38,0.62,0.58,0.15),(-1.1,0,1.48,0.77,0.78,0.25),(-0.2,0,1.52,0.8,0.82,0.3),(0.7,0,1.56,0.75,0.74,0.25),(1.4,0,1.72,0.5,0.48,0.15),(2.0,0,1.86,0.28,0.27,0.05),(2.4,0,1.92,0.2,0.2,0)],70,64),corpo([(-0.75,0,2.2,0.15,0.08,0.2),(-0.45,0,2.32,0.34,0.2,0.35),(0.3,0,2.36,0.38,0.24,0.35),(1.1,0,2.25,0.3,0.18,0.25),(1.7,0,2.08,0.12,0.08,0)],34,44)],0.032,6,16000)
    vet=gonfia(fus,-0.012)
    # vetrate: parabrezza e finestrini, ritagliati dalla stessa pelle
    tagli=[]
    for s_ in (-1,1):
        for Q in ([(-1.98,1.42),(-1.52,1.4),(-1.3,1.55),(-1.12,1.95),(-1.16,2.06),(-1.35,2.02),(-1.72,1.82)],[(-1.14,1.43),(-0.4,1.43),(-0.36,1.5),(-0.36,1.98),(-0.45,2.05),(-0.92,2.05),(-1.0,1.98)],[(-0.2,1.46),(0.42,1.48),(0.47,1.56),(0.4,1.92),(0.3,1.99),(-0.14,2.03),(-0.21,1.95)]):
            o=sagoma(Q,[],0.5,0.0,2,s_*0.62); tagli.append(o)
    for s_ in (-1,1): # il muso: due lastre alte e due basse
        o=scatola((s_*0.24,1.83,-1.95),(0.4,0.58,1.3),0.09,5,rx=0.0); tagli.append(o); o=scatola((s_*0.22,1.16,-2.1),(0.32,0.2,0.62),0.05,4); tagli.append(o)
    for o in tagli: taglia(fus,o)
    P.metti('vetro',vet,1.2); st=taglia(gonfia(fus,0.006),scatola((0,1.21,0),(3,0.13,6),0),'INTERSECT'); P.metti('rosso_v',st); st=taglia(gonfia(fus,0.0065),scatola((0,1.3,0),(3,0.03,6),0),'INTERSECT'); P.metti('bianco_v',st)
    P.metti('blu',fus,0.7)
    P.metti('blu',corpo([(1.9,0,1.84,0.26,0.25,0),(3.0,0,1.98,0.17,0.17,0),(4.2,0,2.1,0.115,0.12,0),(5.0,0,2.18,0.09,0.1,0)],40,36),fitta=0.35); P.metti('rosso_v',tornito([(4.2,0.12),(4.2,0.125),(4.38,0.122),(4.38,0.118)],36,(0,2.115)))
    P.metti('blu',sagoma([(4.72,2.1),(5.0,2.12),(5.42,2.95),(5.5,3.12),(5.2,3.13),(5.05,2.95)],[],0.07,0.03,4)); P.metti('blu',sagoma([(4.82,2.1),(5.02,2.12),(5.2,1.62),(5.06,1.6)],[],0.05,0.02,4)); P.metti('rosso_v',sagoma([(5.33,2.86),(5.42,2.86),(5.5,3.1),(5.21,3.115),(5.12,2.99)],[],0.078,0.02,3)); P.metti('bianco_v',scatola((0,2.14,4.45),(1.9,0.035,0.34),0.014,3))
    for s_ in (-1,1): P.metti('blu',scatola((s_*0.96,2.17,4.5),(0.03,0.44,0.44),0.012,3))
    # porte, maniglie, prese d'aria, scarico, faro, verricello
    for s_ in (-1,1):
        P.metti('nero',scatola((s_*0.8,1.33,-0.3),(0.03,0.025,0.14),0.008)); P.metti('scuro',scatola((s_*0.36,2.38,-0.1),(0.08,0.2,0.36),0.03)); 
        for k in range(5): P.metti('nero',scatola((s_*0.405,2.38,-0.22+k*0.06),(0.02,0.16,0.02),0.004,ry=0.3))
        P.metti('scuro',tornito([(1.0,0.09),(1.0,0.115),(1.45,0.105),(1.45,0.085),(1.1,0.08)],28,(s_*0.24,2.3)))
    P.metti('scuro',tornito([(-1.62,0.1),(-1.6,0.13),(-1.42,0.13),(-1.38,0.08)],32,(0.0,0.62))); P.metti('faro',sfera((0,0.62,-1.6),0.105,(1,1,0.35),28)); P.metti('scuro',filo([(0,0.66,-1.5),(0,0.85,-1.5)],0.03,6,12)); P.metti('giallo',tornito([(0.0,0.05),(0.02,0.1),(0.28,0.1),(0.3,0.05)],28,(0.86,2.36))); P.metti('scuro',filo([(0.86,2.36,0.15),(0.3,2.4,0.15)],0.035,6,12))
    # pattini
    for s_ in (-1,1):
        P.metti('scuro',filo([(s_*1.02,0.3,-2.15),(s_*1.02,0.1,-1.85),(s_*1.02,0.045,-1.5),(s_*1.02,0.045,0.4),(s_*1.02,0.045,1.35)],0.045,60,14))
        for z in (-1.15,0.6): P.metti('scuro',filo([(s_*1.02,0.05,z),(s_*0.93,0.4,z),(s_*0.5,0.78,z),(0,0.84,z)],0.038,24,14))
        P.metti('scuro',scatola((s_*0.98,0.42,-0.3),(0.16,0.03,1.5),0.012))
    # testa del rotore (le pale girano nel gioco, qui il mozzo)
    P.metti('acciaio',tornito([(2.5,0.09),(2.52,0.075),(2.86,0.06),(2.88,0.05)],28,(0,0.1),'y')); P.metti('scuro',tornito([(2.62,0.05),(2.63,0.17),(2.66,0.17),(2.67,0.05)],32,(0,0.1),'y')); P.metti('luce_r',sfera((0,2.63,0.75),0.05,(1,0.8,1),16)); P.metti('luce_r',sfera((0,3.15,5.36),0.035,n=12))
    P.scrivi(OUT,'elicottero',dict(rotore=[0,2.9,0.1],coda=[0.13,2.5,5.24],faro=[0,0.62,-1.65],lampo=[0,2.63,0.75]),0.9)
    P=Pezzo(); Pl=[] # quattro pale svergolate col mozzo, attorno all'origine
    P.metti('scuro',tornito([(-0.06,0.05),(-0.05,0.16),(0.05,0.16),(0.07,0.07),(0.1,0.05)],36,(0,0),'y'))
    for i in range(4):
        a=math.pi/2*i; o=corpo([(-0.1,0,0,0.05,0.035,0.4),(-0.55,0,0,0.06,0.03,0.4),(-0.75,0,0,0.15,0.016,0.1),(-4.6,0,-0.1,0.15,0.013,0.1),(-4.72,0,-0.1,0.09,0.008,0)],40,20)
        for v in o.data.vertices: x,y=v.co.x,v.co.y; v.co.x=x*math.cos(a)-y*math.sin(a); v.co.y=x*math.sin(a)+y*math.cos(a)
        P.metti('scuro',o)
        t=corpo([(-4.3,0,-0.092,0.152,0.015,0.1),(-4.55,0,-0.098,0.152,0.015,0.1)],4,20)
        for v in t.data.vertices: x,y=v.co.x,v.co.y; v.co.x=x*math.cos(a)-y*math.sin(a); v.co.y=x*math.sin(a)+y*math.cos(a)
        P.metti('giallo',t)
    P.scrivi(OUT,'rotore',{},0.3)
T=dict(motoslitta=motoslitta,elicottero=elicottero)
for k,f in T.items():
    if not SOLO or k in SOLO: f()
