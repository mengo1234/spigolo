// Solo per provare su un PC dove la scrittura del browser cade: node --import ./prove/muto.mjs prove/<prova>.mjs
// Spegne le scritte disegnate sulle insegne (canvas); tutto il resto del gioco è quello vero. Le scritte dello schermo restano.
import puppeteer from 'puppeteer-core'
const lancia = puppeteer.launch.bind(puppeteer)
const spegni = () => { for (const C of [CanvasRenderingContext2D, OffscreenCanvasRenderingContext2D]) { const P = C.prototype; P.fillText = P.strokeText = function () {}; P.measureText = function (t) { const n = +(/(\d+(?:\.\d+)?)px/.exec(this.font)?.[1] ?? 10), w = String(t).length * n * 0.5; return { width: w, actualBoundingBoxLeft: 0, actualBoundingBoxRight: w, actualBoundingBoxAscent: n * 0.72, actualBoundingBoxDescent: n * 0.2, fontBoundingBoxAscent: n * 0.9, fontBoundingBoxDescent: n * 0.25 } } } }
puppeteer.launch = async (...a) => { const b = await lancia(...a), nuova = b.newPage.bind(b); b.newPage = async (...q) => { const p = await nuova(...q); await p.evaluateOnNewDocument(spegni); return p }; return b }
