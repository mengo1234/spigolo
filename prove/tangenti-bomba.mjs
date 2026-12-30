// Numeri che sulla scheda diventano «non numeri»: normali e direzioni dei peli lunghe zero, o vertici rotti, su tutto quello che ha addosso Bomba. Senza grafica: node prove/tangenti-bomba.mjs
import * as T from 'three'
T.TextureLoader.prototype.loadAsync = async () => { const t = new T.Texture(); t.image = { width: 8, height: 8 }; return t }
await import('./giocatore-nodo.mjs')
const { Sciatore, posaIdeale } = await import('../src/sciatore.js'), { VisoBomba } = await import('../src/viso-bomba.js'), tu = new Sciatore('tu'); await tu.pronto; await VisoBomba.nasce(tu); tu.applica({ ...posaIdeale(0), rotta: 0 }); let male = 0
tu.gruppo.traverse((m) => { if (!m.isMesh) return; const A = m.geometry.attributes, I = m.geometry.index, chi = `${m.name || (m.userData.zaino ? 'zaino' : m.userData.tuta ? 'tuta' : '?')}/${m.material.name || m.material.type}`, usati = I ? new Set(I.array) : null, n = A.position?.count ?? 0
  for (const k in A) { let rotti = 0; for (const x of A[k].array ?? []) if (!Number.isFinite(x)) rotti++; if (rotti) { male++; console.log('  NO', chi, k, rotti, 'non numeri') } }
  for (const k of ['normal', 'tan3', 'giuN']) if (A[k] && (k !== 'tan3' || /capelli|barba|ciglio|ciglia/.test(m.name))) { let zero = 0; for (let i = 0; i < n; i++) if ((!usati || usati.has(i)) && Math.hypot(A[k].getX(i), A[k].getY(i), A[k].getZ(i)) < 1e-3) zero++; if (zero) { if (m.visible) male++; console.log(m.visible ? '  NO' : '  (nascosto)', chi, k, zero, 'lunghi zero su', n) }
    // lungo un triangolo due direzioni opposte passano per zero a metà strada
    if (I && m.visible) { let op = 0; const v = (i) => new T.Vector3().fromBufferAttribute(A[k], i); for (let i = 0; i < I.count; i += 3) { const [a, b, c] = [0, 1, 2].map((e) => v(I.getX(i + e))); if (a.dot(b) < -.98 * a.length() * b.length() || b.dot(c) < -.98 * b.length() * c.length() || a.dot(c) < -.98 * a.length() * c.length()) op++ } if (op) console.log('  opposti', chi, k, op, 'triangoli') } } })
console.log(male ? `non passa: ${male}` : 'passa'); process.exit(male ? 1 : 0)
