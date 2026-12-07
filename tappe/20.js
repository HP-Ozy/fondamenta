TAPPE.push({
nome: 'Pomice', tema: 'Problemi dentro i problemi', colore: '#E6E0D3', trama: 'pomice',
intro: R`La pomice è lava piena di gas, raffreddata di colpo. Dentro è tutta bolle: grandi, piccole, una accanto all'altra. Tanto vuoto che galleggia.

Anche i problemi difficili sono fatti così: dentro ce ne sono altri, uguali ma più piccoli. A volte le stesse bolle tornano mille volte, e basta **ricordarsele** per passare dall'impossibile all'istantaneo. Si chiama **programmazione dinamica**.`,
zona: 5, comandi: R`quali conti si fanno una volta sola e quali non si fanno affatto`,
macchina: R`Alcuni problemi hanno così tante combinazioni che il computer più potente del mondo non finirebbe prima che il Sole si spenga. Non serve una macchina migliore. Serve una tabella con le risposte già trovate: poca memoria al posto di un tempo infinito.`,
usa: {
  Humus: R`torna il cambiamonete, e scopri che la soluzione di allora non vale sempre`,
  Argilla: R`tutto nasce da funzioni che richiamano se stesse`,
  Arenaria: R`le risposte si conservano in array e griglie`,
  Diamante: R`il lavoro ripetuto qui cresce in modo esplosivo`,
},
reperto: { titolo: 'Un nome per nascondersi', testo: R`Negli anni Cinquanta Richard Bellman lavorava per un centro di ricerca finanziato dall'aviazione americana. Raccontò che il ministro da cui dipendevano i fondi detestava la parola «ricerca», e ancora di più «matematica». Così scelse un nome che nessun politico potesse contestare: «programmazione dinamica». Dinamica suonava bene, e non si poteva usare in senso negativo. Il nome è rimasto, e non spiega niente.` },
es: [
{ tipo: 'enigma', titolo: 'Lo stesso conto, tante volte',
teoria: R`Nella successione di **Fibonacci** ogni numero è la somma dei due precedenti: 1, 1, 2, 3, 5, 8... Scritta con una funzione che richiama se stessa è cortissima, ed è un disastro.

Per calcolare @fib(6)@ chiede @fib(5)@ e @fib(4)@. Ma anche @fib(5)@ chiede @fib(4)@, e tutto si rifà da capo.`,
testo: R`Il programma conta anche le chiamate. Che cosa scrive? Disegna l'albero delle chiamate, oppure trova una regola.`,
codice: P`

int chiamate = 0;

int fib(int n) {
    chiamate++;
    if (n <= 2) {
        return 1;
    }
    return fib(n - 1) + fib(n - 2);
}

int main(void) {
    printf("%d\n", fib(6));
    printf("%d\n", chiamate);
    return 0;
}`,
indizi: [R`Le chiamate per @fib(1)@ e @fib(2)@ sono 1. Per @fib(3)@ sono 1 + 1 + 1 = 3. Per @fib(4)@ sono 1 + 3 + 1 = 5.`],
spiega: R`Quindici chiamate per sei numeri sembrano poche. Per @fib(50)@ sarebbero circa 25 miliardi, quando bastano 50 somme.` },

{ tipo: 'scrivi', titolo: 'Ricordare invece di rifare',
teoria: R`Il rimedio è un quaderno. Prima di calcolare guardi se la risposta c'è già, e dopo averla calcolata la scrivi. La funzione resta quasi uguale, ma ogni problema si risolve **una volta sola**.

Per trovare la regola chiediti: qual è l'**ultima mossa** possibile? E prima di quella, che problema restava?`,
testo: R`Sali una scala di @n@ gradini (da 1 a 30) facendone 1, 2 o 3 alla volta. In quanti modi puoi arrivare in cima? Con 3 gradini i modi sono 4: 1+1+1, 1+2, 2+1, 3. Il quaderno è già pronto: 0 vuol dire «non ancora calcolato».`,
...coppia(P`

int quaderno[31] = {0};

int modi(int n) {
    «¦if (n < 0) {
        return 0;
    }
    if (n == 0) {
        return 1;
    }
    if (quaderno[n] == 0) {
        quaderno[n] = modi(n - 1) + modi(n - 2) + modi(n - 3);
    }
    return quaderno[n];»
}

int main(void) {
    int n;
    scanf("%d", &n);
    printf("%d\n", modi(n));
    return 0;
}`),
prove: ['3', '1', '2', '10', '30'],
passi: 1500,
indizi: [R`L'ultimo passo è stato di 1, 2 o 3 gradini. Quindi i modi per @n@ sono la somma dei modi per @n - 1@, @n - 2@ e @n - 3@.`, R`Salire zero gradini si può fare in un modo solo: stando fermi. Con un numero negativo i modi sono zero.`, R`Prima di calcolare guarda @quaderno[n]@, e scrivici il risultato prima di restituirlo.`],
spiega: R`Senza quaderno, per 30 gradini servirebbero quasi duecento milioni di chiamate. Con il quaderno meno di cento.` },

{ tipo: 'scrivi', titolo: 'Le parentesi possibili',
teoria: R`A volte bisogna davvero elencare tutte le possibilità. Il modo ordinato di farlo è **costruire un pezzo alla volta**: fai una scelta, vai avanti, torna e prova la scelta dopo. Se una strada non può portare a niente, non la imbocchi nemmeno. Si chiama **backtracking**, tornare sui propri passi.`,
testo: R`Leggi @n@ (da 1 a 5) e scrivi tutti i modi corretti di mettere @n@ coppie di parentesi tonde, uno per riga. Quando puoi scegliere, prova prima quella aperta. Con 2 scrivi @(())@ e poi @()()@.`,
...coppia(P`

int n;
char s[11];

// in s ci sono già aperte + chiuse parentesi
void completa(int aperte, int chiuse) {
    «¦int i = aperte + chiuse;
    if (i == 2 * n) {
        s[i] = '\0';
        printf("%s\n", s);
        return;
    }
    if (aperte < n) {
        s[i] = '(';
        completa(aperte + 1, chiuse);
    }
    if (chiuse < aperte) {
        s[i] = ')';
        completa(aperte, chiuse + 1);
    }»
}

int main(void) {
    scanf("%d", &n);
    completa(0, 0);
    return 0;
}`),
prove: ['2', '1', '3', '5'],
indizi: [R`Quando la stringa ha @2 * n@ segni, chiudila con lo zero finale e scrivila.`, R`Puoi aprire se ne hai aperte meno di @n@. Puoi chiudere solo se ne hai chiuse **meno** di quante ne hai aperte.`],
spiega: R`Con 5 coppie le stringhe possibili sono 1024, ma quelle corrette 42. Con le due condizioni non ne hai mai costruita una sbagliata.` },

{ tipo: 'scrivi', titolo: 'Le regine in pace',
teoria: R`Nel gioco degli scacchi una regina colpisce in riga, in colonna e in diagonale. Metterne @n@ su una scacchiera @n@ per @n@ senza che si colpiscano è il banco di prova classico del backtracking.

Conviene metterne una per riga. Così basta ricordare, per ogni riga, la **colonna**. Due regine sono in diagonale quando la distanza tra le righe è uguale a quella tra le colonne.`,
testo: R`Leggi @n@ (da 1 a 7) e scrivi in quanti modi si possono sistemare @n@ regine.`,
...coppia(P`
#include <stdlib.h>

int n, colonna[8];

// in quanti modi si completano le righe da r in poi
int modi(int r) {
    «¦if (r == n) {
        return 1;
    }
    int totale = 0;
    for (int c = 0; c < n; c++) {
        int libera = 1;
        for (int i = 0; i < r; i++) {
            if (colonna[i] == c || abs(colonna[i] - c) == r - i) {
                libera = 0;
            }
        }
        if (libera) {
            colonna[r] = c;
            totale += modi(r + 1);
        }
    }
    return totale;»
}

int main(void) {
    scanf("%d", &n);
    printf("%d\n", modi(0));
    return 0;
}`),
prove: ['4', '1', '2', '5', '6', '7'],
indizi: [R`Se @r == n@ hai sistemato tutte le regine: è un modo, restituisci 1.`, R`Altrimenti prova ogni colonna. Se nessuna delle regine già messe la colpisce, scrivila in @colonna[r]@ e somma @modi(r + 1)@.`, R`@abs(x)@, in @stdlib.h@, toglie il segno: serve per la distanza tra le colonne.`] },

{ tipo: 'scrivi', titolo: 'Il resto perfetto',
teoria: R`Nell'Humus hai dato il resto prendendo sempre la moneta più grande. Con le nostre monete funziona. Ma se le monete fossero da 1, 3 e 4, per fare 6 prenderesti 4 + 1 + 1, mentre bastano 3 + 3.

Quando il metodo goloso sbaglia, si usa una tabella: @meglio[t]@ è il minimo numero di monete per fare @t@. Si riempie **dal piccolo al grande**, perché ogni risposta usa quelle più piccole.`,
testo: R`Leggi quanti tipi di moneta ci sono (al massimo 10), i loro valori e il resto da dare (fino a 1000). Ogni tipo si può usare quante volte vuoi. Scrivi il numero minimo di monete, oppure @-1@ se è impossibile.`,
...coppia(M`
int tipi, moneta[10], resto, meglio[1001];
scanf("%d", &tipi);
for (int i = 0; i < tipi; i++) {
    scanf("%d", &moneta[i]);
}
scanf("%d", &resto);
«¦meglio[0] = 0;
for (int t = 1; t <= resto; t++) {
    meglio[t] = -1;
    for (int i = 0; i < tipi; i++) {
        int prima = t - moneta[i];
        if (prima >= 0 && meglio[prima] != -1 && (meglio[t] == -1 || meglio[prima] + 1 < meglio[t])) {
            meglio[t] = meglio[prima] + 1;
        }
    }
}
printf("%d\n", meglio[resto]);»`),
prove: ['3\n1 3 4\n6', '1\n5\n7', '2\n2 5\n0', '6\n50 20 10 5 2 1\n88', '3\n7 13 29\n500'],
passi: 12000,
indizi: [R`Per fare 0 servono 0 monete. È il punto di partenza.`, R`Per ogni totale @t@ prova ogni moneta come **ultima**: prima di lei il totale era @t - moneta[i]@, e quella risposta è già nella tabella.`, R`Usa -1 per «impossibile», e ricordati di non sommarci sopra.`] },

{ tipo: 'scrivi', titolo: 'Lo zaino',
teoria: R`Ogni oggetto pesa e vale, e si può solo prendere o lasciare. Con 25 oggetti le combinazioni sono 33 milioni, e con 50 un milione di miliardi.

La tabella ha una casella per ogni capienza: @valore[c]@ è il massimo che entra in uno zaino da @c@. Gli oggetti si aggiungono **uno alla volta**. Per ognuno si chiede: conviene lasciarlo, o prenderlo e riempire quello che resta?`,
testo: R`Leggi @n@ oggetti (al massimo 50) e la capienza dello zaino (al massimo 500), poi peso e valore di ogni oggetto. Scrivi il valore massimo che puoi portare.`,
...coppia(M`
int n, capienza, valore[501] = {0};
scanf("%d %d", &n, &capienza);
for (int i = 0; i < n; i++) {
    int p, v;
    scanf("%d %d", &p, &v);
    «¦for (int c = capienza; c >= p; c--) {
        if (valore[c - p] + v > valore[c]) {
            valore[c] = valore[c - p] + v;
        }
    }»
}
printf("%d\n", valore[capienza]);`),
prove: ['3 5\n2 3\n3 4\n4 5', '1 3\n5 100', '2 4\n2 10\n2 10', '4 10\n5 10\n4 40\n6 30\n3 50', `25 400\n${serie(25, i => `${i * 7 % 23 + 9} ${i * 13 % 31 + 5}`)}`],
passi: 60000,
indizi: [R`Prendere l'oggetto vuol dire @valore[c - p] + v@, lasciarlo vuol dire @valore[c]@. Tieni il più grande.`, R`Scorri le capienze **dalla più grande alla più piccola**. Al contrario, useresti caselle in cui l'oggetto è già dentro, e lo metteresti due volte.`],
spiega: R`Il verso del ciclo decide tutto. Andando in su avresti risolto un altro problema: quello in cui ogni oggetto si può prendere quante volte vuoi, come le monete.` },

{ tipo: 'ordina', titolo: 'Quanto hanno in comune',
teoria: R`Due testi possono condividere una **sottosequenza**: lettere nello stesso ordine, ma non per forza attaccate. «pomice» e «comete» condividono «ome».

La tabella @t[i][j]@ dice quanto è lunga la migliore usando le prime @i@ lettere di uno e le prime @j@ dell'altro. Se le due ultime lettere sono uguali si allunga quella senza entrambe. Altrimenti si scarta una delle due, quella che conviene.`,
testo: R`Rimetti in ordine le righe del programma. Una non serve.`,
sol: P`
#include <string.h>

int main(void) {
    char a[50], b[50];
    int t[50][50] = {{0}};
    scanf("%49s %49s", a, b);
    int n = (int)strlen(a), m = (int)strlen(b);
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) {
                t[i][j] = t[i - 1][j - 1] + 1;
            } else {
                t[i][j] = t[i - 1][j] > t[i][j - 1] ? t[i - 1][j] : t[i][j - 1];
            }
        }
    }
    printf("%d\n", t[n][m]);
    return 0;
}`,
prove: ['pomice comete', 'abc xyz', 'aaa aa', 'stratigrafia fotografia'],
intrusi: ['t[i][j] = 0;'],
indizi: [R`Due cicli annidati, uno per ogni testo. Dentro, un solo @if@ con il suo @else@.`],
spiega: R`Programmi come Git mostrano che cosa è cambiato tra due versioni di un file partendo da questa idea: le righe in comune restano, le altre sono aggiunte o tolte.` },

{ tipo: 'scrivi', sfida: true, titolo: 'Da una parola all’altra',
testo: R`Quante modifiche servono per trasformare una parola in un'altra? Ogni modifica aggiunge una lettera, ne toglie una oppure ne cambia una. Da @casa@ a @cosa@ ne basta una.

Leggi due parole, lunghe al massimo 99, e scrivi il numero minimo di modifiche. È la misura usata dai correttori automatici per trovare la parola giusta più vicina.

Non ti do la regola. Chiediti, come sempre: qual è l'**ultima** modifica possibile, e che problema restava prima?`,
...coppia(P`
#include <string.h>

int main(void) {
    char a[100], b[100];
    scanf("%99s %99s", a, b);
    int n = (int)strlen(a), m = (int)strlen(b);
    «¦int t[100][100];
    for (int i = 0; i <= n; i++) {
        for (int j = 0; j <= m; j++) {
            if (i == 0 || j == 0) {
                t[i][j] = i + j;
                continue;
            }
            int meglio = t[i - 1][j - 1] + (a[i - 1] != b[j - 1]);
            if (t[i - 1][j] + 1 < meglio) {
                meglio = t[i - 1][j] + 1;
            }
            if (t[i][j - 1] + 1 < meglio) {
                meglio = t[i][j - 1] + 1;
            }
            t[i][j] = meglio;
        }
    }
    printf("%d\n", t[n][m]);»
    return 0;
}`),
prove: ['casa cosa', 'granito granato', 'a a', 'abc xyz', 'fondamenta fondale', 'basalto alto', `${'abcd'.repeat(15)} ${'bcda'.repeat(15)}`],
passi: 80000,
indizi: [R`@t[i][j]@ è il numero di modifiche per passare dalle prime @i@ lettere di una alle prime @j@ dell'altra. Se una delle due è vuota la risposta è facile.`, R`Le ultime mosse possibili sono tre: togliere da @t[i - 1][j]@, aggiungere da @t[i][j - 1]@, cambiare da @t[i - 1][j - 1]@. Ognuna costa 1.`, R`Se le due ultime lettere sono già uguali, passare da @t[i - 1][j - 1]@ non costa niente.`],
spiega: R`Vladimir Levenshtein definì questa distanza nel 1965. La stessa tabella, con costi diversi, confronta sequenze di DNA.` },
]});
