"""I testi della radio della valle, scritti da noi. python strumenti/testi-radio.py  scrive strumenti/battute-radio.json per strumenti/timbri.py incidi.

Chi parla: Vera (timbro speaker) legge notizie, ora e neve per tutte e tre; Otto conduce Quota Notte; Duccio (timbro samuel) conduce Garage Giovo; Marta dà la voce alla
Valquieta, un'azienda inventata. Quattro timbri già del gioco, niente voci della storia.
Le chiavi (dove) sono quelle che cerca src/radio.js: stessa chiave su più righe = varianti.
"""
import json
from pathlib import Path

ORE = {7: 'Sono le sette. Chi è già sveglio batte la neve, o la aspetta.', 8: 'Sono le otto. Aprono gli impianti.', 9: 'Sono le nove. La neve è ancora liscia, ma non dura.', 10: 'Sono le dieci.', 11: 'Sono le undici. In cima c’è già qualcuno che pensa al pranzo.',
       12: 'Mezzogiorno. Si sente anche dal campanile.', 13: 'È l’una. Ai rifugi si aspetta il tavolo.', 14: 'Sono le due.', 15: 'Sono le tre. Le gambe sono stanche: ascoltatele.', 16: 'Sono le quattro. Fra poco le ultime salite.',
       17: 'Sono le cinque. In quota resta solo il vento.', 18: 'Sono le sei. Gli impianti sono fermi, le cucine no.', 19: 'Sono le sette di sera.', 20: 'Sono le otto di sera. Escono i gatti delle nevi: lasciate loro la pista.'}
R = []


def d(chi, dove, *testi, umore=None):
    for t in testi:
        u, t = t if isinstance(t, tuple) else (umore, t)
        R.append({'chi': chi, 'testo': t, 'lingua': 'it', 'umore': u, 'dove': dove})


V = 'speaker'
d(V, 'valle-ciao', 'Radio Valle, buongiorno. Io sono Vera, e oggi non ho ancora litigato con nessuno.', 'State ascoltando Radio Valle, la radio che si sente anche dietro la montagna. Quasi sempre.', 'Radio Valle. Qui Vera. Il caffè è finito, la musica no.', umore='felice')
d(V, 'valle-chiacchiera', 'Mi scrivono dal paese che la fontana non si ghiaccia più. Mi scrivono anche che era il trattore. Indaghiamo.',
  'Una signora chiede chi suona la fisarmonica alle tre di notte. Signora, lo chiediamo tutti.',
  'È stato trovato un guanto sinistro in seggiovia. È il quarto, sempre sinistro. Qualcuno, in valle, ha due mani destre.',
  'Un ascoltatore dice che ieri ho sbagliato le previsioni. Non è vero. Ha sbagliato il tempo.',
  'Consiglio del giorno: se il cartello dice pista chiusa, non è un’opinione.', umore='sornione')
d(V, 'notizie-sigla', 'Notizie dalla valle.', 'Interrompiamo la musica: notizie dalla valle.', umore='serio')
for h, t in ORE.items():
    d(V, f'ora-{h}', t)
d(V, 'neve-dura', 'La neve: dura e veloce, soprattutto all’ombra. Lamine affilate e distanza.', 'Bollettino della neve. Fondo compatto, tratti ghiacciati in quota. Chi frena tardi, frena sugli altri.')
d(V, 'neve-molle', 'La neve: il sole l’ha appesantita. In basso è bagnata e tiene gli sci. Curve larghe, e gambe morbide.', 'Bollettino della neve. Nel pomeriggio diventa pesante. Attenti sotto i pendii ripidi: l’acqua la fa scivolare.')
d(V, 'neve-fresca', 'La neve: tanta, nuova, e leggera. Bella da guardare. Fuori pista, guardatela e basta.', 'Bollettino della neve. È scesa neve fresca e il vento l’ha spostata. Dove sembra più bella, spesso è più pericolosa.')
d(V, 'tempo-sereno', 'Il tempo: sereno, e si vede lontano. Occhiali, crema, e niente scuse.', 'Cielo pulito su tutta la valle. In cima si vede fino a dove volete.')
d(V, 'tempo-variabile', 'Il tempo: un po’ di nuvole, un po’ di sole. Fanno a turno.', 'Nuvole sparse. Il sole c’è, ma va e viene come i clienti al banco.')
d(V, 'tempo-velato', 'Il tempo: cielo velato. Il sole sembra dietro una tenda.')
d(V, 'tempo-coperto', 'Il tempo: coperto. La luce è piatta e le gobbe non si vedono. Andate piano.', 'Cielo grigio e basso. Se guardate a ponente, capite dove andiamo a finire.')
d(V, 'tempo-nevicata', 'Il tempo: nevica. Fari accesi in auto, e occhi aperti in pista.', 'Sta nevicando su tutta la valle. Le strade sono bianche: chi può, resti dov’è.')
d(V, 'tempo-bufera', 'Il tempo: bufera in quota. Se siete in un rifugio, siete nel posto giusto. Restateci.', 'Bufera. In cresta non si vede la punta degli sci. Chi è in alto si ripari, chi è in basso non salga.', umore='serio')
d(V, 'tempo-nebbia', 'Il tempo: nebbia. Seguite i paletti e non fidatevi della memoria.')
d(V, 'tempo-schiarita', 'Il tempo: schiarisce. La valle è coperta, e sopra c’è il sole.', 'La perturbazione è passata. Sopra le nuvole la neve è intatta, e silenziosa.', umore='felice')
# i fatti: prudenti, senza nomi e senza accuse
d(V, 'fatto-valanga', 'Una valanga si è staccata poco fa nella zona alta. Il soccorso sta controllando. Non andate a guardare.', 'Ci segnalano una valanga in quota. Non sappiamo ancora se c’erano persone. Tenete libere le piste per i soccorsi.', umore='serio')
d(V, 'fatto-fronte', 'Arriva una perturbazione da ponente. Chi è in alto cominci a scendere adesso, non fra mezz’ora.', 'Attenzione: da ponente arriva la bufera. In quota il vento sta già girando.', umore='serio')
d(V, 'fatto-chiuso', 'Per il vento si ferma una seggiovia in quota. Chi è già sopra scende, gli altri aspettano.', 'Impianti: una linea alta è chiusa per vento. Non è un capriccio, è il vento.')
d(V, 'fatto-riaperto', 'Riapre la seggiovia che era ferma per il vento. La coda, invece, non si è mai fermata.')
d(V, 'fatto-auto', 'Un’auto è stata portata via in valle. Il proprietario sta bene ed è a piedi. Se la vedete, non inseguitela: chiamate i carabinieri.', 'Furto d’auto in valle. I testimoni raccontano tre versioni diverse, e in tutte l’auto non c’è più.', umore='serio')
d(V, 'fatto-furto', 'Segnalato un furto in valle. I carabinieri raccolgono testimonianze. Chi ha preso per sbaglio la cosa di un altro, può ancora riportarla.')
d(V, 'fatto-caccia', 'I carabinieri stanno cercando una persona sulle piste. Se vedete i lampeggianti, fatevi da parte.', 'Movimento di pattuglie in quota. Non sappiamo il perché, e quindi non lo inventiamo.', umore='serio')
d(V, 'fatto-preso', 'La persona che i carabinieri cercavano è stata fermata. Nessun altro commento: ci sarà tempo.')
d(V, 'fatto-spari', 'Diversi ascoltatori dicono di aver sentito degli spari. I carabinieri verificano. State lontani e non girate video.', umore='serio')
d(V, 'fatto-botto', 'Quel boato l’abbiamo sentito anche noi, e qui è caduto un quadro. I carabinieri stanno andando a vedere.')
d(V, 'fatto-ferito', 'Uno scontro sulla neve, una persona soccorsa. Rallentate dove c’è gente. Vale anche per chi è bravo.', umore='serio')
d(V, 'fatto-soccorso', 'Una persona ferita è stata soccorsa in pista da uno sciatore di passaggio, che poi se n’è andato. Se ci ascolti: grazie.', 'Bella notizia: qualcuno si è fermato ad aiutare. Ha aspettato i soccorsi ed è ripartito senza dire il nome.', umore='felice')
d(V, 'fatto-gara', 'Sfida vinta in pista, davanti a testimoni attendibili. Più o meno attendibili.', 'Ci raccontano di un arrivo al limite e di un avversario che chiede la rivincita. La valle prende posizione.', umore='felice')
d(V, 'fatto-yeti', 'Tre persone dicono di aver visto lo yeti. Una era sobria. Noi, per ora, diciamo: animale non identificato.', umore='sornione')
d(V, 'fatto-lupi', 'Avvistati dei lupi al limite del bosco. Non cercano voi. Voi non cercate loro.')
d(V, 'fatto-lago', 'Il ghiaccio del lago ha ceduto e qualcosa è finito in acqua. Sul lago non si va, nemmeno se sembra spesso.', umore='serio')
d(V, 'fatto-impresa', 'In paese si parla di qualcuno che ha portato a termine un lavoro difficile, e non se n’è vantato. Lo facciamo noi.', umore='felice')
d(V, 'coda-arancione', 'Chi c’era parla di qualcuno in giacca arancione. Di giacche arancioni, in valle, ce ne sono quaranta.', umore='sornione')
d(V, 'coda-dubbio', 'Sulla persona vista sul posto le descrizioni non concordano. Restiamo prudenti.', 'Nomi non ne abbiamo. E se li avessimo, prima controlleremmo.')
O = 'otto'
d(O, 'notte-ciao', 'Quota Notte. Qui Otto. Parlo poco.', 'Siete su Quota Notte. Se siete arrivati fin qui, non avete fretta.', 'Quota Notte. Duemila metri, una lampada accesa, un disco.')
d(O, 'notte-chiacchiera', 'Fuori c’è silenzio. Io non lo rovino. Lo accompagno.',
  'Mio padre diceva: la neve non fa rumore perché ascolta. Poi si addormentava.',
  'Un ascoltatore mi ha chiesto di sorridere di più. Lo sto facendo adesso.',
  'Il prossimo pezzo non ha parole. Non ne aveva bisogno.',
  'Chi guida, abbassi i fari quando incrocia qualcuno. Chi cammina, alzi gli occhi. Stanotte ci sono tutte.',
  'Ho visto una volpe davanti allo studio. Ha guardato dentro. Non le è piaciuto.', umore='sornione')
S = 'samuel'
d(S, 'garage-ciao', 'Garage Giovo! Chitarre, benzina e gomme da neve. Io sono Duccio, e il volume lo decido io!', 'Duccio, Garage Giovo! Se il vicino si lamenta, regalategli una radio!', 'Siete sintonizzati su Garage Giovo, l’unica radio trasmessa da un’officina vera. Quello era il ponte sollevatore!', umore='felice')
d(S, 'garage-chiacchiera', 'Oggi è passato uno con le catene montate dentro la macchina. Dentro! Diceva che così non si rovinano.',
  'Le gomme estive a gennaio sono come le ciabatte in cordata. Si può fare. Una volta.',
  'Mi dicono che il gatto delle nevi non si parcheggia in seconda fila. E dove lo metto, in tasca?',
  'Questo pezzo l’abbiamo registrato in garage. Alla fine si sente la saracinesca. È voluta!',
  'Se la macchina scivola, togliete il piede e guardate dove volete andare. Se guardate il muro, andate nel muro.',
  'Una ragazza mi porta una marmitta e mi fa: si può aggiustare? Le ho detto: si può suonare!', umore='sornione')
# la pubblicità: finta, e un po' troppo gentile
M = 'marta'
d(M, 'spot', 'Valquieta. La montagna come la volevi tu, prima che ci fosse la montagna.',
  'Hai un prato? Un bosco? Un nonno con un maso? Valquieta ti ascolta. Valquieta ti ascoltava già.',
  'Con la tessera Valquieta Silenzio, il silenzio è incluso. Il parcheggio, no.',
  'Valquieta Neve Garantita. Se la neve non c’è, garantiamo che c’era.',
  'Lavora con noi! Valquieta cerca giovani sorridenti, disponibili, e che non facciano domande sui pali.', umore='felice')
d(S, 'spot', 'Officina Duccio! Gomme, catene, consigli. I consigli sono gratis, e si sente!', 'Vendesi motoslitta, usata pochissimo. In salita. In discesa parecchio!', umore='felice')
d(O, 'spot', 'Scuola di slitta di Otto. Si sale a piedi. Si scende. Fine del corso.', 'Canederli di nonna Rosl. Pesano. Restano. Come i ricordi.', umore='serio')
d(V, 'spot', 'Smarrito gatto delle nevi, colore rosso, lungo nove metri. Risponde al nome di Bruno. Chi lo trova, non lo sgridi.', umore='sornione')
Path(__file__).with_name('battute-radio.json').write_text('[\n' + ',\n'.join('  ' + json.dumps(q, ensure_ascii=False, separators=(',', ':')) for q in R) + '\n]\n', encoding='utf8')
print(len(R), 'battute,', len({q['dove'] for q in R}), 'chiavi,', {c: sum(q['chi'] == c for q in R) for c in (V, O, S, M)})
