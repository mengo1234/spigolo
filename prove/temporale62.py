"""Prova ripetibile del filtro temporale di Spigolo. Non richiede Chrome.
Linux, Mesa con EGL ES3, Node, Python con numpy, scipy e Pillow.
python3 prove/temporale62.py
STAZIONE=.../contrasto55-1920x1080-stazione-spento-moto-prima.jpg python3 prove/temporale62.py
La seconda prova usa un fermo nativo come sorgente per traslazioni note.
Unità 0–255 per errore medio assoluto, variazione RMS dell'errore nel
tempo e superamento medio degli estremi. Bordo in percentuale rispetto
al riferimento. Nessuna misura di prestazione GPU o di oggetti animati.
"""
import ctypes as C
import functools
import json
import os
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, uniform_filter

if not __debug__:
    raise RuntimeError('Eseguire con le asserzioni attive')

os.environ.update(EGL_PLATFORM='surfaceless', LP_NUM_THREADS='1', LIBGL_ALWAYS_SOFTWARE='1')
U, I, V, S, F = C.c_uint, C.c_int, C.c_void_p, C.c_char_p, C.c_float
egl = C.CDLL('libEGL.so.1').eglGetProcAddress
egl.argtypes = [S]
egl.restype = V

@functools.lru_cache(None)
def gl(nome, ritorno, *tipi):
    return C.CFUNCTYPE(ritorno, *tipi)(egl(nome.encode()))

def inizializza():
    display = gl('eglGetDisplay', V, V)(0)
    assert gl('eglInitialize', I, V, V, V)(display, 0, 0)
    assert gl('eglBindAPI', U, U)(0x30a0)
    cfg, n = V(), I()
    opzioni = (I*5)(0x3033, 1, 0x3040, 0x40, 0x3038)
    assert gl('eglChooseConfig', I, V, V, V, I, V)(display, opzioni, C.byref(cfg), 1, C.byref(n)) and n.value
    ctx = gl('eglCreateContext', V, V, V, V, V)(display, cfg, 0, (I*3)(0x3098, 3, 0x3038))
    assert ctx and gl('eglMakeCurrent', I, V, V, V, V)(display, 0, 0, ctx)
    print(gl('glGetString', S, U)(0x1f02).decode())

def genera(tipo):
    n = U()
    gl('glGen'+tipo, None, I, V)(1, C.byref(n))
    return n.value

VERTICE = '''#version 300 es
out vec2 v;
void main(){
 v=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
 gl_Position=vec4(2.*v-1.,0.,1.);
}'''

@functools.lru_cache(None)
def programma(frammento):
    p = gl('glCreateProgram', U)()
    for tipo, codice in ((0x8b31, VERTICE), (0x8b30, frammento)):
        f = gl('glCreateShader', U, U)(tipo)
        gl('glShaderSource', None, U, I, V, V)(f, 1, C.byref(S(codice.encode())), 0)
        gl('glCompileShader', None, U)(f)
        controlla(f, 'Shader', 0x8b81)
        gl('glAttachShader', None, U, U)(p, f)
    gl('glLinkProgram', None, U)(p)
    controlla(p, 'Program', 0x8b82)
    return p

def controlla(p, tipo, parametro):
    ok = I()
    gl('glGet'+tipo+'iv', None, U, U, V)(p, parametro, C.byref(ok))
    if not ok.value:
        msg = C.create_string_buffer(8192)
        gl('glGet'+tipo+'InfoLog', None, U, I, V, V)(p, 8192, None, msg)
        raise ValueError(msg.value.decode())

def carta(w, h):
    t = genera('Textures')
    gl('glBindTexture', None, U, U)(0xde1, t)
    for k in (0x2801, 0x2800, 0x2802, 0x2803):
        gl('glTexParameteri', None, U, U, I)(0xde1, k, 0x2601 if k < 0x2802 else 0x812f)
    vuoto=np.zeros((h,w,4), np.float32)
    gl('glTexImage2D', None, U, I, I, I, I, I, U, U, V)(
        0xde1, 0, 0x881a, w, h, 0, 0x1908, 0x1406, vuoto.ctypes.data)
    return t

def carica(t, colore):
    h,w = colore.shape
    d = np.repeat(colore[:,:,None], 4, axis=2).astype(np.float32)
    gl('glBindTexture', None, U, U)(0xde1, t)
    gl('glTexSubImage2D', None, U, I, I, I, I, I, U, U, V)(0xde1,0,0,0,w,h,0x1908,0x1406,d.ctypes.data)

@functools.lru_cache(None)
def loc(p,k):
    return gl('glGetUniformLocation', I, U, S)(p,k.encode())

def disegna(p, misura, destinazioni, uniformi):
    gl('glUseProgram', None, U)(p)
    gl('glViewport', None, I, I, I, I)(0,0,*misura)
    for i in range(2):
        gl('glFramebufferTexture2D', None, U, U, U, U, I)(
            0x8d40, 0x8ce0+i, 0xde1, destinazioni[i] if i<len(destinazioni) else 0, 0)
    gl('glDrawBuffers', None, I, V)(len(destinazioni),(U*2)(0x8ce0,0x8ce1))
    assert gl('glCheckFramebufferStatus', U, U)(0x8d40) == 0x8cd5
    k = 0
    for nome,dato in uniformi.items():
        j = loc(p,nome)
        if j<0: continue
        if nome.startswith('t'):
            gl('glActiveTexture', None, U)(0x84c0+k)
            gl('glBindTexture', None, U, U)(0xde1,dato)
            gl('glUniform1i', None, I, I)(j,k)
            k+=1
        elif nome=='uPrimaDa':
            gl('glUniformMatrix4fv', None, I, I, U, V)(j,1,0,dato.ctypes.data)
        elif isinstance(dato,(tuple,list)):
            gl('glUniform%df'%len(dato),None,I,*([F]*len(dato)))(j,*dato)
        else:
            gl('glUniform1f',None,I,F)(j,dato)
    gl('glDrawArrays',None,U,I,I)(4,0,3)
    errore = gl('glGetError', U)()
    assert errore==0,hex(errore)

W,H = 144,96
def leggi():
    a = np.empty((H,W,4),np.float32)
    gl('glReadPixels',None,I,I,I,I,U,U,V)(0,0,W,H,0x1908,0x1406,a.ctypes.data)
    assert gl('glGetError', U)()==0 and np.isfinite(a).all()
    return a[:,:,0].copy()

SORGENTE = json.loads(subprocess.check_output(['node',Path(__file__).with_suffix('.mjs'),'--shader']))
inizializza()
gl('glBindFramebuffer',None,U,U)(0x8d40,genera('Framebuffers'))
for nome,src in SORGENTE.items():
    if nome.startswith('m'):
        programma(src)

def sequenza(scala, vettore, n=48):
    # Le tre fasce sono un piccolo cartello 5x7, i rami e gli aghi di un
    # abete ed una serie di diagonali parallele. Nessuna trama esterna.
    k = 12
    tela = Image.new('L', (W*k,H*k), 205)
    matita = ImageDraw.Draw(tela)
    caratteri = [
        [31,16,16,31,1,1,31], [15,16,16,16,16,16,15], [31,4,4,4,4,4,31],
        [0,0,0,0,0,0,0], [14,17,1,2,4,8,31], [31,1,2,4,8,8,8]]
    for x0,a in [(6,1.35),(60,2.1)]:
        for i,lettera in enumerate(caratteri):
            for j,riga in enumerate(lettera):
                for b in range(5):
                    if riga & (16>>b):
                        x,y = x0+(6*i+b)*a, 6+j*a
                        matita.rectangle([round(x*k),round(y*k),round((x+a)*k)-1,round((y+a)*k)-1],40)
    def ramo(x,y,u,v,r):
        matita.line((x*k,y*k,u*k,v*k),fill=40,width=round(r*k))
    for j in range(3):
        x=j*48+3
        ramo(x,55,x+42,37,1.6)
        for i in range(11):
            a,b=x+4*i,55-1.715*i
            ramo(a,b,a+2.7,b-8, .83)
            ramo(a,b,a+8.8,b+3,1.05)
    for i in range(-4,54):
        ramo(i*3.4,67,i*3.4+19,91,1.22)
    image=np.asarray(tela,dtype=np.float32)/255
    if os.getenv('STAZIONE'):
        # Tre strisce registrate in gioco, larghe 144 px. L'originale
        # nativo, non ricostruito, fa da segnale per il moto simulato.
        im = Image.open(os.environ['STAZIONE']).convert('L')
        assert im.size==(1920,1080)
        strisce=[im.crop((x,y,x+W,y+32)) for x,y in [(565,210),(1528,351),(409,340)]]
        image=np.concatenate([np.asarray(a,dtype=np.float32) for a in strisce])/255
        image=np.asarray(Image.fromarray(image).resize((W*k,H*k), Image.Resampling.BICUBIC))
    def campiona(r):
        # Integrale di area dei pixel alla risoluzione di partenza e a quella
        # di destinazione. Gli spostamenti periodici evitano bordi artificiali.
        media=uniform_filter(image,round(k*r),mode='wrap')
        y,x=np.indices((round(H/r),round(W/r)))+.5
        x*=W/round(W/r)
        y*=H/round(H/r)
        return lambda u,v:map_coordinates(media,[(y+v)*k,(x+u)*k],order=1,mode='grid-wrap')
    fonte, riferimento = campiona(scala),campiona(1)
    x=y=0
    for i,sposta in enumerate(SORGENTE[str(scala)][:n]):
        dx,dy = vettore
        x+=dx
        y+=dy
        imm=fonte(x-W/round(W/scala)*sposta[0],y-H/round(H/scala)*sposta[1])
        yield sposta, np.round(imm*255)/255, riferimento(x,y), x,y

def riproduci(scala, vettore, dati, nuova):
    w,h=round(W/scala),round(H/scala)
    ingresso=(w,h)
    uscite=(W,H)
    mezzo=((w+1)//2,(h+1)//2)
    rete=scala>1.2
    memoria=[]
    def t(m):
        a=carta(*m)
        memoria.append(a)
        return a
    colore,fondo,t0,t1 = [t(ingresso) for _ in range(4)]
    storia,adesso,fine = [t(uscite) for _ in range(3)]
    vedo1,vedo2,a,b,manopole = [t(mezzo) for _ in range(5)]
    # Piano statico a profondità costante, camera che lo attraversa.
    # I passi si ricavano dal vero mPassi, senza scorciatoie su era e peso.
    carica(fondo,np.full((h,w),.98))
    matrice=np.eye(4,dtype=np.float32)
    matrice[3,:2]=2*np.array(vettore)/[W,H]
    uni=dict(uIn=ingresso,uPiena=(mezzo[0]*2,mezzo[1]*2),uOut=uscite,uPrimaDa=matrice,uLente=(.4,70000,1,1),
             uMossi=0,uVale=0,uSpostaPrima=(0.,0.),uForza=1. if rete else .9,
             uRecupero=.6,tFondo=fondo,tDa=colore,tManopole=manopole,
             **SORGENTE['filtro'+str(scala)][nuova])
    p={k:programma(v) for k,v in SORGENTE.items() if k.startswith('m')}
    tempo='mTempo' if rete else 'mTempoNativo'
    out=[]
    for sposta,foto,_,_,_ in dati:
        carica(colore,foto)
        uni.update(uSposta=sposta,tPassiPrima=t0,tPrima=storia,tPassi=t1,tMossi=fondo)
        disegna(p['mPassi'],ingresso,[t1],uni)
        if rete:
            disegna(p['mGuarda'],mezzo,[vedo1,vedo2],uni)
            if 'mPrimo' in p:
                disegna(p['mPrimo'],mezzo,[a,b],dict(uIn=mezzo,tA=vedo1,tB=vedo2))
            else:
                a,b=vedo1,vedo2
            disegna(p['mSecondo'],mezzo,[manopole],dict(uIn=mezzo,tA=a,tB=b))
        disegna(p[tempo],uscite,[adesso],uni)
        disegna(p['mFiloRete' if rete else 'mFilo'],uscite,[fine],dict(uni,tDa=adesso))
        out.append(np.round(leggi()*255)/255)
        uni.update(uSpostaPrima=sposta,uVale=1)
        storia,adesso = adesso,storia
        t0,t1=t1,t0
    gl('glDeleteTextures',None,I,V)(len(memoria),(U*len(memoria))(*memoria))
    return np.array(out)

def misure(dati,out):
    r=np.array([f[2] for f in dati])
    # Esclude i primi 12 fotogrammi e il bordo dove il passato esce dal campo.
    e=out-r
    y=np.arange(H)
    fasce=np.array([(f[4]+y+.5)%H for f in dati])
    def zona(a,b):
        q=(fasce[12:]>a)&(fasce[12:]<b)
        errore=e[12:,:,8:-8][q]
        segnale=r[12:,:,8:-8][q]
        variazione=np.diff(e[11:,:,8:-8],axis=0)[q]
        bordo=np.abs(np.diff(errore+segnale,axis=1)).mean()/np.abs(np.diff(segnale,axis=1)).mean()
        alone=(np.maximum(abs(segnale+errore-122.5/255)-82.5/255,0)).mean()
        if os.getenv('STAZIONE'):
            from scipy.ndimage import maximum_filter,minimum_filter
            alone=np.mean(np.maximum(0,(out[12:]-maximum_filter(r[12:],(1,3,3)))[:, :, 8:-8][q])
                        + np.maximum(0,(minimum_filter(r[12:],(1,3,3))-out[12:])[:, :, 8:-8][q]))
        return [255*np.mean(abs(errore)),255*np.sqrt(np.mean(variazione**2)),100*bordo,255*alone]
    return np.array([zona(2,26),zona(29,63),zona(65,94)])

def confronto():
    for scala in [1.5,2,1.7,1.75,1.3,1.15,1]:
        risultati=[]
        for v in [(0,0),(.5,.5),(.17,.31),(1.5,-.4)]:
            dati=list(sequenza(scala,v,32))
            coppia=[misure(dati,riproduci(scala,v,dati,k)) for k in (0,1)]
            risultati.append(coppia)
        q=np.mean(risultati,axis=0)
        print('Scala',scala,'prima e dopo. Errore, variazione, bordo (%), alone',flush=True)
        for zona,nome in enumerate(['cartello','abeti','mappa' if os.getenv('STAZIONE') else 'diagonali']):
            print(nome,*[' '.join(f'{v:.3f}' for v in mis) for mis in q[:,zona,:]],sep=' | ',flush=True)
        if scala==1.5:
            assert np.all(q[1,:,0] < q[0,:,0]), 'Errore medio aumentato'
            assert np.all(q[1,:,1] < q[0,:,1]), 'Variazione temporale aumentata'
            assert q[1,:,2].mean() > q[0,:,2].mean(), 'Perdita di dettaglio'
            assert q[1,:,3].mean() <= q[0,:,3].mean(), 'Aumento degli aloni'
        else:
            assert np.array_equal(q[0],q[1]), 'Modifica inattesa fuori da Qualità'
        assert np.isfinite(q).all()

if __name__=='__main__':
    confronto()
