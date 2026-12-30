// La giacca da sci com'è cascata davvero: cinque pose simulate in Blender coi nostri corpi (braccia giù, alzate, conserte, seduti, in curva), qui solo la differenza con la stoffa di sempre.
// Le mappe (public/gente/giacca-pose.bin, le fa strumenti/gente/giacca/mappe.py) avvolgono il busto e le due maniche; ogni persona dice quanto somiglia a ciascuna posa e la stoffa ci si avvicina.
// Fuori da quelle pose resta la giacca di prima. Vale solo da vicino e a mezza distanza, e solo per chi ha la giacca addosso (posa.giacca).
import * as THREE from 'three'
const W = 64, H = 48, POSE = 5, SCALA = .20
export const CASELLE_PIEGA = 224 /* 224 pose viste dal braccio destro, 225 dal sinistro, 226: la quinta posa dei due, e se la giacca c'è; da 227 braccio e avambraccio destri, poi sinistri, senza la loro torsione */
/** Braccio e avambraccio di ogni posa visti dal petto, destra e sinistra: li stampa mappe.py. */
const CAMPIONI = [
  [[-.173, -.985, -.02, -.061, -.968, .242], [.173, -.985, -.02, .061, -.968, .242]],
  [[-.629, .771, .101, -.051, .994, .101], [.629, .771, .101, .051, .994, .101]],
  [[-.034, -.635, .772, .928, .1, .359], [.039, -.771, .636, -.914, .197, .354]],
  [[-.421, -.082, .903, -.1, .531, .842], [.421, -.082, .903, .1, .531, .842]],
  [[-.16, -.72, .675, .12, .041, .992], [.16, -.72, .675, -.12, .041, .992]]]
const F = new Float32Array(6), P = new Float32Array(POSE), LARGO = 1 / (2 * .46 * .46)
/** Quanto le braccia di adesso somigliano a ogni posa. D = la tabella delle ossa, o = dove comincia la riga. */
export function pesaPose(r, D, o, I, addosso) {
  const c = o + CASELLE_PIEGA * 4; if (!addosso) { D[c + 10] = 0; return } const b = o + I.Spine2 * 12, k = Math.hypot(D[b], D[b + 1], D[b + 2]) || 1
  for (let l = 0; l < 2; l++) {
    const A = l ? I.L_UpperArm : I.R_UpperArm, B = l ? I.L_Forearm : I.R_Forearm, M = l ? I.L_Hand : I.R_Hand
    for (let q = 0; q < 2; q++) { const da = (q ? B : A) * 3, a = (q ? M : B) * 3, m = o + (q ? B : A) * 12, x = r[a] - r[da], y = r[a + 1] - r[da + 1], z = r[a + 2] - r[da + 2], n = 1 / ((Math.hypot(x, y, z) || 1) * k * k), X = D[m] * x + D[m + 1] * y + D[m + 2] * z, Y = D[m + 4] * x + D[m + 5] * y + D[m + 6] * z, Z = D[m + 8] * x + D[m + 9] * y + D[m + 10] * z
      const vx = F[q * 3] = (D[b] * X + D[b + 4] * Y + D[b + 8] * Z) * n, vy = F[q * 3 + 1] = (D[b + 1] * X + D[b + 5] * Y + D[b + 9] * Z) * n, vz = F[q * 3 + 2] = (D[b + 2] * X + D[b + 6] * Y + D[b + 10] * Z) * n
      // petto × la rotazione più corta che porta l'osso dal riposo a qui: come l'osso, ma mai avvitata su sé stessa
      const u = 1 / (Math.hypot(x, y, z) || 1), ux = x * u, uy = y * u, uz = z * u, wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx, co = ux * vx + uy * vy + uz * vz, h = 1 / Math.max(.02, 1 + co), e = c + 12 + (l * 2 + q) * 12
      const q0 = co + h * wx * wx, q1 = h * wx * wy - wz, q2 = h * wx * wz + wy, q3 = h * wx * wy + wz, q4 = co + h * wy * wy, q5 = h * wy * wz - wx, q6 = h * wx * wz - wy, q7 = h * wy * wz + wx, q8 = co + h * wz * wz, rx = r[da], ry = r[da + 1], rz = r[da + 2]
      for (let i = 0; i < 3; i++) { const g = b + i * 4, f = e + i * 4, s = m + i * 4, A0 = D[f] = D[g] * q0 + D[g + 1] * q3 + D[g + 2] * q6, A1 = D[f + 1] = D[g] * q1 + D[g + 1] * q4 + D[g + 2] * q7, A2 = D[f + 2] = D[g] * q2 + D[g + 1] * q5 + D[g + 2] * q8; D[f + 3] = (D[s] - A0) * rx + (D[s + 1] - A1) * ry + (D[s + 2] - A2) * rz + D[s + 3] } }
    let s = 0; for (let p = 0; p < POSE; p++) { const Q = CAMPIONI[p][l]; let d = 0; for (let j = 0; j < 6; j++) { const e = F[j] - Q[j]; d += e * e * (j < 3 ? 1 : .55) } s += P[p] = Math.exp(-d * LARGO) } const n = 1 / Math.max(1, s)
    for (let p = 0; p < 4; p++) D[c + l * 4 + p] = P[p] * n; D[c + 8 + l] = P[4] * n
  }
  D[c + 10] = 1
}
const vuota = () => Object.assign(new THREE.DataArrayTexture(new Uint8Array([128, 128, 128, 255]), 1, 1, 1), { needsUpdate: true })
export const uPieghe = { giaccaT: { value: vuota() } }
/** Le mappe dal file: 5 pose × (busto, destra, sinistra) × righe × colonne × 6 numeri. Finché non arrivano la giacca è quella di sempre. */
export async function caricaPieghe(dove) {
  const q = new Int8Array(await (await fetch(dove + 'giacca-pose.bin')).arrayBuffer()), N = W * H; if (q.length !== POSE * 3 * N * 6) throw new Error('giacca-pose.bin non torna'); const u = new Uint8Array(POSE * 3 * 2 * N * 4)
  for (let s = 0; s < POSE * 3; s++) for (let i = 0; i < N; i++) for (let v = 0; v < 2; v++) { const a = (s * N + i) * 6 + v * 3, b = ((s * 2 + v) * N + i) * 4; for (let j = 0; j < 3; j++) u[b + j] = q[a + j] + 128; u[b + 3] = 255 }
  const t = new THREE.DataArrayTexture(u, W, H, POSE * 3 * 2); t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; uPieghe.giaccaT.value.dispose(); uPieghe.giaccaT.value = t
}
/** Nel disegno, dopo la posa: p = il punto a riposo, t = il punto in posa, nn = il suo diritto. Anche il cappuccio giù ci passa, se no la schiena gli andrebbe addosso. */
export const PIEGA = /* glsl */`
uniform mediump sampler2DArray giaccaT;
void piega(vec3 p, inout vec3 t, inout vec3 nn){
  if (chi.w > 63.5 || chi.x < 14.5 || chi.x > 19.5 && (chi.x < 44.5 || chi.x > 49.5) || p.y > 1.52) return; vec4 su = cella(${CASELLE_PIEGA + 2}); if (su.z < .5 || textureSize(giaccaT, 0).x < 2) return;
  bool capp = chi.x > 44.5; float ax = abs(p.x), lm = (ax - .21) * .695 - (p.y - 1.428) * .703, pd = (ax - .21) * .703 + (p.y - 1.428) * .695, man = capp ? 0. : smoothstep(-.02, .07, lm) * smoothstep(-.16, -.11, pd), v = (lm + .08) / .72; int y = int(chi.y + .5); bool de = p.x < 0.;
  vec4 D = cella(${CASELLE_PIEGA}), S = cella(${CASELLE_PIEGA + 1}), a = de ? D : S; float a5 = de ? su.x : su.y, m = smoothstep(-.10, .10, p.x); vec4 b = mix(D, S, m); float b5 = mix(su.x, su.y, m); vec3 db = vec3(0.), nb = vec3(0.), dm = vec3(0.), nm = vec3(0.);
  vec2 ub = vec2(atan(p.x, p.z) * .15915494 + .5, (p.y + smoothstep(1.28, 1.44, p.y) * (.24 - ax) * .9 - .78) / .92); float strato = de ? 1. : 2., gom = smoothstep(.42, .58, v); vec2 um = vec2(0., v); vec4 o0 = vec4(0.), o1 = vec4(0.), o2 = vec4(0.);
  if (man > .005) { int os = de ? 227 : 233; vec4 a0 = cella(os), a1 = cella(os + 1), a2 = cella(os + 2), c0 = cella(os + 3), c1 = cella(os + 4), c2 = cella(os + 5); float k2 = max(dot(a0.xyz, a0.xyz), 1e-6); vec3 h = t - vec3(a0.w, a1.w, a2.w), g = t - vec3(c0.w, c1.w, c2.w);
    vec3 f = mix(a0.xyz * h.x + a1.xyz * h.y + a2.xyz * h.z, c0.xyz * g.x + c1.xyz * g.y + c2.xyz * g.z, gom) / k2; um.x = atan((abs(f.x) - .21) * .703 + (f.y - 1.428) * .695, f.z + .02) * .15915494 + .5; /* il punto riportato a riposo senza torsione: dice da che parte della manica sta davvero */ o0 = mix(a0, c0, gom); o1 = mix(a1, c1, gom); o2 = mix(a2, c2, gom); }
  for (int k = 0; k < ${POSE}; k++) { float w = k < 4 ? b[k] : b5, e = k < 4 ? a[k] : a5, l = float(k) * 6.;
    if (man < .995 && w > .02) { db += w * (textureLod(giaccaT, vec3(ub, l), 0.).xyz * 255. - 128.); nb += w * (textureLod(giaccaT, vec3(ub, l + 1.), 0.).xyz * 255. - 128.); }
    if (man > .005 && e > .02) { dm += e * (textureLod(giaccaT, vec3(um, l + strato * 2.), 0.).xyz * 255. - 128.); nm += e * (textureLod(giaccaT, vec3(um, l + strato * 2. + 1.), 0.).xyz * 255. - 128.); } }
  db *= (1. - man) * ${(SCALA / 127).toFixed(7)}; nb *= (1. - man) * ${(2 / 127).toFixed(7)};
  vec4 B0 = texelFetch(ossaT, ivec2(33, y), 0), B1 = texelFetch(ossaT, ivec2(34, y), 0), B2 = texelFetch(ossaT, ivec2(35, y), 0);
  man *= 1. - smoothstep(.40, .54, v); /* sotto il gomito resta la manica di sempre: a braccio piegato quella simulata faceva punte */ dm *= man * ${(SCALA / 127).toFixed(7)}; nm *= man * ${(2 / 127).toFixed(7)};
  t += vec3(dot(B0.xyz, db) + dot(o0.xyz, dm), dot(B1.xyz, db) + dot(o1.xyz, dm), dot(B2.xyz, db) + dot(o2.xyz, dm)); if (capp) return;
  float lu = max(length(nn), 1e-5), kk = 1. / max(length(B0.xyz), 1e-4); vec3 q = nn / lu + kk * vec3(dot(B0.xyz, nb) + dot(o0.xyz, nm), dot(B1.xyz, nb) + dot(o1.xyz, nm), dot(B2.xyz, nb) + dot(o2.xyz, nm)); float lq = length(q); if (lq > .15) nn = q / lq * lu; }
`
