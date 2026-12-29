// Le sagome interpolano pose già vestite. L'inclinazione delle spalle
// distingue anche le due lamine della tavola quando il bacino non ruota.
const sat = x => Math.max(0, Math.min(1, x))
const liscio = x => { const t = sat(x); return t*t*(3-2*t) }
const fascia = x => { const r = Math.max(0,1-x*x); return r*r }

export function caricoDorso(J) {
  return Math.max(-1, Math.min(1, 4.5*(J.sx.y-J.assB.dot(J.fr))))
}

// Scorrimento diagonale dal carré alla scapola. Sulla spalla che avanza
// la tela si tende, sotto l'altra rimane una cresta più corta e alta.
export function scapolaAlta(t, lato, dietro, curva, tiro, piuma) {
  if (t <= .48 || t >= .89 || dietro <= 0) return 0
  const carico = lato*curva
  const tratto = t - .643 - .103*lato*lato + .063*carico - .024*tiro
  const tessuto = piuma ? .58 : 1
  const volume = (.005 + .003*tiro - .003*carico) * tessuto
  const bordo = liscio((t-.48)/.105) * liscio((.89-t)/.11)
  return bordo * dietro*dietro * volume *
    (fascia(tratto/.084) - .56*fascia((tratto+.085)/.075))
}

// Una valutazione per anello. Polsino e radice restano quelli del modello.
export function taglioManica(t, tiro, flessione, curva, piuma, lod) {
  if (t <= .14 || t >= .72) return 0
  const spalla = tiro * (.0042*fascia((t-.24-.038*curva)/.102) - .0026*fascia((t-.362)/.075))
  const gomito = flessione * (.004*fascia((t-.44)/.093) + .003*fascia((t-.645)/.08))
  return (spalla+gomito) * (1-.32*curva) * (piuma ? .72 : 1) * (lod===2 ? .52 : 1)
}

// Solo giacche dello scheletro di pista. La casella 215 distingue la pista
// dalle persone dei rifugi. Le quote sono in metri nel taglio di riposo.
export const MOTO_PISTA = /* glsl */`
    if (guscio && chi.x == 15. && chi.w < 31.5 && vVia < 8. && y > 1.07 && y < 1.54
        && (position.z < -.02 || x > .245 || (x > .105 && position.z < .058 && y < 1.38)) && cella(215).y == -5.) {
      int lato = position.x < 0. ? 1 : 0;
      vec4 sp = cella(196+lato);
      vec4 go = cella(192+lato);
      float sx = abs(sp.x);
      float sy = sp.y;
      float gy = go.y;
      float alza = sp.w;
      float angolo = go.w;
      float retro = position.z;
      float distanza = vVia;
      float pieno = chi.w;
      float tiro = smoothstep(-.68,.37,alza);
      float piega = smoothstep(.18,1.58,angolo);
      float fine = (1. - smoothstep(4.,8.,distanza)) * (pieno == 15. ? .62 : 1.)
                 * smoothstep(1.07,1.13,y) * (1. - smoothstep(1.46,1.54,y));
      float ala = smoothstep(.0,.085,x) * (1. - smoothstep(.16,.245,x))
                * (1. - smoothstep(-.105,-.02,retro));
      float linea = y - sy + .113 + .52*(sx-x) - .052*tiro
                  + .72*(x-.11)*(x-.11) + .019*(piega-.5);
      float presa = fine * ala * (.0016 + .0032*tiro + .0013*piega);
      float dorso = presa * (1. - smoothstep(.0,.072,abs(linea)) - .64*(1. - smoothstep(.0,.063,abs(linea+.074))));
      float braccio = smoothstep(.245,.31,x) * (1. - smoothstep(.49,.545,x));
      float asse = y - gy - .91*(abs(go.x)-x);
      vec3 dp = vec3(0.,0.,-dorso);
      if (x < .245) {
        // Derivata di cresta e gola del dorso. La pendenza segue la
        // curva del taglio e sfuma con la stessa presa del tessuto.
        float r = linea/.072;
        float s = (linea+.074)/.063;
        float pendenza = 6.*presa*(.64*s*max(0.,1.-abs(s))/.063
                                  - r*max(0.,1.-abs(r))/.072);
        // Il pannello cede in diagonale sotto il braccio basso.
        // Un solo profilo a S con estremi piatti, chiuso prima del petto.
        float fianco = fine * smoothstep(.105,.157,x) * (1.-smoothstep(.19,.235,x))
                     * smoothstep(-.152,-.065,retro) * (1.-smoothstep(.003,.058,retro));
        float centro = 1.164 + .061*tiro - .025*piega - .46*retro - .84*retro*retro;
        float q = (y-centro)/.092;
        float arco = max(0.,1.-q*q);
        float forzaLato = fianco*(1.-.56*tiro+.22*piega);
        float piegaLato = .0011-.0068*q;
        float fiancoX = forzaLato*arco*arco*piegaLato;
        float salita = forzaLato*arco*(-.0068*arco-4.*q*piegaLato)/.092;
        float verso = sign(position.x);
        dp.x += verso*fiancoX;
        // La fodera e la faccia esterna hanno normali opposte.
        vec3 grad = vec3(verso*(-.52+1.44*(x-.11)),1.,0.) * (-normal.z*pendenza)
                  + vec3(0.,1.,.46+1.68*retro) * (normal.x*verso*salita);
        grad -= normal*dot(normal,grad);
        nn -= vec3(dot(a.xyz,grad),dot(b.xyz,grad),dot(c.xyz,grad));
      }
      if (braccio > 0.) {
        vec3 u = normalize(go.xyz-sp.xyz+vec3(0.,1e-6,0.));
        vec3 q = position-go.xyz;
        float lungo = dot(q,u);
        vec3 raggio = q-lungo*u;
        float diagonale = lungo + .20*retro;
        float colmo = 1. - smoothstep(.0,.084,abs(diagonale+.152-.035*tiro));
        float coste = 1. - smoothstep(.0,.051,abs(abs(diagonale)-.077));
        float forza = fine * braccio * (1. - smoothstep(.085,.15,abs(asse)))
                    * (.032*tiro*colmo + .032*piega*coste);
        dp += raggio*forza;
      }
      t += vec3(dot(a.xyz,dp),dot(b.xyz,dp),dot(c.xyz,dp));
    }
    // Solo il pannello posteriore del guscio da pista. La vita ruota
    // con le due anche. La presa si allenta in seduta e in allaccio.
    if (guscio && chi.x == 15. && chi.w < 31.5 && vVia < 8. && y < 1.35
        && position.z < -.02 && x < .215 && cella(215).y == -5.) {
      vec4 anca = cella(212);
      float altra = cella(213).w;
      float carico = clamp(3.1*(anca.w-altra),-1.,1.);
      float attiva = 1.-smoothstep(1.78,1.92,max(anca.w,altra));
      float forza = attiva * (1.-smoothstep(4.,8.,vVia)) * (chi.w == 15. ? .58 : 1.)
                  * (1.-smoothstep(.15,.215,x));
      float latoCorto = position.x*carico;
      float raccolta = (y-1.063-.37*latoCorto-.086*abs(carico))/.112;
      float ruga = max(0.,1.-raccolta*raccolta);
      float tensione = forza*smoothstep(.02,.14,-position.z)*(.0085+.0009*abs(carico));
      float profondita = tensione*ruga*ruga;
      float derivata = -4.*tensione*raccolta*ruga/.112;
      // Il centro segue il bacino. All'esterno la tela risale prima
      // del giro coscia. Lascia libero il taglio stretto della tavola.
      float coda = forza * smoothstep(.080,.133,-position.z) * smoothstep(.086,.096,anca.x)
                 * (1.-smoothstep(.705,1.15,y));
      float angoloCoda = smoothstep(.070,.168,x);
      float dy = coda*(-.030+.032*angoloCoda-.003*smoothstep(.807,.883,y)+.035*latoCorto);
      float dz = coda*.043*(1.-angoloCoda)*(1.-smoothstep(.88,1.055,y))-profondita;
      vec3 scarto = vec3(0.,dy,dz);
      t += vec3(dot(a.xyz,scarto),dot(b.xyz,scarto),dot(c.xyz,scarto));
      vec3 gradiente = vec3(-.37*carico,1.,0.)*(-normal.z*derivata);
      gradiente -= normal*dot(normal,gradiente);
      nn -= vec3(dot(a.xyz,gradiente),dot(b.xyz,gradiente),dot(c.xyz,gradiente));
    }`
