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
        && (position.z < -.02 || x > .245) && cella(215).y == -5.) {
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
      float linea = y - sy + .113 + .52*(sx-x) - .052*tiro;
      float dorso = fine * ala * (.0016 + .0032*tiro + .0013*piega)
                  * (1. - smoothstep(.0,.072,abs(linea)) - .64*(1. - smoothstep(.0,.063,abs(linea+.074))));
      float braccio = smoothstep(.245,.31,x) * (1. - smoothstep(.49,.545,x));
      float asse = y - gy - .91*(abs(go.x)-x);
      vec3 dp = vec3(0.,0.,-dorso);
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
    }`
