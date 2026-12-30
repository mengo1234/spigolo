import { MANICHE_FAMIGLIA } from './abiti-npc-maniche.js'
import { FAMIGLIA } from './abiti-npc-famiglia.js'
import { PERSONALE } from './abiti-npc-personale.js'
import { deposita } from './manto-gente.js'
import { MOTO_PISTA } from './abiti-npc-moto.js'
import { U0, V0, LARGO, FONDO } from './cappuccio-stoffa.js'
// La stoffa che non è cucita addosso si muove: l'orlo della giacca, la gonna, il cappuccio, il fondo dei calzoni. Ognuno è un peso appeso a una molla:
// quando il corpo parte resta indietro, quando si ferma va avanti e torna. Il conto si fa qui, quattro molle a persona; il disegno (ORLI) sposta i vertici, niente triangoli in più.
/** Caselle della riga della persona: orlo (x y z, e in w di quanto è girato in ritardo), cappuccio, fondo del calzone sinistro e destro. Metri, nello spazio del gruppo. */
export const ORLO = 216
const PESI = [ // osso, punto a riposo, prontezza (rad/s), smorzamento, corsa massima, aria, quanto sente gli scossoni
  ['Pelvis', 0, .84, 0, 13.5, .22, .042, .75, .75], ['Spine2', 0, 1.46, -.15, 11.5, .20, .045, .55, .42], ['L_Calf', .117, .12, 0, 17, .26, .026, .5, .16], ['R_Calf', -.117, .12, 0, 17, .26, .026, .5, .16]]
const TESTA = ['Head', 0, 1.74, -.13, 12.5, .19, .040, .6, .40]
/** D = datiOssa, o = inizio della riga, I = INDICE, t = l'ora (s). s = lo stato, da tenere con la persona: torna quello da ridare la volta dopo. */
export function molleggia(s, D, o, I, t) {
  if (D[o + 863] > .5 && D[o + 860] > 1.5) { D[o + 886] = deposita({}, 0, 0, 0, true); return null } // da lontano non si vede: niente conto
  const nuovo = !s; s ??= { t, m: new Float64Array(PESI.length * 12), g: 0, vg: 0, r: 0, vr: 0 }; const dt = t - s.t; if (!nuovo && dt < .004) return s; s.t = t; const fermo = nuovo || dt > .2, n = fermo ? 1 : Math.min(8, Math.ceil(dt / .017)), h = dt / n, ax = D[o + 828], ay = D[o + 829], az = D[o + 830] // casella 207: l'aria che sente
  const su = D[o + 884] > .4; let scossa = 0; if (s.su !== su) { s.su = su; s.cambia = true } // il cappuccio alzato lo porta la testa, abbassato le spalle
  for (let j = 0; j < PESI.length; j++) {
    const Q = j === 1 && su ? TESTA : PESI[j], x = Q[1], y = Q[2], z = Q[3], w = Q[4], z2 = Q[5], max = Q[6], aria = Q[7], sente = Q[8], b = o + I[Q[0]] * 12, m = s.m, k = j * 12, c = o + (ORLO + j) * 4
    for (let a = 0; a < 3; a++) {
      const p = D[b + a * 4] * x + D[b + a * 4 + 1] * y + D[b + a * 4 + 2] * z + D[b + a * 4 + 3], v0 = m[k + 3 + a]; let v = fermo ? 0 : (p - m[k + a]) / dt; if (Math.abs(v) > 12 || j === 1 && s.cambia) v = v0; m[k + a] = p; m[k + 3 + a] = v; if (fermo) { m[k + 6 + a] = m[k + 9 + a] = 0; D[c + a] = 0; continue }
      const acc = Math.max(-45, Math.min(45, (v - v0) / dt)); if (j === 1) scossa += acc * acc; const spinta = aria * (a === 0 ? ax : a === 1 ? ay * .4 : az); let d = m[k + 6 + a], u = m[k + 9 + a]
      for (let i = 0; i < n; i++) { u += (-acc * sente + spinta - w * w * d - 2 * z2 * w * u) * h; d += u * h } m[k + 6 + a] = d; m[k + 9 + a] = u; D[c + a] = max * Math.tanh(d / max) // vicino alla corsa massima rallenta, non sbatte
    }
  }
  // chi si gira di scatto: l'orlo arriva dopo
  const b = o + I.Pelvis * 12, giro = Math.atan2(D[b + 2], D[b + 10]); let dg = giro - s.g; dg -= Math.round(dg / (2 * Math.PI)) * 2 * Math.PI; const vg = fermo ? 0 : dg / dt, acc = Math.max(-60, Math.min(60, (vg - s.vg) / Math.max(dt, .004))); s.g = giro; s.vg = vg
  s.cambia = false
  { // la testa si gira dentro al cappuccio: la tela arriva dopo, e un po' resta con le spalle
    const c = o + I.Head * 12, e = o + I.Spine2 * 12, gT = Math.atan2(D[c + 2], D[c + 10]); let k = gT - (s.gT ?? gT), torta = gT - Math.atan2(D[e + 2], D[e + 10]); k -= Math.round(k / (2 * Math.PI)) * 2 * Math.PI; torta -= Math.round(torta / (2 * Math.PI)) * 2 * Math.PI; const vT = fermo ? 0 : k / dt, aT = Math.max(-70, Math.min(70, (vT - (s.vT ?? 0)) / Math.max(dt, .004))); s.gT = gT; s.vT = vT; s.rT ??= 0; s.uT ??= 0
    if (fermo) s.rT = s.uT = 0; else for (let i = 0; i < n; i++) { s.uT += (-aT * .55 - 190 * s.rT - 8.5 * s.uT) * h; s.rT += s.uT * h } D[o + (ORLO + 1) * 4 + 3] = .36 * Math.tanh((s.rT - .16 * torta) / .36)
    D[o + 886] = deposita(s, fermo ? 0 : Math.sqrt(scossa) + .10 * Math.abs(aT), Math.hypot(ax, ay, az), fermo ? 0 : dt, nuovo)
  }
  if (fermo) s.r = s.vr = 0; else { for (let i = 0; i < n; i++) { s.vr += (-acc * .6 - 150 * s.r - 4.6 * s.vr) * h; s.r += s.vr * h } } D[o + ORLO * 4 + 3] = .32 * Math.tanh(s.r / .32); return s
}
/** Nel vertice, dopo le pieghe. Vuole capoBase(), cella(), osso(), nostro(), vento, ora, chi. */
export const ORLI = /* glsl */`
void orla(vec4 a, vec4 b, vec4 c, inout vec3 nn, inout vec3 t){
  if (chi.w > 63.5 || dot(a, a) < 1e-9) return; float tipo = mod(chi.w + .1, 32.) - .1, z = floor(chi.z + .5), strato = z > 254.5 ? 9. : capoBase(mod(z, 16.)), w = 0., dentro = .004, giro = 0., onda = 1.; bool testa = false; vec4 m; float x = abs(position.x), y = position.y;
#ifndef SNELLA
${PERSONALE}
#endif
  // Zip, linguette e tasche condividono il movimento del pannello.
  if (strato == 13. && ((chi.x >= 15. && chi.x < 20.) || chi.x >= 64.)) strato = 0.;
  bool guscio = strato < .5 && ((chi.x >= 15. && chi.x < 20.) || chi.x >= 64.);
#ifndef SNELLA
${MANICHE_FAMIGLIA}
#endif
  bool calzone = strato == 3. && chi.x >= 25. && chi.x < 30.;
  if (strato < 2.5) {
#ifndef SNELLA
${MOTO_PISTA}
#endif
    if (x > .34 || y > 1.06) return;
    w = 1. - smoothstep(.80, 1.06, y);
    w *= w * (strato < .5 ? 1. : strato < 1.5 ? .6 : .55);
    m = cella(216); giro = m.w;
    if (guscio) {
      // Il bordo abbraccia il bacino. Davanti risale con la coscia,
      // dietro il lembo è più lungo. Al centro della zip pesa ogni anca.
      float lato = smoothstep(-.072,.072,position.x);
      float angolo = mix(cella(213).w,cella(212).w,lato);
      float piega = smoothstep(.16,1.56,angolo);
      float fronte = smoothstep(-.038,.106,position.z);
      float bordo = 1. - smoothstep(.795,1.045,y);
      float alza = piega * fronte;
      float coda = 1. - smoothstep(-.116,.035,position.z);
      vec3 p = position;
      p.x *= 1. + bordo * (.021 + .033 * piega);
      p.y += bordo * (.077 * alza - .014 * coda - .007);
      p.z += bordo * (.039 * alza + .008 * fronte + .002 * coda);
      // Il bacino porta l'elastico. Verso il petto si torna alla posa
      // originale, così la cerniera e gli inserti seguono la stessa curva.
      vec3 bacino = dalBacino(p);
      t = mix(t,bacino,bordo * (.29 + .31 * piega + .32 * fronte));
#ifndef SNELLA
${FAMIGLIA}
#endif
      w *= .40; giro *= .52; onda = .58; dentro = .002;
    }
  }
  else if (strato < 3.5) {
    if (y > .46) {
      // Tenere la cintura sul bacino quando la coscia sale. Il pannello
      // scorre sotto la giacca senza trascinare il ginocchio o il sedere.
      if (calzone && y > .57 && position.z > -.06) {
        float piega = smoothstep(.18,1.35,cella(position.x < 0. ? 213 : 212).w);
        float k = piega * smoothstep(.57,.85,y) * smoothstep(-.06,.105,position.z);
        vec3 cintura = position;
        cintura.xz *= .94;
        t = mix(t,dalBacino(cintura),.54*k);
      }
      return;
    }
    w = 1. - smoothstep(.10,.36,y);
    w *= w; m = cella(position.x < 0. ? 219 : 218);
    if (calzone) {
      // Le ghette restano serrate sullo scarpone. Il tessuto libero
      // sopra al gambetto segue l'inerzia di ciascuna gamba.
      w = .52 * smoothstep(.142,.224,y) * (1. - smoothstep(.245,.46,y));
      dentro = .002; onda = .57;
    }
  }
  else if (strato > 4.5 && strato < 5.5) { if (y > .96 || x > .5) return; w = smoothstep(.96, .46, y); w *= w * 2.3; m = cella(216); giro = m.w * .7; dentro = .03; onda = 1.8; }
  else if (strato > 6.5 && strato < 7.5 && chi.x > 44.5 && chi.x < 49.5) { float su = cella(221).x, s = clamp((uvp.x - ${U0}) / ${LARGO}, 0., 1.), q = clamp((uvp.y - ${V0}) / ${FONDO}, 0., 1.); m = cella(217); // alzato: il bordo sbatte, la nuca si gonfia, al colletto è cucito
    w = mix(smoothstep(-.03, -.17, position.z), (.16 + .60 * smoothstep(.34, 0., q) + .42 * smoothstep(.22, .55, q)) * smoothstep(1., .72, q) * sin(3.14159 * s), su); if (su > .5) giro = m.w * smoothstep(1., .6, q); onda = mix(.35, 1.05, su); dentro = mix(.008, .0035, su); testa = su > .5; }
  else return;
  // la fodera del cappuccio guarda dall'altra parte, ma al vento va dove va il fuori: coi versi opposti lo attraversava
  float verso = strato > 6.5 && strato < 7.5 && chi.x > 44.5 && chi.x < 49.5 && mod(floor(chi.x + .5), 5.) > .5 ? -1. : 1.;
  if (w < .002) return; vec3 n = normalize(nn) * verso, aria = nostro(vento) + cella(207).xyz, r = t - (testa ? osso(13, int(chi.y + .5), vec3(0., 1.6, 0.)) : dalBacino(vec3(0., .9, 0.))); float f = min(length(aria), 16.), an = strato > 2.5 && strato < 3.5 ? atan(x - .11, position.z) : atan(position.x, position.z);
  vec3 d = m.xyz * w * vec3(1., .5, 1.) + giro * min(w, 1.) * vec3(r.z, 0., -r.x) + aria * w * .0007;
  // al vento l'orlo sbatte: due onde che corrono intorno
  float e = w * onda * min(.0095, .0004 + f * .00085), p1 = an * 4. + ora * (3. + f * .75) + chi.y * 1.7, p2 = an * 7. - ora * (4.5 + f * 1.1) + chi.y, h = e * (sin(p1) + .55 * sin(p2)), dh = e * (4. * cos(p1) + 3.85 * cos(p2));
  if (guscio || calzone) {
    // Componente radiale comune a fodera e faccia esterna. Usare le
    // normali opposte dei due strati qui aprirebbe la cucitura.
    vec3 locale = vec3(position.x - (calzone ? sign(position.x)*.11 : 0.),0.,position.z);
    vec3 radiale = normalize(vec3(dot(a.xyz,locale),dot(b.xyz,locale),dot(c.xyz,locale)) + 1e-7);
    d *= min(1., (calzone ? .009 : .014) / max(length(d),.00001));
    t += d + radiale * max(h, -dentro - dot(d,radiale));
    vec3 tang = vec3(cos(an),0.,-sin(an));
    nn = normalize(n - vec3(dot(a.xyz,tang),dot(b.xyz,tang),dot(c.xyz,tang)) * dh / (calzone ? .09 : .18));
    return;
  }
  float dn = dot(d, n); t += d - n * dn + n * max(dn + h, -dentro); vec3 g = vec3(cos(an), 0., -sin(an)); nn = verso * normalize(n - vec3(dot(a.xyz, g), dot(b.xyz, g), dot(c.xyz, g)) * dh / (strato > 2.5 && strato < 3.5 ? .09 : .18)); }
`
