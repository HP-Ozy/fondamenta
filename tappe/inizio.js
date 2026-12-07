// Come è fatta una tappa (vedi gli altri file di questa cartella).
// Ogni file aggiunge un oggetto all'elenco TAPPE:
//   nome, tema, colore, trama, intro, reperto { titolo, testo }, es: [ esercizi ]
//   zona      numero della zona (vedi ZONE qui sotto)
//   comandi   che cosa comandi nella macchina da questo strato, in poche parole
//   macchina  la stessa cosa spiegata
//   usa       { Strato: 'a che cosa serve qui' } per ogni strato precedente su cui questo poggia
// Ogni esercizio ha:
//   tipo      'scrivi' | 'ripara' | 'ordina' | 'enigma'
//   titolo, testo (la consegna), teoria (cosa c'è da sapere), esempio (programma da provare)
//   codice    punto di partenza; per un enigma è il programma di cui indovinare l'uscita
//   sol       soluzione: il risultato atteso si ottiene eseguendola, non va scritto a mano
//   prove     elenco di testi di ingresso con cui il programma viene messo alla prova
//   risposta  per un enigma senza programma
//   indizi    elenco di aiuti, dal più vago al più preciso
//   spiega    che cosa si doveva capire, mostrato dopo
//   regola / vieta   [espressione regolare, messaggio]: cosa deve o non deve esserci nel codice
//   intrusi   per 'ordina': righe che non servono
//   pulita    true se tutta la memoria presa con malloc va restituita
//   passi     quanti passi può fare al massimo: così una soluzione giusta ma lenta non basta
//   sfida     true per la prova finale della tappa
// Nei testi: @codice@, **grassetto**, righe "- " per gli elenchi, @@@ prima e dopo un riquadro.
'use strict';
const TAPPE = [];
// L'ordine dello scavo: fino ai circuiti, ogni zona dà più potere sull'hardware di quella sopra.
// Dentro una zona l'ordine è quello in cui una cosa serve per capire la successiva.
const ZONE = [
  ['Il linguaggio', 'Dai ordini. Dove e come eseguirli, lo decide il compilatore.'],
  ['I dati', 'Decidi come i valori stanno in fila nella memoria.'],
  ['La memoria', 'Hai gli indirizzi: puoi leggere e cambiare ogni casella del tuo programma.'],
  ['Il processore', 'Comandi i singoli bit e le singole istruzioni.'],
  ['I circuiti', 'Non usi più la macchina: la costruisci.'],
  // Da qui si risale dall'altra parte: il potere non viene più dalla profondità, ma da quanto fai con la stessa macchina.
  ['Gli algoritmi', 'Con la stessa macchina ottieni lo stesso risultato in molti meno passi.'],
  ['I sistemi', 'Fai convivere tanti pezzi di programma senza che si rompano a vicenda.'],
  ['Il mondo', 'Conservi dati per anni, unisci molte macchine e crei strumenti per altri.'],
];
const R = String.raw;
// M avvolge il testo dentro main; P aggiunge solo #include <stdio.h> in cima.
const M = (s, ...v) => '#include <stdio.h>\n\nint main(void) {\n' +
  R(s, ...v).replace(/^\n/, '').trimEnd().split('\n').map(r => r && '    ' + r).join('\n') + '\n    return 0;\n}\n';
const P = (s, ...v) => '#include <stdio.h>\n' + R(s, ...v).replace(/^\n/, '').trimEnd() + '\n';

// Un solo testo per il punto di partenza e per la soluzione: «da completare¦soluzione»
const coppia = s => { const lato = n => s.replace(/«([^¦»]*)¦([^»]*)»/g, (_, ...g) => g[n]); return { codice: lato(0), sol: lato(1) }; };
const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(' ');

// Confronti: gli spazi a fine riga e le righe vuote in fondo non contano.
const liscio = s => s.replace(/[ \t\r]+$/gm, '').replace(/\n+$/, '');
const parole = s => s.trim().split(/\s*\n\s*/).map(r => r.replace(/\s+/g, ' ')).join('\n');

const rispostaGiusta = e => e.risposta || C.esegui(e.codice).out;
const indovinato = (e, s) => parole(s) === parole(rispostaGiusta(e));

// Prova il codice con ogni ingresso e si ferma al primo che non va.
function verifica(e, codice) {
  const prove = [], ingressi = e.prove || [''];
  for (const input of ingressi) {
    const r = C.esegui(codice, { input }), atteso = C.esegui(e.sol, { input }).out;
    const ok = !r.err && liscio(r.out) === liscio(atteso);
    prove.push({ input, atteso, r, ok });
    if (!ok) return { ok: false, prove, totale: ingressi.length };
  }
  const nudo = codice.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '');
  const perse = Math.max(...prove.map(p => p.r.perse));
  const lento = Math.max(...prove.map(p => p.r.passi));
  const nota = e.regola && !e.regola[0].test(nudo) ? e.regola[1]
    : e.vieta && e.vieta[0].test(nudo) ? e.vieta[1]
    : e.pulita && perse ? `I risultati sono giusti, ma alla fine restano ${perse} byte mai restituiti: manca qualche free.`
    : e.passi && lento > e.passi ? `I risultati sono giusti, ma su una prova grande il programma ha fatto ${lento} passi e il limite è ${e.passi}. Cerca il lavoro che ripeti senza bisogno.` : null;
  return { ok: !nota, nota, prove, totale: ingressi.length };
}
