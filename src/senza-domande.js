// Dopo r.resetState() three.js non ricorda più come si leggono le immagini, e al primo aggiornamento a pezzi di una trama (le pose della gente, a ogni fotogramma) lo domanda alla scheda.
// Una domanda aspetta che la scheda finisca quello che ha in coda: in paese, sul telefono, 27 ms a fotogramma. L'azzeramento quei valori li ha appena messi a zero: si riscrivono, e nessuno domanda più.
export function senzaDomande(r) {
  const gl = r.getContext(), azzera = r.resetState.bind(r), NOMI = [gl.UNPACK_ROW_LENGTH, gl.UNPACK_IMAGE_HEIGHT, gl.UNPACK_SKIP_PIXELS, gl.UNPACK_SKIP_ROWS, gl.UNPACK_SKIP_IMAGES]
  const noti = () => { for (const k of NOMI) r.state.pixelStorei(k, 0) }
  r.resetState = () => { azzera(); noti() }; noti()
}
