// Collaudo: node prova.js          controlla l'interprete e tutti gli esercizi
//           node prova.js --gcc    in più confronta ogni programma con gcc, se è installato
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os');
const { execFileSync } = require('child_process');
const qui = f => path.join(__dirname, f);
const file = ['c.js', 'tappe/inizio.js', ...fs.readdirSync(qui('tappe')).filter(f => /^\d+\.js$/.test(f)).sort().map(f => 'tappe/' + f)];
const { C, TAPPE, ZONE, verifica, rispostaGiusta, liscio } = vm.runInThisContext(
  file.map(f => fs.readFileSync(qui(f), 'utf8').replace("'use strict';", '')).join('\n') + '\n;({ C, TAPPE, ZONE, verifica, rispostaGiusta, liscio })');

let errori = 0;
const no = (dove, che) => { errori++; console.log(`✗ ${dove}: ${che}`); };
const guasto = r => `riga ${r.err.line}, ${r.err.msg}`;

/* — l'interprete spiega gli errori che il C vero lascerebbe passare — */
const m = b => `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\nint main(void) {\n${b}\n}`;
for (const [codice, atteso] of [
  [m('int x = 5\nprintf("%d", x);'), /punto e virgola/], [m('prinf("a");'), /«printf»/], ['int main(void) { printf("a"); }', /#include <stdio\.h>/],
  [m('int x; printf("%d", x);'), /non ha ancora un valore/], [m('int a[3] = {0}; a[3] = 1;'), /cella 3 non esiste/], [m('int *p = NULL; *p = 1;'), /NULL/],
  [m('int *p = malloc(4); free(p); *p = 1;'), /già restituito/], [m('int *p = malloc(4); free(p); free(p);'), /una volta sola/],
  [m('char s[4]; strcpy(s, "lungo");'), /fuori dai confini/], [m('while (1) { }'), /non si ferma/], [m('return main();'), /pila è piena/],
  [m('printf("%d", 3.5);'), /usa %f/], [m('int x = 0; scanf("%d", x);'), /&nome/], [m('int z = 0; printf("%d", 1 / z);'), /Divisione per zero/],
]) { const r = C.esegui(codice); if (!r.err || !atteso.test(r.err.msg)) no('interprete', `${codice.split('\n').slice(4, -1).join(' ')} → ${r.err ? r.err.msg : 'nessun errore'}`); }
// qsort sposta anche il segno di quali celle sono già state scritte: qui le stringhe lasciano byte vuoti in fondo
const ord = C.esegui('#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\ntypedef struct { char s[8]; int n; } V;\nint c(const void *a, const void *b) { return strcmp(((const V *)a)->s, ((const V *)b)->s); }\nint main(void) { V v[3]; strcpy(v[0].s, "ccc"); v[0].n = 1; strcpy(v[1].s, "a"); v[1].n = 2; strcpy(v[2].s, "bbbbb"); v[2].n = 3; qsort(v, 3, sizeof(V), c); for (int i = 0; i < 3; i++) printf("%s%d ", v[i].s, v[i].n); return 0; }');
if (ord.err || ord.out !== 'a2 bbbbb3 ccc1 ') no('interprete', 'qsort: ' + (ord.err ? ord.err.msg : ord.out));

/* — la catena: le zone si attraversano in ordine, e ogni strato poggia su quelli prima — */
const chiuse = s => s.replace(/@@@/g, '').split('@').length % 2 === 1;
TAPPE.forEach((t, i) => {
  if (!ZONE[t.zona] || i && t.zona < TAPPE[i - 1].zona) no(t.nome, 'la zona manca o torna indietro');
  if (!t.comandi || !t.macchina) no(t.nome, 'mancano comandi o macchina');
  if (i && !Object.keys(t.usa).length) no(t.nome, 'non poggia su niente');
  for (const s in t.usa) if (!TAPPE.slice(0, i).some(q => q.nome === s)) no(t.nome, `usa «${s}», che non viene prima`);
  for (const s of [t.intro, t.comandi, t.macchina, t.epilogo || '', t.reperto.testo, ...Object.values(t.usa)]) if (!chiuse(s)) no(t.nome, 'una @ non è chiusa in: ' + s.slice(0, 60));
  if (i < TAPPE.length - 1 && !TAPPE.slice(i + 1).some(q => t.nome in q.usa)) no(t.nome, 'non serve a nessuno strato successivo');
});
// Niente può comparire in un programma prima di essere stato spiegato in una lezione.
const fila = TAPPE.flatMap((t, i) => t.es.map((e, j) => ({ t, e, i, j })));
const PAROLE = 'printf scanf if else switch case default while for do break continue return static const sizeof struct typedef enum unsigned double char void malloc free realloc calloc NULL strlen strcmp strcpy strcat strchr getchar putchar fgets stdin atoi EOF define qsort memset memcpy snprintf assert union'.split(' ').map(w => [w, new RegExp('\\b' + w + '\\b')]);
const SEGNI = [['&&', /&&/], ['||', /\|\|/], ['!=', /!=/], ['++', /\+\+/], ['--', /--/], ['+=', /\+=/], ['->', /->/], ['0x', /\b0x/], ['<<', /<</], ['>>', />>/], ['^', /\^/], ['~', /~/], ['|=', /\|=/], ['&=', /&=/], ['^=', /\^=/], ['>>=', />>=/],
  ['? :', /\w \? .+ : /], ['scanf come numero', /while \(scanf\(/], ['%s', /%s/], ['%49s', /%\d+s/], ['%1d', /%1d/], ['%c', /%c/], ['%x', /%x/i], ['%u', /%u/], ['%f', /%(\.\d)?f/], ['%lf', /%lf/], ['long long', /long long/], ['%lld', /%lld/], ['%*s', /%-?\*s/], ['void *', /void \*/]];
for (const [nome, re] of [...PAROLE, ...SEGNI]) {
  const nudo = s => nome[0] === '%' || nome.startsWith('scanf come') ? s : s.replace(/"(\\.|[^"\\])*"|'(\\.|[^'\\])+'|\/\/.*/g, '""');
  const uso = fila.findIndex(x => [x.e.sol, x.e.codice, x.e.esempio].some(s => s && re.test(nudo(s))));
  const lezione = fila.findIndex(x => [x.e.teoria, x.e.testo, x.j ? '' : x.t.intro].some(s => s && (s.match(/@@@[\s\S]*?@@@|@[^@]+@/g) || []).some(q => re.test(q))));
  if (uso >= 0 && (lezione < 0 || lezione > uso)) no(`${fila[uso].t.nome}/${fila[uso].e.titolo}`, `usa «${nome}» prima che sia spiegato`);
}

/* — ogni esercizio — */
const daConfrontare = [];
let quanti = 0;
TAPPE.forEach((t, i) => {
  if (t.es.filter(e => e.sfida).length !== 1 || !t.es[t.es.length - 1].sfida) no(t.nome, 'la sfida deve essere una sola, in fondo');
  t.es.forEach((e, j) => {
    const dove = `${i}.${j + 1} ${e.titolo}`; quanti++;
    const testi = [e.teoria, e.testo, e.spiega, ...(e.indizi || [])].filter(Boolean);
    for (const s of testi) if (!chiuse(s)) no(dove, 'una @ non è chiusa in: ' + s.slice(0, 60));
    if (e.esempio) { const r = C.esegui(e.esempio, { input: e.esempioIn }); if (r.err) no(dove, 'esempio: ' + guasto(r)); if (r.fame && !e.esempioIn) no(dove, 'esempio: manca esempioIn'); daConfrontare.push([dove + ' (esempio)', e.esempio, [e.esempioIn || '']]); }
    if (e.tipo === 'enigma') {
      if (!e.risposta) { const r = C.esegui(e.codice); if (r.err) no(dove, guasto(r)); daConfrontare.push([dove, e.codice, ['']]); }
      if (!rispostaGiusta(e).trim()) no(dove, 'risposta vuota');
      return;
    }
    const v = verifica(e, e.sol), p = v.prove[v.prove.length - 1];
    if (!v.ok) no(dove, 'la soluzione non passa: ' + (p.r.err ? guasto(p.r) : v.nota || 'uscita diversa'));
    for (const q of v.prove) for (const a of q.r.avvisi) no(dove, `avviso nella soluzione, riga ${a.line}: ${a.msg}`);
    daConfrontare.push([dove, e.sol, e.prove || ['']]);
    if (e.codice && verifica(e, e.codice).ok) no(dove, 'il codice di partenza supera già la verifica');
    if (e.tipo === 'ripara' && !e.codice) no(dove, 'manca il codice da riparare');
  });
});

if (process.argv.includes('--gcc')) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'fondamenta-')), src = path.join(d, 'a.c'), exe = path.join(d, 'a.exe');
  for (const [dove, codice, ingressi] of daConfrontare) {
    fs.writeFileSync(src, codice);
    try { execFileSync('gcc', ['-std=gnu17', '-Wall', '-Wno-unused', '-Wno-misleading-indentation', '-Wno-parentheses', '-o', exe, src, '-lm'], { stdio: 'pipe' }); }
    catch (x) { no(dove, 'gcc non lo accetta: ' + (x.stderr ? x.stderr.toString().slice(0, 400) : x.message)); continue; }
    for (const input of ingressi) {
      const vero = execFileSync(exe, { input }).toString().replace(/\r/g, ''), mio = C.esegui(codice, { input }).out;
      if (liscio(vero) !== liscio(mio)) no(dove, `gcc dice ${JSON.stringify(vero)}, l'interprete ${JSON.stringify(mio)}`);
    }
  }
  fs.rmSync(d, { recursive: true });
  console.log(`${daConfrontare.length} programmi confrontati con gcc`);
}
console.log(errori ? `${errori} problemi` : `✓ ${TAPPE.length} tappe, ${quanti} esercizi: tutto a posto`);
process.exit(errori ? 1 : 0);
