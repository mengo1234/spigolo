# Da dove viene
Risolutore NeDO sul processore, dal progetto three-drape di Serdar Öztürk (Apache 2.0): https://github.com/serdarozturk/three-drape, commit `682ba9aa1f15a6a4fd73a3331c966fac496c8fb4`.
A sua volta deriva da NeDO (Apache 2.0) di Jingyu Zhou, Chenyang Zhou, Junjie Cao, Miles Macklin e Anka He Chen: https://github.com/zhojyu/nedo. `LICENSE` e `NOTICE` sono quelli originali.

File presi: `src/{body,contact,cpu,model,types,weights}.ts` e `public/nedo-48.bin` (la rete a metà larghezza, addestrata dall'autore di three-drape).
**Modifiche: nessuna.** Li unisce al volo `../nedo.mjs`. Nessun modello e nessun vestito dei loro esempi.
Serve solo al sarto, fuori dal gioco: niente di questa cartella finisce nel gioco pubblicato.
