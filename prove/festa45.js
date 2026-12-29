// Leve per capire il limite della festa: quanto resta togliendo la gente, o solo la sua ombra. Servono solo a misurare, non sono proposte.
globalThis.__altre ??= []; globalThis.__altre.push((S) => {
  const corpi = (l) => S.ap.persone.gruppi.filter((g) => g.pronto).flatMap((g) => [...(l < 2 ? g.gente.map((p) => p.maglie[l]) : [g.maglia[l]])]).filter((o) => o?.visible)
  const tutti = () => [0, 1, 2, 3].flatMap(corpi), via = (L, k) => () => { const v = L(); for (const o of v) o[k] = false; return () => { for (const o of v) o[k] = true } }, conOmbra = (L) => () => L().filter((o) => o.castShadow)
  return { 'senza i corpi': via(tutti, 'visible'), 'corpi senza ombra': via(conOmbra(tutti), 'castShadow'), 'senza i vicini': via(() => corpi(0), 'visible'), 'senza i medi': via(() => corpi(1), 'visible'), 'senza la folla': via(() => [...corpi(2), ...corpi(3)], 'visible') }
})
globalThis.__leveNuove = (S) => Object.assign({}, ...globalThis.__altre.map((f) => f(S)))
