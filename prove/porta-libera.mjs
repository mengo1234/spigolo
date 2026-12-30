// Una porta che nessuno sta usando: con quella fissa si finiva su quella di un'altra chat.
import { createServer } from 'node:net'
export const portaLibera = () => new Promise((si, no) => { const s = createServer(); s.once('error', no); s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => si(String(port))) }) })
