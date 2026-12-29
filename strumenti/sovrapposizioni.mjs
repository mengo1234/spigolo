// Dopo git fetch e novita.sh. Senza argomenti considera anche le modifiche
// locali e i file nuovi. Con argomenti verifica i percorsi prima di iniziare.
// Richiede gh autenticato. Codice 2 per percorsi condivisi, 1 per errori.
import { execFileSync } from 'node:child_process'
const righe = (programma,...args) => execFileSync(programma,args,{encoding:'utf8',maxBuffer:16<<20})
  .trimEnd().split('\n').filter(Boolean)
const git = (...args) => righe('git',...args)
const api = (url, filtro) => righe('gh','api','--paginate','repos/mengo1234/spigolo/'+url,'--jq',filtro)
const base = 'origin/main'
const richiesti = process.argv.slice(2)
const miei = new Set(richiesti.length ? richiesti : [
  ...git('diff','--name-only','--no-renames',base+'...HEAD'),
  ...git('diff','--name-only','--no-renames','HEAD'),
  ...git('ls-files','--others','--exclude-standard')
])
const io = git('branch','--show-current')[0]
const urti = []
function verifica(nome, file) {
  const comune = [...new Set(file.filter(f => miei.has(f)))]
  console.log(nome, comune.length ? comune.join(', ') : '—')
  if (comune.length) urti.push(nome)
}
console.log('Base',git('rev-parse','--short',base)[0], '· percorsi da controllare',miei.size)
for (const riga of api('pulls?state=open&per_page=100','.[] | [.number,.draft,.head.ref,.head.repo.full_name,.title] | @tsv')) {
  const [numero,bozza,ramo,repo,titolo] = riga.split('\t')
  if (ramo === io && repo === 'mengo1234/spigolo') continue
  const files = api('pulls/'+numero+'/files?per_page=100','.[] | .filename, (.previous_filename // empty)')
  verifica('#'+numero+(bozza==='true'?' (bozza) ':' ')+titolo,files)
}
// I commit esclusivi includono anche il lavoro in corso senza PR.
// Non attribuire a Claude file ereditati dalle unioni con main.
for(const ramo of git('for-each-ref','--no-merged='+base,'--format=%(refname:short)','refs/remotes/origin/claude')){
  if(ramo==='origin/'+io)continue
  verifica(ramo,git('log','--no-merges','--format=','--name-only','--no-renames',base+'..'+ramo))
}
console.log('Controllare anche temi e diari. I file non inviati da altri PC non sono visibili.')
if (urti.length) process.exitCode = 2
