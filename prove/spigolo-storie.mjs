// Le quattro storie personali viste in partita: i momenti forti, il segno rosso «ti guarda» e tutto quello che ogni scelta lascia sulla montagna.
// PORTA=5410 USCITE=cartella [SCENE=a,b,testi] node prove/spigolo-storie.mjs dopo   Le scene e la macchina sono in spigolo-trama.mjs.
process.env.STORIE = '1'; await import('./spigolo-trama.mjs')
