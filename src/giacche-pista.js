import { pattinaTecnica, ripstop } from './abiti-npc-trama.js'
import { coloriCalzoni, CALZONI } from './calzoni-pista.js'
import { LUCE_STOFFA } from './luce-stoffa.js'
// Il guscio e il piumino dei corpi vestiti. Il taglio si legge nello
// spazio del cartamodello, perciò le cuciture seguono anche la posa.
// 0..1 in altezza del busto, spalla..polso per le maniche. Stesse
// stazioni dei tubi in folla.js (tagliBusto e braccio).
export function coloriPista(s, persona, posto) {
  const marca = s.num.find(([n]) => n === posto.viso + 4)
  if (!marca || persona.divisa) return
  // Il quarto byte del marchio vale zero sugli altri capi. Il grado della
  // divisa usa lo stesso byte ma è su un disegno distinto.
  // da 7 in su è lo stesso modello con la sua stampa: da lontano (folla.js) resta la stessa famiglia di colori
  marca[4] = (persona.fantasia + 1 + (persona.stampa ? 7 : 0)) / 255
  coloriCalzoni(s, persona, posto)
  for (const [k,col] of [[0,persona.giacca],[1,persona.secondo],[3,persona.terzo]])
    s.tinte.push([posto.sopra + k, parseInt(col.slice(1),16), .62])
}

// Una pezza in più sulle spalle. Due file di punti, bordo ribattuto e
// ombra della piega seguono anche la curva del carré. I punti sotto
// il pixel sfumano nella costa opaca, senza lampeggiare sugli spigoli.
export const GIACCHE = CALZONI + /* glsl */`
// Le stampe: una per modello. Lavorano sul colore già tagliato, sotto orli, rinforzi e impunture.
void stampaNeve(inout vec3 tela, vec3 base, vec3 spalla, vec3 filo, int modello, bool manica, float sp, float p, float q, float lato, float t, float taglio, float px, float vic, float mil) {
  vec3 r = vRest; float lu = dot(tela, vec3(.3,.55,.15)); vec3 tono = lu < .04 ? tela*1.9+.014 : tela*.66; float giro = atan(r.x, r.z+.01);
  if(modello==0) { // schegge tono su tono, su tutto il capo
    vec2 g = (manica ? vec2(r.z*1.5, (r.y-abs(r.x))*.8) : vec2(giro*.17, r.y))*11.; g += .6*vec2(onde(g*.6), onde(g*.6+5.)); vec2 i = floor(g), f = fract(g); bool su = caso(i)>.5; float k = caso(i+(su ? step(f.x,f.y) : 2.+step(1.-f.x,f.y))*17.);
    tela = mix(tela, tono, step(.45,k)*.8); tela = mix(tela, spalla, step(.86,k)*.9); }
  if(modello==1) for(int k=0;k<3;k++) { float c = sp+.075+.034*float(k); tela = mix(tela, k==1 ? filo : spalla, smoothstep(px,-px,abs(c)-.0125)); } // righe rétro sotto lo sprone
  if(modello==2 && !manica) { float z = abs(fract(giro*3.2)-.5)*.10-.025, c = p-.075+z; tela = mix(tela, base, smoothstep(px,-px,abs(c)-.017)*step(0.,p)*step(q,0.)); tela = mix(tela, filo, smoothstep(px,-px,abs(c+.040)-.007)*step(0.,p)*step(q,0.)); } // zig-zag nella fascia
  if(modello==3 && !manica) { float h = onde(vec2(r.z*13.+r.x*9., r.y*11.))*.7+onde(vec2(r.z*31., r.y*27.))*.3, w = fract(h*9.), fw = max(fwidth(h*9.),.02); tela = mix(tela, mix(tela,filo,.55), smoothstep(.10+fw,.10,min(w,1.-w))*smoothstep(0.,px,taglio)*(1.-smoothstep(.3,.9,fw))); } // curve di livello sui fianchi
  if(modello==5) { float w = fract((manica ? r.y-abs(r.x) : r.y+.55*abs(r.x))*15.), fw = fwidth(r.y)*15.+.01; float k = smoothstep(.5+fw,.5-fw,w)*smoothstep(0.,fw,w); if(manica) tela = mix(tela, tono, k*.55); else tela = mix(tela, spalla, k*step(0.,p)*step(q,0.)); } // sbieco nella fascia di mezzo
  if(modello==6 && !manica && sp<-.05) { vec2 g = vec2(giro*.155+r.y, giro*.155-r.y)*17., f = abs(fract(g)-.5); float e = .5-max(f.x,f.y), pw = max(mil*.017,.012), s = smoothstep(.05+pw,.01,e); tela *= 1.-.30*s*(1.-smoothstep(.05,.2,pw)); gAlt += .0016*smoothstep(.0,.30,e)*vic; } // trapunta a rombi
}
void giaccaNeve(inout vec3 col, vec3 base, vec3 spalla, vec3 filo, int modello, bool piuma,
                bool nylon, float millimetri, float vic, float grana, float crespo, float zip) {
  bool manica = vUvp.y > .645;
  float t = manica ? (vUvp.y-.672)*3.322 : (vUvp.y-.027)*1.676;
  // La manica è distesa a partire dalla testa dell'omero. Il davanti
  // del busto ha centro a u=.25, il dietro a .75, i fianchi a 0 e .5.
  float x = 1.-4.*abs(fract(vUvp.x+.25)-.5);
  float lato = 1.-abs(x);
  // Il carré abbraccia le spalle, scende all’ascella e risale sulla schiena.
  float curva = lato*lato;
  // Le due isole UV si incontrano lungo un bordo triangolato.
  // Taglia lo sprone nello spazio di riposo comune, prima della posa.
  float ascella = abs(vRest.x);
  float lungoBraccio = dot(vec3(ascella-.21,vRest.y-1.428,vRest.z),vec3(.692,-.70,.148));
  bool stampa = modello>6; if(stampa) modello-=7;
  bool raglan = modello==2 || modello==5;
  float collo = raglan ? ascella-.130+.58*(vRest.y-1.42)
                       : vRest.y-1.383+.42*ascella;
  // Sotto il braccio la quota quasi non cambia: lì le righe del petto si strappavano in schegge. Sulla manica contano solo i giri attorno al braccio.
  if (!raglan) collo += .16*smoothstep(-.112,-.066,.70*(ascella-.21)+.692*(vRest.y-1.428))*smoothstep(.035,.085,lungoBraccio);
  float sp = min(collo,.137-lungoBraccio)*1.45;
  float daOrlo = manica ? .87-t : t-.085;
  float px = max(.0002, fwidth(sp)*.55);
  float carre = smoothstep(-px,px,sp);
  float orlo = 1.-smoothstep(-px,px,daOrlo);
  float d = min(abs(sp),abs(daOrlo));
  vec3 tela = base;
  float bordo = smoothstep(-px,px,sp+.043)-carre;
  if (modello>=0) {
    // Colori di folla.tinta. Le fantasie 2, 4 e 5 cambiano al petto.
    float p = manica ? sp : t-.495+.102*curva;
    float q = manica ? .60-t+.066*x : t-.66+.13*curva;
    // il modello 4 stampato aveva il confine a profilo di monti: sulle spalle, da dietro, sembrava un bordo strappato. Va dritto, con la sua cucitura.
    float b = smoothstep(-px,px,p), c = smoothstep(-px,px,q);
    float taglio=lato-.60+.14*abs(t-.38)-.092*smoothstep(.15,.55,t);
    // Il quarto laterale si chiude a punta sotto l'ascella. Sopra la spalla
    // le due isole UV hanno un bordo a denti: lì la pezza non deve arrivare.
    taglio-=.9*smoothstep(.66,.80,t);
    float fianco = smoothstep(-px,px,taglio);
    if(modello==1) tela=mix(mix(base,filo,bordo),spalla,carre);
    if(modello==2) {
      tela = manica ? base :
        mix(mix(base,spalla,b),mix(base,filo,(1.-fianco)*(1.-carre-bordo)),c);
    }
    if(modello==3) tela=mix(base,spalla,manica?carre:max(carre,fianco));
    if(modello==4) tela=mix(spalla,base,c);
    if(modello==5) tela=manica?base:mix(mix(spalla,filo,b),base,c);
    if(modello==6) tela=mix(base,filo,bordo);
    if(stampa) stampaNeve(tela,base,spalla,filo,modello,manica,sp,p,q,lato,t,taglio,px,vic,millimetri);
    if(!manica && (modello==2 || modello==4 || modello==5))
      d=min(d,modello==4 ? abs(q) : min(abs(p),abs(q)));
    if(modello==1 || modello==6)
      d=min(d,abs(sp+.043));
    vec3 elastico=manica && (modello==1||modello==3) ? spalla : base;
    tela=mix(tela,modello==4&&!manica?spalla:elastico*(manica?.50:.55),orlo);
    // Due pezze di tessuto da zaino proteggono gomito e avambraccio.
    // Sul busto il rinforzo si restringe sopra la cintura. Conserva
    // le tinte della stessa persona anche dove cambia il livello di dettaglio.
    float linea=manica ? t-.565+.108*x : taglio-.094;
    if(stampa && modello==1) linea=min(linea,-sp-.200); // pezza scura e filetto cominciano sotto l'ultima riga: sopra la velavano e la tagliavano a schegge
    float rinforzo=smoothstep(-px,px,linea)*(1.-orlo);
    float vivo=1.-smoothstep(.013-px,.013+px,abs(linea+.025));
    vec3 scuro = mix(tela*.35, vec3(.012,.019,.032),.42);
    vec3 contrasto = modello==0 ? base : (modello==3 ? spalla : filo);
    if(manica) {
      tela=mix(tela,scuro,rinforzo*.90);
      tela=mix(tela,contrasto,vivo*.91);
    } else {
      tela=mix(tela,scuro,rinforzo*.74);
      tela=mix(tela,contrasto,vivo*.62*(1.-carre)*(1.-orlo));
    }
    if(raglan) {
      // La pezza attraversa il giromanica, senza interrompersi alla cucitura.
      float taglioSpalla = smoothstep(-px,px,sp+.034);
      tela=mix(tela,mix(modello==5?filo:base,spalla,carre),taglioSpalla);
      d=min(d,abs(sp+.034));
    }
    d=min(d,abs(linea));
    col=mix(tela,col,zip);
  }
  float mm = d*(manica?570.:745.);
  float lungo = vUvp.x*(manica?840.:1280.);
  float filtro = 1.-smoothstep(.85,2.1,millimetri);
  float costa = 1.-smoothstep(.35,2.8+millimetri*.38,mm);
  float orditura = min(abs(mm-3.),abs(mm-7.5));
  float solco = 1.-smoothstep(.28,1.3,orditura);
  float punto = solco * (1.-smoothstep(.18,.39,abs(fract(lungo/3.6)-.5))) * filtro;
  float fascia = (1.-smoothstep(2.,11.,millimetri))*(1.-zip);
  // Polsino e orlo hanno una trama più spessa. Nei quarti laterali
  // la stoffa è rinforzata, con luce diffusa sul dritto e ombra al bordo.
  float telaFitta = max(orlo, manica?0.:smoothstep(.72,.955,lato)*(1.-smoothstep(.64,.74,t)));
  float coste = orlo*abs(fract(lungo/3.8)-.5)*filtro;
  float filoInLuce = .00034*punto-.00056*costa-.00022*solco*filtro+.00039*coste;
  gAlt += filoInLuce*fascia*vic;
  gOcc *= 1.-.26*costa*fascia;
  col *= 1.-.070*telaFitta - fascia*(.25*costa+.12*solco*filtro+.25*coste);
  col = mix(col,min(vec3(.84),col*1.49+.046),punto*.77*fascia);
  // Distinguere il rivestimento del piumino dalla saia. La marezzatura
  // è quella che ha già campionato la stoffa, filtrata prima dei riflessi.
  float materiale = piuma ? .785 : (nylon ? .834 : .876);
  float n = mix(.5, grana, 1.-smoothstep(.65,3.,millimetri));
  float piega = (crespo-.5)*(1.-smoothstep(3.,11.,millimetri));
  gRuvido = clamp(materiale+.08*telaFitta+.076*(n-.5)-.082*piega,.65,.95);
  gVello = piuma ? .16 : (nylon ? .22 : .32);
  gStoffa = piuma ? .79 : 1.;
  col *= 1.+(piuma?.135:.082)*piega;
}
`

/** Solo il taglio e i colori di giaccaNeve, per il ripiego dell'inizio (persone-corpo.js): stesso testo, senza stampe, cuciture e trama. */
export const GIACCA_SVELTA = (() => {
  const da = GIACCHE.indexOf('  bool manica = vUvp.y > .645;', GIACCHE.indexOf('void giaccaNeve(')), a = GIACCHE.indexOf('    d=min(d,abs(linea));', da); if (da < 0 || a < 0) throw new Error('giacca svelta: non trovo il taglio')
  return 'void giaccaSvelta(inout vec3 col, vec3 base, vec3 spalla, vec3 filo, int modello, float zip) {\n' + GIACCHE.slice(da, a).replace(/^.*stampaNeve\(.*$/m, '').replace(/^.*if\(stampa && modello==4 .*$/m, '') + '    col=mix(tela,col,zip);\n  }\n}\n'
})()

// Anche i modelli leggeri condividono la risposta del tessuto. Le
// coordinate sono interne ai rettangoli dell'atlante (bordo di 2 px).
// Giacca e piumino occupano la seconda riga, maniche e gambe la metà
// sinistra della terza. Il casco e la lente usano la metà destra.
export function stoffaSagoma(s, conFerite) {
  s.vertexShader=s.vertexShader.replace('vL=lucido;', `
    bool abito = uv.y > .5 && uv.y < 5./6. && (uv.y > 2./3. || uv.x < .5);
    vL=abito && lucido==0. ? .25 : lucido;`)
  s.fragmentShader=s.fragmentShader
    .replace('#include <common>','#include <common>\n'+LUCE_STOFFA)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
      if(vL>.24 && vL<.26) { roughnessFactor=.834; diffuseColor.rgb=telaVera(diffuseColor.rgb); }
      // Leva e dentiera restano metalliche. Lo scafo e il gambetto
      // riprendono le due finiture satinate del modello vicino.
      if(vL>.42 && vL<.47) roughnessFactor=vL<.445?.54:.61;`)
    .replace('#include <aomap_fragment>',`#include <aomap_fragment>
      if(vL>.24 && vL<.26){
        luceStoffa(reflectedLight,normal,vViewPosition,${conFerite?'1.-fer.x':'1.'},roughnessFactor,.24);
      }`)
}

// Cartamodello della sagoma. Colori neutri per conservare la tinta del
// personaggio. Le pezze e le impunture seguono lo stesso contorno, una
// riga alla volta nel solo atlante iniziale. La luce resta allo shader.
export function rinforziSagoma(ctx, manica) {
  ctx.save()
  const tela='rgba(28,28,28,.105)'
  const giunto='rgba(18,18,18,.34)', filo='rgba(48,48,48,.43)'
  // Trama del fianchetto del busto.
  const trama='rgba(40,40,40,.054)'
  // Le travette di fermatura sono ovali pieni. Sfuma solo il bordo
  // esterno del filo per non seghettare il taglio obliquo.
  function travetta(x,y,angolo) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angolo)
    ctx.scale(3.6,1.35)
    const punto=ctx.createRadialGradient(0,0,0,0,0,1)
    punto.addColorStop(0,filo)
    punto.addColorStop(.72,filo)
    punto.addColorStop(1,'rgba(48,48,48,0)')
    ctx.fillStyle=punto
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  // Il bordo di campionamento di uvQ è di due pixel. Sia il disegno
  // sia il passo dei punti devono combaciare alla chiusura del tubo.
  if(manica) {
    const spalla=2+252*.24, polso=2+252*.87
    ctx.fillStyle=tela
    ctx.fillRect(0,0,256,spalla)
    ctx.fillStyle=giunto
    ctx.fillRect(0,spalla-1,256,2)
    // La pezza scurisce gradualmente sotto la ribattitura. Le sei
    // velature si ritirano anche sotto il risvolto del manicotto.
    const taglio=x=>2+252*(.565+.108*Math.cos(4*Math.PI*(x-2)/252))
    const bordo='rgba(18,18,18,.20)'
    for(let i=0;i<256;i++) {
      const gomito=taglio(i+.5)
      ctx.fillStyle='rgba(22,22,22,.024)'
      for(let d=0;d<=10;d+=2) {
        const y=gomito-5+d
        ctx.fillRect(i,y,1,polso-d-y)
      }
      ctx.fillStyle=bordo
      ctx.fillRect(i,gomito-.75,1,1.5)
      if(i%4<2) {
        ctx.fillStyle=filo
        ctx.fillRect(i,gomito+2,1,1.25)
        ctx.fillRect(i,spalla-3.5,1,1.25)
      }
    }
    ctx.fillStyle=bordo
    ctx.fillRect(0,polso-1,256,2)
    // Saia spezzata 2/2. Ogni filo passa sopra due trame e sotto
    // le due successive. Dopo sette fili si inverte il verso e si
    // sfalsa di mezzo passo. Nove rapporti da 28 px chiudono il giro.
    ctx.fillStyle='rgba(40,40,40,.036)'
    for(let x=0;x<256;x+=2) {
      const ordito=(x/2)%14
      const fase=ordito<7 ? ordito : 7-ordito
      const da=taglio(x+1)+4
      for(let y=4*Math.ceil((da-fase)/4)+fase;y<polso-4;y+=4)
        ctx.fillRect(x,y,2,Math.min(2,polso-4-y))
    }
    for(const x of [66,190]) travetta(x,2+252*(.565-.108),0)
  } else {
    // Alla schiena u=0 e u=1 coincidono. Le due metà partono dal
    // centro dietro e finiscono alla cerniera sul petto.
    pattinaTecnica(ctx)
    const orlo=233
    for(const specchio of [false,true]) {
      ctx.save()
      if(specchio) { ctx.translate(512,0); ctx.scale(-1,1) }
      // Segue le due linee già tracciate sul carré di folla.js,
      // raccordandole sotto il giromanica, anche sul piumino.
      const sprone=x=>x<128 ? 61.44-Math.min(x,112.64)/11 : 51.2+Math.min(x-128,107.52)/8.4
      for(let x=0;x<256;x++) {
        const y=sprone(x+.5)
        ctx.fillStyle=tela
        ctx.fillRect(x,0,1,y)
        if(x%4<2) {
          ctx.fillStyle=filo
          ctx.fillRect(x,y-3,1,1.25)
        }
      }
      // Il fianchetto si stringe alla vita. Sul davanti il taglio
      // segue il filetto dell'atlante, lasciando libere le tasche.
      const inizio=54, vita=157
      for(let y=inizio;y<orlo;y++) {
        const t=y<vita ? (vita-y)/(vita-inizio) : (y-vita)/(orlo-vita)
        const dietro=63+(y<vita ? 25 : 14)*t*t
        const davanti=y<74 ? 162 : y<148 ? 162+8*(y-74)/74 :
          y<205 ? 170-4*(y-148)/57 : 166-8*(y-205)/28
        ctx.fillStyle=tela
        ctx.fillRect(dietro,y,davanti-dietro,1)
        if(y%6===4) {
          ctx.fillStyle=trama
          ctx.fillRect(dietro,y,davanti-dietro,1)
        }
        ctx.fillStyle=giunto
        ctx.fillRect(dietro-1,y,2,1)
        if(y%4<2) {
          ctx.fillStyle=filo
          ctx.fillRect(dietro+2,y,1.3,1)
          ctx.fillRect(davanti-3.3,y,1.3,1)
        }
      }
      ripstop(ctx)
      travetta(88,inizio,-.09)
      travetta(162,inizio,.12)
      travetta(77,orlo-1,0)
      ctx.restore()
    }
  }
  ctx.restore()
}

// Nel piumino di serie alcuni vertici delle tasche basse sono finiti
// sull'isola UV del polso, persino quelli dell'orlo cuciti al busto.
// Proiettili sul fianco prima che venga deformato per la persona. A riposo
// la tasca si ferma a 95,1 cm e la manica scende al massimo a 100,5 cm.
// Sulla sartoria vicina il taglio è già quello del guscio corretto.
export function taschePiumino(B, pezzo, scala) {
  const passo=scala/32767
  for (const [inizio,n] of pezzo.liv) {
    for(let i=11*inizio; i<11*(inizio+n); i+=11) {
      const y=B.i16[i+1]*passo
      if(y>=.98 || B.u16[i+6]<.645*65535)continue
      const x=B.i16[i]*passo, z=B.i16[i+2]*passo
      const u=.25+Math.atan2(x,z-.016)/(2*Math.PI)
      B.u16[i+5]=Math.round(65535*(u-Math.floor(u)))
      B.u16[i+6]=Math.round(65535*(y-.765)/1.28)
    }
  }
}
