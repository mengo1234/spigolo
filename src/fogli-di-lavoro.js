// Una foto scattata una volta sola (gli alberi lontani, i rametti) si disegna su un foglio a quattro campioni con la sua profondità, poi si copia nell'immagine vera.
// Il foglio dopo non serve più, ma three.js lo tiene finché vive l'immagine: erano quasi 700 MB di memoria della scheda, e quando finisce il gioco si ferma per secondi.
//   posa(r, rt)  dopo l'ultimo scatto: butta il foglio e tiene l'immagine. Su rt non si disegna più.
export function posa(r, rt) {
  const g = r.getContext(), P = r.properties.get(rt); if (!P.__webglFramebuffer) return
  if (r.getRenderTarget() === rt) r.setRenderTarget(null)
  for (const q of [].concat(P.__webglColorRenderbuffer ?? [], P.__webglDepthRenderbuffer ?? [], P.__webglDepthbuffer ?? [])) g.deleteRenderbuffer(q)
  if (P.__webglMultisampledFramebuffer) g.deleteFramebuffer(P.__webglMultisampledFramebuffer)
  delete P.__webglColorRenderbuffer; delete P.__webglDepthRenderbuffer; delete P.__webglDepthbuffer; delete P.__webglMultisampledFramebuffer
}
